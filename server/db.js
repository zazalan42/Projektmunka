// MySQL2 adatbázis kapcsolat modul
const mysql = require('mysql2/promise');
require('dotenv').config();

// A jelszónak nincs beégetett alapértéke: a .env fájlban kell megadni
if (!process.env.DB_PASSWORD) {
  console.error('[Adatbázis Hiba] Hiányzik a DB_PASSWORD környezeti változó!');
}

// Kapcsolati pool létrehozása környezeti változókból
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'potion_user',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'potion_brewery',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Teszteljük a kapcsolatot indításkor
pool.getConnection()
  .then((conn) => {
    console.log('[Adatbázis] Sikeres kapcsolat a MySQL szerverhez!');
    conn.release();
  })
  .catch((err) => {
    // Elutasított kapcsolatnál (IPv4 + IPv6 próba) az üzenet üres, ilyenkor a hibakód beszédesebb
    console.error('[Adatbázis Hiba] Nem sikerült kapcsolódni:', err.message || err.code);
  });

// Kapcsolódási hibák: csak ezeknél váltunk a helyi JSON tárolóra.
// Minden más SQL hiba (pl. hibás adat) valódi hiba, nem szabad elnyelni.
const KAPCSOLATI_HIBAK = [
  'ECONNREFUSED',
  'ENOTFOUND',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'ECONNRESET',
  'PROTOCOL_CONNECTION_LOST',
  'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR',
];

function isDbDown(err) {
  return Boolean(err && KAPCSOLATI_HIBAK.includes(err.code));
}

module.exports = pool;
module.exports.isDbDown = isDbDown;
