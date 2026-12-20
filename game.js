const $=id=>document.getElementById(id)
const add=(parent,tag,text)=>{
  const el=document.createElement(tag)
  el.textContent=text
  parent.append(el)
  return el
}
const key='koka-toopaev-15-v1'
let {step=0,ids=[],mode,historySQL=[],hintSteps=[],extraGoals=[],level}=JSON.parse(localStorage.getItem(key)||'{}')
let catalog=[], guests=[], busy=false
const input=$('sql')
$('help').onclick=()=>$('instructions').showModal()
$('reset').onclick=()=>{
  if(confirm('Kas kustutada praegune mänguseis ja valida uue tööpäeva raskusaste?')){
    localStorage.removeItem(key)
    location.reload()
  }
}
$('clear').onclick=()=>{input.value='';input.focus()}

// Boundaries are counts of confirmed SQL tasks, not the current task number.
const phases=[
  [3,'Kliendid','M3 20v-2a6 6 0 0 1 12 0v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M16 4a3 3 0 0 1 0 6 M17 13q5 1 4 7'],
  [5,'Tellimused','M5 5h4m6 0h4v16H5V5 M9 3h6v4H9z M9 12h6m-6 4h4'],
  [10,'Varud','M3 9h18l-2 11H5z M6 9l4-6m8 6-4-6 M9 13v3m6-3v3'],
  [12,'Köök','M5 10h14v7q0 4-4 4H9q-4 0-4-4z M2 12h3m14 0h3 M8 7q-2-2 0-4m4 4q-2-2 0-4m4 4q-2-2 0-4'],
  [15,'Väljastus','M2 19h20 M4 16a8 8 0 0 1 16 0z M12 8V5m-2 0h4']
]
function progress(){
  const percent=Math.round(step*100/15)
  $('score').textContent=step+' / 15 tehtud'
  $('phase').textContent=(phases.find(([end])=>step<end)?.[1]||'Valmis!')+' · '+percent+'%'
  const bar=$('bar')
  bar.setAttribute('aria-valuenow',percent)
  bar.replaceChildren()
  for(let i=0;i<15;i++)add(bar,'i','').className=i<step?'filled':i===step?'current':''
  const path=$('stages')
  path.replaceChildren()
  let start=0
  for(const [end,label,d] of phases){
    const item=add(path,'li','')
    const done=step>=end
    if(done)item.className='done'
    else if(step>=start)item.setAttribute('aria-current','step')
    const badge=add(item,'span','')
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','0 0 24 24')
    svg.setAttribute('aria-hidden','true')
    const icon=document.createElementNS(svg.namespaceURI,'path')
    icon.setAttribute('d',done?'M4 12l5 5L20 6':d)
    svg.append(icon)
    badge.append(svg)
    add(item,'b',label)
    add(item,'small',done?'Tehtud':step>=start?(step-start)+' / '+(end-start):'Ootel')
    start=end
  }
}

function ticket(card,g,i){
  const checkpoints=[4+i,6,10,11+i,14]
  const labels=['Valitud','Järjekorras','Nimekirjas','Töös','Valmis',mode==='kaasa'?'Pakitud':'Serveeritud']
  const level=checkpoints.filter(n=>step>=n).length
  const row=add(card,'div','')
  row.className='ticket'
  const info=add(row,'div','')
  add(info,'b',g.nimi+' · '+labels[level])
  add(info,'div',g.dishes.map(d=>d.nimi).join(' + '))
  add(info,'small','Ooteaeg '+g.ooteaeg+' min')
  const plates=add(row,'div','')
  plates.className='plates'
  for(const d of g.dishes){
    const image=document.querySelector('.courses img[data-id="'+d.id+'"]').cloneNode()
    image.hidden=false
    image.alt=''
    image.className=level>=4?'cooked':level>=2?'cooking':''
    plates.append(image)
  }
  const meter=add(card,'div','')
  meter.className='orderMeter'
  meter.setAttribute('role','progressbar')
  meter.setAttribute('aria-label',g.nimi+' · tellimuse edenemine')
  meter.setAttribute('aria-valuemax',checkpoints.length)
  meter.setAttribute('aria-valuenow',level)
  meter.setAttribute('aria-valuetext',labels[level])
  checkpoints.forEach((n,j)=>{
    const segment=add(meter,'i','')
    segment.className=step>=n?'filled':step===n-1?'current':''
    segment.title=labels[j+1]
  })
}

