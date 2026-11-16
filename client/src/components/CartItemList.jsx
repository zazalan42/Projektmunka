import React from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { useThemeLang } from '../context/ThemeLangContext';
import './CartItemList.css';

// Kosár tételek listája (Ricsi vázlata: "health poti x 2", "mana poti x 3")
function CartItemList({ items, onUpdateQuantity, onRemoveItem }) {
  const { t, fmt } = useThemeLang();

  if (items.length === 0) {
    return (
      <div className="cart-empty-message">
        <p>{t('cart.empty')}</p>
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
              {fmt(item.ar)} {t('cart.perUnit')}
            </span>
          </div>

          <div className="cart-item-controls">
            <div className="quantity-buttons">
              <button
                type="button"
                onClick={() => onUpdateQuantity(item.id, item.mennyiseg - 1)}
                className="qty-btn"
                aria-label={`${t('common.decrease')}: ${item.nev}`}
              >
                <Minus size={14} />
              </button>
              
              <span className="qty-number">{item.mennyiseg}</span>

              <button
                type="button"
                onClick={() => onUpdateQuantity(item.id, item.mennyiseg + 1)}
                className="qty-btn"
                disabled={item.keszlet_db !== undefined && item.mennyiseg >= item.keszlet_db}
                aria-label={`${t('common.increase')}: ${item.nev}`}
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="cart-item-subtotal">
              {fmt(item.ar * item.mennyiseg)}
            </div>

            <button
              type="button"
              onClick={() => onRemoveItem(item.id)}
              className="remove-item-btn"
              title={t('common.remove')}
              aria-label={`${t('common.remove')}: ${item.nev}`}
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
