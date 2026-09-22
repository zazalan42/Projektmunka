import { motion } from "framer-motion";

export default function Philosophy() {
  const pillars = [
    {
      number: "01",
      title: "Sourced From Places",
      body: "Our water originates from locations we describe using words like 'remote,' 'pristine,' and 'spiritually significant.' We have not verified any of these claims.",
    },
    {
      number: "02",
      title: "Filtered Through Vibes",
      body: "Our proprietary 12-stage filtration process removes impurities and adds personality. Stage 7 is a mandatory affirmation session. Stage 11 is manifesting.",
    },
    {
      number: "03",
      title: "Certified by Something",
      body: "Our certifications include several badges we designed ourselves, one award from an organization that no longer exists, and a LinkedIn endorsement.",
    },
  ];

  return (
    <section id="philosophy" className="py-28 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-start">
          {/* Left: title */}
          <motion.div
            className="lg:sticky lg:top-32"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-[1px] bg-gray-300" />
              <span className="text-[10px] font-semibold tracking-[0.3em] uppercase text-gray-400">
                Philosophy
              </span>
            </div>
            <h2 className="text-5xl sm:text-6xl font-black tracking-[-0.04em] text-gray-900 leading-none mb-6">
              Why Water
              <br />
              Should Cost
              <br />
              <span className="font-thin text-gray-300">This Much.</span>
            </h2>
            <p className="text-sm font-light text-gray-500 leading-relaxed max-w-sm">
              Genuinely, we have thought about this extensively. We came up with three reasons. 
              Two of them are the same reason worded differently.
            </p>
          </motion.div>

          {/* Right: pillars */}
          <div className="flex flex-col gap-12">
            {pillars.map((pillar, i) => (
              <motion.div
                key={pillar.number}
                className="flex gap-8 items-start"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.55,
                  delay: i * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <span className="text-[10px] font-bold tracking-[0.15em] text-gray-300 mt-1 flex-shrink-0 w-6">
                  {pillar.number}
                </span>
                <div className="border-t border-gray-100 pt-6 flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-3">{pillar.title}</h3>
                  <p className="text-sm font-light text-gray-500 leading-relaxed">{pillar.body}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
