# Koka tööpäev · läbimäng

[Mängi brauseris](https://katlintootmaa.com/games/koka_toopaev/) · [Tagasi mängujuhendi juurde](../README.md#mängujuhend)

Sellel tööpäeval saavad Mari ja Eva oma tellimused õigel ajal. Üheksa ekraanipilti näitavad, kuidas SQL-päringud aitavad kliente valida, roogi valmistada ja teenindusviisi üle otsustada.

## 1. Raskusastme valik

Valitud on keskmine raskusaste. Mäng näitab vajalikke andmeid ja oodatud tulemust. SQL-päringu koostab mängija ise.

![Avavaates on valitud keskmine raskusaste ja nupp „Alusta tööpäeva“ on aktiivne.](01-raskusaste.png)

## 2. Kes ootavad?

Esimeses ülesandes kuvab päring tabelist `kliendid` kõigi viie kliendi tunnused ja nimed. Mari tunnus on 3 ja Eva tunnus 5.

![Esimese ülesande SELECT-päring, õige vastuse kinnitus ning viis klienti koos tunnustega.](02-esimene-ulesanne.png)

## 3. Mitu rooga iga klient tellis?

Kolmandas ülesandes rühmitab `GROUP BY` tellimused kliendi tunnuse järgi. `COUNT(*)` loendab iga kliendi tellitud road. Pildil on päring enne käivitamist.

![SQL-redaktoris on valmis päring, mis loendab tellimusread kliendi kaupa.](03-kolmas-ulesanne.png)

## 4. Mari ja Eva valimine

Mari tellis Caprese salati ja lasanje, Eva marjakreemi. Kolme portsjoni valmistamiseks kulub kokku 19 minutit. Mari saab oodata 32 ja Eva 27 minutit.

![Päringu tulemus ja viie kliendi tellimused. Valitud on Mari ja Eva.](04-klientide-valik.png)

## 5. Köögi töönimekiri

Kuuendas ülesandes piirab `IN (3, 5)` tulemuse Mari ja Eva tellimustega. `DISTINCT` tagab, et iga roa tunnus esineb nimekirjas ainult ühe korra.

![Kuuenda ülesande päringu tulemuses on roogade tunnused 1, 2 ja 3.](05-distinct.png)

## 6. Roogade nimede leidmine

Üheksandas ülesandes ühendab `INNER JOIN` tabelid `tellimused` ja `road` tingimusel `tellimused.roog_id = road.id`. Nii näeb iga kliendi tunnuse kõrval tellitud roa nime.

![Tabelite seos, INNER JOIN-i kasutav päring ja tulemuse esimesed read.](06-inner-join.png)

## 7. Mari salat ja lasanje

Üheteistkümnendas ülesandes vähendab `UPDATE` salati ja lasanje varu ühe portsjoni võrra. Tingimus `WHERE id IN (1, 2)` jätab marjakreemi varu muutmata.

![Mari ja Eva tellimuste edenemine ning kinnitus, et varu muutus kahel real.](07-roogade-valmistamine.png)

## 8. Eva marjakreem ja teenindusviisi valik

Pärast marjakreemi valmistamist on mõlemad teenindusviisid veel võimalikud. Kaasa pakkides kuluks kokku 22 minutit ja tulu oleks 28 €. Saalis serveerides kulub 27 minutit ja tulu on 31 €. Mõlemad kliendid saavad toidu õigel ajal, seega tasub serveerida saalis.

![Kaheteistkümnenda ülesande tulemus ning saalis serveerimise ja kaasapakkimise aja ja tulu võrdlus.](08-teenindusviis.png)

## 9. Tööpäeva kokkuvõte

**15/15 ülesannet on lahendatud ja 18/18 SQL-i õpieesmärki saavutatud.** Mari ja Eva said toidu 27 minutiga. Müügitulu oli 25 € ja jootraha 6 €. Pakendikulu ei olnud, seega teenis restoran kokku **31 €**.

![Lõpuvaade „Õhtusöök saalis“ koos mõlema tellimuse, tulu ja kõigi 18 kasutatud SQL-i võimalusega.](09-tulemus.png)
