import { useEffect, useRef } from 'react'
import { createTimeline } from 'animejs'
import type { ChallengeKey } from '../types'

const moodColors: Record<string, { body: string; dress: string }> = {
  manual: { body: 'fill-rose', dress: 'fill-rose-dark' },
  visibility: { body: 'fill-cyan', dress: 'fill-cyan-dark' },
  compliance: { body: 'fill-purple', dress: 'fill-purple-dark' },
  revenue: { body: 'fill-amber', dress: 'fill-amber-dark' },
}

interface Props {
  challengeKey?: ChallengeKey
}

export default function WalkingGirl({ challengeKey }: Props) {
  const svgRef = useRef<HTMLDivElement>(null)
  const colors = challengeKey ? moodColors[challengeKey] ?? moodColors.manual : moodColors.manual

  useEffect(() => {
    const container = svgRef.current
    if (!container) return

    const svg = container.querySelector('svg')
    if (!svg) return

    const parts = {
      body: svg.querySelector('#walk-body'),
      dress: svg.querySelector('#walk-dress'),
      head: svg.querySelector('#walk-head'),
      hair: svg.querySelector('#walk-hair'),
      hairBack: svg.querySelector('#walk-hair-back'),
      legL: svg.querySelector('#walk-leg-l'),
      legR: svg.querySelector('#walk-leg-r'),
      armL: svg.querySelector('#walk-arm-l'),
      armR: svg.querySelector('#walk-arm-r'),
      shadow: svg.querySelector('#walk-shadow'),
    }

    const p = parts as Record<string, Element>
    if (!p.body || !p.dress || !p.head || !p.legL || !p.legR || !p.armL || !p.armR || !p.shadow) return

    const walkCycle = createTimeline({
      loop: true,
    })

    const swing = [
      { value: -18, duration: 400 },
      { value: 12, duration: 400 },
      { value: -18, duration: 400 },
    ]

    const swingRev = [
      { value: 12, duration: 400 },
      { value: -18, duration: 400 },
      { value: 12, duration: 400 },
    ]

    const bounce = [
      { value: -4, duration: 400 },
      { value: 2, duration: 400 },
      { value: -4, duration: 400 },
    ]

    walkCycle.add(p.shadow, {
      scaleX: [
        { value: 1, duration: 400 },
        { value: 0.8, duration: 400 },
        { value: 1, duration: 400 },
      ],
    })

    walkCycle.add([p.body, p.dress, p.head, p.hair, p.hairBack], {
      translateY: bounce,
    }, 0)

    walkCycle.add(p.legL, {
      rotate: swing,
      transformOrigin: '11px 32px',
    }, 0)

    walkCycle.add(p.legR, {
      rotate: swingRev,
      transformOrigin: '13px 32px',
    }, 0)

    walkCycle.add(p.armL, {
      rotate: swingRev,
      transformOrigin: '6px 14px',
    }, 0)

    walkCycle.add(p.armR, {
      rotate: swing,
      transformOrigin: '18px 14px',
    }, 0)

    walkCycle.add(p.hair, {
      rotate: [
        { value: 4, duration: 400 },
        { value: -3, duration: 400 },
        { value: 4, duration: 400 },
      ],
    }, 0)

    walkCycle.add(p.dress, {
      scaleX: [
        { value: 1, duration: 400 },
        { value: 0.9, duration: 400 },
        { value: 1, duration: 400 },
      ],
    }, 0)

    return () => {
      walkCycle.pause()
    }
  }, [])

  return (
    <div ref={svgRef} className="pointer-events-none select-none opacity-80 hover:opacity-100 transition-opacity">
      <svg
        width="40"
        height="60"
        viewBox="0 0 24 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-lg"
      >
        <ellipse id="walk-shadow" cx="12" cy="39" rx="6" ry="1.5" className="fill-black/20" />

        <path id="walk-hair-back" d="M8 6 Q6 12 7 18 Q7 20 8 20 L16 20 Q17 20 17 18 Q18 12 16 6Z"
          className="fill-night" />

        <rect id="walk-body" x="9" y="12" width="6" height="12" rx="2" className={colors.body} />

        <path id="walk-dress" d="M8 22 L6 30 Q12 32 18 30 L16 22Z" className={colors.dress} />

        <g id="walk-leg-l">
          <rect x="7" y="29" width="3.5" height="8" rx="1.5" className="fill-black" />
          <rect x="6.5" y="36" width="4.5" height="2.5" rx="1" className="fill-slate-800" />
        </g>

        <g id="walk-leg-r">
          <rect x="13.5" y="29" width="3.5" height="8" rx="1.5" className="fill-black" />
          <rect x="13" y="36" width="4.5" height="2.5" rx="1" className="fill-slate-800" />
        </g>

        <g id="walk-arm-l">
          <rect x="5" y="13" width="2.5" height="10" rx="1.2" className="fill-amber-100" />
        </g>

        <g id="walk-arm-r">
          <rect x="16.5" y="13" width="2.5" height="10" rx="1.2" className="fill-amber-100" />
        </g>

        <ellipse id="walk-head" cx="12" cy="7" rx="5" ry="5.5" className="fill-amber-100" />

        <path id="walk-hair" d="M7 6 Q7 2 12 1 Q17 2 17 6 Q17 9 16 10 L15 9 Q15 7 14 6 Q12 5 10 6 Q9 7 9 9 L8 10 Q7 9 7 6Z"
          className="fill-night" />

        <circle cx="10" cy="6.5" r="1" className="fill-slate-800" />
        <circle cx="14" cy="6.5" r="1" className="fill-slate-800" />

        <circle cx="10.4" cy="6" r="0.35" className="fill-white" />
        <circle cx="14.4" cy="6" r="0.35" className="fill-white" />

        <path d="M10.5 9 Q12 10.5 13.5 9" strokeWidth="0.6" strokeLinecap="round" className="stroke-amber-700 fill-none" />
      </svg>
    </div>
  )
}
