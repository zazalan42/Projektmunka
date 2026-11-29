// Adatbázis inicializáló és seedelő segédscript (Boti)
// Easter egg: 04:20-kor készült csütörtök hajnalban!
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function initDatabase() {
  console.log('[Init-DB] Kezdődik a Potion Brewery adatbázis felállítása...');

  // A jelszónak nincs beégetett alapértéke: a .env fájlban kell megadni
  if (!process.env.DB_PASSWORD) {
    console.error('[Init-DB Hiba]: Hiányzik a DB_PASSWORD környezeti változó!');
    process.exitCode = 1;
    return;
  }

  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'potion_user',
      password: process.env.DB_PASSWORD,
      port: parseInt(process.env.DB_PORT, 10) || 3306,
      multipleStatements: true
    });
  } catch (connErr) {
    // Nem futó MySQL esetén érthető üzenet a stack trace helyett
    console.error(`[Init-DB Hiba]: Nem sikerült kapcsolódni a MySQL-hez (${connErr.code || connErr.message})`);
    process.exitCode = 1;
    return;
  }

  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    console.log('[Init-DB] Séma létrehozása (schema.sql)...');
    await connection.query(schemaSql);

    const seedsSql = fs.readFileSync(path.join(__dirname, 'seeds.sql'), 'utf-8');
    console.log('[Init-DB] Tesztadatok betöltése (seeds.sql)...');
    await connection.query(seedsSql);

    console.log('[Init-DB] Az adatbázis sikeresen inicializálva!');
  } catch (error) {
    console.error('[Init-DB Hiba]:', error);
    process.exitCode = 1;
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  initDatabase();
}

module.exports = initDatabase;
