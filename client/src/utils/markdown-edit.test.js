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
