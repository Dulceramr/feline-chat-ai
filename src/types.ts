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

export type Sender = 'human' | 'cat'

export interface CatProfile {
  name: string
  personality: Personality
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
  /** Transcripción de lo que dijo el humano. */
  text: string
  time?: string
}

export interface CatMessage {
  id: string
  sender: 'cat'
  /** Cómo sonó el maullido, escrito fonéticamente: "Miaaau miau". */
  sound: string
  acoustics: Acoustics
  /** Explicación de la señal real en la que se basa la interpretación. */
  signal: string
  /** Estado actual (puede haber sido corregido por el humano). */
  mood: Mood
  /** Lo que detectó la IA originalmente: define el rango de corrección permitido. */
  aiMood: Mood
  /** Confianza de la IA, de 0 a 1. */
  confidence: number
  /** Texto corto "escrito por el gato" (sólo en algunos mensajes). */
  catText: string | null
  corrected: boolean
  /** Señales del cuerpo que el humano observó (botón +). */
  bodySignals: BodySignal[]
  time?: string
}

export interface SystemMessage {
  id: string
  sender: 'system'
  text: string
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
  createdAt: number
  updatedAt: number
  messages: Message[]
}
