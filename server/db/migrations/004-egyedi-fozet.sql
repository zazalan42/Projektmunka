-- Egyedi főzet rendelése: a tételhez nem tartozik bolti termék, a főzet neve a tételen tárolódik (meglévő adatbázishoz)
ALTER TABLE rendeles_tetelek
  MODIFY termek_id INT NULL,
  ADD COLUMN egyedi_nev VARCHAR(100) NULL AFTER termek_id;
