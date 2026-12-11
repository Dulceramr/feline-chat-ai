// Servicio de "traducción".
//
// MVP: simula que una IA procesó el audio completo y devolvió el guion de la
// conversación. Para conectar la IA real, reemplaza el cuerpo de
// `translateConversation` manteniendo el contrato:
//
//   translateConversation(audioBlob, profile) => Promise<ScriptMessage[]>
//
// La IA real debería, por cada turno:
//   - humano → transcribir el texto.
//   - gato   → medir duración/intensidad/tono (`acoustics`), escribir cómo sonó
//              (`sound`), clasificar `mood` con una `confidence` y explicar la `signal`.
//   El `catText` lo puede generar la IA o seguir saliendo de `CAT_TEXTS`.

import type { CatMessage, CatProfile, Mood, ScriptMessage } from '../types'
import { pickCatSound, pickCatText } from '../data/catVoice'
import { isHealthMood } from '../data/moods'

type ScenarioTurn = { sender: 'human'; text: string } | { sender: 'cat'; mood: Mood }

const SCENARIOS: ScenarioTurn[][] = [
  [
    { sender: 'human', text: 'Hola {name}, ¿cómo estás?' },
    { sender: 'cat', mood: 'greeting' },
    { sender: 'human', text: '¿Qué pasa? ¿Por qué me sigues a la cocina?' },
    { sender: 'cat', mood: 'hungry' },
    { sender: 'human', text: 'Ya va, déjame hacer el café primero.' },
    { sender: 'cat', mood: 'frustrated' },
  ],
  [
    { sender: 'human', text: '¡{name}! Mira lo que te compré, un ratoncito nuevo.' },
    { sender: 'cat', mood: 'playful' },
    { sender: 'human', text: '¿Qué miras por la ventana?' },
    { sender: 'cat', mood: 'hunter' },
    { sender: 'human', text: 'Ven aquí, bebé, ven a la cama conmigo.' },
    { sender: 'cat', mood: 'affectionate' },
  ],
  [
    { sender: 'human', text: 'Ya llegué a casa. ¿Me extrañaste, {name}?' },
    { sender: 'cat', mood: 'lonely' },
    { sender: 'human', text: 'Perdón, tuve que mover tu caja para limpiar.' },
    { sender: 'cat', mood: 'annoyed' },
    { sender: 'human', text: '¿Te sirvo tu cena para hacer las paces?' },
    { sender: 'cat', mood: 'relaxed' },
  ],
  [
    { sender: 'human', text: '{name}, tranquilo, es solo la aspiradora.' },
    { sender: 'cat', mood: 'scared' },
    { sender: 'human', text: 'Ya la apagué. ¿Quieres salir de debajo de la cama?' },
    { sender: 'cat', mood: 'curious' },
    { sender: 'human', text: '¿Qué haces en la puerta del balcón?' },
    { sender: 'cat', mood: 'door' },
  ],
  [
    { sender: 'human', text: '{name}, ¿qué te pasa? Son las 3 de la mañana.' },
    { sender: 'cat', mood: 'discomfort' },
    { sender: 'human', text: 'Ven, te dejo agua fresca y me quedo contigo.' },
    { sender: 'cat', mood: 'affectionate' },
  ],
]

const ANALYSIS_DELAY_MS = 2200
/** Probabilidad de que un maullido venga con texto "escrito por el gato". */
const CAT_TEXT_PROBABILITY = 0.55

let idCounter = 0
const nextId = () => `msg-${Date.now()}-${idCounter++}`

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min)

function buildCatMessage(mood: Mood, profile: CatProfile, withText: boolean): CatMessage {
  const { sound, acoustics, signal } = pickCatSound(mood)
  return {
    id: nextId(),
    sender: 'cat',
    sound,
    // Pequeña variación para que no siempre midan lo mismo.
    acoustics: { ...acoustics, durationSec: Math.round(acoustics.durationSec * randomBetween(0.85, 1.15) * 10) / 10 },
    signal,
    mood,
    aiMood: mood,
    confidence: Math.round(randomBetween(0.62, 0.95) * 100) / 100,
    catText: withText ? pickCatText(profile.personality, mood) : null,
    corrected: false,
    bodySignals: [],
  }
}

export async function translateConversation(
  audioBlob: Blob | null,
  profile: CatProfile,
): Promise<ScriptMessage[]> {
  void audioBlob // TODO: enviar el audio a la API de IA (desde un backend, nunca con la key en el frontend).

  await new Promise((resolve) => setTimeout(resolve, ANALYSIS_DELAY_MS))

  const scenario = SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)]!
  const messages: ScriptMessage[] = scenario.map((turn) =>
    turn.sender === 'human'
      ? { id: nextId(), sender: 'human', text: turn.text.replaceAll('{name}', profile.name) }
      : buildCatMessage(turn.mood, profile, Math.random() < CAT_TEXT_PROBABILITY),
  )

  // Garantiza que al menos un maullido traiga texto.
  const catMessages = messages.filter((m): m is CatMessage => m.sender === 'cat')
  if (catMessages.every((m) => m.catText === null)) {
    const target = catMessages.findLast((m) => !isHealthMood(m.mood))
    if (target) target.catText = pickCatText(profile.personality, target.mood)
  }

  return messages
}
