import type { Acoustics, Mood, Personality } from '../types'
import { isHealthMood } from './moods'

export interface CatSound {
  sound: string
  acoustics: Acoustics
  /** Por qué ese sonido sugiere esa emoción (basado en comportamiento felino real). */
  signal: string
}

/**
 * Tipos de vocalización por estado de ánimo. En el MVP son simulados; cuando haya
 * IA real, ella devolverá `sound` + `acoustics` medidos del audio.
 */
export const CAT_SOUNDS: Record<Mood, CatSound[]> = {
  // --- Social -------------------------------------------------------------
  greeting: [
    { sound: 'Mrrp! 🎶', acoustics: { durationSec: 0.3, intensity: 'medium', pitch: 'rising' }, signal: 'Un trino corto con el tono subiendo es el saludo típico de los gatos.' },
    { sound: 'Miau!', acoustics: { durationSec: 0.5, intensity: 'medium', pitch: 'rising' }, signal: 'Un maullido breve que sube al final suele ser amistoso: "¡hola, te vi!".' },
  ],
  affectionate: [
    { sound: 'Mrrrau~', acoustics: { durationSec: 0.9, intensity: 'low', pitch: 'rising' }, signal: 'Un maullido bajito y "cantado" suele buscar tu atención con cariño.' },
    { sound: 'Prrrr... miau', acoustics: { durationSec: 1.8, intensity: 'low', pitch: 'flat' }, signal: 'Ronroneo con un maullido suave: suele pedir mimos.' },
  ],
  relaxed: [
    { sound: 'Prrrr prrrr', acoustics: { durationSec: 2.6, intensity: 'low', pitch: 'flat' }, signal: 'Un ronroneo constante y suave, sin otros sonidos, suele indicar que está a gusto.' },
  ],
  // --- Juego y caza ---------------------------------------------------------
  playful: [
    { sound: 'Prrrip! prrrip!', acoustics: { durationSec: 0.4, intensity: 'medium', pitch: 'rising' }, signal: 'Trinos rápidos y agudos: emoción e invitación a jugar.' },
  ],
  hunter: [
    { sound: 'Ek-ek-ek-ek', acoustics: { durationSec: 1.1, intensity: 'medium', pitch: 'flat' }, signal: 'El "castañeteo" (chattering) aparece cuando ve una presa que no puede alcanzar, como un pájaro tras la ventana.' },
  ],
  curious: [
    { sound: 'Mrrr?', acoustics: { durationSec: 0.4, intensity: 'low', pitch: 'rising' }, signal: 'Un murmullo corto que sube, como una pregunta: está explorando algo.' },
  ],
  // --- Peticiones -----------------------------------------------------------
  hungry: [
    { sound: 'Miaaaaaaau', acoustics: { durationSec: 1.9, intensity: 'high', pitch: 'falling' }, signal: 'Un maullido largo y fuerte suele ser una petición insistente.' },
    { sound: 'Prrrr-iiii prrrr', acoustics: { durationSec: 2.1, intensity: 'medium', pitch: 'flat' }, signal: 'Algunos gatos meten un sonido agudo, como un llanto, dentro del ronroneo para pedir comida (el "ronroneo de petición").' },
  ],
  attention: [
    { sound: 'Miau. Miau. ¡MIAU!', acoustics: { durationSec: 2.2, intensity: 'high', pitch: 'rising' }, signal: 'Maullidos repetidos que suben de volumen: quiere que le hagas caso ya.' },
  ],
  door: [
    { sound: 'Miaaau... miaaau', acoustics: { durationSec: 1.6, intensity: 'medium', pitch: 'falling' }, signal: 'Maullidos repetidos frente a una puerta: quiere pasar al otro lado.' },
  ],
  // --- Malestar -------------------------------------------------------------
  stressed: [
    { sound: 'Miuuu...', acoustics: { durationSec: 1.4, intensity: 'medium', pitch: 'falling' }, signal: 'Los maullidos con el tono bajando aparecen más en situaciones de estrés, como el veterinario o el transportín.' },
  ],
  frustrated: [
    { sound: 'Mrrraaaow', acoustics: { durationSec: 1.2, intensity: 'medium', pitch: 'falling' }, signal: 'Un maullido grave y arrastrado: algo no está saliendo como quiere.' },
  ],
  lonely: [
    { sound: 'Mew... mew...', acoustics: { durationSec: 1.0, intensity: 'low', pitch: 'falling' }, signal: 'Maullidos débiles y repetidos cuando está solo o al volver tú: puede buscar compañía.' },
  ],
  // --- Defensivo ------------------------------------------------------------
  annoyed: [
    { sound: 'Mrrrh!', acoustics: { durationSec: 0.4, intensity: 'medium', pitch: 'flat' }, signal: 'Un gruñidito corto: fastidio, mejor no insistir.' },
  ],
  scared: [
    { sound: '¡Fffff!', acoustics: { durationSec: 0.8, intensity: 'high', pitch: 'flat' }, signal: 'El bufido es sobre todo defensivo: muchas veces el gato que bufa tiene miedo. Dale espacio y una salida.' },
  ],
  threatening: [
    { sound: 'Grrrrr... ¡MRAOOOW!', acoustics: { durationSec: 1.6, intensity: 'high', pitch: 'falling' }, signal: 'Gruñido largo y grave: advertencia clara. No lo toques hasta que se calme.' },
  ],
  // --- Salud ----------------------------------------------------------------
  discomfort: [
    { sound: 'Aoooowww...', acoustics: { durationSec: 2.4, intensity: 'high', pitch: 'falling' }, signal: 'Aullidos largos, sonidos que no le conoces o cambios bruscos en su voz pueden tener causas físicas, sobre todo en gatos mayores y de noche.' },
  ],
}

