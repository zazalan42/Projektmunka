// Közös API segéd az admin és blog oldalakhoz: a hitelesített kérés (az API címe az api.js-ből jön)
import { API_BASE_URL, readJson } from './api.js';

export { API_BASE_URL };

// Kérés az API felé (az utvonal az /api utáni rész, pl. '/admin/blog').
// - token: ha van, Bearer fejlécként megy
// - json: ha meg van adva, JSON törzsként küldjük
// - hiba: ezt az üzenetet dobjuk, ha a szerver nem küldött saját hibaüzenetet
// A választ akkor is biztonságosan olvassuk, ha nem JSON (pl. proxy hibaoldal), 401-nél kijelentkeztetünk.
export async function apiKeres(utvonal, { token, logout, json, hiba, ...opciok } = {}) {
  const headers = {};
  if (json !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(API_BASE_URL + utvonal, {
    ...opciok,
    headers,
    ...(json !== undefined ? { body: JSON.stringify(json) } : {}),
  });
  const data = await readJson(res);

  if (res.status === 401 && logout) logout();
  if (!res.ok) throw new Error((data && data.error) || hiba);
  return data;
}
