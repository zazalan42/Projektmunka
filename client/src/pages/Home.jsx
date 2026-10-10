import React from 'react';
import PromoBanner from '../components/PromoBanner';
import BlogCard from '../components/BlogCard';
import FeaturedProducts from '../components/FeaturedProducts';
import './Home.css';

// Főoldal nézet (Hanna és Ricsi vázlata: Akció banner, Blog, Ajánlott Termékek)
function Home({ onAddToCart }) {
  return (
    <div className="home-page-container">
      {/* 1. Kiemelt Akció Banner */}
      <PromoBanner />

      {/* 2. Középső két kártya: Blog és Ajánlott Termékek */}
      <section className="home-content-split">
        <div className="home-split-col">
          <BlogCard />
        </div>

        <div className="home-split-col">
          <FeaturedProducts onAddToCart={onAddToCart} />
        </div>
      </section>

      {/* 3. Vázlat szerinti "Valami..." alsó szekció */}
      <section className="home-extra-section">
        <h3>🛡️ Garanciánk Kalandoroknak</h3>
        <p>
          Minden nálunk vásárolt poti 100%-ig természetes trollkönnyből és holdfényvirágból készül.
          Ha a főzet mégsem mentené meg az életed egy sárkányharc során, örököseid visszakapják az árát!
        </p>
      </section>
    </div>
  );
}

export default Home;
