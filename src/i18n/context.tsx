import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { Lang, TranslationKey } from './translations'

interface I18nContextType {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: TranslationKey) => string
  dir: 'ltr' | 'rtl'
}

const I18nContext = createContext<I18nContextType | null>(null)

const STORAGE_KEY = 'pe-lang'

async function fetchTranslations(lang: Lang): Promise<Record<string, string>> {
  const res = await fetch(`/i18n/${lang}.json`)
  if (!res.ok) throw new Error(`Failed to load ${lang}.json`)
  return res.json()
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (stored === 'en' || stored === 'fr' || stored === 'ar') return stored
    return 'en'
  })

  const [data, setData] = useState<Record<string, string> | null>(null)

  useEffect(() => {
    fetchTranslations(lang).then(setData)
  }, [lang])

  const setLang = (l: Lang) => {
    setLangState(l)
    localStorage.setItem(STORAGE_KEY, l)
  }

  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.dir = dir
    document.documentElement.lang = lang
  }, [dir, lang])

  const t = (key: TranslationKey): string => data?.[key] ?? key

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
