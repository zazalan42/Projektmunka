import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useThemeLang } from '../context/ThemeLangContext';
import ProductCard from '../components/ProductCard';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '../data/seedPotions';
import './Shop.css';

// Terméklista: kategória szűrő, készlet szűrő és rendezés
function Shop({ onAddToCart }) {
  const [searchParams] = useSearchParams();
  const categoryId = searchParams.get('category');
  const { t, trCategory } = useThemeLang();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(SEED_CATEGORIES);
  const [loading, setLoading] = useState(true);

  const [sortBy, setSortBy] = useState('name');
  const [onlyInStock, setOnlyInStock] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Kategóriák betöltése az API-ból, tartalékként a 4 alap kategóriával
  useEffect(() => {
    fetch(`${API_BASE_URL}/categories`)
      .then(res => (res.ok ? res.json() : SEED_CATEGORIES))
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setCategories(data);
        else setCategories(SEED_CATEGORIES);
      })
      .catch(() => setCategories(SEED_CATEGORIES));
  }, []);

  // Termékek újratöltése, ha a kategória változik
  useEffect(() => {
    let active = true;
    setLoading(true);

    const fallbackList = categoryId
      ? SEED_PRODUCTS.filter(p => Number(p.kategoria_id) === Number(categoryId))
      : SEED_PRODUCTS;

    const url = categoryId
      ? `${API_BASE_URL}/products?category=${categoryId}`
      : `${API_BASE_URL}/products`;

    fetch(url)
      .then(res => (res.ok ? res.json() : null))
      .then(async (data) => {
        if (!active) return;
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        } else if (Array.isArray(data) && data.length === 0 && !categoryId) {
          // Ha az adatbázis még üres, automatikusan lefuttatjuk a seed végpontot
          try {
            const seedRes = await fetch(`${API_BASE_URL}/products/seed`, { method: 'POST' });
            const seedData = await seedRes.json();
            if (active && Array.isArray(seedData.products)) {
              setProducts(seedData.products);
              return;
            }
          } catch (_) {}
          if (active) setProducts(fallbackList);
        } else {
          setProducts(fallbackList);
        }
      })
      .catch(() => {
        if (active) setProducts(fallbackList);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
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
      <h1 className="shop-title">{activeCategory ? trCategory(activeCategory.nev) : t('shop.allProducts')}</h1>
      {activeCategory && activeCategory.leiras && (
        <p className="shop-subtitle">{activeCategory.leiras}</p>
      )}

      <div className="shop-layout">
        <aside className="shop-filters" aria-label={t('shop.categories')}>
          <h2>{t('shop.categories')}</h2>
          <ul className="filter-list">
            <li>
              <Link to="/termekek" className={!categoryId ? 'filter-link active' : 'filter-link'}>
                {t('shop.allProducts')}
              </Link>
            </li>
            {categories.map(cat => (
              <li key={cat.id}>
                <Link
                  to={`/termekek?category=${cat.id}`}
                  className={String(cat.id) === categoryId ? 'filter-link active' : 'filter-link'}
                >
                  {trCategory(cat.nev)}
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
            {t('shop.onlyInStock')}
          </label>
        </aside>

        <section>
          <div className="shop-toolbar">
            <span className="result-count">{loading ? '' : `${visibleProducts.length} ${t('shop.productCount')}`}</span>

            <label className="sort-select">
              {t('shop.sortBy')}
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="name">{t('shop.sortName')}</option>
                <option value="price-asc">{t('shop.sortPriceAsc')}</option>
                <option value="price-desc">{t('shop.sortPriceDesc')}</option>
              </select>
            </label>
          </div>

          {loading && (
            <div className="shop-grid">
              {[1, 2, 3, 4, 5, 6].map(n => <div key={n} className="skeleton shop-skeleton" />)}
            </div>
          )}

          {!loading && visibleProducts.length === 0 && (
            <div className="status-message">
              <strong>{t('shop.emptyTitle')}</strong>
              <Link to="/termekek" className="view-all-link">{t('shop.viewAllProducts')}</Link>
            </div>
          )}

          {!loading && visibleProducts.length > 0 && (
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
