import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import ProductCard from './ProductCard';
import './FeaturedProducts.css';

// Ajánlott Termékek blokk (Ricsi vázlata: "Ajánlott Termékek")
function FeaturedProducts({ onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetch(`${API_BASE_URL}/products`)
      .then(res => res.json())
      .then(data => {
        // Legjobb 4 kiemelt termék kiválasztása
        setProducts(data.slice(0, 4));
      })
      .catch(err => console.error('Hiba a kiemelt termékek betöltésekor:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="featured-box-wrapper">
      <div className="box-header">
        <div className="box-title-group">
          <Sparkles className="gold-icon" size={22} />
          <h3>Ajánlott Termékek</h3>
        </div>
        <a href="/termekek" className="view-all-link">Összes poti megtekintése →</a>
      </div>

      {loading ? (
        <div className="featured-loading">Varázslatok betöltése...</div>
      ) : (
        <div className="featured-grid">
          {products.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default FeaturedProducts;
