import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag, Check } from 'lucide-react';
import PotionBottle, { potionLook } from '../components/PotionBottle';
import { useThemeLang } from '../context/ThemeLangContext';
import { API_BASE_URL } from '../utils/api';
import './ProductDetail.css';
import { natEgy } from '../utils/errors';

// Egy termék részletes oldala
function ProductDetail({ onAddToCart }) {
  const { id } = useParams();
  const { t, fmt, lang, trCategory } = useThemeLang();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(false);

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Termék betöltése az azonosító alapján
  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setError(false);
    setQuantity(1);
    setAdded(false);
    setProduct(null);

    let active = true;
    fetch(`${API_BASE_URL}/products/${encodeURIComponent(id)}`)
      .then(res => {
        if (res.status === 404 || res.status === 400) {
          if (active) setNotFound(true);
          return null;
        }
        if (!res.ok) throw new Error('hibas-valasz');
        return res.json();
      })
      .then(data => {
        if (active && data) setProduct(data);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [id]);

  // 1,5 mp múlva visszaáll a gomb; másik termékre lépve vagy az oldalt elhagyva az időzítő leáll
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [added]);

  if (loading) {
    return <div className="skeleton detail-skeleton" />;
  }

  if (notFound || error || !product) {
    return (
      <div className="status-message">
        <strong>{natEgy(notFound ? t('detail.notFound') : t('detail.loadError'), lang)}</strong>
        <Link to="/termekek" className="view-all-link">{t('detail.back')}</Link>
      </div>
    );
  }

  const look = potionLook(product.kategoria_nev);
  const inStock = product.keszlet_db > 0;

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAdded(true);
  };

  return (
    <div className="detail-page">
      <Link to="/termekek" className="back-link">
        <ArrowLeft size={18} /> {t('detail.back')}
      </Link>

      <div className="detail-grid">
        <div className="detail-image" style={{ '--potion-soft': `${look.color}59` }}>
          <PotionBottle categoryName={product.kategoria_nev} size={190} animate />
        </div>

        <div className="detail-info">
          <Link to={`/termekek?category=${product.kategoria_id}`} className="detail-category">
            {trCategory(product.kategoria_nev)}
          </Link>
          <h1>{product.nev}</h1>
          <p className="detail-price">{fmt(product.ar)}</p>

          <p className="detail-desc">{product.leiras}</p>

          <p className="badge" style={{ '--badge-color': inStock ? 'var(--verdigris)' : 'var(--liquid-red)' }}>
            {inStock ? t('detail.inStock', { n: product.keszlet_db }) : t('card.outOfStock')}
          </p>

          <div className="detail-buy">
            <div className="detail-qty" role="group" aria-label={t('detail.quantity')}>
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity === 1 || !inStock}
                aria-label={t('common.decrease')}
              >
                <Minus size={16} />
              </button>
              <span aria-live="polite">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(product.keszlet_db, quantity + 1))}
                disabled={quantity >= product.keszlet_db}
                aria-label={t('common.increase')}
              >
                <Plus size={16} />
              </button>
            </div>

            <button type="button" className="btn-primary detail-add" onClick={handleAdd} disabled={!inStock || added}>
              {added ? <Check size={18} /> : <ShoppingBag size={18} />}
              {!inStock ? t('card.outOfStock') : added ? t('card.added') : t('card.addToCart')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
