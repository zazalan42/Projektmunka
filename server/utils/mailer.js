// Közös levélküldő (Zalán) - a kapcsolati űrlap és a számla is ezen keresztül küld
const dns = require('dns').promises;
const nodemailer = require('nodemailer');
const { isValidEmail } = require('./validate');

// A levelező kapcsolat csak az első küldéskor jön létre, és újrahasznosítjuk
let transporter = null;
function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error('Hiányzó SMTP beállítás (SMTP_HOST, SMTP_USER, SMTP_PASS)');
  }
  if (!transporter) {
    const port = Number(SMTP_PORT) || 465;
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      // 465-ös porton rögtön titkosított a kapcsolat, 587-en STARTTLS-sel lesz az
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return transporter;
}

// A feladó címe: MAIL_FROM (pl. Brevónál, ahol a belépési név nem email cím), különben az SMTP_USER
function getSender() {
  return process.env.MAIL_FROM || process.env.SMTP_USER;
}

// Igaz, ha az email formailag helyes, és a domainje fogadhat levelet (van MX vagy A rekordja).
// Ennél pontosabban nem tudható, létezik-e a postafiók; a visszapattanó levelet figyelmen kívül hagyjuk.
async function canReceiveMail(email, { resolver = dns, timeoutMs = 3000 } = {}) {
  if (!isValidEmail(email)) return false;
  const domain = email.split('@').pop().toLowerCase();

  const lekerdezes = (async () => {
    const mx = await resolver.resolveMx(domain).catch(() => []);
    if (mx.length > 0) return true;
    // MX nélkül a domain saját címére is küldhető levél
    const a = await resolver.resolve4(domain).catch(() => []);
    return a.length > 0;
  })();
  let idozito;
  const lejar = new Promise((resolve) => {
    idozito = setTimeout(() => resolve(false), timeoutMs);
  });
  try {
    return await Promise.race([lekerdezes, lejar]);
  } finally {
    clearTimeout(idozito);
  }
}

module.exports = { getTransporter, getSender, canReceiveMail };
