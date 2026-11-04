import React from 'react';
import './PotionBottle.css';

// Kategória alapján megadja az üveg színét és formáját.
// Az adatbázisban nincs szín oszlop, ezért itt tartjuk a kategória -> kinézet párosítást.
export function potionLook(categoryName) {
  if (categoryName === 'Elixírek') return { color: '#7c5cff', shape: 'tall' };
  if (categoryName === 'Varázsitalok') return { color: '#e5484d', shape: 'flask' };
  if (categoryName === 'Olajak') return { color: '#e8a317', shape: 'jar' };
  return { color: '#12a594', shape: 'vial' };
}

// Üveg körvonala és a folyadék területe formánként (viewBox: 0 0 100 120)
const SHAPES = {
  flask: {
    glass: 'M40 8 H60 V30 C60 36 80 50 80 78 C80 100 68 112 50 112 C32 112 20 100 20 78 C20 50 40 36 40 30 Z',
    liquid: 'M26 70 H74 C76 100 66 108 50 108 C34 108 24 100 26 70 Z',
    neck: 'M40 8 H60',
  },
  tall: {
    glass: 'M42 6 H58 V28 C58 32 70 38 70 52 V100 C70 108 62 114 50 114 C38 114 30 108 30 100 V52 C30 38 42 32 42 28 Z',
    liquid: 'M33 56 H67 V100 C67 106 60 110 50 110 C40 110 33 106 33 100 Z',
    neck: 'M42 6 H58',
  },
  jar: {
    glass: 'M28 22 H72 V30 C80 34 84 42 84 52 V98 C84 108 76 114 66 114 H34 C24 114 16 108 16 98 V52 C16 42 20 34 28 30 Z',
    liquid: 'M20 62 H80 V98 C80 105 74 110 66 110 H34 C26 110 20 105 20 98 Z',
    neck: 'M28 22 H72',
  },
  vial: {
    glass: 'M40 6 H60 V20 H64 V100 C64 108 58 114 50 114 C42 114 36 108 36 100 V20 H40 Z',
    liquid: 'M39 50 H61 V100 C61 106 56 110 50 110 C44 110 39 106 39 100 Z',
    neck: 'M40 6 H60',
  },
};

// Egy varázsital üveg SVG-ben. A folyadék színe és az üveg formája a kategóriától függ.
// animate: ha igaz, a folyadék betöltéskor felfelé tölt (egyszer)
function PotionBottle({ categoryName, size = 120, animate = false, level = 1 }) {
  const look = potionLook(categoryName);
  const shape = SHAPES[look.shape];
  const clipId = `clip-${look.shape}-${size}-${animate ? 'a' : 's'}`;

  return (
    <svg
      className={`potion-bottle ${animate ? 'potion-bottle-animate' : ''}`}
      width={size}
      height={size * 1.2}
      viewBox="0 0 100 120"
      role="img"
      aria-label={`${categoryName || 'Varázsital'} üveg`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={shape.glass} />
        </clipPath>
      </defs>

      {/* Folyadék: az üveg belsejére vágva, így a forma mindig stimmel */}
      <g clipPath={`url(#${clipId})`}>
        <g className="potion-liquid" style={{ transform: `scaleY(${level})` }}>
          <path d={shape.liquid} fill={look.color} />
          <rect x="0" y="0" width="100" height="120" fill={look.color} opacity="0.12" />
        </g>
      </g>

      {/* Üveg körvonal és fényes csík */}
      <path d={shape.glass} fill="none" stroke="#1e1b4b" strokeWidth="2.5" strokeLinejoin="round" />
      <path d={shape.neck} stroke="#1e1b4b" strokeWidth="5" strokeLinecap="round" />
      <path d="M34 60 C34 74 34 88 36 96" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" fill="none" />
    </svg>
  );
}

export default PotionBottle;
