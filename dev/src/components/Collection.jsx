import { motion } from "framer-motion";
import ProductCard from "./ProductCard";
import { products } from "../data/products";

export default function Collection() {
  return (
    <section id="collection" className="py-28 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <motion.div
          className="mb-16 flex flex-col sm:flex-row sm:items-end justify-between gap-6"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-[1px] bg-gray-300" />
              <span className="text-[10px] font-semibold tracking-[0.3em] uppercase text-gray-400">
                The Collection
              </span>
            </div>
            <h2 className="text-5xl sm:text-6xl font-black tracking-[-0.04em] text-gray-900 leading-none">
              Choose Your
              <br />
              <span className="font-thin text-gray-300">Water Personality.</span>
            </h2>
          </div>
          <p className="max-w-xs text-sm font-light text-gray-400 leading-relaxed sm:text-right">
            Four distinct expressions of premium hydration. Each bottle is a philosophical stance. 
            Choose wisely. Your followers are watching.
          </p>
        </motion.div>

        {/* Product grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>

        {/* Bottom note */}
        <motion.div
          className="mt-12 pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <p className="text-[10px] font-light text-gray-300 tracking-wide text-center sm:text-left">
            All water is sourced from locations that sound impressive. Glitter is FDA-adjacent.
            Personality results may vary based on existing personality levels.
          </p>
          <motion.a
            href="#collection"
            className="text-[11px] font-semibold tracking-[0.2em] uppercase text-gray-400 hover:text-gray-900 transition-colors duration-300 flex items-center gap-2 flex-shrink-0"
            whileHover={{ x: 2 }}
            transition={{ duration: 0.2 }}
            id="view-all-link"
          >
            View All Drops
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
