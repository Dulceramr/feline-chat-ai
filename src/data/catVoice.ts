import type { Acoustics, Mood, Personality } from '../types'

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
  greeting: [
    { sound: 'Mrrp! 🎶', acoustics: { durationSec: 0.3, intensity: 'medium', pitch: 'rising' }, signal: 'Trino corto con tono que sube: el típico saludo felino.' },
    { sound: 'Miau!', acoustics: { durationSec: 0.5, intensity: 'medium', pitch: 'rising' }, signal: 'Maullido breve y ascendente: "¡hola, te vi!".' },
  ],
  happy: [
    { sound: 'Prrrr prrrr', acoustics: { durationSec: 2.4, intensity: 'low', pitch: 'flat' }, signal: 'Ronroneo constante y suave: está a gusto.' },
    { sound: 'Mi-au ✨', acoustics: { durationSec: 0.6, intensity: 'low', pitch: 'rising' }, signal: 'Maullido suave y ascendente: tono amistoso.' },
  ],
  affectionate: [
    { sound: 'Mrrrau~', acoustics: { durationSec: 0.9, intensity: 'low', pitch: 'rising' }, signal: 'Maullido bajito y "cantado": busca tu atención con cariño.' },
    { sound: 'Prrrr... miau', acoustics: { durationSec: 1.8, intensity: 'low', pitch: 'flat' }, signal: 'Ronroneo + maullido suave: quiere mimos.' },
  ],
  playful: [
    { sound: 'Prrrip! prrrip!', acoustics: { durationSec: 0.4, intensity: 'medium', pitch: 'rising' }, signal: 'Trinos rápidos: emoción e invitación a jugar.' },
    { sound: 'Ek-ek-ek-ek', acoustics: { durationSec: 1.1, intensity: 'medium', pitch: 'flat' }, signal: 'Castañeteo ("chattering"): modo caza activado.' },
  ],
  hungry: [
    { sound: 'Miaaaaaaau', acoustics: { durationSec: 1.9, intensity: 'high', pitch: 'falling' }, signal: 'Maullido largo, fuerte y descendente: demanda insistente.' },
    { sound: 'Miau. Miau. ¡MIAU!', acoustics: { durationSec: 2.2, intensity: 'high', pitch: 'rising' }, signal: 'Maullidos repetidos que suben de volumen: urgencia.' },
  ],
  sad: [
    { sound: 'Miuuu...', acoustics: { durationSec: 1.3, intensity: 'low', pitch: 'falling' }, signal: 'Maullido bajo y descendente: queja o desánimo.' },
    { sound: 'mew...', acoustics: { durationSec: 0.5, intensity: 'low', pitch: 'falling' }, signal: 'Maullido débil y apagado: puede buscar consuelo.' },
  ],
  frustrated: [
    { sound: 'Mrrraaaow', acoustics: { durationSec: 1.2, intensity: 'medium', pitch: 'falling' }, signal: 'Maullido grave y arrastrado: algo no le gusta.' },
    { sound: 'Mrrrh!', acoustics: { durationSec: 0.4, intensity: 'medium', pitch: 'flat' }, signal: 'Gruñidito corto: fastidio, mejor no insistir.' },
  ],
  angry: [
    { sound: 'Grrrrr... ¡Ffffff!', acoustics: { durationSec: 1.6, intensity: 'high', pitch: 'flat' }, signal: 'Gruñido + bufido: advertencia clara, dale espacio.' },
    { sound: '¡MRAAOOOW!', acoustics: { durationSec: 1.4, intensity: 'high', pitch: 'falling' }, signal: 'Maullido fuerte y grave: enojo o amenaza.' },
  ],
}

/**
 * Textos cortos "escritos por el gato", según personalidad y estado.
 * Sólo aparecen en algunos mensajes.
 */
export const CAT_TEXTS: Record<Personality, Record<Mood, string[]>> = {
  sassy: {
    greeting: ['ah, eres tú 💅', 'hola, súbdito 👑'],
    happy: ['acepto este día 😌', 'nada mal, humano ✨'],
    affectionate: ['te quiero... no se lo digas a nadie ❤️🤫', 'ok, un mimo. uno. 😽'],
    playful: ['el punto rojo es MÍO 🔴😤', 'hora de tirar cosas de la mesa 😈'],
    hungry: ['el plato está medio vacío. EMERGENCIA 😩🚨', 'llamaré a mi abogado 🍗⚖️'],
    sad: ['nadie me entiende 😿🎭', 'drama. mucho drama. 🥀'],
    frustrated: ['ugh. humanos. 🙄', 'moviste mi caja. anotado 📝😤'],
    angry: ['mmmm grrr 😠', 'no. me. toques. 💢'],
  },
  needy: {
    greeting: ['¡holi! ¡te extrañé! 🥺💕', '¡volviste! 😻'],
    happy: ['estoy feliz porque estás aquí 🥰', 'prrr ✨ qué bonito día'],
    affectionate: ['te quiero ❤️😘', 'abrázame y no me sueltes 🥺❤️'],
    playful: ['¡¿jugamos?! ¡¿jugamos?! 🧶', 'atrapé tu pie, ahora somos amigos 🐾'],
    hungry: ['tengo hambre ☹️😩', '¿comidita? ¿porfa? 🥺🍗'],
    sad: ['no te vayas 😿', 'me sentí solito 🥺'],
    frustrated: ['no me dejaste entrar al baño 😣', 'quiero estar contigo y no me dejas 😤'],
    angry: ['estoy enojadito... pero abrázame igual 😠🥺', 'grrr (pero poquito) 😾'],
  },
  normal: {
    greeting: ['hola 👋', 'qué bueno verte 😺'],
    happy: ['todo bien por aquí 😌', 'estoy cómodo ☀️'],
    affectionate: ['te quiero ❤️', 'me quedo contigo un rato 😽'],
    playful: ['¿jugamos? 🧶', 'eso se movió 👀'],
    hungry: ['tengo hambre ☹️😩', 'el plato está vacío 🍽️'],
    sad: ['estoy un poco triste 😿', 'necesito compañía 🥺'],
    frustrated: ['eso no me gustó 😒', 'necesito un momento 😤'],
    angry: ['mmmm grrr 😠', 'déjame en paz 💢'],
  },
}

const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]!

export const pickCatSound = (mood: Mood): CatSound => pick(CAT_SOUNDS[mood])

/** Elige un texto del gato distinto de `exclude` cuando es posible. */
export function pickCatText(personality: Personality, mood: Mood, exclude?: string | null): string {
  const pool = CAT_TEXTS[personality][mood]
  const fresh = pool.filter((text) => text !== exclude)
  return pick(fresh.length > 0 ? fresh : pool)
}
