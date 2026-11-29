import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useThemeLang } from '../context/ThemeLangContext';
import ProductCard from './ProductCard';
import { API_BASE_URL } from '../utils/api';
import './SearchModal.css';

const EMPTY_RESULTS = { products: [], blogs: [] };

// Kereső modal ablak (Hanna vázlata: "írd ide mit szeretnél")
function SearchModal({ isOpen, onClose, onAddToCart }) {
  const { t } = useThemeLang();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState(EMPTY_RESULTS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!searchTerm.trim()) {
      // Ha egy keresés közben törölték a mezőt, a félbehagyott kérés már nem kapcsolja ki a töltést
      setResults(EMPTY_RESULTS);
      setError(false);
      setLoading(false);
      return;
    }

    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError(false);
      fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(searchTerm.trim())}`)
        .then(res => {
          if (!res.ok) throw new Error('hibas-valasz');
          return res.json();
        })
        .then(data => {
          // Hibás vagy hiányos válasznál se omoljon össze a lista
          if (active) {
            setResults({
              products: Array.isArray(data?.products) ? data.products : [],
              blogs: Array.isArray(data?.blogs) ? data.blogs : [],
            });
          }
        })
        .catch(() => {
          if (active) {
            setResults(EMPTY_RESULTS);
            setError(true);
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250); // Élő keresés késleltetéssel

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm]);

  // Esc gombra bezárjuk a keresőt
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="search-modal-backdrop" onClick={onClose}>
      <div
        className="search-modal-window"
        role="dialog"
        aria-modal="true"
        aria-label={t('search.dialog')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="search-input-header">
          <Search size={22} className="search-glass-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-field"
            placeholder={t('search.placeholder')}
            aria-label={t('search.dialog')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
          <button type="button" className="search-close-btn" onClick={onClose} aria-label={t('nav.closeAria')}><X size={22} /></button>
        </div>

        <div className="search-results-area" aria-live="polite">
          {loading && <div className="search-status-text">{t('search.searching')}</div>}

          {!loading && error && <div className="search-status-text">{t('search.error')}</div>}

          {!loading && !error && searchTerm.trim() && results.products.length === 0 && results.blogs.length === 0 && (
            <div className="search-status-text">{t('search.empty')}</div>
          )}

          {/* Találati termékek listája */}
          {results.products.length > 0 && (
            <div className="results-section">
              <h4 className="results-title">{t('search.productsTitle', { n: results.products.length })}</h4>
              <div className="results-products-grid">
                {results.products.map(prod => (
                  // A kártyán lévő termék linkre kattintva is bezárul a kereső
                  <div key={prod.id} className="search-product-slot" onClick={(e) => { if (e.target.closest('a')) onClose(); }}>
                    <ProductCard
                      product={prod}
                      onAddToCart={(p) => { onAddToCart(p); onClose(); }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Találati blog cikkek listája */}
          {results.blogs.length > 0 && (
            <div className="results-section">
              <h4 className="results-title">{t('search.blogsTitle', { n: results.blogs.length })}</h4>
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
