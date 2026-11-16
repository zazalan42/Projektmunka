-- Potion Brewery Kezdeti Tesztadatok (Boti)
-- 15 részletes varázsital termék, 4 kategória és teszt felhasználók

USE potion_brewery;

-- Kategóriák beszúrása
INSERT INTO kategoriak (id, nev, leiras) VALUES
(1, 'Elixírek', 'Hosszan tartó hatású mágikus koncentrátumok és főzetek'),
(2, 'Varázsitalok', 'Azonnali hatású életerő, mana és állóképesség töltő italok'),
(3, 'Olajak', 'Fegyverekre és vértekre kenhető elemi és védelmező kenőcsök'),
(4, 'Minden Egyéb', 'Alkímiai alapanyagok, különleges kristályok és bájitalos üvegcsék')
ON DUPLICATE KEY UPDATE nev=VALUES(nev), leiras=VALUES(leiras);

-- 15 részletes varázsital termék beszúrása
-- Az árak fantasy valutában (ezüstben) értendők (1 arany = 10 ezüst)
INSERT INTO termekek (id, nev, leiras, ar, keszlet_db, aktiv, kategoria_id) VALUES
(1, 'Kisebb Gyógyító Főzet', 'Azonnal visszaállít 50 életerőt a fáradt kalandorok számára. Édes erdei szeder és friss hegyi harmat ízű, minden hátizsák alapfelszerelése.', 15, 60, 1, 2),
(2, 'Nagyobb Életerő Nektár', 'Sűrű, rubinvörös főzet, amely pillanatok alatt összeforrasztja a mélyebb sebeket is. Főnixkönny kivonattal dúsítva a kritikus pillanatokra.', 45, 25, 1, 2),
(3, 'Csillagfény Mana Elixír', 'Éjféli harmatból és őrölt zafírporból desztillált, mélykék koncentrátum, amely 120 mana ponttal tölti fel a kimerült varázshasználók elméjét.', 28, 50, 1, 1),
(4, 'Ősi Sárkányvér Nektár', 'Vulkáni barlangokban érlelt, parázsló elixír. 15 percen át 50%-kal növeli a fizikai erőt, és immunissá tesz a félelem varázslatokra.', 85, 12, 1, 1),
(5, 'Perzselő Napláng Olaj', 'Pengére kenve szikrázó tűzsebzést okoz minden csapásnál, páncélba dörzsölve pedig elnyeli a sárkánylángok és tűzgolyók forróságát.', 38, 30, 1, 3),
(6, 'Szélfutó Gyorsaság Itala', 'Pezsgő, mentolos főzet, amely megduplázza a futási sebességet és a reflexeket 10 percre. Mellékhatásként a hajad enyhén szélfútta marad.', 32, 40, 1, 2),
(7, 'Bagolyszem Éjjellátó Elixír', 'Hóbagoly-toll esszenciával és világító barlangi mohával főzve. Nappali élességű látást biztosít a legmélyebb, koromsötét kazamatákban is.', 26, 35, 1, 1),
(8, 'Árnyfátyol Láthatatlanság Főzet', 'Ködgomba spórából és hajnal előtti árnyékból kevert elixír. 5 percen keresztül teljesen átlátszóvá és hangtalanná teszi a viselőjét.', 72, 15, 1, 1),
(9, 'Arkán Bölcsesség Esszenciája', 'Kristálytiszta fiola, amely megkétszerezi a varázstekercsek olvasási sebességét és a koncentrációt ősi rúnák megfejtése vagy vizsgák előtt.', 54, 20, 1, 4),
(10, 'Főnixhamu Újjászületés Elixír', 'Legendás arany-bíbor főzet: ha a viselője halálos csapást szenvedne el a következő órában, aranyló lángok között azonnal talpra áll.', 120, 6, 1, 1),
(11, 'Északi Zúzmara Fagyolaj', 'Gleccserjég-kvarccal átitatott kenőcs. Fegyverre kenve minden találat lelassítja az ellenfelet, és vékony jégpáncélba zárja a pajzsokat.', 42, 28, 1, 3),
(12, 'Viharhívó Villámolaj', 'Viharfelhő-esszenciát tartalmazó, halkan sercegő olaj. Íjászok nyilaira és lovagi pengékre kenve láncolódó villámkisülést idéz elő.', 48, 22, 1, 3),
(13, 'Sziréndal Bájital', 'Gyöngyházfényű, tengeri kagylókból nyert főzet. Megnyerő hangot és ellenállhatatlan karizmát kölcsönöz alkudozáshoz vagy királyi udvarokba.', 58, 18, 1, 2),
(14, 'Titánbőr Kőpajzs Főzet', 'Hegyi gránitporral és bazaltgyökérrel sűrített ital, amely 10 percre gránitkeménységűvé változtatja a bőrt a nyilak és kardcsapások ellen.', 46, 32, 1, 2),
(15, 'Csillaghullás Kívánságfiola', 'Hullócsillag-szilánkokat és folyékony ezüstfényt rejtő ritka fiola. Felbontáskor szerencsét hoz a kockadobásokhoz és a kincskereséshez.', 95, 9, 1, 4)
ON DUPLICATE KEY UPDATE
  nev=VALUES(nev),
  leiras=VALUES(leiras),
  ar=VALUES(ar),
  keszlet_db=VALUES(keszlet_db),
  aktiv=VALUES(aktiv),
  kategoria_id=VALUES(kategoria_id);

-- Termékképek hozzáadása (frissítjük a régieket és beszúrjuk az újakat)
DELETE FROM termekkepek WHERE termek_id BETWEEN 1 AND 15;
INSERT INTO termekkepek (termek_id, kep_url, sorrend) VALUES
(1, 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80', 1),
(2, 'https://images.unsplash.com/photo-1546554137-f86b9593a222?auto=format&fit=crop&w=600&q=80', 1),
(3, 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=600&q=80', 1),
(4, 'https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?auto=format&fit=crop&w=600&q=80', 1),
(5, 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80', 1),
(6, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80', 1),
(7, 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=600&q=80', 1),
(8, 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80', 1),
(9, 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80', 1),
(10, 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80', 1),
(11, 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80', 1),
(12, 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80', 1),
(13, 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80', 1),
(14, 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=600&q=80', 1),
(15, 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80', 1);

-- Kezdeti adminisztrátor és teszt vásárló fiók
-- Jelszavak: admin123 és titok123 (bcrypt hash-elve)
INSERT INTO felhasznalok (id, nev, email, jelszo_hash, szerepkor, telefon) VALUES
(1, 'Zalán Főfőző (Admin)', 'admin@potionbrewery.hu', '$2a$10$Ww48qEcr7H.v2a0FeqT9G.yS.pWqG2kXb48UoR7kF7.0sN4qKk0aW', 'admin', '+36301234567'),
(2, 'Kalandor Béla', 'bela@kalandozok.hu', '$2a$10$Ww48qEcr7H.v2a0FeqT9G.yS.pWqG2kXb48UoR7kF7.0sN4qKk0aW', 'felhasznalo', '+36309876543')
ON DUPLICATE KEY UPDATE nev=VALUES(nev);
