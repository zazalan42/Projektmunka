// Pénznem konverziós segédfüggvény a szerveren (Zalán)
// Szabály: 1 Arany = 10 Ezüst
function convertSilverToGoldAndSilver(silverTotal) {
  const total = parseInt(silverTotal, 10) || 0;
  const gold = Math.floor(total / 10);
  const silver = total % 10;

  // Az ezüst rész csak akkor marad el, ha van arany és az ezüst 0 (pl. "3 arany")
  const reszek = [];
  if (gold > 0) reszek.push(`${gold} arany`);
  if (silver > 0 || gold <= 0) reszek.push(`${silver} ezüst`);

  return { gold, silver, totalSilver: total, formatted: reszek.join(' ') };
}

module.exports = {
  convertSilverToGoldAndSilver
};
