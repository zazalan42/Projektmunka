import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Package, ShoppingBag, PlusCircle, ShieldAlert, Home, FileText, PenSquare } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import './AdminLayout.css';

// Védett Admin Elrendezés és Navigáció (Hanna)
function AdminLayout({ children }) {
  const { user, loading, isAdmin } = useContext(AuthContext);
  const location = useLocation();
  const { t } = useThemeLang();

  // Blog menü: az "Új bejegyzés" csak az /admin/blog/uj címen aktív,
  // a "Blogbejegyzések" a listán és a szerkesztésen (/admin/blog/:id/szerkesztes)
  const blogUjAktiv = location.pathname === '/admin/blog/uj';
  const blogListaAktiv = location.pathname.includes('/admin/blog') && !blogUjAktiv;

  if (loading) {
    return <div className="admin-loading">{t('admin.checking')}</div>;
  }

  // Csak admin jogosultsággal engedjük be.
  // Ez csak a felületet rejti el: a valódi védelmet a szerver adja (minden admin végpont admin tokent kér).
  if (!user || !isAdmin) {
    return (
      <div className="admin-forbidden-card">
        <ShieldAlert size={48} className="forbidden-icon" aria-hidden="true" />
        <h2>{t('admin.forbiddenTitle')}</h2>
        <p>{t('admin.forbiddenText')}</p>
        <Link to="/" className="btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
          {t('admin.backToShop')}
        </Link>
      </div>
    );
  }

  return (
    <div className="admin-layout-container">
      {/* Oldalsó Admin Navigáció */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <span className="admin-logo">Potion Admin</span>
          <span className="admin-user-name">{user.nev}</span>
        </div>

        <nav className="admin-nav-menu" aria-label={t('admin.menuAria')}>
          <Link 
            to="/admin/termekek" 
            className={`admin-nav-link ${location.pathname === '/admin/termekek' ? 'active' : ''}`}
          >
            <Package size={18} /> {t('admin.navProducts')}
          </Link>

          <Link 
            to="/admin/uj-termek" 
            className={`admin-nav-link ${location.pathname.includes('uj-termek') ? 'active' : ''}`}
          >
            <PlusCircle size={18} /> {t('admin.navAddProduct')}
          </Link>

          <Link 
            to="/admin/rendelesek" 
            className={`admin-nav-link ${location.pathname.includes('rendelesek') ? 'active' : ''}`}
          >
            <ShoppingBag size={18} /> {t('admin.navOrders')}
          </Link>

          <Link 
            to="/admin/blog" 
            className={`admin-nav-link ${blogListaAktiv ? 'active' : ''}`}
          >
            <FileText size={18} /> {t('admin.navBlog')}
          </Link>

          <Link 
            to="/admin/blog/uj" 
            className={`admin-nav-link ${blogUjAktiv ? 'active' : ''}`}
          >
            <PenSquare size={18} /> {t('admin.navNewPost')}
          </Link>

          <div className="admin-divider"></div>

          <Link to="/" className="admin-nav-link back-link">
            <Home size={18} /> {t('admin.navBack')}
          </Link>
        </nav>
      </aside>

      {/* Admin Tartalom */}
      <section className="admin-content-area">
        {children}
      </section>
    </div>
  );
}

export default AdminLayout;
