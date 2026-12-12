import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Lang } from '../types'
import { UI } from './ui'
import { I18nContext, isLang, type I18nValue } from './useI18n'

const LANG_KEY = 'feline-chat:lang'

/** Idioma guardado; si no hay, el del dispositivo (español si empieza por "es", si no inglés). */
function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (isLang(saved)) return saved
  } catch {
    // localStorage no disponible: seguimos con la detección.
  }
  const preferred = navigator.languages?.[0] ?? navigator.language ?? 'es'
  return preferred.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // Sin almacenamiento: el idioma vale sólo para esta sesión.
    }
  }, [lang])

  const value = useMemo<I18nValue>(() => {
    const t = UI[lang]
    const time = (timestamp: number) =>
      new Date(timestamp).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })
    const date = (timestamp: number) => {
      const day = new Date(timestamp)
      const today = new Date()
      const yesterday = new Date()
      yesterday.setDate(today.getDate() - 1)
      if (day.toDateString() === today.toDateString()) return `${t.history.today} ${time(timestamp)}`
      if (day.toDateString() === yesterday.toDateString()) return `${t.history.yesterday} ${time(timestamp)}`
      return day.toLocaleDateString(lang, { day: 'numeric', month: 'short' })
    }
    return { lang, setLang, t, tr: (text) => text[lang], time, date }
  }, [lang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
