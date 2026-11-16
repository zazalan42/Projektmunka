// Blog adatbázis modul - MySQL + Helyi JSON tároló tartalékkal
const pool = require('../db');
const { isDbDown } = pool;
const { makeSlug, generateExcerpt } = require('../utils/blog');
const mintaBejegyzesek = require('./blog-seed-posts');
const { readLocalStore, writeLocalStore } = require('./seed-products');

const DEFAULT_COVERS = [
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
];

const DEFAULT_DATES = [
  '2026-11-14T10:00:00.000Z',
  '2026-11-10T15:30:00.000Z',
  '2026-11-04T09:15:00.000Z',
];

function ensureLocalBlogs(store) {
  if (!Array.isArray(store.blogs) || store.blogs.length === 0) {
    store.blogs = mintaBejegyzesek.map((post, idx) => ({
      id: idx + 1,
      cim: post.cim,
      slug: makeSlug(post.cim),
      kivonat: post.kivonat,
      tartalom: post.tartalom,
      boritokep_url: post.boritokep_url || DEFAULT_COVERS[idx % DEFAULT_COVERS.length],
      szerzo_id: 1,
      szerzo_nev: 'Zalán Főfőző (Admin)',
      statusz: 'kozzetett',
      letrehozva: DEFAULT_DATES[idx] || new Date().toISOString(),
      modositva: DEFAULT_DATES[idx] || new Date().toISOString(),
      kozzetetel_ideje: DEFAULT_DATES[idx] || new Date().toISOString(),
    }));
    writeLocalStore(store);
  }
  return store.blogs;
}

// Egyedi slug készítése a címből. Ha már foglalt, -2, -3 ... kerül a végére.
async function createUniqueSlug(cim, kiveveId) {
  const alapSlug = makeSlug(cim);
  let slug = alapSlug;
  let szamlalo = 2;

  try {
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

      if (rows.length === 0) {
        return slug;
      }

      slug = alapSlug + '-' + szamlalo;
      szamlalo++;
    }
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const blogs = ensureLocalBlogs(store);
    while (blogs.some((b) => b.slug === slug && Number(b.id) !== Number(kiveveId))) {
      slug = alapSlug + '-' + szamlalo;
      szamlalo++;
    }
    return slug;
  }
}

// Közzétett bejegyzések listája (az újabb elöl)
async function listPublished() {
  try {
    const [rows] = await pool.query(`
      SELECT b.id, b.cim, b.slug, b.kivonat, b.boritokep_url, f.nev AS szerzo_nev, b.kozzetetel_ideje
      FROM blog_bejegyzesek b
      LEFT JOIN felhasznalok f ON b.szerzo_id = f.id
      WHERE b.statusz = 'kozzetett'
      ORDER BY b.kozzetetel_ideje DESC, b.id DESC
    `);
    return rows;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const blogs = ensureLocalBlogs(store);
    return blogs
      .filter((b) => b.statusz === 'kozzetett')
      .sort((a, b) => new Date(b.kozzetetel_ideje || b.letrehozva) - new Date(a.kozzetetel_ideje || a.letrehozva));
  }
}

// Egy közzétett bejegyzés slug alapján (a teljes tartalommal)
async function getPublishedBySlug(slug) {
  try {
    const [rows] = await pool.query(
      `SELECT b.id, b.cim, b.slug, b.kivonat, b.tartalom, b.boritokep_url, f.nev AS szerzo_nev, b.kozzetetel_ideje
       FROM blog_bejegyzesek b
       LEFT JOIN felhasznalok f ON b.szerzo_id = f.id
       WHERE b.slug = ? AND b.statusz = 'kozzetett'`,
      [slug]
    );
    return rows[0];
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const blogs = ensureLocalBlogs(store);
    return blogs.find((b) => b.slug === slug && b.statusz === 'kozzetett') || null;
  }
}

// Keresés a közzétett bejegyzések címében és kivonatában
async function searchPublished(q) {
  const tisztaSzoveg = String(q || '').replace(/[\\%_]/g, '\\$&');
  const minta = '%' + tisztaSzoveg + '%';

  try {
    const [rows] = await pool.query(
      `SELECT id, cim, slug, kivonat
       FROM blog_bejegyzesek
       WHERE statusz = 'kozzetett' AND (cim LIKE ? OR kivonat LIKE ?)
       ORDER BY kozzetetel_ideje DESC, id DESC`,
      [minta, minta]
    );
    return rows;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const needle = String(q || '').toLowerCase();
    const store = readLocalStore();
    const blogs = ensureLocalBlogs(store);
    return blogs
      .filter(
        (b) =>
          b.statusz === 'kozzetett' &&
          (b.cim.toLowerCase().includes(needle) || (b.kivonat && b.kivonat.toLowerCase().includes(needle)))
      )
      .map(({ id, cim, slug, kivonat }) => ({ id, cim, slug, kivonat }));
  }
}

