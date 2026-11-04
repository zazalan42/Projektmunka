-- Bankkártyás fizetés: új oszlopok a rendelések táblán (meglévő adatbázishoz)
ALTER TABLE rendelesek
  ADD COLUMN fizetesi_mod VARCHAR(20) NOT NULL DEFAULT 'utanvet',
  ADD COLUMN fizetes_statusz VARCHAR(20) NOT NULL DEFAULT 'nincs',
  ADD COLUMN stripe_session_id VARCHAR(255) NULL;
