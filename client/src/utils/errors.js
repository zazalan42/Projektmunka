// Hibaüzenetek DnD stílusban: minden hiba egy "nat 1" dobás
export function natEgy(uzenet, lang = 'hu') {
  const elotag = lang === 'en' ? 'You rolled a natural 1!' : 'Nat 1-et dobtál!';
  return `${elotag} – ${uzenet}`;
}
