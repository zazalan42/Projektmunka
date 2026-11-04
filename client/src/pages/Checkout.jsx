import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import OrderSummary from '../components/OrderSummary';
import { formatFantasyCurrency } from '../utils/currency';
import './Checkout.css';
import { natEgy } from '../utils/errors';

// Pénztár (Checkout) oldal (Hanna)
function Checkout() {
  const { user, token } = useContext(AuthContext);
  const { cartItems, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [szallitasiCim, setSzallitasiCim] = useState('');
  const [szamlazasiCim, setSzamlazasiCim] = useState('');
  const [birodalom, setBirodalom] = useState('Központi Hercegség');
  const [holloMegjegyzes, setHolloMegjegyzes] = useState('');
  const [fizetesiMod, setFizetesiMod] = useState('bankkartya');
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
      vegosszeg: totalSilver,
      fizetesiMod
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

      // Bankkártyánál a Stripe fizetőoldalára irányítunk, a kosarat csak sikeres fizetés után ürítjük
      if (data.checkoutUrl) {
        sessionStorage.setItem('potion_last_total', String(totalSilver));
        window.location.href = data.checkoutUrl;
        return;
      }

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
      <h2 className="checkout-title">Rendelés Véglegesítése (Pénztár)</h2>

      {error && <div className="checkout-error-banner">{natEgy(error)}</div>}

      <div className="checkout-grid">
        <form id="checkout-form" onSubmit={handleOrderSubmit} className="checkout-form-card">
          <h3>Szállítási és Címzési Adatok</h3>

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

            <label className="payment-option">
              <input
                type="radio"
                name="fizetesiMod"
                value="bankkartya"
                checked={fizetesiMod === 'bankkartya'}
                onChange={(e) => setFizetesiMod(e.target.value)}
              />
              <span>
                <strong>Bankkártya (online)</strong>
                <span className="payment-hint">
                  Biztonságos fizetés a Stripe oldalán. Ez egy bemutató webshop, ezért teszt
                  üzemmódban működik: valódi pénz nem terhelődik. Próbáld ki a
                  4242 4242 4242 4242 teszt kártyaszámmal, tetszőleges jövőbeli lejárattal és CVC-vel.
                </span>
              </span>
            </label>

            <label className="payment-option">
              <input
                type="radio"
                name="fizetesiMod"
                value="utanvet"
                checked={fizetesiMod === 'utanvet'}
                onChange={(e) => setFizetesiMod(e.target.value)}
              />
              <span>
                <strong>Fizetés átvételkor</strong>
                <span className="payment-hint">
                  Az összeget akkor fizeted ki a futárnak, amikor átveszed a csomagot.
                </span>
              </span>
            </label>
          </div>
        </form>

        <OrderSummary 
          items={cartItems}
          totalSilver={totalSilver}
          loading={loading}
          formId="checkout-form"
          submitLabel={fizetesiMod === 'bankkartya' ? 'Tovább a fizetéshez' : 'Rendelés Véglegesítése'}
        />
      </div>
    </div>
  );
}

export default Checkout;
