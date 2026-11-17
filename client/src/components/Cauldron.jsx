import React from 'react';
import './Cauldron.css';

// Egy hullám periódusa 80 egység, így a -80 eltolás zökkenőmentesen ismétlődik
const wavePath = (y, amp) => `M-80 ${y} q20 -${amp} 40 0${' t40 0'.repeat(13)}`;

// Felszíni buborékok (az üst nyílásán belül)
const BUBBLES = [
  { cx: 120, cy: 134, r: 7, delay: '0s', dur: '3.2s' },
  { cx: 168, cy: 126, r: 5, delay: '0.8s', dur: '2.8s' },
  { cx: 226, cy: 137, r: 9, delay: '1.5s', dur: '3.6s' },
  { cx: 276, cy: 128, r: 6, delay: '0.4s', dur: '3s' },
  { cx: 198, cy: 124, r: 4, delay: '2.1s', dur: '2.6s' },
  { cx: 150, cy: 140, r: 5, delay: '2.6s', dur: '3.4s' },
  { cx: 262, cy: 141, r: 4, delay: '1.1s', dur: '2.9s' },
];

const RIPPLES = [
  { cx: 150, cy: 133, delay: '0s' },
  { cx: 238, cy: 127, delay: '1.4s' },
  { cx: 200, cy: 139, delay: '2.6s' },
];

const STEAM = [
  { left: '34%', delay: '0s', size: 64 },
  { left: '48%', delay: '1.3s', size: 80 },
  { left: '60%', delay: '2.4s', size: 58 },
  { left: '42%', delay: '3.2s', size: 70 },
];

