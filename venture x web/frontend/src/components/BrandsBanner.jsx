'use client'

import { motion } from 'framer-motion'
import { BRANDS } from '@/data/events'
import { FADE_UP_VARIANTS, HAIRLINE_REVEAL_VARIANTS, VIEWPORT_ONCE } from '@/lib/motion'
import { ECellLogo, KIICLogo } from './BrandLogos'
import MaskedHeading from './MaskedHeading'
import Parallax from './Parallax'

export default function BrandsBanner() {
  const logoMap = {
    'kirti-ecell': <ECellLogo />,
    kiic: <KIICLogo />,
  }

  return (
    <section
      id="partners"
      className="relative z-10 scroll-mt-20 flow flow-partners py-20 sm:py-24 lg:py-28"
    >
      <div className="editorial-container">
        {/* Editorial Section Heading */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <MaskedHeading
            className="shrink-0"
            indexLabel="05 / Presented By"
            dotColor="bg-accent-primary"
            lines={[
              'Two Forces.',
              <span key="arena" className="text-brand-crimson">
                One Arena.
              </span>,
            ]}
          />
          <motion.p
            variants={FADE_UP_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            custom={0.1}
            className="type-body text-text-secondary lg:max-w-md lg:text-right"
          >
            The student entrepreneurship and incubation bodies powering VentureX at Kirti College.
          </motion.p>
        </div>

        {/* Two-Column Museum Plinth */}
        <div className="relative mt-12 sm:mt-14">
          <motion.div
            variants={HAIRLINE_REVEAL_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="editorial-rule origin-left"
          />

          <div className="grid grid-cols-1 divide-y divide-border-subtle border-b border-border-subtle md:grid-cols-2 md:divide-x md:divide-y-0">
            {BRANDS.map((brand, idx) => (
              <motion.article
                key={brand.id}
                variants={FADE_UP_VARIANTS}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                custom={idx * 0.08}
                className={`group flex flex-col justify-between py-10 sm:py-12 ${
                  idx === 0 ? 'md:pr-10 lg:pr-14' : 'md:pl-10 lg:pl-14'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    {logoMap[brand.id]}
                    <span aria-hidden="true">
                      <Parallax
                        distance={idx === 0 ? 10 : 24}
                        className="font-display text-6xl font-black leading-none tracking-tight text-text-primary/[0.08] transition-colors duration-300 group-hover:text-accent-primary/35 sm:text-7xl"
                      >
                        0{idx + 1}
                      </Parallax>
                    </span>
                  </div>

                  <p className="type-index mt-7 text-accent-primary">{brand.role}</p>

                  <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-text-primary sm:text-xl">
                    {brand.shortName}
                  </h3>

                  <p className="type-body mt-3 text-text-secondary">{brand.description}</p>
                </div>

                <div
                  aria-hidden="true"
                  className="mt-8 h-px w-12 bg-border-strong transition-all duration-300 group-hover:w-28 group-hover:bg-accent-primary"
                />
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
