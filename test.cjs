// Run with node test.cjs. Uses the same local SQLite build as the browser.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const initSqlJs=require('./vendor/sql-wasm.js')
const read=file=>fs.readFileSync(file,'utf8')
const seed=read('kitchen.sql')
const engine=initSqlJs()
const context=vm.createContext({
  initSqlJs:()=>engine,
  fetch:async()=>({text:()=>seed}),
  importScripts:()=>{}
})
vm.runInContext(read('recipe.js')+'\n'+read('worker.js'),context)

async function test(){
  const SQL=await engine
  const customers=context.catalog(SQL,seed)
  assert.equal(customers.length,5)
  assert.equal(new Set(customers.map(g=>g.dishes.map(d=>d.id).join())).size,5)
  const tasks=context.recipe(customers.slice(0,2),'saal')
  for(const [i,sql] of [
    [0,'SELECT nimi AS klient,id FROM kliendid ORDER BY nimi'],
    [1,'SELECT ooteaeg,nimi FROM kliendid ORDER BY ooteaeg ASC LIMIT 2'],
    [2,'SELECT klient_id,COUNT(roog_id) AS n FROM tellimused GROUP BY klient_id'],
    [8,'SELECT r.nimi,t.klient_id FROM road r JOIN tellimused t ON r.id=t.roog_id'],
    [5,'SELECT roog_id FROM tellimused WHERE klient_id=1 OR klient_id=2 GROUP BY roog_id'],
    [10,'UPDATE road SET varu=CASE WHEN id IN (1,3) THEN varu-1 ELSE varu END'],
    [14,'DELETE FROM jarjekord WHERE klient_id=1 OR klient_id=2 RETURNING klient_id']
  ]){
    for(const extra of ['',tasks[i].check])assert(context.evaluate(SQL,seed,tasks,i,sql,extra).ok,sql)
  }
  assert(!context.evaluate(SQL,seed,tasks,10,'UPDATE road SET varu=varu-1').ok)
  assert(!context.evaluate(SQL,seed,tasks,0,'SELECT id,nimi FROM kliendid UNION ALL SELECT id,nimi FROM kliendid').ok)
  assert(!context.evaluate(SQL,seed,tasks,1,'SELECT nimi,ooteaeg FROM kliendid ORDER BY ooteaeg DESC LIMIT 2').ok)
  const experiment=sql=>context.evaluate(SQL,seed,tasks,0,sql,'',true)
  const trial=experiment("UPDATE kliendid SET nimi='Proov' WHERE id=1 RETURNING nimi")
  assert.equal(trial.values[0][0],'Proov')
  assert.equal(trial.ok,undefined)
  assert.equal(experiment('SELECT nimi FROM kliendid WHERE id=1').values[0][0],'Liis')
  assert.equal(experiment('DELETE FROM tellimused').changes,10)
  assert.equal(experiment('SELECT COUNT(*) FROM tellimused').values[0][0],10)
  assert.throws(()=>experiment('SELECT vale FROM kliendid'),/no such column/)
  assert.throws(()=>experiment('SELECT 1; SELECT 2'),/üks SQL-lause/)
  assert.equal(context.evaluate(SQL,seed,tasks,5,'SELECT COUNT(*) FROM jarjekord','',true).values[0][0],2)
  for(const a of customers)for(const b of customers){
    if(a.id===b.id)continue
    const pairTasks=context.recipe([a,b])
    const check=pairTasks[5].check
    const plain='SELECT roog_id FROM tellimused WHERE klient_id IN ('+a.id+','+b.id+')'
    const verify=sql=>context.evaluate(SQL,seed,pairTasks,5,sql,check).ok
    assert(!verify(plain),'Ilma korduste eemaldamiseta: '+a.nimi+' ja '+b.nimi)
    assert(verify(plain.replace('SELECT','SELECT DISTINCT')))
    assert(verify(plain+' GROUP BY roog_id'))
  }
  const tracker=vm.createContext({})
  vm.runInContext(read('usage.js'),tracker)
  const used=sql=>Array.from(tracker.usedFeatures(sql))
  assert.deepEqual(used("select 'SUM(x) OR LIMIT', \"LIKE\" /* UPDATE */ from kliendid -- AND"),['SELECT','FROM'])
  assert.deepEqual(used('UPDATE road SET varu=varu-1'),['UPDATE'])
  assert.deepEqual(used('INSERT OR IGNORE INTO jarjekord VALUES(1)'),['INSERT'])
  assert.deepEqual(used('SELECT nimi FROM tarvikud WHERE nimi IN (1,2)'),['SELECT','FROM','WHERE','IN'])
  assert.deepEqual(used('SELECT * FROM road LEFT JOIN tellimused ON id=roog_id'),['SELECT','FROM','Võrdlused'])
  assert.deepEqual(used("SELECT 'it''s DISTINCT', COUNT (*) FROM road GROUP /* note */ BY id"),['SELECT','FROM','COUNT','GROUP BY'])
  assert.equal(new Set(tasks.flatMap(t=>used(t.sql))).size,18)
  assert(!used("SELECT nimi FROM tarvikud WHERE nimi LIKE 'karp'").includes('LIKE'))
  assert(used("SELECT nimi FROM tarvikud WHERE nimi LIKE 'salv%'").includes('LIKE'))
  const missing=(history,extra=[])=>Array.from(tracker.remainingGoals(history,extra))
  const allGoals=missing([])
  assert.equal(allGoals.length,18)
  const alternative=tasks.map(t=>used(t.sql))
  alternative[5]=used('SELECT roog_id FROM tellimused WHERE klient_id IN (1,2) GROUP BY roog_id -- DISTINCT')
  alternative[7]=used("SELECT nimi,varu FROM tarvikud WHERE nimi IN ('taldrik','karp')")
  assert.deepEqual(missing(alternative),['DISTINCT','OR'])
  assert.deepEqual(missing(alternative,['DISTINCT']),['OR'])
  assert.deepEqual(missing(alternative,['DISTINCT','OR']),[])
  const practiceSteps=vm.runInContext('practiceSteps',tracker)
  const winners=new Set()
  let games=0,steps=0,withoutMain=false
  for(const a of customers)for(const b of customers){
    if(a.id>=b.id)continue
    const pair=[a,b]
    winners.add(Math.sign(context.bill(pair,'saal').total-context.bill(pair,'kaasa').total))
    for(const mode of ['saal','kaasa']){
      const guests=[a,b]
      const tasks=context.recipe(guests,mode)
      const dishes=guests.flatMap(g=>g.dishes)
      if(!dishes.some(d=>d.liik==='pearoog'))withoutMain=true
      assert.equal(tasks.length,15)
      for(const name of allGoals){
        const index=practiceSteps[name]-1
        const sql=tasks[index].sql
        assert(used(sql).includes(name),name)
        assert(tracker.practicePrompt(name).length>0)
      }
      const db=new SQL.Database()
      db.run(seed)
      for(const [i,t] of tasks.entries()){
        const run=(sql,extra)=>context.evaluate(SQL,seed,tasks,i,sql,extra)
        assert(run(t.sql).ok,t.title)
        assert(run(t.sql,t.check).ok,t.title)
        const {steps:guide,challenge}=context.instructionsFor(i,guests,mode)
        assert(guide.length>=2)
        assert.notEqual(challenge,t.goal)
        assert.doesNotMatch(challenge,/SELECT|UPDATE|INSERT|DELETE|GROUP BY|JOIN|WHERE|undefined/)
        assert.doesNotMatch(guide.join(' '),/undefined/)
        const hint=context.sqlHint(t.sql)
        assert.match(hint,/____/)
        assert.doesNotMatch(hint.replace(/'[^']*'/g,''),/[a-z]/)
        assert.deepEqual(hint.match(/'[^']*'|\d+/g),t.sql.match(/'[^']*'|\d+/g))
        if(i===0)assert(run('SELECT nimi,id FROM kliendid ORDER BY id DESC').ok)
        if(i===1)assert(!run('SELECT nimi,ooteaeg FROM kliendid WHERE id IN (1,5) ORDER BY ooteaeg',t.check).ok)
        if(i===5)assert(!run('SELECT DISTINCT roog_id FROM tellimused',t.check).ok)
        if(i===9)assert(!run('SELECT '+a.dishes.reduce((n,d)=>n+d.minutid,0),t.check).ok)
        if(i===10)assert(!run("UPDATE tellimused SET olek='töös'").ok)
        if(i===14)assert(!run('DELETE FROM jarjekord',t.check).ok)
        if(t.write)db.run(t.sql)
        steps++
      }
      const scalar=q=>db.exec(q)[0].values[0][0]
      const status=mode==='saal'?'serveeritud':'pakitud'
      assert.equal(scalar('SELECT COUNT(*) FROM jarjekord'),0)
      assert.equal(scalar("SELECT COUNT(*) FROM tellimused WHERE olek='"+status+"'"),dishes.length)
      assert.equal(scalar('SELECT COUNT(*) FROM tellimused WHERE klient_id NOT IN ('+a.id+','+b.id+") AND olek<>'ootel'"),0)
      assert.equal(scalar('SELECT SUM(varu) FROM road'),8-dishes.length)
      assert.equal(scalar('SELECT MIN(varu) FROM road')>=0,true)
      assert.equal(scalar('SELECT varu FROM tarvikud WHERE id='+(mode==='saal'?1:2)),6-dishes.length)
      const bill=context.bill(guests,mode)
      assert.equal(bill.sales,dishes.reduce((n,d)=>n+d.hind,0))
      assert.equal(bill.cost,mode==='kaasa'?dishes.length:0)
      db.close()
      games++
    }
  }
  assert(winners.has(-1)&&winners.has(1))
  assert(withoutMain)
  assert.equal(games,20)
  assert.equal(steps,300)
  console.log(games+' läbimängu, '+steps+' sammu, kõik kontrollid läbitud.')
}
test().catch(error=>{console.error(error);process.exitCode=1})
