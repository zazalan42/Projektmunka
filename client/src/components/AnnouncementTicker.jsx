import React from 'react';
import './AnnouncementTicker.css';

// Futó információs sáv: kitalált rendelések, kedvezmények, tippek és viccek
// (a rendelések nem valódiak, így nem kerülnek ki valódi felhasználónevek)
const UZENETEK = [
  { jel: '🧪', szoveg: 'Elf_Lilla hat manaitalt rendelt' },
  { jel: '🏷️', szoveg: '-15% minden Elixírre a hétvégén' },
  { jel: '💡', szoveg: 'Tipp: a gyógyitalt a harc előtt idd meg, ne utána' },
  { jel: '🧪', szoveg: 'TűzVarázsló_Bence egy üveg sárkánypikkely-olajat rendelt' },
  { jel: '🚚', szoveg: 'Ingyenes szállítás 50 arany felett, egyenesen a kunyhód elé' },
  { jel: '🎲', szoveg: 'Kritikus siker! Ma minden második olaj 10%-kal olcsóbb' },
  { jel: '🧪', szoveg: 'Törp_Gimli_99 három gyógyitalt és egy elixírt rendelt' },
  { jel: '💡', szoveg: 'Tipp: az olajat hűvös, sötét helyen tárold, mint egy jó sört' },
  { jel: '😄', szoveg: 'Miért nem játszik a varázsló kártyát? Mert mindig kihúzza a lapot a kalapjából' },
  { jel: '🏷️', szoveg: 'Két manaital mellé egy gyógyital ajándékba' },
  { jel: '🧪', szoveg: 'Hold_Druida_Panni két holdfény-elixírt rendelt' },
  { jel: '💡', szoveg: 'Tipp: tartalék italt mindig rakj a táskád aljába' }
];

function AnnouncementTicker() {
  // A listát kétszer rendereljük, így a futás vége nem látszik (végtelen hurok)
  const lista = [...UZENETEK, ...UZENETEK];

  return (
    <div className="ticker" role="region" aria-label="Hírek és kedvezmények">
      <ul className="ticker-track">
        {lista.map((uzenet, index) => (
          <li
            key={index}
            className="ticker-item"
            aria-hidden={index >= UZENETEK.length ? 'true' : undefined}
          >
            <span className="ticker-icon" aria-hidden="true">{uzenet.jel}</span>
            {uzenet.szoveg}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AnnouncementTicker;