function kitchen(){
  const list=$('stock')
  list.replaceChildren()
  const stock=new Map()
  guests.forEach((g,i)=>{
    const card=add(list,'div','')
    ticket(card,g,i)
    for(const d of g.dishes){
      if(!stock.has(d.id))stock.set(d.id,{...d})
      if(step>=11+i)stock.get(d.id).varu--
    }
  })
  $('stockState').textContent=guests.length?guests.map(g=>g.nimi).join(' ja ')+(mode?' · '+(mode==='saal'?'saalis':'kaasa'):''):'Pärast kolmanda ülesande lahendamist saad valida kaks klienti.'
  $('supplies').replaceChildren()
  for(const d of stock.values()){
    const item=add($('supplies'),'div','')
    add(item,'b',d.nimi+' · laos '+d.varu)
    add(item,'div',d.koostis)
  }
  $('inventory').hidden=!guests.length
  if(step>=13)add($('supplies'),'div','Tarvik „'+routes[mode].item+'“ · alles '+(6-guests.flatMap(g=>g.dishes).length))
  for(const img of document.querySelectorAll('.courses img')){
    const id=Number(img.dataset.id)
    img.hidden=!!guests.length&&!stock.has(id)
    img.classList.toggle('ready',guests.some((g,i)=>step>=11+i&&g.dishes.some(d=>d.id===id)))
  }
}

function ending(){
  const route=routes[mode], result=bill(guests,mode)
  const grid=document.querySelector('.grid')
  grid.hidden=true
  const card=document.createElement('article')
  grid.before(card)
  card.className='ending '+mode
  add(card,'small','15 / 15　 ·　 TÖÖPÄEV LÕPETATUD')
  add(card,'h2',route.end)
  add(card,'p',mode==='saal'?'Laud on kaetud ja mõlemad külalised naudivad õhtusööki.':'Mõlemad kliendid said oma road kaasa. Karbid läksid maksma '+result.cost+' €.')
  for(const g of guests)add(card,'p',g.nimi+' · '+g.dishes.map(d=>d.nimi).join(', ')+' · '+(result.minutes<=g.ooteaeg?'Tellimus valmis õigel ajal.':'Tellimus hilines '+(result.minutes-g.ooteaeg)+(result.minutes-g.ooteaeg===1?' minuti.':' minutit.')))
  add(card,'h3',result.minutes+' min · Tulu '+result.total+' €')
  add(card,'p','Müük '+result.sales+' € + jootraha '+result.tips+' € − pakendid '+result.cost+' €')
  const goals=add(card,'section','')
  goals.id='goals'
  goals.setAttribute('aria-live','polite')
  showGoals()
  const again=add(card,'button','Uus tööpäev')
  again.className='restart'
  again.onclick=$('reset').onclick
}

const references={klient_id:'kliendid',roog_id:'road'}

