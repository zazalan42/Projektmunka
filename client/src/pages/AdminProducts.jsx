import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Plus, Check, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { formatFantasyCurrency } from '../utils/currency';
import './AdminProducts.css';

// Admin terméklista táblázat ár- és készletmódosítással (Ricsi)
function AdminProducts() {
  const { token } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState(0);
  const [editStock, setEditStock] = useState(0);
  const [message, setMessage] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  const loadProducts = () => {
    fetch(`${API_BASE_URL}/products`)
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleStartEdit = (prod) => {
    setEditingId(prod.id);
    setEditPrice(prod.ar);
    setEditStock(prod.keszlet_db);
  };

  const handleSaveEdit = async (prod) => {
    try {
      const res = await fetch(`${API_BASE_URL}/products/${prod.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nev: prod.nev,
          leiras: prod.leiras,
          ar: editPrice,
          keszlet_db: editStock,
          aktiv: prod.aktiv,
          kategoria_id: prod.kategoria_id
        })
      });

      if (res.ok) {
        setMessage(`„${prod.nev}” adatai frissítve!`);
        setEditingId(null);
        loadProducts();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="admin-products-view">
      <div className="admin-table-header">
        <div>
          <h3>🧪 Varázsital Készlet & Ár Menedzsment</h3>
          <p className="sub-text">Módosítsd az árakat ezüstben és kezeld a raktárkészletet!</p>
        </div>
        <Link to="/admin/uj-termek" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Plus size={16} /> Új Termék
        </Link>
      </div>

      {message && <div className="admin-success-alert">{message}</div>}

      <table className="admin-data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Főzet Neve</th>
            <th>Kategória</th>
            <th>Ár (Ezüst)</th>
            <th>Fantasy Valuta</th>
            <th>Készlet (db)</th>
            <th>Műveletek</th>
          </tr>
        </thead>
        <tbody>
          {products.map(prod => {
            const isEditing = editingId === prod.id;
            return (
              <tr key={prod.id}>
                <td>#{prod.id}</td>
                <td className="product-name-cell">
                  <strong>{prod.nev}</strong>
                </td>
                <td>{prod.kategoria_nev}</td>
                <td>
                  {isEditing ? (
                    <input 
                      type="number" 
                      className="edit-number-input"
                      value={editPrice}
                      onChange={(e) => setEditPrice(parseInt(e.target.value, 10))}
                    />
                  ) : (
                    <span>{prod.ar} ezüst</span>
                  )}
                </td>
                <td className="gold-text">
                  {formatFantasyCurrency(isEditing ? editPrice : prod.ar)}
                </td>
                <td>
                  {isEditing ? (
                    <input 
                      type="number" 
                      className="edit-number-input"
                      value={editStock}
                      onChange={(e) => setEditStock(parseInt(e.target.value, 10))}
                    />
                  ) : (
                    <span className={prod.keszlet_db <= 5 ? 'low-stock' : ''}>
                      {prod.keszlet_db} db
                    </span>
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <div className="table-actions">
                      <button className="save-btn" onClick={() => handleSaveEdit(prod)} title="Mentés">
                        <Check size={16} />
                      </button>
                      <button className="cancel-btn" onClick={() => setEditingId(null)} title="Mégse">
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <button className="table-edit-btn" onClick={() => handleStartEdit(prod)} title="Gyors szerkesztés">
                      <Edit2 size={16} /> Módosít
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default AdminProducts;
