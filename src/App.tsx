import { useCallback, useEffect, useRef, useState } from 'react'
import Avatar from './components/Avatar'
import CatFace from './components/CatFace'
import ChatMessage from './components/ChatMessage'
import ConversationList from './components/ConversationList'
import Drawer from './components/Drawer'
import RecorderBar from './components/RecorderBar'
import BodyDictionarySheet from './components/BodyDictionarySheet'
import BodySignalsSheet from './components/BodySignalsSheet'
import MoodInfoSheet from './components/MoodInfoSheet'
import SettingsModal from './components/SettingsModal'
import TypingIndicator from './components/TypingIndicator'
import { MenuIcon, SettingsIcon } from './components/Icons'
import { useAudioRecorder } from './hooks/useAudioRecorder'
import { useConversations } from './hooks/useConversations'
import { translateConversation } from './services/translator'
import { pickCatText } from './data/catVoice'
import { allowedCorrections } from './data/moods'
import { DEFAULT_PROFILE, PERSONALITIES, isPersonality } from './data/catProfile'
import type { BodySignal, CatMessage, CatProfile, Message, Mood, Phase, ScriptMessage, Sender } from './types'

const PROFILE_KEY = 'feline-chat:profile'

/** Lee el perfil guardado, validando lo que venga de localStorage. */
function loadProfile(): CatProfile {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? 'null')
    if (saved && typeof saved === 'object') {
      const { name, personality } = saved as Record<string, unknown>
      return {
        name: typeof name === 'string' && name.trim() ? name : DEFAULT_PROFILE.name,
        personality: isPersonality(personality) ? personality : DEFAULT_PROFILE.personality,
      }
    }
  } catch {
    // JSON inválido: usamos el perfil por defecto.
  }
  return DEFAULT_PROFILE
}

const formatTime = (date: Date) => date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })

const visibleLength = (message: ScriptMessage) =>
  message.sender === 'human' ? message.text.length : message.sound.length + (message.catText?.length ?? 0)

// Tiempo de "Escribiendo..." proporcional al largo del mensaje (entre 0.9s y 2.4s).
const typingDuration = (message: ScriptMessage) => Math.min(2400, 900 + visibleLength(message) * 22)
const PAUSE_BETWEEN_MESSAGES_MS = 400

