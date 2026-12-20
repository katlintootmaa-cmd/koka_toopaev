# Koka tööpäev

**[Mängi „Koka tööpäeva“ brauseris](https://katlintootmaa.com/games/koka_toopaev/)**

Oled õhtuses vahetuses restorani kokk. Vali viie kliendi seast kaks, valmista nende tellitud road ja otsusta, kas serveerida need saalis või pakkida kaasa. Eesmärk on jõuda mõlema tellimusega õigeks ajaks valmis ja teenida võimalikult palju tulu.

**15 SQL-ülesannet · 3 raskusastet · 3 vihjet · 2 võimalikku lõppu**

[Mängujuhend](#mängujuhend) · [SQL-i võimalused](#sql-i-võimalused) · [Ekraanipildid](#ekraanipildid) · [Andmebaas ja käivitamine](#andmebaas-ja-käivitamine)

![Mängu avavaade koos roogade ja kolme raskusastmega](pildid/valik.png)

## Mängujuhend

Vali raskusaste ja vajuta **„Alusta tööpäeva“**. Kõigil tasemetel lahendad samad ülesanded. Raskusastmest sõltub, kui palju juhiseid saad.

| Raskusaste | Mida ülesande juures näed? |
| --- | --- |
| Kerge | Oodatud tulemust, sammhaaval juhiseid ja SQL-i märksõnu. |
| Keskmine | Vajalikke andmeid ja oodatud tulemust. Päringu koostad ise. |
| Raske | Ülesande eesmärki. Sobivad veerud ja SQL-i võtted valid ise. |

Raskusaste jääb kogu tööpäevaks samaks. Brauser salvestab valitud taseme, kinnitatud sammud, mängu käigus tehtud valikud ja kasutatud vihjed. Pooleli jäänud mängu saad jätkata samas brauseris. Uue taseme valimiseks vajuta **„Alusta uuesti“**. Kui kinnitad valiku, kustub senine mänguseis ja saad uuesti kolm vihjet.

### Kuidas ülesannet lahendada?

1. Loe ülesannet ja vaata selle all olevaid tabeleid. Tabeli nimel klõpsates näed andmeid. Ava **„Tabelite skeem“** ja vali noole alguses olev veerg, et näha tabelite ühendamise tingimust.
2. Kirjuta SQL-redaktorisse üks SQL-lause. Näiteks `SE` pakub märksõna `SELECT` ja veeru järel `FR` märksõna `FROM`. Vali soovitus nooleklahvidega ja kinnita tabeldusklahviga **Tab**.
3. Vajuta **„Käivita päring“** või **Ctrl + Enter**. Näed päringu tulemust, mõjutatud ridade arvu või veateadet. Kui lahendus ei sobi, paranda seda ja proovi uuesti.
4. Õige lahenduse järel vajuta **„Järgmine samm“** või tee mängus küsitud valik. Viimase ülesande järel vajuta **„Lõpeta tööpäev“**.

**„Katseta“** käivitab SQL-lause viimase kinnitatud mänguseisu koopial. Saad andmeid uurida ja muutmist proovida. Katse ei muuda mänguseisu ega lähe lahendusena arvesse.

**„Kasuta vihjet“** näitab SQL-lause ülesehitust. Iga lünk (`____`) tähistab tabeli või veeru nime. Vihjet saad kasutada kolmes ülesandes. Sama vihje uuesti avamine ei kuluta uut vihjet ega muuda redaktorisse kirjutatud teksti.

### Tööpäeva käik

| Ülesanded | Mida teed? |
| --- | --- |
| 1–3 | Uuri klientide ooteaegu ja tellitud roogade arvu. Vali kaks klienti ja vajuta „Kinnita kliendid“. |
| 4–5 | Lisa kumbki klient eraldi järjekorda. |
| 6–10 | Koosta roogade nimekiri, kontrolli tarvikuid, leia tellitud roogade nimed ja arvuta esimese tellimuse valmistamisaeg. |
| 11–12 | Valmista mõlema kliendi road, vähendades iga tellitud roa varu ühe portsjoni võrra. Vali, kuidas mõlemad tellimused üle anda. |
| 13–15 | Vähenda taldrikute või karpide varu, muuda tellimuste olekut ja eemalda teenindatud kliendid järjekorrast. |

Edenemisriba näitab lõpetatud ülesannete arvu. Oranž tähistab praegust etappi ja roheline linnuke lõpetatud etappi. Mõlema tellimuse edenemist näed eraldi. Valminud roogade pildid muutuvad värviliseks. Jaotises **„Köögi inventar ja koostisosad“** näed koostisosi ja allesjäänud varusid.

### Kliendid ja tellimused

| Klient | Eelroog · Caprese salat | Pearoog · lasanje | Magustoit · marjakreem | Ooteaeg |
| --- | :---: | :---: | :---: | ---: |
| Liis | ✓ | | ✓ | 25 min |
| Rasmus | | ✓ | ✓ | 28 min |
| Mari | ✓ | ✓ | | 32 min |
| Oskar | ✓ | ✓ | ✓ | 38 min |
| Eva | | | ✓ | 27 min |

### Kaks võimalikku lõppu

Köögis valmib üks portsjon korraga. Mõlemad kliendid saavad toidu samal ajal. Mänguaeg koosneb kõigi portsjonite valmistamise ajast ja teenindusajast. SQL-i kirjutamisele kulunud aeg ei lähe arvesse.

| Valik pärast 12. ülesannet | Lisaaeg | Pakendikulu | Tellimuste lõppolek |
| --- | ---: | ---: | --- |
| Serveeri saalis | 8 min | 0 € | `serveeritud` |
| Paki kaasa | 3 min | 1 € portsjoni kohta | `pakitud` |

Iga õigel ajal teenindatud klient jätab **3 € jootraha**. Tulu saamiseks liida müügitulule jootraha ja lahuta pakendikulu. Hilinemise korral saad mängu siiski lõpetada.

**Näide.** Liisi ja Rasmuse nelja portsjoni valmistamiseks kulub 22 minutit. Saalis serveerides kulub kokku 30 minutit. Mõlemad tellimused hilinevad ja teenid 30 €. Kaasa pakkides kulub kokku 25 minutit. Mõlemad kliendid jätavad jootraha ja nelja karbi eest tuleb maksta 4 €. Teenid 30 € + 6 € − 4 € = **32 €**.

## SQL-i võimalused

Numbrid vastavad ülesande kohustuslikule loetelule. Tabel näitab, kuidas kasutada kõiki 18 võimalust ühe läbimängu jooksul.

| Nr | SQL-i võimalus | Ülesanne | Kasutus mängus |
| ---: | --- | --- | --- |
| 1 | `SELECT` | 1 | Vali kliendi tunnus ja nimi. |
| 2 | `FROM` | 1 | Võta andmed tabelist `kliendid`. |
| 3 | `DISTINCT` | 6 | Kuva iga tellitud roa tunnus ainult üks kord. |
| 4 | `WHERE` | 6 | Piira tulemus kahe valitud kliendi tellimustega. |
| 5 | Võrdlused | 7, 8 | Kontrolli tingimust `varu >= 2` või võrdle tarviku nime märgiga `=`. |
| 6 | `AND` | 7 | Kontrolli korraga tarviku nime algust ja laoseisu. |
| 7 | `OR` | 8 | Otsi tarvikuid nimega „taldrik“ või „karp“. |
| 8 | `IN` | 6, 10–12, 14–15 | Kontrolli, kas kliendi või roa tunnus kuulub valitud tunnuste hulka. |
| 9 | `LIKE` | 7 | Leia mustriga `'salv%'` kõik täheühendiga „salv“ algavad nimetused. |
| 10 | `ORDER BY` | 2 | Järjesta kliendid ooteaja järgi kasvavalt. |
| 11 | `LIMIT` | 2 | Kuva kaks kõige lühema ooteajaga klienti. |
| 12 | `INNER JOIN … ON` | 9 | Ühenda tellimused roogadega tingimusel `tellimused.roog_id = road.id`. |
| 13 | `COUNT` | 3 | Loenda iga kliendi tellitud road. |
| 14 | `SUM` | 10 | Liida esimese kliendi tellitud roogade valmistamisajad. |
| 15 | `GROUP BY` | 3 | Rühmita tellimused veeru `klient_id` järgi. |
| 16 | `INSERT` | 4–5 | Lisa valitud kliendid tabelisse `jarjekord`. |
| 17 | `UPDATE` | 11–14 | Vähenda roogade ja tarvikute varu ning muuda tellimuste olekut. |
| 18 | `DELETE` | 15 | Eemalda järjekorrast ainult kaks teenindatud klienti. |

Ava mängulehe lõpus **„SQL-i võimalused“**, et vaadata, milliseid võtteid oled kinnitatud lahendustes kasutanud ja millistes ülesannetes. Tööpäeva lõpus avaneb ülevaade automaatselt. Brauser salvestab võtete nimed, kuid päringute teksti ei salvesta.

### Tööpäeva tulemus ja õpieesmärgid

- **15/15 ülesannet** tähendab, et tööpäev on läbi. Kokkuvõttes näed teenindusaega ja tulu.
- **18/18 SQL-i võimalust** tähendab, et oled saavutanud kõik õpieesmärgid.

Mäng aktsepteerib samaväärseid lahendusi. Näiteks kui eemaldasid 6. ülesandes kordused käsuga `GROUP BY`, võid tööpäeva lõpetada ka siis, kui `DISTINCT` on veel proovimata.

Vali kokkuvõttes puuduv võte ja lahenda vastav ülesanne uuesti. Lisaülesanne kasutab selle sammu algseid andmeid. Vajuta **„Käivita päring“**. Arvesse läheb õige tulemusega lahendus, mis kasutab valitud võtet. Kui kasutad samas lahenduses veel mõnda puuduvat võtet, läheb ka see arvesse. Katsetamine ja tabelite vaatamine loendurit ei muuda.

Lisaülesannete tulemused säilivad lehe värskendamisel. Tööpäeva aeg, tulu ja tellimused jäävad samaks. Ülevaates näed lisaülesandega saavutatud eesmärkide juures märget „Lisaülesanne“.

## Ekraanipildid

Pildid pärinevad kahest automatiseeritud läbimängust Microsoft Edge’is keskmisel raskusastmel.

| Mänguhetk | Ekraanipilt |
| --- | --- |
| Enne mängu | [Raskusastme valik](pildid/valik.png) |
| 1. ülesanne | [Esimene ülesanne ja SQL-redaktor](pildid/00.png) |
| 3. ülesanne | [Liisi ja Rasmuse valimine](pildid/03.png) |
| 7. ülesanne | [Salvrättide otsing nime ja varu järgi](pildid/07.png) |
| 11. ülesanne | [Köögi inventar ja Liisi tellimuse valmistamine](pildid/11.png) |
| 12. ülesanne | [Teenindusviiside ajakulu ja tulu võrdlus](pildid/12.png) |
| 14. ülesanne | [Tellimuste oleku muutmine](pildid/14.png) |
| Esimene lõpp | [Liisi ja Rasmuse õhtusöök saalis](pildid/15-saal.png) |
| Teine lõpp | [Liisi ja Eva tellimused on täidetud, kaks SQL-i võtet on veel proovimata](pildid/lisa.png) |
| Pärast lisaülesandeid | [Kõik 18 õpieesmärki on saavutatud](pildid/15-kaasa.png) |

## Andmebaas ja käivitamine

Mäng kasutab brauseris **SQLite’i versiooni 3.49.1** teegi [sql.js 1.14.0](vendor/) kaudu. Tabelid ja algandmed on failis [kitchen.sql](kitchen.sql). Eraldi andmebaasiserverit pole vaja.

### Kohalik käivitamine

Käivita projekti juurkaustas Python 3 abil veebiserver.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Ava brauseris [kohalik mäng](http://127.0.0.1:8000/). Serveri peatamiseks vajuta terminalis **Ctrl + C**.

### Lahenduste kontroll ja testid

Mäng võrdleb päringu tulemuses väärtusi ja korduste arvu, teises ülesandes ka ridade järjestust. Andmete muutmisel kontrollib mäng kõigi tabelite lõppseisu. Sobivat lahendust katsetatakse ka muudetud andmetega. Üks päring võib tagastada kuni 500 rida ja selle täitmiseks on aega kuni viis sekundit.

Käivita projekti juurkaustas [automaattestid](test.cjs) Node.js-iga.

```sh
node test.cjs
```

Testid kontrollivad kõiki kümmet kliendipaari mõlema mängulõpuga. Kokku on see 20 läbimängu ja 300 ülesannet.
