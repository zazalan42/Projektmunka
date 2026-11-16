import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import PotionBottle from './PotionBottle';
import './Navbar.css';

// Fejléc: logó, főmenü, keresés, profil és kosár
function Navbar({ onOpenMenu, onOpenSearch, onOpenCart, onToggleProfile, cartCount = 0 }) {
  const location = useLocation();
  const { user } = useContext(AuthContext);

  // Az aktív menüpont az útvonalból derül ki (a Termékek a részletoldalon is aktív)
  const path = location.pathname;
  const linkClass = (to) => {
    if (to === '/termekek') return path.startsWith('/termekek') ? 'active' : '';
    if (to === '/bejelentkezes') return (path === '/bejelentkezes' || path === '/regisztracio' || path === '/login' || path === '/register') ? 'active' : '';
    return path === to ? 'active' : '';
  };

  return (
    <nav className="potion-navbar" aria-label="Főmenü">
      <div className="navbar-left">
        {/* Hamburger menü: csak mobilon látszik */}
        <button
          className="nav-icon-btn menu-btn"
          onClick={onOpenMenu}
          aria-label="Menü megnyitása"
        >
          <Menu size={22} />
        </button>

        <Link to="/" className="navbar-brand">
          <PotionBottle categoryName="Varázsitalok" size={22} />
          <span className="brand-text">Potion Point</span>
        </Link>
      </div>

      <div className="navbar-links">
        <Link to="/termekek" className={linkClass('/termekek')}>Termékek</Link>
        <Link to="/blog" className={linkClass('/blog')}>Blog</Link>
        <Link to="/sajat-fozet" className={linkClass('/sajat-fozet')}>Főzetkeverő</Link>
        <Link to="/kapcsolat" className={linkClass('/kapcsolat')}>Kapcsolat</Link>
        {!user && <Link to="/bejelentkezes" className={linkClass('/bejelentkezes')}>Belépés</Link>}
      </div>

      <div className="navbar-right">
        {/* Keresőmező kinézetű gomb: megnyitja a keresőt */}
        <button className="nav-search" onClick={onOpenSearch} aria-label="Keresés a termékek között">
          <Search size={18} />
          <span>Keresés a termékek között</span>
        </button>

        <button className="nav-icon-btn" onClick={onToggleProfile} aria-label="Profil">
          <User size={22} />
        </button>

        <button className="nav-icon-btn cart-btn" onClick={onOpenCart} aria-label={`Kosár, ${cartCount} tétel`}>
          <ShoppingBag size={22} />
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
