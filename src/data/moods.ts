// Modelo emocional de la app.
//
// Base (resumida):
// - Tipos de vocalización felina: sonidos con boca cerrada (ronroneo, trino),
//   maullidos, y sonidos tensos (gruñido, bufido) — Moelk 1944; Brown et al. 1978.
// - Melodía: maullidos con tono ascendente aparecen más en contextos positivos y
//   con tono descendente en contextos de estrés — Schötz et al. (Lund University).
// - "Ronroneo de petición" con un componente agudo tipo llanto — McComb et al. 2009.
// - Emoción animal en dos ejes: valencia (positivo/negativo) × activación
//   (tranquilo/agitado) — Mendl, Burman & Paul 2010.

import type { L10n, Mood, MoodFamily } from '../types'

export interface FamilyInfo {
  label: L10n
  emoji: string
  description: L10n
  /** Familias a las que también se puede corregir una interpretación. */
  neighbors: MoodFamily[]
}

export const FAMILIES: Record<MoodFamily, FamilyInfo> = {
  social: { label: { es: 'Social', en: 'Social' }, emoji: '😽', description: { es: 'Positivo y tranquilo', en: 'Positive and calm' }, neighbors: ['play'] },
  play: { label: { es: 'Juego y caza', en: 'Play & hunting' }, emoji: '😼', description: { es: 'Positivo y agitado', en: 'Positive and excited' }, neighbors: ['social'] },
  needs: { label: { es: 'Peticiones', en: 'Requests' }, emoji: '🙀', description: { es: 'Quiere algo de ti', en: 'Wants something from you' }, neighbors: ['distress'] },
  distress: { label: { es: 'Malestar', en: 'Distress' }, emoji: '😿', description: { es: 'Negativo, de tranquilo a medio', en: 'Negative, calm to medium' }, neighbors: ['needs', 'defensive', 'health'] },
  defensive: { label: { es: 'Defensivo', en: 'Defensive' }, emoji: '😾', description: { es: 'Negativo y muy agitado', en: 'Negative and very aroused' }, neighbors: ['distress'] },
  health: { label: { es: 'Atención a la salud', en: 'Health watch' }, emoji: '🩺', description: { es: 'Posible molestia física', en: 'Possible physical discomfort' }, neighbors: ['distress'] },
}

export interface MoodInfo {
  label: L10n
  /** Emoji principal, siempre en versión gato. */
  emoji: string
  /** Emoji pequeño de acento, para distinguir estados con la misma cara. */
  accent: string
  family: MoodFamily
  badge: string
}

const SOCIAL = 'bg-emerald-100 text-emerald-800 ring-emerald-200'
const PLAY = 'bg-sky-100 text-sky-800 ring-sky-200'
const NEEDS = 'bg-amber-100 text-amber-800 ring-amber-200'
const DISTRESS = 'bg-indigo-100 text-indigo-800 ring-indigo-200'
const DEFENSIVE = 'bg-rose-100 text-rose-800 ring-rose-200'
const HEALTH = 'bg-teal-100 text-teal-800 ring-teal-200'

export const MOODS: Record<Mood, MoodInfo> = {
  greeting: { label: { es: 'Saludando', en: 'Greeting' }, emoji: '😽', accent: '👋', family: 'social', badge: SOCIAL },
  affectionate: { label: { es: 'Cariñoso', en: 'Affectionate' }, emoji: '😻', accent: '❤️', family: 'social', badge: SOCIAL },
  relaxed: { label: { es: 'Relajado', en: 'Relaxed' }, emoji: '😸', accent: '😌', family: 'social', badge: SOCIAL },

  playful: { label: { es: 'Juguetón', en: 'Playful' }, emoji: '😼', accent: '🧶', family: 'play', badge: PLAY },
  hunter: { label: { es: 'Modo cazador', en: 'Hunter mode' }, emoji: '😼', accent: '👀', family: 'play', badge: PLAY },
  curious: { label: { es: 'Curioso', en: 'Curious' }, emoji: '😺', accent: '🔍', family: 'play', badge: PLAY },

  hungry: { label: { es: 'Hambriento', en: 'Hungry' }, emoji: '🙀', accent: '🍗', family: 'needs', badge: NEEDS },
  attention: { label: { es: 'Quiere atención', en: 'Wants attention' }, emoji: '🙀', accent: '📣', family: 'needs', badge: NEEDS },
  door: { label: { es: 'Quiere salir o entrar', en: 'Wants out or in' }, emoji: '🙀', accent: '🚪', family: 'needs', badge: NEEDS },

  stressed: { label: { es: 'Estresado', en: 'Stressed' }, emoji: '😿', accent: '😰', family: 'distress', badge: DISTRESS },
  frustrated: { label: { es: 'Frustrado', en: 'Frustrated' }, emoji: '😾', accent: '😤', family: 'distress', badge: DISTRESS },
  lonely: { label: { es: 'Se siente solo', en: 'Feels lonely' }, emoji: '😿', accent: '🥺', family: 'distress', badge: DISTRESS },

  annoyed: { label: { es: 'Molesto', en: 'Annoyed' }, emoji: '😾', accent: '😒', family: 'defensive', badge: DEFENSIVE },
  scared: { label: { es: 'Asustado', en: 'Scared' }, emoji: '🙀', accent: '😱', family: 'defensive', badge: DEFENSIVE },
  threatening: { label: { es: 'Amenazando', en: 'Threatening' }, emoji: '😾', accent: '💢', family: 'defensive', badge: DEFENSIVE },

  discomfort: { label: { es: 'Posible molestia', en: 'Possible discomfort' }, emoji: '😿', accent: '🩺', family: 'health', badge: HEALTH },
}

export const ALL_MOODS = Object.keys(MOODS) as Mood[]

export const isHealthMood = (mood: Mood) => MOODS[mood].family === 'health'

export interface CorrectionGroup {
  family: MoodFamily
  moods: Mood[]
}

/**
 * Opciones de corrección, agrupadas por familia: la familia que detectó la IA
 * primero y después sus vecinas. Nunca saltos grandes (p. ej. de
 * "Amenazando" a "Cariñoso").
 */
export function correctionGroups(aiMood: Mood): CorrectionGroup[] {
  const family = MOODS[aiMood].family
  return [family, ...FAMILIES[family].neighbors].map((f) => ({
    family: f,
    moods: ALL_MOODS.filter((mood) => MOODS[mood].family === f),
  }))
}

export const allowedCorrections = (aiMood: Mood): Mood[] =>
  correctionGroups(aiMood).flatMap((group) => group.moods)

/** Nivel de confianza de la IA (el texto vive en la interfaz). */
export function confidenceLevel(confidence: number): 'high' | 'medium' | 'low' {
  if (confidence >= 0.85) return 'high'
  if (confidence >= 0.7) return 'medium'
  return 'low'
}
