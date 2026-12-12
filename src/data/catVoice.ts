import type { Acoustics, CatTextRef, L10n, Lang, Mood, Personality } from '../types'
import { isHealthMood } from './moods'

export interface CatSound {
  /** Onomatopeya del sonido en cada idioma ("Miau" / "Meow"). */
  sound: L10n
  acoustics: Acoustics
  /** Por qué ese sonido sugiere esa emoción (basado en comportamiento felino real). */
  signal: L10n
}

/**
 * Tipos de vocalización por estado de ánimo. En el MVP son simulados; cuando haya
 * IA real, ella devolverá `sound` + `acoustics` medidos del audio.
 */
export const CAT_SOUNDS: Record<Mood, CatSound[]> = {
  // --- Social -------------------------------------------------------------
  greeting: [
    {
      sound: { es: 'Mrrp! 🎶', en: 'Mrrp! 🎶' },
      acoustics: { durationSec: 0.3, intensity: 'medium', pitch: 'rising' },
      signal: {
        es: 'Un trino corto con el tono subiendo es el saludo típico de los gatos.',
        en: 'A short trill with a rising pitch is the typical cat greeting.',
      },
    },
    {
      sound: { es: 'Miau!', en: 'Meow!' },
      acoustics: { durationSec: 0.5, intensity: 'medium', pitch: 'rising' },
      signal: {
        es: 'Un maullido breve que sube al final suele ser amistoso: "¡hola, te vi!".',
        en: 'A brief meow that rises at the end is usually friendly: "hi, I saw you!".',
      },
    },
  ],
  affectionate: [
    {
      sound: { es: 'Mrrrau~', en: 'Mrrrow~' },
      acoustics: { durationSec: 0.9, intensity: 'low', pitch: 'rising' },
      signal: {
        es: 'Un maullido bajito y "cantado" suele buscar tu atención con cariño.',
        en: 'A soft, "sing-song" meow usually seeks your attention affectionately.',
      },
    },
    {
      sound: { es: 'Prrrr... miau', en: 'Prrrr... meow' },
      acoustics: { durationSec: 1.8, intensity: 'low', pitch: 'flat' },
      signal: {
        es: 'Ronroneo con un maullido suave: suele pedir mimos.',
        en: 'Purring with a soft meow: usually asking for cuddles.',
      },
    },
  ],
  relaxed: [
    {
      sound: { es: 'Prrrr prrrr', en: 'Prrrr prrrr' },
      acoustics: { durationSec: 2.6, intensity: 'low', pitch: 'flat' },
      signal: {
        es: 'Un ronroneo constante y suave, sin otros sonidos, suele indicar que está a gusto.',
        en: 'A steady, soft purr with no other sounds usually means it feels comfortable.',
      },
    },
  ],
  // --- Juego y caza ---------------------------------------------------------
  playful: [
    {
      sound: { es: 'Prrrip! prrrip!', en: 'Prrrip! prrrip!' },
      acoustics: { durationSec: 0.4, intensity: 'medium', pitch: 'rising' },
      signal: {
        es: 'Trinos rápidos y agudos: emoción e invitación a jugar.',
        en: 'Quick, high trills: excitement and an invitation to play.',
      },
    },
  ],
  hunter: [
    {
      sound: { es: 'Ek-ek-ek-ek', en: 'Ek-ek-ek-ek' },
      acoustics: { durationSec: 1.1, intensity: 'medium', pitch: 'flat' },
      signal: {
        es: 'El "castañeteo" (chattering) aparece cuando ve una presa que no puede alcanzar, como un pájaro tras la ventana.',
        en: 'Chattering shows up when it sees prey it can’t reach, like a bird behind the window.',
      },
    },
  ],
  curious: [
    {
      sound: { es: 'Mrrr?', en: 'Mrrr?' },
      acoustics: { durationSec: 0.4, intensity: 'low', pitch: 'rising' },
      signal: {
        es: 'Un murmullo corto que sube, como una pregunta: está explorando algo.',
        en: 'A short murmur that rises, like a question: it’s exploring something.',
      },
    },
  ],
  // --- Peticiones -----------------------------------------------------------
  hungry: [
    {
      sound: { es: 'Miaaaaaaau', en: 'Meeeoooow' },
      acoustics: { durationSec: 1.9, intensity: 'high', pitch: 'falling' },
      signal: {
        es: 'Un maullido largo y fuerte suele ser una petición insistente.',
        en: 'A long, loud meow is usually an insistent request.',
      },
    },
    {
      sound: { es: 'Prrrr-iiii prrrr', en: 'Prrrr-iiii prrrr' },
      acoustics: { durationSec: 2.1, intensity: 'medium', pitch: 'flat' },
      signal: {
        es: 'Algunos gatos meten un sonido agudo, como un llanto, dentro del ronroneo para pedir comida (el "ronroneo de petición").',
        en: 'Some cats mix a high, cry-like sound into their purr to ask for food (the "solicitation purr").',
      },
    },
  ],
  attention: [
    {
      sound: { es: 'Miau. Miau. ¡MIAU!', en: 'Meow. Meow. MEOW!' },
      acoustics: { durationSec: 2.2, intensity: 'high', pitch: 'rising' },
      signal: {
        es: 'Maullidos repetidos que suben de volumen: quiere que le hagas caso ya.',
        en: 'Repeated meows getting louder: it wants your attention right now.',
      },
    },
  ],
  door: [
    {
      sound: { es: 'Miaaau... miaaau', en: 'Meeow... meeow' },
      acoustics: { durationSec: 1.6, intensity: 'medium', pitch: 'falling' },
      signal: {
        es: 'Maullidos repetidos frente a una puerta: quiere pasar al otro lado.',
        en: 'Repeated meows at a door: it wants to get to the other side.',
      },
    },
  ],
  // --- Malestar -------------------------------------------------------------
  stressed: [
    {
      sound: { es: 'Miuuu...', en: 'Mewww...' },
      acoustics: { durationSec: 1.4, intensity: 'medium', pitch: 'falling' },
      signal: {
        es: 'Los maullidos con el tono bajando aparecen más en situaciones de estrés, como el veterinario o la transportadora.',
        en: 'Meows with a falling pitch show up more in stressful situations, like the vet or the carrier.',
      },
    },
  ],
  frustrated: [
    {
      sound: { es: 'Mrrraaaow', en: 'Mrrraaaow' },
      acoustics: { durationSec: 1.2, intensity: 'medium', pitch: 'falling' },
      signal: {
        es: 'Un maullido grave y arrastrado: algo no está saliendo como quiere.',
        en: 'A low, drawn-out meow: something isn’t going the way it wants.',
      },
    },
  ],
  lonely: [
    {
      sound: { es: 'Mew... mew...', en: 'Mew... mew...' },
      acoustics: { durationSec: 1.0, intensity: 'low', pitch: 'falling' },
      signal: {
        es: 'Maullidos débiles y repetidos cuando está solo o al volver tú: puede buscar compañía.',
        en: 'Weak, repeated meows when it’s alone or when you come back: it may be seeking company.',
      },
    },
  ],
  // --- Defensivo ------------------------------------------------------------
  annoyed: [
    {
      sound: { es: 'Mrrrh!', en: 'Mrrrh!' },
      acoustics: { durationSec: 0.4, intensity: 'medium', pitch: 'flat' },
      signal: {
        es: 'Un gruñidito corto: fastidio, mejor no insistir.',
        en: 'A short little growl: irritation, better not to insist.',
      },
    },
  ],
  scared: [
    {
      sound: { es: '¡Fffff!', en: 'Hssss!' },
      acoustics: { durationSec: 0.8, intensity: 'high', pitch: 'flat' },
      signal: {
        es: 'El bufido es sobre todo defensivo: muchas veces el gato que bufa tiene miedo. Dale espacio y una salida.',
        en: 'Hissing is mostly defensive: a hissing cat is often afraid. Give it space and a way out.',
      },
    },
  ],
  threatening: [
    {
      sound: { es: 'Grrrrr... ¡MRAOOOW!', en: 'Grrrrr... MRAOOOW!' },
      acoustics: { durationSec: 1.6, intensity: 'high', pitch: 'falling' },
      signal: {
        es: 'Gruñido largo y grave: advertencia clara. No lo toques hasta que se calme.',
        en: 'A long, low growl: a clear warning. Don’t touch it until it calms down.',
      },
    },
  ],
  // --- Salud ----------------------------------------------------------------
  discomfort: [
    {
      sound: { es: 'Aoooowww...', en: 'Aoooowww...' },
      acoustics: { durationSec: 2.4, intensity: 'high', pitch: 'falling' },
      signal: {
        es: 'Aullidos largos, sonidos que no le conoces o cambios bruscos en su voz pueden tener causas físicas, sobre todo en gatos mayores y de noche.',
        en: 'Long yowls, sounds you’ve never heard from it, or sudden changes in its voice can have physical causes, especially in older cats and at night.',
      },
    },
  ],
}

