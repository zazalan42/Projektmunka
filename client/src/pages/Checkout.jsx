import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { useThemeLang } from '../context/ThemeLangContext';
import OrderSummary from '../components/OrderSummary';
import './Checkout.css';
import { natEgy } from '../utils/errors';
import { API_BASE_URL, readJson } from '../utils/api';
import { cartTotal, buildOrderItems, buildShippingAddress, KARTYA_MIN_EZUST } from '../utils/cart';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Pénztár (Checkout) oldal: elküldi a rendelés adatait és tételeit a backend API-nak (POST /api/orders)
function Checkout() {
  const { user, token, logout } = useContext(AuthContext);
  const { cartItems, clearCart } = useContext(CartContext);
  const { t, lang } = useThemeLang();
  const navigate = useNavigate();

  // Vendégként üres mezőkkel indulunk, bejelentkezve a fiók adataival töltjük ki
  const [vasarloNev, setVasarloNev] = useState(user?.nev || '');
  const [vasarloEmail, setVasarloEmail] = useState(user?.email || '');
  const [szallitasiCim, setSzallitasiCim] = useState('');
  const [szamlazasiCim, setSzamlazasiCim] = useState('');
  const [birodalom, setBirodalom] = useState('Központi Hercegség');
  const [holloMegjegyzes, setHolloMegjegyzes] = useState('');
  const [fizetesiMod, setFizetesiMod] = useState('utanvet');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.nev) setVasarloNev((prev) => prev || user.nev);
    if (user?.email) setVasarloEmail((prev) => prev || user.email);
  }, [user]);

  const totalSilver = cartTotal(cartItems);

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (cartItems.length === 0) {
      setError(t('checkout.errEmpty'));
      return;
    }
    if (!vasarloNev.trim()) {
      setError(t('checkout.errName'));
      return;
    }
    if (!EMAIL_REGEX.test(vasarloEmail.trim())) {
      setError(t('checkout.errEmail'));
      return;
    }
    if (!szallitasiCim.trim()) {
      setError(t('checkout.errAddress'));
      return;
    }
    // A túl kicsi kártyás összeget a szerver elutasítja, de előtte már létrehozná (és törölné) a rendelést,
    // a bejelentkezett vásárló szerveres kosarát pedig kiürítené. Ezért ezt itt szűrjük ki.
    if (fizetesiMod === 'bankkartya' && totalSilver < KARTYA_MIN_EZUST) {
      setError(t('checkout.errCardMin'));
      return;
    }

    setLoading(true);
    setError('');

    const formattedAddress = buildShippingAddress(birodalom, szallitasiCim, holloMegjegyzes);

    const orderPayload = {
      vasarloNev: vasarloNev.trim(),
      vasarloEmail: vasarloEmail.trim(),
      szallitasiCim: formattedAddress,
      szamlazasiCim: szamlazasiCim.trim() || formattedAddress,
      items: buildOrderItems(cartItems),
      fizetesiMod
    };

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify(orderPayload)
      });

      const data = await readJson(res);
      // Lejárt bejelentkezés: kijelentkeztetjük, a rendelés vendégként újraküldhető
      if (res.status === 401) logout();
      if (!res.ok) throw new Error(data.error || t('checkout.errSubmit'));

      const vegosszeg = Number(data.vegosszeg) || totalSilver;

      // Bankkártyánál átirányítunk a fizetőoldalra, de csak a Stripe-os (https) címre engedünk tovább.
      // URL nélkül nem tehetünk úgy, mintha a fizetetlen kártyás rendelés kész lenne.
      if (fizetesiMod === 'bankkartya') {
        if (!/^https:\/\//.test(data.checkoutUrl || '')) throw new Error(t('checkout.errSubmit'));
        sessionStorage.setItem('potion_last_order', JSON.stringify({ orderId: data.orderId, total: vegosszeg }));
        // A gomb az oldal elhagyásáig letiltva marad, így az átirányítás alatt nem jön létre második rendelés
        window.location.href = data.checkoutUrl;
        return;
      }

      await clearCart();
      navigate('/rendeles-sikeres', {
        state: { orderId: data.orderId, total: vegosszeg, fizetesiMod }
      });
    } catch (err) {
      setError(err.message || t('checkout.errSubmit'));
      setLoading(false);
    }
  };

  // A Stripe oldaláról a Vissza gombbal visszatérve a böngésző a régi állapotot hozhatja vissza
  // (letiltott gombbal), ezért ilyenkor újra engedjük a beküldést
  useEffect(() => {
    const onPageShow = (e) => {
      if (e.persisted) setLoading(false);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page-container">
        <h2 className="checkout-title">{t('checkout.title')}</h2>
        <div className="status-message">
          <strong>{t('checkout.emptyCart')}</strong>
          <Link to="/termekek" className="view-all-link">{t('checkout.browse')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page-container">
      <h2 className="checkout-title">{t('checkout.title')}</h2>

      {error && <div className="checkout-error-banner" role="alert">{natEgy(error, lang)}</div>}

      <div className="checkout-grid">
        <form id="checkout-form" onSubmit={handleOrderSubmit} className="checkout-form-card" noValidate>
          <h3>{t('checkout.shippingTitle')}</h3>

          <div className="form-group">
            <label htmlFor="checkout-nev">{t('checkout.name')}</label>
            <input
              id="checkout-nev"
              type="text"
              autoComplete="name"
              maxLength={100}
              value={vasarloNev}
              onChange={(e) => setVasarloNev(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="checkout-email">{t('checkout.email')}</label>
            <input
              id="checkout-email"
              type="email"
              autoComplete="email"
              maxLength={150}
              value={vasarloEmail}
              onChange={(e) => setVasarloEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="checkout-birodalom">{t('checkout.realm')}</label>
            <select id="checkout-birodalom" value={birodalom} onChange={(e) => setBirodalom(e.target.value)}>
              <option value="Északi Királyság">Északi Királyság (Fagyos Bércek)</option>
              <option value="Központi Hercegség">Központi Hercegség (Királyvár)</option>
              <option value="Déli Oázis">Déli Oázis (Homokdűnék)</option>
              <option value="Nyugati Erdővidék">Nyugati Erdővidék (Tündék Földje)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="checkout-cim">{t('checkout.address')}</label>
            {/* 390 karakter: a tartománnyal és a megjegyzéssel együtt is belefér a szerver 500 karakteres korlátjába */}
            <textarea
              id="checkout-cim"
              rows={3}
              maxLength={390}
              autoComplete="street-address"
              placeholder={t('checkout.addressPlaceholder')}
              value={szallitasiCim}
              onChange={(e) => setSzallitasiCim(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="checkout-szamlazasi">{t('checkout.billing')}</label>
            <input
              id="checkout-szamlazasi"
              type="text"
              maxLength={400}
              placeholder={t('checkout.billingPlaceholder')}
              value={szamlazasiCim}
              onChange={(e) => setSzamlazasiCim(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="checkout-megjegyzes">{t('checkout.note')}</label>
            <input
              id="checkout-megjegyzes"
              type="text"
              maxLength={80}
              placeholder={t('checkout.notePlaceholder')}
              value={holloMegjegyzes}
              onChange={(e) => setHolloMegjegyzes(e.target.value)}
            />
          </div>

          <fieldset className="payment-method-box">
            <legend>{t('checkout.payment')}</legend>

            <label className="payment-option">
              <input
                type="radio"
                name="fizetesiMod"
                value="utanvet"
                checked={fizetesiMod === 'utanvet'}
                onChange={(e) => setFizetesiMod(e.target.value)}
              />
              <span>
                <strong>{t('checkout.cod')}</strong>
                <span className="payment-hint">{t('checkout.codHint')}</span>
              </span>
            </label>

            <label className="payment-option">
              <input
                type="radio"
                name="fizetesiMod"
                value="bankkartya"
                checked={fizetesiMod === 'bankkartya'}
                onChange={(e) => setFizetesiMod(e.target.value)}
              />
              <span>
                <strong>{t('checkout.card')}</strong>
                <span className="payment-hint">{t('checkout.cardHint')}</span>
              </span>
            </label>
          </fieldset>
        </form>

        <OrderSummary
          items={cartItems}
          totalSilver={totalSilver}
          loading={loading}
          formId="checkout-form"
        />
      </div>
    </div>
  );
}

export default Checkout;
