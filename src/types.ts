// Tipos compartidos de la app.

export type Mood =
  | 'greeting'
  | 'happy'
  | 'affectionate'
  | 'playful'
  | 'hungry'
  | 'sad'
  | 'frustrated'
  | 'angry'

/** Familias emocionales: la corrección humana sólo se permite dentro de la misma familia. */
export type MoodFamily = 'positive' | 'negative'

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
