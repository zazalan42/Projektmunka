import React from 'react';
import './BlackCat.css';

// Csillag alakzat a varázslatos szikrákhoz
const SPARK_PATH = 'M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7 Z';

// Szív alakzat az öröm-animációhoz
const HEART_PATH = 'M0 3 C-2 0 -6 0 -6 -3.5 C-6 -6 -3.5 -7.5 -1.5 -6 C-0.5 -5.2 0 -4.2 0 -4.2 C0 -4.2 0.5 -5.2 1.5 -6 C3.5 -7.5 6 -6 6 -3.5 C6 0 2 0 0 3 Z';

const SPARKS = [
  { x: 34, y: 56, scale: 1.05, color: '#ffd84d', delay: '0s' },
  { x: 186, y: 52, scale: 0.9, color: '#9b7bff', delay: '0.18s' },
  { x: 52, y: 26, scale: 0.75, color: '#7c5cff', delay: '0.32s' },
  { x: 168, y: 24, scale: 1.0, color: '#ffd84d', delay: '0.12s' },
  { x: 26, y: 92, scale: 0.7, color: '#ff5fa2', delay: '0.26s' },
  { x: 194, y: 88, scale: 0.8, color: '#2bd9a6', delay: '0.38s' },
];

const HEARTS = [
  { x: 42, y: 74, scale: 1.15, color: '#ff5fa2', delay: '0.05s' },
  { x: 178, y: 68, scale: 1.05, color: '#ff5fa2', delay: '0.22s' },
  { x: 74, y: 18, scale: 0.9, color: '#a78bfa', delay: '0.35s' },
  { x: 148, y: 16, scale: 0.95, color: '#ff7ab8', delay: '0.15s' },
];

/**
 * Interaktív kis fekete macska boszorkánykalapban, az üvegkártya peremén ülve.
 * Állapotok (state):
 *  - 'idle': pislog, csóválja a farkát, és a kurzor / aktív mező felé néz
 *  - 'sad' : lekonyuló fülek, csalódott tekintet, könnycsepp és halk sóhaj (hiba esetén)
 *  - 'happy': vidám ugrás, csillagok és szívek röpködnek körülötte (sikeres belépéskor/regisztrációkor)
 */
