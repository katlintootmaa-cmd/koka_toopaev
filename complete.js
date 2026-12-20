const menu=$('menu')
let active=0
function suggest(){
  const prefix=input.value.slice(0,input.selectionStart)
  const qualified=prefix.match(/\b(\w+)\.(\w*)$/)
  const word=qualified?qualified[2]:prefix.match(/[a-z_]+$/i)?.[0]
  menu.hidden=true
  const clean=prefix.replace(/'(?:''|[^'])*'|--[^\n]*\n|\/\*[\s\S]*?\*\//g,' ')
  if(word===undefined || /'|--|\/\*/.test(clean))return
  const context=clean.slice(0,clean.length-word.length).trim().toUpperCase()
  const names=Object.keys(tables)
  const refs=new Map()
  const query=input.value.replace(/'(?:''|[^'])*'|--[^\n]*|\/\*[\s\S]*?\*\//g,' ')
  for(const match of query.matchAll(/\b(?:FROM|JOIN|UPDATE|INTO)\s+(\w+)(?:\s+(?:AS\s+)?(?!(?:WHERE|SET|INNER|LEFT|RIGHT|JOIN|ON|ORDER|GROUP|LIMIT|VALUES)\b)(\w+))?/gi)){
    const table=match[1].toLowerCase()
    if(!names.includes(table))continue
    refs.set(table,table)
    if(match[2])refs.set(match[2].toLowerCase(),table)
  }
  const sources=refs.size?[...new Set(refs.values())]:names
  const fields=sources.flatMap(t=>tables[t].split(' '))
  let options=['SELECT','UPDATE','INSERT','DELETE','WITH']
  if(qualified){
    const ref=qualified[1].toLowerCase()
    const table=refs.get(ref)||ref
    if(!names.includes(table))return
    options=tables[table].split(' ')
  }
  else if(/\b(FROM|JOIN|INTO|UPDATE)$/.test(context)) options=names
  else if(context==='DELETE') options=['FROM']
  else if(context==='INSERT') options=['INTO']
  else if(/\b(GROUP|ORDER)$/.test(context)) options=['BY']
  else if(/\bINNER$/.test(context)) options=['JOIN']
  else if(/\bUPDATE\s+\w+$/.test(context)) options=['SET']
  else if(/\b(WHERE|AND|OR|ON|SET|BY)$/.test(context)) options=[...fields,...refs.keys(),'SUM','COUNT']
  else if(context) options=['DISTINCT','FROM','WHERE','AND','OR','LIKE','IN','ORDER BY','ASC','DESC','LIMIT','INNER JOIN','JOIN','ON','COUNT','SUM','GROUP BY','SET','VALUES','AS','SELECT',...fields,...refs.keys()]
  menu.replaceChildren()
  active=0
  for(const item of new Set(options)){
    if(!item.toLowerCase().startsWith(word.toLowerCase())||item===word)continue
    const option=add(menu,'button',item)
    option.onmousedown=e=>e.preventDefault()
    option.onclick=()=>{
      const end=input.selectionStart
      input.setRangeText(item,end-word.length,end,'end')
      menu.hidden=true
      input.focus()
    }
  }
  if(menu.firstChild){menu.hidden=false;menu.firstChild.className='selected'}
}
input.oninput=suggest
input.onblur=input.onclick=()=>menu.hidden=true
input.addEventListener('keydown',e=>{
  if(menu.hidden)return
  if(e.key==='Escape'){menu.hidden=true;return}
  if(e.key==='Tab'||(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey)){
    e.preventDefault()
    menu.children[active].click()
  }else if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault()
    const n=menu.children.length
    menu.children[active].className=''
    active=(active+(e.key==='ArrowDown'?1:-1)+n)%n
    menu.children[active].className='selected'
    menu.children[active].scrollIntoView({block:'nearest'})
  }else if(e.key!=='Shift')menu.hidden=true
})
