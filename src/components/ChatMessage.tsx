import { useState, type ChangeEvent } from 'react'
import { MOODS, allowedCorrections } from '../data/moods'
import type {
  Acoustics,
  CatMessage as CatMessageType,
  HumanMessage as HumanMessageType,
  Intensity,
  Message,
  Mood,
  PitchContour,
  SystemMessage,
} from '../types'
import Avatar from './Avatar'

const INTENSITY_LABEL: Record<Intensity, string> = {
  low: '🔈 Suave',
  medium: '🔉 Media',
  high: '🔊 Fuerte',
}

const PITCH_LABEL: Record<PitchContour, string> = {
  rising: '📈 Tono sube',
  falling: '📉 Tono baja',
  flat: '➖ Tono plano',
}

function AcousticChips({ acoustics }: { acoustics: Acoustics }) {
  const chips = [
    `⏱ ${acoustics.durationSec.toFixed(1)} s`,
    INTENSITY_LABEL[acoustics.intensity],
    PITCH_LABEL[acoustics.pitch],
  ]
  return (
    <div className="mt-2 flex flex-wrap gap-1" aria-label="Análisis del maullido">
      {chips.map((chip) => (
        <span key={chip} className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
          {chip}
        </span>
      ))}
    </div>
  )
}

function HumanMessage({ message }: { message: HumanMessageType }) {
  return (
    <div className="flex animate-pop-in items-end justify-end gap-2">
      <div className="max-w-[78%] rounded-2xl rounded-br-md bg-orange-500 px-3.5 py-2 text-[15px] leading-snug text-white shadow-sm">
        <p>{message.text}</p>
        <p className="mt-0.5 text-right text-[10px] text-orange-100">{message.time} · transcrito</p>
      </div>
      <Avatar sender="human" />
    </div>
  )
}

interface CatMessageProps {
  message: CatMessageType
  catName: string
  onMoodChange: (id: string, mood: Mood) => void
}

function CatMessage({ message, catName, onMoodChange }: CatMessageProps) {
  const [isEditing, setIsEditing] = useState(false)
  const mood = MOODS[message.mood]
  const options = allowedCorrections(message.aiMood)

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
            <span className="relative shrink-0 text-5xl leading-none" role="img" aria-label={mood.label}>
              {mood.emoji}
              {mood.accent && (
                <span className="absolute -right-2 -bottom-1 text-lg" aria-hidden="true">
                  {mood.accent}
                </span>
              )}
            </span>
            <div className="min-w-0">
              <p className="text-[17px] leading-tight font-semibold text-stone-800 italic">“{message.sound}”</p>
              <p className="mt-0.5 text-[11px] text-stone-400">
                {catName} · {message.time}
              </p>
            </div>
          </div>

          {/* Texto "escrito por el gato" (sólo a veces) */}
          {message.catText && (
            <p className="mt-2 rounded-xl rounded-tl-sm bg-orange-50 px-3 py-1.5 text-[15px] leading-snug text-stone-800">
              {message.catText}
            </p>
          )}

          <AcousticChips acoustics={message.acoustics} />
          <p className="mt-1.5 text-[11px] leading-snug text-stone-500">🔎 {message.signal}</p>
        </div>
      </div>

      {/* Interpretación de la IA + corrección humana (limitada a la misma familia) */}
      <div className="mt-1 pl-11">
        {isEditing ? (
          <div className="animate-fade-in">
            <div className="flex items-center gap-2">
              <select
                autoFocus
                value={message.mood}
                onChange={handleChange}
                onBlur={() => setIsEditing(false)}
                aria-label="Ajustar estado de ánimo"
                className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs text-stone-700 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 focus:outline-none"
              >
                {options.map((key) => (
                  <option key={key} value={key}>
                    {MOODS[key].emoji} {MOODS[key].label}
                    {key === message.aiMood ? ' (IA)' : ''}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setIsEditing(false)}
                className="text-xs text-stone-500 active:text-stone-700"
              >
                Cancelar
              </button>
            </div>
            <p className="mt-1 text-[10px] text-stone-400">
              Solo emociones parecidas a lo que detectó la IA 🤖
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${mood.badge}`}>
              {message.corrected ? '✓ Tú: ' : '🤖 '}
              {mood.label}
              {!message.corrected && ` · ${Math.round(message.confidence * 100)}%`}
            </span>
            {message.corrected && (
              <span className="text-[10px] text-stone-400">(IA: {MOODS[message.aiMood].label})</span>
            )}
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-full px-2 py-0.5 text-xs text-stone-500 transition active:scale-95 active:bg-stone-200/70"
            >
              ✏️ Edit mood
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function SessionDivider({ message }: { message: SystemMessage }) {
  return (
    <div className="flex animate-fade-in justify-center py-1">
      <span className="rounded-full bg-stone-800/5 px-3 py-1 text-[11px] font-medium text-stone-500">
        {message.text}
      </span>
    </div>
  )
}

interface ChatMessageProps {
  message: Message
  catName: string
  onMoodChange: (id: string, mood: Mood) => void
}

export default function ChatMessage({ message, catName, onMoodChange }: ChatMessageProps) {
  switch (message.sender) {
    case 'system':
      return <SessionDivider message={message} />
    case 'human':
      return <HumanMessage message={message} />
    case 'cat':
      return <CatMessage message={message} catName={catName} onMoodChange={onMoodChange} />
  }
}
