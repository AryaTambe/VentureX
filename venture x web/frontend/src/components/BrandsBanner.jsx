import { motion } from 'framer-motion'
import { BRANDS } from '../data/events'
import { ECellLogo, KIICLogo } from './BrandLogos'

export default function BrandsBanner() {
  const logoMap = {
    'kirti-ecell': <ECellLogo />,
    kiic: <KIICLogo />,
  }

  return (
    <section id="partners" className="relative z-10 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="font-tech text-xs font-bold tracking-[0.3em] text-[#ff4d58] uppercase">
            Powerhouse Collaboration
          </span>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-wide text-white sm:text-3xl">
            TWO FORCES. ONE ARENA.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {BRANDS.map((brand, idx) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              whileHover={{ y: -4 }}
              className="cyber-chamfer group relative bg-gradient-to-b from-[#ff1e2d]/45 via-[#ff1e2d]/15 to-zinc-800/40 p-[1px] transition-all duration-300 hover:from-[#ff1e2d] hover:via-[#ff4d58]/50"
            >
              <div className="cyber-chamfer flex h-full flex-col justify-between bg-[#09090d]/95 p-6">
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    {logoMap[brand.id]}
                    <span className="font-tech text-[10px] font-bold tracking-[0.2em] text-zinc-500 uppercase">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="mb-2 inline-block rounded-sm border border-[#ff1e2d]/30 bg-[#ff1e2d]/10 px-2.5 py-0.5 font-tech text-[11px] font-semibold tracking-wider text-[#ff7a85] uppercase">
                    {brand.role}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {brand.description}
                  </p>
                </div>

                <div className="mt-5 h-[2px] w-12 bg-gradient-to-r from-[#ff1e2d] to-transparent transition-all duration-300 group-hover:w-full" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
