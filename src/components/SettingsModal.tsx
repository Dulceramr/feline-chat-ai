import { useState, type FormEvent } from 'react'
import { PERSONALITIES } from '../data/catProfile'
import type { CatProfile, Personality } from '../types'
import BottomSheet from './BottomSheet'

interface SettingsModalProps {
  profile: CatProfile
  onSave: (profile: CatProfile) => void
  onClose: () => void
}

const PERSONALITY_KEYS = Object.keys(PERSONALITIES) as Personality[]

// Se monta sólo cuando está abierto, así el borrador siempre parte del perfil guardado.
export default function SettingsModal({ profile, onSave, onClose }: SettingsModalProps) {
  const [draft, setDraft] = useState(profile)
  const name = draft.name.trim()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name) return
    onSave({ ...draft, name })
  }

  return (
    <BottomSheet title="Perfil del gato" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <label className="mb-1.5 block text-sm font-medium text-stone-700" htmlFor="cat-name">
          Nombre
        </label>
        <input
          id="cat-name"
          type="text"
          value={draft.name}
          maxLength={20}
          onChange={(event) => setDraft((d) => ({ ...d, name: event.target.value }))}
          placeholder="Michi"
          className="mb-5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-base focus:border-orange-400 focus:ring-2 focus:ring-orange-200 focus:outline-none"
        />

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-stone-700">Personalidad</legend>
          <div className="space-y-2">
            {PERSONALITY_KEYS.map((key) => {
              const p = PERSONALITIES[key]
              const selected = draft.personality === key
              return (
                <label
                  key={key}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-3.5 py-3 transition ${
                    selected ? 'border-orange-500 bg-orange-50' : 'border-stone-200 active:bg-stone-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="personality"
                    value={key}
                    checked={selected}
                    onChange={() => setDraft((d) => ({ ...d, personality: key }))}
                    className="sr-only"
                  />
                  <span className="text-2xl">{p.emoji}</span>
                  <span className="flex-1">
                    <span className="block font-semibold text-stone-900">{p.label}</span>
                    <span className="block text-sm text-stone-500">{p.description}</span>
                  </span>
                  <span
                    className={`size-5 rounded-full border-2 ${
                      selected ? 'border-orange-500 bg-orange-500 shadow-[inset_0_0_0_3px_white]' : 'border-stone-300'
                    }`}
                  />
                </label>
              )
            })}
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={!name}
          className="mt-5 w-full rounded-2xl bg-orange-500 py-3.5 font-semibold text-white transition active:scale-[0.98] disabled:opacity-40"
        >
          Guardar
        </button>
      </form>
    </BottomSheet>
  )
}
