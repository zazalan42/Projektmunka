import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Plus, Trash2, ExternalLink, Calendar } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import { uploadUrl } from '../components/MarkdownView';
import { natEgy } from '../utils/errors';
import './AdminProducts.css';
import './AdminAddProduct.css';
import './AdminBlogList.css';

// Admin blog lista: az összes bejegyzés (piszkozat és közzétett), borítóképpel, dátummal, szerkesztéssel és törléssel
function AdminBlogList() {
  const { token, logout } = useContext(AuthContext);
  const { lang } = useThemeLang();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  const loadPosts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/blog`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.status === 401) logout();
      if (!res.ok) throw new Error(data.error || 'Nem sikerült betölteni a bejegyzéseket.');
      setPosts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, [token]);

  const handleDelete = async (post) => {
    if (!window.confirm(lang === 'en' ? 'Are you sure you want to delete this post?' : 'Biztosan törlöd ezt a bejegyzést?')) return;

    setError('');
    setMessage('');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/blog/${post.id}`, {
        method: 'DELETE',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) logout();
        throw new Error(data.error || 'Nem sikerült törölni a bejegyzést.');
      }
      setMessage(lang === 'en' ? `"${post.cim}" deleted.` : `„${post.cim}” törölve.`);
      loadPosts();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (value) => {
    if (!value) return '-';
    return new Date(value).toLocaleDateString(lang === 'en' ? 'en-US' : 'hu-HU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="admin-products-view">
      <div className="admin-table-header">
        <div>
          <h3>{lang === 'en' ? 'Blog CMS & Articles' : 'Blog CMS & Bejegyzések'}</h3>
          <p className="sub-text">
            {lang === 'en'
              ? 'Write, publish, and manage alchemy guides and articles.'
              : 'Írj, tegyél közzé és szerkessz alkímiai útmutatókat és cikkeket.'}
          </p>
        </div>
        <Link to="/admin/blog/uj" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Plus size={16} /> {lang === 'en' ? 'Write New Post' : 'Új bejegyzés írása'}
        </Link>
      </div>

      {message && <div className="admin-success-alert">{message}</div>}
      {error && <div className="admin-error-box" role="alert">{natEgy(error, lang)}</div>}

      {loading && <p className="sub-text">{lang === 'en' ? 'Loading posts...' : 'Bejegyzések betöltése...'}</p>}

      {!loading && posts.length === 0 && !error && (
        <p className="sub-text">{lang === 'en' ? 'No posts yet. Write the first one!' : 'Még nincs bejegyzés. Írd meg az elsőt!'}</p>
      )}

      {posts.length > 0 && (
        <div className="admin-table-scroll">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>{lang === 'en' ? 'Article' : 'Bejegyzés'}</th>
              <th>{lang === 'en' ? 'Status' : 'Státusz'}</th>
              <th>{lang === 'en' ? 'Published Date' : 'Közzététel dátuma'}</th>
              <th>{lang === 'en' ? 'Actions' : 'Műveletek'}</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td className="product-name-cell">
                  <div className="admin-blog-row-title">
                    {post.boritokep_url && (
                      <img
                        src={uploadUrl(post.boritokep_url)}
                        alt=""
                        className="admin-blog-mini-thumb"
                      />
                    )}
                    <div>
                      <strong>{post.cim}</strong>
                      {post.kivonat && <p className="admin-blog-mini-excerpt">{post.kivonat}</p>}
                    </div>
                  </div>
                </td>
                <td>
                  <span className={post.statusz === 'kozzetett' ? 'blog-status published' : 'blog-status draft'}>
                    {post.statusz === 'kozzetett'
                      ? lang === 'en'
                        ? 'Published'
                        : 'Közzétett'
                      : lang === 'en'
                        ? 'Draft'
                        : 'Piszkozat'}
                  </span>
                </td>
                <td>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--slate)' }}>
                    <Calendar size={14} /> {formatDate(post.kozzetetel_ideje || post.modositva)}
                  </span>
                </td>
                <td>
                  <div className="table-actions">
                    {post.statusz === 'kozzetett' && (
                      <Link to={`/blog/${post.slug}`} className="table-edit-btn" title={lang === 'en' ? 'View' : 'Megtekintés'}>
                        <ExternalLink size={15} /> {lang === 'en' ? 'View' : 'Megtekintés'}
                      </Link>
                    )}
                    <Link to={`/admin/blog/${post.id}/szerkesztes`} className="table-edit-btn">
                      <Edit2 size={15} /> {lang === 'en' ? 'Edit' : 'Szerkesztés'}
                    </Link>
                    <button type="button" className="table-edit-btn" onClick={() => handleDelete(post)} title={lang === 'en' ? 'Delete' : 'Törlés'}>
                      <Trash2 size={15} /> {lang === 'en' ? 'Delete' : 'Törlés'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}

export default AdminBlogList;
