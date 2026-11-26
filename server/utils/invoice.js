// Számla email (Zalán) - a pénztárban megadott címre megy ki a rendelés után
const { convertSilverToGoldAndSilver } = require('./currency');

// 1 ezüst = 10 Ft (ugyanaz az átváltás, mint a Stripe fizetésnél)
function osszegSzoveg(ezust) {
  return `${convertSilverToGoldAndSilver(ezust).formatted} (${(ezust * 10).toLocaleString('hu-HU')} Ft)`;
}

// A vásárló által megadott szöveg (név, cím, egyedi főzet neve) HTML-be kerül, ezért escape-eljük
function escapeHtml(szoveg) {
  return String(szoveg ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fizetesSzoveg(order) {
  if (order.fizetesi_mod === 'bankkartya') return 'Bankkártya (kifizetve)';
  return 'Utánvét (fizetendő átvételkor)';
}

// A számla levél összeállítása a rendelésből és a tételeiből (nev, darabszam, egysegar ezüstben)
function buildInvoiceMail(order, tetelek, { from }) {
  const datum = new Date(order.letrehozva || Date.now()).toLocaleDateString('hu-HU');
  const vegosszeg = tetelek.reduce((sum, t) => sum + t.darabszam * t.egysegar, 0);
  const nev = order.vasarlo_nev || 'Kalandor';

  const sorok = tetelek.map(
    (t) => `${t.nev}  ${t.darabszam} db x ${osszegSzoveg(t.egysegar)} = ${osszegSzoveg(t.darabszam * t.egysegar)}`
  );
  const text = [
    `Kedves ${nev}!`,
    '',
    `Köszönjük a rendelésedet! Ez a #${order.id} rendelés számlája.`,
    '',
    `Dátum: ${datum}`,
    `Fizetés: ${fizetesSzoveg(order)}`,
    `Szállítási cím: ${order.szallitasi_cim}`,
    `Számlázási cím: ${order.szamlazasi_cim || order.szallitasi_cim}`,
    '',
    ...sorok,
    '',
    `Végösszeg: ${osszegSzoveg(vegosszeg)}`,
    '',
    'Potion Point - varázsitalok egyenesen a kunyhódig',
  ].join('\n');

  const htmlSorok = tetelek
    .map(
      (t) => `<tr>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e1f5">${escapeHtml(t.nev)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e1f5;text-align:right">${t.darabszam} db</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e1f5;text-align:right">${escapeHtml(osszegSzoveg(t.egysegar))}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e5e1f5;text-align:right">${escapeHtml(osszegSzoveg(t.darabszam * t.egysegar))}</td>
      </tr>`
    )
    .join('');
  const html = `<div style="font-family:Arial,sans-serif;color:#1e1b4b;max-width:640px">
    <h2 style="color:#5636e0">Potion Point számla - #${order.id}</h2>
    <p>Kedves ${escapeHtml(nev)}!</p>
    <p>Köszönjük a rendelésedet! Alább találod a számládat.</p>
    <p>
      <b>Dátum:</b> ${escapeHtml(datum)}<br>
      <b>Fizetés:</b> ${escapeHtml(fizetesSzoveg(order))}<br>
      <b>Szállítási cím:</b> ${escapeHtml(order.szallitasi_cim)}<br>
      <b>Számlázási cím:</b> ${escapeHtml(order.szamlazasi_cim || order.szallitasi_cim)}
    </p>
    <table style="border-collapse:collapse;width:100%">
      <tr style="background:#f3f0ff">
        <th style="padding:6px 8px;text-align:left">Termék</th>
        <th style="padding:6px 8px;text-align:right">Mennyiség</th>
        <th style="padding:6px 8px;text-align:right">Egységár</th>
        <th style="padding:6px 8px;text-align:right">Összesen</th>
      </tr>
      ${htmlSorok}
    </table>
    <p style="font-size:1.1em"><b>Végösszeg: ${escapeHtml(osszegSzoveg(vegosszeg))}</b></p>
    <p style="color:#64748b">Potion Point - varázsitalok egyenesen a kunyhódig</p>
  </div>`;

  return {
    from: { name: 'Potion Point', address: from },
    to: { name: nev, address: order.vasarlo_email },
    subject: `Potion Point számla - #${order.id} rendelés`,
    text,
    html,
  };
}

// A számla elküldése. Soha nem dob hibát: ha nincs vagy nem valódi az email, vagy a küldés nem sikerül,
// csak naplózunk, a rendelés ettől még rendben van. Igaz a visszatérés, ha a levél elment.
async function sendOrderInvoice(orderId, deps = {}) {
  const {
    getOrderById = require('../db/orders').getOrderById,
    getOrderItemsWithPrices = require('../db/orders').getOrderItemsWithPrices,
    canReceiveMail = require('./mailer').canReceiveMail,
    getTransporter = require('./mailer').getTransporter,
    getSender = require('./mailer').getSender,
  } = deps;

  try {
    const order = await getOrderById(orderId);
    if (!order || !order.vasarlo_email) return false;
    if (!(await canReceiveMail(order.vasarlo_email))) {
      console.log(`[Számla]: #${orderId} kihagyva, az email cím nem fogad levelet`);
      return false;
    }
    const tetelek = await getOrderItemsWithPrices(orderId);
    await getTransporter().sendMail(buildInvoiceMail(order, tetelek, { from: getSender() }));
    console.log(`[Számla]: #${orderId} elküldve`);
    return true;
  } catch (err) {
    console.error(`[Hiba - Számla #${orderId}]:`, err.message);
    return false;
  }
}

module.exports = { buildInvoiceMail, sendOrderInvoice, escapeHtml };
