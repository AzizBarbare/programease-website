import { useEffect, useState, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslate } from '../i18n/context'
import { useConfig, type LouizaStyle } from '../i18n/config'
import type { LouizaState } from '../types'

interface Props {
  state: LouizaState
  onYes: () => void
  onNo: () => void
}

// ═══════════════════════════════════════════════════════════════════
//  STYLE 1 — Avatar (circular portrait)
// ═══════════════════════════════════════════════════════════════════
function AvatarStyle({ guiding, speaking }: { guiding: boolean; speaking?: boolean }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div className="absolute inset-0 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)' }}
        animate={guiding ? { scale: [1, 1.15, 1], opacity: [0.4, 0.8, 0.4] } : { scale: 1, opacity: 0.4 }}
        transition={{ duration: 1.5, repeat: guiding ? Infinity : 0, ease: 'easeInOut' }}
      />
      <div className="relative z-10 w-[88%] h-[88%] rounded-full overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #2d2d4a 100%)' }}
      >
        <motion.div className="w-full h-full"
          animate={speaking ? { y: [0, -2, 0] } : { y: [0, -3, 0] }}
          transition={speaking ? { duration: 0.35, repeat: Infinity, ease: 'easeInOut' } : { duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <radialGradient id="ab" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#2d2d4a" /><stop offset="100%" stopColor="#1a1a2e" />
            </radialGradient>
            <rect width="120" height="120" fill="url(#ab)" />
            <ellipse cx="60" cy="56" rx="34" ry="32" fill="#fce4d6" />
            <path d="M20 48 C20 18 36 10 60 10 C84 10 100 18 100 48 L100 54 C100 48 86 44 60 44 C34 44 20 48 20 54Z" fill="#1a1a2e" />
            <circle cx="42" cy="52" r="4" fill="#1a1a2e" />
            <circle cx="44" cy="50" r="1.5" fill="white" />
            <circle cx="78" cy="52" r="4" fill="#1a1a2e" />
            <circle cx="80" cy="50" r="1.5" fill="white" />
            <ellipse cx="32" cy="62" rx="5" ry="2.5" fill="#f5b8a0" opacity="0.35" />
            <ellipse cx="88" cy="62" rx="5" ry="2.5" fill="#f5b8a0" opacity="0.35" />
            <motion.path d="M52 64 Q60 70 68 64" stroke="#c97b5a" strokeWidth="2.5" strokeLinecap="round" fill="none"
              animate={speaking ? { d: ['M52 64 Q60 74 68 64', 'M52 66 Q60 80 68 66', 'M52 64 Q60 74 68 64'] } : undefined}
              transition={{ duration: 0.25, repeat: Infinity, ease: 'easeInOut' }} />
            <path d="M34 82 L40 100 L46 78 L74 78 L80 100 L86 82Z" fill="#06b6d4" opacity="0.5" />
          </svg>
        </motion.div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════
//  STYLE 2 — Orb (face in glowing sphere)
// ═══════════════════════════════════════════════════════════════════
function OrbStyle({ guiding, speaking }: { guiding: boolean; speaking?: boolean }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div className="absolute inset-0 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)' }}
        animate={speaking ? { scale: [1, 1.2, 1], opacity: [0.4, 0.8, 0.4] } : guiding ? { scale: [1, 1.1, 1], opacity: [0.4, 0.7, 0.4] } : { scale: 1, opacity: 0.4 }}
        transition={speaking ? { duration: 0.5, repeat: Infinity, ease: 'easeInOut' } : { duration: 1.5, repeat: guiding ? Infinity : 0, ease: 'easeInOut' }}
      />
      <motion.div className="relative z-10 w-[80%] h-[80%] rounded-full flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 50%, #0e7490 100%)' }}
        animate={speaking ? { y: [0, -3, 0], scale: [1, 1.03, 1] } : { y: [0, -4, 0] }}
        transition={speaking ? { duration: 0.35, repeat: Infinity, ease: 'easeInOut' } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="absolute top-[15%] right-[20%] w-[30%] h-[25%] rounded-full bg-white/20 blur-sm" />
        <svg viewBox="0 0 60 60" className="w-[65%] h-[65%]">
          <ellipse cx="30" cy="30" rx="18" ry="17" fill="#fce4d6" />
          <circle cx="22" cy="27" r="2.5" fill="#1a1a2e" />
          <circle cx="23" cy="26" r="0.8" fill="white" />
          <circle cx="38" cy="27" r="2.5" fill="#1a1a2e" />
          <circle cx="39" cy="26" r="0.8" fill="white" />
          <ellipse cx="16" cy="33" rx="3" ry="1.5" fill="#f5b8a0" opacity="0.4" />
          <ellipse cx="44" cy="33" rx="3" ry="1.5" fill="#f5b8a0" opacity="0.4" />
          <motion.path d="M26 34 Q30 38 34 34" stroke="#c97b5a" strokeWidth="1.5" strokeLinecap="round" fill="none"
            animate={speaking ? { d: ['M26 34 Q30 41 34 34', 'M26 36 Q30 45 34 36', 'M26 34 Q30 41 34 34'] } : undefined}
            transition={{ duration: 0.25, repeat: Infinity, ease: 'easeInOut' }} />
        </svg>
      </motion.div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════
//  STYLE 3 — Full-body (clean character)
// ═══════════════════════════════════════════════════════════════════
function FullBodyStyle({ guiding, speaking }: { guiding: boolean; speaking?: boolean }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div className="absolute -bottom-1 left-[15%] right-[15%] h-1.5 rounded-full"
        style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,0.2) 0%, transparent 80%)' }}
        animate={{ scaleX: [1, 0.85, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />
      {guiding && (
        <motion.div className="absolute left-0 top-1/2 flex items-center gap-0.5" animate={{ opacity: [0, 0.4, 0] }} transition={{ duration: 0.6, repeat: Infinity }}>
          {[1,2,3].map(w => <div key={w} className="w-2 h-0.5 rounded-full bg-cyan/30" />)}
        </motion.div>
      )}
      <motion.div className="relative z-10 w-full h-full"
        animate={speaking ? { y: [0, -2, 0] } : { y: [0, -3, 0] }}
        transition={speaking ? { duration: 0.3, repeat: Infinity, ease: 'easeInOut' } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg viewBox="0 0 60 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#0891b2" />
            </linearGradient>
            <linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <ellipse cx="30" cy="94" rx="11" ry="2.5" fill="rgba(0,0,0,0.2)" />
          <rect x="21" y="64" width="8" height="18" rx="4" fill="#0f172a" />
          <rect x="31" y="64" width="8" height="18" rx="4" fill="#0f172a" />
          <rect x="21" y="78" width="8" height="8" rx="3" fill="#1e293b" />
          <rect x="31" y="78" width="8" height="8" rx="3" fill="#1e293b" />
          <rect x="16" y="36" width="28" height="30" rx="6" fill="url(#bodyGrad)" />
          <rect x="24" y="42" width="12" height="6" rx="3" fill="rgba(255,255,255,0.15)" />
          <rect x="7" y="38" width="9" height="22" rx="4.5" fill="#f8fafc" />
          <rect x="9" y="56" width="5" height="8" rx="2.5" fill="#fce4d6" />
          <rect x="44" y="38" width="9" height="22" rx="4.5" fill="#f8fafc" />
          <rect x="46" y="56" width="5" height="8" rx="2.5" fill="#fce4d6" />
          <path d="M16 24 C16 10 22 7 30 7 C38 7 44 10 44 24 L44 26 L16 26Z" fill="url(#hairGrad)" />
          <ellipse cx="30" cy="24" rx="13" ry="12" fill="#fce4d6" />
          <circle cx="24" cy="21" r="2.5" fill="#1a1a2e" />
          <circle cx="25" cy="20" r="1" fill="white" />
          <circle cx="36" cy="21" r="2.5" fill="#1a1a2e" />
          <circle cx="37" cy="20" r="1" fill="white" />
          <ellipse cx="19" cy="27" rx="2.5" ry="1.2" fill="#f5b8a0" opacity="0.4" />
          <ellipse cx="41" cy="27" rx="2.5" ry="1.2" fill="#f5b8a0" opacity="0.4" />
          <motion.path d="M26 28 Q30 32 34 28" stroke="#c97b5a" strokeWidth="1.5" strokeLinecap="round" fill="none"
            animate={speaking ? { d: ['M26 28 Q30 35 34 28', 'M26 30 Q30 39 34 30', 'M26 28 Q30 35 34 28'] } : undefined}
            transition={{ duration: 0.25, repeat: Infinity, ease: 'easeInOut' }} />
        </svg>
      </motion.div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════
//  STYLE 4 — Minimal (eyes + mouth on circle)
// ═══════════════════════════════════════════════════════════════════
function MinimalStyle({ guiding, speaking }: { guiding: boolean; speaking?: boolean }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div className="relative z-10 w-[75%] h-[75%] rounded-full flex items-center justify-center border border-white/10"
        style={{ background: 'rgba(6,182,212,0.06)' }}
        animate={speaking ? { y: [0, -2, 0], scale: [1, 1.04, 1] } : { y: [0, -3, 0] }}
        transition={speaking ? { duration: 0.3, repeat: Infinity, ease: 'easeInOut' } : { duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg viewBox="0 0 40 40" className="w-[55%] h-[55%]">
          <circle cx="13" cy="17" r="2.5" fill="#06b6d4" />
          <circle cx="13.5" cy="16.5" r="0.8" fill="white" />
          <circle cx="27" cy="17" r="2.5" fill="#06b6d4" />
          <circle cx="27.5" cy="16.5" r="0.8" fill="white" />
          <motion.path d="M17 24 Q20 27 23 24" stroke="rgba(6,182,212,0.5)" strokeWidth="1.5" strokeLinecap="round" fill="none"
            animate={speaking ? { d: ['M17 24 Q20 30 23 24', 'M17 26 Q20 33 23 26', 'M17 24 Q20 30 23 24'] } : undefined}
            transition={{ duration: 0.25, repeat: Infinity, ease: 'easeInOut' }} />
        </svg>
      </motion.div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════
//  Style router
// ═══════════════════════════════════════════════════════════════════
function LouizaIcon({ style, guiding, speaking }: { style: LouizaStyle; guiding: boolean; speaking: boolean }) {
  switch (style) {
    case 'orb': return <OrbStyle guiding={guiding} speaking={speaking} />
    case 'fullbody': return <FullBodyStyle guiding={guiding} speaking={speaking} />
    case 'minimal': return <MinimalStyle guiding={guiding} speaking={speaking} />
    default: return <AvatarStyle guiding={guiding} speaking={speaking} />
  }
}

// ═══════════════════════════════════════════════════════════════════
//  Guide indicator
// ═══════════════════════════════════════════════════════════════════
function GuideIndicator() {
  const { t } = useTranslate()
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.3 }}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/5 shadow-lg backdrop-blur-sm"
    >
      {[0, 1, 2].map(i => (
        <motion.div key={i} className="relative" animate={{ y: [0, -3, 0] }} transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}>
          <div className="relative">
            <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ background: 'rgba(6,182,212,0.08)' }}>
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                <circle cx="6" cy="6" r="4" stroke="rgba(6,182,212,0.5)" strokeWidth="1.5" fill="none" />
                <path d="M6 2v8M2 6h8" stroke="rgba(6,182,212,0.5)" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </div>
            <motion.div className="absolute inset-0 rounded-full border border-cyan/20"
              animate={{ scale: [1, 2], opacity: [0.4, 0] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15, ease: 'easeOut' }} />
          </div>
        </motion.div>
      ))}
      <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        className="text-[11px] text-white/40 font-medium tracking-wider">{t('louiza.following')}</motion.span>
    </motion.div>
  )
}

// ═══════════════════════════════════════════════════════════════════
//  Style picker
// ═══════════════════════════════════════════════════════════════════
const styleList: { key: LouizaStyle; label: string }[] = [
  { key: 'avatar', label: 'Avatar' },
  { key: 'orb', label: 'Orb' },
  { key: 'fullbody', label: 'Full' },
  { key: 'minimal', label: 'Minimal' },
]

function StylePicker({ onClose }: { onClose: () => void }) {
  const { louizaStyle, setLouizaStyle } = useConfig()
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
      className="border-t border-white/5 px-3 py-2.5"
    >
      <div className="text-[10px] text-white/30 uppercase tracking-wider mb-2">Style</div>
      <div className="flex gap-1.5">
        {styleList.map(s => (
          <button key={s.key} onClick={() => { setLouizaStyle(s.key); onClose() }}
            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all ${
              louizaStyle === s.key ? 'bg-cyan text-black' : 'bg-white/5 text-white/50 hover:text-white/80'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </motion.div>
  )
}

// ═══════════════════════════════════════════════════════════════════
//  Main
// ═══════════════════════════════════════════════════════════════════
interface ChatMsg {
  id: number
  text: string
  from: 'louiza' | 'user'
  complete: boolean
}

export default function Louiza({ state, onYes, onNo }: Props) {
  const { t, lang } = useTranslate()
  const { louizaStyle } = useConfig()
  const [chatOpen, setChatOpen] = useState(true)
  const [showPicker, setShowPicker] = useState(false)
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [msgId, setMsgId] = useState(0)
  const [currentText, setCurrentText] = useState('')
  const [showCurr, setShowCurr] = useState(false)
  const [typingDots, setTypingDots] = useState(false)
  const [currComplete, setCurrComplete] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const speaking = useMemo(() => typingDots || (!!currentText && !currComplete), [typingDots, currentText, currComplete])

  const scrollBottom = () => bottomRef.current?.scrollIntoView({ behavior: 'smooth' })

  // Append new message from state
  useEffect(() => {
    if (!state.message) return
    setCurrComplete(false); setShowCurr(false); setTypingDots(true); setCurrentText('')
    const id = msgId
    setMsgId(id + 1)

    const delay = setTimeout(() => {
      let idx = 0
      const typeChar = () => {
        idx++
        setCurrentText(state.message.slice(0, idx))
        if (idx >= state.message.length) {
          setTypingDots(false)
          setTimeout(() => {
            setCurrComplete(true)
            setShowCurr(false)
            setMessages(prev => [...prev, { id, text: state.message, from: 'louiza', complete: true }])
            setCurrentText('')
            scrollBottom()
          }, 300)
          return
        }
        const base = 40
        const variance = 60
        const delay = state.message[idx] === ' ' ? base : base + Math.random() * variance
        setTimeout(typeChar, delay)
      }
      setTimeout(typeChar, 200)
    }, 600)
    return () => clearTimeout(delay)
  }, [state.message]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (state.visible && !chatOpen) setChatOpen(true) }, [state.visible, chatOpen])

  const handleYes = () => {
    const id = msgId
    setMsgId(id + 1)
    setMessages(prev => [...prev, { id, text: t('louiza.yes'), from: 'user', complete: true }])
    setTimeout(() => scrollBottom(), 50)
    onYes()
  }

  const handleNo = () => {
    const id = msgId
    setMsgId(id + 1)
    setMessages(prev => [...prev, { id, text: t('louiza.no'), from: 'user', complete: true }])
    setTimeout(() => scrollBottom(), 50)
    onNo()
  }

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[100] flex flex-col items-end gap-2.5">
      <AnimatePresence>{state.footsteps && <GuideIndicator />}</AnimatePresence>

      <div className="flex items-end gap-2.5 sm:gap-3">
        <AnimatePresence>
          {chatOpen && state.message && (
            <motion.div initial={{ opacity: 0, x: 20, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 20, scale: 0.95 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-64 sm:w-72 rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
              style={{ backgroundColor: 'rgba(10,10,25,0.75)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}
            >
              {/* Header */}
              <div className="flex items-center gap-2 px-3 py-2.5 border-b border-white/5">
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-cyan to-cyan-dark flex items-center justify-center text-[9px] text-black font-bold shrink-0">{lang === 'ar' ? 'ليلى' : 'L'}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white/90">{lang === 'ar' ? 'Layla' : 'Louiza'}</div>
                  <div className="flex items-center gap-1.5">
                    <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 2, repeat: Infinity }} className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    <span className="text-[10px] text-green-400/70">{t('louiza.online')}</span>
                  </div>
                </div>
                <button onClick={() => setShowPicker(!showPicker)} className="text-white/30 hover:text-white/60 transition-colors p-1" aria-label="Style">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="3" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                  </svg>
                </button>
                <button onClick={() => setChatOpen(false)} className="text-white/30 hover:text-white/60 transition-colors p-1" aria-label="Minimize">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 15l-6-6-6 6" />
                  </svg>
                </button>
              </div>

              {/* Style picker */}
              <AnimatePresence>{showPicker && <StylePicker onClose={() => setShowPicker(false)} />}</AnimatePresence>

              {/* Chat messages */}
              <div className="px-3 py-2.5 max-h-60 overflow-y-auto space-y-2">
                {messages.map(m => (
                  <div key={m.id} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
                      m.from === 'user'
                        ? 'text-white/90 rounded-tr-md'
                        : 'text-white/70 rounded-tl-md'
                    }`}
                      style={{
                        backgroundColor: m.from === 'user' ? 'rgba(6,182,212,0.12)' : 'rgba(255,255,255,0.04)',
                        backdropFilter: 'blur(6px)',
                        WebkitBackdropFilter: 'blur(6px)',
                      }}>
                      {m.text}
                    </div>
                  </div>
                ))}

                {/* Current typing message */}
                {currentText && (
                  <div className="flex justify-start">
                    <div className="max-w-[85%] rounded-xl px-3 py-2 text-sm text-white/70 leading-relaxed rounded-tl-md"
                      style={{ backgroundColor: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}>
                      {currentText}
                      {!currComplete && <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.6, repeat: Infinity }} className="inline-block w-0.5 h-4 bg-cyan ml-0.5 align-middle" />}
                    </div>
                  </div>
                )}

                {/* Typing dots indicator */}
                <AnimatePresence>{typingDots && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-start">
                    <div className="rounded-xl px-3 py-2.5 bg-white/5 rounded-tl-md">
                      <div className="flex items-center gap-1">
                        {[0, 1, 2].map(i => <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-cyan/50" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.15 }} />)}
                      </div>
                    </div>
                  </motion.div>
                )}</AnimatePresence>

                <div ref={bottomRef} />
              </div>

              {/* Options */}
              <AnimatePresence>{currComplete && state.showOptions && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} className="border-t border-white/5 px-3 py-2.5 flex flex-col gap-2">
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleYes} className="w-full text-sm px-4 py-2 rounded-xl bg-cyan text-black font-semibold hover:bg-cyan/90 transition-all">{t('louiza.yes')}</motion.button>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleNo} className="w-full text-sm px-4 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white/90 hover:border-white/20 transition-all">{t('louiza.no')}</motion.button>
                </motion.div>
              )}</AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Icon */}
        <motion.div className="relative cursor-pointer group" onClick={() => setChatOpen(true)} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}>
          <AnimatePresence>
            {state.act === 'act1_hero' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: [0, 1, 0.8, 1], y: [8, 0, 0, 0] }}
                exit={{ opacity: 0, y: -4, scale: 0.9 }}
                transition={{ duration: 2, times: [0, 0.3, 0.6, 1] }}
                className="absolute -top-14 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] sm:text-xs text-white/60 bg-surface/90 backdrop-blur border border-white/10 px-3 py-1.5 rounded-lg pointer-events-none"
              >
                {t('louiza.tapMe')}
              </motion.div>
            )}
          </AnimatePresence>
          <div className="w-14 h-14 sm:w-16 sm:h-16" style={{ filter: 'drop-shadow(0 0 12px rgba(6,182,212,0.2))' }}>
            <LouizaIcon style={louizaStyle} guiding={state.footsteps || state.act === 'act1_hero'} speaking={speaking} />
          </div>
        </motion.div>
      </div>
    </div>
  )
}