// Az üst: folyamatosan buborékoló, hullámzó folyadékkal.
//  liquidColor: a folyadék színe (színváltás animálva)
//  glowColor: a húzott hozzávaló színe, amíg az üst fölött van
//  dropProps: a drag and drop eseménykezelők
//  label: képernyőolvasó felirat (a kiválasztott nyelven)
function Cauldron({ liquidColor, glowColor, isOver, pulse, poofs, dropProps, label = 'Varázsüst: húzd ide a hozzávalókat' }) {
  // Két váltakozó animáció-osztály, hogy a lüktetés újraindulhasson az elemek újralétrehozása nélkül
  const pulseClass = pulse === 0 ? '' : pulse % 2 ? 'cauldron-pulse-a' : 'cauldron-pulse-b';

  return (
    <div
      className={`cauldron ${isOver ? 'cauldron-over' : ''}`}
      {...dropProps}
      role="group"
      aria-label={label}
    >
      {/* Háttérfény: húzás közben a húzott hozzávaló színében, egyébként a folyadék színében */}
      <div
        className="cauldron-glow"
        style={{ backgroundColor: isOver && glowColor ? glowColor : liquidColor }}
      />

      {/* Alsó, meleg parázsfény */}
      <div className="cauldron-embers" />

      {/* Gőz a nyílás fölött */}
      <div className="cauldron-steam" aria-hidden="true">
        {STEAM.map((s, i) => (
          <span
            key={i}
            style={{
              left: s.left,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
              backgroundColor: liquidColor,
            }}
          />
        ))}
      </div>

      <div className={`cauldron-body ${pulseClass}`}>
        <svg
          className="cauldron-svg"
          viewBox="0 0 400 380"
          style={isOver && glowColor ? { '--glow': glowColor } : undefined}
          aria-hidden="true"
        >
          <defs>
            <clipPath id="cauldron-opening">
              <ellipse cx="200" cy="131" rx="152" ry="27" />
            </clipPath>

            <linearGradient id="iron" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4a4676" />
              <stop offset="45%" stopColor="#24204d" />
              <stop offset="100%" stopColor="#100c2c" />
            </linearGradient>

            {/* Oldalsó árnyalás: a szélek sötétebbek, ettől lesz gömbölyű az üst */}
            <linearGradient id="iron-side" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#000" stopOpacity="0.5" />
              <stop offset="22%" stopColor="#000" stopOpacity="0" />
              <stop offset="70%" stopColor="#000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.55" />
            </linearGradient>

            <linearGradient id="rim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6b668f" />
              <stop offset="100%" stopColor="#2c2857" />
            </linearGradient>

            {/* A folyadék felszínének fénye és a nyílás pereménél lévő árnyék */}
            <radialGradient id="surface-light" cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="surface-vignette" cx="50%" cy="50%" r="52%">
              <stop offset="60%" stopColor="#000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.5" />
            </radialGradient>
          </defs>

          {/* Talaj árnyék */}
          <ellipse className="cauldron-shadow" cx="200" cy="360" rx="130" ry="13" />

          {/* Lábak */}
          <path d="M84 296 L66 350 Q64 358 74 358 H98 Q108 358 108 350 L122 312 Z" fill="#14102f" />
          <path d="M316 296 L334 350 Q336 358 326 358 H302 Q292 358 292 350 L278 312 Z" fill="#14102f" />
          <path d="M176 322 L170 352 Q169 358 177 358 H223 Q231 358 230 352 L224 322 Z" fill="#0d0a24" />

          {/* Fülek */}
          <path d="M34 152 C2 152 2 202 38 202" stroke="#2c2857" strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M366 152 C398 152 398 202 362 202" stroke="#2c2857" strokeWidth="12" strokeLinecap="round" fill="none" />

          {/* Az üst teste */}
          <path d="M34 128 C20 240 76 326 200 330 C324 326 380 240 366 128 Z" fill="url(#iron)" />
          <path d="M34 128 C20 240 76 326 200 330 C324 326 380 240 366 128 Z" fill="url(#iron-side)" />

          {/* Fényes sáv a bal oldalon és egy halvány fényfolt */}
          <path d="M58 170 C52 230 78 280 118 304" stroke="#fff" strokeOpacity="0.16" strokeWidth="9" strokeLinecap="round" fill="none" />
          <ellipse cx="130" cy="236" rx="26" ry="46" fill="#fff" opacity="0.05" transform="rotate(20 130 236)" />

          {/* Perem és belső nyílás */}
          <ellipse cx="200" cy="128" rx="172" ry="36" fill="url(#rim)" />
          <ellipse cx="200" cy="131" rx="156" ry="29" fill="#0a0820" />

          {/* Folyadék */}
          <ellipse
            className="cauldron-liquid"
            cx="200"
            cy="131"
            rx="152"
            ry="27"
            style={{ fill: liquidColor }}
          />

          <g clipPath="url(#cauldron-opening)">
            <ellipse cx="200" cy="131" rx="152" ry="27" fill="url(#surface-light)" />

            {/* Hullámzó fénycsíkok */}
            <g className="cauldron-wave cauldron-wave-a">
              <path d={wavePath(128, 7)} stroke="#fff" strokeOpacity="0.45" strokeWidth="3" fill="none" strokeLinecap="round" />
            </g>
            <g className="cauldron-wave cauldron-wave-b">
              <path d={wavePath(137, 6)} stroke="#fff" strokeOpacity="0.28" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </g>

            {/* Szétterjedő gyűrűk */}
            {RIPPLES.map((r, i) => (
              <ellipse
                key={i}
                className="cauldron-ripple"
                cx={r.cx}
                cy={r.cy}
                rx="26"
                ry="5"
                fill="none"
                stroke="#fff"
                strokeWidth="2"
                style={{ animationDelay: r.delay }}
              />
            ))}

            <ellipse cx="200" cy="131" rx="152" ry="27" fill="url(#surface-vignette)" />
          </g>

          {/* Pattanó buborékok */}
          {BUBBLES.map((b, i) => (
            <circle
              key={i}
              className="cauldron-bubble"
              cx={b.cx}
              cy={b.cy}
              r={b.r}
              fill="#fff"
              fillOpacity="0.3"
              stroke="#fff"
              strokeOpacity="0.8"
              strokeWidth="1.4"
              style={{ animationDelay: b.delay, animationDuration: b.dur }}
            />
          ))}

          {/* A nyílás elülső pereme */}
          <path d="M44 133 A156 29 0 0 0 356 133" stroke="#fff" strokeOpacity="0.2" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      </div>

      {/* Puff és fröccsenés a bedobott hozzávaló színében */}
      {poofs.map((p) => (
        <div key={p.id} className="poof" style={{ '--c': p.color }} aria-hidden="true">
          <span className="poof-cloud" />
          <span className="poof-ring" />
          {p.sparks.map((s, i) => (
            <span
              key={`s${i}`}
              className="poof-spark"
              style={{ '--a': `${s.angle}deg`, '--d': `${s.dist}px`, '--s': `${s.size}px`, animationDelay: `${s.delay}s` }}
            />
          ))}
          {p.drops.map((d, i) => (
            <span
              key={`d${i}`}
              className="poof-drop"
              style={{ '--dx': `${d.dx}px`, '--up': `${d.up}px`, '--s': `${d.size}px`, animationDelay: `${d.delay}s` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default Cauldron;
