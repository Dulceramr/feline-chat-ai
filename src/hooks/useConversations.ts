import { useCallback, useEffect, useState } from 'react'
import type { Conversation, Message } from '../types'

const STORAGE_KEY = 'feline-chat:conversations:v1'
/** Límite para no llenar el almacenamiento del navegador (sólo guardamos texto, no audio). */
const MAX_CONVERSATIONS = 50

const newId = () => `conv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const isConversation = (value: unknown): value is Conversation => {
  if (!value || typeof value !== 'object') return false
  const c = value as Record<string, unknown>
  return typeof c.id === 'string' && typeof c.createdAt === 'number' && typeof c.updatedAt === 'number' && Array.isArray(c.messages)
}

function loadConversations(): Conversation[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter(isConversation) : []
  } catch {
    return []
  }
}

export interface ConversationStore {
  /** Historial, de la más reciente a la más antigua. */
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
}

export function useConversations(): ConversationStore {
  const [conversations, setConversations] = useState<Conversation[]>(loadConversations)
  const [activeId, setActiveId] = useState<string>(newId)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
    } catch (err) {
      // Almacenamiento lleno o bloqueado (p. ej. modo privado): la app sigue funcionando sin historial.
      console.warn('No se pudo guardar el historial', err)
    }
  }, [conversations])

  const updateMessages = useCallback((id: string, updater: (prev: Message[]) => Message[]) => {
    setConversations((prev) => {
      const existing = prev.find((c) => c.id === id)
      const messages = updater(existing?.messages ?? [])
      const others = prev.filter((c) => c.id !== id)
      if (messages.length === 0) return others
      const now = Date.now()
      const updated: Conversation = { id, createdAt: existing?.createdAt ?? now, updatedAt: now, messages }
      return [updated, ...others].slice(0, MAX_CONVERSATIONS)
    })
  }, [])

  const startNew = useCallback(() => setActiveId(newId()), [])
  const open = useCallback((id: string) => setActiveId(id), [])

  const remove = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id))
      if (id === activeId) setActiveId(newId())
    },
    [activeId],
  )

  const messages = conversations.find((c) => c.id === activeId)?.messages ?? []

  return { conversations, activeId, messages, updateMessages, startNew, open, remove }
}

/** Título de la conversación: lo primero que dijo el humano. */
export function conversationTitle(conversation: Conversation): string {
  const firstHuman = conversation.messages.find((m) => m.sender === 'human')
  if (!firstHuman) return 'Conversación'
  return firstHuman.text.length > 42 ? `${firstHuman.text.slice(0, 40)}…` : firstHuman.text
}

/** "Hoy 19:17", "Ayer 08:02" o "12 dic". */
export function formatConversationDate(timestamp: number): string {
  const date = new Date(timestamp)
  const time = date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return `Hoy ${time}`
  if (date.toDateString() === yesterday.toDateString()) return `Ayer ${time}`
  return date.toLocaleDateString('es', { day: 'numeric', month: 'short' })
}