// The diagram and the task cards use the same column and relationship lists.
function setupDiagram(){
  const dialog=$('diagram')
  const links=[]
  const hint=$('joinHint').textContent
  const svg=$('joins')
  const shape=tag=>document.createElementNS(svg.namespaceURI,tag)
  function select(selected){
    for(const edge of links){
      const on=edge===selected
      edge.source.setAttribute('aria-pressed',String(on))
      edge.line.classList.toggle('highlight',on)
      edge.line.classList.toggle('muted',!!selected&&!on)
    }
    for(const node of dialog.querySelectorAll('.destination'))node.classList.remove('destination')
    if(selected)selected.target.classList.add('destination')
    $('joinHint').textContent=selected?selected.join:hint
  }
  function draw(){
    if(!dialog.open)return
    const box=svg.getBoundingClientRect()
    for(const edge of links){
      const from=edge.source.getBoundingClientRect()
      const to=edge.target.getBoundingClientRect()
      const x=from.right-box.left+2, y=from.top+from.height/2-box.top
      const end=to.left-box.left-3
      const dest=to.top+to.height/2-box.top+edge.offset
      const bend=(end-x)*0.48
      edge.path.setAttribute('d','M'+x+' '+y+' C'+(x+bend)+' '+y+' '+(end-bend)+' '+dest+' '+(end-5)+' '+dest)
      edge.dot.setAttribute('cx',x)
      edge.dot.setAttribute('cy',y)
      edge.tip.setAttribute('transform','translate('+end+' '+dest+')')
    }
  }
  for(const name of ['kliendid','road','jarjekord','tellimused','tarvikud']){
    const card=add($(['kliendid','road'].includes(name)?'targets':'sources'),'section','')
    add(card,'h3',name)
    for(const field of tables[name].split(' ')){
      const ref=references[field]
      const row=add(card,ref?'button':'div','')
      row.className='mapField'
      row.id='field-'+name+'-'+field
      add(row,'span',field)
      if(field==='id'||ref)add(row,'b','PK')
      if(!ref)continue
      add(row,'b','FK')
      const join=name+'.'+field+' = '+ref+'.id'
      row.setAttribute('aria-label',name+'.'+field+' viitab veerule '+ref+'.id')
      row.setAttribute('aria-pressed','false')
      const line=shape('g'),path=shape('path'),dot=shape('circle'),tip=shape('path')
      path.setAttribute('fill','none')
      path.setAttribute('stroke','currentColor')
      path.setAttribute('stroke-width',2.5)
      dot.setAttribute('r',3.5)
      tip.setAttribute('d','M0 0 L-9 -5 V5 Z')
      line.append(path,dot,tip)
      svg.append(line)
      const edge={source:row,target:$('field-'+ref+'-id'),join,line,path,dot,tip,
        offset:ref==='road'?0:name==='jarjekord'?-5:5}
      links.push(edge)
      row.onclick=()=>select(row.getAttribute('aria-pressed')==='true'?null:edge)
    }
    if(name==='tarvikud')add(card,'small','Eraldi tabel, seosed puuduvad')
  }
  const observer=new ResizeObserver(draw)
  observer.observe($('map'))
  $('openDiagram').onclick=()=>{
    select(null)
    dialog.showModal()
    dialog.scrollTop=0
    draw()
  }
}
setupDiagram()

function schemaCard(parent,table,columns){
  const card=add(parent,'div','')
  card.className='schemaCard'
  const head=add(card,'button','')
  head.className='table'
  head.setAttribute('aria-label','Vaata tabelit '+table)
  head.onclick=()=>execute('SELECT * FROM '+table,true)
  add(head,'b','▦ '+table)
  add(head,'span','Vaata ridu')
  const fields=add(card,'div','')
  fields.className='fields'
  for(const column of columns.split(' ')){
    const target=references[column]
    if(!target){
      add(fields,'code',column)
      continue
    }
    const link=add(fields,'button','')
    link.className='relation'
    link.title=table+'.'+column+' = '+target+'.id'
    link.setAttribute('aria-label',table+'.'+column+' viitab veerule '+target+'.id. Vaata tabelit '+target)
    const source=add(link,'code',column)
    source.className='source'
    add(link,'span','').className='arrow'
    const destination=add(link,'code',target)
    add(destination,'b','.id')
    link.onclick=()=>execute('SELECT * FROM '+target,true)
  }
}

let practice=null
function taskIndex(){
  return practice ? practiceSteps[practice]-1 : step
}

function showGoals(){
  const missing=remainingGoals(historySQL,extraGoals)
  const panel=$('goals')
  panel.replaceChildren()
  add(panel,'h3','SQL-i õpieesmärgid · '+(features.length-missing.length)+' / '+features.length)
  if(!missing.length){
    add(panel,'p','✓ Kõik õpieesmärgid on saavutatud!').className='success'
    return
  }
  add(panel,'p','Tööpäev on läbi. Puuduvaid võtteid saad harjutada algse ülesande andmetel. Sinu aeg ja tulu jäävad samaks.')
  add(panel,'p','Vali lisaülesanne selle järgi, millist võtet soovid kasutada.')
  const choices=add(panel,'div','')
  choices.className='practiceChoices'
  for(const name of missing){
    const button=add(choices,'button',name+' →')
    button.className='primary'
    button.onclick=()=>{
      if(busy)return
      if(practice===name){input.focus();return}
      practice=name
      const grid=document.querySelector('.grid')
      grid.hidden=false
      renderTask()
      grid.scrollIntoView({block:'start'})
      input.focus({preventScroll:true})
    }
  }
}

