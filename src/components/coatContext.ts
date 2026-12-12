import { createContext } from 'react'
import type { Coat } from '../types'

/** Color de pelo del gato activo: las caritas lo usan si no se les pasa otro. */
export const CoatContext = createContext<Coat>('orange')
