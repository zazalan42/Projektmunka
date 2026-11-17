import React, { useEffect } from 'react';
import AuthPage from '../pages/AuthPage';
import './LoginModal.css';

// Belépés / Regisztráció felugró ablak: lágy üveghatású (glassmorphism) háttérrel
// Kívülre kattintva vagy Esc gombbal is bezárható
function LoginModal({ isOpen, onClose, initialMode = 'login' }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop backdrop-blur-md bg-slate-950/50 transition-opacity duration-300 ease-in-out"
      onClick={onClose}
    >
      <div
        className="auth-modal-shell"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <AuthPage initialMode={initialMode} isModal onClose={onClose} />
      </div>
    </div>
  );
}

export default LoginModal;
