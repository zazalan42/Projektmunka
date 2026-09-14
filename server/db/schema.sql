-- Potion Brewery adatbázis séma (Boti)
-- 1. hét: Alapvető táblák definiálása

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
  ar INT NOT NULL, -- ár ezüstben megadva
  keszlet_db INT NOT NULL DEFAULT 0,
  aktiv TINYINT(1) NOT NULL DEFAULT 1,
  feltoltes_ideje TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  kategoria_id INT NULL,
  FOREIGN KEY (kategoria_id) REFERENCES kategoriak(id) ON DELETE SET NULL
);

-- Termékképek (egy termékhez több kép is tartozhat)
CREATE TABLE IF NOT EXISTS termekkepek (
  id INT AUTO_INCREMENT PRIMARY KEY,
  termek_id INT NOT NULL,
  kep_url VARCHAR(255) NOT NULL,
  sorrend INT DEFAULT 0,
  FOREIGN KEY (termek_id) REFERENCES termekek(id) ON DELETE CASCADE
);
