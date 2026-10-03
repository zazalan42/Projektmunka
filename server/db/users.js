// Felhasználói adatbázis lekérdezések (Boti)
const pool = require('../db');

// Felhasználó keresése email cím alapján
async function findUserByEmail(email) {
  const [rows] = await pool.query('SELECT * FROM felhasznalok WHERE email = ?', [email]);
  return rows[0] || null;
}

// Felhasználó keresése ID alapján
async function findUserById(id) {
  const [rows] = await pool.query('SELECT id, nev, email, szerepkor, telefon, regisztracio_ideje FROM felhasznalok WHERE id = ?', [id]);
  return rows[0] || null;
}

// Új felhasználó beszúrása
async function createUser(nev, email, jelszoHash, telefon = null, szerepkor = 'felhasznalo') {
  const [result] = await pool.query(
    'INSERT INTO felhasznalok (nev, email, jelszo_hash, telefon, szerepkor) VALUES (?, ?, ?, ?, ?)',
    [nev, email, jelszoHash, telefon, szerepkor]
  );
  return result.insertId;
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser
};
