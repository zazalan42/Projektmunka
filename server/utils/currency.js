// Pénznem konverziós segédfüggvény a szerveren (Zalán)
// Szabály: 1 Arany = 10 Ezüst
function convertSilverToGoldAndSilver(silverTotal) {
  const total = parseInt(silverTotal, 10) || 0;
  const gold = Math.floor(total / 10);
  const silver = total % 10;

  let formatted = '';
  if (gold > 0 && silver > 0) {
    formatted = `${gold} arany ${silver} ezüst`;
  } else if (gold > 0) {
    formatted = `${gold} arany`;
  } else {
    formatted = `${silver} ezüst`;
  }

  return {
    gold,
    silver,
    totalSilver: total,
    formatted
  };
}

module.exports = {
  convertSilverToGoldAndSilver
};
