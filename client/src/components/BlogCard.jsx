import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar } from 'lucide-react';
import { blogPosts } from '../data/blog-posts';
import './BlogCard.css';

// Blog doboz a főoldalra: a legfrissebb két bejegyzés
function BlogCard() {
  const legfrissebbek = blogPosts.slice(0, 2);

  return (
    <div className="blog-box-wrapper" id="blog">
      <div className="box-header">
        <div className="box-title-group">
          <BookOpen className="gold-icon" size={22} />
          <h3>Alkímiai Blog & Útmutatók</h3>
        </div>
      </div>

      <div className="blog-posts-list">
        {legfrissebbek.map(post => (
          <article key={post.id} className="blog-item-card">
            <h4 className="blog-item-title">{post.cim}</h4>
            <p className="blog-item-desc">{post.kivonat}</p>
            <div className="blog-item-meta">
              <span><Calendar size={13} /> {post.datum}</span>
              <span>Írta: {post.szerzo}</span>
            </div>
          </article>
        ))}
      </div>

      <Link to="/blog" className="btn-secondary blog-more-btn">Összes bejegyzés</Link>
    </div>
  );
}

export default BlogCard;
