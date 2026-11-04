import React, { useContext, useEffect } from 'react';
import { X, User, Package, Star, LogOut, ShieldCheck, LogIn, UserPlus } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import './ProfileDropdown.css';

// Profil ablak a képernyő közepén (Ricsi vázlata: "Szia, Zalán!" vs "Szia, Ismeretlen!")
function ProfileDropdown({ isOpen, onClose, onOpenLogin, onOpenRegister }) {
  const { user, logout, isAdmin } = useContext(AuthContext);

  // Esc gombra bezárjuk az ablakot
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
    {/* Háttér: ide kattintva bezáródik az ablak */}
    <div className="profile-backdrop" onClick={onClose}></div>
    <div className="profile-dropdown-card" role="dialog" aria-label="Profil">
      {/* Bezáró X gomb a jobb felső sarokban */}
      <button className="profile-close-btn" onClick={onClose} aria-label="Bezárás">
        <X size={20} />
      </button>

      {user ? (
        // Bejelentkezett állapot
        <>
          <div className="dropdown-user-header">
            <div className="dropdown-avatar">🧙‍♂️</div>
            <div className="dropdown-user-details">
              <h4>Szia, {user.nev}!</h4>
              <span className="dropdown-email">{user.email}</span>
              {isAdmin && <span className="admin-badge">Alkimista Mester (Admin)</span>}
            </div>
          </div>

          <div className="dropdown-divider"></div>

          <div className="dropdown-links">
            <a href="/profil" className="dropdown-link-item" onClick={onClose}>
              <User size={18} /> Profil adatok
            </a>
            <a href="/rendelesek" className="dropdown-link-item" onClick={onClose}>
              <Package size={18} /> Rendelések
            </a>
            <a href="#ertekelesek" className="dropdown-link-item" onClick={onClose}>
              <Star size={18} /> Értékelések
            </a>

            {isAdmin && (
              <a href="/admin" className="dropdown-link-item admin-link" onClick={onClose}>
                <ShieldCheck size={18} /> Adminisztráció
              </a>
            )}
          </div>

          <div className="dropdown-divider"></div>

          <button className="dropdown-logout-btn" onClick={() => { logout(); onClose(); }}>
            <LogOut size={16} /> Kijelentkezés
          </button>
        </>
      ) : (
        // Kijelentkezett állapot
        <div className="dropdown-guest-box">
          <div className="guest-header">
            <h4>Szia, Ismeretlen!</h4>
            <p className="sub-text">Jelentkezz be vagy hozz létre új fiókot!</p>
          </div>

          <button 
            className="btn-primary guest-action-btn"
            onClick={() => { onClose(); onOpenLogin(); }}
          >
            <LogIn size={18} /> Belépés
          </button>

          <button 
            className="guest-secondary-btn"
            onClick={() => { onClose(); onOpenRegister(); }}
          >
            <UserPlus size={18} /> Regisztráció
          </button>
        </div>
      )}
    </div>
    </>
  );
}

export default ProfileDropdown;
