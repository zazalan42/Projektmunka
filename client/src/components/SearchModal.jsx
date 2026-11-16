import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useThemeLang } from '../context/ThemeLangContext';
import ProductCard from './ProductCard';
import './SearchModal.css';

// Kereső modal ablak (Hanna vázlata: "írd ide mit szeretnél")
function SearchModal({ isOpen, onClose, onAddToCart }) {
  const { t } = useThemeLang();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState({ products: [], blogs: [] });
  const [loading, setLoading] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (!searchTerm.trim()) {
      setResults({ products: [], blogs: [] });
      return;
    }

    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(searchTerm)}`)
        .then(res => res.json())
        .then(data => {
          setResults(data);
        })
        .catch(err => console.error('Keresési hiba:', err))
        .finally(() => setLoading(false));
    }, 250); // Élő keresés késleltetéssel

    return () => clearTimeout(timer);
  }, [searchTerm]);

  if (!isOpen) return null;

  return (
    <div className="search-modal-backdrop" onClick={onClose}>
      <div className="search-modal-window" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-header">
          <Search size={22} className="search-glass-icon" />
          <input
            type="text"
            className="search-field"
            placeholder={t('search.placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
          <button className="search-close-btn" onClick={onClose} aria-label={t('nav.closeAria')}><X size={22} /></button>
        </div>

        <div className="search-results-area">
          {loading && <div className="search-status-text">{t('search.searching')}</div>}

          {!loading && searchTerm && results.products.length === 0 && results.blogs.length === 0 && (
            <div className="search-status-text">{t('search.empty')}</div>
          )}

          {/* Találati termékek listája */}
          {results.products.length > 0 && (
            <div className="results-section">
              <h4 className="results-title">Talált Varázsitalok ({results.products.length})</h4>
              <div className="results-products-grid">
                {results.products.map(prod => (
                  <ProductCard 
                    key={prod.id} 
                    product={prod} 
                    onAddToCart={(p) => { onAddToCart(p); onClose(); }} 
                  />
                ))}
              </div>
            </div>
          )}

          {/* Találati blog cikkek listája */}
          {results.blogs.length > 0 && (
            <div className="results-section">
              <h4 className="results-title">Kapcsolódó Alkimista Cikkek ({results.blogs.length})</h4>
              <div className="results-blogs-list">
                {results.blogs.map(blog => (
                  // A találatra kattintva megnyílik a cikk, és a keresőablak bezárul
                  <Link
                    key={blog.id}
                    to={`/blog/${blog.slug}`}
                    className="search-blog-item"
                    onClick={onClose}
                  >
                    <h5>{blog.cim}</h5>
                    <p>{blog.kivonat}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SearchModal;
