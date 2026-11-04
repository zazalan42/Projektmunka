import React, { useState, useEffect, useContext } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { formatFantasyCurrency } from '../utils/currency';
import './OrderSuccess.css';
import { natEgy } from '../utils/errors';

// Rendelés sikeres oldal (Hanna), bankkártyás fizetés visszatérés ellenőrzéssel
function OrderSuccess() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { token } = useContext(AuthContext);
  const { clearCart } = useContext(CartContext);

  // Ha a Stripe-ról jöttünk vissza, az URL-ben van a rendelés és a munkamenet azonosítója
  const stripeOrderId = searchParams.get('order');
  const sessionId = searchParams.get('session_id');
  const kartyasVisszateres = Boolean(stripeOrderId && sessionId);

  const [ellenorzes, setEllenorzes] = useState(kartyasVisszateres ? 'folyamatban' : 'kesz');
  const [hiba, setHiba] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Kártyás visszatérésnél megkérdezzük a szervert, hogy tényleg kifizették-e
  useEffect(() => {
    if (!kartyasVisszateres || !token) return;

    fetch(`${API_BASE_URL}/orders/${stripeOrderId}/confirm-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ sessionId })
    })
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.error || 'Hiba a fizetés ellenőrzésekor');
        clearCart();
        setEllenorzes('kesz');
      })
      .catch(err => {
        setHiba(err.message);
        setEllenorzes('hiba');
      });
  }, [kartyasVisszateres, token]);

  if (kartyasVisszateres && !token) {
    return (
      <div className="order-success-card">
        <h2>Jelentkezz be a fizetés ellenőrzéséhez</h2>
        <p className="success-desc">A fizetés ellenőrzéséhez be kell jelentkezned, utána frissítsd az oldalt.</p>
      </div>
    );
  }

  if (ellenorzes === 'folyamatban') {
    return (
      <div className="order-success-card">
        <h2>Fizetés ellenőrzése...</h2>
        <p className="success-desc">Egy pillanat, megkérdezzük a bankot.</p>
      </div>
    );
  }

  if (ellenorzes === 'hiba') {
    return (
      <div className="order-success-card">
        <h2>{natEgy('A fizetést nem sikerült megerősíteni')}</h2>
        <p className="success-desc">
          {hiba} Ha levontak pénzt, jelezd nekünk a Kapcsolat oldalon.
        </p>
        <div className="success-actions">
          <Link to="/checkout" className="btn-primary">Vissza a pénztárhoz</Link>
          <Link to="/kapcsolat" className="view-orders-link">Kapcsolat <ArrowRight size={16} /></Link>
        </div>
      </div>
    );
  }

  const rendelesSzam = stripeOrderId || location.state?.orderId || ('PB-' + Math.floor(Math.random() * 9000 + 1000));
  const total = location.state?.total || Number(sessionStorage.getItem('potion_last_total')) || null;

  return (
    <div className="order-success-card">
      <div className="success-icon-wrapper">
        <CheckCircle2 size={64} className="success-icon" />
      </div>

      <h2>Holló-küldemény Rögzítve!</h2>
      <p className="order-number-badge">Rendelésszám: #{rendelesSzam}</p>

      <p className="success-desc">
        Köszönjük a rendelésed! Az üstjeink már rotyognak, és mesteralkimistáink megkezdték a főzetek palackozását.
        A holló hamarosan útnak indul a megadott címre.
      </p>

      {total && (
        <div className="success-total-box">
          <span>{kartyasVisszateres ? 'Kifizetve bankkártyával:' : 'Fizetendő átvételkor:'}</span>
          <strong>{formatFantasyCurrency(total)}</strong>
        </div>
      )}

      <div className="success-actions">
        <Link to="/" className="btn-primary">
          Vissza a Főoldalra
        </Link>
        <Link to="/rendelesek" className="view-orders-link">
          Rendeléseim Áttekintése <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccess;
