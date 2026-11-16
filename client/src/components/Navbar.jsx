import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User, Sun, Moon } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import PotionBottle from './PotionBottle';
import './Navbar.css';

// Fejléc: logó, főmenü, keresés, nyelvváltó (EN/HU), sötét/világos mód, profil (Auth Modal) és kosár
function Navbar({ onOpenMenu, onOpenSearch, onOpenCart, onProfileClick, cartCount = 0 }) {
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const { isDark, toggleTheme, lang, setLang, t } = useThemeLang();

  // Az aktív menüpont az útvonalból derül ki (a Termékek a részletoldalon is aktív)
  const path = location.pathname;
  const linkClass = (to) => {
    if (to === '/termekek') return path.startsWith('/termekek') ? 'active' : '';
    return path === to ? 'active' : '';
  };

  return (
    <nav className="potion-navbar" aria-label={t('nav.mainMenu')}>
      <div className="navbar-left">
        {/* Hamburger menü: csak mobilon látszik */}
        <button
          type="button"
          className="nav-icon-btn menu-btn"
          onClick={onOpenMenu}
          aria-label={t('nav.menuAria')}
        >
          <Menu size={21} />
        </button>

        <Link to="/" className="navbar-brand" aria-label="Potion Point">
          <PotionBottle categoryName="Varázsitalok" size={22} />
          <span className="brand-text">Potion Point</span>
        </Link>
      </div>

      {/* Főmenü: a Belépés link eltávolítva, a hitelesítés a jobb felső profil ikonról nyílik */}
      <div className="navbar-links">
        <Link to="/termekek" className={linkClass('/termekek')}>{t('nav.products')}</Link>
        <Link to="/blog" className={linkClass('/blog')}>{t('nav.blog')}</Link>
        <Link to="/sajat-fozet" className={linkClass('/sajat-fozet')}>{t('nav.builder')}</Link>
        <Link to="/kapcsolat" className={linkClass('/kapcsolat')}>{t('nav.contact')}</Link>
      </div>

      <div className="navbar-right">
        {/* Keresőmező kinézetű gomb: megnyitja a keresőt */}
        <button
          type="button"
          className="nav-search"
          onClick={onOpenSearch}
          aria-label={t('nav.searchAria')}
        >
          <Search size={18} />
          <span>{t('nav.searchPlaceholder')}</span>
        </button>

        {/* Nyelvváltó (HU / EN) */}
        <div
          className="nav-lang-switch"
          role="group"
          aria-label={t('nav.langSwitch')}
        >
          <button
            type="button"
            className={`lang-pill ${lang === 'hu' ? 'active' : ''}`}
            onClick={() => setLang('hu')}
            aria-pressed={lang === 'hu'}
          >
            HU
          </button>
          <button
            type="button"
            className={`lang-pill ${lang === 'en' ? 'active' : ''}`}
            onClick={() => setLang('en')}
            aria-pressed={lang === 'en'}
          >
            EN
          </button>
        </div>

        {/* Sötét / Világos mód váltó (Nap / Hold ikon) */}
        <button
          type="button"
          className="nav-icon-btn theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={isDark ? t('nav.themeToLight') : t('nav.themeToDark')}
          title={isDark ? t('nav.themeToLight') : t('nav.themeToDark')}
        >
          <span className="theme-icon-wrap">
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </span>
        </button>

        {/* Profil / Belépés gomb: vendégként az Auth Modalt nyitja meg */}
        <button
          type="button"
          className={`nav-icon-btn profile-trigger-btn ${user ? 'is-logged-in' : ''}`}
          onClick={onProfileClick}
          aria-label={t('nav.profileAria')}
          aria-haspopup="dialog"
          title={user ? user.nev : t('auth.tabLogin')}
        >
          <User size={21} />
          {user && <span className="profile-online-dot" aria-hidden="true" />}
        </button>

        {/* Kosár */}
        <button
          type="button"
          className="nav-icon-btn cart-btn"
          onClick={onOpenCart}
          aria-label={`${t('nav.cartAria')}, ${cartCount}`}
        >
          <ShoppingBag size={21} />
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
