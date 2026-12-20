const $=id=>document.getElementById(id)
const add=(parent,tag,text)=>{
  const el=document.createElement(tag)
  el.textContent=text
  parent.append(el)
  return el
}
const key='koka-toopaev-20-v1'
let {step=0,ids=[],mode}=JSON.parse(localStorage.getItem(key)||'{}')
let catalog=[], guests=[], busy=false
const input=$('sql')
$('help').onclick=()=>document.querySelector('dialog').showModal()
$('reset').onclick=()=>{
  if(confirm('Kas taastada köögi algseis ja alustada esimesest ülesandest?')){
    localStorage.removeItem(key)
    location.reload()
  }
}
$('clear').onclick=()=>{input.value='';input.focus()}

function kitchen(){
  const list=$('stock')
  list.replaceChildren()
  const stock=new Map()
  guests.forEach((g,i)=>{
    const card=add(list,'div','')
    const start=10+i*3
    const state=step>=19?routes[mode].status:step>=start+3?'valmis':step>start?'töös':step>=4+i?'järjekorras':'valitud'
    add(card,'b',g.nimi+' · '+state)
    add(card,'div',g.dishes.map(d=>d.nimi).join(' + '))
    add(card,'small','Ooteaeg '+g.ooteaeg+' min')
    for(const d of g.dishes){
      if(!stock.has(d.id))stock.set(d.id,{...d})
      if(step>=start+2)stock.get(d.id).varu--
    }
  })
  $('stockState').textContent=guests.length?guests.map(g=>g.nimi).join(' ja ')+(mode?' · '+(mode==='saal'?'saalis':'kaasa'):''):'Vali kaks klienti pärast kolmandat päringut.'
  $('supplies').replaceChildren()
  for(const d of stock.values()){
    const item=add($('supplies'),'div','')
    add(item,'b',d.nimi+' · laos '+d.varu)
    add(item,'div',d.koostis)
  }
  $('inventory').hidden=!guests.length
  if(step>=18)add($('supplies'),'div','Tarvik „'+routes[mode].item+'“ · alles '+(6-guests.flatMap(g=>g.dishes).length))
  for(const img of document.querySelectorAll('.courses img')){
    const id=Number(img.dataset.id)
    img.hidden=!!guests.length&&!stock.has(id)
    img.classList.toggle('ready',guests.some((g,i)=>step>=13+i*3&&g.dishes.some(d=>d.id===id)))
  }
}

function ending(){
  const route=routes[mode], result=bill(guests,mode)
  const grid=document.querySelector('.grid')
  grid.replaceChildren()
  const card=add(grid,'article','')
  card.className='ending '+mode
  add(card,'small','20 / 20　 ·　 TÖÖPÄEV LÕPETATUD')
  add(card,'h2',route.end)
  add(card,'p',mode==='saal'?'Laud on kaetud ja mõlemad külalised naudivad õhtusööki.':'Mõlemad kliendid said oma road kaasa. Karbid läksid maksma '+result.cost+' €.')
  for(const g of guests)add(card,'p',g.nimi+' · '+g.dishes.map(d=>d.nimi).join(', ')+' · '+(result.minutes<=g.ooteaeg?'õigeks ajaks':'hilinesid '+(result.minutes-g.ooteaeg)+' min'))
  add(card,'h3',result.minutes+' min · Tulu '+result.total+' €')
  add(card,'p','Müük '+result.sales+' € + jootraha '+result.tips+' € − pakendid '+result.cost+' €')
  const again=add(card,'button','Uus tööpäev')
  again.className='primary'
  again.onclick=$('reset').onclick
}

