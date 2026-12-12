// Tipos compartidos de la app.

export type Mood =
  // Social
  | 'greeting'
  | 'affectionate'
  | 'relaxed'
  // Juego y caza
  | 'playful'
  | 'hunter'
  | 'curious'
  // Peticiones
  | 'hungry'
  | 'attention'
  | 'door'
  // Malestar
  | 'stressed'
  | 'frustrated'
  | 'lonely'
  // Defensivo
  | 'annoyed'
  | 'scared'
  | 'threatening'
  // Salud
  | 'discomfort'

/**
 * Familias emocionales (eje positivo/negativo × tranquilo/agitado, más la
 * función del sonido). La corrección humana se permite dentro de la misma
 * familia o en una vecina.
 */
export type MoodFamily = 'social' | 'play' | 'needs' | 'distress' | 'defensive' | 'health'

/** Señales de lenguaje corporal que el humano puede registrar. */
export type BodySignal =
  // Ojos
  | 'slowBlink'
  | 'dilatedPupils'
  | 'squinting'
  // Orejas
  | 'earsForward'
  | 'earsSideways'
  | 'earsFlat'
  // Cola
  | 'tailUp'
  | 'tailPuffed'
  | 'tailLashing'
  | 'tailTucked'
  // Cuerpo
  | 'rubbing'
  | 'kneading'
  | 'bellyUp'
  | 'archedBack'
  | 'crouchedHunting'
  | 'hunched'

export type Personality = 'sassy' | 'needy' | 'normal'

/** Idiomas de la app. */
export type Lang = 'es' | 'en'

/** Un texto en todos los idiomas. */
export type L10n = Record<Lang, string>

export type Sender = 'human' | 'cat'

// --- Perfil de la persona usuaria ------------------------------------------
export type SkinTone = 'light' | 'fair' | 'medium' | 'tan' | 'deep'
export type HairStyle = 'short' | 'long' | 'curly' | 'bun' | 'ponytail' | 'bald'
export type HairColor = 'black' | 'brown' | 'auburn' | 'blonde' | 'red' | 'gray' | 'pink' | 'blue'
export type AvatarBg = 'peach' | 'orange' | 'mint' | 'sky' | 'lavender'

/** Avatar armado por la persona (se dibuja en SVG, sin internet). */
export interface HumanAvatar {
  skin: SkinTone
  hair: HairStyle
  hairColor: HairColor
  glasses: boolean
  bg: AvatarBg
}

export interface UserProfile {
  /** Puede quedar vacío: es opcional. */
  name: string
  avatar: HumanAvatar
}

/** Color de pelo: sirve para distinguir a cada gato de un vistazo. */
export type Coat = 'orange' | 'gray' | 'black' | 'white' | 'cream' | 'tabby' | 'calico'

export interface CatProfile {
  id: string
  name: string
  personality: Personality
  coat: Coat
}

export type Intensity = 'low' | 'medium' | 'high'
export type PitchContour = 'rising' | 'falling' | 'flat'

/** Lo que la "IA" mide del maullido. */
export interface Acoustics {
  durationSec: number
  intensity: Intensity
  pitch: PitchContour
}

export interface HumanMessage {
  id: string
  sender: 'human'
  /** Transcripción de lo que dijo el humano (queda en el idioma en que se dijo). */
  text: string
  /** Momento en que apareció en el chat (ms). */
  at?: number
}

/** Referencia a un texto "escrito por el gato": se traduce al mostrarlo. */
export interface CatTextRef {
  personality: Personality
  index: number
}

export interface CatMessage {
  id: string
  sender: 'cat'
  /**
   * Qué vocalización fue, dentro de `CAT_SOUNDS[aiMood]`. De ahí salen, ya
   * traducidos, cómo sonó ("Miaaau" / "Meeeow") y la señal que lo explica.
   */
  soundIndex: number
  acoustics: Acoustics
  /** Estado actual (puede haber sido corregido por el humano). */
  mood: Mood
  /** Lo que detectó la IA originalmente: define el rango de corrección permitido. */
  aiMood: Mood
  /** Confianza de la IA, de 0 a 1. */
  confidence: number
  /** Texto corto "escrito por el gato" (sólo en algunos mensajes), para el `mood` actual. */
  catText: CatTextRef | null
  corrected: boolean
  /** Señales del cuerpo que el humano observó (botón +). */
  bodySignals: BodySignal[]
  at?: number
}

/** Separador de cada grabación en el chat. */
export interface SystemMessage {
  id: string
  sender: 'system'
  at: number
  /** Duración de la grabación; null si fue con audio simulado (sin micrófono). */
  durationSec: number | null
}

/** Lo que devuelve el servicio de traducción. */
export type ScriptMessage = HumanMessage | CatMessage

/** Todo lo que puede aparecer en el chat. */
export type Message = ScriptMessage | SystemMessage

export type Phase = 'idle' | 'recording' | 'analyzing' | 'playing'

export type RecorderError = 'unsupported' | 'denied' | 'unavailable'
export type AppError = RecorderError | 'translation'

/** Una conversación guardada en el historial. */
export interface Conversation {
  id: string
  /** Gato con el que fue la conversación. */
  catId: string
  createdAt: number
  updatedAt: number
  messages: Message[]
}
