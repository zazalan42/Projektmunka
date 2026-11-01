import React from 'react';
import './Layout.css';

// Oldal keret: értesítő sáv, ragadós fejléc, tartalom és lábléc
function Layout({ children, header, footer }) {
  return (
    <div className="layout-wrapper">
      <div className="announcement-bar">
        Ingyenes szállítás 50 arany felett, egyenesen a kunyhód elé.
      </div>

      <header className="layout-header">
        {header || <div className="header-placeholder">Potion Point</div>}
      </header>

      <main className="layout-main">
        <div className="layout-container">
          {children}
        </div>
      </main>

      <footer className="layout-footer">
        {footer || <div className="footer-placeholder">Potion Point © 2026</div>}
      </footer>
    </div>
  );
}

export default Layout;
