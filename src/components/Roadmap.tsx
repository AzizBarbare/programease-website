import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useTranslate } from '../i18n/context'
import TextReveal from './TextReveal'

const stepVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.9 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      delay: i * 0.18,
      type: 'spring' as const,
      stiffness: 70,
      damping: 16,
    },
  }),
}

export default function Roadmap() {
  const { t } = useTranslate()
  const lineRef = useRef<HTMLDivElement>(null)
  const lineInView = useInView(lineRef, { once: true, margin: '-100px' })

  const steps = [
    {
      week: t('road.step1Week'),
      title: t('road.step1Title'),
      desc: t('road.step1Desc'),
      icon: '1',
    },
    {
      week: t('road.step2Week'),
      title: t('road.step2Title'),
      desc: t('road.step2Desc'),
      icon: '2',
    },
    {
      week: t('road.step3Week'),
      title: t('road.step3Title'),
      desc: t('road.step3Desc'),
      icon: '3',
    },
    {
      week: t('road.step4Week'),
      title: t('road.step4Title'),
      desc: t('road.step4Desc'),
      icon: '\u221E',
    },
  ]

  return (
    <section className="relative py-24 sm:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <TextReveal
            text={`${t('road.headline')} ${t('road.headlineHighlight')}`}
            highlight={t('road.headlineHighlight')}
            as="h2"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold"
          />
        </motion.div>

        <div ref={lineRef} className="relative">
          <motion.div
            className="hidden lg:block absolute top-12 left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent origin-left"
            initial={{ scaleX: 0 }}
            animate={lineInView ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />

          <div className="grid lg:grid-cols-4 gap-6 sm:gap-8">
            {steps.map((s, i) => (
              <motion.div
                key={s.week}
                custom={i}
                variants={stepVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-80px' }}
                className="relative flex flex-col items-center text-center"
              >
                <motion.div
                  className="relative z-10 w-14 h-14 rounded-full bg-surface border border-white/10 flex items-center justify-center text-base font-bold text-cyan mb-4"
                  whileHover={{ scale: 1.15, borderColor: 'rgba(6,182,212,0.6)', boxShadow: '0 0 25px rgba(6,182,212,0.15)' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                >
                  {s.icon}
                </motion.div>
                {i < steps.length - 1 && (
                  <div className="lg:hidden w-px h-6 bg-gradient-to-b from-cyan/30 to-transparent" />
                )}
                <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan/80 mb-1">{s.week}</h3>
                <h4 className="text-base font-bold text-white/80 mb-2">{s.title}</h4>
                <p className="text-sm text-white/35 max-w-[220px]">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
