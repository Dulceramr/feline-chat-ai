import { useState } from 'react'
import { MOODS } from '../data/catProfile'
import Avatar from './Avatar'

function HumanMessage({ message }) {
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

function CatMessage({ message, catName, onMoodChange }) {
  const [isEditing, setIsEditing] = useState(false)
  const mood = MOODS[message.mood]

  const handleChange = (event) => {
    onMoodChange(message.id, event.target.value)
    setIsEditing(false)
  }

  return (
    <div className="animate-pop-in">
      <div className="flex items-end gap-2">
        <Avatar sender="cat" />
        <div className="max-w-[80%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2 shadow-sm">
          <div className="mb-1 flex items-center gap-1.5">
            <span className="text-xs font-semibold text-orange-600">{catName}</span>
            <span className={`rounded-full px-2 py-px text-[10px] font-medium ring-1 ${mood.badge}`}>
              {mood.emoji} {mood.label}
            </span>
            {message.corrected && (
              <span className="text-[10px] font-medium text-emerald-600">✓ corregido</span>
            )}
          </div>
          <p className="text-[15px] leading-snug text-stone-800">
            <span className="mr-1">{mood.emoji}</span>
            {message.text}
          </p>
          {message.signal && (
            <p className="mt-1.5 border-t border-stone-100 pt-1.5 text-[11px] leading-snug text-stone-500">
              🔎 {message.signal}
            </p>
          )}
          <p className="mt-0.5 text-right text-[10px] text-stone-400">{message.time}</p>
        </div>
      </div>

      <div className="mt-1 pl-11">
        {isEditing ? (
          <div className="flex animate-fade-in items-center gap-2">
            <select
              autoFocus
              value={message.mood}
              onChange={handleChange}
              onBlur={() => setIsEditing(false)}
              aria-label="Estado de ánimo del gato"
              className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs text-stone-700 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
            >
              {Object.entries(MOODS).map(([key, { label, emoji }]) => (
                <option key={key} value={key}>
                  {emoji} {label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-xs text-stone-500 active:text-stone-700"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="rounded-full px-2 py-0.5 text-xs text-stone-500 transition active:scale-95 active:bg-stone-200/70"
          >
            ✏️ Edit mood
          </button>
        )}
      </div>
    </div>
  )
}

function SessionDivider({ message }) {
  return (
    <div className="flex animate-fade-in justify-center py-1">
      <span className="rounded-full bg-stone-800/5 px-3 py-1 text-[11px] font-medium text-stone-500">
        {message.text}
      </span>
    </div>
  )
}

export default function ChatMessage({ message, catName, onMoodChange }) {
  if (message.sender === 'system') return <SessionDivider message={message} />
  if (message.sender === 'human') return <HumanMessage message={message} />
  return <CatMessage message={message} catName={catName} onMoodChange={onMoodChange} />
}