function finishPractice(used){
  if(!used.includes(practice)){
    return feedback('Tulemus on õige. '+practicePrompt(practice)+' Proovi uuesti.','error')
  }
  const earned=remainingGoals(historySQL,extraGoals).filter(name=>used.includes(name))
  extraGoals.push(...earned)
  saveProgress()
  practice=null
  document.querySelector('.grid').hidden=true
  showGoals()
  showUsage(historySQL,step,true,extraGoals)
  const result=add($('goals'),'details','')
  add(result,'summary','✓ Lisaülesanne lahendatud · '+earned.join(', ')+' · Vaata tulemust')
  const rows=add(result,'div','')
  rows.className='practiceResult'
  rows.append(...$('output').childNodes)
  result.open=true
  result.querySelector('summary').focus({preventScroll:true})
  $('goals').scrollIntoView({block:'nearest'})
}

const hintLimit=3
function saveProgress(){
  localStorage.setItem(key,JSON.stringify({step,ids,mode,historySQL,hintSteps,extraGoals,level}))
}
function showHint(open){
  const button=$('hintButton'), panel=$('hintSQL')
  const used=hintSteps.includes(taskIndex())
  const left=hintLimit-hintSteps.length
  button.disabled=!used && left<=0
  button.textContent=open?'Peida vihje':used?'Näita vihjet':'Kasuta vihjet'
  button.setAttribute('aria-expanded',String(open))
  $('hintCount').textContent='Vihjeid alles '+left+' / '+hintLimit
  panel.hidden=!open
  panel.textContent=open?sqlHint(recipe(guests,mode)[taskIndex()].sql):''
}
$('hintButton').onclick=()=>{
  if(!hintSteps.includes(taskIndex())){
    if(hintSteps.length>=hintLimit)return
    hintSteps.push(taskIndex())
    saveProgress()
  }
  showHint($('hintSQL').hidden)
}

function showInstructions(){
  const {goal,tags}=recipe(guests,mode)[taskIndex()]
  const {steps,challenge}=instructionsFor(taskIndex(),guests,mode)
  $('goal').textContent=(practice?practicePrompt(practice)+' ':'')+(level==='hard'?challenge:goal)
  $('guide').replaceChildren()
  $('tags').replaceChildren()
  $('guide').hidden=level!=='easy'
  if(level==='easy'){
    steps.forEach(line=>add($('guide'),'li',line))
    tags.split(' ').forEach(tag=>add($('tags'),'code',tag))
  }
}

