import React from 'react';
import AnnouncementTicker from './AnnouncementTicker';
import './Layout.css';

// Oldal keret: futó információs sáv, ragadós fejléc, tartalom és lábléc
function Layout({ children, header, footer }) {
  return (
    <div className="layout-wrapper">
      <AnnouncementTicker />

      <header className="layout-header">
        {header}
      </header>

      <main className="layout-main">
        <div className="layout-container">
          {children}
        </div>
      </main>

      <footer className="layout-footer">
        {footer}
      </footer>
    </div>
  );
}

export default Layout;
