# Koka tööpäev

[Mängi brauseris](https://katlintootmaa.com/games/koka-toopaev/)

Õhtuses vahetuses jõuad teenindada kaks klienti viiest. Sinu eesmärk on valmistada nende tellitud road ja anda mõlemad tellimused üle 20 SQL-sammuga. Proovi jõuda mõlema kliendi ooteaja sisse ja teenida võimalikult palju.

| Klient | Eelroog · Caprese salat | Pearoog · lasanje | Magustoit · marjakreem | Ooteaeg |
|---|:---:|:---:|:---:|---:|
| Liis | ✓ | | ✓ | 25 min |
| Rasmus | | ✓ | ✓ | 28 min |
| Mari | ✓ | ✓ | | 32 min |
| Oskar | ✓ | ✓ | ✓ | 38 min |
| Eva | | | ✓ | 27 min |

## Mängujuhend

1. Loe ülesannet. Nupust „Tabelite skeem“ avaneb ülevaade kõigist tabelitest. Vali noole alguses olev veerg, et näha ühendamise tingimust. Tabeli nimel klõpsates näed selle sisu. Nool ühendab võõrvõtme seotud tabeli veeruga. Noolega real klõpsates näed seotud tabeli andmeid. Ka teisi tabeleid saab uurida.
2. Kirjuta üks SQL-lause. `SE` pakub märksõna `SELECT` ja veeru järel `FR` märksõna `FROM`. Tabeli või selle aliase järel kirjuta punkt, et näha veerge. Vali nooleklahvidega ja kinnita Tabiga. Käivita päring nupust või klahvidega Ctrl + Enter.
   Nupp „Katseta“ käivitab ühe SQL-lause viimase kinnitatud seisu koopial, ka siis, kui soovid lugemisülesande ajal andmeid muuta. Näiteks saad käsuga `UPDATE kliendid SET ooteaeg = 60 WHERE id = 1 RETURNING nimi, ooteaeg` näha uut väärtust. Järgmisel katsel on algne väärtus tagasi. Katset ei hinnata lahendusena.
3. Vaata tulemust või SQLite’i veateadet. Katsetamine ei kuluta mänguaega. Õige tulemuse järel kinnita samm. Kolmanda päringu järel vali kaks eri klienti. Valiku muutmiseks klõpsa valitud nimel uuesti.
4. Lisa kliendid järjekorda, arvuta portsjonid ja tööaeg ning kontrolli tarvikuid. Valmista kummagi kliendi road eraldi. Iga portsjon vähendab vastava roa varu ühe võrra. Köögi inventar näitab koostisosi ja allesjäänud varusid.
5. Pärast 16. sammu vali teenindusviis. Viimased neli SQL-lauset kontrollivad tarvikuid, kulutavad taldrikuid või karpe, muudavad tellimuste olekut ning eemaldavad teenindatud kliendid järjekorrast. Vajuta „Lõpeta tööpäev“.
6. Brauser salvestab kinnitatud sammud ja valikud. „Alusta uuesti“ taastab algseisu.

## Kuidas edenemist jälgida

Iga kinnitatud SQL-samm lisab 5%. Viis ikooni näitavad tööjärge klientide valimisest väljastamiseni. Oranž tähistab praegust etappi, roheline linnuke lõpetatud etappi. Kummagi kliendi tellimusel on oma riba. Viis lõiku tähistavad järjekorda lisamist, töö alustamist, koostisosade võtmist, roogade valmimist ja üleandmist. Valmis roogade pildid muutuvad värviliseks.

## Kaks lõppu

Köögis valmib üks portsjon korraga. Mõlemad kliendid saavad toidu samal ajal. Iga õigeks ajaks teenindatud klient jätab 3 € jootraha. Hilinemine vähendab tulu, aga mängu saab lõpuni mängida.

| Lõpp | Lisaaeg | Pakendikulu | Tellimuste lõppolek |
|---|---:|---:|---|
| Õhtusöök saalis | 8 min | 0 € | serveeritud |
| Kaks tellimust kaasa | 3 min | 1 € portsjoni kohta | pakitud |

Liisi ja Rasmuse nelja portsjoni valmistamiseks kulub 22 minutit. Saalis kulub kokku 30 minutit ja tulu on 30 €. Kaasamüügil jõuad 25 minutiga mõlema kliendi ooteaja sisse. Koos jootraha ja karbikuluga teenid 32 €. Liisi ja Eva puhul jõuad mõlemal viisil õigeks ajaks ning saalis jääb karpide raha alles.

## Kohustuslikud SQL-i võimalused

Ava „SQL-i võimalused“, et näha oma kinnitatud lahendustes kasutatud võtteid ja sammude numbreid. Ülevaade avaneb lõpus automaatselt. Loendur ei mõjuta lahenduse õigsust. Näiteks kui kasutad korduste eemaldamiseks ainult `GROUP BY`, jääb `DISTINCT` proovimata. Nupp „Katseta“ ja tabelite eelvaated loendurit ei muuda. Brauseris salvestatakse võtete nimed, päringute teksti ei salvestata.

Numbrid viitavad ülesande 18 kohustuslikule punktile. Tabel kirjeldab üht läbimängu. Mäng aktsepteerib ka samaväärseid lahendusi.

| Samm | Tegevus | SQL |
|---|---|---|
| 1 | Klientide nimed ja ooteajad | 1 SELECT, 2 FROM |
| 2 | Kaks suurimat tellimust | 13 COUNT, 15 GROUP BY, 10 ORDER BY, 11 LIMIT |
| 3 | Tellitud road, hinnad ja ajad | 12 INNER JOIN koos ON-iga |
| 4–5 | Klientide lisamine järjekorda | 16 INSERT |
| 6 | Valitud klientide erinevad road | 3 DISTINCT, 4 WHERE, 8 IN |
| 7 | Ootel portsjonite arv ja müügitulu | 5 =, 6 AND, 12 INNER JOIN, 13 COUNT, 14 SUM |
| 8 | Salvrättide otsing | 9 LIKE koos märgiga %, 5 >=, 6 AND |
| 9 | Taldrikute või karpide varu | 7 OR |
| 10 | Valmistamisaeg kokku | 14 SUM, 8 IN |
| 11–13 ja 14–16 | Kummagi kliendi tellimuse alustamine, varu vähendamine ja valmimine | 17 UPDATE, 4 WHERE, 6 AND, 8 IN |
| 17–19 | Tarvikute valik, kulutamine ja toidu üleandmine | 5 >=, 6 AND, 17 UPDATE |
| 20 | Kahe kliendi eemaldamine järjekorrast | 18 DELETE koos WHERE ja IN-iga |

## Läbimäng piltidel

Pildid pärinevad kahest automatiseeritud läbimängust Microsoft Edge’is.

1. [Tööpäeva algus](pildid/00.png) näitab eesmärki, esimest ülesannet ja tühja redaktorit.
2. [Klientide valik](pildid/03.png) näitab tellimusi ning Liisi ja Rasmuse valimist.
3. [Müügitulu](pildid/07.png) näitab nelja portsjoni koguhinda.
4. [Köögi inventar](pildid/12.png) näitab Liisi roogade koostisosi ja varu vähendavat päringut.
5. [Teenindusviis](pildid/16.png) võrdleb kahe lõpu ajakulu ja tulu.
6. [Serveerimine](pildid/19.png) muudab nelja tellimusrea olekut.
7. [Esimene lõpp](pildid/20-saal.png) näitab Liisi ja Rasmuse õhtusööki saalis.
8. [Teine lõpp](pildid/20-kaasa.png) näitab teise läbimängu tulemust. Liis ja Eva said salati ning kaks marjakreemi kaasa.

## Kohalik käivitamine ja kontroll

Mäng kasutab brauseris **SQLite 3.49.1** andmebaasi teegi **sql.js 1.14.0** kaudu. Algandmed on failis `kitchen.sql`. Käivita projekti kaustas `python -m http.server 8000 --bind 127.0.0.1` ja ava [kohalik mäng](http://127.0.0.1:8000/). Kõik vajalikud teegid on kaasas.

Iga katse algab eraldi andmebaasis viimasest kinnitatud seisust. Mäng võrdleb väärtusi ja kordusi, teises ülesandes ka järjestust. Muudatuste puhul kontrollib mäng kõigi tabelite lõppseisu. SQLite võib lugeda mõjutatuks ka read, mille väärtus jäi samaks. Seetõttu näidatakse ridade arvu tagasisidena. Õnnestunud päringut kontrollitakse veel muudetud andmetel. Ühe SQL-lause piir on 500 rida ja viis sekundit.

Käivita `node test.cjs`, et kontrollida kümmet kliendipaari mõlema lõpuga, kokku 400 sammu. Test kasutab projekti enda SQLite’i teeki.
