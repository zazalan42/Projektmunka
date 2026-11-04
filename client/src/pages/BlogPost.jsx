import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { natEgy } from '../utils/errors';
import MarkdownView, { uploadUrl } from '../components/MarkdownView';
import './BlogPost.css';

// A dátumot magyar formában írjuk ki (pl. 2026. 11. 04.)
function datumSzoveg(datum) {
  if (!datum) return '';
  return new Date(datum).toLocaleDateString('hu-HU');
}

// Egy blogbejegyzés teljes oldala
function BlogPost() {
  const { slug } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Itt kérjük le a bejegyzést a slug alapján
  useEffect(() => {
    setLoading(true);
    setError('');
    setPost(null);

    fetch(`${API_BASE_URL}/blog/${encodeURIComponent(slug)}`)
      .then(res => {
        if (res.status === 404) {
          throw new Error('nincs-ilyen');
        }
        if (!res.ok) {
          throw new Error('hibas-valasz');
        }
        return res.json();
      })
      .then(data => setPost(data))
      .catch(err => {
        console.error('Hiba a bejegyzés betöltésekor:', err);
        if (err.message === 'nincs-ilyen') {
          setError(natEgy('Ez a bejegyzés nem található.'));
        } else {
          setError(natEgy('Nem sikerült betölteni a bejegyzést.'));
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  // Az oldal címe a bejegyzés címe lesz
  useEffect(() => {
    if (post) document.title = `${post.cim} | Potion Point`;
  }, [post]);

  return (
    <div className="blog-article-page">
      <Link to="/blog" className="blog-back-link">
        <ArrowLeft size={16} /> Vissza a bloghoz
      </Link>

      {loading && <div className="skeleton blog-article-skeleton" />}

      {error && (
        <div className="status-message">
          <strong>{error}</strong>
        </div>
      )}

      {post && (
        <article>
          <header className="blog-article-header">
            <h1>{post.cim}</h1>
            <div className="blog-article-meta">
              <span><Calendar size={15} /> {datumSzoveg(post.kozzetetel_ideje)}</span>
              {post.szerzo_nev && <span><User size={15} /> {post.szerzo_nev}</span>}
            </div>
          </header>

          {post.boritokep_url && (
            <img
              className="blog-article-cover"
              src={uploadUrl(post.boritokep_url)}
              alt=""
            />
          )}

          <MarkdownView markdown={post.tartalom} />
        </article>
      )}
    </div>
  );
}

export default BlogPost;
