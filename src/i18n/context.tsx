import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { Lang, TranslationKey } from './translations'
import { translations } from './translations'

interface I18nContextType {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: TranslationKey) => string
  dir: 'ltr' | 'rtl'
}

const I18nContext = createContext<I18nContextType | null>(null)

const STORAGE_KEY = 'pe-lang'

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (stored === 'en' || stored === 'fr' || stored === 'ar') return stored
    return 'en'
  })

  const setLang = (l: Lang) => {
    setLangState(l)
    localStorage.setItem(STORAGE_KEY, l)
  }

  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.dir = dir
    document.documentElement.lang = lang
  }, [dir, lang])

  const t = (key: TranslationKey): string => translations[lang][key]

  return (
    <I18nContext.Provider value={{ lang, setLang, t, dir }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useTranslate() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useTranslate must be used within I18nProvider')
  return ctx
}
