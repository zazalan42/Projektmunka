import test from 'node:test';
import assert from 'node:assert';
import { wrapSelection, insertAtCursor, prefixLines } from './markdown-edit.js';

test('wrapSelection: a kijelölést a jelek közé teszi', () => {
  const eredmeny = wrapSelection('szia vilag', 5, 10, '**', '**');
  assert.strictEqual(eredmeny.text, 'szia **vilag**');
  // a kijelölés a "vilag" szóra esik
  assert.strictEqual(eredmeny.text.slice(eredmeny.selectionStart, eredmeny.selectionEnd), 'vilag');
});

test('wrapSelection: üres kijelölésnél a placeholdert szúrja be', () => {
  const eredmeny = wrapSelection('ab', 1, 1, '**', '**', 'szöveg');
  assert.strictEqual(eredmeny.text, 'a**szöveg**b');
  assert.strictEqual(eredmeny.text.slice(eredmeny.selectionStart, eredmeny.selectionEnd), 'szöveg');
});

test('wrapSelection: üres kijelölés placeholder nélkül csak a jeleket szúrja be', () => {
  const eredmeny = wrapSelection('ab', 1, 1, '*', '*');
  assert.strictEqual(eredmeny.text, 'a**b');
  assert.strictEqual(eredmeny.selectionStart, 2);
  assert.strictEqual(eredmeny.selectionEnd, 2);
});

test('insertAtCursor: a kurzornál szúr be, a kurzor a beszúrt szöveg után áll', () => {
  const eredmeny = insertAtCursor('ab', 1, 'X');
  assert.strictEqual(eredmeny.text, 'aXb');
  assert.strictEqual(eredmeny.selectionStart, 2);
  assert.strictEqual(eredmeny.selectionEnd, 2);
});

test('prefixLines: minden kijelölt sor elé teszi az előtagot', () => {
  const eredmeny = prefixLines('a\nb', 0, 3, '- ');
  assert.strictEqual(eredmeny.text, '- a\n- b');
});

test('prefixLines: kijelölés nélkül (kurzor) az aktuális sor kapja az előtagot', () => {
  const eredmeny = prefixLines('a\nbc\nd', 3, 3, '## ');
  assert.strictEqual(eredmeny.text, 'a\n## bc\nd');
  assert.strictEqual(eredmeny.selectionStart, 6);
});

test('prefixLines: a nem kijelölt sorokat nem bántja', () => {
  const eredmeny = prefixLines('a\nb\nc', 2, 3, '> ');
  assert.strictEqual(eredmeny.text, 'a\n> b\nc');
});

test('prefixLines: a szöveg elején álló üres sor is megkapja az előtagot', () => {
  const eredmeny = prefixLines('\nb', 0, 0, '- ');
  assert.strictEqual(eredmeny.text, '- \nb');
});

// ---- Szélső esetek ----

test('wrapSelection: a szöveg legelején és legvégén is működik', () => {
  const eleje = wrapSelection('abc', 0, 0, '**', '**', 'x');
  assert.strictEqual(eleje.text, '**x**abc');
  assert.deepStrictEqual([eleje.selectionStart, eleje.selectionEnd], [2, 3]);

  const vege = wrapSelection('abc', 3, 3, '`', '`', 'kód');
  assert.strictEqual(vege.text, 'abc`kód`');
  assert.strictEqual(vege.text.slice(vege.selectionStart, vege.selectionEnd), 'kód');
});

test('wrapSelection: üres szövegben a placeholdert jelöli ki', () => {
  const eredmeny = wrapSelection('', 0, 0, '[', '](https://)', 'hivatkozás szövege');
  assert.strictEqual(eredmeny.text, '[hivatkozás szövege](https://)');
  assert.strictEqual(eredmeny.text.slice(eredmeny.selectionStart, eredmeny.selectionEnd), 'hivatkozás szövege');
});

test('wrapSelection: kijelölt szövegnél a placeholdert nem használja, a teljes szöveget is be tudja keretezni', () => {
  const eredmeny = wrapSelection('abc', 0, 3, '*', '*', 'dőlt');
  assert.strictEqual(eredmeny.text, '*abc*');
  assert.deepStrictEqual([eredmeny.selectionStart, eredmeny.selectionEnd], [1, 4]);
});

