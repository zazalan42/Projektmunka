import React from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { formatFantasyCurrency } from '../utils/currency';
import './CartItemList.css';

// Kosár tételek listája (Ricsi vázlata: "health poti x 2", "mana poti x 3")
function CartItemList({ items, onUpdateQuantity, onRemoveItem }) {
  if (items.length === 0) {
    return (
      <div className="cart-empty-message">
        <p>A kosarad jelenleg üres, mint egy kimerült manakristály...</p>
      </div>
    );
  }

  return (
    <div className="cart-items-container">
      {items.map(item => (
        <div key={item.id} className="cart-item-row">
          <div className="cart-item-info">
            <h5 className="cart-item-name">{item.nev}</h5>
            <span className="cart-item-price-unit">
              {formatFantasyCurrency(item.ar)} / db
            </span>
          </div>

          <div className="cart-item-controls">
            <div className="quantity-buttons">
              <button 
                onClick={() => onUpdateQuantity(item.id, item.mennyiseg - 1)}
                className="qty-btn"
                aria-label="Csökkentés"
              >
                <Minus size={14} />
              </button>
              
              <span className="qty-number">{item.mennyiseg}</span>

              <button 
                onClick={() => onUpdateQuantity(item.id, item.mennyiseg + 1)}
                className="qty-btn"
                aria-label="Növelés"
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="cart-item-subtotal">
              {formatFantasyCurrency(item.ar * item.mennyiseg)}
            </div>

            <button 
              onClick={() => onRemoveItem(item.id)}
              className="remove-item-btn"
              title="Törlés"
              aria-label="Törlés"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default CartItemList;
