const tables={
  kliendid:'id nimi ooteaeg',
  road:'id liik nimi hind minutid koostis varu',
  tellimused:'klient_id roog_id olek',
  jarjekord:'klient_id',
  tarvikud:'id nimi viis varu'
}
const routes={
  saal:{label:'Serveeri saalis',minutes:8,fee:0,item:'taldrik',status:'serveeritud',end:'Õhtusöök saalis'},
  kaasa:{label:'Paki kaasa',minutes:3,fee:1,item:'karp',status:'pakitud',end:'Kaks tellimust kaasa'}
}

function bill(guests,mode){
  const dishes=guests.flatMap(g=>g.dishes)
  const route=routes[mode]
  const minutes=dishes.reduce((n,d)=>n+d.minutid,0)+route.minutes
  const sales=dishes.reduce((n,d)=>n+d.hind,0)
  const onTime=guests.filter(g=>g.ooteaeg>=minutes).length
  const tips=onTime*3
  const cost=route.fee*dishes.length
  return {minutes,sales,onTime,tips,cost,total:sales+tips-cost}
}

// Reference statements use uppercase keywords and lowercase identifiers.
function sqlHint(sql){
  return sql.replace(/'(?:''|[^'])*'|[a-z_]+/g,word=>word.startsWith("'")?word:'____')
    .replace(/, */g,', ').replace(/ (FROM|WHERE|GROUP BY|ORDER BY|LIMIT|INNER JOIN|ON|SET|VALUES) /g,'\n$1 ')+';'
}

