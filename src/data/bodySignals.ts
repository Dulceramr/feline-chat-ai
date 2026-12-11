// Lenguaje corporal felino que el humano puede registrar con el botón "+".
//
// Base (resumida):
// - Parpadeo lento como señal positiva entre gato y humano — Humphrey et al. 2020.
// - Cola en alto como señal afiliativa/de saludo — Cafazzo & Natoli 2009.
// - Orejas, pupilas, cola y postura en miedo/agresión: literatura clásica de
//   comportamiento felino (p. ej. Bradshaw, "Cat Sense").
// - Ojos entrecerrados, orejas separadas y postura encorvada como posibles
//   indicadores de dolor — Feline Grimace Scale (Evangelista et al. 2019).

import type { BodySignal, CatMessage, Mood, MoodFamily } from '../types'
import { MOODS, correctionGroups } from './moods'

export type BodyPart = 'eyes' | 'ears' | 'tail' | 'body'

export interface BodySignalInfo {
  part: BodyPart
  label: string
  emoji: string
  /** Qué suele significar, en lenguaje sencillo. */
  hint: string
  /** Familias emocionales con las que suele aparecer. */
  families: MoodFamily[]
}

export const BODY_PARTS: Record<BodyPart, { label: string; emoji: string }> = {
  eyes: { label: 'Ojos', emoji: '👀' },
  ears: { label: 'Orejas', emoji: '👂' },
  tail: { label: 'Cola', emoji: '〰️' },
  body: { label: 'Cuerpo', emoji: '🐈' },
}

export const BODY_SIGNALS: Record<BodySignal, BodySignalInfo> = {
  slowBlink: { part: 'eyes', label: 'Parpadeo lento', emoji: '😌', hint: 'Confianza y calma', families: ['social'] },
  dilatedPupils: { part: 'eyes', label: 'Pupilas grandes', emoji: '⚫', hint: 'Excitación: juego o miedo', families: ['play', 'defensive'] },
  squinting: { part: 'eyes', label: 'Ojos entrecerrados y tensos', emoji: '😣', hint: 'Puede indicar molestia física', families: ['health', 'distress'] },

  earsForward: { part: 'ears', label: 'Hacia adelante', emoji: '⬆️', hint: 'Interés o tranquilidad', families: ['social', 'play', 'needs'] },
  earsSideways: { part: 'ears', label: 'De lado ("modo avión")', emoji: '✈️', hint: 'Incomodidad o irritación', families: ['distress', 'defensive', 'health'] },
  earsFlat: { part: 'ears', label: 'Aplastadas hacia atrás', emoji: '⬇️', hint: 'Miedo o defensa', families: ['defensive'] },

  tailUp: { part: 'tail', label: 'En alto', emoji: '☝️', hint: 'Saludo amistoso', families: ['social', 'needs'] },
  tailPuffed: { part: 'tail', label: 'Esponjada', emoji: '💥', hint: 'Susto', families: ['defensive'] },
  tailLashing: { part: 'tail', label: 'Golpeando o agitándose', emoji: '〰️', hint: 'Irritación o mucha excitación', families: ['defensive', 'distress', 'play'] },
  tailTucked: { part: 'tail', label: 'Baja o entre las patas', emoji: '⤵️', hint: 'Inseguridad o miedo', families: ['distress', 'defensive'] },

  rubbing: { part: 'body', label: 'Se frota contigo', emoji: '🫂', hint: 'Afecto; también pide cosas', families: ['social', 'needs'] },
  kneading: { part: 'body', label: 'Amasa', emoji: '🍞', hint: 'Comodidad', families: ['social'] },
  bellyUp: { part: 'body', label: 'Panza arriba', emoji: '🙃', hint: 'Confianza (no siempre invita a tocar)', families: ['social', 'play'] },
  archedBack: { part: 'body', label: 'Lomo arqueado y pelo erizado', emoji: '🌈', hint: 'Defensa, se intenta ver más grande', families: ['defensive'] },
  crouchedHunting: { part: 'body', label: 'Agachado, moviendo el trasero', emoji: '🐾', hint: 'Está por "cazar"', families: ['play'] },
  hunched: { part: 'body', label: 'Encorvado, cabeza baja', emoji: '😿', hint: 'Puede indicar dolor o malestar', families: ['health', 'distress'] },
}

export const SIGNALS_BY_PART = (Object.keys(BODY_SIGNALS) as BodySignal[]).reduce(
  (acc, signal) => {
    acc[BODY_SIGNALS[signal].part].push(signal)
    return acc
  },
  { eyes: [], ears: [], tail: [], body: [] } as Record<BodyPart, BodySignal[]>,
)

export type SignalVerdict =
  | { kind: 'none' }
  /** Las señales apoyan la interpretación actual. */
  | { kind: 'match' }
  /** Las señales apuntan a otra familia dentro del rango permitido: sugerimos ajustar. */
  | { kind: 'suggest'; family: MoodFamily; moods: Mood[] }
  /** Las señales apuntan fuera del rango del sonido: no cambiamos nada. */
  | { kind: 'mismatch' }

/** Combina lo que dijo la IA (sonido) con lo que el humano vio (cuerpo). */
export function evaluateSignals(message: CatMessage): SignalVerdict {
  if (message.bodySignals.length === 0) return { kind: 'none' }

  const votes = new Map<MoodFamily, number>()
  for (const signal of message.bodySignals) {
    for (const family of BODY_SIGNALS[signal].families) {
      votes.set(family, (votes.get(family) ?? 0) + 1)
    }
  }

  const currentFamily = MOODS[message.mood].family
  const best = Math.max(...votes.values())
  if ((votes.get(currentFamily) ?? 0) === best) return { kind: 'match' }

  const allowed = correctionGroups(message.aiMood)
  const suggestion = allowed.find((group) => votes.get(group.family) === best)
  if (suggestion) return { kind: 'suggest', family: suggestion.family, moods: suggestion.moods }

  return { kind: 'mismatch' }
}

export const hasHealthSignal = (signals: BodySignal[]) =>
  signals.some((signal) => BODY_SIGNALS[signal].families.includes('health'))
