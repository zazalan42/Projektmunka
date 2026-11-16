import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useThemeLang } from '../context/ThemeLangContext';
import ProductCard from './ProductCard';
import './FeaturedProducts.css';
import { natEgy } from '../utils/errors';

// Kiemelt termékek a főoldalon (az első 4 termék)
function FeaturedProducts({ onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { t } = useThemeLang();

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetch(`${API_BASE_URL}/products`)
      .then(res => res.json())
      .then(data => {
        setProducts(data.slice(0, 4));
      })
      .catch(err => {
        console.error('Hiba a kiemelt termékek betöltésekor:', err);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="featured-box-wrapper">
      <div className="section-head">
        <h2>{t('home.featuredTitle')}</h2>
        <Link to="/termekek" className="view-all-link">{t('home.viewAll')}</Link>
      </div>

      {loading && (
        <div className="featured-grid">
          {[1, 2, 3, 4].map(n => <div key={n} className="skeleton featured-skeleton" />)}
        </div>
      )}

      {error && (
        <div className="status-message">
          <strong>{natEgy('Nem sikerült betölteni a termékeket.')}</strong>
          Próbáld újra később.
        </div>
      )}

      {!loading && !error && (
        <div className="featured-grid">
          {products.map(product => (
            <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
          ))}
        </div>
      )}
    </section>
  );
}

export default FeaturedProducts;
