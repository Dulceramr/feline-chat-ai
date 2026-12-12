// Servicio de "traducción".
//
// MVP: simula que una IA procesó el audio completo y devolvió el guion de la
// conversación. Para conectar la IA real, reemplaza el cuerpo de
// `translateConversation` manteniendo el contrato:
//
//   translateConversation(audioBlob, profile, lang) => Promise<ScriptMessage[]>
//
// La IA real debería, por cada turno:
//   - humano → transcribir el texto.
//   - gato   → medir duración/intensidad/tono (`acoustics`), escribir cómo sonó
//              (`sound`), clasificar `mood` con una `confidence` y explicar la `signal`.
//   El `catText` lo puede generar la IA o seguir saliendo de `CAT_TEXTS`.

import type { CatMessage, CatProfile, L10n, Lang, Mood, ScriptMessage } from '../types'
import { catSound, pickCatText, pickSoundIndex } from '../data/catVoice'
import { isHealthMood } from '../data/moods'

type ScenarioTurn = { sender: 'human'; text: L10n } | { sender: 'cat'; mood: Mood }

const SCENARIOS: ScenarioTurn[][] = [
  [
    { sender: 'human', text: { es: 'Hola {name}, ¿cómo estás?', en: "Hi {name}, how are you?" } },
    { sender: 'cat', mood: 'greeting' },
    { sender: 'human', text: { es: '¿Qué pasa? ¿Por qué me sigues a la cocina?', en: "What's up? Why are you following me to the kitchen?" } },
    { sender: 'cat', mood: 'hungry' },
    { sender: 'human', text: { es: 'Ahorita, déjame hacer el café primero.', en: "Hang on, let me make my coffee first." } },
    { sender: 'cat', mood: 'frustrated' },
  ],
  [
    { sender: 'human', text: { es: '¡{name}! Mira lo que te compré, un ratoncito nuevo.', en: "{name}! Look what I got you, a new toy mouse." } },
    { sender: 'cat', mood: 'playful' },
    { sender: 'human', text: { es: '¿Qué miras por la ventana?', en: "What are you looking at out the window?" } },
    { sender: 'cat', mood: 'hunter' },
    { sender: 'human', text: { es: 'Ven aquí, bebé, ven a la cama conmigo.', en: "Come here, baby, come to bed with me." } },
    { sender: 'cat', mood: 'affectionate' },
  ],
  [
    { sender: 'human', text: { es: 'Ya llegué a casa. ¿Me extrañaste, {name}?', en: "I'm home. Did you miss me, {name}?" } },
    { sender: 'cat', mood: 'lonely' },
    { sender: 'human', text: { es: 'Perdón, tuve que mover tu caja para limpiar.', en: "Sorry, I had to move your box to clean." } },
    { sender: 'cat', mood: 'annoyed' },
    { sender: 'human', text: { es: '¿Te sirvo tu cena para hacer las paces?', en: "Should I serve your dinner to make up?" } },
    { sender: 'cat', mood: 'relaxed' },
  ],
  [
    { sender: 'human', text: { es: '{name}, tranquilo, es solo la aspiradora.', en: "{name}, relax, it's just the vacuum." } },
    { sender: 'cat', mood: 'scared' },
    { sender: 'human', text: { es: 'Ya la apagué. ¿Quieres salir de debajo de la cama?', en: "I turned it off. Want to come out from under the bed?" } },
    { sender: 'cat', mood: 'curious' },
    { sender: 'human', text: { es: '¿Qué haces en la puerta del balcón?', en: "What are you doing at the balcony door?" } },
    { sender: 'cat', mood: 'door' },
  ],
  [
    { sender: 'human', text: { es: '{name}, ¿qué te pasa? Son las 3 de la mañana.', en: "{name}, what's wrong? It's 3 in the morning." } },
    { sender: 'cat', mood: 'discomfort' },
    { sender: 'human', text: { es: 'Ven, te dejo agua fresca y me quedo contigo.', en: "Come, I'll get you fresh water and stay with you." } },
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
  const soundIndex = pickSoundIndex(mood)
  const { acoustics } = catSound(mood, soundIndex)
  return {
    id: nextId(),
    sender: 'cat',
    soundIndex,
    // Pequeña variación para que no siempre midan lo mismo.
    acoustics: { ...acoustics, durationSec: Math.round(acoustics.durationSec * randomBetween(0.85, 1.15) * 10) / 10 },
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
  lang: Lang,
): Promise<ScriptMessage[]> {
  void audioBlob // TODO: enviar el audio a la API de IA (desde un backend, nunca con la key en el frontend).

  await new Promise((resolve) => setTimeout(resolve, ANALYSIS_DELAY_MS))

  const scenario = SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)]!
  const messages: ScriptMessage[] = scenario.map((turn) =>
    turn.sender === 'human'
      ? { id: nextId(), sender: 'human', text: turn.text[lang].replaceAll('{name}', profile.name) }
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
