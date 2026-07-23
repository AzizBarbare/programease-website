import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

export type LouizaStyle = 'avatar' | 'orb' | 'fullbody' | 'minimal'

interface ConfigContextType {
  louizaStyle: LouizaStyle
  setLouizaStyle: (s: LouizaStyle) => void
}

const ConfigContext = createContext<ConfigContextType | null>(null)

const STORAGE_KEY = 'pe-louiza-style'

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [louizaStyle, setLouizaStyleState] = useState<LouizaStyle>(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (stored === 'avatar' || stored === 'orb' || stored === 'fullbody' || stored === 'minimal') return stored
    return 'avatar'
  })

  const setLouizaStyle = (s: LouizaStyle) => {
    setLouizaStyleState(s)
    localStorage.setItem(STORAGE_KEY, s)
  }

  return (
    <ConfigContext.Provider value={{ louizaStyle, setLouizaStyle }}>
      {children}
    </ConfigContext.Provider>
  )
}

export function useConfig() {
  const ctx = useContext(ConfigContext)
  if (!ctx) throw new Error('useConfig must be used within ConfigProvider')
  return ctx
}
