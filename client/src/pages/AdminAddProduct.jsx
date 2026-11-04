import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './AdminAddProduct.css';
import { natEgy } from '../utils/errors';

// Új varázsital hozzáadása űrlap (Hanna)
function AdminAddProduct() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [nev, setNev] = useState('');
  const [kategoriaId, setKategoriaId] = useState(1);
  const [ar, setAr] = useState(25);
  const [keszlet, setKeszlet] = useState(20);
  const [leiras, setLeiras] = useState('');
  const [kepUrl, setKepUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nev,
          kategoria_id: kategoriaId,
          ar: parseInt(ar, 10),
          keszlet_db: parseInt(keszlet, 10),
          leiras,
          kep_url: kepUrl
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hiba a termék mentésekor');

      navigate('/admin/termekek');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-add-product-container">
      <h3>Új Varázsital Felvétele az Üstbe</h3>
      <p className="sub-text">Töltsd ki az adatlapot a céh nyilvántartása számára!</p>

      {error && <div className="admin-error-box">{natEgy(error)}</div>}

      <form onSubmit={handleSubmit} className="admin-form">
        <div className="form-group">
          <label>Főzet Neve</label>
          <input 
            type="text" 
            placeholder="pl. Láthatatlanság Elixírje" 
            value={nev}
            onChange={(e) => setNev(e.target.value)}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Kategória</label>
            <select value={kategoriaId} onChange={(e) => setKategoriaId(parseInt(e.target.value, 10))}>
              <option value={1}>Elixírek</option>
              <option value={2}>Varázsitalok</option>
              <option value={3}>Olajak</option>
              <option value={4}>Minden Egyéb</option>
            </select>
          </div>

          <div className="form-group">
            <label>Ár (Ezüstben)</label>
            <input 
              type="number" 
              min={1} 
              value={ar}
              onChange={(e) => setAr(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Kezdő Készlet (db)</label>
            <input 
              type="number" 
              min={0} 
              value={keszlet}
              onChange={(e) => setKeszlet(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Kép URL (Külső link)</label>
          <input 
            type="url" 
            placeholder="https://images.unsplash.com/photo-..." 
            value={kepUrl}
            onChange={(e) => setKepUrl(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Alkímiai Leírás & Hatások</label>
          <textarea 
            rows={4}
            placeholder="Írd le a hatását, az összetevőket és a lehetséges mellékhatásokat..."
            value={leiras}
            onChange={(e) => setLeiras(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn-primary" disabled={loading} style={{ alignSelf: 'flex-start', padding: '0.8rem 1.8rem' }}>
          {loading ? 'Rögzítés...' : 'Üstbe Öntés & Mentés'}
        </button>
      </form>
    </div>
  );
}

export default AdminAddProduct;
