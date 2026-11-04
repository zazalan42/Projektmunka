import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User } from 'lucide-react';
import { natEgy } from '../utils/errors';
import { uploadUrl } from '../components/MarkdownView';
import './Blog.css';

// A dátumot magyar formában írjuk ki (pl. 2026. 11. 04.)
function datumSzoveg(datum) {
  if (!datum) return '';
  return new Date(datum).toLocaleDateString('hu-HU');
}

// Blog oldal: a közzétett bejegyzések kártyákon, kattintásra megnyílik a teljes cikk
function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Itt kérjük le a bejegyzéseket az adatbázisból
  useEffect(() => {
    fetch(`${API_BASE_URL}/blog`)
      .then(res => {
        if (!res.ok) throw new Error('Hibás válasz');
        return res.json();
      })
      .then(data => setPosts(Array.isArray(data) ? data : []))
      .catch(err => {
        console.error('Hiba a bejegyzések betöltésekor:', err);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="blog-page">
      <header className="page-intro">
        <h1>Alkímiai Blog</h1>
        <p>Receptek, útmutatók és kocsmai történetek kalandozóknak.</p>
      </header>

      {loading && (
        <div className="blog-grid">
          {[1, 2, 3].map(n => <div key={n} className="skeleton blog-skeleton" />)}
        </div>
      )}

      {error && (
        <div className="status-message">
          <strong>{natEgy('Nem sikerült betölteni a bejegyzéseket.')}</strong>
          Ellenőrizd a kapcsolatot, majd frissítsd az oldalt.
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="status-message">
          <strong>Még nincs közzétett bejegyzés.</strong>
        </div>
      )}

      {!loading && !error && posts.length > 0 && (
        <div className="blog-grid">
          {posts.map(post => (
            <article key={post.id} className="blog-post">
              <Link to={`/blog/${post.slug}`} className="blog-post-link">
                {post.boritokep_url && (
                  <img
                    className="blog-post-cover"
                    src={uploadUrl(post.boritokep_url)}
                    alt=""
                    loading="lazy"
                  />
                )}
                <div className="blog-post-body">
                  <h2>{post.cim}</h2>
                  {post.kivonat && <p className="blog-post-excerpt">{post.kivonat}</p>}
                  <div className="blog-post-meta">
                    <span><Calendar size={14} /> {datumSzoveg(post.kozzetetel_ideje)}</span>
                    {post.szerzo_nev && <span><User size={14} /> {post.szerzo_nev}</span>}
                  </div>
                  <span className="blog-post-more">Tovább olvasom</span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Blog;
