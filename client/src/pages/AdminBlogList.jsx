import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { natEgy } from '../utils/errors';
import './AdminProducts.css';
import './AdminAddProduct.css';
import './AdminBlogList.css';

// Admin blog lista: az összes bejegyzés (piszkozat is), szerkesztés és törlés
function AdminBlogList() {
  const { token } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Itt kérjük le a bejegyzéseket az adatbázisból
  const loadPosts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/blog`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Nem sikerült betölteni a bejegyzéseket.');
      setPosts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // Törlés megerősítéssel
  const handleDelete = async (post) => {
    if (!window.confirm('Biztosan törlöd ezt a bejegyzést?')) return;

    setError('');
    setMessage('');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/blog/${post.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Nem sikerült törölni a bejegyzést.');
      }
      setMessage(`„${post.cim}” törölve.`);
      loadPosts();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  // Dátum magyar formában
  const formatDate = (value) => {
    if (!value) return '-';
    return new Date(value).toLocaleString('hu-HU');
  };

  return (
    <div className="admin-products-view">
      <div className="admin-table-header">
        <div>
          <h3>Blogbejegyzések</h3>
          <p className="sub-text">Piszkozatok és közzétett bejegyzések egy helyen.</p>
        </div>
        <Link to="/admin/blog/uj" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Plus size={16} /> Új bejegyzés
        </Link>
      </div>

      {message && <div className="admin-success-alert">{message}</div>}
      {error && <div className="admin-error-box">{natEgy(error)}</div>}

      {loading && <p className="sub-text">Bejegyzések betöltése...</p>}

      {!loading && posts.length === 0 && !error && (
        <p className="sub-text">Még nincs bejegyzés. Írd meg az elsőt!</p>
      )}

      {posts.length > 0 && (
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>Cím</th>
              <th>Státusz</th>
              <th>Utolsó módosítás</th>
              <th>Műveletek</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td className="product-name-cell">
                  <strong>{post.cim}</strong>
                </td>
                <td>
                  <span className={post.statusz === 'kozzetett' ? 'blog-status published' : 'blog-status draft'}>
                    {post.statusz === 'kozzetett' ? 'Közzétett' : 'Piszkozat'}
                  </span>
                </td>
                <td>{formatDate(post.modositva)}</td>
                <td>
                  <div className="table-actions">
                    <Link to={`/admin/blog/${post.id}/szerkesztes`} className="table-edit-btn">
                      <Edit2 size={16} /> Szerkesztés
                    </Link>
                    <button className="table-edit-btn" onClick={() => handleDelete(post)} title="Törlés">
                      <Trash2 size={16} /> Törlés
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminBlogList;