// One task describes the requested result, its reference statement and a second data set.
function recipe(guests=[],mode='saal'){
  const tasks=[]
  function task(title,goal,related,tags,sql,success,check,ordered=false){
    tasks.push({title,goal,related,tags,sql,success,check,ordered,write:/^(INSERT|UPDATE|DELETE)/.test(sql)})
  }
  const guestCheck="INSERT INTO kliendid VALUES(6,'Karl',18)"
  const more=guestCheck+"; INSERT INTO tellimused(klient_id,roog_id) VALUES(6,1),(6,2)"
  task('Kes ootavad?', 'Näita tabelist kliendid kõigi klientide id ja nimi.', 'kliendid','SELECT FROM',
    'SELECT id,nimi FROM kliendid','Nüüd tead klientide nimesid ja tunnuseid.',guestCheck)
  task('Kellel on kiire?', 'Näita kahe kõige lühema ooteajaga kliendi nime ja ooteaega. Alusta väiksemast ooteajast.', 'kliendid','ORDER BY LIMIT',
    'SELECT nimi,ooteaeg FROM kliendid ORDER BY ooteaeg LIMIT 2','Nende klientide jaoks on kiirus eriti tähtis.',guestCheck,true)
  task('Vali kaks klienti','Loenda tabelis tellimused iga kliendi road. Kuva klient_id ja ridade arv. Rühmita veeru klient_id järgi.','tellimused','COUNT GROUP BY',
    'SELECT klient_id,COUNT(*) FROM tellimused GROUP BY klient_id',
    'Vali kaks klienti. Võrdle nende ooteaega ja roogade valmistamise aega.',more)
  if(guests.length!==2)return tasks

  const ids=guests.map(g=>g.id).join(', ')
  const n=guests.flatMap(g=>g.dishes).length
  const other=[1,2,3,4,5].find(id=>!guests.some(g=>g.id===id))
  const extraQueue='INSERT INTO jarjekord VALUES('+other+')'
  const extraDish="INSERT INTO road VALUES(4,'lisand','Leib',2,1,'rukkijahu',3); INSERT INTO tellimused(klient_id,roog_id) VALUES("+guests[0].id+",4)"
  // Both guests order the same extra dish only in the duplicate check.
  const sharedDish=extraDish+"; INSERT INTO tellimused(klient_id,roog_id) VALUES("+guests[1].id+",4)"
  const otherDish="; INSERT INTO road VALUES(5,'jook','Mahl',3,1,'õun',4); INSERT INTO tellimused(klient_id,roog_id) VALUES("+other+",5)"
  for(const g of guests){
    task('Võta tellimus vastu · '+g.nimi,'Lisa tabelisse jarjekord üks rida. Veeru klient_id väärtus on '+g.id+'.','jarjekord','INSERT INTO VALUES',
      'INSERT INTO jarjekord VALUES ('+g.id+')',g.nimi+' on järjekorras.',extraQueue)
  }
  task('Koosta töönimekiri','Näita tabelist tellimused klientide '+ids+' tellitud roogade tunnuseid (roog_id). Näita iga tunnust ainult üks kord.','tellimused','DISTINCT WHERE IN',
    'SELECT DISTINCT roog_id FROM tellimused WHERE klient_id IN ('+ids+')','Töönimekiri on valmis.',sharedDish+otherDish)
  task('Leia salvrätid','Näita ainult tarviku nime. Nimi peab algama tähtedega „salv“ ja varu peab olema vähemalt 2.','tarvikud','LIKE % AND >=',
    "SELECT nimi FROM tarvikud WHERE nimi LIKE 'salv%' AND varu>=2",'Salvrätte jätkub mõlemale kliendile.',"INSERT INTO tarvikud VALUES(6,'salvrätipakk','saal',2),(7,'taskusalvrätt','kaasa',4)")
  task('Kontrolli tarvikuid','Näita nime ja varu, kui tarviku nimi on „taldrik“ või „karp“.','tarvikud','WHERE OR',
    "SELECT nimi,varu FROM tarvikud WHERE nimi='taldrik' OR nimi='karp'",'Vajad '+n+' taldrikut või karpi.',"UPDATE tarvikud SET varu=varu+1")
  task('Leia roogade nimed','Näita kõigi tellimuste klient_id ja roa nime. Ühenda tabelid tingimusega tellimused.roog_id = road.id.','tellimused road','INNER JOIN ON',
    'SELECT klient_id,nimi FROM tellimused INNER JOIN road ON tellimused.roog_id=road.id','Iga tellitud roa nimi on nüüd näha.',more)
  const dishIds=g=>g.dishes.map(d=>d.id).join(', ')
  const first=dishIds(guests[0])
  task('Arvuta valmistamisaeg · '+guests[0].nimi,'Liida tabelis road veeru minutid väärtused ainult nende roogade puhul, mille id on loendis ('+first+'). Näita ainult summat.','road','SUM WHERE IN',
    'SELECT SUM(minutid) FROM road WHERE id IN ('+first+')','Esimese tellimuse aeg on teada.',"UPDATE road SET minutid=minutid+1; INSERT INTO road VALUES(4,'lisand','Leib',2,1,'jahu',5)")
  for(const g of guests){
    const list=dishIds(g)
    task('Valmista road · '+g.nimi,'Vähenda tabelis road varu ühe võrra (varu = varu - 1). Muuda ainult ridu, mille id on loendis ('+list+').','road','UPDATE SET WHERE IN',
      'UPDATE road SET varu=varu-1 WHERE id IN ('+list+')','Valmis: '+g.dishes.map(d=>d.nimi).join(', ')+'.',"UPDATE road SET varu=varu+2; INSERT INTO road VALUES(4,'lisand','Leib',2,1,'jahu',5)")
  }
  const route=routes[mode]
  task(mode==='saal'?'Kata laud':'Täida karbid','Vähenda tabelis tarvikud varu '+n+' võrra ainult real, kus nimi on „'+route.item+'“.','tarvikud','UPDATE SET WHERE',
    "UPDATE tarvikud SET varu=varu-"+n+" WHERE nimi='"+route.item+"'",'Iga portsjon on omal kohal.',"UPDATE tarvikud SET varu=varu+1")
  task(mode==='saal'?'Vii road lauda':'Anna pakid üle','Muuda tabelis tellimused olek väärtuseks „'+route.status+'“. Muuda ainult kliente, kelle klient_id on loendis ('+ids+').','tellimused','UPDATE SET WHERE IN',
    "UPDATE tellimused SET olek='"+route.status+"' WHERE klient_id IN ("+ids+")",'Mõlemad kliendid said oma tellimuse.',extraDish+otherDish)
  task('Sulge tööpäev','Kustuta tabelist jarjekord ainult read, mille klient_id on loendis ('+ids+').','jarjekord','DELETE FROM WHERE IN',
    'DELETE FROM jarjekord WHERE klient_id IN ('+ids+')','Tööpäev on läbi. Vaata kokkuvõtet.',extraQueue)
  return tasks
}
