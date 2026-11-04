import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Bold, Italic, Heading, List, Quote, Code, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import MarkdownView, { uploadUrl } from '../components/MarkdownView';
import { wrapSelection, insertAtCursor, prefixLines } from '../utils/markdown-edit';
import { natEgy } from '../utils/errors';
import './AdminAddProduct.css';
import './AdminBlogEditor.css';

// Admin blog szerkesztő: Markdown szövegmező eszköztárral, képfeltöltéssel és élő előnézettel
function AdminBlogEditor() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const { id } = useParams(); // ha van id, akkor módosítás, különben új bejegyzés

  const [cim, setCim] = useState('');
  const [kivonat, setKivonat] = useState('');
  const [tartalom, setTartalom] = useState('');
  const [boritokep, setBoritokep] = useState('');
  const [statusz, setStatusz] = useState('piszkozat');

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
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Nem sikerült betölteni a bejegyzést.');
        setCim(data.cim || '');
        setKivonat(data.kivonat || '');
        setTartalom(data.tartalom || '');
        setBoritokep(data.boritokep_url || '');
        setStatusz(data.statusz === 'kozzetett' ? 'kozzetett' : 'piszkozat');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingPost(false));
  }, [id]);

  // Új szöveg beállítása, majd a kijelölés visszaállítása a szövegmezőben.
  // A kijelölést csak a frissítés után lehet beállítani, ezért kell a requestAnimationFrame.
  const applyEdit = (result) => {
    setTartalom(result.text);
    requestAnimationFrame(() => {
      const ta = textareaRef.current;
      if (!ta) return;
      ta.focus();
      ta.setSelectionRange(result.selectionStart, result.selectionEnd);
    });
  };

  // Eszköztár gombok: a szövegmező jelenlegi kijelölését használják
  const handleWrap = (before, after, placeholder) => {
    const ta = textareaRef.current;
    applyEdit(wrapSelection(tartalom, ta.selectionStart, ta.selectionEnd, before, after, placeholder));
  };

  const handlePrefix = (prefix) => {
    const ta = textareaRef.current;
    applyEdit(prefixLines(tartalom, ta.selectionStart, ta.selectionEnd, prefix));
  };

  // Kép feltöltése a szerverre, a kész útvonalat adja vissza (pl. /uploads/kep.png)
  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('kep', file);

    const res = await fetch(`${API_BASE_URL}/admin/blog/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Nem sikerült feltölteni a képet.');
    return data.url;
  };

  // Kép feltöltése és beszúrása a szövegbe a kurzor helyére
  const uploadAndInsert = async (file) => {
    const ta = textareaRef.current;
    const pozicio = ta.selectionStart; // a kurzor helye a feltöltés indulásakor

    setError('');
    setUploadStatus('Kép feltöltése...');
    setUploading(true);
    try {
      const url = await uploadImage(file);
      // A feltöltés alatt a szöveg változhatott, ezért a szövegmező mostani tartalmából dolgozunk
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

  // Fájlválasztó a Kép gombhoz
  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // hogy ugyanazt a fájlt újra ki lehessen választani
    if (file) uploadAndInsert(file);
  };

  // Kép áthúzása a szövegmezőre
  const handleDragOver = (e) => {
    // Fájl húzásakor engedélyezni kell az ejtést, különben a böngésző megnyitja a fájlt
    if (e.dataTransfer.types.includes('Files')) {
      e.preventDefault();
    }
  };

  const handleDrop = (e) => {
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return; // sima szöveg húzása: a böngésző kezeli

    // Fájlt ejtettek: a böngésző alapból megnyitná, ezt megakadályozzuk
    e.preventDefault();
    const image = files.find((f) => f.type.startsWith('image/'));
    if (!image) {
      setError('Csak képfájlt lehet a szövegbe húzni.');
      return;
    }
    uploadAndInsert(image);
  };

  // Kép beillesztése a vágólapról (sima szöveget a böngésző illeszt be)
  const handlePaste = (e) => {
    const files = Array.from(e.clipboardData.files);
    const image = files.find((f) => f.type.startsWith('image/'));
    if (!image) return;

    e.preventDefault();
    uploadAndInsert(image);
  };

  // Borítókép feltöltése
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

    // Kliens oldali ellenőrzés mentés előtt
    if (cim.trim() === '') {
      setError('A cím kitöltése kötelező.');
      return;
    }
    if (tartalom.trim() === '') {
      setError('A tartalom kitöltése kötelező.');
      return;
    }
    const kep = boritokep.trim();
    if (kep !== '' && !kep.startsWith('/uploads/') && !kep.startsWith('https://')) {
      setError('A borítókép csak feltöltött kép vagy https:// cím lehet.');
      return;
    }

    setSaving(true);
    try {
      const url = id ? `${API_BASE_URL}/admin/blog/${id}` : `${API_BASE_URL}/admin/blog`;
      const res = await fetch(url, {
        method: id ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          cim: cim.trim(),
          kivonat: kivonat.trim(),
          tartalom,
          boritokep_url: kep === '' ? null : kep,
          statusz: mentesiStatusz
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Hiba a bejegyzés mentésekor.');

      navigate('/admin/blog');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  // "Mentés": a kiválasztott státusszal
  const handleSave = (e) => {
    e.preventDefault();
    save(statusz);
  };

  // "Közzététel": a státuszt közzétettre állítja és ment
  const handlePublish = () => {
    setStatusz('kozzetett');
    save('kozzetett');
  };

  if (loadingPost) {
    return <p className="sub-text">Bejegyzés betöltése...</p>;
  }

  // Mentés vagy feltöltés közben a gombok le vannak tiltva
  const mukodik = saving || uploading;

  return (
    <div className="blog-editor">
      <h3>{id ? 'Bejegyzés szerkesztése' : 'Új bejegyzés'}</h3>
      <p className="sub-text">Írd meg a bejegyzést Markdown formátumban, jobbra az élő előnézetet látod.</p>

      {error && <div className="admin-error-box">{natEgy(error)}</div>}

      <form onSubmit={handleSave} className="blog-editor-form">
        {/* Metaadatok */}
        <div className="blog-field">
          <label htmlFor="blog-cim">Cím</label>
          <input
            id="blog-cim"
            type="text"
            maxLength={150}
            placeholder="pl. Hogyan főzzünk manaitalt?"
            value={cim}
            onChange={(e) => setCim(e.target.value)}
          />
        </div>

        <div className="blog-field">
          <label htmlFor="blog-kivonat">Kivonat (rövid ismertető a listához)</label>
          <textarea
            id="blog-kivonat"
            rows={2}
            maxLength={300}
            value={kivonat}
            onChange={(e) => setKivonat(e.target.value)}
          />
        </div>

        <div className="blog-field">
          <label htmlFor="blog-borito">Borítókép</label>
          <div className="blog-cover-row">
            <input
              id="blog-borito"
              type="text"
              placeholder="Töltsd fel a gombbal, vagy írj be egy https:// címet"
              value={boritokep}
              onChange={(e) => setBoritokep(e.target.value)}
            />
            <button type="button" className="blog-small-btn" onClick={() => coverInputRef.current.click()}>
              Feltöltés
            </button>
            {boritokep && (
              <button type="button" className="blog-small-btn" onClick={() => setBoritokep('')}>
                Törlés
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
          {boritokep && (
            <img className="blog-cover-thumb" src={uploadUrl(boritokep)} alt="Borítókép előnézete" />
          )}
        </div>

        <div className="blog-field blog-status-row">
          <label htmlFor="blog-statusz">Státusz</label>
          <select id="blog-statusz" value={statusz} onChange={(e) => setStatusz(e.target.value)}>
            <option value="piszkozat">Piszkozat</option>
            <option value="kozzetett">Közzétett</option>
          </select>
          <button type="button" className="blog-small-btn" onClick={handlePublish} disabled={mukodik}>
            Közzététel
          </button>
        </div>

        {/* Szerkesztő és előnézet */}
        <div className="blog-editor-panes">
          <div className="blog-editor-pane">
            <div className="blog-toolbar">
              <button type="button" title="Félkövér" aria-label="Félkövér" onClick={() => handleWrap('**', '**', 'félkövér')}>
                <Bold size={16} />
              </button>
              <button type="button" title="Dőlt" aria-label="Dőlt" onClick={() => handleWrap('*', '*', 'dőlt')}>
                <Italic size={16} />
              </button>
              <button type="button" title="Cím" aria-label="Cím" onClick={() => handlePrefix('## ')}>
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
              aria-label="Bejegyzés tartalma (Markdown)"
              placeholder={'## Alcím\n\nEz egy **félkövér** és egy *dőlt* szöveg.\n\n- első elem\n- második elem\n\nKép: húzd ide, vagy illeszd be.'}
              value={tartalom}
              onChange={(e) => setTartalom(e.target.value)}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onPaste={handlePaste}
            />
          </div>

          <div className="blog-editor-pane">
            <div className="blog-preview-title">Előnézet</div>
            <div className="blog-preview">
              {tartalom.trim() === '' ? (
                <p className="sub-text">Itt jelenik meg az előnézet.</p>
              ) : (
                <MarkdownView markdown={tartalom} />
              )}
            </div>
          </div>
        </div>

        <div className="blog-editor-actions">
          <button type="submit" className="btn-primary" disabled={mukodik}>
            {saving ? 'Mentés...' : 'Mentés'}
          </button>
          <button type="button" className="blog-small-btn" onClick={() => navigate('/admin/blog')}>
            Mégse
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminBlogEditor;
