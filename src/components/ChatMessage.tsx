import { useState, type ChangeEvent } from 'react'
import { FAMILIES, MOODS, correctionGroups } from '../data/moods'
import type {
  CatMessage as CatMessageType,
  HumanMessage as HumanMessageType,
  Message,
  Mood,
  SystemMessage,
} from '../types'
import Avatar from './Avatar'
import CatFace from './CatFace'
import HealthNotice from './HealthNotice'
import { BODY_PARTS, BODY_SIGNALS, hasHealthSignal } from '../data/bodySignals'
import { catSound, catText } from '../data/catVoice'
import { useI18n } from '../i18n/useI18n'

function HumanMessage({ message }: { message: HumanMessageType }) {
  const { t, time } = useI18n()
  return (
    <div className="flex animate-pop-in items-end justify-end gap-2">
      <div className="max-w-[78%] rounded-2xl rounded-br-md bg-orange-500 px-3.5 py-2 text-[15px] leading-snug text-white shadow-sm">
        <p>{message.text}</p>
        <p className="mt-0.5 text-right text-[10px] text-orange-100">{message.at ? `${time(message.at)} · ` : ''}
          {t.chat.transcribed}</p>
      </div>
      <Avatar sender="human" />
    </div>
  )
}

interface CatMessageProps {
  message: CatMessageType
  catName: string
  onMoodChange: (id: string, mood: Mood) => void
  onShowInfo: (id: string) => void
  onAddSignals: (id: string) => void
}

function CatMessage({ message, catName, onMoodChange, onShowInfo, onAddSignals }: CatMessageProps) {
  const { lang, t, tr, time } = useI18n()
  const [isEditing, setIsEditing] = useState(false)
  const mood = MOODS[message.mood]
  const sound = catSound(message.aiMood, message.soundIndex)
  const text = message.catText ? catText(message.catText, message.mood, lang) : null

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onMoodChange(message.id, event.target.value as Mood)
    setIsEditing(false)
  }

  return (
    <div className="animate-pop-in">
      <div className="flex items-end gap-2">
        <Avatar sender="cat" />
        <div className="max-w-[82%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 shadow-sm">
          {/* Emoji de emoción + cómo sonó el maullido */}
          <div className="flex items-center gap-3">
            <span className="relative shrink-0" role="img" aria-label={tr(mood.label)}>
              <CatFace mood={message.mood} className="size-16" />
              <span className="absolute -right-1.5 -bottom-1 text-lg" aria-hidden="true">
                {mood.accent}
              </span>
            </span>
            <div className="min-w-0">
              <p className="text-[17px] leading-tight font-semibold text-stone-800 italic">“{tr(sound.sound)}”</p>
              <p className="mt-0.5 text-[11px] text-stone-400">
                {catName}
                {message.at ? ` · ${time(message.at)}` : ''}
              </p>
            </div>
          </div>

          {/* Texto "escrito por el gato" (sólo a veces, nunca en salud) */}
          {text && (
            <p className="mt-2 rounded-xl rounded-tl-sm bg-orange-50 px-3 py-1.5 text-[15px] leading-snug text-stone-800">
              {text}
            </p>
          )}

          {/* Lo que el humano vio (botón +) */}
          {message.bodySignals.length > 0 && (
            <p className="mt-2 text-[11px] leading-snug text-stone-500">
              {t.chat.youSaw}{' '}
              {message.bodySignals
                .map((signal) => `${BODY_PARTS[BODY_SIGNALS[signal].part].emoji} ${tr(BODY_SIGNALS[signal].label).toLowerCase()}`)
                .join(' · ')}
            </p>
          )}

          {/* El aviso de salud nunca se esconde detrás de ⓘ */}
          {(mood.family === 'health' || hasHealthSignal(message.bodySignals)) && <HealthNotice className="mt-2" />}
        </div>
      </div>

      {/* Emoción + ajustar + más información */}
      <div className="mt-1 pl-11">
        {isEditing ? (
          <div className="flex animate-fade-in items-center gap-2">
            <select
              autoFocus
              value={message.mood}
              onChange={handleChange}
              onBlur={() => setIsEditing(false)}
              aria-label={t.chat.adjustMood}
              className="max-w-[70%] rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs text-stone-700 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 focus:outline-none"
            >
              {correctionGroups(message.aiMood).map((group) => (
                <optgroup key={group.family} label={`${FAMILIES[group.family].emoji} ${tr(FAMILIES[group.family].label)}`}>
                  {group.moods.map((key) => (
                    <option key={key} value={key}>
                      {MOODS[key].emoji} {tr(MOODS[key].label)}
                      {key === message.aiMood ? ` ${t.chat.aiTag}` : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setIsEditing(false)}
              className="text-xs text-stone-500 active:text-stone-700"
            >
              {t.common.cancel}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${mood.badge}`}>
              {message.corrected ? '✓ ' : '🤖 '}
              {tr(mood.label)}
            </span>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-full px-2 py-0.5 text-xs text-stone-500 transition active:scale-95 active:bg-stone-200/70"
            >
              {t.chat.editMood}
            </button>
            <button
              type="button"
              onClick={() => onAddSignals(message.id)}
              aria-label={t.chat.addSignals}
              className="flex size-6 items-center justify-center rounded-full text-base leading-none font-semibold text-orange-600 ring-1 ring-orange-300 transition active:scale-95 active:bg-orange-100"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => onShowInfo(message.id)}
              aria-label={t.chat.why}
              className="flex size-6 items-center justify-center rounded-full text-[13px] font-semibold text-stone-500 ring-1 ring-stone-300 transition active:scale-95 active:bg-stone-200/70"
            >
              i
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function SessionDivider({ message }: { message: SystemMessage }) {
  const { t, time } = useI18n()
  return (
    <div className="flex animate-fade-in justify-center py-1">
      <span className="rounded-full bg-stone-800/5 px-3 py-1 text-[11px] font-medium text-stone-500">
        {message.durationSec !== null
          ? t.app.recordingDivider(message.durationSec, time(message.at))
          : t.app.simulatedDivider(time(message.at))}
      </span>
    </div>
  )
}

interface ChatMessageProps {
  message: Message
  catName: string
  onMoodChange: (id: string, mood: Mood) => void
  onShowInfo: (id: string) => void
  onAddSignals: (id: string) => void
}

export default function ChatMessage({ message, catName, onMoodChange, onShowInfo, onAddSignals }: ChatMessageProps) {
  switch (message.sender) {
    case 'system':
      return <SessionDivider message={message} />
    case 'human':
      return <HumanMessage message={message} />
    case 'cat':
      return <CatMessage message={message} catName={catName} onMoodChange={onMoodChange} onShowInfo={onShowInfo} onAddSignals={onAddSignals} />
  }
}
