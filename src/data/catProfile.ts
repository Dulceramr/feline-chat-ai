import type { CatProfile, L10n, Personality, Sender } from '../types'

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

export const DEFAULT_PROFILE: CatProfile = { name: 'Michi', personality: 'sassy' }

const DICEBEAR = 'https://api.dicebear.com/9.x'

export const AVATARS: Record<Sender, string> = {
  human: `${DICEBEAR}/adventurer/svg?seed=Dulce&backgroundColor=ffd5dc`,
  cat: `${DICEBEAR}/fun-emoji/svg?seed=Michi&backgroundColor=fed7aa`,
}
