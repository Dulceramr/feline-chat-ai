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

/** Información ampliada para el diccionario corporal. */
export interface BodySignalDetail {
  /** Qué puede significar. */
  meaning: string
  /** Matices: cuándo puede significar otra cosa. */
  context: string
  /** Qué puede hacer el humano. */
  tip: string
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
  earsSideways: { part: 'ears', label: 'De lado ("modo avión")', emoji: '✈️', hint: 'Incomodidad o irritación', families: ['distress', 'defensive'] },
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

export const BODY_SIGNAL_DETAILS: Record<BodySignal, BodySignalDetail> = {
  slowBlink: {
    meaning: 'Es una de las señales más claras de confianza: un gato tranquilo cierra los ojos despacio cuando se siente seguro contigo.',
    context: 'Si los ojos están entrecerrados pero la cara se ve tensa y el gato está encogido, puede ser molestia física, no calma.',
    tip: 'Devuélvele el parpadeo: míralo con suavidad y cierra los ojos despacio. Muchos gatos responden igual.',
  },
  dilatedPupils: {
    meaning: 'Las pupilas se agrandan con emociones intensas: juego, caza, sorpresa o miedo. También con poca luz.',
    context: 'Mira el resto del cuerpo: con orejas adelante y el trasero meneándose es juego; con orejas aplastadas y el cuerpo encogido es miedo.',
    tip: 'Si parece asustado, baja el ritmo y dale espacio. Si está jugando, ofrécele un juguete en vez de tus manos.',
  },
  squinting: {
    meaning: 'Ojos entrecerrados con tensión alrededor aparecen en escalas veterinarias para evaluar dolor en gatos.',
    context: 'No es lo mismo que el parpadeo lento: aquí la cara se ve tensa y suele ir con orejas separadas y cabeza baja.',
    tip: 'Si se repite o viene con cambios en el apetito, el ánimo o si se esconde más, consulta a tu veterinario.',
  },
  earsForward: {
    meaning: 'Orejas erguidas y apuntando hacia adelante: atención, curiosidad o tranquilidad.',
    context: 'Muy adelante y con la mirada fija puede ser concentración en una "presa".',
    tip: 'Buen momento para interactuar o jugar.',
  },
  earsSideways: {
    meaning: 'Orejas giradas hacia los lados, como alas de avión: algo le incomoda, le irrita o lo pone nervioso.',
    context: 'Puede ser el paso previo a las orejas aplastadas si la situación sigue igual.',
    tip: 'Detén lo que estés haciendo (caricias, juego, ruido) y observa si se relaja.',
  },
  earsFlat: {
    meaning: 'Orejas pegadas hacia atrás: miedo o actitud defensiva. Las protege ante un posible conflicto.',
    context: 'Con bufido y cuerpo encogido suele ser miedo; con mirada fija y gruñido, una advertencia.',
    tip: 'No lo toques ni lo persigas. Dale una salida y espacio para calmarse.',
  },
  tailUp: {
    meaning: 'Cola vertical, a veces con la punta curvada como un signo de interrogación: saludo amistoso y confianza.',
    context: 'Es como los gatos se saludan entre ellos; suele aparecer cuando llegas a casa.',
    tip: 'Salúdalo con voz suave y deja que se acerque y se frote.',
  },
  tailPuffed: {
    meaning: 'Pelo de la cola erizado: un susto repentino. El gato intenta verse más grande.',
    context: 'En gatitos jugando puede aparecer un momento sin miedo real.',
    tip: 'Busca qué lo asustó y retíralo si puedes. No lo cargues a la fuerza.',
  },
  tailLashing: {
    meaning: 'Cola que golpea el suelo o se agita con fuerza: mucha excitación o irritación que va en aumento.',
    context: 'No es lo mismo que mover suavemente la punta, que suele ser interés. Durante las caricias, es un aviso de "ya basta".',
    tip: 'Deja de acariciar o de jugar antes de que llegue el arañazo o el mordisco.',
  },
  tailTucked: {
    meaning: 'Cola baja o entre las patas: inseguridad o miedo.',
    context: 'Un gato enfermo o con dolor también puede llevar la cola baja.',
    tip: 'Mantén el ambiente tranquilo y ofrécele un escondite seguro.',
  },
  rubbing: {
    meaning: 'Al frotarse con la cabeza o el cuerpo deja su olor en ti: te marca como parte de su grupo. Es afecto.',
    context: 'También es una forma de pedir cosas, como comida o atención.',
    tip: 'Acarícialo en las mejillas y la barbilla, que suelen ser sus zonas favoritas.',
  },
  kneading: {
    meaning: 'Amasar con las patas delanteras viene de cuando eran cachorros y mamaban. Aparece cuando se sienten cómodos y seguros.',
    context: 'Algunos gatos también ronronean o babean mientras amasan.',
    tip: 'Si te clava las uñas, pon una manta entre él y tú en vez de apartarlo.',
  },
  bellyUp: {
    meaning: 'Mostrar la panza es señal de confianza: es una zona vulnerable.',
    context: 'No siempre es una invitación a tocarla: muchos gatos responden con patadas o mordiscos.',
    tip: 'Disfruta el momento sin tocar la panza, o acaricia su cabeza.',
  },
  archedBack: {
    meaning: 'Lomo arqueado con el pelo erizado, a veces de lado: postura defensiva para verse más grande.',
    context: 'Si arquea el lomo sin pelo erizado mientras se estira o se frota, es solo un estiramiento o un saludo.',
    tip: 'Aléjate despacio, evita mirarlo fijamente y no lo acorrales.',
  },
  crouchedHunting: {
    meaning: 'Agachado, pegado al suelo, con la mirada fija y moviendo el trasero: está a punto de saltar sobre su "presa".',
    context: 'La presa puede ser un juguete, un insecto... o tus pies.',
    tip: 'Ofrécele juegos de caza, como varitas con plumas, para canalizar esa energía.',
  },
  hunched: {
    meaning: 'Encorvado, quieto y con la cabeza más baja que los hombros: aparece en escalas veterinarias de dolor.',
    context: 'No es lo mismo que dormir acurrucado: aquí está despierto, tenso y poco activo.',
    tip: 'Si lo notas varias veces o junto a otros cambios, consulta a tu veterinario.',
  },
}

export const ALL_BODY_SIGNALS = Object.keys(BODY_SIGNALS) as BodySignal[]

/** Señales de posible dolor: siempre disponibles en el botón +, porque los gatos esconden el dolor. */
export const isHealthSignal = (signal: BodySignal) => BODY_SIGNALS[signal].families.includes('health')

/** Familias a las que se puede ajustar lo que detectó la IA. */
const allowedFamilies = (aiMood: Mood) => new Set(correctionGroups(aiMood).map((group) => group.family))

/** Una señal es coherente con el sonido si encaja con alguna familia del rango permitido. */
export function isSignalConsistent(signal: BodySignal, aiMood: Mood): boolean {
  const allowed = allowedFamilies(aiMood)
  return BODY_SIGNALS[signal].families.some((family) => allowed.has(family))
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

/**
 * Combina lo que dijo la IA (sonido) con lo que el humano vio (cuerpo).
 * Sólo cuentan las familias del rango permitido, así que el resultado
 * siempre es coherente con el sonido.
 */
export function evaluateSignals(message: CatMessage): SignalVerdict {
  const groups = correctionGroups(message.aiMood)
  const allowed = new Set(groups.map((group) => group.family))

  const votes = new Map<MoodFamily, number>()
  for (const signal of message.bodySignals) {
    for (const family of BODY_SIGNALS[signal].families) {
      if (allowed.has(family)) votes.set(family, (votes.get(family) ?? 0) + 1)
    }
  }
  if (votes.size === 0) return { kind: 'none' }

  const currentFamily = MOODS[message.mood].family
  const best = Math.max(...votes.values())
  if ((votes.get(currentFamily) ?? 0) === best) return { kind: 'match' }

  const suggestion = groups.find((group) => votes.get(group.family) === best)!
  return { kind: 'suggest', family: suggestion.family, moods: suggestion.moods }
}

export const hasHealthSignal = (signals: BodySignal[]) =>
  signals.some((signal) => BODY_SIGNALS[signal].families.includes('health'))
