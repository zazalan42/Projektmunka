// Felhasználói adatbázis lekérdezések (Boti) - MySQL + helyi tartalékkal
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { isDbDown } = pool;
const { readLocalStore, writeLocalStore } = require('./seed-products');

// Alapértelmezett felhasználók (admin123 és titok123 jelszavakkal)
const DEFAULT_USERS = [
  {
    id: 1,
    nev: 'Zalán Főfőző (Admin)',
    email: 'admin@potionbrewery.hu',
    jelszo_hash: bcrypt.hashSync('admin123', 10),
    szerepkor: 'admin',
    telefon: '+36301234567',
    regisztracio_ideje: '2026-10-01T10:00:00.000Z',
  },
  {
    id: 2,
    nev: 'Kalandor Béla',
    email: 'bela@kalandozok.hu',
    jelszo_hash: bcrypt.hashSync('titok123', 10),
    szerepkor: 'felhasznalo',
    telefon: '+36309876543',
    regisztracio_ideje: '2026-10-05T12:30:00.000Z',
  },
];

// A tároló felhasználói (üres tárolóba az alapértelmezett fiókok kerülnek)
function getLocalUsersList(store = readLocalStore()) {
  if (!Array.isArray(store.users) || store.users.length === 0) {
    store.users = DEFAULT_USERS;
    writeLocalStore(store);
  }
  return store.users;
}

// Felhasználó keresése email cím alapján
async function findUserByEmail(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  try {
    const [rows] = await pool.query('SELECT * FROM felhasznalok WHERE LOWER(email) = ?', [cleanEmail]);
    return rows[0] || null;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const users = getLocalUsersList();
    return users.find((u) => u.email.toLowerCase() === cleanEmail) || null;
  }
}

// Felhasználó keresése ID alapján
async function findUserById(id) {
  try {
    const [rows] = await pool.query(
      'SELECT id, nev, email, szerepkor, telefon, regisztracio_ideje FROM felhasznalok WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const users = getLocalUsersList();
    const found = users.find((u) => Number(u.id) === Number(id));
    if (!found) return null;
    const { jelszo_hash, ...safeUser } = found;
    return safeUser;
  }
}

// Új felhasználó beszúrása
async function createUser(nev, email, jelszoHash, telefon = null, szerepkor = 'felhasznalo') {
  try {
    const [result] = await pool.query(
      'INSERT INTO felhasznalok (nev, email, jelszo_hash, telefon, szerepkor) VALUES (?, ?, ?, ?, ?)',
      [nev, email, jelszoHash, telefon, szerepkor]
    );
    return result.insertId;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const users = getLocalUsersList(store);
    // A MySQL UNIQUE megkötésének megfelelője: két egyidejű regisztráció se hozzon létre két fiókot
    if (users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
      throw Object.assign(new Error('Ezzel az email címmel már regisztráltak'), { code: 'ER_DUP_ENTRY' });
    }
    const newId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;
    const newUser = {
      id: newId,
      nev,
      email,
      jelszo_hash: jelszoHash,
      telefon,
      szerepkor,
      regisztracio_ideje: new Date().toISOString(),
    };
    store.users = [...users, newUser];
    writeLocalStore(store);
    return newId;
  }
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
};
