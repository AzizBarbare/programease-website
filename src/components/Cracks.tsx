import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useTranslate } from '../i18n/context'
interface Props {
  onAnimated: () => void
}

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, delay: i * 0.12, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
}

export default function Cracks({}: Props) {
  const { t } = useTranslate()
  const sectionRef = useRef<HTMLDivElement>(null)
  const inView = useInView(sectionRef, { once: true, margin: '-100px' })
  const shouldGlow = false

  const cards = [
    { title: t('cracks.card1Title'), desc: t('cracks.card1Desc') },
    { title: t('cracks.card2Title'), desc: t('cracks.card2Desc') },
    { title: t('cracks.card3Title'), desc: t('cracks.card3Desc') },
    { title: t('cracks.card4Title'), desc: t('cracks.card4Desc') },
  ]

  return (
    <section ref={sectionRef} id="cracks-section" className="relative py-24 sm:py-32 px-4 overflow-hidden bg-grid">
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-20"
        viewBox="0 0 1440 800"
        preserveAspectRatio="none"
      >
        <motion.path
          d="M200,100 L400,200 L350,350 L550,450 L500,600"
          stroke="#ff0040" strokeWidth="1" fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={inView ? { pathLength: 1, opacity: 0.2 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 1.5, delay: 0.3, ease: 'easeOut' }}
        />
        <motion.path
          d="M800,150 L700,300 L850,400 L780,550 L900,650"
          stroke="#ff00ff" strokeWidth="0.8" fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={inView ? { pathLength: 1, opacity: 0.15 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 1.5, delay: 0.8, ease: 'easeOut' }}
        />
        <motion.path
          d="M1100,200 L1050,350 L1150,450 L1080,600"
          stroke="#ff0040" strokeWidth="0.8" fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={inView ? { pathLength: 1, opacity: 0.15 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 1.5, delay: 1.3, ease: 'easeOut' }}
        />
      </svg>

      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold">{t('cracks.headline')}</h2>
          <p className="mt-4 text-lg text-white/40 max-w-2xl mx-auto">{t('cracks.subheadline')}</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {cards.map((c, i) => (
            <motion.div
              key={c.title}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.3 } }}
              className={`relative rounded-2xl border border-crimson/12 bg-gradient-to-b from-crimson/8 to-transparent p-6 ${
                shouldGlow && (i === 0 || i === 3) ? 'neon-glow' : ''
              }`}
              style={{
                boxShadow: shouldGlow && (i === 0 || i === 3) ? '0 0 30px rgba(255,0,64,0.15)' : 'none',
              }}
            >
              <div className="w-10 h-10 rounded-xl bg-crimson/15 flex items-center justify-center mb-4"
                style={{ boxShadow: '0 0 15px rgba(255,0,64,0.15)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ff0040" strokeWidth="2">
                  <path d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white/80">{c.title}</h3>
              <p className="mt-2 text-sm text-white/35 leading-relaxed">{c.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