type TextMood = Exclude<Mood, 'discomfort'>
type CatTexts = Record<Personality, Record<TextMood, string[]>>

/**
 * Textos cortos "escritos por el gato", según personalidad y estado.
 * Sólo aparecen en algunos mensajes y nunca en la familia de salud.
 * Cada lista tiene el mismo largo en ambos idiomas: el mensaje guarda el índice.
 */
const CAT_TEXTS_ES: CatTexts = {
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

const CAT_TEXTS_EN: CatTexts = {
  sassy: {
    greeting: ['oh, it’s you 💅', 'hello, servant 👑'],
    affectionate: ['i love you... don’t tell anyone ❤️🤫', 'ok, one cuddle. ONE. 😽'],
    relaxed: ['i accept this day 😌', 'do not disturb, i’m glowing ✨'],
    playful: ['the red dot is MINE 🔴😤', 'time to knock things off the table 😈'],
    hunter: ['that bird owes me money 👀', 'shhh. i’m hunting. 🐦'],
    curious: ['what is that? i demand to know 🔍', 'that box is mine now 📦'],
    hungry: ['the bowl is half empty. EMERGENCY 😩🚨', 'i’m calling my lawyer 🍗⚖️'],
    attention: ['hello? do i exist? 📣', 'put down that phone. look at me. 💅'],
    door: ['door. open. now. 🚪', 'i want out. no, in. no, out. 🚪'],
    stressed: ['this is a nightmare 😰', 'nobody warned me about this 🎭'],
    frustrated: ['ugh. humans. 🙄', 'you moved my box. noted 📝😤'],
    lonely: ['you left me alone. drama. 🥀', 'where were you? i demand answers 😿'],
    annoyed: ['do. not. touch. me. 😒', 'you have 3 seconds to leave 😾'],
    scared: ['WHAT WAS THAT NOISE?! 😱', 'i’m hiding. don’t look for me. 🫣'],
    threatening: ['mmmm grrr 😠', 'final warning 💢'],
  },
  needy: {
    greeting: ['hiii! i missed you! 🥺💕', 'you’re back! 😻'],
    affectionate: ['i love you ❤️😘', 'hug me and never let go 🥺❤️'],
    relaxed: ['i’m happy because you’re here 🥰', 'prrr ✨ what a lovely day'],
    playful: ['wanna play?! wanna play?! 🧶', 'i caught your foot, now we’re friends 🐾'],
    hunter: ['look at that birdie 👀🐦', 'i’m gonna bring you a present! 🐭'],
    curious: ['what’s that? is it for me? 🔍🥺', 'what’s in that bag? 👀'],
    hungry: ['i’m hungry ☹️😩', 'food? pretty please? 🥺🍗'],
    attention: ['look at me! look at me! 📣🥺', 'pay attention to me pls 🥺'],
    door: ['open up? i wanna be with you 🚪🥺', 'don’t close the door 😿'],
    stressed: ['i’m a little scared 😰', 'i don’t like this place 🥺'],
    frustrated: ['you didn’t let me in the bathroom 😣', 'i wanna be with you and you won’t let me 😤'],
    lonely: ['don’t go 😿', 'i felt so lonely 🥺'],
    annoyed: ['not now, please 😒', 'i need my space (just a bit) 😾'],
    scared: ['hold me! so scary! 😱', 'i’m hiding behind you 🫣'],
    threatening: ['grrr (but just a little) 😾', 'i’m a bit mad... leave me be 😠'],
  },
  normal: {
    greeting: ['hi 👋', 'good to see you 😺'],
    affectionate: ['i love you ❤️', 'i’ll stay with you for a while 😽'],
    relaxed: ['all good here 😌', 'i’m comfy ☀️'],
    playful: ['wanna play? 🧶', 'catch me! 🐾'],
    hunter: ['there’s a bird 👀', 'that thing moved 🐦'],
    curious: ['what’s that? 🔍', 'i’m gonna investigate 👀'],
    hungry: ['i’m hungry ☹️😩', 'the bowl is empty 🍽️'],
    attention: ['pay attention to me 📣', 'i’m right here 👋'],
    door: ['open the door for me 🚪', 'i want to go out 🚪'],
    stressed: ['i don’t like this 😰', 'i’m nervous 😿'],
    frustrated: ['i didn’t like that 😒', 'i need a moment 😤'],
    lonely: ['i felt lonely 😿', 'stay with me 🥺'],
    annoyed: ['leave me alone 😒', 'not now 😾'],
    scared: ['what a fright! 😱', 'i’m going to hide 🫣'],
    threatening: ['mmmm grrr 😠', 'back off 💢'],
  },
}

const CAT_TEXTS: Record<Lang, CatTexts> = { es: CAT_TEXTS_ES, en: CAT_TEXTS_EN }

const randomIndex = (length: number) => Math.floor(Math.random() * length)

/** Índice de un sonido al azar para ese estado de ánimo. */
export const pickSoundIndex = (mood: Mood): number => randomIndex(CAT_SOUNDS[mood].length)

/** Sonido guardado en un mensaje (con respaldo si el índice ya no existe). */
export const catSound = (mood: Mood, index: number): CatSound =>
  CAT_SOUNDS[mood][index] ?? CAT_SOUNDS[mood][0]!

/**
 * Elige un texto del gato distinto del actual cuando es posible.
 * Devuelve null para la familia de salud: ahí no hacemos bromas.
 */
export function pickCatText(personality: Personality, mood: Mood, exclude?: CatTextRef | null): CatTextRef | null {
  if (isHealthMood(mood)) return null
  const length = CAT_TEXTS.es[personality][mood as TextMood].length
  const indexes = Array.from({ length }, (_, i) => i).filter(
    (i) => !(exclude && exclude.personality === personality && exclude.index === i),
  )
  const pool = indexes.length > 0 ? indexes : [0]
  return { personality, index: pool[randomIndex(pool.length)]! }
}

/** Texto del gato en el idioma pedido. */
export function catText(ref: CatTextRef, mood: Mood, lang: Lang): string | null {
  if (isHealthMood(mood)) return null
  const pool = CAT_TEXTS[lang][ref.personality][mood as TextMood]
  return pool[ref.index] ?? pool[0] ?? null
}
