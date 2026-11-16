import React, { useState, useEffect, useContext } from 'react';
import { Package, Truck, CheckCircle2, Clock, RefreshCw, XCircle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import { formatFantasyCurrency } from '../utils/currency';
import './AdminOrders.css';

const STATUS_META = {
  'Feldolgozás alatt': {
    tone: 'pending',
    labelHu: 'Függőben (Pending)',
    labelEn: 'Pending',
    icon: Clock,
  },
  'Kiszállítva': {
    tone: 'shipped',
    labelHu: 'Kiszállítva (Shipped)',
    labelEn: 'Shipped',
    icon: Truck,
  },
  'Teljesítve': {
    tone: 'completed',
    labelHu: 'Teljesítve (Completed)',
    labelEn: 'Completed',
    icon: CheckCircle2,
  },
  'Törölve': {
    tone: 'cancelled',
    labelHu: 'Törölve (Cancelled)',
    labelEn: 'Cancelled',
    icon: XCircle,
  },
  'Fizetésre vár': {
    tone: 'pending',
    labelHu: 'Fizetésre vár',
    labelEn: 'Awaiting Payment',
    icon: Clock,
  },
};

// Admin rendeléskezelő táblázat: lekéri és megjeleníti az összes beérkezett rendelést
// (Rendelés ID, rendelt tételek, végösszeg, vásárló adatok és státuszváltó)
function AdminOrders() {
  const { token } = useContext(AuthContext);
  const { lang } = useThemeLang();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [message, setMessage] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  const loadOrders = () => {
    setLoading(true);
    fetch(`${API_BASE_URL}/admin/orders`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : fetch(`${API_BASE_URL}/orders`).then((r) => r.json())))
      .then((data) => {
        setOrders(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error('Hiba a rendelések lekérésekor:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [token]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ statusz: newStatus }),
      });

      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (Number(o.id) === Number(orderId) ? { ...o, statusz: newStatus } : o))
        );
        setMessage(
          lang === 'en'
            ? `Order #${orderId} status updated to ${STATUS_META[newStatus]?.labelEn || newStatus}`
            : `Rendelés #${orderId} státusza frissítve: ${newStatus}`
        );
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredOrders =
    filterStatus === 'ALL'
      ? orders
      : orders.filter((o) => o.statusz === filterStatus);

  const pendingCount = orders.filter(
    (o) => o.statusz === 'Feldolgozás alatt' || o.statusz === 'Fizetésre vár'
  ).length;
  const shippedCount = orders.filter(
    (o) => o.statusz === 'Kiszállítva' || o.statusz === 'Teljesítve'
  ).length;
  const totalRevenue = orders
    .filter((o) => o.statusz !== 'Törölve')
    .reduce((sum, o) => sum + (Number(o.vegosszeg) || 0), 0);

  return (
    <div className="admin-orders-container">
      {/* Fejléc */}
      <div className="admin-orders-header">
        <div>
          <h3>{lang === 'en' ? 'Incoming Orders' : 'Beérkezett Rendelések'}</h3>
          <p className="sub-text">
            {lang === 'en'
              ? 'Track incoming potion orders, inspect line items, and update fulfillment status.'
              : 'Kövesd nyomon a beérkezett rendeléseket, a rendelt főzeteket és állítsd át a státuszukat!'}
          </p>
        </div>

        <button type="button" className="admin-refresh-btn" onClick={loadOrders}>
          <RefreshCw size={15} className={loading ? 'spin-icon' : ''} />
          <span>{lang === 'en' ? 'Refresh' : 'Frissítés'}</span>
        </button>
      </div>

      {/* Összesítő kártyák */}
      <div className="admin-orders-stats">
        <div className="admin-stat-card">
          <span className="admin-stat-label">{lang === 'en' ? 'Total Orders' : 'Összes rendelés'}</span>
          <strong className="admin-stat-value">{orders.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">{lang === 'en' ? 'Pending' : 'Függőben'}</span>
          <strong className="admin-stat-value tone-pending">{pendingCount}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">{lang === 'en' ? 'Shipped / Completed' : 'Kiszállítva / Teljesítve'}</span>
          <strong className="admin-stat-value tone-shipped">{shippedCount}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="admin-stat-label">{lang === 'en' ? 'Total Revenue' : 'Összes bevétel'}</span>
          <strong className="admin-stat-value tone-gold">{formatFantasyCurrency(totalRevenue)}</strong>
        </div>
      </div>

      {/* Státusz szűrő sáv */}
      <div className="admin-orders-filters">
        {[
          { key: 'ALL', hu: 'Összes', en: 'All Orders' },
          { key: 'Feldolgozás alatt', hu: 'Függőben (Pending)', en: 'Pending' },
          { key: 'Kiszállítva', hu: 'Kiszállítva (Shipped)', en: 'Shipped' },
          { key: 'Teljesítve', hu: 'Teljesítve (Completed)', en: 'Completed' },
          { key: 'Törölve', hu: 'Törölve (Cancelled)', en: 'Cancelled' },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            className={`admin-filter-pill ${filterStatus === f.key ? 'active' : ''}`}
            onClick={() => setFilterStatus(f.key)}
          >
            {lang === 'en' ? f.en : f.hu}
          </button>
        ))}
      </div>

      {message && <div className="admin-success-alert">{message}</div>}

      {/* Modern Rendelési Táblázat */}
      <div className="admin-orders-table-card">
        <table className="admin-orders-table">
          <thead>
            <tr>
              <th>{lang === 'en' ? 'Order ID' : 'Rendelés ID'}</th>
              <th>{lang === 'en' ? 'Customer & Address' : 'Vásárló & Cím'}</th>
              <th>{lang === 'en' ? 'Ordered Items' : 'Rendelt Tételek'}</th>
              <th>{lang === 'en' ? 'Total Price' : 'Végösszeg'}</th>
              <th>{lang === 'en' ? 'Status' : 'Státusz'}</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={5} className="admin-orders-empty">
                  <Package size={28} />
                  <p>{lang === 'en' ? 'No orders found.' : 'Nincs megjeleníthető rendelés.'}</p>
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => {
                const meta = STATUS_META[order.statusz] || STATUS_META['Feldolgozás alatt'];
                const StatusIcon = meta.icon;
                const items = Array.isArray(order.tetelek) ? order.tetelek : [];

                return (
                  <tr key={order.id}>
                    {/* 1. Rendelés ID + Dátum */}
                    <td className="order-id-cell">
                      <span className="order-id-pill">#{order.id}</span>
                      <span className="order-date-meta">
                        {new Date(order.letrehozva).toLocaleDateString('hu-HU', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </td>

                    {/* 2. Vásárló és szállítási cím */}
                    <td className="order-customer-cell">
                      <div className="customer-name">{order.vasarlo_nev || 'Kalandor'}</div>
                      {order.vasarlo_email && (
                        <div className="customer-email">{order.vasarlo_email}</div>
                      )}
                      <div className="customer-address" title={order.szallitasi_cim}>
                        {order.szallitasi_cim}
                      </div>
                    </td>

                    {/* 3. Rendelt tételek (Items) */}
                    <td className="order-items-cell">
                      {items.length > 0 ? (
                        <ul className="order-items-list">
                          {items.map((item, idx) => (
                            <li key={item.id || idx} className="order-item-chip">
                              <span className="item-chip-qty">{item.darabszam}×</span>
                              <span className="item-chip-name">{item.nev}</span>
                              <span className="item-chip-price">
                                ({formatFantasyCurrency(item.egysegar * item.darabszam)})
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="order-no-items">—</span>
                      )}
                    </td>

                    {/* 4. Végösszeg (Total Price) */}
                    <td className="order-total-cell">
                      <div className="order-total-primary">
                        {formatFantasyCurrency(order.vegosszeg)}
                      </div>
                      <div className="order-total-sub">{order.vegosszeg} ezüst</div>
                    </td>

                    {/* 5. Státusz jelvény + Státuszváltó */}
                    <td className="order-status-cell">
                      <div className="order-status-stack">
                        <span className={`order-status-badge tone-${meta.tone}`}>
                          <StatusIcon size={13} />
                          <span>{lang === 'en' ? meta.labelEn : meta.labelHu}</span>
                        </span>

                        <select
                          className="status-selector"
                          value={order.statusz}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          aria-label={`Order #${order.id} status`}
                        >
                          <option value="Feldolgozás alatt">
                            {lang === 'en' ? 'Pending (Feldolgozás alatt)' : 'Függőben (Feldolgozás alatt)'}
                          </option>
                          <option value="Kiszállítva">
                            {lang === 'en' ? 'Shipped (Kiszállítva)' : 'Kiszállítva (Shipped)'}
                          </option>
                          <option value="Teljesítve">
                            {lang === 'en' ? 'Completed (Teljesítve)' : 'Teljesítve (Completed)'}
                          </option>
                          <option value="Törölve">
                            {lang === 'en' ? 'Cancelled (Törölve)' : 'Törölve (Cancelled)'}
                          </option>
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminOrders;
