import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check } from 'lucide-react';
import { useThemeLang } from '../context/ThemeLangContext';
import PotionBottle, { potionLook } from './PotionBottle';
import './ProductCard.css';

// Termékkártya: üveg a kategória színével, név, rövid leírás, ár és kosárba gomb
function ProductCard({ product, onAddToCart }) {
  // Ha a gombra kattintottak, rövid ideig "Kosárba téve" feliratot mutatunk
  const [added, setAdded] = useState(false);
  const { t, fmt, trCategory } = useThemeLang();

  const look = potionLook(product.kategoria_nev);
  const outOfStock = Number(product.keszlet_db) <= 0;

  const handleAdd = () => {
    if (onAddToCart) onAddToCart(product);
    setAdded(true);
  };

  // 1,5 mp múlva visszaáll a gomb; ha a kártya közben eltűnik (pl. bezárul a kereső), az időzítő is leáll
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [added]);

  // A kártya a folyadék színével világít: --potion-glow az árnyékhoz, --potion-soft a fénykörhöz
  const potionVars = {
    '--potion': look.color,
    '--potion-dark': look.dark,
    '--potion-glow': `${look.color}80`,
    '--potion-soft': `${look.color}59`,
  };

  return (
    <article className="potion-card" style={potionVars}>
      <Link to={`/termekek/${product.id}`} className="potion-card-link">
        {/* Tiszta, világos háttér: az üveg mögött halvány, elmosott fénykör */}
        <div className="potion-card-image-wrapper">
          <div className="potion-card-float">
            <PotionBottle categoryName={product.kategoria_nev} size={112} />
          </div>
        </div>

        <div className="potion-card-body">
          <span className="potion-card-category">{trCategory(product.kategoria_nev)}</span>
          <h4 className="potion-card-title">{product.nev}</h4>
          <p className="potion-card-desc">{product.leiras}</p>
        </div>
      </Link>

      <div className="potion-card-footer">
        <div className="fantasy-price">{fmt(product.ar)}</div>

        <button
          type="button"
          className="add-to-cart-btn"
          onClick={handleAdd}
          disabled={outOfStock || added}
        >
          {added ? <Check size={16} /> : <ShoppingBag size={16} />}
          {outOfStock ? t('card.outOfStock') : added ? t('card.added') : t('card.addToCart')}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
