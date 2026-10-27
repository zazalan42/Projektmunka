import { motion } from "framer-motion";

export default function Footer() {
  const year = new Date().getFullYear();

  const links = {
    Products: ["All Water", "Seasonal Drops", "Limited Edition", "Gift Hydration"],
    Company: ["About Us", "Philosophy", "Investors", "Press Kit"],
    Support: ["FAQ", "Shipping", "Returns", "Contact a Human"],
    Legal: ["Privacy Policy", "Terms", "Cookie Settings", "Disclaimer"],
  };

  return (
    <footer className="bg-gray-950 text-white pt-20 pb-10 px-6">
      <div className="max-w-7xl mx-auto">
        {/* CTA Banner */}
        <motion.div
          className="rounded-2xl p-10 sm:p-14 mb-20 text-center overflow-hidden relative"
          style={{
            background: "linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Decorative gradient blobs */}
          <div
            className="absolute -top-20 -left-20 w-64 h-64 rounded-full blur-3xl opacity-20"
            style={{ background: "#d946ef" }}
          />
          <div
            className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-10"
            style={{ background: "#f43f7e" }}
          />

          <div className="relative z-10">
            <span className="text-[10px] font-semibold tracking-[0.3em] uppercase text-gray-500 mb-4 block">
              Join the Circle
            </span>
            <h3 className="text-4xl sm:text-5xl font-black tracking-[-0.03em] mb-4 text-white">
              You're Almost a
              <br />
              Main Character.
            </h3>
            <p className="text-sm font-light text-gray-400 mb-8 max-w-md mx-auto">
              Subscribe for early access to limited drops, exclusive flavors, 
              and our quarterly philosophical newsletter about water.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 bg-white/5 border border-white/10 rounded-full px-5 py-3 text-sm font-light text-white placeholder-gray-600 focus:outline-none focus:border-white/30 transition-colors"
                id="newsletter-email"
              />
              <motion.button
                className="bg-white text-black text-[11px] font-bold tracking-[0.18em] uppercase px-6 py-3 rounded-full hover:bg-gray-100 transition-colors flex-shrink-0"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.2 }}
                id="newsletter-submit-btn"
              >
                Subscribe ✦
              </motion.button>
            </div>
            <p className="mt-3 text-[10px] text-gray-600 font-light">
              No spam. Just water content. Possibly a haiku about hydration every quarter.
            </p>
          </div>
        </motion.div>

        {/* Links grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16 border-b border-white/5 pb-16">
          {Object.entries(links).map(([category, items], i) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
            >
              <h4 className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-600 mb-5">
                {category}
              </h4>
              <ul className="flex flex-col gap-3">
                {items.map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-sm font-light text-gray-500 hover:text-white transition-colors duration-300"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
              <span className="text-black text-[8px] font-bold tracking-widest">AL</span>
            </div>
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-gray-600">
              Aqua Luxe
            </span>
          </div>
          <p className="text-[10px] font-light text-gray-700 text-center">
            © {year} Aqua Luxe, Inc. All rights reserved. Water is a human right but this water is not free.
          </p>
          <div className="flex gap-4">
            {/* Social icons */}
            {[
              { label: "Instagram", path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" },
              { label: "TikTok", path: "M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.28 6.28 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.79a4.85 4.85 0 0 1-1.01-.1z" },
            ].map(({ label, path }) => (
              <motion.a
                key={label}
                href="#"
                aria-label={label}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors duration-300 text-gray-500 hover:text-white"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={path} />
                </svg>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
