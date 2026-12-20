// Track syntax only after SQLite has accepted the solution. Never grade by keywords.
const features=['SELECT','FROM','DISTINCT','WHERE','Võrdlused','AND','OR','IN','LIKE','ORDER BY','LIMIT','INNER JOIN','COUNT','SUM','GROUP BY','INSERT','UPDATE','DELETE']

function usedFeatures(sql){
  // Keep quoted values as opaque tokens, so their contents cannot earn credit.
  const tokens=(sql.match(/--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`|\[[^\]]*\]|[\w$\u0080-\uffff]+|<>|!=|==|<=|>=|\S/g)||[])
    .filter(t=>!t.startsWith('--')&&!t.startsWith('/*')).map(t=>t.toUpperCase())
  const found=new Set()
  let target=false
  for(let i=0;i<tokens.length;i++){
    const t=tokens[i], prev=tokens[i-1], next=tokens[i+1]
    if(t==='SET')target=true
    if(['WHERE','RETURNING','FROM'].includes(t))target=false
    if(['=','==','!=','<>','<','>','<=','>='].includes(t)){
      if(!target||t!=='=')found.add('Võrdlused')
    }
    if(t==='LIKE'&&next?.startsWith("'")&&!/[%_]/.test(next)&&tokens[i+2]!=='|')continue
    if(t==='JOIN'&&!['LEFT','RIGHT','FULL','CROSS','OUTER','NATURAL'].includes(prev)){
      let depth=0
      for(let j=i+1;j<tokens.length;j++){
        const token=tokens[j]
        if(token==='(')depth++
        if(token===')')depth--
        if(depth<0||(!depth&&['JOIN','WHERE','GROUP','ORDER','LIMIT','UNION'].includes(token)))break
        if(!depth&&token==='ON'){found.add('INNER JOIN');break}
      }
    }
    if((t==='GROUP'||t==='ORDER')&&next==='BY')found.add(t+' BY')
    if((t==='SUM'||t==='COUNT')&&next!=='(')continue
    if(t==='OR'&&(prev==='INSERT'||prev==='UPDATE'))continue
    if(t==='FROM'&&(prev==='DELETE'||prev==='DISTINCT'))continue
    if(features.includes(t))found.add(t)
  }
  return features.filter(f=>found.has(f))
}

// Each goal points to a task whose reference solution demonstrates it.
const practiceSteps={
  SELECT:1,FROM:1,DISTINCT:6,WHERE:6,Võrdlused:7,AND:7,OR:8,IN:6,LIKE:7,
  'ORDER BY':2,LIMIT:2,'INNER JOIN':9,COUNT:3,SUM:10,'GROUP BY':3,
  INSERT:4,UPDATE:11,DELETE:15
}
function remainingGoals(history,extra){
  const done=new Set([...history.flat(),...extra])
  return features.filter(name=>!done.has(name))
}
function practicePrompt(name){
  if(name==='Võrdlused')return 'Võrdle laoseisu nõutud kogusega, kasutades võrdlusmärki (nt >=).'
  if(name==='LIKE')return 'Kasuta tekstimustri otsimiseks LIKE ja metamärki % või _.'
  if(name==='INNER JOIN')return 'Ühenda tabelid tingimusega INNER JOIN … ON.'
  if(name==='COUNT'||name==='SUM')return 'Kasuta funktsiooni '+name+'.'
  return 'Kasuta lahenduses märksõna '+name+'.'
}

function showUsage(history,step,finished,extra=[]){
  const grid=$('usageList')
  grid.replaceChildren()
  let total=0
  for(const name of features){
    const steps=[]
    history.forEach((used,i)=>{if(used?.includes(name))steps.push(i+1)})
    const item=add(grid,'li','')
    if(steps.length||extra.includes(name)){item.className='used';total++}
    add(item,'b',(steps.length?'✓ ':'○ ')+name)
    add(item,'span',steps.length?'Sammud: '+steps.join(', '):extra.includes(name)?'Lisaülesanne':'Proovimata')
  }
  $('usageScore').textContent=total+' / '+features.length
  $('usageNote').textContent=!finished&&history.filter(Boolean).length<step
    ? 'Varasemate salvestatud sammude SQL ei ole teada. Täieliku ülevaate saad uues mängus.'
    : total===features.length?'Kõik 18 võimalust on kasutatud!':finished?'Puuduvaid võtteid saad harjutada kokkuvõtte juures.':'Arvesse lähevad kinnitatud lahendused. Ka teistsugune õige lahendus viib edasi.'
  if(finished)$('usage').open=true
}
