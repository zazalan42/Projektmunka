import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import './MarkdownView.css';

// Az API címe, és belőle a szerver gazdagépe (a végéről levágjuk az /api részt)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const API_HOST = API_BASE_URL.replace(/\/api\/?$/, '');

// A feltöltött képek relatív útvonala (/uploads/...) elé kerül az API gazdagépe.
// Más címet (pl. https://...) változatlanul hagyunk. Az admin szerkesztő is ezt használja.
export function uploadUrl(relativePath) {
  if (typeof relativePath === 'string' && relativePath.startsWith('/uploads/')) {
    return API_HOST + relativePath;
  }
  return relativePath;
}

// Csak ezeket a hivatkozás-típusokat engedjük át
function biztonsagosHref(href) {
  if (!href) return '';
  const kisbetus = href.trim().toLowerCase();
  const engedett =
    kisbetus.startsWith('http://') ||
    kisbetus.startsWith('https://') ||
    kisbetus.startsWith('mailto:') ||
    kisbetus.startsWith('/') ||
    kisbetus.startsWith('#');
  return engedett ? href : '';
}

// Kép: a feltöltött képek kapnak teljes címet, és lazy loading-ot
function MarkdownImage({ src, alt }) {
  return <img src={uploadUrl(src)} alt={alt || ''} loading="lazy" />;
}

// Hivatkozás: a külső linkek új lapon nyílnak meg
function MarkdownLink({ href, children }) {
  const tisztaHref = biztonsagosHref(href);
  // Ha a hivatkozás nem biztonságos, csak a szöveget mutatjuk, link nélkül
  if (!tisztaHref) return <span>{children}</span>;

  const kulso = tisztaHref.startsWith('http://') || tisztaHref.startsWith('https://');

  if (kulso) {
    return <a href={tisztaHref} target="_blank" rel="noopener noreferrer">{children}</a>;
  }
  return <a href={tisztaHref}>{children}</a>;
}

// Markdown szöveg megjelenítése. A nyers HTML nem fut le (nincs rehype-raw),
// és a rehype-sanitize az alap sémával kiszűri a veszélyes részeket.
function MarkdownView({ markdown }) {
  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{ img: MarkdownImage, a: MarkdownLink }}
      >
        {markdown || ''}
      </ReactMarkdown>
    </div>
  );
}

export default MarkdownView;
