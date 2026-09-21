import React from 'react';
import { Menu, Search, ShoppingBag, User } from 'lucide-react';
import './Navbar.css';

// Fejléc komponens (Hanna vázlata alapján)
function Navbar({ onOpenMenu, onOpenSearch, onOpenCart, onToggleProfile, cartCount = 0 }) {
  return (
    <nav className="potion-navbar">
      <div className="navbar-left">
        {/* Hamburger menü ikon */}
        <button 
          className="nav-icon-btn menu-btn" 
          onClick={onOpenMenu}
          title="Menü megnyitása"
          aria-label="Menü"
        >
          <Menu size={24} />
        </button>

        {/* Potion Brewery Logó és felirat */}
        <a href="/" className="navbar-brand">
          <span className="potion-logo-icon">⚗️</span>
          <span className="brand-text">Potion Brewery</span>
        </a>
      </div>

      <div className="navbar-right">
        {/* Kereső ikon gomb */}
        <button 
          className="nav-icon-btn" 
          onClick={onOpenSearch}
          title="Keresés a főzetek között"
          aria-label="Keresés"
        >
          <Search size={22} />
        </button>

        {/* Kosár gomb számláló jelvénnyel */}
        <button 
          className="nav-icon-btn cart-btn" 
          onClick={onOpenCart}
          title="Kosár megtekintése"
          aria-label="Kosár"
        >
          <ShoppingBag size={22} />
          {cartCount > 0 && (
            <span className="cart-badge">{cartCount}</span>
          )}
        </button>

        {/* Felhasználói profil ikon */}
        <button 
          className="nav-icon-btn profile-btn" 
          onClick={onToggleProfile}
          title="Felhasználói profil"
          aria-label="Profil"
        >
          <User size={22} />
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
