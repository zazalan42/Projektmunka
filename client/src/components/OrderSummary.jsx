import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { formatFantasyCurrency } from '../utils/currency';
import './OrderSummary.css';

// Rendelés összegző és megerősítő nézet a pénztárban (Ricsi)
function OrderSummary({ items = [], totalSilver = 0, loading = false, formId = 'checkout-form', submitLabel = 'Rendelés Véglegesítése' }) {
  return (
    <div className="checkout-summary-card">
      <h3>Rendelés Összegző</h3>

      <div className="summary-items-list">
        {items.map(item => (
          <div key={item.id} className="summary-item-line">
            <span>{item.nev} x {item.mennyiseg}</span>
            <span className="summary-line-price">{formatFantasyCurrency(item.ar * item.mennyiseg)}</span>
          </div>
        ))}
      </div>

      <div className="summary-divider"></div>

      <div className="summary-cost-breakdown">
        <div className="cost-line">
          <span>Részösszeg:</span>
          <span>{formatFantasyCurrency(totalSilver)}</span>
        </div>
        <div className="cost-line">
          <span>Holló-futár díja:</span>
          <span className="free-shipping">Ingyenes (Mágikus)</span>
        </div>
      </div>

      <div className="summary-divider"></div>

      <div className="summary-grand-total">
        <span>Fizetendő Végösszeg:</span>
        <span className="grand-total-amount">{formatFantasyCurrency(totalSilver)}</span>
      </div>

      <button 
        type="submit" 
        form={formId}
        className="btn-primary confirm-order-btn"
        disabled={loading || items.length === 0}
      >
        {loading ? 'Rendelés rögzítése...' : submitLabel}
      </button>

      <div className="safe-badge">
        <ShieldCheck size={18} />
        <span>Mágiaügyi Minisztérium által hitelesítve</span>
      </div>
    </div>
  );
}

export default OrderSummary;
