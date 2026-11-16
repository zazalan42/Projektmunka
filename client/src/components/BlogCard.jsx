import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight, Sparkles } from 'lucide-react';
import { useThemeLang } from '../context/ThemeLangContext';
import { uploadUrl } from './MarkdownView';
import './BlogCard.css';

const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80';

// Főoldali Blog szekció: a legfrissebb 3 közzétett bejegyzés prémium üveghatású kártyákon
function BlogCard() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { lang } = useThemeLang();

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetch(`${API_BASE_URL}/blog`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setPosts(Array.isArray(data) ? data.slice(0, 3) : []))
      .catch((err) => console.error('Hiba a blog betöltésekor:', err))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString(lang === 'en' ? 'en-US' : 'hu-HU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <section className="home-blog-section" id="blog">
      <div className="home-blog-head">
        <div>
          <span className="home-blog-eyebrow">
            <Sparkles size={13} /> {lang === 'en' ? 'Alchemist Journal' : 'Alkímiai Folyóirat'}
          </span>
          <h2>{lang === 'en' ? 'Stories & Brewing Guides' : 'Alkímiai Blog & Útmutatók'}</h2>
        </div>

        <Link to="/blog" className="home-blog-view-all">
          <span>{lang === 'en' ? 'All Articles' : 'Összes bejegyzés'}</span>
          <ArrowRight size={16} />
        </Link>
      </div>

      {loading ? (
        <div className="home-blog-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton home-blog-skeleton" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <p className="home-blog-empty">
          {lang === 'en' ? 'No published articles yet.' : 'Még nincs közzétett bejegyzés.'}
        </p>
      ) : (
        <div className="home-blog-grid">
          {posts.map((post) => (
            <article key={post.id} className="home-blog-card backdrop-blur-xl transition-all duration-300 ease-in-out">
              <Link to={`/blog/${post.slug}`} className="home-blog-card-link">
                <div className="home-blog-cover-wrap">
                  <img
                    src={post.boritokep_url ? uploadUrl(post.boritokep_url) : FALLBACK_COVER}
                    alt=""
                    className="home-blog-cover"
                    loading="lazy"
                  />
                  {post.kozzetetel_ideje && (
                    <span className="home-blog-date-pill">
                      <Calendar size={12} /> {formatDate(post.kozzetetel_ideje)}
                    </span>
                  )}
                </div>

                <div className="home-blog-body">
                  <h4 className="home-blog-title">{post.cim}</h4>
                  <p className="home-blog-excerpt">{post.kivonat}</p>
                  <span className="home-blog-readmore">
                    <span>{lang === 'en' ? 'Read article' : 'Tovább olvasom'}</span>
                    <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default BlogCard;
