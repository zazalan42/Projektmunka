// Blog mintabejegyzések betöltése (egyszer futtatandó: node db/seed-blog.js)
const pool = require('../db');
const blog = require('./blog');
const mintaBejegyzesek = require('./blog-seed-posts');

async function seedBlog() {
  try {
    // Megnézzük, van-e már bejegyzés a táblában
    const [szamlalo] = await pool.query('SELECT COUNT(*) AS db FROM blog_bejegyzesek');
    if (szamlalo[0].db > 0) {
      console.log('[Blog seed] Már vannak bejegyzések, kihagyom a mintabejegyzéseket.');
      return;
    }

    // Az első admin lesz a szerző, ha nincs admin, akkor NULL
    const [adminok] = await pool.query("SELECT id FROM felhasznalok WHERE szerepkor = 'admin' ORDER BY id LIMIT 1");
    const szerzoId = adminok.length > 0 ? adminok[0].id : null;

    // A bejegyzések beszúrása közzétett státusszal
    for (const bejegyzes of mintaBejegyzesek) {
      await blog.createPost({
        cim: bejegyzes.cim,
        kivonat: bejegyzes.kivonat,
        tartalom: bejegyzes.tartalom,
        boritokep_url: null,
        statusz: 'kozzetett'
      }, szerzoId);
      console.log('[Blog seed] Beszúrva: ' + bejegyzes.cim);
    }

    console.log('[Blog seed] Kész, ' + mintaBejegyzesek.length + ' bejegyzés létrejött.');
  } catch (error) {
    console.log('[Blog seed Hiba]:', error);
  } finally {
    // A kapcsolatok lezárása, hogy a szkript kilépjen
    await pool.end();
  }
}

seedBlog();
