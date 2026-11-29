import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import { uploadUrl, biztonsagosHref, kulsoHref } from '../utils/blog-format';
import './MarkdownView.css';

// Kép: a feltöltött képek kapnak teljes címet, és lazy loading-ot
function MarkdownImage({ src, alt }) {
  return <img src={uploadUrl(src)} alt={alt || ''} loading="lazy" />;
}

// Hivatkozás: a külső linkek új lapon nyílnak meg
function MarkdownLink({ href, children }) {
  const tisztaHref = biztonsagosHref(href);
  // Ha a hivatkozás nem biztonságos, csak a szöveget mutatjuk, link nélkül
  if (!tisztaHref) return <span>{children}</span>;

  if (kulsoHref(tisztaHref)) {
    return <a href={tisztaHref} target="_blank" rel="noopener noreferrer">{children}</a>;
  }
  return <a href={tisztaHref}>{children}</a>;
}

// A beállítások állandók, így nem jön létre minden rendereléskor (pl. az élő előnézet minden leütésénél) új objektum
const REMARK_PLUGINS = [remarkGfm];
const REHYPE_PLUGINS = [rehypeSanitize];
const KOMPONENSEK = { img: MarkdownImage, a: MarkdownLink };

// Markdown szöveg megjelenítése. A nyers HTML nem fut le (nincs rehype-raw),
// és a rehype-sanitize az alap sémával kiszűri a veszélyes részeket.
function MarkdownView({ markdown }) {
  return (
    <div className="markdown-body">
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={REHYPE_PLUGINS} components={KOMPONENSEK}>
        {markdown || ''}
      </ReactMarkdown>
    </div>
  );
}

export default MarkdownView;
