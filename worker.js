importScripts('vendor/sql-wasm.js','recipe.js?v=kitchen2')
const ready = Promise.all([initSqlJs({locateFile:file=>'vendor/'+file}),fetch('kitchen.sql').then(r=>r.text())])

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
  return JSON.stringify(Object.keys(tables).map(t=>db.exec('SELECT * FROM '+t+' ORDER BY 1')))
}
// Keep the task constraints fixed but change the rows that determine the answer.
const checks = [
  "INSERT INTO tellimused VALUES (10,7,'supp',1,'ootel'),(11,7,'supp',2,'ootel')",
  "INSERT INTO tellimused VALUES (10,7,'lasanje',3,'ootel'),(11,5,'lasanje',1,'ootel')",
  "UPDATE sahver SET grammid=299 WHERE id=1; INSERT INTO sahver VALUES (20,'lasanje roheline','pasta',300),(21,'minilasanje','pasta',400)",
  "INSERT INTO sahver VALUES (20,'sool','kaste',3),(21,'õli','täidis',10),(22,'mesi','muu',100)",
  "UPDATE sahver SET grammid=grammid+5; INSERT INTO sahver VALUES (20,'gouda','juust',95)",
  "INSERT INTO tomatid VALUES (20,3,750),(21,2,160)",
  "INSERT INTO vorm VALUES (8,3,2)",
  "INSERT INTO tomatid VALUES (20,1,25),(21,2,25),(22,3,25)",
  "INSERT INTO ahjud VALUES (3,0,0)",
  "INSERT INTO tellimused VALUES (10,7,'lasanje',1,'ootel'),(11,8,'lasanje',1,'ootel'),(12,7,'supp',1,'ootel')"
]
function evaluate(SQL,seed,tasks,step,sql,extra=''){
    const db=new SQL.Database()
    db.run(seed)
    if(extra) db.run(extra)
    for(let i=6;i<step;i++) db.run(tasks[i][4])
    const goal=tasks[step][4]
    const before=db.export()
    const trial=new SQL.Database(before)
    trial.run('PRAGMA foreign_keys=ON')
    const expected=db.exec(goal)[0]
    const changed=step>=6
    const target=changed && snapshot(db)
    if(!changed) trial.run('PRAGMA query_only=ON')
    let result, count=0
    for(const stmt of trial.iterateStatements(sql)){
      if(++count>1) throw Error('Käivita korraga üks SQL-lause.')
      const columns=stmt.getColumnNames(), values=[]
      while(stmt.step()){
        if(values.length>=500) throw Error('Tulemuses on üle 500 rea. Piira ridade arvu klausliga LIMIT.')
        values.push(stmt.get())
      }
      result={columns,values}
    }
    if(!result) throw Error('Kirjuta SQL-lause.')
    const changes=trial.getRowsModified()
    const ok=changed ? changes===db.getRowsModified() && snapshot(trial)===target
                     : matches(result.values,expected.values,step===5)
    trial.close()
    db.close()
    return {ok,...result,changes}
}
onmessage=async ({data:{sql,step,sort,oven,preview}})=>{
  try {
    const [SQL,seed]=await ready
    postMessage({started:true})
    const tasks=recipe(sort,oven)
    const result=evaluate(SQL,seed,tasks,step,sql)
    if(result.ok && !preview){
      try { result.ok=evaluate(SQL,seed,tasks,step,sql,checks[step]).ok }
      catch { result.ok=false }
      if(!result.ok) result.hint='Tulemus sobib siin, kuid teistsuguste andmetega mitte. Kontrolli tingimusi ja kasuta tabeli väärtusi.'
    }
    postMessage(result)
  } catch(e) {postMessage({error:e.message})}
}
