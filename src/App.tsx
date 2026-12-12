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
import CatProfileSheet from './components/CatProfileSheet'
import SettingsSheet from './components/SettingsSheet'
import CatSwitcherSheet from './components/CatSwitcherSheet'
import { CoatContext, HumanAvatarContext } from './components/coatContext'
import TypingIndicator from './components/TypingIndicator'
import { MenuIcon, SettingsIcon } from './components/Icons'
import { useAudioRecorder } from './hooks/useAudioRecorder'
import { useConversations } from './hooks/useConversations'
import { useCats } from './hooks/useCats'
import { useUserProfile } from './hooks/useUserProfile'
import { translateConversation } from './services/translator'
import { catSound, catText, pickCatText } from './data/catVoice'
import { useI18n } from './i18n/useI18n'
import { allowedCorrections } from './data/moods'
import { ALL_COATS, PERSONALITIES } from './data/catProfile'
import type { BodySignal, CatMessage, CatProfile, Message, Mood, Phase, ScriptMessage, Sender } from './types'

type CatDraft = Omit<CatProfile, 'id'>

const visibleLength = (message: ScriptMessage) =>
  message.sender === 'human'
    ? message.text.length
    : catSound(message.aiMood, message.soundIndex).sound.es.length +
      (message.catText ? (catText(message.catText, message.mood, 'es')?.length ?? 0) : 0)

// Tiempo de "Escribiendo..." proporcional al largo del mensaje (entre 0.9s y 2.4s).
const typingDuration = (message: ScriptMessage) => Math.min(2400, 900 + visibleLength(message) * 22)
const PAUSE_BETWEEN_MESSAGES_MS = 400

