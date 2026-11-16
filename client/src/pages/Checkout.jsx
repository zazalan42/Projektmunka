import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import OrderSummary from '../components/OrderSummary';
import './Checkout.css';
import { natEgy } from '../utils/errors';

// Pénztár (Checkout) oldal: elküldi a rendelés adatait és tételeit a backend API-nak (POST /api/orders)
function Checkout() {
  const { user, token } = useContext(AuthContext);
  const { cartItems, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [vasarloNev, setVasarloNev] = useState(user?.nev || 'Kalandor Béla');
  const [vasarloEmail, setVasarloEmail] = useState(user?.email || 'bela@kalandozok.hu');
  const [szallitasiCim, setSzallitasiCim] = useState('');
  const [szamlazasiCim, setSzamlazasiCim] = useState('');
  const [birodalom, setBirodalom] = useState('Központi Hercegség');
  const [holloMegjegyzes, setHolloMegjegyzes] = useState('');
  const [fizetesiMod, setFizetesiMod] = useState('utanvet');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.nev) setVasarloNev(user.nev);
    if (user?.email) setVasarloEmail(user.email);
  }, [user]);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const totalSilver = cartItems.reduce((acc, item) => acc + (item.ar * item.mennyiseg), 0);

  const handleOrderSubmit = async (e) => {
    e.preventDefault();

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

    const formattedAddress = `${birodalom}, ${szallitasiCim.trim()}${holloMegjegyzes.trim() ? ' (' + holloMegjegyzes.trim() + ')' : ''}`;

    const orderPayload = {
      vasarloNev: vasarloNev.trim() || user?.nev || 'Kalandor Béla',
      vasarloEmail: vasarloEmail.trim() || user?.email || 'bela@kalandozok.hu',
      szallitasiCim: formattedAddress,
      szamlazasiCim: szamlazasiCim.trim() || formattedAddress,
      items: cartItems.map(item => ({
        termek_id: item.termek_id || item.id,
        nev: item.nev,
        darabszam: item.mennyiseg,
        egysegar: item.ar
      })),
      vegosszeg: totalSilver,
      fizetesiMod
    };

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify(orderPayload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hiba a rendelés során');

      // Bankkártyánál (ha Stripe URL érkezett) átirányítunk a fizetőoldalra
      if (data.checkoutUrl) {
        sessionStorage.setItem('potion_last_total', String(totalSilver));
        window.location.href = data.checkoutUrl;
        return;
      }

      sessionStorage.setItem('potion_last_total', String(totalSilver));
      await clearCart();
      navigate('/rendeles-sikeres', { state: { orderId: data.orderId, total: totalSilver } });
    } catch (err) {
      setError(err.message || 'Nem sikerült elküldeni a rendelést.');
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
            <input
              type="text"
              value={vasarloNev}
              onChange={(e) => setVasarloNev(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>E-mail Cím (Holló-értesítő)</label>
            <input
              type="email"
              value={vasarloEmail}
              onChange={(e) => setVasarloEmail(e.target.value)}
              required
            />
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
                value="utanvet"
                checked={fizetesiMod === 'utanvet'}
                onChange={(e) => setFizetesiMod(e.target.value)}
              />
              <span>
                <strong>Fizetés átvételkor (Utánvét)</strong>
                <span className="payment-hint">
                  Az összeget akkor fizeted ki aranyban vagy ezüstben a futárnak, amikor átveszed a csomagot.
                </span>
              </span>
            </label>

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
                  Biztonságos online fizetés teszt üzemmódban.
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
          submitLabel="Rendelés Véglegesítése"
        />
      </div>
    </div>
  );
}

export default Checkout;
