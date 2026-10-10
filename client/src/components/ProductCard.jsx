import React from 'react';
import { ShoppingBag } from 'lucide-react';
import './ProductCard.css';

// Termékkártya komponens árral és fantasy valutával
function ProductCard({ product, onAddToCart }) {
  // Fantasy valuta átváltás (1 arany = 10 ezüst)
  const arany = Math.floor(product.ar / 10);
  const ezust = product.ar % 10;

  return (
    <div className="potion-card">
      <div className="potion-card-image-wrapper">
        <img 
          src={product.kep_url || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80'} 
          alt={product.nev}
          className="potion-card-image" 
        />
        <span className="potion-card-category">{product.kategoria_nev || 'Főzet'}</span>
      </div>

      <div className="potion-card-body">
        <h4 className="potion-card-title">{product.nev}</h4>
        <p className="potion-card-desc">{product.leiras}</p>

        <div className="potion-card-footer">
          <div className="fantasy-price">
            {arany > 0 && <span className="gold-text">🪙 {arany} arany </span>}
            {ezust > 0 && <span className="silver-text">🥈 {ezust} ezüst</span>}
            {arany === 0 && ezust === 0 && <span>Ingyenes</span>}
          </div>

          <button 
            className="add-to-cart-btn"
            onClick={() => onAddToCart && onAddToCart(product)}
            title="Kosárba teszem"
          >
            <ShoppingBag size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
