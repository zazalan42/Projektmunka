import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check } from 'lucide-react';
import PotionBottle, { potionLook } from './PotionBottle';
import { formatFantasyCurrency } from '../utils/currency';
import './ProductCard.css';

// Termékkártya: üveg a kategória színével, név, rövid leírás, ár és kosárba gomb
function ProductCard({ product, onAddToCart }) {
  // Ha a gombra kattintottak, rövid ideig "Kosárba téve" feliratot mutatunk
  const [added, setAdded] = useState(false);

  const look = potionLook(product.kategoria_nev);
  const outOfStock = product.keszlet_db === 0;

  const handleAdd = () => {
    if (onAddToCart) onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className="potion-card">
      <Link to={`/termekek/${product.id}`} className="potion-card-link">
        {/* A panel háttere a folyadék színének halvány árnyalata */}
        <div className="potion-card-image-wrapper" style={{ backgroundColor: `${look.color}14` }}>
          <PotionBottle categoryName={product.kategoria_nev} size={92} />
        </div>

        <div className="potion-card-body">
          <span className="potion-card-category">{product.kategoria_nev || 'Főzet'}</span>
          <h4 className="potion-card-title">{product.nev}</h4>
          <p className="potion-card-desc">{product.leiras}</p>
        </div>
      </Link>

      <div className="potion-card-footer">
        <div className="fantasy-price">{formatFantasyCurrency(product.ar)}</div>

        <button
          className="add-to-cart-btn"
          onClick={handleAdd}
          disabled={outOfStock || added}
        >
          {added ? <Check size={16} /> : <ShoppingBag size={16} />}
          {outOfStock ? 'Elfogyott' : added ? 'Kosárba téve' : 'Kosárba'}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