// Az összes bejegyzés (piszkozat is) az admin listához
async function listAll() {
  try {
    const [rows] = await pool.query(`
      SELECT b.id, b.cim, b.slug, b.kivonat, b.boritokep_url, b.statusz, b.modositva, b.kozzetetel_ideje, f.nev AS szerzo_nev
      FROM blog_bejegyzesek b
      LEFT JOIN felhasznalok f ON b.szerzo_id = f.id
      ORDER BY b.modositva DESC, b.id DESC
    `);
    return rows;
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const blogs = ensureLocalBlogs(store);
    return [...blogs].sort((a, b) => new Date(b.modositva || b.letrehozva) - new Date(a.modositva || a.letrehozva));
  }
}

// Egy bejegyzés minden mezővel (admin szerkesztéshez)
async function getById(id) {
  try {
    const [rows] = await pool.query('SELECT * FROM blog_bejegyzesek WHERE id = ?', [id]);
    return rows[0];
  } catch (err) {
    if (!isDbDown(err)) throw err;
    const store = readLocalStore();
    const blogs = ensureLocalBlogs(store);
    return blogs.find((b) => Number(b.id) === Number(id)) || null;
  }
}

// Új bejegyzés létrehozása, visszaadja az új id-t
async function createPost(data, szerzoId) {
  const slug = await createUniqueSlug(data.cim);
  const nowIso = new Date().toISOString();
  const publishDate =
    data.kozzetetel_ideje || (data.statusz === 'kozzetett' ? nowIso : null);
  // Ha a szerző üresen hagyta a kivonatot, a szövegből készítünk egyet
  const kivonat = data.kivonat || generateExcerpt(data.tartalom);

  try {
    const [result] = await pool.query(
      `INSERT INTO blog_bejegyzesek (cim, slug, kivonat, tartalom, boritokep_url, szerzo_id, statusz, kozzetetel_ideje)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.cim,
        slug,
        kivonat,
        data.tartalom,
        data.boritokep_url || null,
        szerzoId || null,
        data.statusz,
        publishDate ? new Date(publishDate) : null,
      ]
    );
    return result.insertId;
  } catch (err) {
    if (!isDbDown(err)) throw err;
  }

  // Ha a MySQL nem fut, a helyi tárolóba mentünk
  const store = readLocalStore();
  const blogs = ensureLocalBlogs(store);
  const maxId = blogs.reduce((max, b) => Math.max(max, Number(b.id) || 0), 0);
  const localId = maxId + 1;

  store.blogs = [
    {
      id: localId,
      cim: data.cim,
      slug,
      kivonat,
      tartalom: data.tartalom,
      boritokep_url: data.boritokep_url || null,
      szerzo_id: szerzoId || null,
      szerzo_nev: 'Zalán Főfőző (Admin)',
      statusz: data.statusz,
      letrehozva: nowIso,
      modositva: nowIso,
      kozzetetel_ideje: publishDate,
    },
    ...blogs,
  ];
  writeLocalStore(store);
  return localId;
}

// Bejegyzés módosítása
async function updatePost(id, data) {
  const kivonat = data.kivonat || generateExcerpt(data.tartalom);

  try {
    await pool.query(
      `UPDATE blog_bejegyzesek
       SET cim = ?,
           kivonat = ?,
           tartalom = ?,
           boritokep_url = ?,
           kozzetetel_ideje = COALESCE(?, IF(? = 'kozzetett' AND kozzetetel_ideje IS NULL, NOW(), kozzetetel_ideje)),
           statusz = ?
       WHERE id = ?`,
      [
        data.cim,
        kivonat,
        data.tartalom,
        data.boritokep_url,
        data.kozzetetel_ideje ? new Date(data.kozzetetel_ideje) : null,
        data.statusz,
        data.statusz,
        id,
      ]
    );
    return;
  } catch (err) {
    if (!isDbDown(err)) throw err;
  }

  // Ha a MySQL nem fut, a helyi tárolót módosítjuk
  const nowIso = new Date().toISOString();
  const store = readLocalStore();
  const blogs = ensureLocalBlogs(store);
  store.blogs = blogs.map((b) => {
    if (Number(b.id) !== Number(id)) return b;
    const kozzetetel =
      data.kozzetetel_ideje ||
      (data.statusz === 'kozzetett' && !b.kozzetetel_ideje ? nowIso : b.kozzetetel_ideje);
    return {
      ...b,
      cim: data.cim,
      kivonat,
      tartalom: data.tartalom,
      boritokep_url: data.boritokep_url,
      statusz: data.statusz,
      kozzetetel_ideje: kozzetetel,
      modositva: nowIso,
    };
  });
  writeLocalStore(store);
}

// Bejegyzés törlése. Igaz, ha a bejegyzés létezett.
async function deletePost(id) {
  try {
    const [result] = await pool.query('DELETE FROM blog_bejegyzesek WHERE id = ?', [id]);
    return result.affectedRows > 0;
  } catch (err) {
    if (!isDbDown(err)) throw err;
  }

  const store = readLocalStore();
  const blogs = ensureLocalBlogs(store);
  store.blogs = blogs.filter((b) => Number(b.id) !== Number(id));
  writeLocalStore(store);
  return store.blogs.length < blogs.length;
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
  deletePost,
};
