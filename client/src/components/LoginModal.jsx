import React from 'react';
import AuthPage from '../pages/AuthPage';
import './LoginModal.css';

// Belépés felugró ablak: az új üveghatású, interaktív cicás AuthPage komponenst jeleníti meg
function LoginModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="auth-modal-shell" onClick={(e) => e.stopPropagation()}>
        <AuthPage initialMode="login" isModal onClose={onClose} />
      </div>
    </div>
  );
}

export default LoginModal;
