// Bemeneti adatok ellenőrzése a végpontokhoz

// Egész szám a megadott határok között, különben null.
// Elfogad számot és számjegyekből álló szöveget is ("3"), de a "3abc", "1.5", "1e3" típusúakat nem.
function parseIntInRange(ertek, min, max) {
  let szam;
  if (typeof ertek === 'number') {
    szam = ertek;
  } else if (typeof ertek === 'string' && /^-?\d+$/.test(ertek.trim())) {
    szam = Number(ertek.trim());
  } else {
    return null;
  }
  if (!Number.isSafeInteger(szam) || szam < min || szam > max) return null;
  return szam;
}

// A legnagyobb azonosító (MySQL INT oszlop)
const MAX_ID = 2147483647;

// Pozitív azonosító (pl. termék vagy rendelés id), különben null
function parseId(ertek) {
  return parseIntInRange(ertek, 1, MAX_ID);
}

// Levágott szöveg a megadott hosszig, különben null (nem szöveg, üres vagy túl hosszú)
function cleanString(ertek, maxHossz, { kotelezo = true } = {}) {
  if (ertek === undefined || ertek === null) return kotelezo ? null : '';
  if (typeof ertek !== 'string') return null;
  const tiszta = ertek.trim();
  if (kotelezo && tiszta === '') return null;
  if (tiszta.length > maxHossz) return null;
  return tiszta;
}

// Egyszerű email formátum ellenőrzés
function isValidEmail(email) {
  return typeof email === 'string' && email.length <= 150 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

module.exports = { MAX_ID, parseIntInRange, parseId, cleanString, isValidEmail };
