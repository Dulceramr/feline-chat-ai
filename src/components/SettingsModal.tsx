import { useState, type FormEvent } from 'react'
import { PERSONALITIES } from '../data/catProfile'
import { LANGUAGES, useI18n } from '../i18n/useI18n'
import type { CatProfile, Lang, Personality } from '../types'
import BottomSheet from './BottomSheet'

interface SettingsModalProps {
  profile: CatProfile
  onSave: (profile: CatProfile) => void
  onClose: () => void
}

const PERSONALITY_KEYS = Object.keys(PERSONALITIES) as Personality[]
const LANG_KEYS = Object.keys(LANGUAGES) as Lang[]

// Se monta sólo cuando está abierto, así el borrador siempre parte del perfil guardado.
export default function SettingsModal({ profile, onSave, onClose }: SettingsModalProps) {
  const { lang, setLang, t, tr } = useI18n()
  const [draft, setDraft] = useState(profile)
  const name = draft.name.trim()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name) return
    onSave({ ...draft, name })
  }

  return (
    <BottomSheet title={t.settings.title} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {/* El idioma se aplica al instante, sin esperar a Guardar */}
        <p className="mb-1.5 block text-sm font-medium text-stone-700" id="language-label">
          🌐 {t.settings.language}
        </p>
        <div role="group" aria-labelledby="language-label" className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
          {LANG_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              lang={key}
              aria-pressed={lang === key}
              onClick={() => setLang(key)}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                lang === key ? 'bg-white text-orange-600 shadow-sm' : 'text-stone-500 active:bg-stone-200'
              }`}
            >
              {LANGUAGES[key]}
            </button>
          ))}
        </div>

        <label className="mb-1.5 block text-sm font-medium text-stone-700" htmlFor="cat-name">
          {t.settings.name}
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
          <legend className="mb-1.5 text-sm font-medium text-stone-700">{t.settings.personality}</legend>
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
                    <span className="block font-semibold text-stone-900">{tr(p.label)}</span>
                    <span className="block text-sm text-stone-500">{tr(p.description)}</span>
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
          {t.common.save}
        </button>
      </form>
    </BottomSheet>
  )
}
