import { useState, useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { categories } from "../data/products";
import CategoryDropdown from "./CategoryDropdown";

const menuOverlayVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
  },
};

const menuItemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.07 + 0.1,
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
  exit: (i) => ({
    opacity: 0,
    y: -12,
    transition: {
      delay: i * 0.025,
      duration: 0.22,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

const mobileSubItemVariants = {
  hidden: { opacity: 0, height: 0, y: -4 },
  visible: {
    opacity: 1,
    height: "auto",
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    height: 0,
    y: -4,
    transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
  },
};

const staticLinks = [
  { label: "Philosophy", href: "/#philosophy" },
  { label: "Journal", href: "#" },
];

export default function Navbar({ onLoginOpen }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const categoriesRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  // Close dropdown on route change (navigation)
  const handleNavClose = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
    setMobileCatsOpen(false);
  };

  return (
    <>
      {/* ── Sticky nav bar ─────────────────────────────────────── */}
      <motion.nav
        className="fixed top-0 left-0 right-0 z-50"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          className={`glass-nav transition-all duration-500 ${
            scrolled ? "py-3" : "py-5"
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">

            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-2 group"
              onClick={handleNavClose}
            >
              <motion.div
                className="flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <div className="w-7 h-7 rounded-full bg-black flex items-center justify-center">
                  <span className="text-white text-[9px] font-bold tracking-widest">AL</span>
                </div>
                <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-gray-900">
                  Aqua Luxe
                </span>
              </motion.div>
            </Link>

            {/* ── Desktop nav links ─────────────────────────── */}
            <div className="hidden md:flex items-center gap-7">

              {/* Categories trigger (hover) */}
              <div
                ref={categoriesRef}
                className="relative"
                onMouseEnter={() => setDropdownOpen(true)}
                onMouseLeave={() => setDropdownOpen(false)}
              >
                <motion.button
                  onClick={() => setDropdownOpen((v) => !v)}
                  className={`flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase transition-colors duration-200 ${
                    dropdownOpen ? "text-gray-900" : "text-gray-500 hover:text-gray-900"
                  }`}
                  whileHover={{ y: -1 }}
                  transition={{ duration: 0.2 }}
                  id="nav-categories-btn"
                  aria-haspopup="true"
                  aria-expanded={dropdownOpen}
                >
                  Categories
                  <motion.svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    animate={{ rotate: dropdownOpen ? 180 : 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </motion.svg>
                </motion.button>

                {/* Dropdown panel */}
                <CategoryDropdown
                  isOpen={dropdownOpen}
                  onClose={() => setDropdownOpen(false)}
                />
              </div>

              {/* Static nav links */}
              {staticLinks.map((link) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  className="text-[11px] font-medium tracking-[0.12em] uppercase text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  whileHover={{ y: -1 }}
                  transition={{ duration: 0.2 }}
                >
                  {link.label}
                </motion.a>
              ))}
            </div>

            {/* ── Right actions ─────────────────────────────── */}
            <div className="flex items-center gap-4">
              <motion.button
                onClick={onLoginOpen}
                className="hidden md:block text-[11px] font-medium tracking-[0.12em] uppercase text-gray-500 hover:text-gray-900 transition-colors duration-200"
                whileHover={{ y: -1 }}
                transition={{ duration: 0.2 }}
                id="nav-login-btn"
              >
                Login
              </motion.button>

              {/* Cart */}
              <motion.button
                className="relative w-8 h-8 flex items-center justify-center text-gray-700 hover:text-gray-900 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
                id="nav-cart-btn"
                aria-label="Shopping cart"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-black rounded-full text-white text-[8px] font-bold flex items-center justify-center">
                  3
                </span>
              </motion.button>

              {/* Hamburger (mobile only) */}
              <motion.button
                onClick={() => setMenuOpen(!menuOpen)}
                className="md:hidden w-8 h-8 flex flex-col items-center justify-center gap-[5px]"
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.15 }}
                id="hamburger-btn"
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
              >
                <motion.span
                  className="w-5 h-[1.5px] bg-gray-900 block origin-center"
                  animate={menuOpen ? { rotate: 45, y: 6.5 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.span
                  className="w-5 h-[1.5px] bg-gray-900 block"
                  animate={menuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.2 }}
                />
                <motion.span
                  className="w-5 h-[1.5px] bg-gray-900 block origin-center"
                  animate={menuOpen ? { rotate: -45, y: -6.5 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* ── Mobile full-screen overlay ──────────────────────────── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-40 glass-overlay flex flex-col items-center justify-center"
            variants={menuOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            id="mobile-menu-overlay"
          >
            <div className="absolute inset-0" onClick={() => setMenuOpen(false)} />

            <nav className="relative z-10 flex flex-col items-center gap-7 w-full px-8 max-w-sm">

              {/* Categories (expandable) */}
              <motion.div
                custom={0}
                variants={menuItemVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="w-full flex flex-col items-center"
              >
                <button
                  onClick={() => setMobileCatsOpen((v) => !v)}
                  className="flex items-center gap-2 text-4xl font-extralight tracking-[0.1em] uppercase text-gray-900 hover:text-gray-400 transition-colors duration-300"
                  id="mobile-categories-btn"
                >
                  Categories
                  <motion.svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    animate={{ rotate: mobileCatsOpen ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                    className="mt-1"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </motion.svg>
                </button>

                {/* Mobile sub-categories */}
                <AnimatePresence>
                  {mobileCatsOpen && (
                    <motion.div
                      variants={mobileSubItemVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="overflow-hidden w-full mt-4 flex flex-col gap-1"
                    >
                      {categories.map((cat) => (
                        <Link
                          key={cat.slug}
                          to={`/category/${cat.slug}`}
                          onClick={handleNavClose}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-black/[0.03] hover:bg-black/[0.06] transition-colors duration-200"
                          id={`mobile-cat-${cat.slug}`}
                        >
                          <span
                            className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                            style={{ backgroundColor: cat.accentLight }}
                          >
                            {cat.emoji}
                          </span>
                          <span className="text-sm font-medium text-gray-700">
                            {cat.label}
                          </span>
                        </Link>
                      ))}
                      <Link
                        to="/category/all"
                        onClick={handleNavClose}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 mt-1 text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400 hover:text-gray-700 transition-colors"
                        id="mobile-view-all"
                      >
                        View All ✦
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Static links */}
              {staticLinks.map((link, i) => (
                <motion.a
                  key={link.label}
                  custom={i + 1}
                  variants={menuItemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  href={link.href}
                  onClick={handleNavClose}
                  className="text-4xl font-extralight tracking-[0.1em] uppercase text-gray-900 hover:text-gray-400 transition-colors duration-300"
                  id={`mobile-nav-${link.label.toLowerCase()}`}
                >
                  {link.label}
                </motion.a>
              ))}

              {/* Login */}
              <motion.div
                custom={staticLinks.length + 1}
                variants={menuItemVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="mt-2"
              >
                <button
                  onClick={() => { setMenuOpen(false); onLoginOpen(); }}
                  className="text-[11px] font-semibold tracking-[0.2em] uppercase text-gray-500 hover:text-gray-900 transition-colors border-b border-current pb-0.5"
                  id="mobile-login-btn"
                >
                  Login / Register
                </button>
              </motion.div>
            </nav>

            <motion.p
              className="absolute bottom-10 text-[10px] tracking-[0.25em] uppercase text-gray-300 font-light"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.45, duration: 0.4 } }}
              exit={{ opacity: 0 }}
            >
              Hydration for the Evolved Palette™
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
