// A backend API címe (a .env VITE_API_BASE_URL értéke, különben a helyi szerver).
// Az ?. azért kell, hogy a node --test alatt (ahol nincs import.meta.env) is betölthető legyen
export const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000/api';

// A válasz JSON törzse, vagy üres objektum, ha nem JSON jött vissza (pl. proxy hibaoldal)
export async function readJson(res) {
  try {
    return await res.json();
  } catch (_) {
    return {};
  }
}
