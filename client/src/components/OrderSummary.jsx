import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useThemeLang } from '../context/ThemeLangContext';
import './OrderSummary.css';

// Rendelés összegző és megerősítő nézet a pénztárban (Ricsi)
function OrderSummary({ items = [], totalSilver = 0, loading = false, formId = 'checkout-form', submitLabel }) {
  const { t, fmt } = useThemeLang();

  return (
    <div className="checkout-summary-card">
      <h3>{t('summary.title')}</h3>

      <div className="summary-items-list">
        {items.map(item => (
          <div key={item.id} className="summary-item-line">
            <span>{item.nev} x {item.mennyiseg}</span>
            <span className="summary-line-price">{fmt(item.ar * item.mennyiseg)}</span>
          </div>
        ))}
      </div>

      <div className="summary-divider"></div>

      <div className="summary-cost-breakdown">
        <div className="cost-line">
          <span>{t('summary.subtotal')}</span>
          <span>{fmt(totalSilver)}</span>
        </div>
        <div className="cost-line">
          <span>{t('summary.shipping')}</span>
          <span className="free-shipping">{t('summary.free')}</span>
        </div>
      </div>

      <div className="summary-divider"></div>

      <div className="summary-grand-total">
        <span>{t('summary.total')}</span>
        <span className="grand-total-amount">{fmt(totalSilver)}</span>
      </div>

      <button 
        type="submit" 
        form={formId}
        className="btn-primary confirm-order-btn"
        disabled={loading || items.length === 0}
      >
        {loading ? t('summary.submitting') : submitLabel || t('summary.submit')}
      </button>

      <div className="safe-badge">
        <ShieldCheck size={18} aria-hidden="true" />
        <span>{t('summary.badge')}</span>
      </div>
    </div>
  );
}

export default OrderSummary;
