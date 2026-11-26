// Felhasználói adatbázis modul tesztjei a helyi JSON tartalékon (leállított MySQL mellett)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

// Ideiglenes tároló, hogy a valódi local-store.json érintetlen maradjon
const TAROLO = path.join(os.tmpdir(), `potion-users-teszt-${process.pid}.json`);
process.env.LOCAL_STORE_PATH = TAROLO;
const pool = require('../db');
// Minden lekérdezés "leállt MySQL" hibát kap, így a helyi tartalék ág fut
pool.query = async () => { throw Object.assign(new Error('teszt: nincs MySQL'), { code: 'ECONNREFUSED' }); };
const { findUserByEmail, findUserById, createUser } = require('./users');

test.after(() => {
  fs.rmSync(TAROLO, { force: true });
  // Lezárjuk a pool-t, különben egy futó MySQL mellett nyitva maradna a tesztfolyamat
  return pool.end().catch(() => {});
});

test('üres tárolóban az alapértelmezett fiókok vannak, a jelszó hash nem szivárog ki id alapján', async () => {
  const admin = await findUserByEmail('  ADMIN@potionbrewery.hu ');
  assert.strictEqual(admin.szerepkor, 'admin');
  const bela = await findUserById(2);
  assert.strictEqual(bela.email, 'bela@kalandozok.hu');
  assert.strictEqual('jelszo_hash' in bela, false);
  assert.strictEqual(await findUserById(999), null);
});

test('új felhasználó a következő azonosítót kapja', async () => {
  const id = await createUser('Teszt Elek', 'elek@pelda.hu', 'hash', null);
  assert.strictEqual(id, 3);
  const user = await findUserByEmail('Elek@Pelda.hu');
  assert.strictEqual(user.nev, 'Teszt Elek');
  assert.strictEqual(user.szerepkor, 'felhasznalo');
});

test('egyidejű regisztráció ugyanazzal az emaillel: csak egy fiók jön létre (mint a MySQL UNIQUE)', async () => {
  const eredmenyek = await Promise.allSettled([
    createUser('A', 'verseny@pelda.hu', 'hash'),
    createUser('B', 'VERSENY@pelda.hu', 'hash'),
    createUser('C', 'verseny@pelda.hu', 'hash'),
  ]);
  assert.strictEqual(eredmenyek.filter((e) => e.status === 'fulfilled').length, 1);
  for (const e of eredmenyek.filter((x) => x.status === 'rejected')) {
    assert.strictEqual(e.reason.code, 'ER_DUP_ENTRY');
  }
  const store = JSON.parse(fs.readFileSync(TAROLO, 'utf-8'));
  assert.strictEqual(store.users.filter((u) => u.email.toLowerCase() === 'verseny@pelda.hu').length, 1);
});
