import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import './MyOrders.css';

// A rendelés státuszok angol megfelelői
const STATUS_EN = {
  'Feldolgozás alatt': 'Processing',
  'Fizetésre vár': 'Awaiting payment',
  'Kiszállítva': 'Shipped',
  'Teljesítve': 'Completed',
  'Törölve': 'Cancelled',
};

// Saját rendelések nézet a profilból (Ricsi)
function MyOrders() {
  const { token, user, loading: authLoading, logout } = useContext(AuthContext);
  const { t, fmt, lang } = useThemeLang();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (!token) {
      setOrders([]);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(false);
    fetch(`${API_BASE_URL}/orders/my-orders`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401) {
          logout();
          return [];
        }
        if (!res.ok) throw new Error('hibas-valasz');
        return res.json();
      })
      .then(data => {
        if (active) setOrders(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [token]);

  const statusLabel = (statusz) => (lang === 'en' ? STATUS_EN[statusz] || statusz : statusz);

  return (
    <div className="my-orders-container">
      <div className="orders-header">
        <Package size={28} className="gold-icon" aria-hidden="true" />
        <h2>{user?.nev ? `${t('orders.title')} – ${user.nev}` : t('orders.title')}</h2>
      </div>

      {!token && !authLoading && (
        <div className="no-orders-box">
          <p>{t('orders.loginNeeded')}</p>
          <Link to="/bejelentkezes" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>
            {t('auth.tabLogin')}
          </Link>
        </div>
      )}

      {token && (loading || authLoading) && <div className="loading-text">{t('orders.loading')}</div>}

      {token && !loading && error && (
        <div className="no-orders-box" role="alert">
          <p>{t('orders.loadError')}</p>
        </div>
      )}

      {token && !loading && !error && orders.length === 0 && (
        <div className="no-orders-box">
          <p>{t('orders.empty')}</p>
          <Link to="/termekek" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>
            {t('orders.browse')}
          </Link>
        </div>
      )}

      <div className="orders-list-grid">
        {orders.map(order => (
          <div key={order.id} className="order-history-card">
            <div className="order-card-top">
              <div>
                <h4>{t('orders.order', { id: order.id })}</h4>
                <span className="order-date">
                  <Clock size={13} aria-hidden="true" />{' '}
                  {order.letrehozva ? new Date(order.letrehozva).toLocaleDateString(lang === 'en' ? 'en-US' : 'hu-HU') : ''}
                </span>
              </div>
              <span className={`status-pill status-${String(order.statusz || '').toLowerCase().replace(/\s+/g, '-')}`}>
                {statusLabel(order.statusz)}
              </span>
            </div>

            <div className="order-card-address">
              <strong>{t('orders.address')}</strong> {order.szallitasi_cim}
            </div>

            {Array.isArray(order.tetelek) && order.tetelek.length > 0 && (
              <div className="order-card-items">
                {order.tetelek.map((item, idx) => (
                  <div key={item.id || idx} className="order-item-inline">
                    <span>{item.nev} x {item.darabszam}</span>
                    <span>{fmt(item.egysegar * item.darabszam)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="order-card-footer">
              <span>{t('orders.total')}</span>
              <strong className="order-total-gold">
                {fmt(order.vegosszeg)}
              </strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyOrders;
