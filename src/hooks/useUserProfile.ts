import { useEffect, useState } from 'react'
import { toUserProfile } from '../data/userProfile'
import type { UserProfile } from '../types'

const USER_KEY = 'feline-chat:user'

function loadUser(): UserProfile {
  try {
    return toUserProfile(JSON.parse(localStorage.getItem(USER_KEY) ?? 'null'))
  } catch {
    return toUserProfile(null)
  }
}

/** Perfil de la persona que usa la app (nombre y avatar). El idioma vive en I18nProvider. */
export function useUserProfile() {
  const [user, setUser] = useState<UserProfile>(loadUser)

  useEffect(() => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    } catch {
      // Sin almacenamiento: el perfil vale sólo para esta sesión.
    }
  }, [user])

  return [user, setUser] as const
}
