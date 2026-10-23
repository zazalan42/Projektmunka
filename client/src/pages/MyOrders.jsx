import React, { useState, useEffect, useContext } from 'react';
import { Package, Clock } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { formatFantasyCurrency } from '../utils/currency';
import './MyOrders.css';

// Saját rendelések nézet a profilból (Ricsi)
function MyOrders() {
  const { token, user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    fetch(`${API_BASE_URL}/orders/my-orders`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setOrders(Array.isArray(data) ? data : []))
      .catch(err => console.error('Rendelések lekérési hiba:', err))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="my-orders-container">
      <div className="orders-header">
        <Package size={28} className="gold-icon" />
        <h2>{user?.nev || 'Kalandor'} Rendelései</h2>
      </div>

      {loading && <div className="loading-text">Rendelések betöltése...</div>}

      {!loading && orders.length === 0 && (
        <div className="no-orders-box">
          <p>Még nem adtál le egyetlen rendelést sem a főzdénkben.</p>
          <a href="/termekek" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>
            Varázsitalok böngészése
          </a>
        </div>
      )}

      <div className="orders-list-grid">
        {orders.map(order => (
          <div key={order.id} className="order-history-card">
            <div className="order-card-top">
              <div>
                <h4>Rendelés #{order.id}</h4>
                <span className="order-date">
                  <Clock size={13} /> {new Date(order.letrehozva).toLocaleDateString('hu-HU')}
                </span>
              </div>
              <span className={`status-pill status-${order.statusz.toLowerCase().replace(/\s+/g, '-')}`}>
                {order.statusz}
              </span>
            </div>

            <div className="order-card-address">
              <strong>Cím:</strong> {order.szallitasi_cim}
            </div>

            {order.tetelek && (
              <div className="order-card-items">
                {order.tetelek.map((item, idx) => (
                  <div key={idx} className="order-item-inline">
                    <span>{item.nev} x {item.darabszam}</span>
                    <span>{formatFantasyCurrency(item.egysegar * item.darabszam)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="order-card-footer">
              <span>Végösszeg:</span>
              <strong className="order-total-gold">
                🪙 {formatFantasyCurrency(order.vegosszeg)}
              </strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyOrders;
