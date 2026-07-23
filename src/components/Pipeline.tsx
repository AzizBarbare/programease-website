import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslate } from '../i18n/context'
import { modules, colorMap, frontBg, backBorder } from '../data/pipeline'

export default function Pipeline() {
  const { t } = useTranslate()
  const [flipped, setFlipped] = useState<string | null>(null)

  return (
    <section className="relative py-24 sm:py-32 px-4 overflow-hidden">
      <motion.div
        className="absolute top-1/2 right-0 w-[500px] h-[500px] rounded-full bg-cyan/8 blur-[120px] pointer-events-none"
        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center gap-3 justify-center mb-5">
            <div className="h-px flex-1 max-w-32 bg-gradient-to-r from-transparent to-cyan/20" />
            <span className="text-xs font-semibold text-cyan/40 uppercase tracking-[0.15em] font-mono">
              &lt;Processing Pipeline /&gt;
            </span>
            <div className="h-px flex-1 max-w-32 bg-gradient-to-l from-transparent to-cyan/20" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white/90">
            End-to-End <span className="text-gradient">Data Flow</span>
          </h2>
          <p className="mt-3 text-base text-white/40 max-w-2xl mx-auto">
            Four interconnected stages that transform raw payment data into reconciled, compliant, and actionable business insights.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto">
          {modules.map((m) => {
            const isFlipped = flipped === m.id

            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: modules.indexOf(m) * 0.1 }}
                className="group"
                style={{ perspective: '800px' }}
              >
                <div
                  className="relative w-full cursor-pointer"
                  style={{
                    transformStyle: 'preserve-3d',
                    height: '280px',
                    transform: isFlipped ? 'rotateY(180deg)' : 'none',
                    transition: 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)',
                  }}
                  onClick={() => setFlipped(isFlipped ? null : m.id)}
                >
                  {/* FRONT */}
                  <div
                    className="absolute inset-0 p-4 sm:p-5 rounded-xl border bg-gradient-to-b from-deep/90 to-deep/60 backdrop-blur-sm flex flex-col"
                    style={{
                      backfaceVisibility: 'hidden',
                      borderColor: `color-mix(in srgb, var(--color-${m.color}) 30%, transparent)`,
                      background: `linear-gradient(to bottom, color-mix(in srgb, var(--color-${m.color}) 8%, #050508) 0%, color-mix(in srgb, var(--color-${m.color}) 3%, #050508) 100%)`,
                    }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded border"
                        style={{
                          color: `var(--color-${m.color})`,
                          borderColor: `color-mix(in srgb, var(--color-${m.color}) 20%, transparent)`,
                          backgroundColor: `color-mix(in srgb, var(--color-${m.color}) 10%, transparent)`,
                        }}
                      >
                        MODULE {m.num}
                      </span>
                      <span className="text-[11px] font-mono font-bold" style={{ color: `var(--color-${m.color})` }}>
                        {m.num}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white/90 mb-0.5">{t(m.nameKey)}</h3>
                    <p className="text-[10px] text-white/40 mb-3 font-medium">{t(m.descKey)}</p>

                    <div className="flex-1 flex flex-col justify-center gap-2">
                      <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-white/[0.03]">
                        <div className="w-1.5 h-1.5 rounded-full bg-rose/70 shrink-0" />
                        <span className="text-[10px] text-white/40">In</span>
                        <span className="text-[10px] text-white/70 ml-auto truncate max-w-[120px]">{t(m.inputKey)}</span>
                      </div>
                      <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-white/[0.03]">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan/70 shrink-0" />
                        <span className="text-[10px] text-white/40">Engine</span>
                        <span className="text-[10px] text-white/70 ml-auto truncate max-w-[120px]">{t(m.engineKey)}</span>
                      </div>
                      <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-white/[0.03]">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber/70 shrink-0" />
                        <span className="text-[10px] text-white/40">Out</span>
                        <span className="text-[10px] text-white/70 ml-auto truncate max-w-[120px]">{t(m.outputKey)}</span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-white/5 flex items-baseline gap-1.5">
                      <span className="text-lg font-bold font-mono" style={{ color: `var(--color-${m.color})` }}>
                        {m.metric}
                      </span>
                      <span className="text-[9px] text-white/30 uppercase tracking-wider">{t(m.metricLabelKey)}</span>
                    </div>
                    <p className="text-[8px] text-white/15 text-center mt-2">click to view flow →</p>
                  </div>

                  {/* BACK */}
                  <div
                    className="absolute inset-0 p-4 sm:p-5 rounded-xl backdrop-blur-md flex flex-col"
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      borderColor: `color-mix(in srgb, var(--color-${m.color}) 30%, transparent)`,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      backgroundColor: 'rgba(5,5,8,0.95)',
                    }}
                  >
                    <span className="text-[9px] font-semibold text-white/20 uppercase tracking-widest text-center mb-3">
                      Data Flow
                    </span>
                    <div className="flex-1 flex flex-col items-center justify-center gap-1.5">
                      <div
                        className="w-full px-2.5 py-1.5 rounded-lg"
                        style={{
                          border: '1px solid color-mix(in srgb, var(--color-rose) 20%, transparent)',
                          backgroundColor: 'color-mix(in srgb, var(--color-rose) 4%, transparent)',
                        }}
                      >
                        <span className="text-[8px] font-semibold uppercase" style={{ color: 'color-mix(in srgb, var(--color-rose) 50%, transparent)' }}>
                          Input
                        </span>
                        <p className="text-[10px] text-white/70 font-medium leading-tight">{t(m.inputKey)}</p>
                      </div>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/20">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                      <div
                        className="w-full px-2.5 py-1.5 rounded-lg"
                        style={{
                          border: '1px solid color-mix(in srgb, var(--color-cyan) 20%, transparent)',
                          backgroundColor: 'color-mix(in srgb, var(--color-cyan) 4%, transparent)',
                        }}
                      >
                        <span className="text-[8px] font-semibold uppercase" style={{ color: 'color-mix(in srgb, var(--color-cyan) 50%, transparent)' }}>
                          Engine
                        </span>
                        <p className="text-[10px] text-white/70 font-medium leading-tight">{t(m.engineKey)}</p>
                      </div>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/20">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                      <div
                        className="w-full px-2.5 py-1.5 rounded-lg"
                        style={{
                          border: '1px solid color-mix(in srgb, var(--color-amber) 20%, transparent)',
                          backgroundColor: 'color-mix(in srgb, var(--color-amber) 4%, transparent)',
                        }}
                      >
                        <span className="text-[8px] font-semibold uppercase" style={{ color: 'color-mix(in srgb, var(--color-amber) 50%, transparent)' }}>
                          Output
                        </span>
                        <p className="text-[10px] text-white/70 font-medium leading-tight">{t(m.outputKey)}</p>
                      </div>
                    </div>
                    <p className="text-[8px] text-white/15 text-center mt-2">click to flip back</p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        <p className="text-[10px] text-cyan/30 text-center mt-6 font-mono">&gt; click a card to inspect the data flow_</p>
      </div>
    </section>
  )
}
