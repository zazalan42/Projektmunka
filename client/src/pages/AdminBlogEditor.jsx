import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Bold,
  Italic,
  Heading,
  List,
  Quote,
  Code,
  Link as LinkIcon,
  Image as ImageIcon,
  Calendar,
  Sparkles,
  Upload,
  Trash2,
  Send,
  Save,
  ArrowLeft,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import MarkdownView, { uploadUrl } from '../components/MarkdownView';
import { wrapSelection, insertAtCursor, prefixLines } from '../utils/markdown-edit';
import { natEgy } from '../utils/errors';
import './AdminAddProduct.css';
import './AdminBlogEditor.css';

// Gyors borítókép javaslatok egy kattintással
const PRESET_COVERS = [
  {
    label: 'Misztikus Labor',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Aranyló Olajok',
    url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Rubin Elixír',
    url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Csillagos Éj',
    url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1000&q=80',
  },
];

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

// Admin blog szerkesztő: Cím, Dátum, Borítókép URL, Kivonat és Formázott Szöveg (Rich Text / Markdown) + Élő előnézet
function AdminBlogEditor() {
  const { token, logout } = useContext(AuthContext);
  const { lang } = useThemeLang();
  const navigate = useNavigate();
  const { id } = useParams();

  const [cim, setCim] = useState('');
  const [datum, setDatum] = useState(todayIsoDate());
  const [kivonat, setKivonat] = useState('');
  const [tartalom, setTartalom] = useState('');
  const [boritokep, setBoritokep] = useState('');
  const [statusz, setStatusz] = useState('kozzetett');

  const [loadingPost, setLoadingPost] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const textareaRef = useRef(null);
  const imageInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Módosításnál betöltjük a bejegyzést
  useEffect(() => {
    if (!id) return;

    setLoadingPost(true);
    fetch(`${API_BASE_URL}/admin/blog/${id}`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.status === 401) logout();
        if (!res.ok) throw new Error(data.error || 'Nem sikerült betölteni a bejegyzést.');
        setCim(data.cim || '');
        setKivonat(data.kivonat || '');
        setTartalom(data.tartalom || '');
        setBoritokep(data.boritokep_url || '');
        setStatusz(data.statusz === 'piszkozat' ? 'piszkozat' : 'kozzetett');
        if (data.kozzetetel_ideje) {
          setDatum(new Date(data.kozzetetel_ideje).toISOString().slice(0, 10));
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingPost(false));
  }, [id, token]);

  const applyEdit = (result) => {
    setTartalom(result.text);
    requestAnimationFrame(() => {
      const ta = textareaRef.current;
      if (!ta) return;
      ta.focus();
      ta.setSelectionRange(result.selectionStart, result.selectionEnd);
    });
  };

  const handleWrap = (before, after, placeholder) => {
    const ta = textareaRef.current;
    applyEdit(wrapSelection(tartalom, ta.selectionStart, ta.selectionEnd, before, after, placeholder));
  };

  const handlePrefix = (prefix) => {
    const ta = textareaRef.current;
    applyEdit(prefixLines(tartalom, ta.selectionStart, ta.selectionEnd, prefix));
  };

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('kep', file);

    const res = await fetch(`${API_BASE_URL}/admin/blog/upload`, {
      method: 'POST',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) logout();
    if (!res.ok) throw new Error(data.error || 'Nem sikerült feltölteni a képet.');
    return data.url;
  };

  const uploadAndInsert = async (file) => {
    const ta = textareaRef.current;
    const pozicio = ta.selectionStart;

    setError('');
    setUploadStatus('Kép feltöltése...');
    setUploading(true);
    try {
      const url = await uploadImage(file);
      const jelenlegiSzoveg = ta.value;
      const helyesPozicio = Math.min(pozicio, jelenlegiSzoveg.length);
      applyEdit(insertAtCursor(jelenlegiSzoveg, helyesPozicio, `![kép](${url})`));
      setUploadStatus('Kép feltöltve.');
      setTimeout(() => setUploadStatus(''), 2500);
    } catch (err) {
      setUploadStatus('');
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) uploadAndInsert(file);
  };

  const handleDragOver = (e) => {
    if (e.dataTransfer.types.includes('Files')) {
      e.preventDefault();
    }
  };

  const handleDrop = (e) => {
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;

    e.preventDefault();
    const image = files.find((f) => f.type.startsWith('image/'));
    if (!image) {
      setError('Csak képfájlt lehet a szövegbe húzni.');
      return;
    }
    uploadAndInsert(image);
  };

  const handlePaste = (e) => {
    const files = Array.from(e.clipboardData.files);
    const image = files.find((f) => f.type.startsWith('image/'));
    if (!image) return;

    e.preventDefault();
    uploadAndInsert(image);
  };

  const handleCoverFileChange = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    setUploadStatus('Borítókép feltöltése...');
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setBoritokep(url);
      setUploadStatus('Borítókép feltöltve.');
      setTimeout(() => setUploadStatus(''), 2500);
    } catch (err) {
      setUploadStatus('');
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // Mentés a megadott státusszal (új: POST, módosítás: PUT)
  const save = async (mentesiStatusz) => {
    setError('');

    if (cim.trim() === '') {
      setError('A cím kitöltése kötelező.');
      return;
    }
    if (tartalom.trim() === '') {
      setError('A tartalom kitöltése kötelező.');
      return;
    }
    const kep = boritokep.trim();
    // A szerverrel egyezően csak feltöltött kép (/uploads/) vagy https:// cím fogadható el
    if (kep !== '' && !kep.startsWith('/uploads/') && !kep.startsWith('https://')) {
      setError(
        lang === 'en'
          ? 'The cover image must be an uploaded image or an https:// address.'
          : 'A borítókép csak feltöltött kép vagy https:// cím lehet.'
      );
      return;
    }

    setSaving(true);
    try {
      const url = id ? `${API_BASE_URL}/admin/blog/${id}` : `${API_BASE_URL}/admin/blog`;
      const res = await fetch(url, {
        method: id ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          cim: cim.trim(),
          kivonat: kivonat.trim(),
          tartalom,
          boritokep_url: kep === '' ? null : kep,
          statusz: mentesiStatusz,
          kozzetetel_ideje: datum ? new Date(datum).toISOString() : new Date().toISOString(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) logout();
      if (!res.ok) throw new Error(data.error || 'Hiba a bejegyzés mentésekor.');

      navigate('/admin/blog');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const handlePublishSubmit = (e) => {
    e.preventDefault();
    setStatusz('kozzetett');
    save('kozzetett');
  };

  const handleSaveDraft = () => {
    setStatusz('piszkozat');
    save('piszkozat');
  };

  if (loadingPost) {
    return <p className="sub-text">Bejegyzés betöltése...</p>;
  }

  const mukodik = saving || uploading;

  return (
    <div className="blog-editor">
      <div className="blog-editor-top">
        <div>
          <Link to="/admin/blog" className="blog-editor-back">
            <ArrowLeft size={15} /> {lang === 'en' ? 'Back to Posts' : 'Vissza a bejegyzésekhez'}
          </Link>
          <h3>
            {id
              ? lang === 'en'
                ? 'Edit Blog Post'
                : 'Bejegyzés szerkesztése'
              : lang === 'en'
                ? 'Write & Publish New Blog Post'
                : 'Új blogbejegyzés írása és közzététele'}
          </h3>
          <p className="sub-text">
            {lang === 'en'
              ? 'Fill in the title, publication date, cover image URL, and formatted content.'
              : 'Add meg a címet, a dátumot, a borítókép URL-jét és a formázott tartalmat.'}
          </p>
        </div>
      </div>

      {error && <div className="admin-error-box" role="alert">{natEgy(error, lang)}</div>}

      <form onSubmit={handlePublishSubmit} className="blog-editor-form">
        {/* 1. sor: Cím + Dátum */}
        <div className="blog-meta-grid">
          <div className="blog-field">
            <label htmlFor="blog-cim">{lang === 'en' ? 'Post Title *' : 'Bejegyzés Címe *'}</label>
            <input
              id="blog-cim"
              type="text"
              maxLength={150}
              placeholder={lang === 'en' ? 'e.g. Secrets of Moonflower Brewing' : 'pl. A holdfű főzésének titkai'}
              value={cim}
              onChange={(e) => setCim(e.target.value)}
              required
            />
          </div>

          <div className="blog-field">
            <label htmlFor="blog-datum">
              <Calendar size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }} />
              {lang === 'en' ? 'Publication Date' : 'Közzététel Dátuma'}
            </label>
            <input
              id="blog-datum"
              type="date"
              value={datum}
              onChange={(e) => setDatum(e.target.value)}
            />
          </div>
        </div>

        {/* 2. sor: Borítókép URL + Gyorsválasztók */}
        <div className="blog-field">
          <label htmlFor="blog-borito">{lang === 'en' ? 'Cover Image URL' : 'Borítókép URL'}</label>
          <div className="blog-cover-row">
            <input
              id="blog-borito"
              type="text"
              placeholder="https://images.unsplash.com/..."
              value={boritokep}
              onChange={(e) => setBoritokep(e.target.value)}
            />
            <button type="button" className="blog-small-btn" onClick={() => coverInputRef.current.click()}>
              <Upload size={14} /> {lang === 'en' ? 'Upload' : 'Feltöltés'}
            </button>
            {boritokep && (
              <button type="button" className="blog-small-btn" onClick={() => setBoritokep('')}>
                <Trash2 size={14} /> {lang === 'en' ? 'Clear' : 'Törlés'}
              </button>
            )}
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleCoverFileChange}
            />
          </div>

          {/* Gyors minta borítóképek */}
          <div className="blog-preset-covers">
            <span className="preset-label">
              <Sparkles size={12} /> {lang === 'en' ? 'Quick cover presets:' : 'Gyors borítókép választás:'}
            </span>
            {PRESET_COVERS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={`preset-cover-chip ${boritokep === preset.url ? 'active' : ''}`}
                onClick={() => setBoritokep(preset.url)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {boritokep && (
            <img className="blog-cover-thumb" src={uploadUrl(boritokep)} alt="Borítókép előnézete" />
          )}
        </div>

        {/* 3. sor: Rövid kivonat */}
        <div className="blog-field">
          <label htmlFor="blog-kivonat">
            {lang === 'en'
              ? 'Short Excerpt (optional — auto-generated if left blank)'
              : 'Rövid kivonat (opcionális — ha üresen hagyod, automatikusan elkészül)'}
          </label>
          <textarea
            id="blog-kivonat"
            rows={2}
            maxLength={300}
            placeholder={
              lang === 'en'
                ? 'A concise 1–2 sentence teaser displayed on blog cards...'
                : 'Rövid, 1–2 mondatos kedvcsináló a kártyákhoz...'
            }
            value={kivonat}
            onChange={(e) => setKivonat(e.target.value)}
          />
        </div>

        {/* 4. sor: Formázott tartalom (Rich Text / Markdown) + Élő előnézet */}
        <div className="blog-editor-panes">
          <div className="blog-editor-pane">
            <div className="blog-toolbar">
              <button type="button" title="Félkövér" aria-label="Félkövér" onClick={() => handleWrap('**', '**', 'félkövér')}>
                <Bold size={16} />
              </button>
              <button type="button" title="Dőlt" aria-label="Dőlt" onClick={() => handleWrap('*', '*', 'dőlt')}>
                <Italic size={16} />
              </button>
              <button type="button" title="Alcím" aria-label="Cím" onClick={() => handlePrefix('## ')}>
                <Heading size={16} />
              </button>
              <button type="button" title="Lista" aria-label="Lista" onClick={() => handlePrefix('- ')}>
                <List size={16} />
              </button>
              <button type="button" title="Idézet" aria-label="Idézet" onClick={() => handlePrefix('> ')}>
                <Quote size={16} />
              </button>
              <button type="button" title="Kód" aria-label="Kód" onClick={() => handleWrap('`', '`', 'kód')}>
                <Code size={16} />
              </button>
              <button type="button" title="Hivatkozás" aria-label="Hivatkozás" onClick={() => handleWrap('[', '](https://)', 'hivatkozás szövege')}>
                <LinkIcon size={16} />
              </button>
              <button type="button" title="Kép feltöltése" aria-label="Kép feltöltése" onClick={() => imageInputRef.current.click()}>
                <ImageIcon size={16} />
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleImageFileChange}
              />
              {uploadStatus && <span className="blog-upload-status">{uploadStatus}</span>}
            </div>

            <textarea
              ref={textareaRef}
              className="blog-markdown-input"
              aria-label="Bejegyzés tartalma"
              placeholder={'## Alcím\n\nÍrd ide a bejegyzés szövegét. Használhatsz **félkövér**, *dőlt* kiemelést, listákat és idézeteket is.'}
              value={tartalom}
              onChange={(e) => setTartalom(e.target.value)}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onPaste={handlePaste}
              required
            />
          </div>

          <div className="blog-editor-pane">
            <div className="blog-preview-title">
              {lang === 'en' ? 'Live Article Preview' : 'Élő cikk előnézet'}
            </div>
            <div className="blog-preview">
              {tartalom.trim() === '' ? (
                <p className="sub-text">
                  {lang === 'en' ? 'Your formatted article preview will appear here.' : 'Itt jelenik meg a formázott cikk előnézete.'}
                </p>
              ) : (
                <MarkdownView markdown={tartalom} />
              )}
            </div>
          </div>
        </div>

        {/* Műveleti gombok */}
        <div className="blog-editor-actions">
          <button type="submit" className="btn-primary blog-publish-btn" disabled={mukodik}>
            <Send size={16} />
            <span>
              {saving
                ? lang === 'en'
                  ? 'Publishing...'
                  : 'Közzététel...'
                : lang === 'en'
                  ? 'Publish Blog Post'
                  : 'Bejegyzés Közzététele'}
            </span>
          </button>

          <button type="button" className="blog-small-btn" onClick={handleSaveDraft} disabled={mukodik}>
            <Save size={15} />
            <span>{lang === 'en' ? 'Save as Draft' : 'Mentés piszkozatként'}</span>
          </button>

          <button type="button" className="blog-small-btn" onClick={() => navigate('/admin/blog')}>
            {lang === 'en' ? 'Cancel' : 'Mégse'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminBlogEditor;
