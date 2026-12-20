const $=id=>document.getElementById(id)
const add=(parent,tag,text)=>{
  const el=document.createElement(tag)
  el.textContent=text
  parent.append(el)
  return el
}
const key='lasanje-v1'
let {step,sort,oven=1}=JSON.parse(localStorage.getItem(key)||'{"step":0,"sort":1}')
let busy=false
const input=$('sql')
$('help').onclick=()=>document.querySelector('dialog').showModal()
$('reset').onclick=()=>{
  if(confirm('Kas taastada köögi algseis ja alustada esimesest ülesandest?')){
    localStorage.removeItem(key)
    location.reload()
  }
}
$('clear').onclick=()=>{input.value='';input.focus()}
const art=fetch('lasanje.svg?v=layers1').then(r=>r.text()).then(text=>{
  const svg=new DOMParser().parseFromString(text,'image/svg+xml').documentElement
  const stack=svg.querySelector('#stack')
  if(!stack)return
  document.querySelector('.hero img').replaceWith(svg)
  paintDish(svg)
}).catch(()=>{}) // The static illustration remains available offline.

function paintDish(svg){
  if(!svg)return
  const stack=svg.querySelector('#stack')
  stack.replaceChildren()
  for(let i=0;i<step;i++){
    const layer=document.createElementNS(svg.namespaceURI,'use')
    layer.setAttribute('href','#layer')
    layer.setAttribute('y',23-i*69/9)
    stack.append(layer)
  }
  const top=svg.querySelector('#top')
  top.style.display=step?'':'none'
  top.setAttribute('transform','translate(0 '+(10-step)*69/9+')')
  svg.querySelector('#garnish').style.display=step===10?'':'none'
  svg.setAttribute('aria-label','Lasanje, '+step+' kihti kümnest')
}

function kitchen(){
  paintDish(document.querySelector('.hero svg'))
  const list=$('stock')
  list.replaceChildren()
  const items=['Laud 7','6 portsjonit','Pastaplaadid · 350 g','Valge kaste ja täidis',
    'Mozzarella · 220 g','Parmesan · 80 g',sort===1?'Roma · 700 g':'Kirss · 600 g']
  const count=step<5?step:step===5?6:7
  for(const item of items.slice(0,count))add(list,'span',item)
  const status=['Ootan tellimust','Tellimus käes','Vajan 300 g pastat','Pasta olemas','Kastmed valmis',
    'Juust riivitud','Kõik koostisosad olemas','Vorm täidetud','Ahi '+oven+' valitud','Lasanje küps','Serveeritud']
  $('stockState').textContent=status[step]
}

function render(){
  kitchen()
  const done=step===10
  $('score').textContent=step+' / 10 tehtud'
  $('phase').textContent=['Tellimus','Tellimus','Ettevalmistus','Kastmed','Juust','Tomatid','Ladumine','Varud','Küpsetamine','Serveerimine','Valmis!'][step]
  $('bar').replaceChildren()
  for(let i=0;i<10;i++) add($('bar'),'i','').className=i<step?'filled':i===step?'current':''
  if(done){
    document.querySelector('h1').textContent='Valmis!'
    document.querySelector('.hero p').textContent='Kõik kuus portsjonit jõudsid seitsmendasse lauda. Tööpäev on läbi!'
    document.querySelector('.grid').replaceChildren()
    const card=add(document.querySelector('.grid'),'article','')
    card.style.gridColumn='1/-1'
    add(card,'small','10 / 10　 ·　 TÖÖPÄEV LÕPETATUD')
    add(card,'h2','Head isu, laud 7!')
    add(card,'p',sort===1?'Kasutasid 700 g sordi „Roma“ tomateid. Küpsetasid lasanjet 180 °C juures 40 minutit.':'Kasutasid 600 g sordi „Kirss“ tomateid. Küpsetasid lasanjet 200 °C juures 30 minutit.')
    add(card,'p','Ahi '+oven+' · Aega jäi '+(45-(sort===1?40:30)-(oven===1?5:15))+' minutit. '+(oven===2?'Säästsid eelsoojenduse.':'Kasutasid vaba ahju.'))
    const again=add(card,'button','Mängi uuesti')
    again.className='primary'
    again.onclick=$('reset').onclick
    return
  }
  const [title,goal,related,tags]=recipe(sort,oven)[step]
  $('number').textContent='ÜLESANNE '+String(step+1).padStart(2,'0')+' / 10'
  $('title').textContent=title
  $('goal').textContent=goal
  $('tags').replaceChildren()
  tags.split(' ').forEach(tag=>add($('tags'),'code',tag))
  $('schema').replaceChildren()
  $('all').replaceChildren()
  document.querySelector('details').open=false
  for(const [table,cols] of Object.entries(tables)){
    const parent=related.split(' ').includes(table)?$('schema'):$('all')
    const b=add(parent,'button','')
    b.className='table'
    add(b,'b','▦  '+table)
    add(b,'span',cols.split(' ').join(' · '))
    if(cols.includes('sort_id')) add(b,'span','sort_id = sordid.id')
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
  if(busy)return
  busy=true
  $('run').disabled=true
  $('menu').hidden=true
  $('next').replaceChildren()
  $('output').replaceChildren()
  feedback('Päring on pooleli…')
  const worker=new Worker('worker.js?v=kitchen3')
  let timer=setTimeout(()=>finish({error:'Andmebaasi laadimine võttis liiga kaua aega. Proovi uuesti.'}),30000)
  worker.onerror=()=>finish({error:'SQLite ei käivitunud. Ava mäng veebiserveri kaudu.'})
  worker.onmessage=e=>{
    if(!e.data.started)return finish(e.data)
    clearTimeout(timer)
    feedback('Päring töötab…')
    timer=setTimeout(()=>finish({error:'Päringu täitmine võttis üle viie sekundi.'}),5000)
  }
  worker.postMessage({step,sort,oven,sql,preview})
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
    if(!ok)return feedback(step<6?'Kontrolli veerge, ridu ja tingimusi. Proovi uuesti.':'Soovitud muudatus jäi tegemata. Taastasin eelmise seisu.','error')
    feedback('✓ Õige! '+recipe(sort,oven)[step][5],'success')
    function advance(label,choice,selected=oven){
      const button=add($('next'),'button',label)
      button.className='primary'
      button.onclick=()=>{
        sort=choice
        oven=selected
        step++
        localStorage.setItem(key,JSON.stringify({step,sort,oven}))
        render()
        window.scrollTo(0,0)
      }
      return button
    }
    if(step===5){
      advance('Roma · 40 min · ainult ahi 1',1)
      advance('Kirss · 30 min · mõlemad ahjud',2)
    }else if(step===7){
      const cook=sort===1?40:30
      add($('next'),'p','Serveerimiseni on 45 minutit. Ahi 1 vajab 5 minutit eelsoojendust. Ahi 2 vabaneb 15 minuti pärast ja säästab eelsoojenduse.')
      for(const id of [1,2]){
        const total=cook+(id===1?5:15)
        const button=advance('Ahi '+id+' · '+total+' min',sort,id)
        if(total>45){
          button.disabled=true
          button.textContent+=' · jääd hiljaks'
        }
      }
    }else advance(step===9?'Lõpeta tööpäev →':'Järgmine samm →',sort)
    $('next').scrollIntoView({block:'nearest'})
  }
}
$('run').onclick=()=>execute(input.value)
input.onkeydown=e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();execute(input.value)}
}
render()
