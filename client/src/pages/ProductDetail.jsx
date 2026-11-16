import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag, Check } from 'lucide-react';
import PotionBottle, { potionLook } from '../components/PotionBottle';
import { formatFantasyCurrency } from '../utils/currency';
import { SEED_PRODUCTS } from '../data/seedPotions';
import './ProductDetail.css';
import { natEgy } from '../utils/errors';

// Egy termék részletes oldala
function ProductDetail({ onAddToCart }) {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(false);

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Termék betöltése az azonosító alapján
  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setError(false);
    setQuantity(1);

    fetch(`${API_BASE_URL}/products/${id}`)
      .then(res => {
        if (res.status === 404) {
          setNotFound(true);
          return null;
        }
        return res.json();
      })
      .then(data => {
        if (data) setProduct(data);
      })
      .catch(() => {
        const localProd = SEED_PRODUCTS.find(p => Number(p.id) === Number(id));
        if (localProd) setProduct(localProd);
        else setError(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="skeleton detail-skeleton" />;
  }

  if (notFound || error || !product) {
    return (
      <div className="status-message">
        <strong>{natEgy(notFound ? 'Ez a termék nem található.' : 'Nem sikerült betölteni a terméket.')}</strong>
        <Link to="/termekek" className="view-all-link">Vissza a termékekhez</Link>
      </div>
    );
  }

  const look = potionLook(product.kategoria_nev);
  const inStock = product.keszlet_db > 0;

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="detail-page">
      <Link to="/termekek" className="back-link">
        <ArrowLeft size={18} /> Vissza a termékekhez
      </Link>

      <div className="detail-grid">
        <div className="detail-image" style={{ '--potion-soft': `${look.color}59` }}>
          <PotionBottle categoryName={product.kategoria_nev} size={190} animate />
        </div>

        <div className="detail-info">
          <Link to={`/termekek?category=${product.kategoria_id}`} className="detail-category">
            {product.kategoria_nev}
          </Link>
          <h1>{product.nev}</h1>
          <p className="detail-price">{formatFantasyCurrency(product.ar)}</p>

          <p className="detail-desc">{product.leiras}</p>

          <p className="badge" style={{ '--badge-color': inStock ? 'var(--verdigris)' : 'var(--liquid-red)' }}>
            {inStock ? `Raktáron: ${product.keszlet_db} db` : 'Elfogyott'}
          </p>

          <div className="detail-buy">
            <div className="detail-qty">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity === 1}
                aria-label="Csökkentés"
              >
                <Minus size={16} />
              </button>
              <span>{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.keszlet_db, quantity + 1))}
                disabled={quantity >= product.keszlet_db}
                aria-label="Növelés"
              >
                <Plus size={16} />
              </button>
            </div>

            <button className="btn-primary detail-add" onClick={handleAdd} disabled={!inStock || added}>
              {added ? <Check size={18} /> : <ShoppingBag size={18} />}
              {added ? 'Kosárba téve' : 'Kosárba'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
