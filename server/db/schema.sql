-- Potion Brewery adatbázis séma (Boti)
-- 1. hét frissítés: Kosár és rendeléskezelő táblák hozzáadása

CREATE DATABASE IF NOT EXISTS potion_brewery CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci;
USE potion_brewery;

-- Felhasználók tábla (vásárlók és adminok)
CREATE TABLE IF NOT EXISTS felhasznalok (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nev VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  jelszo_hash VARCHAR(255) NOT NULL,
  szerepkor ENUM('admin', 'felhasznalo') DEFAULT 'felhasznalo',
  telefon VARCHAR(30) NULL,
  regisztracio_ideje TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Blog bejegyzések (a webshop blogja, az admin szerkeszti)
CREATE TABLE IF NOT EXISTS blog_bejegyzesek (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cim VARCHAR(150) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  kivonat VARCHAR(300) NOT NULL DEFAULT '',
  tartalom MEDIUMTEXT NOT NULL,
  boritokep_url VARCHAR(500) NULL,
  szerzo_id INT NULL,
  statusz VARCHAR(20) NOT NULL DEFAULT 'piszkozat', -- 'piszkozat' vagy 'kozzetett'
  letrehozva TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  modositva TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  kozzetetel_ideje TIMESTAMP NULL,
  FOREIGN KEY (szerzo_id) REFERENCES felhasznalok(id) ON DELETE SET NULL
);

-- Termék kategóriák (pl. Elixírek, Varázsitalok, Olajak)
CREATE TABLE IF NOT EXISTS kategoriak (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nev VARCHAR(100) NOT NULL,
  leiras TEXT NULL,
  szulo_kategoria_id INT NULL,
  FOREIGN KEY (szulo_kategoria_id) REFERENCES kategoriak(id) ON DELETE SET NULL
);

-- Varázsitalok és alkímiai termékek
CREATE TABLE IF NOT EXISTS termekek (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nev VARCHAR(150) NOT NULL,
  leiras TEXT NOT NULL,
  ar INT NOT NULL, -- fantasy ár ezüstben megadva
  keszlet_db INT NOT NULL DEFAULT 0,
  aktiv TINYINT(1) NOT NULL DEFAULT 1,
  feltoltes_ideje TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  kategoria_id INT NULL,
  FOREIGN KEY (kategoria_id) REFERENCES kategoriak(id) ON DELETE SET NULL
);

-- Termékképek
CREATE TABLE IF NOT EXISTS termekkepek (
  id INT AUTO_INCREMENT PRIMARY KEY,
  termek_id INT NOT NULL,
  kep_url VARCHAR(255) NOT NULL,
  sorrend INT DEFAULT 0,
  FOREIGN KEY (termek_id) REFERENCES termekek(id) ON DELETE CASCADE
);

-- Kosár tételek (felhasználónként elmentve)
CREATE TABLE IF NOT EXISTS kosar_tetelek (
  id INT AUTO_INCREMENT PRIMARY KEY,
  felhasznalo_id INT NOT NULL,
  termek_id INT NOT NULL,
  mennyiseg INT NOT NULL DEFAULT 1,
  hozzaadva_ideje TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (felhasznalo_id) REFERENCES felhasznalok(id) ON DELETE CASCADE,
  FOREIGN KEY (termek_id) REFERENCES termekek(id) ON DELETE CASCADE
);

-- Vásárlói rendelések fejléce
CREATE TABLE IF NOT EXISTS rendelesek (
  id INT AUTO_INCREMENT PRIMARY KEY,
  felhasznalo_id INT NULL, -- vendég rendelésnél NULL
  vasarlo_nev VARCHAR(100) NULL,
  vasarlo_email VARCHAR(150) NULL,
  statusz VARCHAR(50) NOT NULL DEFAULT 'Feldolgozás alatt',
  letrehozva TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  szallitasi_cim TEXT NOT NULL,
  szamlazasi_cim TEXT NOT NULL,
  vegosszeg INT NOT NULL,
  fizetesi_mod VARCHAR(20) NOT NULL DEFAULT 'utanvet', -- 'utanvet' vagy 'bankkartya'
  fizetes_statusz VARCHAR(20) NOT NULL DEFAULT 'nincs', -- 'nincs', 'fizetesre_var', 'kifizetve'
  stripe_session_id VARCHAR(255) NULL,
  FOREIGN KEY (felhasznalo_id) REFERENCES felhasznalok(id) ON DELETE CASCADE
);

-- Rendelési tételek részletezése
CREATE TABLE IF NOT EXISTS rendeles_tetelek (
  id INT AUTO_INCREMENT PRIMARY KEY,
  rendeles_id INT NOT NULL,
  termek_id INT NULL,
  egyedi_nev VARCHAR(100) NULL,
  darabszam INT NOT NULL,
  egysegar INT NOT NULL,
  FOREIGN KEY (rendeles_id) REFERENCES rendelesek(id) ON DELETE CASCADE,
  FOREIGN KEY (termek_id) REFERENCES termekek(id) ON DELETE CASCADE
);

-- Termék értékelések (csillag és szöveg)
CREATE TABLE IF NOT EXISTS ertekelesek (
  id INT AUTO_INCREMENT PRIMARY KEY,
  felhasznalo_id INT NOT NULL,
  termek_id INT NOT NULL,
  csillagok INT NOT NULL CHECK (csillagok BETWEEN 1 AND 5),
  szoveges_ertekeles TEXT NULL,
  datum TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (felhasznalo_id) REFERENCES felhasznalok(id) ON DELETE CASCADE,
  FOREIGN KEY (termek_id) REFERENCES termekek(id) ON DELETE CASCADE
);
