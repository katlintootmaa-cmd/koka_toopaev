importScripts('vendor/sql-wasm.js','recipe.js?v=distinct32')
const ready = Promise.all([initSqlJs({locateFile:file=>'vendor/'+file}),fetch('kitchen.sql?v=shift1').then(r=>r.text())])

// Compare multisets, preserving duplicates. Only the ranking needs row order.
function matches(rows,expected,ordered) {
  if(rows.length!==expected.length || rows[0]?.length!==expected[0].length) return false
  const encode = data => {
    const lines=data.map(row=>JSON.stringify(row))
    return JSON.stringify(ordered ? lines : lines.sort())
  }
  const target=encode(expected)
  function tryColumns(indices,left) {
    if(!left.length) return encode(rows.map(row=>indices.map(i=>row[i])))===target
    return left.some(i=>tryColumns([...indices,i],left.filter(j=>j!==i)))
  }
  return tryColumns([],expected[0].map((_,i)=>i))
}
function snapshot(db) {
  return JSON.stringify(Object.keys(tables).map(t=>db.exec('SELECT * FROM '+t+' ORDER BY '+(t==='tellimused'?'1,2':'1'))))
}
function catalog(SQL,seed){
  const db=new SQL.Database()
  db.run(seed)
  function rows(query){
    const {columns,values}=db.exec(query)[0]
    return values.map(row=>Object.fromEntries(columns.map((key,i)=>[key,row[i]])))
  }
  const guests=rows('SELECT * FROM kliendid ORDER BY id')
  for(const g of guests)g.dishes=rows('SELECT r.* FROM road r JOIN tellimused t ON r.id=t.roog_id WHERE t.klient_id='+g.id+' ORDER BY r.id')
  db.close()
  return guests
}
function executeOne(db,sql){
  let result
  for(const stmt of db.iterateStatements(sql)){
    if(result)throw Error('Käivita korraga üks SQL-lause.')
    const columns=stmt.getColumnNames(),values=[]
    while(stmt.step()){
      if(values.length>=500)throw Error('Tulemuses on üle 500 rea. Piira ridade arvu klausliga LIMIT.')
      values.push(stmt.get())
    }
    result={columns,values}
  }
  if(!result)throw Error('Kirjuta SQL-lause.')
  return {...result,changes:db.getRowsModified()}
}

function evaluate(SQL,seed,tasks,step,sql,extra='',preview=false){
  const db=new SQL.Database()
  let trial
  try{
    db.run(seed)
    for(const t of tasks.slice(0,step))if(t.write)db.run(t.sql)
    if(extra)db.run(extra)
    trial=new SQL.Database(db.export())
    trial.run('PRAGMA foreign_keys=ON')
    // Table previews and experiments run once, without an answer key.
    if(preview)return executeOne(trial,sql)
    const task=tasks[step]
    if(!task.write)trial.run('PRAGMA query_only=ON')
    const result=executeOne(trial,sql)
    const expected=db.exec(task.sql)[0]
    // SQLite counts matched rows even when CASE leaves their values unchanged.
    result.ok=task.write ? snapshot(trial)===snapshot(db)
                         : matches(result.values,expected.values,task.ordered)
    return result
  }finally{
    trial?.close()
    db.close()
  }
}
onmessage=async ({data:{sql,step,guests,mode,preview,init}})=>{
  try {
    const [SQL,seed]=await ready
    if(init)return postMessage({catalog:catalog(SQL,seed)})
    postMessage({started:true})
    const tasks=recipe(guests,mode)
    const result=evaluate(SQL,seed,tasks,step,sql,'',preview)
    if(result.ok && !preview){
      try { result.ok=evaluate(SQL,seed,tasks,step,sql,tasks[step].check).ok }
      catch { result.ok=false }
      if(!result.ok) result.hint='Tulemus sobib siin, kuid teistsuguste andmetega mitte. Kontrolli tingimusi ja kasuta tabeli väärtusi.'
    }
    postMessage(result)
  } catch(e) {postMessage({error:e.message})}
}
