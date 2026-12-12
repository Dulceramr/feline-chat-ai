import type { AvatarBg, HairColor, HairStyle, HumanAvatar, L10n, SkinTone, UserProfile } from '../types'

export const SKIN_TONES: Record<SkinTone, string> = {
  light: '#fbe0cc',
  fair: '#f0c3a0',
  medium: '#d49a6a',
  tan: '#a8714a',
  deep: '#6e4a33',
}

export const HAIR_COLORS: Record<HairColor, { label: L10n; color: string }> = {
  black: { label: { es: 'Negro', en: 'Black' }, color: '#231d1a' },
  brown: { label: { es: 'Castaño', en: 'Brown' }, color: '#5a3825' },
  auburn: { label: { es: 'Castaño claro', en: 'Light brown' }, color: '#94612f' },
  blonde: { label: { es: 'Rubio', en: 'Blonde' }, color: '#e3b65e' },
  red: { label: { es: 'Pelirrojo', en: 'Red' }, color: '#b8522a' },
  gray: { label: { es: 'Canoso', en: 'Gray' }, color: '#bdbab5' },
  pink: { label: { es: 'Rosa', en: 'Pink' }, color: '#ec6fa8' },
  blue: { label: { es: 'Azul', en: 'Blue' }, color: '#4f7fd9' },
}

export const HAIR_STYLES: Record<HairStyle, L10n> = {
  short: { es: 'Corto', en: 'Short' },
  long: { es: 'Largo', en: 'Long' },
  curly: { es: 'Rizado', en: 'Curly' },
  bun: { es: 'Chongo', en: 'Bun' },
  ponytail: { es: 'Coleta', en: 'Ponytail' },
  bald: { es: 'Sin pelo', en: 'Bald' },
}

/** Fondo del círculo y color de la playera. */
export const AVATAR_BGS: Record<AvatarBg, { bg: string; shirt: string }> = {
  peach: { bg: '#ffd5dc', shirt: '#f27a96' },
  orange: { bg: '#fed7aa', shirt: '#f97316' },
  mint: { bg: '#c9f2dc', shirt: '#2fa36b' },
  sky: { bg: '#cfe6fb', shirt: '#3b82c4' },
  lavender: { bg: '#e3d9fb', shirt: '#7c5cc9' },
}

const keys = <T extends string>(record: Record<T, unknown>) => Object.keys(record) as T[]
export const ALL_SKIN_TONES = keys(SKIN_TONES)
export const ALL_HAIR_STYLES = keys(HAIR_STYLES)
export const ALL_HAIR_COLORS = keys(HAIR_COLORS)
export const ALL_AVATAR_BGS = keys(AVATAR_BGS)

export const DEFAULT_AVATAR: HumanAvatar = { skin: 'fair', hair: 'long', hairColor: 'brown', glasses: false, bg: 'peach' }
export const DEFAULT_USER: UserProfile = { name: '', avatar: DEFAULT_AVATAR }

const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]!

export const randomAvatar = (): HumanAvatar => ({
  skin: pick(ALL_SKIN_TONES),
  hair: pick(ALL_HAIR_STYLES),
  // Más probabilidad de colores naturales que de rosa o azul.
  hairColor: pick([...ALL_HAIR_COLORS, 'black', 'brown', 'auburn', 'blonde'] as HairColor[]),
  glasses: Math.random() < 0.3,
  bg: pick(ALL_AVATAR_BGS),
})

const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback

/** Valida lo que venga de localStorage. */
export function toUserProfile(value: unknown): UserProfile {
  if (!value || typeof value !== 'object') return DEFAULT_USER
  const { name, avatar } = value as Record<string, unknown>
  const a = (avatar && typeof avatar === 'object' ? avatar : {}) as Record<string, unknown>
  return {
    name: typeof name === 'string' ? name.slice(0, 20) : '',
    avatar: {
      skin: oneOf(a.skin, ALL_SKIN_TONES, DEFAULT_AVATAR.skin),
      hair: oneOf(a.hair, ALL_HAIR_STYLES, DEFAULT_AVATAR.hair),
      hairColor: oneOf(a.hairColor, ALL_HAIR_COLORS, DEFAULT_AVATAR.hairColor),
      glasses: a.glasses === true,
      bg: oneOf(a.bg, ALL_AVATAR_BGS, DEFAULT_AVATAR.bg),
    },
  }
}
