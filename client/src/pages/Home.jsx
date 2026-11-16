import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useThemeLang } from '../context/ThemeLangContext';
import PotionBottle from '../components/PotionBottle';
import BlogCard from '../components/BlogCard';
import FeaturedProducts from '../components/FeaturedProducts';
import './Home.css';

// Kezdő polc: amíg a szerver nem válaszol, ezeket a kategóriákat mutatjuk
const DEFAULT_SHELF = [
  { id: 2, nev: 'Varázsitalok' },
  { id: 1, nev: 'Elixírek' },
  { id: 3, nev: 'Olajak' },
  { id: 4, nev: 'Minden Egyéb' }
];

// Főoldal: hero a polccal, kiemelt termékek, garancia és blog
function Home({ onAddToCart }) {
  const [shelf, setShelf] = useState(DEFAULT_SHELF);
  const { t, trCategory } = useThemeLang();

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Kategóriák lekérése a polchoz
  useEffect(() => {
    fetch(`${API_BASE_URL}/categories`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setShelf(data);
      })
      .catch(err => console.error('Hiba a kategóriák betöltésekor:', err));
  }, []);

  return (
    <div className="home-page-container">
      <section className="hero">
        <div className="hero-text">
          <h1>{t('home.heroTitle')}</h1>
          <p>{t('home.heroSub')}</p>
          <Link to="/termekek" className="btn-primary hero-cta">{t('home.heroCta')}</Link>
        </div>

        {/* A polc egyben a kategóriák menüje: minden üveg a saját kategóriájára mutat */}
        <nav className="shelf" aria-label={t('shop.categories')}>
          <ul className="shelf-items">
            {shelf.map((cat, index) => (
              <li key={cat.id}>
                <Link to={`/termekek?category=${cat.id}`} className="shelf-item">
                  <span className="shelf-bottle" style={{ animationDelay: `${index * 0.12}s` }}>
                    <PotionBottle categoryName={cat.nev} size={116} animate />
                  </span>
                  <span className="shelf-label">{trCategory(cat.nev)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <FeaturedProducts onAddToCart={onAddToCart} />

      <section className="home-extra-section">
        <h3>{t('home.guaranteeTitle')}</h3>
        <p>{t('home.guaranteeText')}</p>
      </section>

      <BlogCard />
    </div>
  );
}

export default Home;
