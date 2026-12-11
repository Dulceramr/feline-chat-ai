import { useEffect, useState, type FormEvent } from 'react'
import { PERSONALITIES } from '../data/catProfile'
import type { CatProfile, Personality } from '../types'
import { CloseIcon } from './Icons'

/** Hoja inferior (bottom sheet) para editar el perfil del gato. */
// Se monta sólo cuando está abierto, así el borrador siempre parte del perfil guardado.
interface SettingsModalProps {
  profile: CatProfile
  onSave: (profile: CatProfile) => void
  onClose: () => void
}

export default function SettingsModal({ profile, onSave, onClose }: SettingsModalProps) {
  const [draft, setDraft] = useState(profile)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const name = draft.name.trim()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name) return
    onSave({ ...draft, name })
  }

  return (
    <div className="absolute inset-0 z-20 flex items-end" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-stone-900/40"
      />
      <form
        onSubmit={handleSubmit}
        className="relative w-full animate-slide-up rounded-t-3xl bg-white px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-stone-200" />
        <div className="mb-4 flex items-center justify-between">
          <h2 id="settings-title" className="text-lg font-bold text-stone-900">
            Perfil del gato
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-full p-1.5 text-stone-500 active:bg-stone-100"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>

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
          className="mb-5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-base focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-200"
        />

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-stone-700">Personalidad</legend>
          <div className="space-y-2">
            {(Object.entries(PERSONALITIES) as [Personality, (typeof PERSONALITIES)[Personality]][]).map(([key, p]) => {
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
    </div>
  )
}
