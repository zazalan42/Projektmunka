import React, { useState, useEffect, useContext } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Edit2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import { natEgy } from '../utils/errors';
import { API_BASE_URL } from '../utils/admin-api';
import { uploadUrl, formatDatum } from '../utils/blog-format';
import MarkdownView from '../components/MarkdownView';
import './BlogPost.css';

// Egy blogbejegyzés teljes olvasó oldala
function BlogPost() {
  const { slug } = useParams();
  const { isAdmin } = useContext(AuthContext);
  const { lang } = useThemeLang();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(''); // 'nincs-ilyen' | 'hibas-valasz'

  useEffect(() => {
    // Ha közben másik bejegyzésre lépünk, a régi (lassabb) válasz már ne írja felül az újat
    let aktiv = true;
    setLoading(true);
    setError('');
    setPost(null);

    fetch(`${API_BASE_URL}/blog/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (res.status === 404) throw new Error('nincs-ilyen');
        if (!res.ok) throw new Error('hibas-valasz');
        return res.json();
      })
      .then((data) => {
        if (aktiv) setPost(data);
      })
      .catch((err) => {
        if (aktiv) setError(err.message === 'nincs-ilyen' ? 'nincs-ilyen' : 'hibas-valasz');
      })
      .finally(() => {
        if (aktiv) setLoading(false);
      });

    return () => { aktiv = false; };
  }, [slug]);

  useEffect(() => {
    if (post) document.title = `${post.cim} | Potion Point`;
  }, [post]);

  return (
    <div className="blog-article-page">
      <div className="blog-article-topbar">
        <Link to="/blog" className="blog-back-link">
          <ArrowLeft size={16} /> {lang === 'en' ? 'Back to Journal' : 'Vissza a bloghoz'}
        </Link>

        {isAdmin && post && (
          <Link to={`/admin/blog/${post.id}/szerkesztes`} className="blog-edit-pill">
            <Edit2 size={14} /> {lang === 'en' ? 'Edit Post' : 'Cikk szerkesztése'}
          </Link>
        )}
      </div>

      {loading && <div className="skeleton blog-article-skeleton" />}

      {error && (
        <div className="status-message">
          <strong>
            {natEgy(
              error === 'nincs-ilyen'
                ? (lang === 'en' ? 'This post could not be found.' : 'Ez a bejegyzés nem található.')
                : (lang === 'en' ? 'Could not load the post.' : 'Nem sikerült betölteni a bejegyzést.'),
              lang
            )}
          </strong>
        </div>
      )}

      {post && (
        <article className="blog-article-card backdrop-blur-xl">
          <header className="blog-article-header">
            <div className="blog-article-meta">
              {post.kozzetetel_ideje && (
                <span>
                  <Calendar size={15} /> {formatDatum(post.kozzetetel_ideje, lang, 'long')}
                </span>
              )}
              {post.szerzo_nev && (
                <span>
                  <User size={15} /> {post.szerzo_nev}
                </span>
              )}
            </div>
            <h1>{post.cim}</h1>
            {post.kivonat && <p className="blog-article-lead">{post.kivonat}</p>}
          </header>

          {post.boritokep_url && (
            <img
              className="blog-article-cover"
              src={uploadUrl(post.boritokep_url)}
              alt=""
            />
          )}

          <div className="blog-article-content">
            <MarkdownView markdown={post.tartalom} />
          </div>
        </article>
      )}
    </div>
  );
}

export default BlogPost;
