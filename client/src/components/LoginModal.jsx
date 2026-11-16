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
      role="dialog"
      aria-modal="true"
    >
      <div className="auth-modal-shell" onClick={(e) => e.stopPropagation()}>
        <AuthPage initialMode={initialMode} isModal onClose={onClose} />
      </div>
    </div>
  );
}

export default LoginModal;
