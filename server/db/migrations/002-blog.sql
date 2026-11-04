-- Blog bejegyzések tábla (meglévő adatbázishoz)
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
