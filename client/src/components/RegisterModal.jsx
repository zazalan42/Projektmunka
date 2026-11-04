import React, { useState, useContext } from 'react';
import { X, User, Mail, Lock, Phone } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import './RegisterModal.css';
import { natEgy } from '../utils/errors';

// Regisztrációs felület (Ricsi vázlata: Felhasználónév, Email-cím, Jelszó)
function RegisterModal({ isOpen, onClose, onSwitchToLogin }) {
  const [nev, setNev] = useState('');
  const [email, setEmail] = useState('');
  const [jelszo, setJelszo] = useState('');
  const [telefon, setTelefon] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useContext(AuthContext);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Kezdő szintű validáció
    if (jelszo.length < 6) {
      setError('A jelszónak legalább 6 karakter hosszúnak kell lennie!');
      return;
    }

    setSubmitting(true);
    try {
      await register(nev, email, jelszo, telefon);
      setSuccess('Sikeres regisztráció! Most jelentkezz be.');
      setTimeout(() => {
        onSwitchToLogin();
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="login-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Regisztráció</h3>
            <p className="sub-text">Csatlakozz a Varázsfőzők Céhéhez!</p>
          </div>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {error && <div className="auth-error-msg">{natEgy(error)}</div>}
        {success && <div className="auth-success-msg">{success}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Felhasználónév</label>
            <div className="input-with-icon">
              <User size={18} className="input-icon" />
              <input 
                type="text" 
                placeholder="pl. Kalandor Zalán"
                value={nev}
                onChange={(e) => setNev(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Email-cím</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input 
                type="email" 
                placeholder="zalan@potionbrewery.hu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Jelszó</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input 
                type="password" 
                placeholder="Minimum 6 karakter"
                value={jelszo}
                onChange={(e) => setJelszo(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Telefonszám (opcionális)</label>
            <div className="input-with-icon">
              <Phone size={18} className="input-icon" />
              <input 
                type="tel" 
                placeholder="+36 30 123 4567"
                value={telefon}
                onChange={(e) => setTelefon(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary auth-submit-btn" disabled={submitting}>
            {submitting ? 'Fiók készítése...' : 'Regisztrálok'}
          </button>
        </form>

        <div className="modal-footer-switch">
          <span>Már van fiókod? </span>
          <button className="link-button" onClick={onSwitchToLogin}>
            Belépés
          </button>
        </div>
      </div>
    </div>
  );
}

export default RegisterModal;
