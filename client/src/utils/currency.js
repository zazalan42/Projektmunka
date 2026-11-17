// Fantasy Valuta Segédfüggvény (Ricsi)
// Szabály: 1 Arany = 10 Ezüst
// Példa: 312 ezüst -> 31 arany 2 ezüst
// lang: 'hu' (alapértelmezett) vagy 'en' (gold / silver)

const NEVEK = {
  hu: { arany: 'arany', ezust: 'ezüst' },
  en: { arany: 'gold', ezust: 'silver' },
};

export function formatFantasyCurrency(ezustTotal, lang = 'hu') {
  const n = NEVEK[lang] || NEVEK.hu;
  const osszeg = Math.round(Number(ezustTotal) || 0);

  if (osszeg <= 0) {
    return `0 ${n.ezust}`;
  }

  const arany = Math.floor(osszeg / 10);
  const ezust = osszeg % 10;

  if (arany > 0 && ezust > 0) {
    return `${arany} ${n.arany} ${ezust} ${n.ezust}`;
  } else if (arany > 0 && ezust === 0) {
    return `${arany} ${n.arany}`;
  } else {
    return `${ezust} ${n.ezust}`;
  }
}
