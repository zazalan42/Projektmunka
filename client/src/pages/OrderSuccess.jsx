import React, { useState, useEffect, useContext, useRef } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { useThemeLang } from '../context/ThemeLangContext';
import './OrderSuccess.css';
import { natEgy } from '../utils/errors';

// A Stripe-ra indulás előtt elmentett rendelés (azonosító és végösszeg)
function readLastOrder() {
  try {
    return JSON.parse(sessionStorage.getItem('potion_last_order')) || null;
  } catch (_) {
    return null;
  }
}

// Rendelés sikeres oldal (Hanna), bankkártyás fizetés visszatérés ellenőrzéssel
function OrderSuccess() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { token, loading: authLoading } = useContext(AuthContext);
  const { clearCart } = useContext(CartContext);
  const { t, fmt, lang } = useThemeLang();

  // Ha a Stripe-ról jöttünk vissza, az URL-ben van a rendelés és a munkamenet azonosítója
  const stripeOrderId = searchParams.get('order');
  const sessionId = searchParams.get('session_id');
  const kartyasVisszateres = Boolean(stripeOrderId && sessionId);

  const [ellenorzes, setEllenorzes] = useState(kartyasVisszateres ? 'folyamatban' : 'kesz');
  const [hiba, setHiba] = useState('');
  const ellenorizve = useRef(false);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Kártyás visszatérésnél megkérdezzük a szervert, hogy tényleg kifizették-e.
  // Vendégként is rendelhetett, ezért a token nem kötelező (ha van, elküldjük).
  useEffect(() => {
    if (!kartyasVisszateres || authLoading || ellenorizve.current) return;
    ellenorizve.current = true;

    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    fetch(`${API_BASE_URL}/orders/${encodeURIComponent(stripeOrderId)}/confirm-payment`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ sessionId })
    })
      .then(res => res.json().catch(() => ({})).then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.error || t('success.verifyFailed'));
        clearCart();
        setEllenorzes('kesz');
      })
      .catch(err => {
        setHiba(err.message);
        setEllenorzes('hiba');
      });
  }, [kartyasVisszateres, authLoading, token]);

  if (ellenorzes === 'folyamatban') {
    return (
      <div className="order-success-card" role="status">
        <h2>{t('success.verifying')}</h2>
        <p className="success-desc">{t('success.verifyingDesc')}</p>
      </div>
    );
  }

  if (ellenorzes === 'hiba') {
    return (
      <div className="order-success-card" role="alert">
        <h2>{natEgy(t('success.verifyFailed'), lang)}</h2>
        <p className="success-desc">
          {hiba} {t('success.verifyFailedDesc')}
        </p>
        <div className="success-actions">
          <Link to="/checkout" className="btn-primary">{t('success.backToCheckout')}</Link>
          <Link to="/kapcsolat" className="view-orders-link">{t('nav.contact')} <ArrowRight size={16} /></Link>
        </div>
      </div>
    );
  }

  const lastOrder = kartyasVisszateres ? readLastOrder() : null;
  const rendelesSzam = stripeOrderId || location.state?.orderId;
  const total =
    location.state?.total ||
    (lastOrder && String(lastOrder.orderId) === String(stripeOrderId) ? lastOrder.total : null);
  const kartyas = kartyasVisszateres || location.state?.fizetesiMod === 'bankkartya';

  // Közvetlenül megnyitva (rendelés nélkül) nem mutatunk kitalált rendelésszámot
  if (!rendelesSzam) {
    return (
      <div className="order-success-card">
        <h2>{t('success.noOrder')}</h2>
        <p className="success-desc">{t('success.noOrderDesc')}</p>
        <div className="success-actions">
          <Link to="/termekek" className="btn-primary">{t('checkout.browse')}</Link>
          <Link to="/rendelesek" className="view-orders-link">
            {t('success.myOrders')} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="order-success-card">
      <div className="success-icon-wrapper">
        <CheckCircle2 size={64} className="success-icon" aria-hidden="true" />
      </div>

      <h2>{t('success.title')}</h2>
      <p className="order-number-badge">{t('success.orderNo', { id: rendelesSzam })}</p>

      <p className="success-desc">{t('success.desc')}</p>

      {total && (
        <div className="success-total-box">
          <span>{kartyas ? t('success.paidByCard') : t('success.payOnDelivery')}</span>
          <strong>{fmt(total)}</strong>
        </div>
      )}

      <div className="success-actions">
        <Link to="/" className="btn-primary">
          {t('success.home')}
        </Link>
        <Link to="/rendelesek" className="view-orders-link">
          {t('success.myOrders')} <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccess;
