// Stripe webhook végpont (Zalán) - a Stripe közvetlenül szól a szervernek, ha egy fizetés sikerült vagy lejárt.
// Így akkor is kifizetett lesz a rendelés, ha a vásárló a fizetés után bezárja a böngészőt.
const express = require('express');
const Stripe = require('stripe');
const router = express.Router();
const { getOrderById, markOrderPaid, updateOrderStatus } = require('../db/orders');
const { webhookOrderAction } = require('../utils/payment');
const { parseId } = require('../utils/validate');
const { sendOrderInvoice } = require('../utils/invoice');

// POST /api/stripe/webhook - Az aláírás ellenőrzéséhez a nyers (nem JSON-ként feldolgozott) törzs kell
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.warn('[Stripe webhook]: hiányzik a STRIPE_WEBHOOK_SECRET beállítás');
    return res.status(503).json({ error: 'A webhook nincs beállítva.' });
  }

  let event;
  try {
    // Az aláírás ellenőrzéséhez csak a webhook titok kell, API kulcs nem (hiányzó kulcs ne tűnjön hamis aláírásnak)
    event = Stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], secret);
  } catch (err) {
    // Hamis vagy sérült kérés: nem a Stripe-tól jött
    console.warn('[Stripe webhook - érvénytelen aláírás]:', err.message);
    return res.status(400).json({ error: 'Érvénytelen aláírás.' });
  }

  try {
    const orderId = parseId(event.data?.object?.metadata?.order_id);
    const order = orderId ? await getOrderById(orderId) : null;
    const teendo = webhookOrderAction(event, order);

    if (teendo === 'kifizetve') {
      if (await markOrderPaid(orderId)) {
        console.log(`[Stripe webhook]: #${orderId} rendelés kifizetve`);
        sendOrderInvoice(orderId);
      }
    } else if (teendo === 'torles') {
      await updateOrderStatus(orderId, 'Törölve');
      console.log(`[Stripe webhook]: #${orderId} rendelés törölve (lejárt a fizetés)`);
    }
    // A többi eseményt is nyugtázzuk, különben a Stripe újraküldené
    res.json({ received: true });
  } catch (err) {
    // 500-ra a Stripe később újrapróbálja az eseményt
    console.error('[Hiba - Stripe webhook]:', err.message);
    res.status(500).json({ error: 'Webhook feldolgozási hiba.' });
  }
});

module.exports = router;
