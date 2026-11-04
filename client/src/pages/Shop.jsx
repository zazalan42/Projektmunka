import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import './Shop.css';
import { natEgy } from '../utils/errors';

// Terméklista: kategória szűrő, készlet szűrő és rendezés
function Shop({ onAddToCart }) {
  const [searchParams] = useSearchParams();
  const categoryId = searchParams.get('category');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [sortBy, setSortBy] = useState('name');
  const [onlyInStock, setOnlyInStock] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Kategóriák egyszer töltődnek be
  useEffect(() => {
    fetch(`${API_BASE_URL}/categories`)
      .then(res => res.json())
      .then(data => setCategories(Array.isArray(data) ? data : []))
      .catch(err => console.error('Hiba a kategóriák betöltésekor:', err));
  }, []);

  // Termékek újratöltése, ha a kategória változik
  useEffect(() => {
    setLoading(true);
    setError(false);

    const url = categoryId
      ? `${API_BASE_URL}/products?category=${categoryId}`
      : `${API_BASE_URL}/products`;

    fetch(url)
      .then(res => res.json())
      .then(data => setProducts(Array.isArray(data) ? data : []))
      .catch(err => {
        console.error('Hiba a termékek betöltésekor:', err);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, [categoryId]);

  // Szűrés és rendezés a böngészőben
  let visibleProducts = products.filter(p => !onlyInStock || p.keszlet_db > 0);

  visibleProducts = [...visibleProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.ar - b.ar;
    if (sortBy === 'price-desc') return b.ar - a.ar;
    return a.nev.localeCompare(b.nev, 'hu');
  });

  const activeCategory = categories.find(c => String(c.id) === categoryId);

  return (
    <div className="shop-page">
      <h1 className="shop-title">{activeCategory ? activeCategory.nev : 'Összes termék'}</h1>
      {activeCategory && activeCategory.leiras && (
        <p className="shop-subtitle">{activeCategory.leiras}</p>
      )}

      <div className="shop-layout">
        <aside className="shop-filters" aria-label="Szűrők">
          <h2>Kategóriák</h2>
          <ul className="filter-list">
            <li>
              <Link to="/termekek" className={!categoryId ? 'filter-link active' : 'filter-link'}>
                Összes termék
              </Link>
            </li>
            {categories.map(cat => (
              <li key={cat.id}>
                <Link
                  to={`/termekek?category=${cat.id}`}
                  className={String(cat.id) === categoryId ? 'filter-link active' : 'filter-link'}
                >
                  {cat.nev}
                </Link>
              </li>
            ))}
          </ul>

          <label className="stock-filter">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
            />
            Csak raktáron lévők
          </label>
        </aside>

        <section>
          <div className="shop-toolbar">
            <span className="result-count">{loading ? '' : `${visibleProducts.length} termék`}</span>

            <label className="sort-select">
              Rendezés
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="name">Név szerint</option>
                <option value="price-asc">Ár: növekvő</option>
                <option value="price-desc">Ár: csökkenő</option>
              </select>
            </label>
          </div>

          {loading && (
            <div className="shop-grid">
              {[1, 2, 3, 4, 5, 6].map(n => <div key={n} className="skeleton shop-skeleton" />)}
            </div>
          )}

          {error && (
            <div className="status-message">
              <strong>{natEgy('Nem sikerült betölteni a termékeket.')}</strong>
              Ellenőrizd a kapcsolatot, majd frissítsd az oldalt.
            </div>
          )}

          {!loading && !error && visibleProducts.length === 0 && (
            <div className="status-message">
              <strong>Nincs a szűrőknek megfelelő termék.</strong>
              <Link to="/termekek" className="view-all-link">Összes termék megtekintése</Link>
            </div>
          )}

          {!loading && !error && visibleProducts.length > 0 && (
            <div className="shop-grid">
              {visibleProducts.map(product => (
                <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Shop;
