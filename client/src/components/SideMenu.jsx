import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useThemeLang } from '../context/ThemeLangContext';
import PotionBottle from './PotionBottle';
import './SideMenu.css';

// Mobil oldalmenü: ugyanazok a pontok, mint a fejlécben (Belépés link nélkül)
function SideMenu({ isOpen, onClose }) {
  const { t } = useThemeLang();

  // Esc gombra bezárjuk a menüt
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
      <div className="drawer-overlay" onClick={onClose}></div>

      <aside className="side-menu-drawer animate-slide-in" role="dialog" aria-modal="true" aria-label={t('nav.mainMenu')}>
        <div className="drawer-header">
          <div className="drawer-title-group">
            <PotionBottle categoryName="Varázsitalok" size={20} />
            <span className="drawer-title">Potion Point</span>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label={t('nav.closeAria')} autoFocus>
            <X size={22} />
          </button>
        </div>

        <nav className="drawer-nav">
          <Link to="/" className="nav-item main-link" onClick={onClose}>
            {t('nav.home')}
          </Link>
          <Link to="/termekek" className="nav-item main-link" onClick={onClose}>
            {t('nav.products')}
          </Link>
          <Link to="/blog" className="nav-item main-link" onClick={onClose}>
            {t('nav.blog')}
          </Link>
          <Link to="/sajat-fozet" className="nav-item main-link" onClick={onClose}>
            {t('nav.builder')}
          </Link>
          <Link to="/kapcsolat" className="nav-item main-link" onClick={onClose}>
            {t('nav.contact')}
          </Link>
        </nav>
      </aside>
    </>
  );
}

export default SideMenu;
