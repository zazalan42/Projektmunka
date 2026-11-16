import React, { useId } from 'react';
import './PotionBottle.css';

// Kategória alapján megadja az üveg színét és formáját.
// Az adatbázisban nincs szín oszlop, ezért itt tartjuk a kategória -> kinézet párosítást.
// light/dark: a folyadék világos teteje és sötét alja (a térhatáshoz)
export function potionLook(categoryName) {
  if (categoryName === 'Elixírek') return { color: '#7c5cff', light: '#c9bcff', dark: '#4527c9', shape: 'tall' };
  if (categoryName === 'Varázsitalok') return { color: '#e5484d', light: '#ffa8ab', dark: '#a8171c', shape: 'flask' };
  if (categoryName === 'Olajak') return { color: '#e8a317', light: '#ffdc7a', dark: '#a86300', shape: 'jar' };
  return { color: '#12a594', light: '#86e8d8', dark: '#0a665b', shape: 'vial' };
}

// Üveg körvonala formánként (viewBox: 0 0 100 120)
//  surface: a folyadék felszíne, spread: buborékok szórása, cork: dugó (vagy fedő) helye
//  spec / specRight / neck: fényes csíkok, dot: apró fényfolt
const SHAPES = {
  flask: {
    glass: 'M40 8 H60 V30 C60 36 80 50 80 78 C80 100 68 112 50 112 C32 112 20 100 20 78 C20 50 40 36 40 30 Z',
    surface: 68,
    spread: 14,
    round: true,
    cork: { x: 41, y: 0, w: 18, h: 11 },
    spec: 'M29 62 C26 72 25 82 27 92',
    specRight: 'M72 66 C74 78 72 92 66 102',
    neck: 'M44 13 V28',
    dot: [32, 101],
  },
  tall: {
    glass: 'M42 6 H58 V28 C58 32 70 38 70 52 V100 C70 108 62 114 50 114 C38 114 30 108 30 100 V52 C30 38 42 32 42 28 Z',
    surface: 56,
    spread: 12,
    cork: { x: 43, y: 0, w: 14, h: 9 },
    spec: 'M36 58 V94',
    specRight: 'M65 60 V94',
    neck: 'M45 11 V26',
    dot: [36, 102],
  },
  jar: {
    glass: 'M28 22 H72 V30 C80 34 84 42 84 52 V98 C84 108 76 114 66 114 H34 C24 114 16 108 16 98 V52 C16 42 20 34 28 30 Z',
    surface: 62,
    spread: 24,
    lid: { x: 24, y: 10, w: 52, h: 15 },
    spec: 'M24 56 C22 68 22 82 24 96',
    specRight: 'M78 58 V92',
    dot: [27, 104],
  },
  vial: {
    glass: 'M40 6 H60 V20 H64 V100 C64 108 58 114 50 114 C42 114 36 108 36 100 V20 H40 Z',
    surface: 50,
    spread: 6,
    cork: { x: 41, y: 0, w: 18, h: 9 },
    spec: 'M41 26 V94',
    specRight: 'M59 28 V92',
    neck: 'M43 10 V18',
    dot: [41, 104],
  },
};

// Egy hullám periódusa 40 egység, így a -40 eltolás zökkenőmentesen ismétlődik
const wave = (y, amp) => `M-40 ${y} q10 -${amp} 20 0${' t20 0'.repeat(9)} V140 H-40 Z`;

const STAR = 'M0 -4 Q0 0 4 0 Q0 0 0 4 Q0 0 -4 0 Q0 0 0 -4Z';

// Buborékok: x eltérés a középtől (a spread arányában), kiindulási magasság, késleltetés
const BUBBLES = [
  { dx: -0.7, cy: 108, r: 1.8, delay: '0s' },
  { dx: 0.5, cy: 104, r: 1.3, delay: '1.1s' },
  { dx: 0, cy: 110, r: 2.1, delay: '2s' },
  { dx: 0.8, cy: 100, r: 1.1, delay: '0.6s' },
  { dx: -0.3, cy: 96, r: 1.4, delay: '2.7s' },
];

const GLITTER = [
  { dx: -0.5, cy: 98, s: 0.9, delay: '0s' },
  { dx: 0.6, cy: 90, s: 0.7, delay: '0.9s' },
  { dx: 0.1, cy: 104, s: 1, delay: '1.7s' },
  { dx: -0.8, cy: 84, s: 0.6, delay: '2.3s' },
];

