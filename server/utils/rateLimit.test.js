// Próbálkozás-számláló tesztjei (belépési jelszó találgatás ellen)
const test = require('node:test');
const assert = require('node:assert');
const { createRateLimiter } = require('./rateLimit');

// Kézzel léptethető óra, hogy ne kelljen valódi időt várni
function ora() {
  let most = 1000000;
  return { now: () => most, leptet: (ms) => { most += ms; } };
}

test('a megengedett számú hiba után letilt', () => {
  const o = ora();
  const limiter = createRateLimiter({ max: 3, ablakMs: 60000, now: o.now });
  for (let i = 0; i < 3; i++) {
    assert.strictEqual(limiter.isBlocked('ip|a@b.hu'), false);
    limiter.fail('ip|a@b.hu');
  }
  assert.strictEqual(limiter.isBlocked('ip|a@b.hu'), true);
  assert.strictEqual(limiter.retryAfterSec('ip|a@b.hu'), 60);
});

test('a tiltás csak az adott kulcsra vonatkozik', () => {
  const o = ora();
  const limiter = createRateLimiter({ max: 1, ablakMs: 60000, now: o.now });
  limiter.fail('ip|a@b.hu');
  assert.strictEqual(limiter.isBlocked('ip|a@b.hu'), true);
  assert.strictEqual(limiter.isBlocked('ip|c@d.hu'), false);
});

test('az időablak lejárta után újra lehet próbálkozni', () => {
  const o = ora();
  const limiter = createRateLimiter({ max: 1, ablakMs: 60000, now: o.now });
  limiter.fail('k');
  assert.strictEqual(limiter.isBlocked('k'), true);
  o.leptet(60001);
  assert.strictEqual(limiter.isBlocked('k'), false);
});

test('sikeres belépés után a számláló nullázódik', () => {
  const o = ora();
  const limiter = createRateLimiter({ max: 2, ablakMs: 60000, now: o.now });
  limiter.fail('k');
  limiter.reset('k');
  limiter.fail('k');
  assert.strictEqual(limiter.isBlocked('k'), false);
});
