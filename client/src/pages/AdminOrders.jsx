import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { formatFantasyCurrency } from '../utils/currency';
import './AdminOrders.css';

// Admin rendeléskezelő felület és státuszváltó (Ricsi)
function AdminOrders() {
  const { token } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  const loadOrders = () => {
    fetch(`${API_BASE_URL}/admin/orders`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setOrders(Array.isArray(data) ? data : []))
      .catch(err => console.error(err));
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
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ statusz: newStatus })
      });

      if (res.ok) {
        setMessage(`Rendelés #${orderId} státusza frissítve: ${newStatus}`);
        loadOrders();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="admin-orders-container">
      <div className="admin-table-header">
        <div>
          <h3>Vásárlói Rendelések Feldolgozása</h3>
          <p className="sub-text">Kövesd nyomon és állítsd át a rendelések állapotát!</p>
        </div>
      </div>

      {message && <div className="admin-success-alert">{message}</div>}

      <table className="admin-data-table">
        <thead>
          <tr>
            <th>Rendelésszám</th>
            <th>Vásárló Neve</th>
            <th>Címzés</th>
            <th>Dátum</th>
            <th>Végösszeg</th>
            <th>Státusz Állítás</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order.id}>
              <td><strong>#{order.id}</strong></td>
              <td>
                <div>{order.vasarlo_nev}</div>
                <small className="order-sub-email">{order.vasarlo_email}</small>
              </td>
              <td>
                <span className="address-snippet" title={order.szallitasi_cim}>
                  {order.szallitasi_cim.length > 35 
                    ? order.szallitasi_cim.substring(0, 35) + '...' 
                    : order.szallitasi_cim}
                </span>
              </td>
              <td>{new Date(order.letrehozva).toLocaleDateString('hu-HU')}</td>
              <td className="gold-text">
                {formatFantasyCurrency(order.vegosszeg)}
              </td>
              <td>
                <select 
                  className="status-selector"
                  value={order.statusz}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                >
                  {/* Csak megjelenítés: ezt a státuszt a fizetés állítja át */}
                  {order.statusz === 'Fizetésre vár' && (
                    <option value="Fizetésre vár" disabled>Fizetésre vár</option>
                  )}
                  <option value="Feldolgozás alatt">Feldolgozás alatt</option>
                  <option value="Teljesítve">Teljesítve</option>
                  <option value="Törölve">Törölve</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminOrders;
