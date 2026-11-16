import React, { useEffect } from 'react';
import { X, ArrowRight, ShoppingBag } from 'lucide-react';
import { useThemeLang } from '../context/ThemeLangContext';
import CartItemList from './CartItemList';
import { formatFantasyCurrency } from '../utils/currency';
import './CartDrawer.css';

// Kosár Drawer ablak (Hanna és Ricsi vázlata: "Kosár tartalma:")
function CartDrawer({ isOpen, onClose, cartItems, onUpdateQuantity, onRemoveItem, onProceedToCheckout }) {
  const { t } = useThemeLang();
  // Esc gombra bezárjuk a kosarat
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Teljes végösszeg kiszámítása ezüstben
  const totalSilver = cartItems.reduce((acc, item) => acc + (item.ar * item.mennyiseg), 0);

  return (
    <>
      <div className="drawer-overlay" onClick={onClose}></div>

      <aside className="cart-drawer-panel animate-slide-in-right">
        <div className="cart-drawer-header">
          <div className="cart-header-title">
            <ShoppingBag size={20} className="gold-icon" />
            <h3>{t('cart.title')}</h3>
          </div>
          <button className="close-btn" onClick={onClose} aria-label={t('nav.closeAria')}>
            <X size={22} />
          </button>
        </div>

        <div className="cart-drawer-content">
          <CartItemList 
            items={cartItems} 
            onUpdateQuantity={onUpdateQuantity}
            onRemoveItem={onRemoveItem}
          />
        </div>

        {cartItems.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-total-row">
              <span className="total-label">{t('cart.total')}</span>
              <span className="total-fantasy-value">
                {formatFantasyCurrency(totalSilver)}
              </span>
            </div>

            <button 
              className="btn-primary proceed-checkout-btn"
              onClick={() => {
                onClose();
                if (onProceedToCheckout) onProceedToCheckout();
              }}
            >
              <span>{t('cart.checkout')}</span>
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

export default CartDrawer;
