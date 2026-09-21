-- Potion Brewery Kezdeti Tesztadatok (Boti)
-- 2. hét: Kategóriák és varázsitalok feltöltése

USE potion_brewery;

-- Kategóriák beszúrása
INSERT INTO kategoriak (id, nev, leiras) VALUES
(1, 'Elixírek', 'Hosszan tartó hatású mágikus koncentrátumok és főzetek'),
(2, 'Varázsitalok', 'Azonnali hatású életerő, mana és állóképesség töltő italok'),
(3, 'Olajak', 'Fegyverekre és vértekre kenhető elemi és védelmező kenőcsök'),
(4, 'Minden Egyéb', 'Alkímiai alapanyagok, különleges kristályok és bájitalos üvegcsék')
ON DUPLICATE KEY UPDATE nev=VALUES(nev);

-- Termékek (Varázsitalok) beszúrása
-- Az árak fantasy valutában (ezüstben) értendők (1 arany = 10 ezüst)
INSERT INTO termekek (id, nev, leiras, ar, keszlet_db, aktiv, kategoria_id) VALUES
(1, 'Kisebb Gyógyító Főzet', 'Azonnal visszaállít 50 életerőt a fáradt kalandorok számára. Enyhe szeder ízű.', 15, 60, 1, 2),
(2, 'Nagyobb Életerő Nektár', 'Teljes mértékben regenerálja a sebesüléseket, kristálytiszta rubin színben pompázik.', 45, 25, 1, 2),
(3, 'Mana Elixír', 'Misztikus kék folyadék, amely 100 mana ponttal tölti fel a varázshasználókat.', 20, 50, 1, 1),
(4, 'Sárkányvér Nektár', 'Ősi vörös sárkány esszenciájából készült főzet, 10 percig 50%-kal növeli a fizikai erőt.', 80, 12, 1, 1),
(5, 'Tűzállóság Olaja', 'Fegyverre kenve tűzsebzést okoz, páncélra kenve véd a perzselő lángok ellen.', 35, 30, 1, 3),
(6, 'Gyorsaság Itala', 'Megduplázza a futási sebességet és a reflexeket 5 percre. Enyhén csípős.', 30, 40, 1, 2),
(7, 'Éjjellátó Elixír', 'Kristálytiszta látást biztosít koromsötét barlangokban és kriptákban.', 25, 35, 1, 1),
(8, 'Láthatatlanság Kotyvalék', 'Tökéletes rejtőzést nyújt 3 percen keresztül a fürkésző szemek elől.', 65, 15, 1, 1),
(9, 'Bölcsesség Esszenciája', 'Megnöveli a tanulási képességet és a koncentrációt vizsgák vagy varázslás előtt.', 50, 20, 1, 4)
ON DUPLICATE KEY UPDATE nev=VALUES(nev);

-- Termékképek hozzáadása
INSERT INTO termekkepek (termek_id, kep_url, sorrend) VALUES
(1, 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80', 1),
(2, 'https://images.unsplash.com/photo-1546554137-f86b9593a222?auto=format&fit=crop&w=400&q=80', 1),
(3, 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=400&q=80', 1),
(4, 'https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?auto=format&fit=crop&w=400&q=80', 1),
(5, 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80', 1),
(6, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=400&q=80', 1),
(7, 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=400&q=80', 1),
(8, 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=400&q=80', 1),
(9, 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80', 1)
ON DUPLICATE KEY UPDATE kep_url=VALUES(kep_url);

-- Kezdeti adminisztrátor és teszt vásárló fiók
-- Jelszavak: admin123 és titok123 (bcrypt hash-elve)
INSERT INTO felhasznalok (id, nev, email, jelszo_hash, szerepkor, telefon) VALUES
(1, 'Zalán Főfőző (Admin)', 'admin@potionbrewery.hu', '$2a$10$Ww48qEcr7H.v2a0FeqT9G.yS.pWqG2kXb48UoR7kF7.0sN4qKk0aW', 'admin', '+36301234567'),
(2, 'Kalandor Béla', 'bela@kalandozok.hu', '$2a$10$Ww48qEcr7H.v2a0FeqT9G.yS.pWqG2kXb48UoR7kF7.0sN4qKk0aW', 'felhasznalo', '+36309876543')
ON DUPLICATE KEY UPDATE nev=VALUES(nev);
