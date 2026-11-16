// Egyszerű, memóriában tárolt próbálkozás-számláló (pl. jelszó találgatás ellen a belépésnél)
// Egy kulcshoz (pl. IP cím + email) legfeljebb `max` sikertelen próbálkozás tartozhat `ablakMs` időn belül.
function createRateLimiter({ max = 10, ablakMs = 15 * 60 * 1000, now = Date.now } = {}) {
  const proba = new Map();

  // Lejárt bejegyzések törlése, hogy a Map ne nőjön a végtelenségig
  function takarit() {
    const most = now();
    for (const [kulcs, adat] of proba) {
      if (adat.lejar <= most) proba.delete(kulcs);
    }
  }

  // Igaz, ha ez a kulcs már túllépte a próbálkozások számát
  function isBlocked(kulcs) {
    const adat = proba.get(kulcs);
    if (!adat) return false;
    if (adat.lejar <= now()) {
      proba.delete(kulcs);
      return false;
    }
    return adat.db >= max;
  }

  // Hány másodperc múlva próbálkozhat újra
  function retryAfterSec(kulcs) {
    const adat = proba.get(kulcs);
    if (!adat) return 0;
    return Math.max(0, Math.ceil((adat.lejar - now()) / 1000));
  }

  // Egy sikertelen próbálkozás feljegyzése
  function fail(kulcs) {
    if (proba.size > 10000) takarit();
    const most = now();
    const adat = proba.get(kulcs);
    if (!adat || adat.lejar <= most) {
      proba.set(kulcs, { db: 1, lejar: most + ablakMs });
    } else {
      adat.db++;
    }
  }

  // Sikeres belépés után a számláló nullázódik
  function reset(kulcs) {
    proba.delete(kulcs);
  }

  return { isBlocked, retryAfterSec, fail, reset };
}

module.exports = { createRateLimiter };
