// MySQL2 adatbázis kapcsolat modul (Zalán)
// Easter egg: 04:20-kor készült szerda hajnalban!
const mysql = require('mysql2/promise');
require('dotenv').config();

// Kapcsolati pool létrehozása környezeti változókból
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'potion_user',
  password: process.env.DB_PASSWORD || 'potion_secret_password_2026',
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
    console.error('[Adatbázis Hiba] Nem sikerült kapcsolódni:', err.message);
  });

module.exports = pool;