// Egy varázsital üveg SVG-ben. A folyadék színe és az üveg formája a kategóriától függ.
// animate: ha igaz, a folyadék betöltéskor felfelé tölt (egyszer)
// A nagyobb üvegeken hullámzó folyadék, buborékok és csillogás is van; a kis ikonok egyszerűek maradnak.
// look: opcionális színfelülírás ({ color, light, dark }), pl. az egyedi főzetek keverék színéhez
function PotionBottle({ categoryName, size = 120, animate = false, level = 1, look: lookOverride }) {
  const look = lookOverride ? { ...potionLook(categoryName), ...lookOverride } : potionLook(categoryName);
  const shape = SHAPES[look.shape];
  const uid = useId().replace(/:/g, '');
  const id = (name) => `${name}-${uid}`;
  const rich = size >= 60;
  const surface = shape.surface;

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
        <clipPath id={id('clip')}>
          <path d={shape.glass} />
        </clipPath>

        {/* A folyadék felülről lefelé sötétedik */}
        <linearGradient id={id('liquid')} gradientUnits="userSpaceOnUse" x1="0" y1={surface} x2="0" y2="114">
          <stop offset="0%" stopColor={look.light} />
          <stop offset="45%" stopColor={look.color} />
          <stop offset="100%" stopColor={look.dark} />
        </linearGradient>

        {/* Hátsó, áttetsző hullám */}
        <linearGradient id={id('liquid-back')} gradientUnits="userSpaceOnUse" x1="0" y1={surface} x2="0" y2="114">
          <stop offset="0%" stopColor={look.light} stopOpacity="0.7" />
          <stop offset="100%" stopColor={look.color} stopOpacity="0.7" />
        </linearGradient>

        {/* Üveg oldalfény: a bal és jobb szél világosabb, a közepe átlátszó */}
        <linearGradient id={id('glass')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="22%" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="60%" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0.45" />
        </linearGradient>

        {/* Hengeres árnyalás: a szélek sötétebbek, ettől lesz térhatású az üveg */}
        <linearGradient id={id('shade')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={look.dark} stopOpacity="0.32" />
          <stop offset="18%" stopColor={look.dark} stopOpacity="0" />
          <stop offset="72%" stopColor={look.dark} stopOpacity="0" />
          <stop offset="100%" stopColor={look.dark} stopOpacity="0.4" />
        </linearGradient>

        {/* Gömb alakú lombikhoz kerek árnyalás is */}
        <radialGradient id={id('sphere')} cx="38%" cy="58%" r="62%">
          <stop offset="55%" stopColor={look.dark} stopOpacity="0" />
          <stop offset="100%" stopColor={look.dark} stopOpacity="0.32" />
        </radialGradient>

        {/* A folyadék belső fénye */}
        <radialGradient id={id('inner')} cx="50%" cy="80%" r="55%">
          <stop offset="0%" stopColor={look.light} stopOpacity="0.85" />
          <stop offset="100%" stopColor={look.light} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={id('sheen')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={id('cork')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e9c394" />
          <stop offset="45%" stopColor="#c28b57" />
          <stop offset="100%" stopColor="#80502b" />
        </linearGradient>

        <linearGradient id={id('lid')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4b4670" />
          <stop offset="30%" stopColor="#2b1a6b" />
          <stop offset="100%" stopColor="#15093f" />
        </linearGradient>
      </defs>

      {/* Üveg alap: halvány oldalfény */}
      <path d={shape.glass} fill={`url(#${id('glass')})`} />

      {/* Folyadék: az üveg belsejére vágva, így a forma mindig stimmel */}
      <g clipPath={`url(#${id('clip')})`}>
        <g className="potion-liquid" style={{ transform: `scaleY(${level})` }}>
          <g className={rich ? 'potion-bob' : undefined}>
            {rich && (
              <g className="potion-wave potion-wave-back">
                <path d={wave(surface - 3, 3)} fill={`url(#${id('liquid-back')})`} />
              </g>
            )}

            <g className={rich ? 'potion-wave' : undefined}>
              <path
                d={rich ? wave(surface, 3) : wave(surface, 0.01)}
                fill={`url(#${id('liquid')})`}
                stroke="#fff"
                strokeOpacity="0.55"
                strokeWidth="0.8"
              />
            </g>

            <rect x="0" y={surface} width="100" height="60" fill={`url(#${id('inner')})`} opacity="0.5" />

            {rich && BUBBLES.map((b, i) => (
              <circle
                key={i}
                cx={50 + b.dx * shape.spread}
                cy={b.cy}
                r={b.r}
                fill="#fff"
                fillOpacity="0.5"
                stroke="#fff"
                strokeOpacity="0.85"
                strokeWidth="0.4"
                className="potion-bubble"
                style={{ animationDelay: b.delay, '--rise': `${-(b.cy - surface - 5)}px` }}
              />
            ))}

            {rich && GLITTER.map((g, i) => (
              <g key={i} transform={`translate(${50 + g.dx * shape.spread} ${g.cy}) scale(${g.s})`}>
                <path d={STAR} fill="#fff" className="potion-glitter" style={{ animationDelay: g.delay }} />
              </g>
            ))}
          </g>
        </g>

        {/* Átsiklő fénycsík az üvegen */}
        {rich && (
          <g transform="rotate(12 50 60)">
            <rect
              x="38"
              y="-10"
              width="24"
              height="140"
              fill={`url(#${id('sheen')})`}
              className="potion-sheen"
            />
          </g>
        )}
      </g>

      {/* Térhatású árnyalás az üveg felett */}
      <path d={shape.glass} fill={`url(#${id('shade')})`} />
      {shape.round && <path d={shape.glass} fill={`url(#${id('sphere')})`} />}

      {/* Üveg vastagsága és körvonala */}
      <path
        d={shape.glass}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.6"
        strokeWidth="3.2"
        strokeLinejoin="round"
        clipPath={`url(#${id('clip')})`}
      />
      <path d={shape.glass} fill="none" stroke={look.dark} strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />

      {/* Fényes csíkok és fényfolt */}
      <path d={shape.spec} stroke="#fff" strokeWidth="3.6" strokeLinecap="round" opacity="0.9" fill="none" />
      <path d={shape.specRight} stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.4" fill="none" />
      {shape.neck && <path d={shape.neck} stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.75" fill="none" />}
      <circle cx={shape.dot[0]} cy={shape.dot[1]} r="1.8" fill="#fff" opacity="0.85" />

      {/* Parafadugó vagy fém fedő */}
      {shape.cork && (
        <g>
          <rect
            x={shape.cork.x}
            y={shape.cork.y}
            width={shape.cork.w}
            height={shape.cork.h}
            rx="2.5"
            fill={`url(#${id('cork')})`}
          />
          <rect x={shape.cork.x + 2.5} y={shape.cork.y + 1.5} width="2" height={shape.cork.h - 3} rx="1" fill="#fff" opacity="0.35" />
          <circle cx={shape.cork.x + shape.cork.w * 0.62} cy={shape.cork.y + shape.cork.h * 0.4} r="0.9" fill="#6a4023" opacity="0.5" />
        </g>
      )}
      {shape.lid && (
        <g>
          <rect
            x={shape.lid.x}
            y={shape.lid.y}
            width={shape.lid.w}
            height={shape.lid.h}
            rx="3.5"
            fill={`url(#${id('lid')})`}
          />
          <rect x={shape.lid.x + 4} y={shape.lid.y + 2} width={shape.lid.w - 8} height="1.8" rx="0.9" fill="#fff" opacity="0.35" />
          <rect x={shape.lid.x} y={shape.lid.y + shape.lid.h - 3} width={shape.lid.w} height="1" fill="#fff" opacity="0.15" />
        </g>
      )}

      {/* Lebegő varázsfény a nagy üvegek körül */}
      {rich && size >= 90 && (
        <>
          <g transform="translate(12 40)">
            <path d={STAR} fill={look.color} className="potion-glitter" style={{ animationDelay: '0.4s', animationDuration: '3.4s' }} />
          </g>
          <g transform="translate(90 30) scale(0.8)">
            <path d={STAR} fill={look.color} className="potion-glitter" style={{ animationDelay: '1.5s', animationDuration: '3.4s' }} />
          </g>
          <g transform="translate(92 76) scale(0.6)">
            <path d={STAR} fill={look.color} className="potion-glitter" style={{ animationDelay: '2.2s', animationDuration: '3.4s' }} />
          </g>
        </>
      )}
    </svg>
  );
}

export default PotionBottle;
