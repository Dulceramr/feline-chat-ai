import type { Mood, MoodFamily } from '../types'

export interface MoodInfo {
  label: string
  /** Emoji principal, siempre en versión gato. */
  emoji: string
  /** Emoji pequeño de acento, para distinguir estados con la misma cara. */
  accent?: string
  family: MoodFamily
  badge: string
}

export const MOODS: Record<Mood, MoodInfo> = {
  // Familia positiva
  greeting: { label: 'Saludando', emoji: '😽', accent: '👋', family: 'positive', badge: 'bg-emerald-100 text-emerald-800 ring-emerald-200' },
  happy: { label: 'Contento', emoji: '😸', family: 'positive', badge: 'bg-lime-100 text-lime-800 ring-lime-200' },
  affectionate: { label: 'Cariñoso', emoji: '😻', accent: '❤️', family: 'positive', badge: 'bg-pink-100 text-pink-800 ring-pink-200' },
  playful: { label: 'Juguetón', emoji: '😼', accent: '🧶', family: 'positive', badge: 'bg-sky-100 text-sky-800 ring-sky-200' },
  // Familia negativa
  hungry: { label: 'Hambriento', emoji: '🙀', accent: '🍗', family: 'negative', badge: 'bg-amber-100 text-amber-800 ring-amber-200' },
  sad: { label: 'Triste', emoji: '😿', family: 'negative', badge: 'bg-indigo-100 text-indigo-800 ring-indigo-200' },
  frustrated: { label: 'Frustrado', emoji: '😾', accent: '😤', family: 'negative', badge: 'bg-orange-100 text-orange-800 ring-orange-200' },
  angry: { label: 'Enojado', emoji: '😾', accent: '💢', family: 'negative', badge: 'bg-rose-100 text-rose-800 ring-rose-200' },
}

export const ALL_MOODS = Object.keys(MOODS) as Mood[]

/**
 * Estados a los que el humano puede corregir una interpretación.
 * Sólo dentro de la familia de lo que detectó la IA: de "Enojado" se puede
 * pasar a "Frustrado" o "Triste", pero nunca a "Cariñoso".
 */
export function allowedCorrections(aiMood: Mood): Mood[] {
  const family = MOODS[aiMood].family
  return ALL_MOODS.filter((mood) => MOODS[mood].family === family)
}
