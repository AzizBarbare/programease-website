import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useTranslate } from '../i18n/context'
import TextReveal from './TextReveal'

interface Props {
  onReached: () => void
}

const moduleVariants = {
  hidden: { opacity: 0, y: 50, scale: 0.9 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      delay: i * 0.1,
      type: 'spring' as const,
      stiffness: 80,
      damping: 15,
    },
  }),
}

const neonMap: Record<string, string> = {
  '0': '#00fff7',
  '1': '#ff00ff',
  '2': '#39ff14',
  '3': '#ff6a00',
  '4': '#aa44ff',
}

export default function Solution({}: Props) {
  const { t } = useTranslate()
  const sectionRef = useRef<HTMLDivElement>(null)
  const inView = useInView(sectionRef, { once: true, margin: '-100px' })
  const modules = [
    { name: t('solution.module1Name'), desc: t('solution.module1Desc'), icon: 'D' },
    { name: t('solution.module2Name'), desc: t('solution.module2Desc'), icon: 'R' },
    { name: t('solution.module3Name'), desc: t('solution.module3Desc'), icon: 'Rc' },
    { name: t('solution.module4Name'), desc: t('solution.module4Desc'), icon: 'Ds' },
    { name: t('solution.module5Name'), desc: t('solution.module5Desc'), icon: 'T' },
  ]

  return (
    <section ref={sectionRef} className="relative py-24 sm:py-32 px-4 overflow-hidden bg-grid-2">
      <motion.div
        className="absolute top-1/3 right-0 w-[500px] h-[500px] rounded-full bg-magenta/10 blur-[120px] pointer-events-none"
        animate={inView ? { scale: [1, 1.2, 1], opacity: [0.15, 0.3, 0.15] } : {}}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <TextReveal text={t('solution.headline')} as="h2" className="text-3xl sm:text-4xl md:text-5xl font-extrabold" />
          <p className="mt-4 text-lg text-white/40 max-w-3xl mx-auto">{t('solution.subheadline')}</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-5">
          {modules.map((m, i) => {
            const neonColor = neonMap[i] || '#00fff7'
            return (
              <motion.div
                key={m.name}
                custom={i}
                variants={moduleVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
                whileHover={{ y: -8, scale: 1.03, transition: { duration: 0.3 } }}
                className="relative rounded-2xl border border-white/8 bg-gradient-to-b from-cyan/8 to-transparent p-6 flex flex-col items-center text-center"
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 font-bold text-lg"
                  style={{
                    backgroundColor: `${neonColor}15`,
                    color: neonColor,
                    boxShadow: `0 0 20px ${neonColor}10`,
                  }}>
                  {m.icon}
                </div>
                <h3 className="text-base font-bold text-white/80">{m.name}</h3>
                <p className="mt-2 text-xs text-white/35 leading-relaxed">{m.desc}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
