CREATE TABLE kliendid(id INTEGER PRIMARY KEY, nimi TEXT, ooteaeg INTEGER);
INSERT INTO kliendid VALUES
 (1,'Liis',24),(2,'Rasmus',36),(3,'Mari',32),(4,'Oskar',38),(5,'Eva',27);

CREATE TABLE road(id INTEGER PRIMARY KEY, liik TEXT, nimi TEXT, hind INTEGER, minutid INTEGER, koostis TEXT, varu INTEGER);
INSERT INTO road VALUES
 (1,'eelroog','Caprese salat',6,4,'kirsstomat, mozzarella ja basiilik',3),
 (2,'pearoog','Lasanje',14,12,'pastaplaadid, lihakaste ja parmesan',2),
 (3,'magustoit','Marjakreem',5,3,'vaarikad ja kohupiim',3);

CREATE TABLE tellimused(
 klient_id INTEGER REFERENCES kliendid(id),
 roog_id INTEGER REFERENCES road(id),
 olek TEXT DEFAULT 'ootel',
 PRIMARY KEY(klient_id,roog_id)
);
INSERT INTO tellimused(klient_id,roog_id) VALUES
 (1,1),(1,3),(2,2),(2,3),(3,1),(3,2),(4,1),(4,2),(4,3),(5,2);

CREATE TABLE jarjekord(klient_id INTEGER PRIMARY KEY REFERENCES kliendid(id));
CREATE TABLE tarvikud(id INTEGER PRIMARY KEY, nimi TEXT, viis TEXT, varu INTEGER);
INSERT INTO tarvikud VALUES
 (1,'taldrik','saal',6),(2,'karp','kaasa',6),
 (3,'salvrätt','mõlemad',12),(4,'salvrätihoidja','saal',1),(5,'kott','kaasa',2);
