// Configuración base: estados de ánimo, personalidades y avatares.

export const MOODS = {
  hungry: { label: 'Hambriento', emoji: '🍗', badge: 'bg-amber-100 text-amber-800 ring-amber-200' },
  angry: { label: 'Enojado', emoji: '😾', badge: 'bg-rose-100 text-rose-800 ring-rose-200' },
  playful: { label: 'Juguetón', emoji: '🧶', badge: 'bg-sky-100 text-sky-800 ring-sky-200' },
  affectionate: { label: 'Cariñoso', emoji: '😻', badge: 'bg-pink-100 text-pink-800 ring-pink-200' },
}

export const PERSONALITIES = {
  sassy: { label: 'Sassy / Dramático', emoji: '💅', description: 'Todo es una tragedia griega.' },
  needy: { label: 'Needy / Tierno', emoji: '🥺', description: 'Te ama. Demasiado. Siempre.' },
  normal: { label: 'Normal', emoji: '🐱', description: 'Un gato razonable (dentro de lo posible).' },
}

export const DEFAULT_PROFILE = { name: 'Michi', personality: 'sassy' }

const DICEBEAR = 'https://api.dicebear.com/9.x'

export const AVATARS = {
  human: `${DICEBEAR}/adventurer/svg?seed=Dulce&backgroundColor=ffd5dc`,
  cat: `${DICEBEAR}/fun-emoji/svg?seed=Michi&backgroundColor=fed7aa`,
}
