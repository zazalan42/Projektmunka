import React from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import PotionBottle from './PotionBottle';
import './SideMenu.css';

// Mobil oldalmenü: ugyanazok a pontok, mint a fejlécben
function SideMenu({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <>
      <div className="drawer-overlay" onClick={onClose}></div>

      <aside className="side-menu-drawer animate-slide-in">
        <div className="drawer-header">
          <div className="drawer-title-group">
            <PotionBottle categoryName="Varázsitalok" size={20} />
            <span className="drawer-title">Potion Point</span>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Bezárás">
            <X size={22} />
          </button>
        </div>

        <nav className="drawer-nav">
          <Link to="/" className="nav-item main-link" onClick={onClose}>
            Főoldal
          </Link>
          <Link to="/termekek" className="nav-item main-link" onClick={onClose}>
            Termékek
          </Link>
          <Link to="/blog" className="nav-item main-link" onClick={onClose}>
            Blog
          </Link>
          <Link to="/sajat-fozet" className="nav-item main-link" onClick={onClose}>
            Főzetkeverő
          </Link>
          <Link to="/kapcsolat" className="nav-item main-link" onClick={onClose}>
            Kapcsolat
          </Link>
          <Link to="/bejelentkezes" className="nav-item main-link" onClick={onClose}>
            Belépés / Regisztráció
          </Link>
        </nav>
      </aside>
    </>
  );
}

export default SideMenu;
