// Adatbázis inicializáló és seedelő segédscript (Boti)
// Easter egg: 04:20-kor készült csütörtök hajnalban!
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function initDatabase() {
  console.log('[Init-DB] Kezdődik a Potion Brewery adatbázis felállítása...');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'potion_user',
    password: process.env.DB_PASSWORD || 'potion_secret_password_2026',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    multipleStatements: true
  });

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
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  initDatabase();
}

module.exports = initDatabase;
