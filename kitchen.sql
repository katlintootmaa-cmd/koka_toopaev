CREATE TABLE tellimused(id INTEGER PRIMARY KEY, laud INTEGER, roog TEXT, portsjonid INTEGER, olek TEXT);
INSERT INTO tellimused VALUES
 (1,7,'lasanje',2,'ootel'),(2,2,'risoto',1,'ootel'),(3,7,'lasanje',4,'ootel'),
 (4,7,'tiramisu',3,'ootel'),(5,3,'lasanje',1,'ootel');
CREATE TABLE sahver(id INTEGER PRIMARY KEY, nimi TEXT, liik TEXT, grammid INTEGER);
INSERT INTO sahver VALUES
 (1,'lasanjeplaadid','pasta',350),(2,'lasanjeplaadid','pasta',120),
 (3,'spagetid','pasta',500),(4,'või','kaste',50),(5,'jahu','kaste',50),
 (6,'piim','kaste',600),(7,'veisehakkliha','täidis',450),(8,'sibul','täidis',80),
 (9,'mozzarella','juust',220),(10,'parmesan','juust',80),(11,'feta','juust',130);
CREATE TABLE sordid(id INTEGER PRIMARY KEY, nimi TEXT, kraadid INTEGER, minutid INTEGER);
INSERT INTO sordid VALUES (1,'Roma',180,40),(2,'Kirss',200,30),(3,'Ploom',190,35);
CREATE TABLE tomatid(id INTEGER PRIMARY KEY, sort_id INTEGER REFERENCES sordid(id), grammid INTEGER);
INSERT INTO tomatid VALUES (1,2,300),(2,1,400),(3,3,200),(4,1,300),(5,2,300);
CREATE TABLE vorm(laud INTEGER PRIMARY KEY, sort_id INTEGER REFERENCES sordid(id), portsjonid INTEGER);
CREATE TABLE ahjud(id INTEGER PRIMARY KEY, kraadid INTEGER, minutid INTEGER);
INSERT INTO ahjud VALUES (1,0,0),(2,160,20);
