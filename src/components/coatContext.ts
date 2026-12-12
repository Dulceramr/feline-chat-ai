import { createContext } from 'react'
import { DEFAULT_AVATAR } from '../data/userProfile'
import type { Coat, HumanAvatar } from '../types'

/** Color de pelo del gato activo: las caritas lo usan si no se les pasa otro. */
export const CoatContext = createContext<Coat>('orange')

/** Avatar de la persona: lo usan las burbujas del chat. */
export const HumanAvatarContext = createContext<HumanAvatar>(DEFAULT_AVATAR)
