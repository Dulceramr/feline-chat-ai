import type { CatProfile, Coat, L10n, Personality } from '../types'

export interface PersonalityInfo {
  label: L10n
  emoji: string
  description: L10n
}

export const PERSONALITIES: Record<Personality, PersonalityInfo> = {
  sassy: { label: { es: 'Sassy / Dramático', en: 'Sassy / Dramatic' }, emoji: '💅', description: { es: 'Todo es una tragedia griega.', en: 'Everything is a Greek tragedy.' } },
  needy: { label: { es: 'Needy / Tierno', en: 'Needy / Sweet' }, emoji: '🥺', description: { es: 'Te ama. Demasiado. Siempre.', en: 'Loves you. Too much. Always.' } },
  normal: { label: { es: 'Normal', en: 'Normal' }, emoji: '🐱', description: { es: 'Un gato razonable (dentro de lo posible).', en: 'A reasonable cat (as far as possible).' } },
}

export const isPersonality = (value: unknown): value is Personality =>
  typeof value === 'string' && value in PERSONALITIES

/** Colores para dibujar la carita de cada gato. */
export interface CoatPalette {
  label: L10n
  fur: string
  /** Contorno y rayas. */
  dark: string
  /** Hocico. */
  light: string
  /** Bigotes, boca y contorno de ojos (claro en gatos negros). */
  line: string
  iris: string
  /** Manchas de otro color en la frente (tricolor), lejos de los ojos. */
  patches?: { color: string; d: string }[]
  /** Color de cada oreja [izquierda, derecha], si no es el del pelo. */
  ears?: [string, string]
  /** Rayas extra en las mejillas (atigrado). */
  stripes?: boolean
}

export const COATS: Record<Coat, CoatPalette> = {
  orange: { label: { es: 'Naranja', en: 'Orange' }, fur: '#f5a54a', dark: '#d9822b', light: '#fde3bd', line: '#5b3412', iris: '#c4d94e' },
  gray: { label: { es: 'Gris', en: 'Gray' }, fur: '#a8adb5', dark: '#71767f', light: '#e7e9ec', line: '#33373d', iris: '#8fd18a' },
  black: { label: { es: 'Negro', en: 'Black' }, fur: '#35302c', dark: '#171412', light: '#5c544d', line: '#e7e2dc', iris: '#f2c94c' },
  white: { label: { es: 'Blanco', en: 'White' }, fur: '#faf7f2', dark: '#cfc7ba', light: '#ffffff', line: '#5c5650', iris: '#86c3ec' },
  cream: { label: { es: 'Crema', en: 'Cream' }, fur: '#f0d6ac', dark: '#c8a574', light: '#fbf0dd', line: '#5e4426', iris: '#d9a441' },
  tabby: { label: { es: 'Atigrado', en: 'Tabby' }, fur: '#b8895a', dark: '#6b4423', light: '#ecd9bd', line: '#3a2312', iris: '#9bc24a', stripes: true },
  calico: {
    label: { es: 'Tricolor', en: 'Calico' },
    fur: '#faf7f2',
    dark: '#b9ad9c',
    light: '#ffffff',
    line: '#4a3b2e',
    iris: '#d9a441',
    patches: [
      { color: '#f0a04b', d: 'M10 46 Q14 24 42 22 L46 34 Q28 36 10 46 Z' },
      { color: '#3b322c', d: 'M56 22 Q86 24 90 46 Q74 38 55 35 Z' },
    ],
    ears: ['#f0a04b', '#3b322c'],
  },
}

export const ALL_COATS = Object.keys(COATS) as Coat[]

export const isCoat = (value: unknown): value is Coat => typeof value === 'string' && value in COATS

export const newCatId = () => `cat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

export const DEFAULT_CAT: Omit<CatProfile, 'id'> = { name: 'Michi', personality: 'sassy', coat: 'orange' }

/** Avatar del humano (el del gato es su carita con su color de pelo). */
export const HUMAN_AVATAR = 'https://api.dicebear.com/9.x/adventurer/svg?seed=Dulce&backgroundColor=ffd5dc'
