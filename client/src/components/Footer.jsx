import React from 'react';
import './Footer.css';

// Lábléc komponens (Hanna)
function Footer() {
  return (
    <footer className="potion-footer">
      <div className="footer-content">
        <div className="footer-col">
          <h4 className="footer-title">Potion Brewery</h4>
          <p className="footer-quote">
            „A legtisztább mágikus alapanyagok, közvetlenül az alkimista üstjéből a Te kunyhód elé.”
          </p>
        </div>

        <div className="footer-col">
          <h5 className="footer-subtitle">Gyorshivatkozások</h5>
          <ul className="footer-links">
            <li><a href="/">Főoldal</a></li>
            <li><a href="/termekek">Minden Varázsital</a></li>
            <li><a href="#akciok">Heti Akciók</a></li>
            <li><a href="/admin">Alkimista Pult (Admin)</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h5 className="footer-subtitle">Projektmunka</h5>
          <p className="footer-info">
            Informatika Tanszék • Egyetemi Féléves Feladat<br />
            Konzulens: Horváth Zsolt<br />
            Csapat: Zalán, Boti, Hanna, Ricsi
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Potion Brewery Kft. • Minden jog fenntartva a varázslók tanácsa által.</p>
      </div>
    </footer>
  );
}

export default Footer;
