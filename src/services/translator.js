// Servicio de "traducción".
//
// MVP: simula que una IA procesó el audio completo y devuelve un guion de
// conversación. Cuando conectes la API real, sólo reemplaza el cuerpo de
// `translateConversation` manteniendo el mismo contrato de entrada/salida:
//
//   translateConversation(audioBlob, profile) => Promise<Message[]>
//
//   Message = {
//     id: string,
//     sender: 'human' | 'cat',
//     text: string,
//     mood?: 'hungry' | 'angry' | 'playful' | 'affectionate',  // sólo gato
//     signal?: string,                                         // sólo gato
//   }

import { pickCatLine } from '../data/catLines'

const SCENARIOS = [
  [
    { sender: 'human', text: '¡Buenos días! ¿Dormiste bien?' },
    { sender: 'cat', mood: 'affectionate' },
    { sender: 'human', text: '¿Qué pasa? ¿Por qué me sigues a la cocina?' },
    { sender: 'cat', mood: 'hungry' },
    { sender: 'human', text: 'Ya va, ya va, déjame hacer el café primero.' },
    { sender: 'cat', mood: 'angry' },
  ],
  [
    { sender: 'human', text: 'Mira lo que te compré… ¡un ratoncito nuevo!' },
    { sender: 'cat', mood: 'playful' },
    { sender: 'human', text: 'Ok, ya, me cansé. Hora de dormir.' },
    { sender: 'cat', mood: 'playful' },
    { sender: 'human', text: 'Ven aquí, bebé, ven a la cama.' },
    { sender: 'cat', mood: 'affectionate' },
  ],
  [
    { sender: 'human', text: 'Ya llegué a casa. ¿Me extrañaste?' },
    { sender: 'cat', mood: 'affectionate' },
    { sender: 'human', text: 'Perdón, tuve que mover tu caja para limpiar.' },
    { sender: 'cat', mood: 'angry' },
    { sender: 'human', text: '¿Te sirvo tu cena para hacer las paces?' },
    { sender: 'cat', mood: 'hungry' },
  ],
]

const ANALYSIS_DELAY_MS = 2200

let idCounter = 0
const nextId = () => `msg-${Date.now()}-${idCounter++}`

/**
 * @param {Blob | null} audioBlob  Audio grabado (ignorado en el modo simulado).
 * @param {{ name: string, personality: string }} profile
 * @returns {Promise<Array>}
 */
export async function translateConversation(audioBlob, profile) {
  void audioBlob // TODO: enviar el audio a la API de IA (transcripción + interpretación).

  await new Promise((resolve) => setTimeout(resolve, ANALYSIS_DELAY_MS))

  const scenario = SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)]
  const used = []

  return scenario.map((turn) => {
    if (turn.sender === 'human') {
      return { id: nextId(), sender: 'human', text: turn.text }
    }
    const line = pickCatLine(profile.personality, turn.mood, profile.name, used)
    used.push(line.text)
    return { id: nextId(), sender: 'cat', mood: turn.mood, ...line }
  })
}
