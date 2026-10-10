import React from 'react';
import { BookOpen, Calendar } from 'lucide-react';
import './BlogCard.css';

// Blog kártya komponens a főoldalra (Ricsi vázlata: "Blog")
function BlogCard() {
  const blogPosts = [
    {
      id: 1,
      cim: 'Hogyan főzzünk tökéletes manafőzetet teliholdkor?',
      kivonat: 'A telihold hatása az éteri kristályok oldódási sebességére. Tippek tapasztalt boszorkányoktól.',
      datum: '2026. október 8.',
      szerzo: 'Arch-Mágus Zalán'
    },
    {
      id: 2,
      cim: 'Sárkánypikkely olajozás: Az acélvért karbantartása',
      kivonat: 'Miért ne használjunk soha közönséges napraforgóolajat a lovagi vért ápolásához.',
      datum: '2026. október 4.',
      szerzo: 'Boti a Kovácsmester'
    }
  ];

  return (
    <div className="blog-box-wrapper" id="blog">
      <div className="box-header">
        <div className="box-title-group">
          <BookOpen className="gold-icon" size={22} />
          <h3>Alkímiai Blog & Útmutatók</h3>
        </div>
      </div>

      <div className="blog-posts-list">
        {blogPosts.map(post => (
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
    </div>
  );
}

export default BlogCard;
