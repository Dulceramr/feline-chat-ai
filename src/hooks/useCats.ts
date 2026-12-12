import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_CAT, isCoat, isPersonality, newCatId } from '../data/catProfile'
import type { CatProfile } from '../types'

const CATS_KEY = 'feline-chat:cats:v1'
/** Perfil único de versiones anteriores: se convierte en el primer gato. */
const LEGACY_PROFILE_KEY = 'feline-chat:profile'

interface CatsState {
  cats: CatProfile[]
  activeId: string
}

const toCat = (value: unknown): CatProfile | null => {
  if (!value || typeof value !== 'object') return null
  const { id, name, personality, coat } = value as Record<string, unknown>
  return {
    id: typeof id === 'string' && id ? id : newCatId(),
    name: typeof name === 'string' && name.trim() ? name : DEFAULT_CAT.name,
    personality: isPersonality(personality) ? personality : DEFAULT_CAT.personality,
    coat: isCoat(coat) ? coat : DEFAULT_CAT.coat,
  }
}

function loadCats(): CatsState {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CATS_KEY) ?? 'null')
    if (saved && typeof saved === 'object') {
      const { cats, activeId } = saved as Record<string, unknown>
      const valid = Array.isArray(cats) ? cats.map(toCat).filter((c): c is CatProfile => c !== null) : []
      if (valid.length > 0) {
        const active = valid.find((c) => c.id === activeId) ?? valid[0]!
        return { cats: valid, activeId: active.id }
      }
    }
    const legacy = toCat(JSON.parse(localStorage.getItem(LEGACY_PROFILE_KEY) ?? 'null'))
    if (legacy) return { cats: [legacy], activeId: legacy.id }
  } catch {
    // JSON inválido: empezamos con el gato por defecto.
  }
  const first = { ...DEFAULT_CAT, id: newCatId() }
  return { cats: [first], activeId: first.id }
}

export interface CatsStore {
  cats: CatProfile[]
  activeCat: CatProfile
  select: (id: string) => void
  /** Agrega un gato y lo deja seleccionado. */
  add: (cat: Omit<CatProfile, 'id'>) => CatProfile
  update: (cat: CatProfile) => void
  /** Borra un gato (nunca el último). */
  remove: (id: string) => void
}

export function useCats(): CatsStore {
  const [state, setState] = useState<CatsState>(loadCats)

  useEffect(() => {
    try {
      localStorage.setItem(CATS_KEY, JSON.stringify(state))
      localStorage.removeItem(LEGACY_PROFILE_KEY)
    } catch {
      // Sin almacenamiento: los gatos valen sólo para esta sesión.
    }
  }, [state])

  const select = useCallback((id: string) => setState((s) => (s.cats.some((c) => c.id === id) ? { ...s, activeId: id } : s)), [])

  const add = useCallback((cat: Omit<CatProfile, 'id'>) => {
    const created = { ...cat, id: newCatId() }
    setState((s) => ({ cats: [...s.cats, created], activeId: created.id }))
    return created
  }, [])

  const update = useCallback(
    (cat: CatProfile) => setState((s) => ({ ...s, cats: s.cats.map((c) => (c.id === cat.id ? cat : c)) })),
    [],
  )

  const remove = useCallback(
    (id: string) =>
      setState((s) => {
        if (s.cats.length <= 1) return s
        const cats = s.cats.filter((c) => c.id !== id)
        return { cats, activeId: s.activeId === id ? cats[0]!.id : s.activeId }
      }),
    [],
  )

  const activeCat = state.cats.find((c) => c.id === state.activeId) ?? state.cats[0]!

  return { cats: state.cats, activeCat, select, add, update, remove }
}
