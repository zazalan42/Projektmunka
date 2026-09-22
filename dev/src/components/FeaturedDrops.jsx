import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { products } from "../data/products";
import ProductCard from "./ProductCard";

// The 3 featured products shown on the home page teaser
const FEATURED_IDS = [1, 2, 4];
const featured = products.filter((p) => FEATURED_IDS.includes(p.id));

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

export default function FeaturedDrops() {
  return (
    <section id="featured-drops" className="py-28 px-6 bg-white">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div
          className="mb-16 flex flex-col sm:flex-row sm:items-end justify-between gap-6"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-[1px] bg-gray-300" />
              <span className="text-[10px] font-semibold tracking-[0.3em] uppercase text-gray-400">
                Featured Drops
              </span>
            </div>
            <h2 className="text-5xl sm:text-[3.5rem] font-black tracking-[-0.04em] text-gray-900 leading-none">
              The Ones
              <br />
              <span className="font-thin text-gray-300">Worth Overpaying For.</span>
            </h2>
          </div>

          {/* View All CTA */}
          <Link
            to="/category/all"
            id="featured-view-all-link"
          >
            <motion.span
              className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-gray-400 hover:text-gray-900 transition-colors duration-300 group"
              whileHover={{ x: 2 }}
              transition={{ duration: 0.2 }}
            >
              View Full Collection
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
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </motion.span>
          </Link>
        </motion.div>

        {/* Product grid — 3 cols, staggered */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
        >
          {featured.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </motion.div>

        {/* Bottom CTA block */}
        <motion.div
          className="mt-16 flex flex-col items-center gap-5 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-sm font-light text-gray-400 max-w-sm">
            These are just the highlights. The full collection contains 4 expressions of premium
            hydration, each more unnecessary than the last.
          </p>
          <Link to="/category/all" id="featured-bottom-view-all">
            <motion.button
              className="inline-flex items-center gap-3 border border-gray-200 text-gray-700 text-[11px] font-semibold tracking-[0.2em] uppercase px-8 py-4 rounded-full hover:border-gray-900 hover:text-gray-900 transition-all duration-300"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.2 }}
            >
              Explore All Water Personalities ✦
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