function render(){
  guests=ids.map(id=>catalog.find(g=>g.id===id))
  kitchen()
  progress()
  showUsage(historySQL,step,step===phases.at(-1)[0],extraGoals)
  if(step===15){
    document.querySelector('.hero p').textContent='Mõlemad tellimused on täidetud. Tööpäev on läbi!'
    return ending()
  }
  renderTask()
}
function renderTask(){
  showHint(false)
  const {title,related}=recipe(guests,mode)[taskIndex()]
  $('number').textContent=practice?'LISAÜLESANNE · '+practice+' · SAMM '+(taskIndex()+1):'ÜLESANNE '+String(step+1).padStart(2,'0')+' / 15 · '+levelNames[level].toUpperCase()
  $('title').textContent=title
  showInstructions()
  $('schema').replaceChildren()
  $('all').replaceChildren()
  document.querySelector('.grid details').open=false
  for(const [table,cols] of Object.entries(tables)){
    const parent=related.split(' ').includes(table)?$('schema'):$('all')
    schemaCard(parent,table,cols)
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
  if(busy||!catalog.length||(step===15&&!practice))return
  busy=true
  $('try').disabled=$('run').disabled=true
  $('menu').hidden=true
  $('next').replaceChildren()
  $('output').replaceChildren()
  feedback('Päring on pooleli…')
  const worker=new Worker('worker.js?v=use33')
  let timer=setTimeout(()=>finish({error:'Andmebaasi laadimine võttis liiga kaua aega. Proovi uuesti.'}),30000)
  worker.onerror=()=>finish({error:'SQLite ei käivitunud. Ava mäng veebiserveri kaudu.'})
  worker.onmessage=e=>{
    if(!e.data.started)return finish(e.data)
    clearTimeout(timer)
    feedback('Päringu täitmine…')
    timer=setTimeout(()=>finish({error:'Päringu täitmine võttis üle viie sekundi.'}),5000)
  }
  worker.postMessage({step:taskIndex(),guests,mode,sql,preview})
  function finish({error,ok,hint,columns,values,changes}){
    clearTimeout(timer)
    worker.terminate()
    busy=false
    $('try').disabled=$('run').disabled=false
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
    }else add($('output'),'p','Mõjutatud ridade arv: '+changes)
    if(preview==='trial')return feedback('Katse õnnestus. Mänguseis ei muutunud. Lahenduse kontrollimiseks vajuta „Käivita päring“.')
    if(preview)return feedback(sql)
    if(hint)return feedback(hint,'error')
    if(!ok)return feedback(!recipe(guests,mode)[taskIndex()].write?'Kontrolli veerge, ridu ja tingimusi. Proovi uuesti.':'Soovitud muudatus jäi tegemata. Eelmine mänguseis on taastatud.','error')
    const used=usedFeatures(sql)
    if(practice)return finishPractice(used)
    feedback('✓ Õige! '+recipe(guests,mode)[step].success,'success')
    if(used.length)add($('output'),'p','Selles lahenduses: '+used.join(' · '))
    nextActions(used)
    $('next').scrollIntoView({block:'nearest'})
  }
}
$('try').onclick=()=>execute(input.value,'trial')
$('run').onclick=()=>execute(input.value)
input.onkeydown=e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();execute(input.value)}
}
function nextActions(used){
  const next=$('next')
  function advance(label,save=()=>{}){
    const button=add(next,'button',label)
    button.className='primary'
    button.onclick=()=>{
      save()
      historySQL[step]=used
      step++
      saveProgress()
      render()
      if(step===15){
        document.querySelector('.ending').scrollIntoView({block:'start'})
        return
      }
      input.focus({preventScroll:true})
      input.closest('.editor').scrollIntoView({block:'nearest'})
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
      add(option,'b',g.id+'. '+g.nimi+' · ooteaeg '+g.ooteaeg+' min')
      add(option,'span',g.dishes.map(d=>d.nimi).join(' + '))
      add(option,'span','Valmistamisaeg '+g.dishes.reduce((n,d)=>n+d.minutid,0)+' min · '+g.dishes.reduce((n,d)=>n+d.hind,0)+' €')
      option.onclick=()=>{
        if(picked.has(g.id))picked.delete(g.id)
        else if(picked.size<2)picked.add(g.id)
        else {summary.textContent='Valiku muutmiseks klõpsa esmalt ühe valitud kliendi nimel.';return}
        option.setAttribute('aria-pressed',String(picked.has(g.id)))
        confirm.disabled=picked.size!==2
        summary.textContent='Valitud '+picked.size+' / 2'
        if(!confirm.disabled){
          const pair=catalog.filter(x=>picked.has(x.id))
          summary.textContent+=' · Valmistamisaeg kokku '+(bill(pair,'saal').minutes-8)+' min. Saalis serveerimiseks kulub veel 8 minutit ja kaasapakkimiseks 3 minutit.'
        }
      }
    }
  }else if(step===11){
    add(next,'p','Õigeks ajaks teenindatud klient jätab 3 € jootraha. Iga karp maksab 1 €. Kuidas soovid tellimused üle anda?')
    for(const [id,r] of Object.entries(routes)){
      const b=bill(guests,id)
      advance(r.label+' · '+b.minutes+' min · õigel ajal '+b.onTime+'/2 · '+b.total+' €',()=>{mode=id})
    }
  }else advance(step===14?'Lõpeta tööpäev →':'Järgmine samm →')
}

function loadMenu(){
  const worker=new Worker('worker.js?v=use33')
  $('try').disabled=$('run').disabled=true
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
    $('try').disabled=$('run').disabled=false
    render()
  }
  worker.postMessage({init:true})
}
const levelNames={easy:'Kerge',medium:'Keskmine',hard:'Raske'}
function enterShift(){
  $('start').remove()
  $('levelName').textContent='　 /　 '+levelNames[level].toUpperCase()
  $('reset').hidden=$('shift').hidden=$('progressArea').hidden=false
  loadMenu()
}

// Older saves with progress but no difficulty used the standard instructions.
if(step>0||hintSteps.length||Object.hasOwn(levelNames,level)){
  if(!Object.hasOwn(levelNames,level))level='medium'
  enterShift()
}else{
  const start=$('start')
  start.reset()
  start.hidden=false
  start.onchange=()=>{$('begin').disabled=!start.elements.level.value}
  start.onsubmit=e=>{
    e.preventDefault()
    const choice=start.elements.level.value
    if(!Object.hasOwn(levelNames,choice))return
    level=choice
    saveProgress()
    enterShift()
    document.querySelector('.grid').scrollIntoView({block:'start'})
  }
}
