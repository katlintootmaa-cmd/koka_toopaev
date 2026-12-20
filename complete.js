const menu=$('menu')
let active=0
function suggest(){
  const prefix=input.value.slice(0,input.selectionStart)
  const word=prefix.match(/[a-z_]+$/i)?.[0]
  menu.hidden=true
  if(!word || prefix.split("'").length%2===0)return
  const context=prefix.slice(0,-word.length).trim().toUpperCase()
  const names=Object.keys(tables)
  const fields=Object.values(tables).join(' ').split(' ')
  let options=['SELECT','UPDATE','INSERT','DELETE','WITH']
  if(/\b(FROM|JOIN|INTO|UPDATE)$/.test(context)) options=names
  else if(context==='DELETE') options=['FROM']
  else if(context==='INSERT') options=['INTO']
  else if(/\b(GROUP|ORDER)$/.test(context)) options=['BY']
  else if(context) options=['DISTINCT','FROM','WHERE','AND','OR','LIKE','IN','ORDER BY','ASC','DESC','LIMIT','INNER JOIN','JOIN','ON','COUNT','SUM','GROUP BY','SET','VALUES','AS','SELECT',...fields,...names]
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
