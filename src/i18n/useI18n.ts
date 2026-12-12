import { createContext, useContext } from 'react'
import type { L10n, Lang } from '../types'
import type { UiStrings } from './ui'

export const LANGUAGES: Record<Lang, string> = { es: 'Español', en: 'English' }

export const isLang = (value: unknown): value is Lang => value === 'es' || value === 'en'

export interface I18nValue {
  lang: Lang
  setLang: (lang: Lang) => void
  /** Textos de la interfaz en el idioma actual. */
  t: UiStrings
  /** Elige la versión de un texto de datos (`{ es, en }`) en el idioma actual. */
  tr: (text: L10n) => string
  /** Hora corta ("19:17" / "07:17 PM") en el idioma actual. */
  time: (timestamp: number) => string
  /** "Hoy 19:17", "Ayer 08:02" o "12 dic" en el idioma actual. */
  date: (timestamp: number) => string
}

export const I18nContext = createContext<I18nValue | null>(null)

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n debe usarse dentro de <I18nProvider>')
  return value
}
