import React, { useState, useEffect, useContext } from 'react';
import { Package, Truck, CheckCircle2, Clock, RefreshCw, XCircle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import { natEgy } from '../utils/errors';
import { apiKeres } from '../utils/admin-api';
import { useIdozitettUzenet } from '../utils/admin-hooks';
import { formatDatum } from '../utils/blog-format';
// A közös admin stílusok (értesítő sávok) a többi admin oldal CSS-ében vannak
import './AdminProducts.css';
import './AdminAddProduct.css';
import './AdminOrders.css';

// A szerver által elfogadott státuszok (server/db/orders.js), a szűrő és a legördülő ebben a sorrendben mutatja őket.
// label*: jelvény és szűrő felirat, opcio*: a legördülő lista felirata
const STATUS_META = {
  'Feldolgozás alatt': {
    tone: 'pending',
    labelHu: 'Függőben (Pending)',
    labelEn: 'Pending',
    opcioHu: 'Függőben (Feldolgozás alatt)',
    opcioEn: 'Pending (Feldolgozás alatt)',
    icon: Clock,
  },
  'Fizetésre vár': {
    tone: 'pending',
    labelHu: 'Fizetésre vár',
    labelEn: 'Awaiting Payment',
    opcioHu: 'Fizetésre vár (Awaiting Payment)',
    opcioEn: 'Awaiting Payment (Fizetésre vár)',
    icon: Clock,
  },
  'Kiszállítva': {
    tone: 'shipped',
    labelHu: 'Kiszállítva (Shipped)',
    labelEn: 'Shipped',
    opcioHu: 'Kiszállítva (Shipped)',
    opcioEn: 'Shipped (Kiszállítva)',
    icon: Truck,
  },
  'Teljesítve': {
    tone: 'completed',
    labelHu: 'Teljesítve (Completed)',
    labelEn: 'Completed',
    opcioHu: 'Teljesítve (Completed)',
    opcioEn: 'Completed (Teljesítve)',
    icon: CheckCircle2,
  },
  'Törölve': {
    tone: 'cancelled',
    labelHu: 'Törölve (Cancelled)',
    labelEn: 'Cancelled',
    opcioHu: 'Törölve (Cancelled)',
    opcioEn: 'Cancelled (Törölve)',
    icon: XCircle,
  },
};
const STATUSZOK = Object.keys(STATUS_META);

// Admin rendeléskezelő táblázat: lekéri és megjeleníti az összes beérkezett rendelést
// (Rendelés ID, rendelt tételek, végösszeg, vásárló adatok és státuszváltó)
function AdminOrders() {
  const { token, logout } = useContext(AuthContext);
  const { lang, fmt } = useThemeLang();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [message, showMessage] = useIdozitettUzenet(3000);
  const [error, setError] = useState('');

  const loadOrders = () => {
    setLoading(true);
    setError('');
    apiKeres('/admin/orders', { token, logout, hiba: 'Nem sikerült lekérni a rendeléseket.' })
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [token]);

  const handleStatusChange = async (orderId, newStatus) => {
    setError('');
    try {
      const data = await apiKeres(`/admin/orders/${orderId}/status`, {
        method: 'PUT',
        token,
        logout,
        json: { statusz: newStatus },
        hiba: 'Nem sikerült módosítani a státuszt.',
      });
      // A szerver a ténylegesen elmentett státuszt adja vissza
      const mentett = data.statusz || newStatus;

      setOrders((prev) =>
        prev.map((o) => (Number(o.id) === Number(orderId) ? { ...o, statusz: mentett } : o))
      );
      showMessage(
        lang === 'en'
          ? `Order #${orderId} status updated to ${STATUS_META[mentett]?.labelEn || mentett}`
          : `Rendelés #${orderId} státusza frissítve: ${mentett}`
      );
    } catch (err) {
      setError(err.message);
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

        <button type="button" className="admin-refresh-btn" onClick={loadOrders} disabled={loading}>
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
          <strong className="admin-stat-value tone-gold">{fmt(totalRevenue)}</strong>
        </div>
      </div>

      {/* Státusz szűrő sáv */}
      <div className="admin-orders-filters">
        {['ALL', ...STATUSZOK].map((key) => (
          <button
            key={key}
            type="button"
            className={`admin-filter-pill ${filterStatus === key ? 'active' : ''}`}
            onClick={() => setFilterStatus(key)}
          >
            {key === 'ALL'
              ? (lang === 'en' ? 'All Orders' : 'Összes')
              : (lang === 'en' ? STATUS_META[key].labelEn : STATUS_META[key].labelHu)}
          </button>
        ))}
      </div>

      {message && <div className="admin-success-alert" role="status">{message}</div>}
      {error && <div className="admin-error-box" role="alert">{natEgy(error, lang)}</div>}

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
                        {formatDatum(order.letrehozva, lang)}
                      </span>
                    </td>

                    {/* 2. Vásárló és szállítási cím */}
                    <td className="order-customer-cell">
                      <div className="customer-name">{order.vasarlo_nev || (lang === 'en' ? 'Guest' : 'Vendég')}</div>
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
                                ({fmt(item.egysegar * item.darabszam)})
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
                        {fmt(order.vegosszeg)}
                      </div>
                      <div className="order-total-sub">{order.vegosszeg} {lang === 'en' ? 'silver' : 'ezüst'}</div>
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
                          aria-label={lang === 'en' ? `Order #${order.id} status` : `#${order.id} rendelés státusza`}
                        >
                          {STATUSZOK.map((key) => (
                            <option key={key} value={key}>
                              {lang === 'en' ? STATUS_META[key].opcioEn : STATUS_META[key].opcioHu}
                            </option>
                          ))}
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
