// Lenguaje corporal felino que el humano puede registrar con el botón "+".
//
// Base (resumida):
// - Parpadeo lento como señal positiva entre gato y humano — Humphrey et al. 2020.
// - Cola en alto como señal afiliativa/de saludo — Cafazzo & Natoli 2009.
// - Orejas, pupilas, cola y postura en miedo/agresión: literatura clásica de
//   comportamiento felino (p. ej. Bradshaw, "Cat Sense").
// - Ojos entrecerrados, orejas separadas y postura encorvada como posibles
//   indicadores de dolor — Feline Grimace Scale (Evangelista et al. 2019).

import type { BodySignal, CatMessage, L10n, Lang, Mood, MoodFamily } from '../types'
import { MOODS, correctionGroups } from './moods'

export type BodyPart = 'eyes' | 'ears' | 'tail' | 'body'

export interface BodySignalInfo {
  part: BodyPart
  label: L10n
  emoji: string
  /** Qué suele significar, en lenguaje sencillo. */
  hint: L10n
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

export const BODY_PARTS: Record<BodyPart, { label: L10n; emoji: string }> = {
  eyes: { label: { es: 'Ojos', en: 'Eyes' }, emoji: '👀' },
  ears: { label: { es: 'Orejas', en: 'Ears' }, emoji: '👂' },
  tail: { label: { es: 'Cola', en: 'Tail' }, emoji: '〰️' },
  body: { label: { es: 'Cuerpo', en: 'Body' }, emoji: '🐈' },
}

export const BODY_SIGNALS: Record<BodySignal, BodySignalInfo> = {
  slowBlink: { part: 'eyes', label: { es: 'Parpadeo lento', en: 'Slow blink' }, emoji: '😌', hint: { es: 'Confianza y calma', en: 'Trust and calm' }, families: ['social'] },
  dilatedPupils: { part: 'eyes', label: { es: 'Pupilas grandes', en: 'Big pupils' }, emoji: '⚫', hint: { es: 'Excitación: juego o miedo', en: 'Arousal: play or fear' }, families: ['play', 'defensive'] },
  squinting: { part: 'eyes', label: { es: 'Ojos entrecerrados y tensos', en: 'Tense, squinted eyes' }, emoji: '😣', hint: { es: 'Puede indicar molestia física', en: 'May signal physical discomfort' }, families: ['health', 'distress'] },

  earsForward: { part: 'ears', label: { es: 'Hacia adelante', en: 'Forward' }, emoji: '⬆️', hint: { es: 'Interés o tranquilidad', en: 'Interest or calm' }, families: ['social', 'play', 'needs'] },
  earsSideways: { part: 'ears', label: { es: 'De lado ("modo avión")', en: 'Sideways ("airplane ears")' }, emoji: '✈️', hint: { es: 'Incomodidad o irritación', en: 'Discomfort or irritation' }, families: ['distress', 'defensive'] },
  earsFlat: { part: 'ears', label: { es: 'Aplastadas hacia atrás', en: 'Flattened back' }, emoji: '⬇️', hint: { es: 'Miedo o defensa', en: 'Fear or defense' }, families: ['defensive'] },

  tailUp: { part: 'tail', label: { es: 'En alto', en: 'Held high' }, emoji: '☝️', hint: { es: 'Saludo amistoso', en: 'Friendly greeting' }, families: ['social', 'needs'] },
  tailPuffed: { part: 'tail', label: { es: 'Esponjada', en: 'Puffed up' }, emoji: '💥', hint: { es: 'Susto', en: 'Startled' }, families: ['defensive'] },
  tailLashing: { part: 'tail', label: { es: 'Golpeando o agitándose', en: 'Thumping or lashing' }, emoji: '〰️', hint: { es: 'Irritación o mucha excitación', en: 'Irritation or high arousal' }, families: ['defensive', 'distress', 'play'] },
  tailTucked: { part: 'tail', label: { es: 'Baja o entre las patas', en: 'Low or tucked' }, emoji: '⤵️', hint: { es: 'Inseguridad o miedo', en: 'Insecurity or fear' }, families: ['distress', 'defensive'] },

  rubbing: { part: 'body', label: { es: 'Se frota contigo', en: 'Rubs against you' }, emoji: '🫂', hint: { es: 'Afecto; también pide cosas', en: 'Affection; also asking for things' }, families: ['social', 'needs'] },
  kneading: { part: 'body', label: { es: 'Amasa', en: 'Kneading' }, emoji: '🍞', hint: { es: 'Comodidad', en: 'Comfort' }, families: ['social'] },
  bellyUp: { part: 'body', label: { es: 'Panza arriba', en: 'Belly up' }, emoji: '🙃', hint: { es: 'Confianza (no siempre invita a tocar)', en: 'Trust (not always an invitation to touch)' }, families: ['social', 'play'] },
  archedBack: { part: 'body', label: { es: 'Lomo arqueado y pelo erizado', en: 'Arched back, raised fur' }, emoji: '🌈', hint: { es: 'Defensa, se intenta ver más grande', en: 'Defense, trying to look bigger' }, families: ['defensive'] },
  crouchedHunting: { part: 'body', label: { es: 'Agachado, moviendo el trasero', en: 'Crouched, wiggling its rear' }, emoji: '🐾', hint: { es: 'Está por "cazar"', en: 'About to "pounce"' }, families: ['play'] },
  hunched: { part: 'body', label: { es: 'Encorvado, cabeza baja', en: 'Hunched, head low' }, emoji: '😿', hint: { es: 'Puede indicar dolor o malestar', en: 'May signal pain or illness' }, families: ['health', 'distress'] },
}

const DETAILS_ES: Record<BodySignal, BodySignalDetail> = {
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

const DETAILS_EN: Record<BodySignal, BodySignalDetail> = {
  slowBlink: {
    meaning: 'One of the clearest signs of trust: a calm cat closes its eyes slowly when it feels safe with you.',
    context: 'If the eyes are squinted but the face looks tense and the cat is hunched, it may be physical discomfort, not calm.',
    tip: 'Blink back: look at it softly and close your eyes slowly. Many cats answer the same way.',
  },
  dilatedPupils: {
    meaning: 'Pupils widen with intense emotions: play, hunting, surprise or fear. Also in dim light.',
    context: 'Look at the rest of the body: ears forward and a wiggling rear means play; flattened ears and a crouched body mean fear.',
    tip: 'If it seems scared, slow down and give it space. If it’s playing, offer a toy instead of your hands.',
  },
  squinting: {
    meaning: 'Squinted eyes with tension around them appear in veterinary scales used to assess pain in cats.',
    context: 'It’s not the same as a slow blink: here the face looks tense and it often comes with ears apart and the head low.',
    tip: 'If it keeps happening or comes with changes in appetite, mood or more hiding, check with your vet.',
  },
  earsForward: {
    meaning: 'Upright ears pointing forward: attention, curiosity or calm.',
    context: 'Far forward with a fixed stare can mean it’s focused on “prey”.',
    tip: 'A good moment to interact or play.',
  },
  earsSideways: {
    meaning: 'Ears turned to the sides, like airplane wings: something bothers, irritates or worries it.',
    context: 'It can be the step before flattened ears if the situation doesn’t change.',
    tip: 'Stop what you’re doing (petting, playing, noise) and see if it relaxes.',
  },
  earsFlat: {
    meaning: 'Ears pressed back: fear or a defensive attitude. It protects them before a possible fight.',
    context: 'With hissing and a crouched body it’s usually fear; with a fixed stare and growling, a warning.',
    tip: 'Don’t touch or chase it. Give it a way out and space to calm down.',
  },
  tailUp: {
    meaning: 'A vertical tail, sometimes with the tip curled like a question mark: a friendly greeting and trust.',
    context: 'It’s how cats greet each other; it often shows up when you get home.',
    tip: 'Greet it with a soft voice and let it come close and rub against you.',
  },
  tailPuffed: {
    meaning: 'Fluffed-up tail fur: a sudden fright. The cat is trying to look bigger.',
    context: 'In playing kittens it can appear for a moment without real fear.',
    tip: 'Find what scared it and remove it if you can. Don’t pick it up by force.',
  },
  tailLashing: {
    meaning: 'A tail thumping the floor or lashing hard: high arousal or growing irritation.',
    context: 'It’s not the same as gently twitching the tip, which usually means interest. During petting, it means “that’s enough”.',
    tip: 'Stop petting or playing before the scratch or bite arrives.',
  },
  tailTucked: {
    meaning: 'A low or tucked tail: insecurity or fear.',
    context: 'A sick cat or one in pain can also carry its tail low.',
    tip: 'Keep things calm and offer it a safe hiding spot.',
  },
  rubbing: {
    meaning: 'Rubbing with its head or body leaves its scent on you: it marks you as part of its group. It’s affection.',
    context: 'It’s also a way to ask for things, like food or attention.',
    tip: 'Pet its cheeks and chin, usually its favorite spots.',
  },
  kneading: {
    meaning: 'Kneading with the front paws comes from kittenhood, when they nursed. It shows up when they feel comfortable and safe.',
    context: 'Some cats also purr or drool while kneading.',
    tip: 'If the claws dig in, put a blanket between you instead of pushing it away.',
  },
  bellyUp: {
    meaning: 'Showing the belly is a sign of trust: it’s a vulnerable spot.',
    context: 'It isn’t always an invitation to touch it: many cats respond with kicks or bites.',
    tip: 'Enjoy the moment without touching the belly, or pet its head instead.',
  },
  archedBack: {
    meaning: 'An arched back with raised fur, sometimes sideways: a defensive posture to look bigger.',
    context: 'If it arches without raised fur while stretching or rubbing, it’s just a stretch or a greeting.',
    tip: 'Back away slowly, avoid staring at it and don’t corner it.',
  },
  crouchedHunting: {
    meaning: 'Crouched low, staring and wiggling its rear: it’s about to pounce on its “prey”.',
    context: 'The prey can be a toy, a bug... or your feet.',
    tip: 'Offer hunting games, like feather wands, to channel that energy.',
  },
  hunched: {
    meaning: 'Hunched, still and with the head lower than the shoulders: it appears in veterinary pain scales.',
    context: 'It’s not the same as sleeping curled up: here it’s awake, tense and not very active.',
    tip: 'If you notice it several times or along with other changes, check with your vet.',
  },
}

export const BODY_SIGNAL_DETAILS: Record<Lang, Record<BodySignal, BodySignalDetail>> = { es: DETAILS_ES, en: DETAILS_EN }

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
