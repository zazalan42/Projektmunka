import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeLang } from '../context/ThemeLangContext';
import './AnnouncementTicker.css';

// Forgó információs sáv: kitalált rendelések, kedvezmények, tippek és viccek
// (a rendelések nem valódiak, így nem kerülnek ki valódi felhasználónevek)
// en: az angol nyelvű változat
const UZENETEK = [
  { jel: '🧪', szoveg: 'Elf_Lilla hat manaitalt rendelt', en: 'Elf_Lilla ordered six mana potions' },
  { jel: '🏷️', szoveg: '-15% minden Elixírre a hétvégén', en: '-15% on all Elixirs this weekend' },
  { jel: '💡', szoveg: 'Tipp: a gyógyitalt a harc előtt idd meg, ne utána', en: 'Tip: drink the healing potion before the fight, not after' },
  { jel: '🧪', szoveg: 'TűzVarázsló_Bence egy üveg sárkánypikkely-olajat rendelt', en: 'FireWizard_Bence ordered a bottle of dragon scale oil' },
  { jel: '🚚', szoveg: 'Ingyenes szállítás 50 arany felett, egyenesen a kunyhód elé', en: 'Free delivery over 50 gold, straight to your hut' },
  { jel: '🎲', szoveg: 'Kritikus siker! Ma minden második olaj 10%-kal olcsóbb', en: 'Critical success! Every second oil is 10% off today' },
  { jel: '🧪', szoveg: 'Törp_Gimli_99 három gyógyitalt és egy elixírt rendelt', en: 'Dwarf_Gimli_99 ordered three healing potions and an elixir' },
  { jel: '💡', szoveg: 'Tipp: az olajat hűvös, sötét helyen tárold, mint egy jó sört', en: 'Tip: store oils somewhere cool and dark, like a good ale' },
  { jel: '😄', szoveg: 'Miért nem játszik a varázsló kártyát? Mert mindig kihúzza a lapot a kalapjából', en: 'Why won\'t the wizard play cards? He keeps pulling aces out of his hat' },
  { jel: '🏷️', szoveg: 'Két manaital mellé egy gyógyital ajándékba', en: 'Buy two mana potions, get a healing potion free' },
  { jel: '🧪', szoveg: 'Hold_Druida_Panni két holdfény-elixírt rendelt', en: 'Moon_Druid_Panni ordered two moonlight elixirs' },
  { jel: '💡', szoveg: 'Tipp: tartalék italt mindig rakj a táskád aljába', en: 'Tip: always keep a spare potion at the bottom of your bag' }
];

function AnnouncementTicker() {
  const { lang, t } = useThemeLang();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // 4.5 másodpercenként vált a következő üzenetre, hover közben megáll
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % UZENETEK.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const current = UZENETEK[activeIndex];

  return (
    <div
      className="ticker backdrop-blur-md"
      role="region"
      aria-label={t('ticker.aria')}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="ticker-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            className="ticker-item"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="ticker-icon" aria-hidden="true">{current.jel}</span>
            <span className="ticker-text">{lang === 'en' ? current.en : current.szoveg}</span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default AnnouncementTicker;
