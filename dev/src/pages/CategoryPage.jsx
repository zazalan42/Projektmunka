import { useParams, Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { products, categories } from "../data/products";
import ProductCard from "../components/ProductCard";

const pageVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const headerVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const gridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};

export default function CategoryPage() {
  const { slug } = useParams();

  // "all" is a special slug showing every product
  const isAll = slug === "all";
  const category = isAll ? null : categories.find((c) => c.slug === slug);

  // 404 — unknown slug
  if (!isAll && !category) {
    return <Navigate to="/" replace />;
  }

  const filteredProducts = isAll
    ? products
    : products.filter((p) => p.category === slug);

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-white pt-20"
    >
      {/* ── Page Header ─────────────────────────────────────── */}
      <div
        className="relative overflow-hidden border-b border-gray-100"
        style={
          category
            ? {
                background: `linear-gradient(135deg, ${category.accentLight} 0%, #ffffff 60%)`,
              }
            : { background: "#fafafa" }
        }
      >
        {/* Decorative blob */}
        {category && (
          <div
            className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none"
            style={{ background: category.accentColor }}
          />
        )}

        <div className="max-w-7xl mx-auto px-6 py-20 sm:py-28">
          {/* Breadcrumb */}
          <motion.div
            className="flex items-center gap-2 mb-8"
            variants={headerVariants}
            initial="hidden"
            animate="visible"
          >
            <Link
              to="/"
              className="text-[10px] font-semibold tracking-[0.2em] uppercase text-gray-400 hover:text-gray-700 transition-colors"
            >
              Home
            </Link>
            <span className="text-gray-300 text-xs">›</span>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-gray-400">
              Collections
            </span>
            <span className="text-gray-300 text-xs">›</span>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-gray-700">
              {isAll ? "All Products" : category.label}
            </span>
          </motion.div>

          {/* Category name + meta */}
          <motion.div
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.08 }}
          >
            {category && (
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                    style={{ backgroundColor: category.accentLight }}
                  >
                    {category.emoji}
                  </div>
                  <span
                    className="text-[10px] font-bold tracking-[0.25em] uppercase"
                    style={{ color: category.accentColor }}
                  >
                    {category.label}
                  </span>
                </div>
              </div>
            )}

            <h1 className="text-5xl sm:text-7xl font-black tracking-[-0.04em] text-gray-900 leading-none mb-4">
              {isAll ? (
                <>
                  The Full
                  <br />
                  <span className="font-thin text-gray-300">Collection.</span>
                </>
              ) : (
                <>
                  {category.label.split(" ")[0]}
                  <br />
                  <span className="font-thin text-gray-300">
                    {category.label.split(" ").slice(1).join(" ") || "Collection."}
                  </span>
                </>
              )}
            </h1>

            <p className="text-sm font-light text-gray-500 max-w-lg leading-relaxed mt-4">
              {isAll
                ? "Every expression of our absurd hydration philosophy. Four products. Each more questionable than the last. Priced accordingly."
                : category.description}
            </p>
          </motion.div>

          {/* Stats strip */}
          <motion.div
            className="flex gap-8 mt-10 pt-8 border-t border-gray-200/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <div>
              <p className="text-2xl font-black text-gray-900">{filteredProducts.length}</p>
              <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-gray-400 mt-0.5">
                {filteredProducts.length === 1 ? "Expression" : "Expressions"}
              </p>
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900">
                ${Math.min(...filteredProducts.map((p) => p.price))}+
              </p>
              <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-gray-400 mt-0.5">
                Starting Price
              </p>
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900">∞</p>
              <p className="text-[10px] font-medium tracking-[0.15em] uppercase text-gray-400 mt-0.5">
                Hydration Potential
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Product Grid ─────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          variants={gridVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </motion.div>

        {/* Empty state (shouldn't happen with current data, but just in case) */}
        {filteredProducts.length === 0 && (
          <motion.div
            className="flex flex-col items-center gap-4 py-24 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="text-5xl">💧</span>
            <h3 className="text-xl font-bold text-gray-900">No Water Here.</h3>
            <p className="text-sm font-light text-gray-400 max-w-xs">
              This collection is currently as empty as a minimalist's apartment. Check back soon.
            </p>
            <Link to="/" className="mt-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-gray-500 hover:text-gray-900 transition-colors border-b border-current pb-0.5">
              Return Home
            </Link>
          </motion.div>
        )}

        {/* Cross-collection links */}
        <motion.div
          className="mt-20 pt-12 border-t border-gray-100"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <p className="text-[10px] font-semibold tracking-[0.3em] uppercase text-gray-400 mb-6 text-center">
            Explore Other Collections
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            {categories
              .filter((c) => c.slug !== slug)
              .map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 hover:border-gray-400 transition-all duration-300 group"
                  id={`cross-link-${cat.slug}`}
                >
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs"
                    style={{ backgroundColor: cat.accentLight }}
                  >
                    {cat.emoji}
                  </span>
                  <span className="text-[11px] font-medium tracking-[0.1em] uppercase text-gray-500 group-hover:text-gray-900 transition-colors">
                    {cat.label}
                  </span>
                </Link>
              ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