export default function App() {
  const { lang, t, tr } = useI18n()

  // --- Gatos ---------------------------------------------------------------
  const cats = useCats()
  const profile = cats.activeCat
  /** Hoja de perfil de gato abierta: uno nuevo o el que se está editando. */
  const [catSheet, setCatSheet] = useState<{ mode: 'new' } | { mode: 'edit'; catId: string } | null>(null)

  // --- Persona usuaria (nombre, avatar; el idioma vive en I18nProvider) ---------
  const [user, setUser] = useUserProfile()
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isCatSwitcherOpen, setIsCatSwitcherOpen] = useState(false)

  // --- Chat --------------------------------------------------------------
  const { conversations, activeId, messages, updateMessages, startNew, open, remove, removeForCat } = useConversations(
    profile.id,
  )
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
      updateMessages(conversationId, (prev) => [...prev, { ...next, at: Date.now() }])
      schedule(() => playMessages(conversationId, rest), PAUSE_BETWEEN_MESSAGES_MS)
    }, typingDuration(next))
  }

  const runTranslation = async (audioBlob: Blob | null, durationSec: number | null) => {
    // La conversación de destino se fija al empezar: la reproducción siempre cae en ella.
    const conversationId = activeId
    setPhase('analyzing')
    setTranslationError(false)
    try {
      const script = await translateConversation(audioBlob, profile, lang)
      const now = Date.now()
      const divider: Message = { id: `divider-${now}`, sender: 'system', at: now, durationSec }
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

  // --- Varios gatos ----------------------------------------------------------
  /** Borrador para un gato nuevo: el primer color de pelo que nadie usa todavía. */
  const newCatDraft = (): CatDraft => ({
    name: '',
    personality: 'normal',
    coat: ALL_COATS.find((coat) => !cats.cats.some((cat) => cat.coat === coat)) ?? 'orange',
  })

  const handleSelectCat = (id: string) => {
    setIsCatSwitcherOpen(false)
    if (id === profile.id) return
    cats.select(id)
    startNew()
    resetOverlays()
  }

  const handleAddCat = () => {
    setIsCatSwitcherOpen(false)
    setCatSheet({ mode: 'new' })
  }

  const handleEditCat = (catId: string) => {
    setIsCatSwitcherOpen(false)
    setCatSheet({ mode: 'edit', catId })
  }

  const editingCat = catSheet?.mode === 'edit' ? cats.cats.find((cat) => cat.id === catSheet.catId) : undefined

  const handleSaveCat = (draft: CatDraft) => {
    if (catSheet?.mode === 'new') {
      cats.add(draft)
      startNew()
      resetOverlays()
    } else if (editingCat) {
      cats.update({ ...draft, id: editingCat.id })
    }
    setCatSheet(null)
  }

  const handleDeleteCat = () => {
    if (!editingCat || !window.confirm(t.settings.confirmDelete(editingCat.name))) return
    removeForCat(editingCat.id)
    cats.remove(editingCat.id)
    if (editingCat.id === profile.id) {
      startNew()
      resetOverlays()
    }
    setCatSheet(null)
  }

  const closeCatSheet = useCallback(() => setCatSheet(null), [])

  const openSettings = () => {
    setIsMenuOpen(false)
    setIsSettingsOpen(true)
  }
  const closeSettings = useCallback(() => setIsSettingsOpen(false), [])
  const closeCatSwitcher = useCallback(() => setIsCatSwitcherOpen(false), [])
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
    if (window.confirm(t.app.confirmDelete)) remove(id)
  }

  const isBusy = phase !== 'idle'
  const personality = PERSONALITIES[profile.personality]
  const statusText =
    phase === 'recording'
      ? t.app.statusListening
      : phase === 'analyzing'
        ? t.app.statusAnalyzing
        : typing === 'cat'
          ? t.app.statusMeowing
          : `${personality.emoji} ${tr(personality.label)}`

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
      user={user}
      onOpenSettings={openSettings}
    />
  )

  return (
    <HumanAvatarContext.Provider value={user.avatar}>
    <CoatContext.Provider value={profile.coat}>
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
              aria-label={t.app.openMenu}
              className="-ml-1 rounded-full p-2 transition active:bg-white/20 lg:hidden"
            >
              <MenuIcon className="size-6" />
            </button>
            {/* Tocar el gato abre la lista para cambiar de gato o agregar otro */}
            <button
              type="button"
              onClick={() => setIsCatSwitcherOpen(true)}
              disabled={isBusy}
              aria-label={`${profile.name} · ${t.cats.switch}`}
              className="-my-1 flex min-w-0 flex-1 items-center gap-3 rounded-2xl py-1 pr-2 text-left transition active:bg-white/15"
            >
              <Avatar sender="cat" className="size-10" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1">
                  <span className="truncate text-base leading-tight font-bold">{profile.name}</span>
                  {!isBusy && (
                    <span className="text-xs text-orange-100" aria-hidden="true">
                      ▾
                    </span>
                  )}
                </span>
                <span className="block truncate text-xs text-orange-100">{statusText}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={openSettings}
              aria-label={t.user.open}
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
              <h2 className="text-lg font-bold text-stone-800">{t.app.emptyTitle(profile.name)}</h2>
              <p className="mt-1 text-sm text-stone-500">{t.app.emptyBody(t.recorder.start, t.recorder.stop)}</p>
              <p className="mt-4 text-xs text-stone-400">{t.app.emptyDisclaimer}</p>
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

        {isCatSwitcherOpen && (
          <CatSwitcherSheet
            cats={cats.cats}
            activeId={profile.id}
            onSelect={handleSelectCat}
            onAdd={handleAddCat}
            onEdit={handleEditCat}
            onClose={closeCatSwitcher}
          />
        )}

        {catSheet && (catSheet.mode === 'new' || editingCat) && (
          <CatProfileSheet
            key={editingCat?.id ?? 'new'}
            mode={catSheet.mode}
            initial={editingCat ?? newCatDraft()}
            canDelete={cats.cats.length > 1}
            onSave={handleSaveCat}
            onDelete={handleDeleteCat}
            onClose={closeCatSheet}
          />
        )}

        {isSettingsOpen && (
          <SettingsSheet
            user={user}
            onSave={(next) => {
              setUser(next)
              setIsSettingsOpen(false)
            }}
            onClose={closeSettings}
          />
        )}
      </div>

      {isMenuOpen && <Drawer onClose={closeMenu}>{historyList}</Drawer>}
    </div>
    </CoatContext.Provider>
    </HumanAvatarContext.Provider>
  )
}
