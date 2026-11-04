import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar } from 'lucide-react';
import './BlogCard.css';

// Blog doboz a főoldalra: a legfrissebb két bejegyzés az adatbázisból
function BlogCard() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Itt kérjük le a bejegyzéseket, és csak az első kettőt tartjuk meg
  useEffect(() => {
    fetch(`${API_BASE_URL}/blog`)
      .then(res => res.json())
      .then(data => setPosts(Array.isArray(data) ? data.slice(0, 2) : []))
      .catch(err => console.error('Hiba a blog betöltésekor:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="blog-box-wrapper" id="blog">
      <div className="box-header">
        <div className="box-title-group">
          <BookOpen className="gold-icon" size={22} />
          <h3>Alkímiai Blog & Útmutatók</h3>
        </div>
      </div>

      <div className="blog-posts-list">
        {loading && <div className="skeleton blog-item-skeleton" />}

        {!loading && posts.length === 0 && (
          <p className="blog-item-desc">Még nincs közzétett bejegyzés.</p>
        )}

        {posts.map(post => (
          <Link key={post.id} to={`/blog/${post.slug}`} className="blog-item-link">
            <article className="blog-item-card">
              <h4 className="blog-item-title">{post.cim}</h4>
              <p className="blog-item-desc">{post.kivonat}</p>
              <div className="blog-item-meta">
                <span>
                  <Calendar size={13} />{' '}
                  {post.kozzetetel_ideje ? new Date(post.kozzetetel_ideje).toLocaleDateString('hu-HU') : ''}
                </span>
                {post.szerzo_nev && <span>Írta: {post.szerzo_nev}</span>}
              </div>
            </article>
          </Link>
        ))}
      </div>

      <Link to="/blog" className="btn-secondary blog-more-btn">Összes bejegyzés</Link>
    </div>
  );
}

export default BlogCard;
