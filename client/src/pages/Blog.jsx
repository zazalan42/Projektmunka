import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight, Sparkles, PenSquare } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import { uploadUrl } from '../components/MarkdownView';
import './Blog.css';

const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80';

// Dedikált Blog oldal: prémium üveghatású (glassmorphism) kiemelt cikk + kártyarács
function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useContext(AuthContext);
  const { lang } = useThemeLang();

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetch(`${API_BASE_URL}/blog`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setPosts(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Hiba a bejegyzések betöltésekor:', err))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (datum) => {
    if (!datum) return '';
    return new Date(datum).toLocaleDateString(lang === 'en' ? 'en-US' : 'hu-HU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const featuredPost = posts[0] || null;
  const remainingPosts = posts.slice(1);

  return (
    <div className="blog-page">
      <header className="blog-page-hero">
        <div>
          <span className="blog-eyebrow">
            <Sparkles size={13} /> {lang === 'en' ? 'Alchemist Journal' : 'Alkímiai Folyóirat'}
          </span>
          <h1>{lang === 'en' ? 'The Alchemist Chronicles.' : 'Alkímiai Blog & Tudástár.'}</h1>
          <p>
            {lang === 'en'
              ? 'Master recipes, field guides, and tavern tales crafted for modern adventurers.'
              : 'Mesterreceptek, terepi útmutatók és műhelytitkok kalandozóknak.'}
          </p>
        </div>

        {isAdmin && (
          <Link to="/admin/blog/uj" className="btn-primary blog-admin-new-btn">
            <PenSquare size={16} />
            <span>{lang === 'en' ? 'Write New Post' : 'Új bejegyzés írása'}</span>
          </Link>
        )}
      </header>

      {loading && (
        <div className="blog-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton blog-skeleton" />
          ))}
        </div>
      )}

      {!loading && posts.length === 0 && (
        <div className="status-message">
          <strong>{lang === 'en' ? 'No published posts yet.' : 'Még nincs közzétett bejegyzés.'}</strong>
        </div>
      )}

      {/* Kiemelt legfrissebb cikk nagy üvegkártyán */}
      {!loading && featuredPost && (
        <article className="blog-featured-card backdrop-blur-xl transition-all duration-300 ease-in-out">
          <Link to={`/blog/${featuredPost.slug}`} className="blog-featured-link">
            <div className="blog-featured-cover-wrap">
              <img
                className="blog-featured-cover"
                src={featuredPost.boritokep_url ? uploadUrl(featuredPost.boritokep_url) : FALLBACK_COVER}
                alt=""
              />
              <span className="blog-featured-badge">
                {lang === 'en' ? 'Featured Story' : 'Legfrissebb írás'}
              </span>
            </div>

            <div className="blog-featured-content">
              <div className="blog-post-meta">
                {featuredPost.kozzetetel_ideje && (
                  <span>
                    <Calendar size={14} /> {formatDate(featuredPost.kozzetetel_ideje)}
                  </span>
                )}
                {featuredPost.szerzo_nev && (
                  <span>
                    <User size={14} /> {featuredPost.szerzo_nev}
                  </span>
                )}
              </div>

              <h2>{featuredPost.cim}</h2>
              {featuredPost.kivonat && <p className="blog-featured-excerpt">{featuredPost.kivonat}</p>}

              <span className="blog-post-more">
                <span>{lang === 'en' ? 'Read full article' : 'Cikk elolvasása'}</span>
                <ArrowRight size={16} />
              </span>
            </div>
          </Link>
        </article>
      )}

      {/* További bejegyzések rácsa */}
      {!loading && remainingPosts.length > 0 && (
        <div className="blog-grid">
          {remainingPosts.map((post) => (
            <article key={post.id} className="blog-post backdrop-blur-xl transition-all duration-300 ease-in-out">
              <Link to={`/blog/${post.slug}`} className="blog-post-link">
                <div className="blog-post-cover-wrap">
                  <img
                    className="blog-post-cover"
                    src={post.boritokep_url ? uploadUrl(post.boritokep_url) : FALLBACK_COVER}
                    alt=""
                    loading="lazy"
                  />
                </div>
                <div className="blog-post-body">
                  <div className="blog-post-meta">
                    {post.kozzetetel_ideje && (
                      <span>
                        <Calendar size={14} /> {formatDate(post.kozzetetel_ideje)}
                      </span>
                    )}
                    {post.szerzo_nev && (
                      <span>
                        <User size={14} /> {post.szerzo_nev}
                      </span>
                    )}
                  </div>
                  <h2>{post.cim}</h2>
                  {post.kivonat && <p className="blog-post-excerpt">{post.kivonat}</p>}
                  <span className="blog-post-more">
                    <span>{lang === 'en' ? 'Read article' : 'Tovább olvasom'}</span>
                    <ArrowRight size={15} />
                  </span>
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
