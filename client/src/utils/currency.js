// Fantasy Valuta Segédfüggvény (Ricsi)
// Szabály: 1 Arany = 10 Ezüst
// Példa: 312 ezüst -> 31 arany 2 ezüst

export function formatFantasyCurrency(ezustTotal) {
  if (!ezustTotal || ezustTotal <= 0) {
    return '0 ezüst';
  }

  const arany = Math.floor(ezustTotal / 10);
  const ezust = ezustTotal % 10;

  if (arany > 0 && ezust > 0) {
    return `${arany} arany ${ezust} ezüst`;
  } else if (arany > 0 && ezust === 0) {
    return `${arany} arany`;
  } else {
    return `${ezust} ezüst`;
  }
}