function render(){
  guests=ids.map(id=>catalog.find(g=>g.id===id))
  kitchen()
  $('score').textContent=step+' / 20 tehtud'
  $('phase').textContent=step===20?'Valmis!':step<3?'Külalised':step<10?'Ettevalmistus':step<16?'Köök':'Väljastamine'
  $('bar').replaceChildren()
  for(let i=0;i<20;i++)add($('bar'),'i','').className=i<step?'filled':i===step?'current':''
  if(step===20){
    document.querySelector('.hero p').textContent='Mõlemad tellimused on täidetud. Tööpäev on läbi!'
    return ending()
  }
  const {title,goal,related,tags}=recipe(guests,mode)[step]
  $('number').textContent='ÜLESANNE '+String(step+1).padStart(2,'0')+' / 20'
  $('title').textContent=title
  $('goal').textContent=goal
  $('tags').replaceChildren()
  tags.split(' ').forEach(tag=>add($('tags'),'code',tag))
  $('schema').replaceChildren()
  $('all').replaceChildren()
  document.querySelector('.grid details').open=false
  for(const [table,cols] of Object.entries(tables)){
    const parent=related.split(' ').includes(table)?$('schema'):$('all')
    const b=add(parent,'button','')
    b.className='table'
    add(b,'b','▦  '+table)
    add(b,'span',cols.split(' ').join(' · '))
    if(cols.includes('klient_id'))add(b,'span','klient_id = kliendid.id')
    if(cols.includes('roog_id'))add(b,'span','roog_id = road.id')
    b.onclick=()=>execute('SELECT * FROM '+table,true)
  }
  input.value=''
  $('output').replaceChildren()
  $('next').replaceChildren()
  feedback('Käivita päring, et näha tulemust.')
}
function feedback(text,style=''){
  $('feedback').textContent=text
  $('feedback').className=style
}
function execute(sql,preview=false){
  if(busy||!catalog.length)return
  busy=true
  $('run').disabled=true
  $('menu').hidden=true
  $('next').replaceChildren()
  $('output').replaceChildren()
  feedback('Päring on pooleli…')
  const worker=new Worker('worker.js?v=shift1')
  let timer=setTimeout(()=>finish({error:'Andmebaasi laadimine võttis liiga kaua aega. Proovi uuesti.'}),30000)
  worker.onerror=()=>finish({error:'SQLite ei käivitunud. Ava mäng veebiserveri kaudu.'})
  worker.onmessage=e=>{
    if(!e.data.started)return finish(e.data)
    clearTimeout(timer)
    feedback('Päring töötab…')
    timer=setTimeout(()=>finish({error:'Päringu täitmine võttis üle viie sekundi.'}),5000)
  }
  worker.postMessage({step,guests,mode,sql,preview})
  function finish({error,ok,hint,columns,values,changes}){
    clearTimeout(timer)
    worker.terminate()
    busy=false
    $('run').disabled=false
    if(error)return feedback(error,'error')
    if(columns.length){
      const table=add($('output'),'table','')
      const head=table.insertRow()
      columns.forEach(c=>add(head,'th',c))
      values.forEach(row=>{
        const tr=table.insertRow()
        row.forEach(value=>add(tr,'td',value??'NULL'))
      })
      if(!values.length)add($('output'),'p','0 rida')
    }else add($('output'),'p','Muudetud ridu: '+changes)
    if(preview)return feedback(sql)
    if(hint)return feedback(hint,'error')
    if(!ok)return feedback(!recipe(guests,mode)[step].write?'Kontrolli veerge, ridu ja tingimusi. Proovi uuesti.':'Soovitud muudatus jäi tegemata. Taastasin eelmise seisu.','error')
    feedback('✓ Õige! '+recipe(guests,mode)[step].success,'success')
    nextActions()
    $('next').scrollIntoView({block:'nearest'})
  }
}
$('run').onclick=()=>execute(input.value)
input.onkeydown=e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();execute(input.value)}
}
function nextActions(){
  const next=$('next')
  function advance(label,save=()=>{}){
    const button=add(next,'button',label)
    button.className='primary'
    button.onclick=()=>{
      save()
      step++
      localStorage.setItem(key,JSON.stringify({step,ids,mode}))
      render()
      window.scrollTo(0,0)
    }
    return button
  }
  if(step===2){
    const picked=new Set()
    const options=add(next,'div','')
    options.className='guests'
    const summary=add(next,'p','Valitud 0 / 2')
    const confirm=advance('Kinnita kliendid →',()=>{ids=[...picked]})
    confirm.disabled=true
    for(const g of catalog){
      const option=add(options,'button','')
      option.setAttribute('aria-pressed','false')
      add(option,'b',g.id+'. '+g.nimi+' · '+g.ooteaeg+' min')
      add(option,'span',g.dishes.map(d=>d.nimi).join(' + '))
      add(option,'span',g.dishes.reduce((n,d)=>n+d.minutid,0)+' min tööd · '+g.dishes.reduce((n,d)=>n+d.hind,0)+' €')
      option.onclick=()=>{
        if(picked.has(g.id))picked.delete(g.id)
        else if(picked.size<2)picked.add(g.id)
        else {summary.textContent='Valiku muutmiseks vabasta esmalt üks klient.';return}
        option.setAttribute('aria-pressed',String(picked.has(g.id)))
        confirm.disabled=picked.size!==2
        summary.textContent='Valitud '+picked.size+' / 2'
        if(!confirm.disabled){
          const pair=catalog.filter(x=>picked.has(x.id))
          summary.textContent+=' · Köögis '+(bill(pair,'saal').minutes-8)+' min. Lisa saalis 8 või kaasa müües 3 minutit.'
        }
      }
    }
  }else if(step===15){
    add(next,'p','Õigeks ajaks teenindatud klient jätab 3 € jootraha. Iga karp maksab 1 €. Kuidas väljastad mõlemad tellimused?')
    for(const [id,r] of Object.entries(routes)){
      const b=bill(guests,id)
      advance(r.label+' · '+b.minutes+' min · õigel ajal '+b.onTime+'/2 · '+b.total+' €',()=>{mode=id})
    }
  }else advance(step===19?'Lõpeta tööpäev →':'Järgmine samm →')
}

function loadMenu(){
  const worker=new Worker('worker.js?v=shift1')
  $('run').disabled=true
  feedback('Laadin köögi andmeid…')
  function fail(){
    clearTimeout(timeout)
    worker.terminate()
    feedback('Köögi andmeid ei saanud laadida. Värskenda lehte.','error')
  }
  const timeout=setTimeout(fail,30000)
  worker.onerror=fail
  worker.onmessage=({data})=>{
    if(!data.catalog)return fail()
    clearTimeout(timeout)
    worker.terminate()
    catalog=data.catalog
    $('run').disabled=false
    render()
  }
  worker.postMessage({init:true})
}
loadMenu()
