import React, { useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Package, LogOut, ShieldCheck, LogIn, UserPlus } from 'lucide-react';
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
      <div className="profile-dropdown-card" role="dialog" aria-modal="true" aria-label={t('nav.profileAria')}>
        <button type="button" className="profile-close-btn" onClick={onClose} aria-label={t('nav.closeAria')} autoFocus>
          <X size={20} />
        </button>

        {user ? (
          <>
            <div className="dropdown-user-header">
              <div className="dropdown-avatar" aria-hidden="true">🧙‍♂️</div>
              <div className="dropdown-user-details">
                <h4>{t('profile.greeting')}, {user.nev}!</h4>
                <span className="dropdown-email">{user.email}</span>
                {isAdmin && <span className="admin-badge">{t('profile.adminBadge')}</span>}
              </div>
            </div>

            <div className="dropdown-divider"></div>

            <div className="dropdown-links">
              {/* A korábbi "Profil adatok" és "Értékelések" pontok nem létező oldalra mutattak, ezért kikerültek */}
              <Link to="/rendelesek" className="dropdown-link-item" onClick={onClose}>
                <Package size={18} /> {t('profile.orders')}
              </Link>

              {isAdmin && (
                <Link to="/admin" className="dropdown-link-item admin-link" onClick={onClose}>
                  <ShieldCheck size={18} /> {t('profile.admin')}
                </Link>
              )}
            </div>

            <div className="dropdown-divider"></div>

            <button type="button" className="dropdown-logout-btn" onClick={() => { logout(); onClose(); }}>
              <LogOut size={16} /> {t('profile.logout')}
            </button>
          </>
        ) : (
          <div className="dropdown-guest-box">
            <button
              type="button"
              className="btn-primary guest-action-btn"
              onClick={() => { onClose(); onOpenLogin(); }}
            >
              <LogIn size={18} /> {t('auth.tabLogin')}
            </button>
            <button
              type="button"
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
