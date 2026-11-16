import React, { useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, User, Package, Star, LogOut, ShieldCheck, LogIn, UserPlus } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import './ProfileDropdown.css';

// Profil ablak a képernyő közepén (bejelentkezett felhasználóknak)
function ProfileDropdown({ isOpen, onClose, onOpenLogin, onOpenRegister }) {
  const { user, logout, isAdmin } = useContext(AuthContext);
  const { t } = useThemeLang();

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
      <div className="profile-backdrop" onClick={onClose}></div>
      <div className="profile-dropdown-card" role="dialog" aria-label="Profil">
        <button className="profile-close-btn" onClick={onClose} aria-label={t('nav.closeAria')}>
          <X size={20} />
        </button>

        {user ? (
          <>
            <div className="dropdown-user-header">
              <div className="dropdown-avatar">🧙‍♂️</div>
              <div className="dropdown-user-details">
                <h4>{t('profile.greeting')}, {user.nev}!</h4>
                <span className="dropdown-email">{user.email}</span>
                {isAdmin && <span className="admin-badge">{t('profile.adminBadge')}</span>}
              </div>
            </div>

            <div className="dropdown-divider"></div>

            <div className="dropdown-links">
              <Link to="/profil" className="dropdown-link-item" onClick={onClose}>
                <User size={18} /> {t('profile.data')}
              </Link>
              <Link to="/rendelesek" className="dropdown-link-item" onClick={onClose}>
                <Package size={18} /> {t('profile.orders')}
              </Link>
              <a href="#ertekelesek" className="dropdown-link-item" onClick={onClose}>
                <Star size={18} /> {t('profile.reviews')}
              </a>

              {isAdmin && (
                <Link to="/admin" className="dropdown-link-item admin-link" onClick={onClose}>
                  <ShieldCheck size={18} /> {t('profile.admin')}
                </Link>
              )}
            </div>

            <div className="dropdown-divider"></div>

            <button className="dropdown-logout-btn" onClick={() => { logout(); onClose(); }}>
              <LogOut size={16} /> {t('profile.logout')}
            </button>
          </>
        ) : (
          <div className="dropdown-guest-box">
            <button
              className="btn-primary guest-action-btn"
              onClick={() => { onClose(); onOpenLogin(); }}
            >
              <LogIn size={18} /> {t('auth.tabLogin')}
            </button>
            <button
              className="guest-secondary-btn"
              onClick={() => { onClose(); onOpenRegister(); }}
            >
              <UserPlus size={18} /> {t('auth.tabRegister')}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default ProfileDropdown;
