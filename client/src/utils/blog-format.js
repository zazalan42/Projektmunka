// Blog (és admin) megjelenítési segédfüggvények: képcímek, biztonságos linkek, dátumok
import { API_BASE_URL } from './admin-api.js';

// A szerver gazdagépe: az API címének végéről levágjuk az /api részt
const API_HOST = API_BASE_URL.replace(/\/api\/?$/, '');

// A feltöltött képek relatív útvonala (/uploads/...) elé kerül az API gazdagépe.
// Más címet (pl. https://...) változatlanul hagyunk.
export function uploadUrl(relativePath) {
  if (typeof relativePath === 'string' && relativePath.startsWith('/uploads/')) {
    return API_HOST + relativePath;
  }
  return relativePath;
}

// Csak ezeket a hivatkozás-típusokat engedjük át (pl. a javascript: nem)
const ENGEDETT_ELOTAGOK = ['http://', 'https://', 'mailto:', '/', '#'];

export function biztonsagosHref(href) {
  if (!href) return '';
  const kisbetus = href.trim().toLowerCase();
  return ENGEDETT_ELOTAGOK.some((elotag) => kisbetus.startsWith(elotag)) ? href : '';
}

// Külső (http/https) hivatkozás-e: ezek új lapon nyílnak. Kis-nagybetűtől és szóköztől függetlenül,
// ahogy a biztonsagosHref is, különben a " HTTPS://..." alakú link a saját lapon nyílna meg.
export function kulsoHref(href) {
  return /^https?:\/\//i.test(href.trim());
}

// Dátum a felület nyelvén (pl. "2026. nov. 14." / "Nov 14, 2026"). Hiányzó vagy hibás dátumnál üres szöveg,
// hogy ne "Invalid Date" jelenjen meg.
export function formatDatum(ertek, lang, honap = 'short') {
  if (!ertek) return '';
  const datum = new Date(ertek);
  if (Number.isNaN(datum.getTime())) return '';
  return datum.toLocaleDateString(lang === 'en' ? 'en-US' : 'hu-HU', {
    year: 'numeric',
    month: honap,
    day: 'numeric',
  });
}

// Időpontból a date mező értéke (ÉÉÉÉ-HH-NN) helyi idő szerint. A toISOString() UTC-t adna,
// így pl. éjfél után 1-2 óráig még a tegnapi napot mutatná, és eltérne a megjelenített dátumtól.
export function isoToDatum(ertek) {
  if (!ertek) return '';
  const d = new Date(ertek);
  if (Number.isNaN(d.getTime())) return '';
  const ketJegy = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${ketJegy(d.getMonth() + 1)}-${ketJegy(d.getDate())}`;
}

// A mai nap a date mező alapértékének
export function maiDatum() {
  return isoToDatum(new Date());
}

// A date mező értékéből közzétételi időpont. Ha a dátum nem változott, az eredeti időpontot küldjük
// vissza: így egy szerkesztés nem nullázza le az órát, és nem keveredik össze az aznapi bejegyzések sorrendje.
// Új dátumnál a nap helyi éjfele (a T nélküli "ÉÉÉÉ-HH-NN" alakot a böngésző UTC-ként olvasná).
export function datumToIso(datum, eredetiIso) {
  if (!datum) return new Date().toISOString();
  if (eredetiIso && isoToDatum(eredetiIso) === datum) return new Date(eredetiIso).toISOString();
  const helyiEjfel = new Date(`${datum}T00:00:00`);
  return Number.isNaN(helyiEjfel.getTime()) ? new Date().toISOString() : helyiEjfel.toISOString();
}
