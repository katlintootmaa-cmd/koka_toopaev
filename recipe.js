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

// One task describes the requested result, its reference statement and a second data set.
function recipe(guests=[],mode='saal'){
  const tasks=[]
  function task(title,goal,related,tags,sql,success,check,ordered=false){
    tasks.push({title,goal,related,tags,sql,success,check,ordered,write:/^(INSERT|UPDATE|DELETE)/.test(sql)})
  }
  const guestCheck="INSERT INTO kliendid VALUES(6,'Karl',18)"
  const more=guestCheck+"; INSERT INTO tellimused(klient_id,roog_id) VALUES(6,1),(6,2)"
  task('Kes ootavad?','Kuva kõigi klientide id, nimi ja ooteaeg minutites. Ooteaeg näitab, kui kaua klient on valmis ootama.','kliendid','SELECT FROM',
    'SELECT id,nimi,ooteaeg FROM kliendid','Jäta meelde, kellel on kiire.',guestCheck)
  task('Leia kaks suurimat tellimust','Loenda iga kliendi tellitud road. Kuva klient_id ja roogade arv. Näita kaht esimest, alustades suurimast arvust. Viigi korral eelista väiksemat klient_id väärtust.','tellimused','COUNT GROUP BY ORDER BY DESC LIMIT',
    'SELECT klient_id,COUNT(*) FROM tellimused GROUP BY klient_id ORDER BY COUNT(*) DESC,klient_id LIMIT 2',
    'Rohkem käike tähendab ka rohkem tööd.',"INSERT INTO tellimused(klient_id,roog_id) VALUES (2,1)",true)
  task('Vali kaks klienti','Ühenda tellimused ja road. Kuva iga tellitud roa kohta klient_id, roa nimi, hind eurodes ja valmistamisaeg minutites. Pärast päringut vali kaks klienti.','tellimused road','INNER JOIN ON',
    'SELECT t.klient_id,r.nimi,r.hind,r.minutid FROM tellimused t INNER JOIN road r ON t.roog_id=r.id',
    'Vali kaks tellimust. Köögis valmib korraga üks portsjon ja mõlemad tellimused väljastad korraga.',more)
  if(guests.length!==2)return tasks

  const ids=guests.map(g=>g.id).join(', ')
  const dishes=guests.flatMap(g=>g.dishes)
  const n=dishes.length
  const other=[1,2,3,4,5].find(id=>!guests.some(g=>g.id===id))
  const extraQueue='INSERT INTO jarjekord VALUES('+other+')'
  const extraDish="INSERT INTO road VALUES(4,'lisand','Leib',2,1,'rukkijahu',3); INSERT INTO tellimused(klient_id,roog_id) VALUES("+guests[0].id+",4)"
  // Both guests order the same extra dish only in the duplicate check.
  const sharedDish=extraDish+"; INSERT INTO tellimused(klient_id,roog_id) VALUES("+guests[1].id+",4)"
  const otherDish="; INSERT INTO road VALUES(5,'jook','Mahl',3,1,'õun',4); INSERT INTO tellimused(klient_id,roog_id) VALUES("+other+",5)"
  for(const g of guests){
    task('Võta tellimus vastu · '+g.nimi,'Lisa tabelisse jarjekord ainult üks klient. '+g.nimi+' tunnus on '+g.id+'.','jarjekord kliendid','INSERT INTO VALUES',
      'INSERT INTO jarjekord(klient_id) VALUES ('+g.id+')',g.nimi+' on nüüd köögi järjekorras.',extraQueue)
  }
  task('Koosta töönimekiri','Kuva klientide '+ids+' tellitud roogade erinevad roog_id väärtused. Iga tunnus peab esinema ühe korra.','tellimused','DISTINCT WHERE IN',
    'SELECT DISTINCT roog_id FROM tellimused WHERE klient_id IN ('+ids+')','Nüüd tead, milliseid roogi valmistada.',sharedDish+otherDish)
  task('Arvuta müügitulu','Ühenda tellimused ja road. Kuva ühel real portsjonite arv ning hindade summa klientidele '+ids+'. Arvesta ainult tellimusi olekuga „ootel“.','tellimused road','COUNT SUM INNER JOIN WHERE IN AND',
    "SELECT COUNT(*),SUM(r.hind) FROM tellimused t INNER JOIN road r ON t.roog_id=r.id WHERE t.klient_id IN ("+ids+") AND t.olek='ootel'",
    'Iga portsjon vajab oma taldrikut või karpi.',extraDish+"; UPDATE tellimused SET olek='valmis' WHERE klient_id="+guests[1].id)
  task('Leia salvrätid','Leia tarvikud, mille nimi algab tähtedega „salv“ ja mille varu on vähemalt 2. Kuva nimi ja varu.','tarvikud','LIKE % AND >=',
    "SELECT nimi,varu FROM tarvikud WHERE nimi LIKE 'salv%' AND varu>=2",'Salvrätte jätkub mõlemale kliendile.',"INSERT INTO tarvikud VALUES(6,'salvrätipakk','saal',2),(7,'taskusalvrätt','kaasa',4)")
  task('Kontrolli serveerimisvaru','Kuva tarvikute nimi ja varu, kui nimi on „taldrik“ või „karp“. Vajad '+n+' ühikut.','tarvikud','WHERE OR',
    "SELECT nimi,varu FROM tarvikud WHERE nimi='taldrik' OR nimi='karp'",'Mõlemaks teenindusviisiks jätkub varusid.',"UPDATE tarvikud SET varu=varu+1")
  task('Planeeri tööaeg','Liida klientide '+ids+' kõigi tellitud portsjonite valmistamisajad. Ühenda tellimused ja road ning kuva ainult minutite summa.','tellimused road','SUM INNER JOIN ON IN',
    'SELECT SUM(r.minutid) FROM tellimused t INNER JOIN road r ON t.roog_id=r.id WHERE t.klient_id IN ('+ids+')',
    'Saalis teenindamiseks lisa 8 minutit, kaasapakkimiseks 3 minutit.',extraDish)
  for(const g of guests){
    const names=g.dishes.map(d=>d.nimi).join(', ')
    const list=g.dishes.map(d=>d.id).join(', ')
    const otherRow="UPDATE tellimused SET olek='paus' WHERE klient_id="+g.id+" AND roog_id="+g.dishes[0].id
    task('Alusta valmistamist · '+g.nimi,'Muuda tabelis tellimused kliendi '+g.id+' kõik read olekust „ootel“ olekusse „töös“. Menüüs on '+names+'.','tellimused','UPDATE SET WHERE AND',
      "UPDATE tellimused SET olek='töös' WHERE klient_id="+g.id+" AND olek='ootel'",'Tellimus on töös.',otherRow)
    task('Võta koostisosad · '+g.nimi,'Vähenda tabelis road iga nimetatud roa varu ühe portsjoni võrra. Roogade id väärtused on '+list+'. Jäta muud varud samaks.','road','UPDATE SET WHERE IN',
      'UPDATE road SET varu=varu-1 WHERE id IN ('+list+')','Koostisosad on laost maha arvatud.',"UPDATE road SET varu=varu+2; INSERT INTO road VALUES(4,'lisand','Leib',2,1,'jahu',5)")
    task('Viimistle road · '+g.nimi,'Valmis said '+names+'. Muuda ainult kliendi '+g.id+' tellimused olekust „töös“ olekusse „valmis“.','tellimused','UPDATE SET AND',
      "UPDATE tellimused SET olek='valmis' WHERE klient_id="+g.id+" AND olek='töös'",'Kõik selle kliendi road on valmis.',otherRow)
  }
  const route=routes[mode]
  const supplyCheck="INSERT INTO tarvikud VALUES(6,'lusikas','saal',10),(7,'paberkott','kaasa',12)"
  task(route.label,'Kuva nende tarvikute nimi ja varu, mille viis on „'+mode+'“ ja mida on vähemalt '+n+' ühikut.','tarvikud','WHERE AND >=',
    "SELECT nimi,varu FROM tarvikud WHERE viis='"+mode+"' AND varu>="+n,'Vajalik tarvik on „'+route.item+'“.',supplyCheck)
  task(mode==='saal'?'Kata laud':'Täida karbid','Vähenda ainult tarviku „'+route.item+'“ varu '+n+' ühiku võrra.','tarvikud','UPDATE SET WHERE',
    "UPDATE tarvikud SET varu=varu-"+n+" WHERE nimi='"+route.item+"'",'Iga portsjon on omal kohal.',supplyCheck+'; UPDATE tarvikud SET varu=varu+1')
  task(mode==='saal'?'Vii road lauda':'Anna pakid üle','Määra klientide '+ids+' tellimuste uueks olekuks „'+route.status+'“. Muuda üksnes olekut „valmis“.','tellimused','UPDATE WHERE IN AND',
    "UPDATE tellimused SET olek='"+route.status+"' WHERE klient_id IN ("+ids+") AND olek='valmis'",'Mõlemad kliendid said oma tellimuse.',
    "UPDATE tellimused SET olek='valmis' WHERE klient_id="+other+"; UPDATE tellimused SET olek='paus' WHERE klient_id="+guests[0].id)
  task('Sulge tööpäev','Eemalda tabelist jarjekord ainult teenindatud kliendid '+ids+'. Tellimuste ajalugu peab säilima.','jarjekord','DELETE FROM WHERE IN',
    'DELETE FROM jarjekord WHERE klient_id IN ('+ids+')','Tööjärg on lõpetatud. Vaata oma päeva kokkuvõtet.',extraQueue)
  return tasks
}
