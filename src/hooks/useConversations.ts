import { useCallback, useEffect, useRef, useState } from 'react'
import type { Conversation, Message } from '../types'

// v2: los mensajes guardan referencias (índices) en vez de textos, para poder
// mostrarse en cualquier idioma. El historial v1 se descarta.
const STORAGE_KEY = 'feline-chat:conversations:v2'
const LEGACY_KEY = 'feline-chat:conversations:v1'
/** Límite para no llenar el almacenamiento del navegador (sólo guardamos texto, no audio). */
const MAX_CONVERSATIONS = 50

const newId = () => `conv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const isConversation = (value: unknown): value is Conversation => {
  if (!value || typeof value !== 'object') return false
  const c = value as Record<string, unknown>
  return typeof c.id === 'string' && typeof c.createdAt === 'number' && typeof c.updatedAt === 'number' && Array.isArray(c.messages)
}

/** `fallbackCatId`: conversaciones de antes de tener varios gatos, que pasan al primer gato. */
function loadConversations(fallbackCatId: string): Conversation[] {
  try {
    localStorage.removeItem(LEGACY_KEY)
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(saved)) return []
    return saved
      .filter(isConversation)
      .map((c) => (typeof c.catId === 'string' && c.catId ? c : { ...c, catId: fallbackCatId }))
  } catch {
    return []
  }
}

export interface ConversationStore {
  /** Historial del gato activo, de la más reciente a la más antigua. */
  conversations: Conversation[]
  activeId: string
  /** Mensajes de la conversación activa (vacío si es nueva). */
  messages: Message[]
  /**
   * Actualiza los mensajes de una conversación concreta. Se pasa el id para que
   * la reproducción de mensajes caiga siempre en la conversación correcta.
   * Las conversaciones vacías no se guardan en el historial.
   */
  updateMessages: (id: string, updater: (prev: Message[]) => Message[]) => void
  startNew: () => void
  open: (id: string) => void
  remove: (id: string) => void
  /** Borra todas las conversaciones de un gato (al borrar ese gato). */
  removeForCat: (catId: string) => void
}

export function useConversations(activeCatId: string): ConversationStore {
  const [all, setAll] = useState<Conversation[]>(() => loadConversations(activeCatId))
  const [activeId, setActiveId] = useState<string>(newId)
  // Una conversación nueva se asigna al gato activo cuando recibe su primer mensaje.
  const catIdRef = useRef(activeCatId)
  useEffect(() => {
    catIdRef.current = activeCatId
  }, [activeCatId])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
    } catch (err) {
      // Almacenamiento lleno o bloqueado (p. ej. modo privado): la app sigue funcionando sin historial.
      console.warn('No se pudo guardar el historial', err)
    }
  }, [all])

  const updateMessages = useCallback((id: string, updater: (prev: Message[]) => Message[]) => {
    setAll((prev) => {
      const existing = prev.find((c) => c.id === id)
      const messages = updater(existing?.messages ?? [])
      const others = prev.filter((c) => c.id !== id)
      if (messages.length === 0) return others
      const now = Date.now()
      const updated: Conversation = {
        id,
        catId: existing?.catId ?? catIdRef.current,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        messages,
      }
      return [updated, ...others].slice(0, MAX_CONVERSATIONS)
    })
  }, [])

  const startNew = useCallback(() => setActiveId(newId()), [])
  const open = useCallback((id: string) => setActiveId(id), [])

  const remove = useCallback(
    (id: string) => {
      setAll((prev) => prev.filter((c) => c.id !== id))
      if (id === activeId) setActiveId(newId())
    },
    [activeId],
  )

  const removeForCat = useCallback((catId: string) => setAll((prev) => prev.filter((c) => c.catId !== catId)), [])

  const conversations = all.filter((c) => c.catId === activeCatId)
  const messages = all.find((c) => c.id === activeId)?.messages ?? []

  return { conversations, activeId, messages, updateMessages, startNew, open, remove, removeForCat }
}

/** Título de la conversación: lo primero que dijo el humano (o `fallback`). */
export function conversationTitle(conversation: Conversation, fallback: string): string {
  const firstHuman = conversation.messages.find((m) => m.sender === 'human')
  if (!firstHuman) return fallback
  return firstHuman.text.length > 42 ? `${firstHuman.text.slice(0, 40)}…` : firstHuman.text
}
