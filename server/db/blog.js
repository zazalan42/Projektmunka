// Blog adatbázis modul - bejegyzések lekérdezése, létrehozása, módosítása
const pool = require('../db');
const { makeSlug } = require('../utils/blog');

// Egyedi slug készítése a címből. Ha már foglalt, -2, -3 ... kerül a végére.
// A kiveveId-t figyelmen kívül hagyjuk (szerkesztésnél a saját bejegyzés nem ütközik magával)
async function createUniqueSlug(cim, kiveveId) {
  const alapSlug = makeSlug(cim);
  let slug = alapSlug;
  let szamlalo = 2;

  while (true) {
    let rows;
    if (kiveveId) {
      [rows] = await pool.query(
        'SELECT id FROM blog_bejegyzesek WHERE slug = ? AND id <> ?',
        [slug, kiveveId]
      );
    } else {
      [rows] = await pool.query('SELECT id FROM blog_bejegyzesek WHERE slug = ?', [slug]);
    }

    // Ha nincs ilyen slug, jó lesz
    if (rows.length === 0) {
      return slug;
    }

    // Foglalt, próbáljuk a következő számmal
    slug = alapSlug + '-' + szamlalo;
    szamlalo++;
  }
}

// Közzétett bejegyzések listája (az újabb elöl)
async function listPublished() {
  const [rows] = await pool.query(`
    SELECT b.id, b.cim, b.slug, b.kivonat, b.boritokep_url, f.nev AS szerzo_nev, b.kozzetetel_ideje
    FROM blog_bejegyzesek b
    LEFT JOIN felhasznalok f ON b.szerzo_id = f.id
    WHERE b.statusz = 'kozzetett'
    ORDER BY b.kozzetetel_ideje DESC, b.id DESC
  `);
  return rows;
}

// Egy közzétett bejegyzés slug alapján (a teljes tartalommal)
async function getPublishedBySlug(slug) {
  const [rows] = await pool.query(`
    SELECT b.id, b.cim, b.slug, b.kivonat, b.tartalom, b.boritokep_url, f.nev AS szerzo_nev, b.kozzetetel_ideje
    FROM blog_bejegyzesek b
    LEFT JOIN felhasznalok f ON b.szerzo_id = f.id
    WHERE b.slug = ? AND b.statusz = 'kozzetett'
  `, [slug]);
  return rows[0];
}

// Keresés a közzétett bejegyzések címében és kivonatában
async function searchPublished(q) {
  // A % és _ karaktereket kicseréljük, hogy a keresőszó ne legyen jokerkarakter
  const tisztaSzoveg = String(q || '').replace(/[\\%_]/g, '\\$&');
  const minta = '%' + tisztaSzoveg + '%';

  const [rows] = await pool.query(`
    SELECT id, cim, slug, kivonat
    FROM blog_bejegyzesek
    WHERE statusz = 'kozzetett' AND (cim LIKE ? OR kivonat LIKE ?)
    ORDER BY kozzetetel_ideje DESC, id DESC
  `, [minta, minta]);
  return rows;
}

// Az összes bejegyzés (piszkozat is) az admin listához
async function listAll() {
  const [rows] = await pool.query(`
    SELECT b.id, b.cim, b.slug, b.statusz, b.modositva, b.kozzetetel_ideje, f.nev AS szerzo_nev
    FROM blog_bejegyzesek b
    LEFT JOIN felhasznalok f ON b.szerzo_id = f.id
    ORDER BY b.modositva DESC, b.id DESC
  `);
  return rows;
}

// Egy bejegyzés minden mezővel (admin szerkesztéshez)
async function getById(id) {
  const [rows] = await pool.query('SELECT * FROM blog_bejegyzesek WHERE id = ?', [id]);
  return rows[0];
}

// Új bejegyzés létrehozása, visszaadja az új id-t
// Ha rögtön közzétett, a közzétételi idő a mostani idő lesz
async function createPost(data, szerzoId) {
  const slug = await createUniqueSlug(data.cim);

  const [result] = await pool.query(`
    INSERT INTO blog_bejegyzesek (cim, slug, kivonat, tartalom, boritokep_url, szerzo_id, statusz, kozzetetel_ideje)
    VALUES (?, ?, ?, ?, ?, ?, ?, IF(? = 'kozzetett', NOW(), NULL))
  `, [
    data.cim,
    slug,
    data.kivonat,
    data.tartalom,
    data.boritokep_url,
    szerzoId,
    data.statusz,
    data.statusz
  ]);
  return result.insertId;
}

// Bejegyzés módosítása. A slug nem változik (a régi linkek maradnak jók).
// A közzétételi idő csak az első közzétételkor kap értéket, piszkozatra váltáskor nem törlődik.
async function updatePost(id, data) {
  await pool.query(`
    UPDATE blog_bejegyzesek
    SET cim = ?,
        kivonat = ?,
        tartalom = ?,
        boritokep_url = ?,
        kozzetetel_ideje = IF(? = 'kozzetett' AND kozzetetel_ideje IS NULL, NOW(), kozzetetel_ideje),
        statusz = ?
    WHERE id = ?
  `, [
    data.cim,
    data.kivonat,
    data.tartalom,
    data.boritokep_url,
    data.statusz,
    data.statusz,
    id
  ]);
}

// Bejegyzés törlése
async function deletePost(id) {
  await pool.query('DELETE FROM blog_bejegyzesek WHERE id = ?', [id]);
}

module.exports = {
  createUniqueSlug,
  listPublished,
  getPublishedBySlug,
  searchPublished,
  listAll,
  getById,
  createPost,
  updatePost,
  deletePost
};
