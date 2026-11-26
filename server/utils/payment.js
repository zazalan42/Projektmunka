// Fizetési segédfüggvények (Stripe teszt mód)
const Stripe = require('stripe');

// Átváltás: 1 ezüst = 10 Ft. A Stripe a forintot a legkisebb egységben várja (x100).
function ezustToHufMinor(ezust) {
  return ezust * 10 * 100;
}

// A Stripe forintban legalább 175 Ft-ot terhel egy fizetéssel, ez 18 ezüst
const STRIPE_MIN_HUF = 175;
function meetsStripeMinimum(vegosszegEzust) {
  return ezustToHufMinor(vegosszegEzust) >= STRIPE_MIN_HUF * 100;
}

// A rendelés tételeiből Stripe Checkout "line_items" lista
function buildStripeLineItems(items) {
  return items.map(item => ({
    quantity: item.darabszam,
    price_data: {
      currency: 'huf',
      product_data: { name: item.nev },
      unit_amount: ezustToHufMinor(item.egysegar)
    }
  }));
}

// Igaz, ha a Stripe munkamenet ki van fizetve és ehhez a rendeléshez tartozik
function isSessionPaidForOrder(session, orderId) {
  if (!session || session.payment_status !== 'paid') return false;
  if (!session.metadata) return false;
  return session.metadata.order_id === String(orderId);
}

// Védelem: csak Stripe TESZT kulccsal engedjük a fizetést, éles kulccsal valódi pénz mozogna
function isTestKey(key) {
  return typeof key === 'string' && (key.startsWith('sk_test_') || key.startsWith('rk_test_'));
}

// Stripe kliens, csak teszt kulccsal
function getStripe() {
  if (!process.env.STRIPE_API_KEY) {
    throw new Error('Hiányzik a STRIPE_API_KEY beállítás');
  }
  if (!isTestKey(process.env.STRIPE_API_KEY)) {
    throw new Error('A STRIPE_API_KEY nem teszt kulcs (sk_test_ vagy rk_test_), a használata le van tiltva');
  }
  return new Stripe(process.env.STRIPE_API_KEY);
}

// Mit kell tenni a rendeléssel egy Stripe webhook esemény hatására: 'kifizetve', 'torles' vagy null.
// Csak a rendeléshez mentett munkamenet eseménye számít, és csak fizetésre váró rendelést módosítunk.
function webhookOrderAction(event, order) {
  const session = event && event.data && event.data.object;
  if (!session || !order || order.stripe_session_id !== session.id) return null;
  if (order.fizetes_statusz !== 'fizetesre_var') return null;

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    return isSessionPaidForOrder(session, order.id) ? 'kifizetve' : null;
  }
  // A fizetőoldal lejárt (alapból 24 óra): a rendelést töröljük, így a készlet visszakerül
  if (event.type === 'checkout.session.expired' && order.statusz !== 'Törölve') {
    return 'torles';
  }
  return null;
}

module.exports = { ezustToHufMinor, meetsStripeMinimum, buildStripeLineItems, isSessionPaidForOrder, isTestKey, getStripe, webhookOrderAction };
