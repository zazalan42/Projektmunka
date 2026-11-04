import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import { blogPosts } from '../data/blog-posts';
import './Blog.css';

// Blog oldal: DnD hangulatú bejegyzések, a szöveg a "Tovább olvasom" gombbal nyílik ki
function Blog() {
  const [nyitottId, setNyitottId] = useState(null);

  return (
    <div className="blog-page">
      <header className="page-intro">
        <h1>Alkímiai Blog</h1>
        <p>Receptek, útmutatók és kocsmai történetek kalandozóknak.</p>
      </header>

      <div className="blog-grid">
        {blogPosts.map(post => {
          const nyitva = nyitottId === post.id;
          return (
            <article key={post.id} className="blog-post">
              <span className="blog-post-tag">{post.cimke}</span>
              <h2>{post.cim}</h2>
              <p className="blog-post-excerpt">{post.kivonat}</p>

              {/* Kibontott szöveg */}
              {nyitva && <p className="blog-post-text">{post.szoveg}</p>}

              <div className="blog-post-meta">
                <span><Calendar size={14} /> {post.datum}</span>
                <span>Írta: {post.szerzo}</span>
              </div>

              <button
                className="blog-post-toggle"
                onClick={() => setNyitottId(nyitva ? null : post.id)}
                aria-expanded={nyitva}
              >
                {nyitva ? 'Összecsukom' : 'Tovább olvasom'}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default Blog;