test('wrapSelection: több soros kijelölést egyben keretez', () => {
  const eredmeny = wrapSelection('a\nb\nc', 0, 3, '**', '**');
  assert.strictEqual(eredmeny.text, '**a\nb**\nc');
  assert.strictEqual(eredmeny.text.slice(eredmeny.selectionStart, eredmeny.selectionEnd), 'a\nb');
});

test('wrapSelection: ékezetes és emoji (UTF-16 párok) szövegnél a textarea indexeivel egyezik', () => {
  const szoveg = 'Árvíztűrő 🧪 főzet';
  const start = szoveg.indexOf('🧪');
  const end = start + '🧪'.length; // 2 kódegység, ahogy a textarea selectionEnd is számolja
  const eredmeny = wrapSelection(szoveg, start, end, '**', '**');
  assert.strictEqual(eredmeny.text, 'Árvíztűrő **🧪** főzet');
  assert.strictEqual(eredmeny.text.slice(eredmeny.selectionStart, eredmeny.selectionEnd), '🧪');
});

test('insertAtCursor: a szöveg elején, végén és üres szövegben', () => {
  assert.strictEqual(insertAtCursor('ab', 0, 'X').text, 'Xab');
  const vege = insertAtCursor('ab', 2, '![kép](/uploads/a.png)');
  assert.strictEqual(vege.text, 'ab![kép](/uploads/a.png)');
  assert.strictEqual(vege.selectionStart, vege.text.length);
  assert.deepStrictEqual(insertAtCursor('', 0, 'X'), { text: 'X', selectionStart: 1, selectionEnd: 1 });
});

test('prefixLines: üres szövegben a kurzor sora kapja az előtagot', () => {
  assert.deepStrictEqual(prefixLines('', 0, 0, '- '), { text: '- ', selectionStart: 2, selectionEnd: 2 });
});

test('prefixLines: kurzor a sor végén (az újsor előtt) az adott sort jelöli', () => {
  const eredmeny = prefixLines('a\nb', 1, 1, '> ');
  assert.strictEqual(eredmeny.text, '> a\nb');
  assert.deepStrictEqual([eredmeny.selectionStart, eredmeny.selectionEnd], [3, 3]);
});

test('prefixLines: kurzor a szöveg legvégén az utolsó sort jelöli', () => {
  const eredmeny = prefixLines('a\nbc', 4, 4, '## ');
  assert.strictEqual(eredmeny.text, 'a\n## bc');
  assert.strictEqual(eredmeny.selectionStart, 7);
});

test('prefixLines: a következő sor elején végződő kijelölés azt a sort már nem érinti', () => {
  const eredmeny = prefixLines('a\nb', 0, 2, '- ');
  assert.strictEqual(eredmeny.text, '- a\nb');
  // a kijelölés vége továbbra is a "b" sor eleje
  assert.strictEqual(eredmeny.selectionEnd, 4);
  assert.strictEqual(eredmeny.text[eredmeny.selectionEnd], 'b');
});

test('prefixLines: a teljes, újsorra végződő szöveg kijelölése', () => {
  const eredmeny = prefixLines('a\nb\n', 0, 4, '- ');
  assert.strictEqual(eredmeny.text, '- a\n- b\n');
  assert.deepStrictEqual([eredmeny.selectionStart, eredmeny.selectionEnd], [2, 8]);
});

test('prefixLines: sor közepén kezdődő több soros kijelölés: minden érintett sor teljes egészében', () => {
  const eredmeny = prefixLines('alma\nkörte\nszilva', 2, 8, '> ');
  assert.strictEqual(eredmeny.text, '> alma\n> körte\nszilva');
  assert.strictEqual(eredmeny.text.slice(eredmeny.selectionStart, eredmeny.selectionEnd), 'ma\n> kör');
});

test('prefixLines: üres sorokat is tartalmazó kijelölés', () => {
  const eredmeny = prefixLines('a\n\nb', 0, 4, '> ');
  assert.strictEqual(eredmeny.text, '> a\n> \n> b');
  assert.strictEqual(eredmeny.selectionEnd, eredmeny.text.length);
});
