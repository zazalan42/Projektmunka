import { motion } from "framer-motion";
import { testimonials } from "../data/products";

export default function Testimonials() {
  return (
    <section id="community" className="py-28 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-8 h-[1px] bg-gray-300" />
            <span className="text-[10px] font-semibold tracking-[0.3em] uppercase text-gray-400">
              Social Proof
            </span>
            <div className="w-8 h-[1px] bg-gray-300" />
          </div>
          <h2 className="text-4xl sm:text-5xl font-black tracking-[-0.04em] text-gray-900">
            Real Customers.
            <br />
            <span className="font-thin text-gray-300">Questionable Choices.</span>
          </h2>
        </motion.div>

        {/* Testimonials grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              className="glass-card rounded-2xl p-8 flex flex-col gap-5"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.55,
                delay: i * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{
                y: -4,
                boxShadow: "0 16px 40px -10px rgba(0,0,0,0.08)",
                transition: { duration: 0.3 },
              }}
            >
              {/* Stars */}
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, j) => (
                  <svg key={j} width="12" height="12" viewBox="0 0 24 24" fill="#111" aria-hidden="true">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>

              {/* Quote */}
              <blockquote>
                <p className="text-sm font-light text-gray-700 leading-relaxed italic">
                  "{t.quote}"
                </p>
              </blockquote>

              {/* Author */}
              <div className="flex items-center gap-3 mt-auto">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-200 to-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500">
                  {t.author.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-900">{t.author}</p>
                  <p className="text-[10px] font-light text-gray-400">{t.title}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Trust indicators */}
        <motion.div
          className="mt-16 flex flex-wrap items-center justify-center gap-10 opacity-30"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.3 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          {["As Seen In Vogue", "Forbes 30 Under 30 Regrets", "TIME: Worst Investments", "Buzzfeed Unsolved: Expensive Water"].map((brand) => (
            <span
              key={brand}
              className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-900"
            >
              {brand}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
