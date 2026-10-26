import React, { useContext } from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { Package, ShoppingBag, PlusCircle, ShieldAlert, Home } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import './AdminLayout.css';

// Védett Admin Elrendezés és Navigáció (Hanna)
function AdminLayout({ children }) {
  const { user, loading, isAdmin } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return <div className="admin-loading">Adminisztrációs jogosultságok vizsgálata...</div>;
  }

  // Csak admin jogosultsággal engedjük be
  if (!user || !isAdmin) {
    return (
      <div className="admin-forbidden-card">
        <ShieldAlert size={48} className="forbidden-icon" />
        <h2>Hozzáférés Megtagadva!</h2>
        <p>Csak az Alkimista Mesterek (Adminisztrátorok) léphetnek be a titkos laboratóriumba.</p>
        <Link to="/" className="btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
          Vissza a Vásárlói Térbe
        </Link>
      </div>
    );
  }

  return (
    <div className="admin-layout-container">
      {/* Oldalsó Admin Navigáció */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <span className="admin-logo">🧙‍♂️ Potion Admin</span>
          <span className="admin-user-name">{user.nev}</span>
        </div>

        <nav className="admin-nav-menu">
          <Link 
            to="/admin/termekek" 
            className={`admin-nav-link ${location.pathname.includes('termekek') ? 'active' : ''}`}
          >
            <Package size={18} /> Varázsitalok Kezelése
          </Link>

          <Link 
            to="/admin/uj-termek" 
            className={`admin-nav-link ${location.pathname.includes('uj-termek') ? 'active' : ''}`}
          >
            <PlusCircle size={18} /> Új Főzet Hozzáadása
          </Link>

          <Link 
            to="/admin/rendelesek" 
            className={`admin-nav-link ${location.pathname.includes('rendelesek') ? 'active' : ''}`}
          >
            <ShoppingBag size={18} /> Beérkezett Rendelések
          </Link>

          <div className="admin-divider"></div>

          <Link to="/" className="admin-nav-link back-link">
            <Home size={18} /> Vissza a Webshopba
          </Link>
        </nav>
      </aside>

      {/* Admin Tartalom */}
      <main className="admin-content-area">
        {children}
      </main>
    </div>
  );
}

export default AdminLayout;
