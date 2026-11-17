import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import './AdminAddProduct.css';
import { natEgy } from '../utils/errors';

// Új varázsital hozzáadása űrlap (Hanna)
function AdminAddProduct() {
  const { token, logout } = useContext(AuthContext);
  const { lang, trCategory } = useThemeLang();
  const en = lang === 'en';
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [nev, setNev] = useState('');
  const [kategoriaId, setKategoriaId] = useState('');
  const [ar, setAr] = useState(25);
  const [keszlet, setKeszlet] = useState(20);
  const [leiras, setLeiras] = useState('');
  const [kepUrl, setKepUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // A kategóriák az adatbázisból jönnek, így nem kell kézzel szinkronban tartani az azonosítókat
  useEffect(() => {
    fetch(`${API_BASE_URL}/categories`)
      .then(res => (res.ok ? res.json() : []))
      .then(data => {
        const lista = Array.isArray(data) ? data : [];
        setCategories(lista);
        if (lista.length > 0) setKategoriaId((prev) => prev || String(lista[0].id));
      })
      .catch(() => setCategories([]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const kep = kepUrl.trim();
    if (kep && !kep.startsWith('https://')) {
      setError(en ? 'The image URL must start with https://' : 'A kép címe csak https:// kezdetű lehet.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nev: nev.trim(),
          kategoria_id: kategoriaId ? Number(kategoriaId) : null,
          ar: parseInt(ar, 10),
          keszlet_db: parseInt(keszlet, 10),
          leiras: leiras.trim(),
          kep_url: kep || undefined
        })
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401) logout();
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
      <h3>{en ? 'Add a New Potion to the Cauldron' : 'Új Varázsital Felvétele az Üstbe'}</h3>
      <p className="sub-text">{en ? 'Fill in the record for the guild registry!' : 'Töltsd ki az adatlapot a céh nyilvántartása számára!'}</p>

      {error && <div className="admin-error-box" role="alert">{natEgy(error, lang)}</div>}

      <form onSubmit={handleSubmit} className="admin-form">
        <div className="form-group">
          <label htmlFor="uj-termek-nev">{en ? 'Potion name' : 'Főzet Neve'}</label>
          <input
            id="uj-termek-nev"
            type="text"
            maxLength={150}
            placeholder={en ? 'e.g. Elixir of Invisibility' : 'pl. Láthatatlanság Elixírje'}
            value={nev}
            onChange={(e) => setNev(e.target.value)}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="uj-termek-kategoria">{en ? 'Category' : 'Kategória'}</label>
            <select id="uj-termek-kategoria" value={kategoriaId} onChange={(e) => setKategoriaId(e.target.value)} required>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{trCategory(cat.nev)}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="uj-termek-ar">{en ? 'Price (silver)' : 'Ár (Ezüstben)'}</label>
            <input
              id="uj-termek-ar"
              type="number"
              min={1}
              step={1}
              value={ar}
              onChange={(e) => setAr(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="uj-termek-keszlet">{en ? 'Initial stock (pcs)' : 'Kezdő Készlet (db)'}</label>
            <input
              id="uj-termek-keszlet"
              type="number"
              min={0}
              step={1}
              value={keszlet}
              onChange={(e) => setKeszlet(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="uj-termek-kep">{en ? 'Image URL (external link, https)' : 'Kép URL (külső link, https)'}</label>
          <input
            id="uj-termek-kep"
            type="url"
            maxLength={255}
            placeholder="https://images.unsplash.com/photo-..."
            value={kepUrl}
            onChange={(e) => setKepUrl(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="uj-termek-leiras">{en ? 'Alchemical description & effects' : 'Alkímiai Leírás & Hatások'}</label>
          <textarea
            id="uj-termek-leiras"
            rows={4}
            maxLength={5000}
            placeholder={en ? 'Describe the effect, ingredients and possible side effects...' : 'Írd le a hatását, az összetevőket és a lehetséges mellékhatásokat...'}
            value={leiras}
            onChange={(e) => setLeiras(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn-primary" disabled={loading} style={{ alignSelf: 'flex-start', padding: '0.8rem 1.8rem' }}>
          {loading ? (en ? 'Saving...' : 'Rögzítés...') : (en ? 'Pour into the cauldron & save' : 'Üstbe Öntés & Mentés')}
        </button>
      </form>
    </div>
  );
}

export default AdminAddProduct;
