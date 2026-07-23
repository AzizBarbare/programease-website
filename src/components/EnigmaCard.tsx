import { useState } from 'react'
import { motion } from 'framer-motion'

interface EnigmaCardProps {
  title: string
  subtitle: string
  input: string
  engine: string
  output: string
  metric: string
  metricLabel: string
  color: 'cyan' | 'rose' | 'purple' | 'amber'
  index: number
  isActive?: boolean
  onClick?: () => void
}

const theme: Record<string, { border: string; glow: string; badge: string; accent: string }> = {
  cyan: {
    border: 'border-cyan/30 group-hover:border-cyan/60',
    glow: 'shadow-cyan/5 group-hover:shadow-cyan/15',
    badge: 'bg-cyan/10 text-cyan border-cyan/20',
    accent: 'text-cyan',
  },
  rose: {
    border: 'border-rose/30 group-hover:border-rose/60',
    glow: 'shadow-rose/5 group-hover:shadow-rose/15',
    badge: 'bg-rose/10 text-rose border-rose/20',
    accent: 'text-rose',
  },
  purple: {
    border: 'border-purple/30 group-hover:border-purple/60',
    glow: 'shadow-purple/5 group-hover:shadow-purple/15',
    badge: 'bg-purple/10 text-purple border-purple/20',
    accent: 'text-purple',
  },
  amber: {
    border: 'border-amber/30 group-hover:border-amber/60',
    glow: 'shadow-amber/5 group-hover:shadow-amber/15',
    badge: 'bg-amber/10 text-amber border-amber/20',
    accent: 'text-amber',
  },
}

export default function EnigmaCard({ title, subtitle, input, engine, output, metric, metricLabel, color, index, isActive, onClick }: EnigmaCardProps) {
  const [flipped, setFlipped] = useState(false)
  const t = theme[color]

  const handleClick = () => {
    setFlipped(!flipped)
    onClick?.()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
      className="perspective-800"
      style={{ perspective: '800px' }}
    >
      <motion.div
        onClick={handleClick}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`relative w-full cursor-pointer ${isActive ? 'ring-1 ring-cyan/30' : ''}`}
        style={{ transformStyle: 'preserve-3d', minHeight: '240px' }}
      >
        {/* ─── Front ─── */}
        <div
          className={`absolute inset-0 p-4 sm:p-5 rounded-xl border ${isActive ? 'border-cyan/50' : t.border} ${t.glow} bg-gradient-to-b from-surface/90 to-surface/60 backdrop-blur-sm flex flex-col hover:from-surface/95 hover:to-surface/80 transition-all duration-300`}
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${t.badge}`}>
              MODULE 0{index + 1}
            </span>
            <span className={`text-[11px] font-mono font-bold ${t.accent}`}>
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>

          <h3 className="text-sm font-bold text-white/90 mb-0.5">{title}</h3>
          <p className="text-[10px] text-white/40 mb-3 font-medium">{subtitle}</p>

          <div className="flex-1 flex flex-col justify-center gap-2">
            <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-white/[0.03]">
              <div className="w-1.5 h-1.5 rounded-full bg-rose/70 shrink-0" />
              <span className="text-[10px] text-white/40">In</span>
              <span className="text-[10px] text-white/70 ml-auto truncate max-w-[120px]">{input}</span>
            </div>
            <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-white/[0.03]">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan/70 shrink-0" />
              <span className="text-[10px] text-white/40">Engine</span>
              <span className="text-[10px] text-white/70 ml-auto truncate max-w-[120px]">{engine}</span>
            </div>
            <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-white/[0.03]">
              <div className="w-1.5 h-1.5 rounded-full bg-amber/70 shrink-0" />
              <span className="text-[10px] text-white/40">Out</span>
              <span className="text-[10px] text-white/70 ml-auto truncate max-w-[120px]">{output}</span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-white/5 flex items-baseline gap-1.5">
            <span className={`text-lg font-bold font-mono ${t.accent}`}>{metric}</span>
            <span className="text-[9px] text-white/30 uppercase tracking-wider">{metricLabel}</span>
          </div>

          <p className="text-[8px] text-white/15 text-center mt-2">click to view flow →</p>
        </div>

        {/* ─── Back: Flow ─── */}
        <div
          className={`absolute inset-0 p-4 sm:p-5 rounded-xl border ${isActive ? 'border-cyan/50' : t.border} bg-deep/95 backdrop-blur-md flex flex-col`}
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <span className="text-[9px] font-semibold text-white/20 uppercase tracking-widest text-center mb-3">Data Flow</span>

          <div className="flex-1 flex flex-col items-center justify-center gap-1.5">
            <FlowBox label="Input" value={input} color="rose" />
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/20">
              <path d="M6 9l6 6 6-6" />
            </svg>
            <FlowBox label="Engine" value={engine} color="cyan" />
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/20">
              <path d="M6 9l6 6 6-6" />
            </svg>
            <FlowBox label="Output" value={output} color="amber" />
          </div>

          <p className="text-[8px] text-white/15 text-center mt-2">click to flip back</p>
        </div>
      </motion.div>
    </motion.div>
  )
}

function FlowBox({ label, value, color }: { label: string; value: string; color: string }) {
  const borderColor = color === 'rose' ? 'border-rose/20' : color === 'cyan' ? 'border-cyan/20' : 'border-amber/20'
  const bgColor = color === 'rose' ? 'bg-rose/[0.04]' : color === 'cyan' ? 'bg-cyan/[0.04]' : 'bg-amber/[0.04]'
  const textColor = color === 'rose' ? 'text-rose/50' : color === 'cyan' ? 'text-cyan/50' : 'text-amber/50'
  return (
    <div className={`w-full px-2.5 py-1.5 rounded-lg border ${borderColor} ${bgColor}`}>
      <span className={`text-[8px] font-semibold uppercase ${textColor}`}>{label}</span>
      <p className="text-[10px] text-white/70 font-medium leading-tight">{value}</p>
    </div>
  )
}
