import React from 'react';
import AuthPage from '../pages/AuthPage';
import './LoginModal.css';

// Regisztrációs felugró ablak: az új üveghatású, interaktív cicás AuthPage komponenst jeleníti meg
function RegisterModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="auth-modal-shell" onClick={(e) => e.stopPropagation()}>
        <AuthPage initialMode="register" isModal onClose={onClose} />
      </div>
    </div>
  );
}

export default RegisterModal;
