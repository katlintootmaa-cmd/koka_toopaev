importScripts('vendor/sql-wasm.js','recipe.js?v=db1bca5')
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
onmessage=async ({data:{sql,step,sort}})=>{
  try {
    const [SQL,seed]=await ready
    const db=new SQL.Database()
    db.run(seed)
    const tasks=recipe(sort)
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
    const ok=changed ? snapshot(trial)===target : matches(result.values,expected.values,step===5)
    postMessage({ok,...result,changes:trial.getRowsModified()})
  } catch(e) {postMessage({error:e.message})}
}
