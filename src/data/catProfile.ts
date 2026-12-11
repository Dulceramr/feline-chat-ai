import type { CatProfile, Personality, Sender } from '../types'

export interface PersonalityInfo {
  label: string
  emoji: string
  description: string
}

export const PERSONALITIES: Record<Personality, PersonalityInfo> = {
  sassy: { label: 'Sassy / Dramático', emoji: '💅', description: 'Todo es una tragedia griega.' },
  needy: { label: 'Needy / Tierno', emoji: '🥺', description: 'Te ama. Demasiado. Siempre.' },
  normal: { label: 'Normal', emoji: '🐱', description: 'Un gato razonable (dentro de lo posible).' },
}

export const isPersonality = (value: unknown): value is Personality =>
  typeof value === 'string' && value in PERSONALITIES

export const DEFAULT_PROFILE: CatProfile = { name: 'Michi', personality: 'sassy' }

const DICEBEAR = 'https://api.dicebear.com/9.x'

export const AVATARS: Record<Sender, string> = {
  human: `${DICEBEAR}/adventurer/svg?seed=Dulce&backgroundColor=ffd5dc`,
  cat: `${DICEBEAR}/fun-emoji/svg?seed=Michi&backgroundColor=fed7aa`,
}
