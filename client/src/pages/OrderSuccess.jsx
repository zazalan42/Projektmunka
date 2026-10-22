import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { formatFantasyCurrency } from '../utils/currency';
import './OrderSuccess.css';

// Rendelés sikeres oldal (Hanna)
function OrderSuccess() {
  const location = useLocation();
  const { orderId, total } = location.state || { orderId: 'PB-' + Math.floor(Math.random() * 9000 + 1000), total: 312 };

  return (
    <div className="order-success-card">
      <div className="success-icon-wrapper">
        <CheckCircle2 size={64} className="success-icon" />
      </div>

      <h2>Holló-küldemény Rögzítve!</h2>
      <p className="order-number-badge">Rendelésszám: #{orderId}</p>

      <p className="success-desc">
        Köszönjük a rendelésed! Az üstjeink már rotyognak, és mesteralkimistáink megkezdték a főzetek palackozását.
        A holló hamarosan útnak indul a megadott címre.
      </p>

      {total && (
        <div className="success-total-box">
          <span>Készpénzes fizetés átvételkor:</span>
          <strong>🪙 {formatFantasyCurrency(total)}</strong>
        </div>
      )}

      <div className="success-actions">
        <Link to="/" className="btn-primary">
          Vissza a Főoldalra
        </Link>
        <Link to="/rendelesek" className="view-orders-link">
          Rendeléseim Áttekintése <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccess;
