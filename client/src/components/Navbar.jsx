import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User } from 'lucide-react';
import PotionBottle from './PotionBottle';
import './Navbar.css';

// Fejléc: logó, főmenü, keresés, profil és kosár
function Navbar({ onOpenMenu, onOpenSearch, onOpenCart, onToggleProfile, cartCount = 0 }) {
  const location = useLocation();

  // Az aktív menüpont az útvonal és a kategória együtt dönti el (a NavLink csak az útvonalat nézi)
  const currentPath = location.pathname + location.search;
  const linkClass = (to) => (currentPath === to ? 'active' : '');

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
        <Link to="/termekek" className={linkClass('/termekek')}>Összes termék</Link>
        <Link to="/termekek?category=2" className={linkClass('/termekek?category=2')}>Varázsitalok</Link>
        <Link to="/termekek?category=1" className={linkClass('/termekek?category=1')}>Elixírek</Link>
        <Link to="/termekek?category=3" className={linkClass('/termekek?category=3')}>Olajak</Link>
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
