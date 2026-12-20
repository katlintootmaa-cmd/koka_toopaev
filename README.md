# Koka tööpäev

Laua 7 külalised ootavad lasanjet. Loe tellimused kokku, otsi välja koostisosad ja vali tomatisort. Lao lasanje kihiti vormi, uuenda laoseisu, seadista ahi ja serveeri kuus portsjonit.

## Käivitamine

[Mängi „Koka tööpäeva“](https://katlintootmaa.com/games/koka-toopaev/). Kohalikuks katsetamiseks käivita projekti kaustas `python3 -m http.server 8000 --bind 127.0.0.1` ja ava [kohalik mäng](http://127.0.0.1:8000/). Serveri jaoks kopeeri mängu veebifailid koos kaustaga `vendor` teele `/games/koka-toopaev/`. Ära avalda kausta `.git`.

Mäng kasutab brauseris töötavat andmebaasisüsteemi **SQLite 3.49.1** ja teeki **sql.js 1.14.0**. Algandmed asuvad failis `kitchen.sql`. Kõik sõltuvused on kaasas.

## Kuidas mängida

1. Loe ülesannet ja vaata vajalikke veerge. Tabeli nimel klõpsates saad selle sisu uurida.
2. Kirjuta üks SQL-lause. Näiteks pakub redaktor alguses `SE` peale `SELECT`. Pärast tabelinime või selle lühinime ja punkti (nt `t.`) pakub redaktor selle tabeli veerge. Vali soovitus noolte ja Tabiga. Tekst kirjuta ülakomade vahele.
3. Vajuta „Käivita päring“ või Ctrl + Enter. Vaata tulemusi või SQLite’i veateadet. Saad uuesti proovida. Ühe päringu piir on 500 rida ja viis sekundit.
4. Õige tulemuse järel vajuta „Järgmine samm“. Kuuendal sammul vali tulemuste põhjal tomatisort. Sellest sõltuvad vormi sisu, kasutatud varud, temperatuur ja aeg.
5. Kaheksanda ülesande järel vali ahi. Esimene vajab 5 minutit eelsoojendust, teine vabaneb 15 minuti pärast. Koos küpsetamisega on aega 45 minutit. „Roma“ vajab 40 minutit, „Kirss“ 30 minutit. Aeg sõltub valikust, nii et SQL-i saad kirjutada rahulikult.
6. Viimase päringu järel lõpeta tööpäev. „Alusta uuesti“ taastab algseisu. Brauser mäletab kinnitatud samme ja valitud sorti.

Iga kinnitatud ülesanne lisab lasanjele ühe kihi. Köögi inventar näitab tööjärge, koostisosi ja valitud ahju.

Esimesel kuuel sammul saad andmeid lugeda. Mäng võrdleb tulemuse väärtusi ja kordusi, järjestust kontrollib ainult kuuendal sammul. Neljal viimasel sammul kontrollib mäng muudetud ridade arvu ja kõigi tabelite lõppseisu. Järgmise päringu jaoks taastab mäng kinnitatud seisu algandmetest ja retseptist. Kui tulemus sobib, käivitab mäng sama SQL-lause ka muudetud kontrollandmetel. Nii ei piisa näiteks portsjonite arvu ette kirjutamisest. Võrdväärsed päringud sobivad, märksõnu eraldi ei hinnata. Allolev tabel kirjeldab läbimängus kasutatud SQL-i.

## Kohustuslikud SQL-i võimalused

| Samm | Tegevus | Ülesande punktid ja soovitatav SQL |
|---|---|---|
| 1 | Leia laua erinevad road | 1 SELECT, 2 FROM, 3 DISTINCT, 4 WHERE, 5 = |
| 2 | Loenda tellimused ja liida portsjonid | 6 AND, 13 COUNT, 14 SUM |
| 3 | Leia piisava suurusega pastapakk | 5 >=, 6 AND, 9 LIKE koos märgiga % |
| 4 | Vali kastme või täidise koostisosad | 7 OR |
| 5 | Vali kaks juustu | 8 IN |
| 6 | Leia kaks suurima varuga tomatisorti | 10 ORDER BY DESC, 11 LIMIT, 12 INNER JOIN koos ON-iga, 14 SUM, 15 GROUP BY |
| 7 | Lisa vorm valitud tomatisordiga | 16 INSERT |
| 8 | Kustuta kasutatud partiid | 18 DELETE koos WHERE-ga |
| 9 | Sea valitud ahju aeg ja temperatuur | 17 UPDATE koos WHERE-ga |
| 10 | Märgi õiged tellimused serveerituks | 17 UPDATE, 4 WHERE, 6 AND |

## Läbimäng brauseris

Need kuus ekraanipilti pärinevad automatiseeritud läbimängust Microsoft Edge’is. Valitud on tomatisort „Kirss“ ja teine ahi.

1. [Tööpäeva algus](pildid/00.png) näitab esimest tellimust ja tühja redaktorit.
2. [Portsjonite arv](pildid/01.png) selgub kahe tellimuse liitmisel.
3. [Tomatite võrdlus](pildid/05.png) näitab, et sort „Kirss“ küpseb kümme minutit kiiremini.
4. [Varude uuendamine](pildid/07.png) näitab kahe kasutatud partii kustutamist ja ahjude ajavõrdlust.
5. [Serveerimine](pildid/09.png) muudab kahe lasanjetellimuse olekut.
6. [Tööpäeva lõpp](pildid/10.png) kinnitab, et kõik kümme sammu on tehtud.
