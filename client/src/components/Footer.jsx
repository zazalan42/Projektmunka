import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

// Lábléc: bemutatkozás és hivatkozások
function Footer() {
  return (
    <div className="potion-footer">
      <div className="footer-content">
        <div className="footer-col footer-about">
          <h4 className="footer-title">Potion Point</h4>
          <p>
            Gyógyitalok, manaitalok, elixírek és olajok kalandoroknak.
            Az alkimista üstjéből egyenesen a kunyhód elé visszük.
          </p>
        </div>

        <div className="footer-col">
          <h5 className="footer-subtitle">Vásárlás</h5>
          <ul className="footer-links">
            <li><Link to="/termekek">Összes termék</Link></li>
            <li><Link to="/termekek?category=2">Varázsitalok</Link></li>
            <li><Link to="/termekek?category=1">Elixírek</Link></li>
            <li><Link to="/termekek?category=3">Olajak</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h5 className="footer-subtitle">Fiók</h5>
          <ul className="footer-links">
            <li><Link to="/rendelesek">Rendeléseim</Link></li>
            <li><Link to="/admin">Alkimista pult (admin)</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h5 className="footer-subtitle">Projekt</h5>
          <p className="footer-info">
            Egyetemi féléves feladat<br />
            Csapat: Zalán, Boti, Hanna, Ricsi
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Potion Point. Minden jog fenntartva a varázslók tanácsa által.</p>
      </div>
    </div>
  );
}

export default Footer;
