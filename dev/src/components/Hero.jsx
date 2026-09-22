import { motion } from "framer-motion";

// Stagger container
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.3 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

// Abstract bottle SVG art — pure CSS art for the hero
function HeroBottle() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Ambient glow */}
      <div
        className="absolute inset-0 rounded-full blur-3xl opacity-20 animate-pulse"
        style={{
          background: "radial-gradient(ellipse at center, #d946ef 0%, #f43f7e 50%, transparent 70%)",
        }}
      />

      {/* Main bottle silhouette */}
      <motion.div
        className="relative z-10"
        animate={{
          y: [0, -12, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <svg
          viewBox="0 0 200 400"
          width="180"
          height="360"
          className="drop-shadow-2xl"
          aria-label="Aqua Luxe luxury water bottle"
        >
          {/* Gradient definitions */}
          <defs>
            <linearGradient id="bottleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f0abfc" stopOpacity="0.9" />
              <stop offset="40%" stopColor="#e879f9" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.7" />
            </linearGradient>
            <linearGradient id="glitterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.6)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
            <linearGradient id="capGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1a1a1a" />
              <stop offset="100%" stopColor="#3a3a3a" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Bottle cap */}
          <rect x="82" y="40" width="36" height="12" rx="3" fill="url(#capGrad)" />
          <rect x="78" y="52" width="44" height="8" rx="2" fill="#222" />

          {/* Bottle neck */}
          <path d="M85 60 Q80 70 76 85" stroke="url(#bottleGrad)" strokeWidth="0" fill="url(#bottleGrad)" />
          <path d="M115 60 Q120 70 124 85" stroke="url(#bottleGrad)" strokeWidth="0" fill="url(#bottleGrad)" />
          <path d="M85 60 L115 60 Q122 72 126 88 L126 88 Q116 80 100 80 Q84 80 74 88 Q78 72 85 60Z" fill="url(#bottleGrad)" opacity="0.95" />

          {/* Bottle body */}
          <rect x="68" y="86" width="64" height="240" rx="6" fill="url(#bottleGrad)" opacity="0.92" />

          {/* Bottle bottom curve */}
          <ellipse cx="100" cy="326" rx="32" ry="6" fill="url(#bottleGrad)" opacity="0.85" />

          {/* Glass highlight left */}
          <rect x="74" y="100" width="10" height="200" rx="5" fill="rgba(255,255,255,0.35)" />

          {/* Glitter shimmer line */}
          <rect x="68" y="86" width="64" height="240" rx="6" fill="url(#glitterGrad)" opacity="0.5">
            <animateTransform
              attributeName="transform"
              type="translate"
              from="-64 0"
              to="64 0"
              dur="2.5s"
              repeatCount="indefinite"
            />
          </rect>

          {/* Label area */}
          <rect x="72" y="155" width="56" height="80" rx="4" fill="rgba(255,255,255,0.85)" />

          {/* Label text */}
          <text x="100" y="182" textAnchor="middle" fontSize="7" fontFamily="Inter,sans-serif" fontWeight="800" letterSpacing="2" fill="#1a1a1a">
            AQUA LUXE
          </text>
          <text x="100" y="195" textAnchor="middle" fontSize="4.5" fontFamily="Inter,sans-serif" fontWeight="300" letterSpacing="1.5" fill="#6b7280">
            MAIN CHARACTER JUICE
          </text>
          <line x1="80" y1="202" x2="120" y2="202" stroke="#e0e0e0" strokeWidth="0.5" />
          <text x="100" y="212" textAnchor="middle" fontSize="4" fontFamily="Inter,sans-serif" fontWeight="400" letterSpacing="1" fill="#9ca3af">
            NEON PINK · EDIBLE GLITTER
          </text>
          <text x="100" y="223" textAnchor="middle" fontSize="8" fontFamily="Inter,sans-serif" fontWeight="100" fill="#d946ef">
            ✦ ✦ ✦
          </text>

          {/* Bubbles inside bottle */}
          {[
            { cx: 82, cy: 130, r: 3, delay: 0 },
            { cx: 115, cy: 270, r: 2, delay: 0.5 },
            { cx: 90, cy: 310, r: 2.5, delay: 1 },
            { cx: 110, cy: 120, r: 1.5, delay: 1.5 },
          ].map((b, i) => (
            <circle
              key={i}
              cx={b.cx}
              cy={b.cy}
              r={b.r}
              fill="rgba(255,255,255,0.6)"
              filter="url(#glow)"
            >
              <animate
                attributeName="opacity"
                values="0.3;0.8;0.3"
                dur="2s"
                begin={`${b.delay}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}
        </svg>
      </motion.div>

      {/* Floating accent dots */}
      {[
        { left: "10%", top: "20%", size: 8, delay: 0, color: "#f43f7e" },
        { left: "80%", top: "30%", size: 5, delay: 0.8, color: "#d946ef" },
        { left: "15%", top: "65%", size: 6, delay: 1.4, color: "#a855f7" },
        { left: "75%", top: "70%", size: 4, delay: 0.5, color: "#ec4899" },
      ].map((dot, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: dot.left,
            top: dot.top,
            width: dot.size,
            height: dot.size,
            backgroundColor: dot.color,
            opacity: 0.5,
          }}
          animate={{ y: [0, -8, 0], opacity: [0.3, 0.7, 0.3] }}
          transition={{
            duration: 3 + i * 0.5,
            repeat: Infinity,
            delay: dot.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export default function Hero({ onLoginOpen }) {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center pt-20 overflow-hidden bg-white"
    >
      {/* Subtle grid background */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-12 lg:gap-0 items-center py-20">
        {/* Left: Typography */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-6 lg:pr-16"
        >
          {/* Eyebrow */}
          <motion.div variants={itemVariants} className="flex items-center gap-3">
            <div className="w-8 h-[1px] bg-gray-300" />
            <span className="text-[10px] font-semibold tracking-[0.3em] uppercase text-gray-400">
              SS26 Collection
            </span>
          </motion.div>

          {/* Main heading */}
          <motion.h1
            variants={itemVariants}
            className="text-[clamp(3rem,7vw,5.5rem)] font-black leading-[0.9] tracking-[-0.04em] text-gray-900"
          >
            <span className="block">Drink.</span>
            <span className="block text-transparent bg-clip-text" style={{
              backgroundImage: "linear-gradient(135deg, #d946ef, #f43f7e, #f59e0b)"
            }}>
              Transcend.
            </span>
            <span className="block font-thin text-gray-300">Hydrate.</span>
          </motion.h1>

          {/* Subtext */}
          <motion.p
            variants={itemVariants}
            className="text-sm font-light leading-relaxed text-gray-500 max-w-md"
          >
            Meticulously sourced, aggressively priced, and spiritually resonant.
            Our water is not just water — it is a declaration. A lifestyle. A deeply
            questionable financial decision.
          </motion.p>

          {/* Stats row */}
          <motion.div
            variants={itemVariants}
            className="flex gap-8 py-6 border-t border-b border-gray-100"
          >
            {[
              { label: "Bottles Sold", value: "12,847" },
              { label: "Avg Price", value: "$149" },
              { label: "Hydration Rating", value: "∞/5" },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1">
                <span className="text-xl font-bold text-gray-900">{stat.value}</span>
                <span className="text-[10px] font-medium tracking-[0.15em] uppercase text-gray-400">
                  {stat.label}
                </span>
              </div>
            ))}
          </motion.div>

          {/* CTAs */}
          <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4">
            <motion.a
              href="#collection"
              className="inline-flex items-center gap-3 bg-black text-white text-[11px] font-semibold tracking-[0.2em] uppercase px-8 py-4 rounded-full hover:bg-gray-800 transition-colors duration-300"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.2 }}
              id="hero-shop-btn"
            >
              Shop Collection
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </motion.a>

            <motion.button
              onClick={onLoginOpen}
              className="text-[11px] font-semibold tracking-[0.2em] uppercase text-gray-500 hover:text-gray-900 transition-colors duration-300 flex items-center gap-2 group"
              whileHover={{ x: 2 }}
              transition={{ duration: 0.2 }}
              id="hero-login-btn"
            >
              Join the Circle
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="group-hover:translate-x-1 transition-transform duration-300"
              >
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </motion.button>
          </motion.div>

          {/* Disclaimer */}
          <motion.p
            variants={itemVariants}
            className="text-[10px] font-light text-gray-300 leading-relaxed"
          >
            *Results may vary. Hydration not guaranteed. Main character energy sold separately.
            <br />
            Aqua Luxe is not responsible for spontaneous identity transformations.
          </motion.p>
        </motion.div>

        {/* Right: Hero visual */}
        <motion.div
          className="relative h-[480px] lg:h-[620px] flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Background decorative circle */}
          <div
            className="absolute w-[400px] h-[400px] rounded-full"
            style={{
              background: "radial-gradient(ellipse at 40% 50%, rgba(249,168,212,0.15) 0%, rgba(216,180,254,0.1) 50%, transparent 70%)",
            }}
          />
          <HeroBottle />
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.6 }}
      >
        <span className="text-[9px] tracking-[0.3em] uppercase text-gray-300 font-medium">Scroll</span>
        <motion.div
          className="w-[1px] h-8 bg-gray-200"
          animate={{ scaleY: [0, 1, 0], originY: 0 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </section>
  );
}
