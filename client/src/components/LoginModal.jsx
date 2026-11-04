import React, { useState, useContext } from 'react';
import { X, Lock, Mail } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import './LoginModal.css';
import { natEgy } from '../utils/errors';

// Belépés felugró ablak (Hanna vázlata: "Szia, Ismeretlen!")
function LoginModal({ isOpen, onClose, onSwitchToRegister }) {
  const [email, setEmail] = useState('');
  const [jelszo, setJelszo] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useContext(AuthContext);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, jelszo);
      onClose();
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
          <div className="user-greeting">
            <span className="avatar-circle">👤</span>
            <div>
              <h3>Szia, Ismeretlen!</h3>
              <p className="sub-text">Jelentkezz be a bájitalok rendeléséhez</p>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {error && <div className="auth-error-msg">{natEgy(error)}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email-cím / Felhasználónév</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input 
                type="email" 
                placeholder="pl. kalandor@potionbrewery.hu"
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
                placeholder="••••••••"
                value={jelszo}
                onChange={(e) => setJelszo(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary auth-submit-btn" disabled={submitting}>
            {submitting ? 'Belépés folyamatban...' : 'Belépés'}
          </button>
        </form>

        <div className="modal-footer-switch">
          <span>Még nincs fiókod? </span>
          <button className="link-button" onClick={onSwitchToRegister}>
            Regisztráció
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginModal;
