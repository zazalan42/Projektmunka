// Fizetési segédfüggvények (Stripe teszt mód)
// Átváltás: 1 ezüst = 10 Ft. A Stripe a forintot a legkisebb egységben várja (x100).
function ezustToHufMinor(ezust) {
  return ezust * 10 * 100;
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

module.exports = { ezustToHufMinor, buildStripeLineItems, isSessionPaidForOrder, isTestKey };
