import { useEffect, useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useTranslate } from '../i18n/context'
import TextReveal from './TextReveal'

function CountUpValue({ value }: { value: string }) {
  const match = value.match(/^([\d.]+)(.*)$/)
  const target = match ? parseFloat(match[1]) : 0
  const suffix = match ? match[2] : ''
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-50px' })

  useEffect(() => {
    if (!inView) return
    setCount(0)
    const duration = 2000
    const steps = Math.ceil(duration / 16)
    let step = 0
    const timer = setInterval(() => {
      step++
      const progress = Math.min(step / steps, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(target * eased)
      if (progress >= 1) clearInterval(timer)
    }, 16)
    return () => clearInterval(timer)
  }, [inView, target])

  const display = target % 1 === 0 ? Math.round(count) : count.toFixed(1)

  return <span ref={ref}>{display}{suffix}</span>
}

const audienceVariants = {
  hidden: { opacity: 0, scale: 0.85, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: 'easeOut' as const },
  }),
}

const outcomeVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, delay: i * 0.12, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
}

export default function Ecosystem() {
  const { t } = useTranslate()

  const audiences = [
    t('eco.audience1'),
    t('eco.audience2'),
    t('eco.audience3'),
    t('eco.audience4'),
  ]

  const outcomes = [
    { value: t('eco.outcome1Val'), label: t('eco.outcome1') },
    { value: t('eco.outcome2Val'), label: t('eco.outcome2') },
    { value: t('eco.outcome3Val'), label: t('eco.outcome3') },
    { value: t('eco.outcome4Val'), label: t('eco.outcome4') },
  ]

  return (
    <section className="relative py-24 sm:py-32 px-4 bg-grid-2">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="text-center mb-20"
        >
          <TextReveal text={t('eco.whoWeServe')} as="h2" className="text-2xl sm:text-3xl font-extrabold mb-8" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {audiences.map((a, i) => (
              <motion.div
                key={a}
                custom={i}
                variants={audienceVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
                whileHover={{ y: -4, scale: 1.03 }}
                className="rounded-xl border border-cyan/10 bg-cyan/[0.02] px-6 py-5 text-center glass-card-hover"
              >
                <span className="text-sm font-semibold text-white/60">{a}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <TextReveal text={t('eco.whatYouGet')} as="h2" className="text-2xl sm:text-3xl font-extrabold mb-8" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {outcomes.map((o, i) => (
              <motion.div
                key={o.label}
                custom={i}
                variants={outcomeVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
                whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.3 } }}
                className="rounded-2xl border border-white/8 bg-gradient-to-b from-white/[0.03] to-transparent p-6 glass-card-hover"
              >
                <div className="text-4xl sm:text-5xl font-extrabold text-gradient mb-2">
                  <CountUpValue value={o.value} />
                </div>
                <div className="text-sm text-white/40">{o.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