function BlackCat({ state = 'idle', lookX = 0, lookY = 0, isTypingPassword = false, onClick }) {
  // Szem és fej elmozdulás finom korlátozása
  const clampedX = Math.max(-1, Math.min(1, lookX));
  const clampedY = Math.max(-1, Math.min(1, lookY));

  const pupilX = state === 'sad' ? 0 : clampedX * 3.8;
  const pupilY = state === 'sad' ? 2.8 : clampedY * 2.8;
  const headX = state === 'sad' ? 0 : clampedX * 3.2;
  const headY = state === 'sad' ? 5 : clampedY * 2.2;
  const headRot = state === 'sad' ? -4 : clampedX * 3.5;

  const cssVars = {
    '--pupil-x': `${pupilX.toFixed(2)}px`,
    '--pupil-y': `${pupilY.toFixed(2)}px`,
    '--head-x': `${headX.toFixed(2)}px`,
    '--head-y': `${headY.toFixed(2)}px`,
    '--head-rot': `${headRot.toFixed(2)}deg`,
  };

  return (
    <div
      className={`black-cat-wrapper state-${state} ${isTypingPassword && state === 'idle' ? 'is-peeking' : ''} transition-all duration-300 ease-in-out`}
      style={cssVars}
      onClick={onClick}
      role="img"
      aria-label={
        state === 'sad'
          ? 'Szomorú kis fekete macska boszorkánykalapban'
          : state === 'happy'
            ? 'Ünneplő, boldog kis fekete macska boszorkánykalapban'
            : 'Kíváncsi kis fekete macska lila boszorkánykalapban'
      }
      title="Kattints rám!"
    >
      <svg
        className="black-cat-svg"
        viewBox="0 0 220 170"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Bársonyos fekete bunda színátmenet */}
          <linearGradient id="cat-fur" x1="110" y1="45" x2="110" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2a2640" />
            <stop offset="45%" stopColor="#171426" />
            <stop offset="100%" stopColor="#0c0a16" />
          </linearGradient>

          {/* Fej térhatású fénye */}
          <radialGradient id="cat-head-grad" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#322d4d" />
            <stop offset="55%" stopColor="#181528" />
            <stop offset="100%" stopColor="#0d0b18" />
          </radialGradient>

          {/* Fül belső rózsás-lila árnyalata */}
          <linearGradient id="cat-ear-inner" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c084fc" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#f472b6" stopOpacity="0.35" />
          </linearGradient>

          {/* Lila boszorkánykalap */}
          <linearGradient id="witch-hat-grad" x1="80" y1="6" x2="138" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="45%" stopColor="#7c5cff" />
            <stop offset="100%" stopColor="#4527c9" />
          </linearGradient>

          <linearGradient id="witch-brim-grad" x1="62" y1="48" x2="158" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8b6eff" />
            <stop offset="50%" stopColor="#5b3be8" />
            <stop offset="100%" stopColor="#361ba8" />
          </linearGradient>

          {/* Arany-borostyán varázsszemek */}
          <radialGradient id="cat-iris" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#ffe57f" />
            <stop offset="65%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>

          {/* Könnycsepp fénye */}
          <linearGradient id="tear-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>

        {/* Hátsó lágy aurafény a macska mögött */}
        <ellipse
          className="cat-aura"
          cx="110"
          cy="112"
          rx="54"
          ry="38"
        />

        {/* ── Ugri / Ünneplő főcsoport ── */}
        <g className="cat-whole-body">
          {/* ── Farok (jobbra ívelő, lengő) ── */}
          <g className="cat-tail-group">
            <path
              className="cat-tail-path"
              d="M 138 142 C 172 142, 188 112, 178 88 C 173 76, 182 66, 190 72"
              stroke="url(#cat-fur)"
              strokeWidth="11"
              strokeLinecap="round"
              fill="none"
            />
          </g>

          {/* ── Törzs (az üvegkártya pereme mögött/felett ül) ── */}
          <g className="cat-torso">
            <path
              d="M 74 150 C 72 118, 86 102, 110 102 C 134 102, 148 118, 146 150 Z"
              fill="url(#cat-fur)"
            />
            {/* Finom mellkasi bundafény */}
            <path
              d="M 98 118 Q 110 124 122 118"
              stroke="rgba(167, 139, 250, 0.22)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Lila nyakörv + kis arany csengő/csillag */}
            <path
              d="M 88 112 Q 110 119 132 112"
              stroke="#6d4aff"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="110" cy="117" r="4" fill="#ffd84d" stroke="#b45309" strokeWidth="0.8" />
            <circle cx="109" cy="115.8" r="1.1" fill="#ffffff" />
          </g>

          {/* ── Fej + Fülek + Boszorkánykalap + Arc ── */}
          <g className="cat-head-motion">
            <g className="cat-head-Pose">
              {/* Bal fül */}
              <g className="cat-ear cat-ear-left">
                <path
                  d="M 72 82 L 60 44 Q 59 39 64 41 L 95 62 Z"
                  fill="url(#cat-fur)"
                />
                <path
                  d="M 74 77 L 65 49 L 89 63 Z"
                  fill="url(#cat-ear-inner)"
                />
              </g>

              {/* Jobb fül */}
              <g className="cat-ear cat-ear-right">
                <path
                  d="M 148 82 L 160 44 Q 161 39 156 41 L 125 62 Z"
                  fill="url(#cat-fur)"
                />
                <path
                  d="M 146 77 L 155 49 L 131 63 Z"
                  fill="url(#cat-ear-inner)"
                />
              </g>

              {/* Kerek fejecske */}
              <ellipse cx="110" cy="86" rx="40" ry="34" fill="url(#cat-head-grad)" />
              {/* Finom peremfény a fejen */}
              <path
                d="M 73 76 C 78 58, 96 52, 118 53"
                stroke="rgba(196, 181, 253, 0.25)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />

              {/* Bajuszszálak (bal és jobb) */}
              <g className="cat-whiskers" stroke="rgba(255, 255, 255, 0.42)" strokeWidth="1.3" strokeLinecap="round">
                <line x1="62" y1="90" x2="77" y2="92" />
                <line x1="60" y1="96" x2="76" y2="96" />
                <line x1="63" y1="102" x2="78" y2="100" />
                <line x1="158" y1="90" x2="143" y2="92" />
                <line x1="160" y1="96" x2="144" y2="96" />
                <line x1="157" y1="102" x2="142" y2="100" />
              </g>

              {/* ── Szemek (Alap + Szomorú állapotban) ── */}
              <g className="cat-eyes-standard">
                {/* Bal szem */}
                <g className="cat-eye" transform="translate(92, 86)">
                  <ellipse cx="0" cy="0" rx="9.5" ry="9.5" fill="url(#cat-iris)" />
                  <g className="cat-pupil">
                    <ellipse
                      cx="0"
                      cy="0"
                      rx={isTypingPassword && state === 'idle' ? '3.4' : '4.8'}
                      ry="6.6"
                      fill="#0d0b18"
                    />
                    <circle cx="-2.2" cy="-2.6" r="2.1" fill="#ffffff" />
                    <circle cx="2.0" cy="2.2" r="1.0" fill="#ffffff" opacity="0.85" />
                  </g>
                  {/* Pislogó szemhéj */}
                  <ellipse className="cat-blink-lid" cx="0" cy="0" rx="10.2" ry="10.2" fill="#161326" />
                  {/* Szomorú ferde szemhéj */}
                  <path
                    className="cat-sad-lid"
                    d="M -11 -10 L 11 -3 L 11 -12 L -11 -12 Z"
                    fill="#161326"
                  />
                </g>

                {/* Jobb szem */}
                <g className="cat-eye" transform="translate(128, 86)">
                  <ellipse cx="0" cy="0" rx="9.5" ry="9.5" fill="url(#cat-iris)" />
                  <g className="cat-pupil">
                    <ellipse
                      cx="0"
                      cy="0"
                      rx={isTypingPassword && state === 'idle' ? '3.4' : '4.8'}
                      ry="6.6"
                      fill="#0d0b18"
                    />
                    <circle cx="-2.2" cy="-2.6" r="2.1" fill="#ffffff" />
                    <circle cx="2.0" cy="2.2" r="1.0" fill="#ffffff" opacity="0.85" />
                  </g>
                  {/* Pislogó szemhéj */}
                  <ellipse className="cat-blink-lid" cx="0" cy="0" rx="10.2" ry="10.2" fill="#161326" />
                  {/* Szomorú ferde szemhéj */}
                  <path
                    className="cat-sad-lid"
                    d="M 11 -10 L -11 -3 L -11 -12 L 11 -12 Z"
                    fill="#161326"
                  />
                </g>
              </g>

              {/* ── Boldog, mosolygó ívelt szemek (Happy állapotban) ── */}
              <g className="cat-eyes-happy">
                <path
                  d="M 83 87 Q 92 76 101 87"
                  stroke="#ffe57f"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 119 87 Q 128 76 137 87"
                  stroke="#ffe57f"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Pirosító pofi foltok */}
                <ellipse cx="79" cy="94" rx="5.5" ry="3.2" fill="#ff5fa2" opacity="0.45" />
                <ellipse cx="141" cy="94" rx="5.5" ry="3.2" fill="#ff5fa2" opacity="0.45" />
              </g>

              {/* Apró rózsaszín orr */}
              <path
                d="M 107 94 Q 110 92.5 113 94 L 110 97.5 Z"
                fill="#f472b6"
              />

              {/* Száj: alap (ω), szomorú (lefelé görbülő) és boldog (nyitott) */}
              <path
                className="cat-mouth-idle"
                d="M 104 99.5 Q 107 103 110 99.5 Q 113 103 116 99.5"
                stroke="rgba(255, 255, 255, 0.65)"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
              />
              <path
                className="cat-mouth-sad"
                d="M 104 103 Q 110 98.5 116 103"
                stroke="rgba(255, 255, 255, 0.65)"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
              />
              <path
                className="cat-mouth-happy"
                d="M 104 99 Q 110 108 116 99 Z"
                fill="#fb7185"
                stroke="rgba(255, 255, 255, 0.7)"
                strokeWidth="1.2"
              />

              {/* ── Szomorú állapot: csillogó könnycsepp + kis sóhaj-pamacs ── */}
              <g className="cat-sad-fx">
                <path
                  className="cat-tear"
                  d="M 82 93 C 82 93, 78.5 99, 78.5 101.5 A 3.5 3.5 0 1 0 85.5 101.5 C 85.5 99, 82 93, 82 93 Z"
                  fill="url(#tear-grad)"
                />
                <circle className="cat-tear-shine" cx="80.8" cy="101" r="1" fill="#ffffff" />

                {/* Halk sóhaj felhőcske */}
                <g className="cat-sigh">
                  <path
                    d="M 122 104 Q 132 101 138 106 Q 144 109 137 113 Q 129 115 125 109"
                    stroke="rgba(148, 163, 184, 0.75)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    fill="rgba(226, 232, 240, 0.35)"
                  />
                </g>
              </g>

              {/* ── Kicsi lila boszorkánykalap a fülek között ── */}
              <g className="cat-witch-hat">
                {/* Kalap karima hátsó árnyéka */}
                <ellipse cx="111" cy="54" rx="34" ry="7.5" fill="rgba(15, 11, 30, 0.45)" transform="rotate(-5 111 54)" />

                {/* Kalap csúcsa (kissé oldalra hajló mágikus süveg) */}
                <path
                  d="M 86 52 C 91 31, 102 14, 126 9 C 132 8, 134 13, 129 17 C 119 24, 118 35, 134 50 Z"
                  fill="url(#witch-hat-grad)"
                />
                {/* Kalap fényes oldalsáv */}
                <path
                  d="M 93 47 C 97 31, 105 19, 122 13"
                  stroke="rgba(255, 255, 255, 0.38)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {/* Sötét bársony szalag + arany csat */}
                <path
                  d="M 86 49 Q 110 54 134 48"
                  stroke="#1e1b4b"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <rect
                  x="105"
                  y="45.5"
                  width="9"
                  height="7.5"
                  rx="1.8"
                  transform="rotate(-4 109.5 49)"
                  stroke="#ffd84d"
                  strokeWidth="2"
                  fill="#1e1b4b"
                />

                {/* Kalap karimája */}
                <ellipse
                  cx="110"
                  cy="52"
                  rx="33"
                  ry="6.2"
                  transform="rotate(-5 110 52)"
                  fill="url(#witch-brim-grad)"
                />
                <path
                  d="M 79 53 Q 110 47 141 49"
                  stroke="rgba(255, 255, 255, 0.35)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />

                {/* Fityegő kis arany csillag a süveg csúcsán */}
                <g className="cat-hat-charm" transform="translate(130, 14)">
                  <line x1="0" y1="0" x2="3" y2="7" stroke="#ffd84d" strokeWidth="1" />
                  <path
                    d="M3 7 L4.4 9.6 L7.2 10 L5.1 12 L5.6 14.8 L3 13.4 L0.4 14.8 L0.9 12 L-1.2 10 L1.6 9.6 Z"
                    fill="#ffd84d"
                  />
                </g>
              </g>
            </g>
          </g>

          {/* ── Mancsok (az üvegkártya felső peremén pihennek) ── */}
          <g className="cat-paws">
            {/* Mancs árnyék az üvegen */}
            <ellipse cx="91" cy="155" rx="13" ry="4.5" fill="rgba(30, 27, 75, 0.22)" />
            <ellipse cx="129" cy="155" rx="13" ry="4.5" fill="rgba(30, 27, 75, 0.22)" />

            {/* Bal mancs */}
            <g className="cat-paw cat-paw-left">
              <ellipse cx="91" cy="150" rx="11.5" ry="8.5" fill="url(#cat-fur)" />
              <line x1="87" y1="152" x2="87" y2="156.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="91" y1="152.5" x2="91" y2="157" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="95" y1="152" x2="95" y2="156.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" strokeLinecap="round" />
            </g>

            {/* Jobb mancs */}
            <g className="cat-paw cat-paw-right">
              <ellipse cx="129" cy="150" rx="11.5" ry="8.5" fill="url(#cat-fur)" />
              <line x1="125" y1="152" x2="125" y2="156.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="129" y1="152.5" x2="129" y2="157" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="133" y1="152" x2="133" y2="156.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" strokeLinecap="round" />
            </g>
          </g>
        </g>

        {/* ── Boldog állapot: röpködő szikrák és szívek ── */}
        <g className="cat-celebration-fx" aria-hidden="true">
          {SPARKS.map((s, idx) => (
            <g key={`spark-${idx}`} transform={`translate(${s.x}, ${s.y}) scale(${s.scale})`}>
              <path
                d={SPARK_PATH}
                fill={s.color}
                className="cat-spark-particle"
                style={{ animationDelay: s.delay }}
              />
            </g>
          ))}
          {HEARTS.map((h, idx) => (
            <g key={`heart-${idx}`} transform={`translate(${h.x}, ${h.y}) scale(${h.scale})`}>
              <path
                d={HEART_PATH}
                fill={h.color}
                className="cat-heart-particle"
                style={{ animationDelay: h.delay }}
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

export default BlackCat;
