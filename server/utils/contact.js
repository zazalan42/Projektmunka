// Kapcsolati űrlap segédfüggvények (ellenőrzés és a kimenő levél összeállítása)
const { cleanString, isValidEmail } = require('./validate');

const MAX_NEV = 100;
const MAX_UZENET = 5000;

// Az űrlap adatainak ellenőrzése. Siker esetén { adat }, hiba esetén { hiba } a visszatérés.
function validateContactMessage(body) {
  const b = body && typeof body === 'object' ? body : {};
  const nev = cleanString(b.nev, MAX_NEV);
  const email = cleanString(b.email, 150);
  const uzenet = cleanString(b.uzenet, MAX_UZENET);

  if (!nev) return { hiba: `A név megadása kötelező (legfeljebb ${MAX_NEV} karakter)!` };
  if (!email || !isValidEmail(email)) return { hiba: 'Érvénytelen email cím!' };
  if (!uzenet || uzenet.length < 10) {
    return { hiba: `Az üzenet legalább 10, legfeljebb ${MAX_UZENET} karakter lehet!` };
  }
  // Sortörés a névben a levél fejlécébe kerülne, ezt nem engedjük
  return { adat: { nev: nev.replace(/[\r\n]+/g, ' '), email, uzenet } };
}

// A Nodemailer számára összeállított levél. A válasz (Reply-To) közvetlenül a vásárlónak megy.
function buildContactMail({ nev, email, uzenet }, { from, to }) {
  return {
    from: { name: 'Potion Point űrlap', address: from },
    to,
    replyTo: { name: nev, address: email },
    subject: `Kapcsolat: ${nev}`,
    text: `Új üzenet érkezett a kapcsolati űrlapról.\n\nNév: ${nev}\nEmail: ${email}\n\n${uzenet}\n`,
  };
}

module.exports = { validateContactMessage, buildContactMail, MAX_UZENET };
