import { useState, type FormEvent } from 'react'
import { ALL_COATS, COATS, PERSONALITIES } from '../data/catProfile'
import { LANGUAGES, useI18n } from '../i18n/useI18n'
import type { CatProfile, Lang, Personality } from '../types'
import BottomSheet from './BottomSheet'
import CatFace from './CatFace'

type CatDraft = Omit<CatProfile, 'id'>

interface SettingsModalProps {
  /** `edit`: perfil del gato activo. `new`: agregar un gato. */
  mode: 'edit' | 'new'
  initial: CatDraft
  /** Sólo se puede borrar si hay más de un gato. */
  canDelete: boolean
  onSave: (cat: CatDraft) => void
  onDelete: () => void
  onClose: () => void
}

const PERSONALITY_KEYS = Object.keys(PERSONALITIES) as Personality[]
const LANG_KEYS = Object.keys(LANGUAGES) as Lang[]

// Se monta sólo cuando está abierto, así el borrador siempre parte del perfil guardado.
export default function SettingsModal({ mode, initial, canDelete, onSave, onDelete, onClose }: SettingsModalProps) {
  const { lang, setLang, t, tr } = useI18n()
  const [draft, setDraft] = useState(initial)
  const name = draft.name.trim()
  const isNew = mode === 'new'

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name) return
    onSave({ ...draft, name })
  }

  return (
    <BottomSheet title={isNew ? t.settings.newTitle : t.settings.title(initial.name)} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {/* El idioma es de la app (no del gato) y se aplica al instante, sin esperar a Guardar */}
        {!isNew && (
          <>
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
          </>
        )}

        <label className="mb-1.5 block text-sm font-medium text-stone-700" htmlFor="cat-name">
          {t.settings.name}
        </label>
        <input
          id="cat-name"
          type="text"
          value={draft.name}
          maxLength={20}
          autoFocus={isNew}
          onChange={(event) => setDraft((d) => ({ ...d, name: event.target.value }))}
          placeholder={t.settings.namePlaceholder}
          className="mb-5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-base focus:border-orange-400 focus:ring-2 focus:ring-orange-200 focus:outline-none"
        />

        <fieldset className="mb-5">
          <legend className="mb-1.5 text-sm font-medium text-stone-700">{t.settings.coat}</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {ALL_COATS.map((coat) => {
              const selected = draft.coat === coat
              return (
                <label
                  key={coat}
                  className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 px-1 py-1.5 transition active:scale-95 ${
                    selected ? 'border-orange-500 bg-orange-50' : 'border-transparent'
                  }`}
                >
                  <input
                    type="radio"
                    name="coat"
                    value={coat}
                    checked={selected}
                    onChange={() => setDraft((d) => ({ ...d, coat }))}
                    className="sr-only"
                  />
                  <CatFace mood={selected ? 'greeting' : 'relaxed'} coat={coat} animated={selected} className="size-12" />
                  <span className={`mt-0.5 text-[11px] ${selected ? 'font-semibold text-orange-700' : 'text-stone-500'}`}>
                    {tr(COATS[coat].label)}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>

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
          {isNew ? t.settings.add : t.common.save}
        </button>

        {!isNew && canDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="mt-3 w-full rounded-2xl py-2.5 text-sm font-semibold text-rose-600 transition active:bg-rose-50"
          >
            🗑️ {t.settings.delete(initial.name)}
          </button>
        )}
      </form>
    </BottomSheet>
  )
}
