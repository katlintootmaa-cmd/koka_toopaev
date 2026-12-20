# Koka tööpäev

[Mängi brauseris](https://katlintootmaa.com/games/koka-toopaev/)

Sind ootab õhtune vahetus restoranis. Vali viie kliendi seast kaks, võta nende tellimused vastu ja valmista soovitud road. Lahenda 15 SQL-ülesannet ning otsusta, kas serveerida road saalis või pakkida need kaasa. Püüa teenindada mõlemat klienti õigel ajal ja teenida võimalikult palju tulu.

| Klient | Eelroog · Caprese salat | Pearoog · lasanje | Magustoit · marjakreem | Ooteaeg |
|---|:---:|:---:|:---:|---:|
| Liis | ✓ | | ✓ | 25 min |
| Rasmus | | ✓ | ✓ | 28 min |
| Mari | ✓ | ✓ | | 32 min |
| Oskar | ✓ | ✓ | ✓ | 38 min |
| Eva | | | ✓ | 27 min |

## Raskusastmed

Enne tööpäeva algust vali raskusaste ja vajuta nuppu „Alusta tööpäeva“. Kergel tasemel saad sammhaaval juhised ja SQL-i märksõnad. Keskmisel tasemel näed vajalikke andmeid ja oodatud tulemust. Raskel tasemel otsustad ise, milliseid veerge ja SQL-i võtteid kasutada. Tööpäeva jooksul raskusastet muuta ei saa. Uue taseme valimiseks vajuta „Alusta uuesti“. See kustutab senise mänguseisu. Kõigil tasemetel on samad 15 ülesannet, kolm vihjet ja kaks võimalikku lõppu.

## Mängujuhend

1. Loe ülesannet. Nupust „Tabelite skeem“ avaneb ülevaade kõigist tabelitest. Vali noole alguses olev veerg, et näha ühendamise tingimust. Tabeli nimel klõpsates näed selle sisu. Nool ühendab võõrvõtme seotud tabeli veeruga. Noolega real klõpsates näed seotud tabeli andmeid. Ka teisi tabeleid saab uurida.
2. Kirjuta üks SQL-lause. `SE` pakub märksõna `SELECT` ja veeru järel `FR` märksõna `FROM`. Tabeli või selle aliase järel kirjuta punkt, et näha veerge. Vali nooleklahvidega ja kinnita Tabiga. Käivita päring nupust või klahvidega Ctrl + Enter.
   Nupp „Katseta“ käivitab ühe SQL-lause viimase kinnitatud seisu koopial, ka siis, kui soovid lugemisülesande ajal andmeid muuta. Näiteks saad käsuga `UPDATE kliendid SET ooteaeg = 60 WHERE id = 1 RETURNING nimi, ooteaeg` näha uut väärtust. Järgmisel katsel on algne väärtus tagasi. Katset ei hinnata lahendusena.
3. Vaata tulemust või SQLite’i veateadet. Katsetamine ei kuluta mänguaega. Õige tulemuse järel kinnita samm. Pärast kolmanda ülesande lahendamist vali kaks klienti. Valiku muutmiseks klõpsa valitud nimel uuesti.
4. Lisa kliendid järjekorda, kontrolli tarvikuid ning arvuta esimese tellimuse valmistamisaeg. Valmista kummagi kliendi road eraldi. Iga portsjon vähendab vastava roa varu ühe võrra. Köögi inventar näitab koostisosi ja allesjäänud varusid.
5. Pärast 12. sammu vali teenindusviis. Viimases kolmes ülesandes vähenda taldrikute või karpide varu, muuda valitud klientide tellimuste olekut ning eemalda teenindatud kliendid järjekorrast. Vajuta „Lõpeta tööpäev“.
6. Brauser salvestab kinnitatud sammud ja valikud. „Alusta uuesti“ taastab algseisu.

## Vihjed

Vajuta SQL-redaktori juures nuppu „Kasuta vihjet“. Ühe tööpäeva jooksul saad küsida vihjet kolmes ülesandes. Iga lünk (`____`) tähistab tabeli või veeru nime. Vihje ei muuda sinu kirjutatud SQL-lauset. Sama vihje uuesti avamine ei kuluta uut vihjet. Lehe värskendamisel jääb kasutatud vihjete arv alles.

## Kuidas edenemist jälgida

Edenemisriba näitab, mitu sammu on 15-st tehtud. Viis ikooni näitavad tööjärge klientide valimisest väljastamiseni. Oranž tähistab praegust etappi, roheline linnuke lõpetatud etappi. Kummagi kliendi tellimusel on oma riba. Viis lõiku tähistavad järjekorda lisamist, töönimekirja koostamist, töö alustamist, roogade valmimist ja üleandmist. Valmis roogade pildid muutuvad värviliseks.

## Kaks lõppu

Köögis valmib üks portsjon korraga. Mõlemad kliendid saavad toidu samal ajal. Iga õigeks ajaks teenindatud klient jätab 3 € jootraha. Hilinemine vähendab tulu, aga mängu saab lõpuni mängida.

| Lõpp | Lisaaeg | Pakendikulu | Tellimuste lõppolek |
|---|---:|---:|---|
| Õhtusöök saalis | 8 min | 0 € | serveeritud |
| Kaks tellimust kaasa | 3 min | 1 € portsjoni kohta | pakitud |

Liisi ja Rasmuse nelja portsjoni valmistamiseks kulub 22 minutit. Saalis kulub kokku 30 minutit ja tulu on 30 €. Kaasa pakkides saad mõlemad tellimused õigel ajal üle anda, sest kokku kulub 25 minutit. Koos jootraha ja karbikuluga teenid 32 €. Liisi ja Eva puhul jõuad mõlemal viisil õigeks ajaks ning saalis jääb karpide raha alles.

## Kohustuslikud SQL-i võimalused

Ava lehe lõpus „SQL-i võimalused“, et näha oma kinnitatud lahendustes kasutatud võtteid ja sammude numbreid. Tööpäeva lõpus avaneb ülevaade automaatselt kokkuvõtte all. Loendur ei mõjuta lahenduse õigsust. Näiteks kui kasutad korduste eemaldamiseks ainult `GROUP BY`, jääb `DISTINCT` proovimata. Nupp „Katseta“ ja tabelite eelvaated loendurit ei muuda. Brauseris salvestatakse võtete nimed, päringute teksti ei salvestata.

Numbrid viitavad ülesande 18 kohustuslikule punktile. Tabel kirjeldab üht läbimängu. Mäng aktsepteerib ka samaväärseid lahendusi.

| Samm | Tegevus | SQL |
|---|---|---|
| 1 | Klientide nimed ja tunnused | 1 SELECT, 2 FROM |
| 2 | Kaks kõige lühema ooteajaga klienti | 10 ORDER BY, 11 LIMIT |
| 3 | Roogade arv kliendi kohta | 13 COUNT, 15 GROUP BY |
| 4–5 | Klientide lisamine järjekorda | 16 INSERT |
| 6 | Valitud klientide erinevad road | 3 DISTINCT, 4 WHERE, 8 IN |
| 7 | Salvrättide otsing | 9 LIKE koos märgiga %, 5 >=, 6 AND |
| 8 | Taldrikute ja karpide varu | 7 OR |
| 9 | Kõigi klientide tellitud roogade nimed | 12 INNER JOIN koos ON-iga |
| 10 | Esimese kliendi roogade valmistamisaeg | 14 SUM, 8 IN |
| 11–12 | Kummagi kliendi roogade valmistamine | 17 UPDATE, 4 WHERE, 8 IN |
| 13–14 | Tarvikute kasutamine ja tellimuste üleandmine | 17 UPDATE, 5 = |
| 15 | Kahe kliendi eemaldamine järjekorrast | 18 DELETE koos WHERE ja IN-iga |

## Läbimäng piltidel

Pildid pärinevad kahest automatiseeritud läbimängust Microsoft Edge’is.

0. [Raskusastme valik](pildid/valik.png) näitab kolme võimalust enne tööpäeva algust.
1. [Tööpäeva algus](pildid/00.png) näitab eesmärki, esimest ülesannet ja tühja redaktorit.
2. [Klientide valik](pildid/03.png) näitab roogade arvu kliendi kohta ning Liisi ja Rasmuse valimist.
3. [Salvrätid](pildid/07.png) näitab nime ja varu järgi otsimist.
4. [Köögi inventar](pildid/11.png) näitab Liisi roogade koostisosi ja varu vähendavat päringut.
5. [Teenindusviis](pildid/12.png) võrdleb kahe lõpu ajakulu ja tulu.
6. [Serveerimine](pildid/14.png) muudab nelja tellimusrea olekut.
7. [Esimene lõpp](pildid/15-saal.png) näitab Liisi ja Rasmuse õhtusööki saalis.
8. [Teine lõpp](pildid/15-kaasa.png) näitab teise läbimängu tulemust. Liis ja Eva said salati ning kaks marjakreemi kaasa.

## Kohalik käivitamine ja kontroll

Mäng kasutab brauseris **SQLite 3.49.1** andmebaasi teegi **sql.js 1.14.0** kaudu. Algandmed on failis `kitchen.sql`. Käivita projekti kaustas `python -m http.server 8000 --bind 127.0.0.1` ja ava [kohalik mäng](http://127.0.0.1:8000/). Kõik vajalikud teegid on kaasas.

Iga katse algab eraldi andmebaasis viimasest kinnitatud seisust. Mäng võrdleb väärtusi ja kordusi, teises ülesandes ka järjestust. Muudatuste puhul kontrollib mäng kõigi tabelite lõppseisu. SQLite võib lugeda mõjutatuks ka read, mille väärtus jäi samaks. Seetõttu näidatakse ridade arvu tagasisidena. Õnnestunud päringut kontrollitakse veel muudetud andmetel. Ühe SQL-lause piir on 500 rida ja viis sekundit.

Käivita `node test.cjs`, et kontrollida kümmet kliendipaari mõlema lõpuga, kokku 300 sammu. Test kasutab projekti enda SQLite’i teeki.
