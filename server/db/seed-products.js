// Varázsital adatbázis seedelő modul és CLI script (15 részletes varázsital + 4 kategória)
// Ha a MySQL szerver elérhető, közvetlenül az SQL táblákba tölti az adatokat;
// ha a MySQL épp nem fut, a helyi JSON tárolót (local-store.json) tölti fel,
// így a backend API minden környezetben kiszolgálja a 15 varázsitalt.

const fs = require('fs');
const path = require('path');
const pool = require('../db');
const { SEED_CATEGORIES, SEED_PRODUCTS } = require('./seed-products-data');

const LOCAL_STORE_PATH = path.join(__dirname, 'local-store.json');

function readLocalStore() {
  try {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, 'utf-8'));
      if (Array.isArray(parsed.products) && parsed.products.length > 0) {
        return parsed;
      }
    }
  } catch (_) {}
  return {
    categories: [...SEED_CATEGORIES],
    products: SEED_PRODUCTS.map((p) => ({ ...p })),
    seededAt: new Date().toISOString(),
  };
}

function writeLocalStore(store) {
  fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

async function seedProducts() {
  // Mindig frissítjük a helyi tárolót is a 15 varázsitallal
  const existing = readLocalStore();
  const seededIds = new Set(SEED_PRODUCTS.map((p) => p.id));
  const customAdded = (existing.products || []).filter((p) => !seededIds.has(p.id));
  const updatedStore = {
    categories: [...SEED_CATEGORIES],
    products: [...SEED_PRODUCTS.map((p) => ({ ...p })), ...customAdded],
    seededAt: new Date().toISOString(),
  };
  writeLocalStore(updatedStore);

  // Megpróbáljuk a MySQL adatbázist is feltölteni
  try {
    for (const cat of SEED_CATEGORIES) {
      await pool.query(
        `INSERT INTO kategoriak (id, nev, leiras) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE nev = VALUES(nev), leiras = VALUES(leiras)`,
        [cat.id, cat.nev, cat.leiras]
      );
    }

    for (const prod of SEED_PRODUCTS) {
      await pool.query(
        `INSERT INTO termekek (id, nev, leiras, ar, keszlet_db, aktiv, kategoria_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           nev = VALUES(nev),
           leiras = VALUES(leiras),
           ar = VALUES(ar),
           keszlet_db = VALUES(keszlet_db),
           aktiv = VALUES(aktiv),
           kategoria_id = VALUES(kategoria_id)`,
        [prod.id, prod.nev, prod.leiras, prod.ar, prod.keszlet_db, prod.aktiv, prod.kategoria_id]
      );

      await pool.query('DELETE FROM termekkepek WHERE termek_id = ?', [prod.id]);
      await pool.query(
        'INSERT INTO termekkepek (termek_id, kep_url, sorrend) VALUES (?, ?, 1)',
        [prod.id, prod.kep_url]
      );
    }

    console.log(`[Seed-Products] ${SEED_PRODUCTS.length} varázsital sikeresen betöltve a MySQL adatbázisba!`);
    return {
      source: 'mysql',
      count: SEED_PRODUCTS.length,
      categories: SEED_CATEGORIES.length,
      products: updatedStore.products,
    };
  } catch (dbErr) {
    console.warn(`[Seed-Products] MySQL nem érhető el (${dbErr.message}). A 15 varázsital a helyi adatbázisba (local-store.json) került betöltésre.`);
    return {
      source: 'local-store',
      count: SEED_PRODUCTS.length,
      categories: SEED_CATEGORIES.length,
      products: updatedStore.products,
    };
  }
}

if (require.main === module) {
  seedProducts()
    .then((res) => {
      console.log(`[Seed-Products] Kész! Forrás: ${res.source}, Termékek száma: ${res.count}`);
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Seed-Products Hiba]:', err);
      process.exit(1);
    });
}

module.exports = {
  seedProducts,
  readLocalStore,
  writeLocalStore,
  SEED_CATEGORIES,
  SEED_PRODUCTS,
};
