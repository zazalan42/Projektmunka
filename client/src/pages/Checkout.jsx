import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import OrderSummary from '../components/OrderSummary';
import { formatFantasyCurrency } from '../utils/currency';
import './Checkout.css';

// Pénztár (Checkout) oldal (Hanna)
function Checkout() {
  const { user, token } = useContext(AuthContext);
  const { cartItems, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [szallitasiCim, setSzallitasiCim] = useState('');
  const [szamlazasiCim, setSzamlazasiCim] = useState('');
  const [birodalom, setBirodalom] = useState('Központi Hercegség');
  const [holloMegjegyzes, setHolloMegjegyzes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const totalSilver = cartItems.reduce((acc, item) => acc + (item.ar * item.mennyiseg), 0);

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setError('A rendelés leadásához be kell jelentkezned!');
      return;
    }

    if (cartItems.length === 0) {
      setError('A kosarad üres!');
      return;
    }

    if (!szallitasiCim.trim()) {
      setError('Kérlek add meg a szállítási címet!');
      return;
    }

    setLoading(true);
    setError('');

    const formattedAddress = `${birodalom}, ${szallitasiCim} ${holloMegjegyzes ? '(' + holloMegjegyzes + ')' : ''}`;

    const orderPayload = {
      szallitasiCim: formattedAddress,
      szamlazasiCim: szamlazasiCim.trim() || formattedAddress,
      items: cartItems.map(item => ({
        termek_id: item.termek_id || item.id,
        darabszam: item.mennyiseg,
        egysegar: item.ar
      })),
      vegosszeg: totalSilver
    };

    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderPayload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hiba a rendelés során');

      clearCart();
      navigate('/rendeles-sikeres', { state: { orderId: data.orderId, total: totalSilver } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page-container">
      <h2 className="checkout-title">📜 Rendelés Véglegesítése (Pénztár)</h2>

      {error && <div className="checkout-error-banner">{error}</div>}

      <div className="checkout-grid">
        <form id="checkout-form" onSubmit={handleOrderSubmit} className="checkout-form-card">
          <h3>🏰 Szállítási és Címzési Adatok</h3>

          <div className="form-group">
            <label>Kalandor Neve</label>
            <input type="text" defaultValue={user?.nev || 'Kalandor'} required />
          </div>

          <div className="form-group">
            <label>Birodalmi Tartomány</label>
            <select value={birodalom} onChange={(e) => setBirodalom(e.target.value)}>
              <option value="Északi Királyság">Északi Királyság (Fagyos Bércek)</option>
              <option value="Központi Hercegség">Központi Hercegség (Királyvár)</option>
              <option value="Déli Oázis">Déli Oázis (Homokdűnék)</option>
              <option value="Nyugati Erdővidék">Nyugati Erdővidék (Tündék Földje)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Kunyhó / Tábor / Vár Címe</label>
            <textarea 
              rows={3} 
              placeholder="pl. Alkímia utca 12., 2. emelet"
              value={szallitasiCim}
              onChange={(e) => setSzallitasiCim(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Számlázási Cím (opcionális)</label>
            <input 
              type="text" 
              placeholder="Megegyezik a szállítási címmel"
              value={szamlazasiCim}
              onChange={(e) => setSzamlazasiCim(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Megjegyzés a Holló-postásnak</label>
            <input 
              type="text" 
              placeholder="pl. Dobd be a toronyablakon"
              value={holloMegjegyzes}
              onChange={(e) => setHolloMegjegyzes(e.target.value)}
            />
          </div>

          <div className="payment-method-box">
            <h4>Fizetési mód:</h4>
            <p>🪙 <strong>Fantasy Valuta Átadás Átvételkor</strong></p>
            <span className="payment-hint">A fizetséget kézbesítéskor kell átadnod aranyban vagy ezüstben a futárnak.</span>
          </div>
        </form>

        <OrderSummary 
          items={cartItems}
          totalSilver={totalSilver}
          loading={loading}
          formId="checkout-form"
        />
      </div>
    </div>
  );
}

export default Checkout;