export default function App() {
  // --- Perfil del gato ---------------------------------------------------
  const [profile, setProfile] = useState<CatProfile>(loadProfile)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  // --- Chat --------------------------------------------------------------
  const { conversations, activeId, messages, updateMessages, startNew, open, remove } = useConversations()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isDictionaryOpen, setIsDictionaryOpen] = useState(false)
  const [typing, setTyping] = useState<Sender | null>(null)
  const [infoMessageId, setInfoMessageId] = useState<string | null>(null)
  const [signalsMessageId, setSignalsMessageId] = useState<string | null>(null)

  // --- Grabación / flujo principal ----------------------------------------
  // 'idle' → 'recording' → 'analyzing' → 'playing' → 'idle'
  const [phase, setPhase] = useState<Phase>('idle')
  const [translationError, setTranslationError] = useState(false)
  const recorder = useAudioRecorder()

  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  }, [profile])

  // Auto-scroll al último mensaje o al indicador de "Escribiendo...".
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, typing])

  // Limpia los timers pendientes al desmontar.
  useEffect(() => () => timeoutsRef.current.forEach(clearTimeout), [])

  const schedule = (fn: () => void, ms: number) => {
    timeoutsRef.current.push(setTimeout(fn, ms))
  }

  /** Muestra los mensajes uno por uno, con "Escribiendo..." antes de cada uno. */
  const playMessages = (conversationId: string, queue: ScriptMessage[]) => {
    const [next, ...rest] = queue
    if (!next) {
      setTyping(null)
      setPhase('idle')
      return
    }
    setTyping(next.sender)
    schedule(() => {
      setTyping(null)
      updateMessages(conversationId, (prev) => [...prev, { ...next, time: formatTime(new Date()) }])
      schedule(() => playMessages(conversationId, rest), PAUSE_BETWEEN_MESSAGES_MS)
    }, typingDuration(next))
  }

  const runTranslation = async (audioBlob: Blob | null, durationSec: number | null) => {
    // La conversación de destino se fija al empezar: la reproducción siempre cae en ella.
    const conversationId = activeId
    setPhase('analyzing')
    setTranslationError(false)
    try {
      const script = await translateConversation(audioBlob, profile)
      const now = new Date()
      const label =
        durationSec !== null
          ? `🎙️ Grabación de ${durationSec}s · ${formatTime(now)}`
          : `🧪 Audio simulado · ${formatTime(now)}`
      const divider: Message = { id: `divider-${now.getTime()}`, sender: 'system', text: label }
      updateMessages(conversationId, (prev) => [...prev, divider])
      setPhase('playing')
      playMessages(conversationId, script)
    } catch (err) {
      console.error(err)
      setTranslationError(true)
      setPhase('idle')
    }
  }

  // --- Handlers ------------------------------------------------------------
  const handleStart = async () => {
    setTranslationError(false)
    const started = await recorder.start()
    if (started) setPhase('recording')
  }

  const handleStop = async () => {
    const duration = recorder.elapsed
    const blob = await recorder.stop()
    void runTranslation(blob, duration)
  }

  // Sin micrófono (permiso denegado, escritorio sin mic, etc.).
  const handleDemo = () => {
    recorder.clearError()
    void runTranslation(null, null)
  }

  /**
   * Human-in-the-loop: el humano ajusta la emoción, pero sólo dentro de la
   * familia que detectó la IA. El sonido no cambia (es lo que el gato dijo);
   * cambia la interpretación y, si había, el texto del gato.
   */
  const handleMoodChange = (id: string, mood: Mood) => {
    updateMessages(activeId, (prev) =>
      prev.map((msg) => {
        if (msg.sender !== 'cat' || msg.id !== id || msg.mood === mood) return msg
        if (!allowedCorrections(msg.aiMood).includes(mood)) return msg
        return {
          ...msg,
          mood,
          corrected: mood !== msg.aiMood,
          // Si ya tenía texto, lo cambiamos al de la nueva emoción (null para salud).
          catText: msg.catText === null ? null : pickCatText(profile.personality, mood, msg.catText),
        }
      }),
    )
  }

  const handleSaveProfile = (next: CatProfile) => {
    setProfile(next)
    setIsSettingsOpen(false)
  }

  const closeSettings = useCallback(() => setIsSettingsOpen(false), [])
  const closeInfo = useCallback(() => setInfoMessageId(null), [])
  const closeSignals = useCallback(() => setSignalsMessageId(null), [])

  const findCatMessage = (id: string | null) =>
    messages.find((msg): msg is CatMessage => msg.sender === 'cat' && msg.id === id)
  const infoMessage = findCatMessage(infoMessageId)
  const signalsMessage = findCatMessage(signalsMessageId)

  /** Botón +: marca o desmarca una señal del cuerpo que el humano observó. */
  const handleToggleSignal = (id: string, signal: BodySignal) => {
    updateMessages(activeId, (prev) =>
      prev.map((msg) => {
        if (msg.sender !== 'cat' || msg.id !== id) return msg
        const bodySignals = msg.bodySignals.includes(signal)
          ? msg.bodySignals.filter((s) => s !== signal)
          : [...msg.bodySignals, signal]
        return { ...msg, bodySignals }
      }),
    )
  }

  // --- Historial -------------------------------------------------------------
  const closeMenu = useCallback(() => setIsMenuOpen(false), [])
  const closeDictionary = useCallback(() => setIsDictionaryOpen(false), [])

  /** El diccionario se abre desde el menú o desde la hoja del botón +. */
  const openDictionary = () => {
    setIsMenuOpen(false)
    setSignalsMessageId(null)
    setIsDictionaryOpen(true)
  }

  const resetOverlays = () => {
    setInfoMessageId(null)
    setSignalsMessageId(null)
    setIsMenuOpen(false)
  }

  const handleNewConversation = () => {
    startNew()
    resetOverlays()
  }

  const handleOpenConversation = (id: string) => {
    open(id)
    resetOverlays()
  }

  const handleDeleteConversation = (id: string) => {
    if (window.confirm('¿Borrar esta conversación del historial?')) remove(id)
  }

  const isBusy = phase !== 'idle'
  const personality = PERSONALITIES[profile.personality]
  const statusText =
    phase === 'recording'
      ? 'escuchando...'
      : phase === 'analyzing'
        ? 'analizando maullidos...'
        : typing === 'cat'
          ? 'maullando...'
          : `${personality.emoji} ${personality.label}`

  const historyList = (
    <ConversationList
      conversations={conversations}
      activeId={activeId}
      catName={profile.name}
      disabled={isBusy}
      onNew={handleNewConversation}
      onOpen={handleOpenConversation}
      onDelete={handleDeleteConversation}
      onOpenDictionary={openDictionary}
    />
  )

  return (
    <div className="flex h-dvh bg-white">
      {/* iPad horizontal / escritorio: historial fijo a la izquierda */}
      <aside className="hidden w-80 shrink-0 border-r border-stone-200 bg-stone-50 lg:block">{historyList}</aside>

      <div className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="z-10 bg-orange-500 pt-[env(safe-area-inset-top)] text-white shadow-md">
          <div className="flex items-center gap-3 px-4 py-3">
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Abrir menú"
              className="-ml-1 rounded-full p-2 transition active:bg-white/20 lg:hidden"
            >
              <MenuIcon className="size-6" />
            </button>
            <Avatar sender="cat" className="size-10 text-xl" />
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base leading-tight font-bold">{profile.name}</h1>
              <p className="truncate text-xs text-orange-100">{statusText}</p>
            </div>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Perfil del gato"
              className="rounded-full p-2 transition active:bg-white/20"
            >
              <SettingsIcon className="size-5" />
            </button>
          </div>
        </header>

        {/* Chat */}
        <main className="chat-wallpaper flex-1 overflow-y-auto overscroll-contain px-3 py-4">
          {messages.length === 0 && !typing ? (
            <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center px-6 text-center">
              <div className="mb-3 flex items-end justify-center gap-1">
                <CatFace mood="greeting" className="size-24" />
                <span className="text-4xl">💬</span>
              </div>
              <h2 className="text-lg font-bold text-stone-800">Conversa con {profile.name}</h2>
              <p className="mt-1 text-sm text-stone-500">
                Pulsa <b>Start Recording</b>, dile algo a tu gato y deja que maúlle. Al terminar,
                pulsa <b>Stop &amp; Translate</b>: la IA analiza duración, intensidad y tono de cada
                maullido.
              </p>
              <p className="mt-4 text-xs text-stone-400">
                Es una interpretación lúdica basada en señales reales, no una traducción literal.
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-4">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  catName={profile.name}
                  onMoodChange={handleMoodChange}
                  onShowInfo={setInfoMessageId}
                  onAddSignals={setSignalsMessageId}
                />
              ))}
              {typing && <TypingIndicator sender={typing} />}
              <div ref={chatEndRef} />
            </div>
          )}
        </main>

        <RecorderBar
          phase={phase}
          elapsed={recorder.elapsed}
          analyser={recorder.analyser}
          error={recorder.error ?? (translationError ? 'translation' : null)}
          onStart={() => void handleStart()}
          onStop={() => void handleStop()}
          onDemo={handleDemo}
        />

        {infoMessage && <MoodInfoSheet message={infoMessage} onClose={closeInfo} />}

        {signalsMessage && (
          <BodySignalsSheet
            message={signalsMessage}
            catName={profile.name}
            onToggleSignal={handleToggleSignal}
            onMoodChange={handleMoodChange}
            onOpenDictionary={openDictionary}
            onClose={closeSignals}
          />
        )}

        {isDictionaryOpen && <BodyDictionarySheet onClose={closeDictionary} />}

        {isSettingsOpen && (
          <SettingsModal profile={profile} onSave={handleSaveProfile} onClose={closeSettings} />
        )}
      </div>

      {isMenuOpen && <Drawer onClose={closeMenu}>{historyList}</Drawer>}
    </div>
  )
}
