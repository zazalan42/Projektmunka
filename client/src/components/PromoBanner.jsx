import React from 'react';
import { Flame, Sparkles } from 'lucide-react';
import './PromoBanner.css';

// Kiemelt Akció Banner (Hanna vázlata: "Akció !!!!")
function PromoBanner() {
  return (
    <section className="promo-banner-container">
      <div className="promo-banner-content">
        <div className="promo-badge">
          <Flame size={18} className="flame-icon" />
          <span>KORLÁTOZOTT AJÁNLAT</span>
        </div>

        <h2 className="promo-title">Akció !!!!</h2>
        
        <p className="promo-desc">
          Minden sárkányvér kivonat és tűzállósági olaj most <strong>20% engedménnyel</strong> érhető el!
          Készülj fel a hétvégi kazamata-túrára!
        </p>

        <a href="#akciok" className="promo-btn">
          <Sparkles size={16} /> Megnézem az akciókat
        </a>
      </div>
    </section>
  );
}

export default PromoBanner;
