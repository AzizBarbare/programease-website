import { motion } from 'framer-motion'
import { useTranslate } from '../i18n/context'
import TextReveal from './TextReveal'

const listItemVariants = {
  hidden: { opacity: 0, x: -20, scale: 0.98 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.35, delay: i * 0.06, ease: 'easeOut' as const },
  }),
}

const listItemVariantsRight = {
  hidden: { opacity: 0, x: 20, scale: 0.98 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.35, delay: i * 0.06, ease: 'easeOut' as const },
  }),
}

export default function Differentiator() {
  const { t } = useTranslate()

  const traditional = [
    t('diff.trad1'), t('diff.trad2'), t('diff.trad3'),
    t('diff.trad4'), t('diff.trad5'), t('diff.trad6'),
  ]
  const boaaS = [
    t('diff.boaaS1'), t('diff.boaaS2'), t('diff.boaaS3'),
    t('diff.boaaS4'), t('diff.boaaS5'), t('diff.boaaS6'),
  ]

  return (
    <section className="relative py-24 sm:py-32 px-4 bg-grid">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <TextReveal
            text={`${t('diff.headline')} ${t('diff.headlineHighlight')}`}
            highlight={t('diff.headlineHighlight')}
            as="h2"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold"
          />
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
          <motion.div
            initial={{ opacity: 0, x: -50, scale: 0.97 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            whileHover={{ y: -4 }}
            className="rounded-2xl border border-crimson/15 bg-crimson/[0.02] p-6 sm:p-8"
          >
            <h3 className="text-xl font-bold text-crimson mb-6 flex items-center gap-2">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ff0040" strokeWidth="2.5">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
              {t('diff.traditionalTitle')}
            </h3>
            <ul className="space-y-4">
              {traditional.map((item, i) => (
                <motion.li
                  key={item}
                  custom={i}
                  variants={listItemVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-30px' }}
                  className="flex items-start gap-3 text-white/40 text-sm"
                >
                  <svg className="mt-0.5 shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff0040" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                  {item}
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.97 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            whileHover={{ y: -4 }}
            className="rounded-2xl border border-cyan/20 bg-cyan/[0.03] p-6 sm:p-8 relative"
            style={{ boxShadow: '0 0 30px rgba(0,255,247,0.05)' }}
          >
            <motion.div
              className="absolute inset-0 rounded-2xl bg-gradient-to-b from-cyan/5 to-transparent pointer-events-none"
              animate={{ opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
            <h3 className="relative text-xl font-bold text-cyan mb-6 flex items-center gap-2" style={{ textShadow: '0 0 20px rgba(0,255,247,0.3)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00fff7" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              {t('diff.boaaSTitle')}
            </h3>
            <ul className="relative space-y-4">
              {boaaS.map((item, i) => (
                <motion.li
                  key={item}
                  custom={i}
                  variants={listItemVariantsRight}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-30px' }}
                  className="flex items-start gap-3 text-white/70 text-sm font-medium"
                >
                  <svg className="mt-0.5 shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00fff7" strokeWidth="2.5" style={{ filter: 'drop-shadow(0 0 5px rgba(0,255,247,0.4))' }}>
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  {item}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
