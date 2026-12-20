const tables = {
  tellimused:'id laud roog portsjonid olek',
  sahver:'id nimi liik grammid',
  sordid:'id nimi kraadid minutid',
  tomatid:'id sort_id grammid',
  vorm:'laud sort_id portsjonid',
  ahjud:'id kraadid minutid'
}

function recipe(sort) {
  const [name,heat,time] = sort === 1 ? ['Roma',180,40] : ['Kirss',200,30]
  return [
    ['Uuri tellimust','Laud 7 saatis mitu tellimust. Leia selle laua kõik erinevad road. Näita ainult veergu roog, iga nime üks kord.',
      'tellimused','SELECT DISTINCT FROM WHERE =','SELECT DISTINCT roog FROM tellimused WHERE laud=7','Lasanje on sinu teha. Magustoidu eest hoolitseb kondiiter.'],
    ['Arvuta portsjonid','Mitu lasanjetellimust on laual 7 ja mitu portsjonit on neis kokku? Tagasta kaks arvu ühel real. Roa nimi on „lasanje”.',
      'tellimused','COUNT SUM WHERE AND',"SELECT COUNT(*), SUM(portsjonid) FROM tellimused WHERE laud=7 AND roog='lasanje'",'Kuus sööjat! Võta suur vorm ja arvesta 50 g pastat inimese kohta.'],
    ['Vali pastapakk','Leia pakk, mille nimi algab sõnaga „lasanje” ja milles on vähemalt 300 g. Väljasta id, nimi ja grammid.',
      'sahver','LIKE % AND >=',"SELECT id,nimi,grammid FROM sahver WHERE nimi LIKE 'lasanje%' AND grammid>=300",'Pastaplaadid on valmis. Nüüd vajame kahte kastet.'],
    ['Keeda kastmed','Too sahvrist kõik koostisosad, mille liik on „kaste” või „täidis”. Näita igaühe nime ja kogust grammides.',
      'sahver','WHERE OR',"SELECT nimi,grammid FROM sahver WHERE liik='kaste' OR liik='täidis'",'Valge kaste on valmis ja hakkliha sibulaga pruunistatud.'],
    ['Riivi juust','Vali nime järgi nimekirjast „mozzarella” ja „parmesan”. Näita mõlema nime ja kogust grammides.',
      'sahver','WHERE IN',"SELECT nimi,grammid FROM sahver WHERE nimi IN ('mozzarella','parmesan')",'Juustusegu on valmis. Vali nüüd tomatid lihakastmesse.'],
    ['Võrdle tomateid','Ühenda tomatipartiid sortidega ja liida grammid iga sordi kohta. Näita kaht suurima kogusega sorti, suurem enne. Väljasta sordi id, nimi, kraadid, minutid ja grammide summa.',
      'tomatid sordid','INNER JOIN ON SUM GROUP BY ORDER BY DESC LIMIT','SELECT s.id,s.nimi,s.kraadid,s.minutid,SUM(t.grammid) FROM tomatid t INNER JOIN sordid s ON t.sort_id=s.id GROUP BY s.id ORDER BY SUM(t.grammid) DESC LIMIT 2','Mõlemast sordist piisab. Roma annab tummise kastme, Kirss küpseb kiiremini. Vali üks.'],
    ['Lao kihid',`Lisa tabelisse vorm üks rida. Lauale 7 läheb 6 portsjonit, valitud tomatisort on ${name} (sort_id = ${sort}).`,
      'vorm sordid','INSERT INTO VALUES',`INSERT INTO vorm(laud,sort_id,portsjonid) VALUES(7,${sort},6)`,'Pasta, kastmed ja juust on vormis. Kanna kasutatud tomatid laost maha.'],
    ['Tühjenda kastid',`Kustuta tabelist tomatid kõik kasutatud sordi ${name} partiid (sort_id = ${sort}). Teiste sortide varud peavad alles jääma.`,
      'tomatid sordid','DELETE FROM WHERE',`DELETE FROM tomatid WHERE sort_id=${sort}`,'Varud on korras. Vaba on esimene ahi.'],
    ['Küpseta lasanje',`Sordi ${name} jaoks seadista ainult ahi id-ga 1. Määra temperatuuriks ${heat} kraadi ja ajaks ${time} minutit.`,
      'ahjud','UPDATE SET WHERE',`UPDATE ahjud SET kraadid=${heat},minutid=${time} WHERE id=1`,'Juust on kuldne ja lasanje puhanud. Lõika kuus portsjonit.'],
    ['Serveeri lauale 7','Muuda ainult laua 7 lasanjetellimuste olekuks „serveeritud”. Jäta magustoit ja teised lauad puutumata.',
      'tellimused','UPDATE SET WHERE AND',"UPDATE tellimused SET olek='serveeritud' WHERE laud=7 AND roog='lasanje'",'Kõik kuus portsjonit jõudsid lauda!']
  ]
}
