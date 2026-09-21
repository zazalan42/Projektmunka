import React from 'react';
import { X } from 'lucide-react';
import './SideMenu.css';

// Oldalsó menü Drawer komponens (Ricsi vázlata alapján)
function SideMenu({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <>
      {/* Sötét háttér overlay */}
      <div className="drawer-overlay" onClick={onClose}></div>

      {/* Becsúszó fiók */}
      <div className="side-menu-drawer">
        <div className="drawer-header">
          <h3>Menü</h3>
          <button className="close-btn" onClick={onClose} aria-label="Bezárás">
            <X size={24} />
          </button>
        </div>

        <nav className="drawer-nav">
          <a href="/" className="nav-item" onClick={onClose}>Főoldal</a>
          <a href="/termekek" className="nav-item" onClick={onClose}>Termékek</a>
          <a href="#blog" className="nav-item" onClick={onClose}>Blog</a>
          <a href="#akciok" className="nav-item" onClick={onClose}>Akciók</a>
          <a href="#kapcsolat" className="nav-item" onClick={onClose}>Kapcsolat</a>
        </nav>
      </div>
    </>
  );
}

export default SideMenu;
