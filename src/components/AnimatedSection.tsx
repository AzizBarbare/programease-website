import { type ReactNode, useRef } from 'react'
import { motion, useInView } from 'framer-motion'

interface Props {
  children: ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right' | 'none'
  duration?: number
  once?: boolean
  distance?: number
  margin?: number
}

const directionOffset = {
  up: { y: 60 },
  down: { y: -60 },
  left: { x: -60 },
  right: { x: 60 },
  none: { y: 0 },
}

export default function AnimatedSection({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  duration = 0.7,
  once = true,
  margin = -80,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once, margin: `${margin}px` })

  const offset = directionOffset[direction]

  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={{ opacity: 0, ...offset }}
        animate={inView ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, ...offset }}
        transition={{ duration, delay, ease: [0.25, 0.46, 0.45, 0.94] as const }}
      >
        {children}
      </motion.div>
    </div>
  )
}
