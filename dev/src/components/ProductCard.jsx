import { useState } from "react";
import { motion } from "framer-motion";

// Renders a minimal abstract bottle shape in the product's color
function MiniBottle({ color, accentLight, label, glitter }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Soft ambient glow */}
      <div
        className="absolute w-32 h-32 rounded-full blur-2xl opacity-30"
        style={{ background: `radial-gradient(circle, ${color}, transparent 70%)` }}
      />

      <motion.div
        className="relative"
        whileHover={{ rotate: [-1, 1, -0.5, 0] }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      >
        <svg viewBox="0 0 120 240" width="90" height="190" className="drop-shadow-lg" aria-hidden="true">
          <defs>
            <linearGradient id={`grad-${label}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={glitter} stopOpacity="0.9" />
              <stop offset="100%" stopColor={color} stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id={`shine-${label}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="white" stopOpacity="0" />
              <stop offset="50%" stopColor="white" stopOpacity="0.5" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`cap-${label}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1a1a1a" />
              <stop offset="100%" stopColor="#404040" />
            </linearGradient>
          </defs>

          {/* Cap */}
          <rect x="48" y="22" width="24" height="8" rx="2" fill={`url(#cap-${label})`} />
          <rect x="46" y="30" width="28" height="5" rx="1.5" fill="#1a1a1a" />

          {/* Neck */}
          <path
            d="M50 35 L52 52 L44 62 L76 62 L68 52 L70 35 Z"
            fill={`url(#grad-${label})`}
            opacity="0.9"
          />

          {/* Body */}
          <rect x="38" y="60" width="44" height="154" rx="4" fill={`url(#grad-${label})`} opacity="0.88" />

          {/* Bottom cap */}
          <ellipse cx="60" cy="214" rx="22" ry="5" fill={color} opacity="0.7" />

          {/* Highlight */}
          <rect x="42" y="68" width="7" height="120" rx="3.5" fill="rgba(255,255,255,0.3)" />

          {/* Shimmer */}
          <rect x="38" y="60" width="44" height="154" rx="4" fill={`url(#shine-${label})`} opacity="0.6">
            <animateTransform
              attributeName="transform"
              type="translate"
              from="-44 0"
              to="44 0"
              dur="2s"
              repeatCount="indefinite"
            />
          </rect>

          {/* Label */}
          <rect x="41" y="108" width="38" height="44" rx="2" fill="rgba(255,255,255,0.9)" />
          <text x="60" y="126" textAnchor="middle" fontSize="5.5" fontFamily="Inter,sans-serif" fontWeight="800" letterSpacing="1.5" fill="#111">
            AQUA
          </text>
          <text x="60" y="135" textAnchor="middle" fontSize="5.5" fontFamily="Inter,sans-serif" fontWeight="800" letterSpacing="1.5" fill="#111">
            LUXE
          </text>
          <text x="60" y="145" textAnchor="middle" fontSize="4" fontFamily="Inter,sans-serif" fontWeight="600" letterSpacing="2" fill={color}>
            {label}
          </text>
        </svg>
      </motion.div>
    </div>
  );
}

export default function ProductCard({ product, index }) {
  const [hovering, setHovering] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e) => {
    e.stopPropagation();
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <motion.article
      className="group relative bg-white border border-gray-100 rounded-2xl overflow-hidden cursor-pointer"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.6,
        delay: index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{
        scale: 1.02,
        boxShadow: "0 20px 60px -15px rgba(0,0,0,0.12)",
        transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
      }}
      onHoverStart={() => setHovering(true)}
      onHoverEnd={() => setHovering(false)}
      aria-label={`${product.name} — ${product.tagline}`}
    >
      {/* Badge */}
      <div className="absolute top-4 left-4 z-10">
        <span
          className="text-[9px] font-bold tracking-[0.2em] uppercase px-3 py-1.5 rounded-full"
          style={{
            backgroundColor: product.accentLight,
            color: product.accent,
          }}
        >
          {product.badge}
        </span>
      </div>

      {/* Image area */}
      <div
        className="relative h-64 overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${product.accentLight} 0%, white 100%)`,
        }}
      >
        <MiniBottle
          color={product.accent}
          accentLight={product.accentLight}
          label={product.label}
          glitter={product.glitter}
        />

        {/* Emoji accent */}
        <motion.span
          className="absolute top-4 right-4 text-2xl"
          animate={hovering ? { rotate: [0, -10, 10, 0], scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 0.5 }}
        >
          {product.emoji}
        </motion.span>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <h3 className="text-base font-bold text-gray-900 leading-tight">
              {product.name}
            </h3>
            <p className="text-xs font-light text-gray-400 mt-0.5 leading-snug">
              {product.tagline}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xl font-black text-gray-900">${product.price}</p>
            <p className="text-[10px] text-gray-400">{product.unit}</p>
          </div>
        </div>

        {/* Flavor profile */}
        <div className="flex flex-wrap gap-1.5 my-4">
          {product.flavorProfile.map((flavor) => (
            <span
              key={flavor}
              className="text-[9px] font-medium tracking-wide uppercase px-2 py-1 rounded-full bg-gray-50 text-gray-500 border border-gray-100"
            >
              {flavor}
            </span>
          ))}
        </div>

        {/* Description — visible on hover */}
        <motion.p
          className="text-xs font-light text-gray-500 leading-relaxed overflow-hidden"
          animate={{ maxHeight: hovering ? 80 : 0, opacity: hovering ? 1 : 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{ maxHeight: 0, opacity: 0 }}
        >
          {product.description}
        </motion.p>

        {/* Inventory */}
        <p
          className="text-[10px] font-medium mb-4 mt-1"
          style={{ color: product.accent }}
        >
          {product.inventory}
        </p>

        {/* Add to cart */}
        <motion.button
          onClick={handleAddToCart}
          className="w-full py-3 rounded-full text-[11px] font-semibold tracking-[0.18em] uppercase transition-all duration-300 relative overflow-hidden"
          style={{
            backgroundColor: added ? "#16a34a" : product.accent,
            color: "white",
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.2 }}
          id={`add-to-cart-${product.id}`}
          aria-label={`Add ${product.name} to cart`}
        >
          <motion.span
            key={added ? "added" : "add"}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {added ? "✓ Added to Cart" : "Add to Cart ✦"}
          </motion.span>
        </motion.button>
      </div>
    </motion.article>
  );
}
