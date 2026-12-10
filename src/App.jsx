import { useCallback, useEffect, useRef, useState } from 'react'
import Avatar from './components/Avatar'
import ChatMessage from './components/ChatMessage'
import RecorderBar from './components/RecorderBar'
import SettingsModal from './components/SettingsModal'
import TypingIndicator from './components/TypingIndicator'
import { SettingsIcon, TrashIcon } from './components/Icons'
import { useAudioRecorder } from './hooks/useAudioRecorder'
import { translateConversation } from './services/translator'
import { pickCatLine } from './data/catLines'
import { DEFAULT_PROFILE, PERSONALITIES } from './data/catProfile'

const PROFILE_KEY = 'feline-chat:profile'

const loadProfile = () => {
  try {
    return { ...DEFAULT_PROFILE, ...JSON.parse(localStorage.getItem(PROFILE_KEY)) }
  } catch {
    return DEFAULT_PROFILE
  }
}

const formatTime = (date) => date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })

// Tiempo de "Escribiendo..." proporcional al largo del mensaje (entre 0.9s y 2.4s).
const typingDuration = (text) => Math.min(2400, 900 + text.length * 22)
const PAUSE_BETWEEN_MESSAGES_MS = 400

export default function App() {
  // --- Perfil del gato ---------------------------------------------------
  const [profile, setProfile] = useState(loadProfile)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  // --- Chat --------------------------------------------------------------
  const [messages, setMessages] = useState([])
  const [typing, setTyping] = useState(null) // null | 'human' | 'cat'

  // --- Grabación / flujo principal ----------------------------------------
  // 'idle' → 'recording' → 'analyzing' → 'playing' → 'idle'
  const [phase, setPhase] = useState('idle')
  const [translationError, setTranslationError] = useState(false)
  const recorder = useAudioRecorder()

  const timeoutsRef = useRef([])
  const chatEndRef = useRef(null)

  useEffect(() => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  }, [profile])

  // Auto-scroll al último mensaje o al indicador de "Escribiendo...".
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, typing])

  // Limpia los timers pendientes al desmontar.
  useEffect(() => () => timeoutsRef.current.forEach(clearTimeout), [])

  const schedule = (fn, ms) => {
    timeoutsRef.current.push(setTimeout(fn, ms))
  }

  /** Muestra los mensajes uno por uno, con "Escribiendo..." antes de cada uno. */
  const playMessages = (queue) => {
    if (queue.length === 0) {
      setTyping(null)
      setPhase('idle')
      return
    }
    const [next, ...rest] = queue
    setTyping(next.sender)
    schedule(() => {
      setTyping(null)
      setMessages((prev) => [...prev, { ...next, time: formatTime(new Date()) }])
      schedule(() => playMessages(rest), PAUSE_BETWEEN_MESSAGES_MS)
    }, typingDuration(next.text))
  }

  const runTranslation = async (audioBlob, durationSec) => {
    setPhase('analyzing')
    setTranslationError(false)
    try {
      const script = await translateConversation(audioBlob, profile)
      const now = new Date()
      const label = durationSec != null
        ? `🎙️ Grabación de ${durationSec}s · ${formatTime(now)}`
        : `🧪 Audio simulado · ${formatTime(now)}`
      setMessages((prev) => [...prev, { id: `divider-${now.getTime()}`, sender: 'system', text: label }])
      setPhase('playing')
      playMessages(script)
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
    runTranslation(blob, duration)
  }

  // Sin micrófono (permiso denegado, escritorio sin mic, etc.).
  const handleDemo = () => {
    recorder.clearError()
    runTranslation(null, null)
  }

  /** Human-in-the-loop: el humano corrige el estado de ánimo del gato. */
  const handleMoodChange = (id, mood) => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id !== id || msg.mood === mood) return msg
        const line = pickCatLine(profile.personality, mood, profile.name, [msg.text])
        return {
          ...msg,
          ...line,
          mood,
          corrected: true,
          // Guardamos lo que "dijo la IA" para usarlo como feedback más adelante.
          aiMood: msg.aiMood ?? msg.mood,
        }
      }),
    )
  }

  const handleSaveProfile = (next) => {
    setProfile(next)
    setIsSettingsOpen(false)
  }

  const closeSettings = useCallback(() => setIsSettingsOpen(false), [])

  const handleClear = () => {
    if (messages.length && window.confirm('¿Borrar toda la conversación?')) setMessages([])
  }

  const isBusy = phase !== 'idle'
  const statusText =
    phase === 'recording' ? 'escuchando...' :
    phase === 'analyzing' ? 'analizando...' :
    typing === 'cat' ? 'escribiendo...' :
    `${PERSONALITIES[profile.personality].emoji} ${PERSONALITIES[profile.personality].label}`

  return (
    <div className="flex h-dvh justify-center">
      <div className="relative flex h-full w-full max-w-md flex-col overflow-hidden bg-white shadow-xl">
        {/* Header */}
        <header className="z-10 bg-orange-500 pt-[env(safe-area-inset-top)] text-white shadow-md">
          <div className="flex items-center gap-3 px-4 py-3">
            <Avatar sender="cat" className="size-10 text-xl" />
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base leading-tight font-bold">{profile.name}</h1>
              <p className="truncate text-xs text-orange-100">{statusText}</p>
            </div>
            <button
              type="button"
              onClick={handleClear}
              disabled={isBusy || messages.length === 0}
              aria-label="Borrar conversación"
              className="rounded-full p-2 transition active:bg-white/20 disabled:opacity-40"
            >
              <TrashIcon className="size-5" />
            </button>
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
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="mb-3 text-6xl">🐱💬</div>
              <h2 className="text-lg font-bold text-stone-800">Conversa con {profile.name}</h2>
              <p className="mt-1 text-sm text-stone-500">
                Pulsa <b>Start Recording</b>, habla con tu gato y deja que maúlle. Al terminar,
                pulsa <b>Stop &amp; Translate</b> y verás la conversación interpretada.
              </p>
              <p className="mt-4 text-xs text-stone-400">
                Es una interpretación lúdica basada en señales reales, no una traducción literal.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  catName={profile.name}
                  onMoodChange={handleMoodChange}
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
          onStart={handleStart}
          onStop={handleStop}
          onDemo={handleDemo}
        />

        {isSettingsOpen && (
          <SettingsModal profile={profile} onSave={handleSaveProfile} onClose={closeSettings} />
        )}
      </div>
    </div>
  )
}
