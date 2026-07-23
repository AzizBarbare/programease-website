import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  char: string
  size: number
  alpha: number
  life: number
}

const CHARS = '010101010101'
const COUNT = 40

export default function CustomCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const raf = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const particles: Particle[] = []

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3 - 0.15,
        char: CHARS[Math.floor(Math.random() * CHARS.length)],
        size: Math.random() * 14 + 10,
        alpha: Math.random() * 0.15 + 0.05,
        life: Math.random() * 200,
      })
    }

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        p.life--

        if (p.life <= 0 || p.x < -20 || p.x > canvas.width + 20 || p.y < -20 || p.y > canvas.height + 20) {
          p.x = Math.random() * canvas.width
          p.y = canvas.height + 10
          p.vx = (Math.random() - 0.5) * 0.3
          p.vy = -(Math.random() * 0.4 + 0.1)
          p.char = CHARS[Math.floor(Math.random() * CHARS.length)]
          p.alpha = Math.random() * 0.12 + 0.03
          p.life = 200 + Math.random() * 300
        }

        ctx.save()
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = '#22d3ee'
        ctx.font = `bold ${p.size}px "Courier New", monospace`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(p.char, p.x, p.y)
        ctx.restore()
      }

      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(raf.current)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
    />
  )
}
