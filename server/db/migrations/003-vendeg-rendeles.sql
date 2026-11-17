-- Vendég rendelés: a rendelés felhasználó nélkül is menthető, a vásárló neve és emailje a rendelésen tárolódik (meglévő adatbázishoz)
ALTER TABLE rendelesek
  MODIFY felhasznalo_id INT NULL,
  ADD COLUMN vasarlo_nev VARCHAR(100) NULL AFTER felhasznalo_id,
  ADD COLUMN vasarlo_email VARCHAR(150) NULL AFTER vasarlo_nev;
