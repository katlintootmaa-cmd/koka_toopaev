const tables = {
  tellimused:'id laud roog portsjonid olek',
  sahver:'id nimi liik grammid',
  sordid:'id nimi kraadid minutid',
  tomatid:'id sort_id grammid',
  vorm:'laud sort_id portsjonid',
  ahjud:'id kraadid minutid'
}

function recipe(sort,oven=1) {
  const [name,heat,time] = sort === 1 ? ['Roma',180,40] : ['Kirss',200,30]
  return [
    ['Uuri tellimusi','Laua 7 külalised esitasid mitu tellimust. Milliseid roogi nad tellisid? Kuva ainult veerg „roog“ ja iga roa nimi vaid üks kord.',
      'tellimused','SELECT DISTINCT FROM WHERE =','SELECT DISTINCT roog FROM tellimused WHERE laud=7','Lasanje on sinu teha. Magustoidu eest hoolitseb kondiiter.'],
    ['Arvuta portsjonite arv','Mitu lasanjetellimust esitasid laua 7 külalised ja mitu portsjonit nad kokku tellisid? Kuva mõlemad arvud ühel real. Roa nimi on „lasanje“.',
      'tellimused','COUNT SUM WHERE AND',"SELECT COUNT(*), SUM(portsjonid) FROM tellimused WHERE laud=7 AND roog='lasanje'",'Kuus sööjat! Võta suur vorm ja arvesta 50 g pastat inimese kohta.'],
    ['Vali pastapakk','Leia vähemalt 300 g kaaluv pastapakk, mille tootenimi algab sõnaga „lasanje“. Kuva veerud „id“, „nimi“ ja „grammid“.',
      'sahver','LIKE % AND >=',"SELECT id,nimi,grammid FROM sahver WHERE nimi LIKE 'lasanje%' AND grammid>=300",'Pastaplaadid on valmis. Nüüd vajame kahte kastet.'],
    ['Keeda kastmed','Too sahvrist kõik koostisosad, mille liik on „kaste“ või „täidis“. Näita igaühe nime ja kogust grammides.',
      'sahver','WHERE OR',"SELECT nimi,grammid FROM sahver WHERE liik='kaste' OR liik='täidis'",'Valge kaste on valmis ning hakkliha ja sibul on pruunistatud.'],
    ['Riivi juust','Leia sahvrist juustud „mozzarella“ ja „parmesan“. Kuva mõlema juustu nimi ja kogus grammides.',
      'sahver','WHERE IN',"SELECT nimi,grammid FROM sahver WHERE nimi IN ('mozzarella','parmesan')",'Juustusegu on valmis. Vali nüüd tomatid lihakastmesse.'],
    ['Võrdle tomateid','Ühenda tabelid „tomatid“ ja „sordid“. Liida iga sordi tomatikogused ja kuva kaks suurima varuga sorti koguse kahanevas järjekorras. Kuva sordi tunnus, nimi, temperatuur, küpsetusaeg ja kogus grammides.',
      'tomatid sordid','INNER JOIN ON SUM GROUP BY ORDER BY DESC LIMIT','SELECT s.id,s.nimi,s.kraadid,s.minutid,SUM(t.grammid) FROM tomatid t INNER JOIN sordid s ON t.sort_id=s.id GROUP BY s.id ORDER BY SUM(t.grammid) DESC LIMIT 2','Kumbagi sorti on piisavalt. Vali „Roma“, kui soovid tummist kastet, või „Kirss“, kui soovid lühemat küpsetusaega.'],
    ['Lao lasanje kihiti vormi',`Lisa tabelisse „vorm“ üks rida. Lauale 7 läheb kuus portsjonit. Valisid tomatisordi „${name}“ (sort_id = ${sort}).`,
      'vorm sordid','INSERT INTO VALUES',`INSERT INTO vorm(laud,sort_id,portsjonid) VALUES(7,${sort},6)`,'Pasta, kastmed ja juust on vormis. Kanna kasutatud tomatid laost maha.'],
    ['Tühjenda kastid',`Kustuta tabelist „tomatid“ kõik sordi „${name}“ partiid (sort_id = ${sort}). Teiste sortide varud peavad alles jääma.`,
      'tomatid sordid','DELETE FROM WHERE',`DELETE FROM tomatid WHERE sort_id=${sort}`,'Varud on korras. Vali ahi, et jõuaksid õigeks ajaks serveerida.'],
    ['Küpseta lasanje',`Seadista ainult valitud ahi (id = ${oven}). Valisid tomatisordi „${name}“, seega määra temperatuuriks ${heat} °C ja küpsetusajaks ${time} minutit.`,
      'ahjud','UPDATE SET WHERE',`UPDATE ahjud SET kraadid=${heat},minutid=${time} WHERE id=${oven}`,'Juust on kuldpruun. Lase lasanjel veidi seista ja lõika see kuueks portsjoniks.'],
    ['Serveeri lauale 7','Määra ainult laua 7 lasanjetellimuste olekuks „serveeritud“. Jäta magustoit ja teised lauad puutumata.',
      'tellimused','UPDATE SET WHERE AND',"UPDATE tellimused SET olek='serveeritud' WHERE laud=7 AND roog='lasanje'",'Kõik kuus portsjonit jõudsid lauda!']
  ]
}
