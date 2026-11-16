// Szín segédfüggvények a varázsital kevergetőhöz (hex színek keverése, világosítása, sötétítése)

export function hexToRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

// Két szín keverése: t = 0 az "a", t = 1 a "b" szín
export function mix(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
}

export const tint = (color, t) => mix(color, '#ffffff', t);
export const shade = (color, t) => mix(color, '#000000', t);

// Több szín átlaga (a kész főzet színe)
export function blend(colors, fallback = '#4c3f9e') {
  if (!colors.length) return fallback;
  const sum = colors
    .map(hexToRgb)
    .reduce((acc, c) => acc.map((v, i) => v + c[i]), [0, 0, 0]);
  return rgbToHex(sum.map((v) => v / colors.length));
}
