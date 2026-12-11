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

import type { Mood, MoodFamily } from '../types'

export interface FamilyInfo {
  label: string
  emoji: string
  description: string
  /** Familias a las que también se puede corregir una interpretación. */
  neighbors: MoodFamily[]
}

export const FAMILIES: Record<MoodFamily, FamilyInfo> = {
  social: { label: 'Social', emoji: '😽', description: 'Positivo y tranquilo', neighbors: ['play'] },
  play: { label: 'Juego y caza', emoji: '😼', description: 'Positivo y agitado', neighbors: ['social'] },
  needs: { label: 'Peticiones', emoji: '🙀', description: 'Quiere algo de ti', neighbors: ['distress'] },
  distress: { label: 'Malestar', emoji: '😿', description: 'Negativo, de tranquilo a medio', neighbors: ['needs', 'defensive', 'health'] },
  defensive: { label: 'Defensivo', emoji: '😾', description: 'Negativo y muy agitado', neighbors: ['distress'] },
  health: { label: 'Atención a la salud', emoji: '🩺', description: 'Posible molestia física', neighbors: ['distress'] },
}

export interface MoodInfo {
  label: string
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
  greeting: { label: 'Saludando', emoji: '😽', accent: '👋', family: 'social', badge: SOCIAL },
  affectionate: { label: 'Cariñoso', emoji: '😻', accent: '❤️', family: 'social', badge: SOCIAL },
  relaxed: { label: 'Relajado', emoji: '😸', accent: '😌', family: 'social', badge: SOCIAL },

  playful: { label: 'Juguetón', emoji: '😼', accent: '🧶', family: 'play', badge: PLAY },
  hunter: { label: 'Modo cazador', emoji: '😼', accent: '👀', family: 'play', badge: PLAY },
  curious: { label: 'Curioso', emoji: '😺', accent: '🔍', family: 'play', badge: PLAY },

  hungry: { label: 'Hambriento', emoji: '🙀', accent: '🍗', family: 'needs', badge: NEEDS },
  attention: { label: 'Quiere atención', emoji: '🙀', accent: '📣', family: 'needs', badge: NEEDS },
  door: { label: 'Quiere salir o entrar', emoji: '🙀', accent: '🚪', family: 'needs', badge: NEEDS },

  stressed: { label: 'Estresado', emoji: '😿', accent: '😰', family: 'distress', badge: DISTRESS },
  frustrated: { label: 'Frustrado', emoji: '😾', accent: '😤', family: 'distress', badge: DISTRESS },
  lonely: { label: 'Se siente solo', emoji: '😿', accent: '🥺', family: 'distress', badge: DISTRESS },

  annoyed: { label: 'Molesto', emoji: '😾', accent: '😒', family: 'defensive', badge: DEFENSIVE },
  scared: { label: 'Asustado', emoji: '🙀', accent: '😱', family: 'defensive', badge: DEFENSIVE },
  threatening: { label: 'Amenazando', emoji: '😾', accent: '💢', family: 'defensive', badge: DEFENSIVE },

  discomfort: { label: 'Posible molestia', emoji: '😿', accent: '🩺', family: 'health', badge: HEALTH },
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

/** Confianza de la IA en palabras normales. */
export function confidenceLabel(confidence: number): string {
  if (confidence >= 0.85) return 'muy segura'
  if (confidence >= 0.7) return 'bastante segura'
  return 'no del todo segura'
}
