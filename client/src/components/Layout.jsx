import React from 'react';
import './Layout.css';

// Alapvető oldal layout keret és reszponzív konténer (Ricsi)
function Layout({ children, header, footer }) {
  return (
    <div className="layout-wrapper">
      <header className="layout-header">
        {header || <div className="header-placeholder">Potion Brewery Fejléc</div>}
      </header>

      <main className="layout-main">
        <div className="layout-container">
          {children}
        </div>
      </main>

      <footer className="layout-footer">
        {footer || <div className="footer-placeholder">Potion Brewery Lábléc © 2026</div>}
      </footer>
    </div>
  );
}

export default Layout;
