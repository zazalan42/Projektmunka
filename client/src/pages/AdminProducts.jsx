import React, { useState, useEffect, useContext, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Plus, Check, X, Sparkles } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import { natEgy } from '../utils/errors';
import './AdminAddProduct.css';
import './AdminProducts.css';

// Admin terméklista táblázat ár- és készletmódosítással + 15 varázsital seed gombbal (Ricsi)
function AdminProducts() {
  const { token, logout } = useContext(AuthContext);
  const { lang, fmt, trCategory } = useThemeLang();
  const en = lang === 'en';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const messageTimer = useRef(null);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  useEffect(() => () => clearTimeout(messageTimer.current), []);

  const showMessage = (text) => {
    setMessage(text);
    clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(''), 3500);
  };

  const loadProducts = () => {
    setLoading(true);
    fetch(`${API_BASE_URL}/products`)
      .then(res => {
        if (!res.ok) throw new Error(en ? 'Could not load the products.' : 'Nem sikerült betölteni a termékeket.');
        return res.json();
      })
      .then(data => setProducts(Array.isArray(data) ? data : []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // 15 részletes varázsital betöltése az adatbázisba egy kattintással (admin végpont)
  const handleSeedDatabase = async () => {
    setSeeding(true);
    setMessage('');
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/seed-products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) logout();
      if (!res.ok) throw new Error(data.error || 'Hiba a minta termékek betöltésekor.');
      showMessage(data.message || '15 varázsital sikeresen betöltve az adatbázisba!');
      loadProducts();
    } catch (err) {
      setError(err.message || 'Hiba a minta termékek betöltésekor.');
    } finally {
      setSeeding(false);
    }
  };

  const handleStartEdit = (prod) => {
    setEditingId(prod.id);
    setEditPrice(String(prod.ar));
    setEditStock(String(prod.keszlet_db));
    setError('');
  };

  const handleSaveEdit = async (prod) => {
    const ar = Number(editPrice);
    const keszlet = Number(editStock);
    if (!Number.isInteger(ar) || ar < 1 || !Number.isInteger(keszlet) || keszlet < 0) {
      setError(en ? 'Price must be a whole number of at least 1, stock at least 0.' : 'Az ár legalább 1, a készlet legalább 0 egész szám legyen.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/products/${prod.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        // A szerver részleges módosítást is elfogad: csak az árat és a készletet küldjük
        body: JSON.stringify({ ar, keszlet_db: keszlet })
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) logout();
      if (!res.ok) throw new Error(data.error || 'Nem sikerült menteni a módosítást.');

      showMessage(en ? `"${prod.nev}" updated!` : `„${prod.nev}” adatai frissítve!`);
      setEditingId(null);
      loadProducts();
    } catch (err) {
      setError(err.message || 'Nem sikerült menteni a módosítást.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-products-view">
      <div className="admin-table-header">
        <div>
          <h3>{en ? 'Potion Stock & Price Management' : 'Varázsital Készlet & Ár Menedzsment'}</h3>
          <p className="sub-text">
            {en ? 'Edit prices in silver and manage stock levels.' : 'Módosítsd az árakat ezüstben és kezeld a raktárkészletet!'}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleSeedDatabase}
            disabled={seeding}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <Sparkles size={16} />
            {seeding
              ? (en ? 'Loading...' : 'Betöltés...')
              : (en ? 'Load sample potions (15)' : 'Minta Varázsitalok Betöltése (15 db)')}
          </button>
          <Link to="/admin/uj-termek" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Plus size={16} /> {en ? 'New product' : 'Új Termék'}
          </Link>
        </div>
      </div>

      {message && <div className="admin-success-alert" role="status">{message}</div>}
      {error && <div className="admin-error-box" role="alert">{natEgy(error, lang)}</div>}

      {loading && products.length === 0 && <p className="sub-text">{en ? 'Loading products...' : 'Termékek betöltése...'}</p>}

      <div className="admin-table-scroll">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">{en ? 'Potion name' : 'Főzet Neve'}</th>
              <th scope="col">{en ? 'Category' : 'Kategória'}</th>
              <th scope="col">{en ? 'Price (silver)' : 'Ár (Ezüst)'}</th>
              <th scope="col">{en ? 'Fantasy currency' : 'Fantasy Valuta'}</th>
              <th scope="col">{en ? 'Stock (pcs)' : 'Készlet (db)'}</th>
              <th scope="col">{en ? 'Actions' : 'Műveletek'}</th>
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
                  <td>{trCategory(prod.kategoria_nev)}</td>
                  <td>
                    {isEditing ? (
                      <input
                        type="number"
                        min={1}
                        step={1}
                        className="edit-number-input"
                        aria-label={`${prod.nev} – ${en ? 'price' : 'ár'}`}
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                      />
                    ) : (
                      <span>{prod.ar} {en ? 'silver' : 'ezüst'}</span>
                    )}
                  </td>
                  <td className="gold-text">
                    {fmt(isEditing ? Number(editPrice) : prod.ar)}
                  </td>
                  <td>
                    {isEditing ? (
                      <input
                        type="number"
                        min={0}
                        step={1}
                        className="edit-number-input"
                        aria-label={`${prod.nev} – ${en ? 'stock' : 'készlet'}`}
                        value={editStock}
                        onChange={(e) => setEditStock(e.target.value)}
                      />
                    ) : (
                      <span className={prod.keszlet_db <= 5 ? 'low-stock' : ''}>
                        {prod.keszlet_db} {en ? 'pcs' : 'db'}
                      </span>
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <div className="table-actions">
                        <button
                          type="button"
                          className="save-btn"
                          onClick={() => handleSaveEdit(prod)}
                          disabled={saving}
                          title={en ? 'Save' : 'Mentés'}
                          aria-label={en ? 'Save' : 'Mentés'}
                        >
                          <Check size={16} />
                        </button>
                        <button
                          type="button"
                          className="cancel-btn"
                          onClick={() => setEditingId(null)}
                          title={en ? 'Cancel' : 'Mégse'}
                          aria-label={en ? 'Cancel' : 'Mégse'}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <button type="button" className="table-edit-btn" onClick={() => handleStartEdit(prod)} title={en ? 'Quick edit' : 'Gyors szerkesztés'}>
                        <Edit2 size={16} /> {en ? 'Edit' : 'Módosít'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminProducts;