type TextMood = Exclude<Mood, 'discomfort'>

/**
 * Textos cortos "escritos por el gato", según personalidad y estado.
 * Sólo aparecen en algunos mensajes y nunca en la familia de salud.
 */
export const CAT_TEXTS: Record<Personality, Record<TextMood, string[]>> = {
  sassy: {
    greeting: ['ah, eres tú 💅', 'hola, súbdito 👑'],
    affectionate: ['te quiero... no se lo digas a nadie ❤️🤫', 'ok, un mimo. uno. 😽'],
    relaxed: ['acepto este día 😌', 'no me molesten, estoy brillando ✨'],
    playful: ['el punto rojo es MÍO 🔴😤', 'hora de tirar cosas de la mesa 😈'],
    hunter: ['ese pájaro me debe dinero 👀', 'shhh. estoy cazando. 🐦'],
    curious: ['¿qué es eso? exijo saberlo 🔍', 'esa caja ahora es mía 📦'],
    hungry: ['el plato está medio vacío. EMERGENCIA 😩🚨', 'llamaré a mi abogado 🍗⚖️'],
    attention: ['¿hola? ¿existo? 📣', 'deja ese teléfono. mírame. 💅'],
    door: ['puerta. abre. ahora. 🚪', 'quiero salir. no, entrar. no, salir. 🚪'],
    stressed: ['esto es una pesadilla 😰', 'nadie me avisó de esto 🎭'],
    frustrated: ['ugh. humanos. 🙄', 'moviste mi caja. anotado 📝😤'],
    lonely: ['me dejaste solo. drama. 🥀', '¿dónde estabas? exijo explicaciones 😿'],
    annoyed: ['no. me. toques. 😒', 'tienes 3 segundos para irte 😾'],
    scared: ['¡¿QUÉ FUE ESE RUIDO?! 😱', 'me escondo. no me busques. 🫣'],
    threatening: ['mmmm grrr 😠', 'última advertencia 💢'],
  },
  needy: {
    greeting: ['¡holi! ¡te extrañé! 🥺💕', '¡volviste! 😻'],
    affectionate: ['te quiero ❤️😘', 'abrázame y no me sueltes 🥺❤️'],
    relaxed: ['estoy feliz porque estás aquí 🥰', 'prrr ✨ qué bonito día'],
    playful: ['¡¿jugamos?! ¡¿jugamos?! 🧶', 'atrapé tu pie, ahora somos amigos 🐾'],
    hunter: ['mira ese pajarito 👀🐦', '¡te voy a traer un regalo! 🐭'],
    curious: ['¿qué tienes ahí? ¿es para mí? 🔍🥺', '¿qué hay en esa bolsa? 👀'],
    hungry: ['tengo hambre ☹️😩', '¿comidita? ¿porfa? 🥺🍗'],
    attention: ['¡mírame! ¡mírame! 📣🥺', 'hazme caso porfis 🥺'],
    door: ['¿me abres? quiero estar contigo 🚪🥺', 'no cierres la puerta 😿'],
    stressed: ['tengo miedito 😰', 'no me gusta este lugar 🥺'],
    frustrated: ['no me dejaste entrar al baño 😣', 'quiero estar contigo y no me dejas 😤'],
    lonely: ['no te vayas 😿', 'me sentí solito 🥺'],
    annoyed: ['ahora no, porfa 😒', 'necesito mi espacio (un ratito) 😾'],
    scared: ['¡abrázame! ¡qué miedo! 😱', 'me escondo detrás de ti 🫣'],
    threatening: ['grrr (pero poquito) 😾', 'estoy enojadito... déjame 😠'],
  },
  normal: {
    greeting: ['hola 👋', 'qué bueno verte 😺'],
    affectionate: ['te quiero ❤️', 'me quedo contigo un rato 😽'],
    relaxed: ['todo bien por aquí 😌', 'estoy cómodo ☀️'],
    playful: ['¿jugamos? 🧶', '¡atrápame! 🐾'],
    hunter: ['hay un pájaro 👀', 'eso se movió 🐦'],
    curious: ['¿qué es eso? 🔍', 'voy a investigar 👀'],
    hungry: ['tengo hambre ☹️😩', 'el plato está vacío 🍽️'],
    attention: ['hazme caso 📣', 'estoy aquí 👋'],
    door: ['ábreme la puerta 🚪', 'quiero salir 🚪'],
    stressed: ['esto no me gusta 😰', 'estoy nervioso 😿'],
    frustrated: ['eso no me gustó 😒', 'necesito un momento 😤'],
    lonely: ['me sentí solo 😿', 'quédate conmigo 🥺'],
    annoyed: ['déjame tranquilo 😒', 'ahora no 😾'],
    scared: ['¡qué susto! 😱', 'me voy a esconder 🫣'],
    threatening: ['mmmm grrr 😠', 'aléjate 💢'],
  },
}

const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]!

export const pickCatSound = (mood: Mood): CatSound => pick(CAT_SOUNDS[mood])

/**
 * Elige un texto del gato distinto de `exclude` cuando es posible.
 * Devuelve null para la familia de salud: ahí no hacemos bromas.
 */
export function pickCatText(personality: Personality, mood: Mood, exclude?: string | null): string | null {
  if (isHealthMood(mood)) return null
  const pool = CAT_TEXTS[personality][mood as TextMood]
  const fresh = pool.filter((text) => text !== exclude)
  return pick(fresh.length > 0 ? fresh : pool)
}
