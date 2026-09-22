import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { categories } from "../data/products";

const panelVariants = {
  hidden: {
    opacity: 0,
    y: -8,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.22,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.055,
      delayChildren: 0.05,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.98,
    transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
  },
};

const rowVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function CategoryDropdown({ isOpen, onClose }) {
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, onClose]);

  return (
    <div ref={ref} className="relative">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[360px] rounded-2xl overflow-hidden z-50"
            style={{
              background: "rgba(255,255,255,0.88)",
              backdropFilter: "blur(40px) saturate(200%)",
              WebkitBackdropFilter: "blur(40px) saturate(200%)",
              border: "1px solid rgba(0,0,0,0.07)",
              boxShadow:
                "0 24px 48px -12px rgba(0,0,0,0.14), 0 0 0 1px rgba(255,255,255,0.7) inset",
            }}
            id="category-dropdown-panel"
          >
            {/* Header strip */}
            <div className="px-5 pt-5 pb-3 border-b border-gray-100/80">
              <p className="text-[9px] font-bold tracking-[0.3em] uppercase text-gray-400">
                Our Collections
              </p>
            </div>

            {/* Category rows */}
            <div className="p-3">
              {categories.map((cat) => (
                <motion.div key={cat.slug} variants={rowVariants}>
                  <Link
                    to={`/category/${cat.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-4 px-3 py-3.5 rounded-xl hover:bg-black/[0.035] transition-colors duration-200 group"
                    id={`dropdown-cat-${cat.slug}`}
                  >
                    {/* Color dot */}
                    <div
                      className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-lg"
                      style={{ backgroundColor: cat.accentLight }}
                    >
                      {cat.emoji}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-gray-900 leading-tight group-hover:text-black transition-colors">
                        {cat.label}
                      </p>
                      <p className="text-[11px] font-light text-gray-400 leading-snug mt-0.5 truncate">
                        {cat.tagline}
                      </p>
                    </div>

                    {/* Arrow */}
                    <motion.svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-gray-300 group-hover:text-gray-600 flex-shrink-0 transition-colors"
                      animate={{ x: 0 }}
                      whileHover={{ x: 2 }}
                    >
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </motion.svg>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Footer: View All */}
            <div className="px-5 pb-4 pt-1 border-t border-gray-100/80">
              <Link
                to="/category/all"
                onClick={onClose}
                className="flex items-center justify-between w-full py-2 group"
                id="dropdown-view-all"
              >
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400 group-hover:text-gray-900 transition-colors duration-200">
                  View Entire Collection
                </span>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-gray-300 group-hover:text-gray-700 transition-colors"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
