import { useCallback, useRef } from 'react'
import Navigation from './components/Navigation'
import Hero from './components/Hero'
import Cracks from './components/Cracks'
import Pipeline from './components/Pipeline'
import Solution from './components/Solution'
import Differentiator from './components/Differentiator'
import Ecosystem from './components/Ecosystem'
import Roadmap from './components/Roadmap'
import CTA from './components/CTA'
import Footer from './components/Footer'
import SectionDivider from './components/SectionDivider'
import CustomCursor from './components/CustomCursor'
import type { ChallengeKey } from './types'

function BackgroundOrbs() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-cyan/8 blur-[120px]"
        style={{ animation: 'floatOrb 25s ease-in-out infinite' }} />
      <div className="absolute top-3/4 right-1/4 w-[400px] h-[400px] rounded-full bg-magenta/8 blur-[100px]"
        style={{ animation: 'floatOrbSlow 30s ease-in-out infinite' }} />
      <div className="absolute top-1/2 left-1/2 w-[300px] h-[300px] rounded-full bg-neon-blue/8 blur-[80px]"
        style={{ animation: 'floatOrb 20s ease-in-out infinite reverse' }} />
      <div className="absolute bottom-1/4 left-1/3 w-[350px] h-[350px] rounded-full bg-neon-amber/8 blur-[90px]"
        style={{ animation: 'floatOrbSlow 35s ease-in-out infinite 5s' }} />
      <div className="absolute top-2/3 left-1/5 w-[250px] h-[250px] rounded-full bg-rose/8 blur-[100px]"
        style={{ animation: 'floatOrb 20s ease-in-out infinite 3s' }} />
      <div className="absolute top-1/3 right-1/5 w-[200px] h-[200px] rounded-full bg-purple/8 blur-[80px]"
        style={{ animation: 'floatOrbSlow 25s ease-in-out infinite 2s' }} />
    </div>
  )
}

function App() {
  const cracksRef = useRef<HTMLDivElement>(null)
  const ctaRef = useRef<HTMLDivElement>(null)

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const handleChallengeClick = useCallback((_key: ChallengeKey) => {
    setTimeout(() => scrollTo('cracks'), 1200)
    setTimeout(() => scrollTo('solution'), 3700)
  }, [scrollTo])

  const handleCalendlyShow = useCallback(() => {
    // placeholder
  }, [])

  return (
    <div className="relative min-h-screen bg-grid">
      <BackgroundOrbs />
      <CustomCursor />
      <Navigation />

      <div id="hero">
        <Hero onChallengeClick={handleChallengeClick} />
      </div>

      <SectionDivider />

      <div id="pipeline">
        <Pipeline />
      </div>

      <SectionDivider />

      <div ref={cracksRef} id="cracks">
        <Cracks onAnimated={() => {}} />
      </div>

      <SectionDivider />

      <div id="solution">
        <Solution onReached={() => {}} />
      </div>

      <SectionDivider />

      <div id="differentiator">
        <Differentiator />
      </div>

      <SectionDivider />

      <div id="ecosystem">
        <Ecosystem />
      </div>

      <SectionDivider />

      <div id="roadmap">
        <Roadmap />
      </div>

      <SectionDivider />

      <div ref={ctaRef} id="cta">
        <CTA onCalendlyShow={handleCalendlyShow} />
      </div>

      <Footer />


    </div>
  )
}

export default App
