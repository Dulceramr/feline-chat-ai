import { useState, type FormEvent, type ReactNode } from 'react'
import {
  ALL_AVATAR_BGS,
  ALL_HAIR_COLORS,
  ALL_HAIR_STYLES,
  ALL_SKIN_TONES,
  AVATAR_BGS,
  HAIR_COLORS,
  HAIR_STYLES,
  SKIN_TONES,
  randomAvatar,
} from '../data/userProfile'
import { LANGUAGES, useI18n } from '../i18n/useI18n'
import type { HumanAvatar, Lang, UserProfile } from '../types'
import BottomSheet from './BottomSheet'
import HumanFace from './HumanFace'

interface SettingsSheetProps {
  user: UserProfile
  onSave: (user: UserProfile) => void
  onClose: () => void
}

const LANG_KEYS = Object.keys(LANGUAGES) as Lang[]

/** Fila de opciones del editor de avatar (botones tipo radio). */
function OptionRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mb-3">
      <p className="mb-1 text-xs font-medium text-stone-500">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {children}
      </div>
    </div>
  )
}

interface OptionProps {
  selected: boolean
  onSelect: () => void
  label: string
  children: ReactNode
  round?: boolean
}

function Option({ selected, onSelect, label, children, round = false }: OptionProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      title={label}
      onClick={onSelect}
      className={`shrink-0 transition active:scale-95 ${round ? 'rounded-full' : 'rounded-2xl'} ring-offset-2 ${
        selected ? 'ring-2 ring-orange-500' : 'ring-1 ring-stone-200'
      }`}
    >
      {children}
    </button>
  )
}

/** Ajustes de la persona que usa la app: su perfil (nombre y avatar) y el idioma. */
export default function SettingsSheet({ user, onSave, onClose }: SettingsSheetProps) {
  const { lang, setLang, t, tr } = useI18n()
  const [draft, setDraft] = useState(user)
  const avatar = draft.avatar
  const setAvatar = (patch: Partial<HumanAvatar>) => setDraft((d) => ({ ...d, avatar: { ...d.avatar, ...patch } }))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({ ...draft, name: draft.name.trim() })
  }

  return (
    <BottomSheet title={t.user.title} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {/* El idioma se aplica al instante, sin esperar a Guardar */}
        <h3 className="mb-1 text-sm font-semibold text-stone-800" id="language-label">
          🌐 {t.user.language}
        </h3>
        <p className="mb-2 text-xs text-stone-500">{t.user.languageHint}</p>
        <div role="group" aria-labelledby="language-label" className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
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
        <h3 className="mb-2 text-sm font-semibold text-stone-800">{t.user.profile}</h3>

        {/* Vista previa + al azar */}
        <div className="mb-4 flex items-center gap-4">
          <HumanFace avatar={avatar} className="size-24 shrink-0 drop-shadow-sm" />
          <div className="min-w-0 flex-1">
            <label className="mb-1 block text-xs font-medium text-stone-500" htmlFor="user-name">
              {t.user.name}
            </label>
            <input
              id="user-name"
              type="text"
              value={draft.name}
              maxLength={20}
              onChange={(event) => setDraft((d) => ({ ...d, name: event.target.value }))}
              placeholder={t.user.namePlaceholder}
              className="mb-2 w-full rounded-xl border border-stone-300 px-3 py-2 text-base focus:border-orange-400 focus:ring-2 focus:ring-orange-200 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, avatar: randomAvatar() }))}
              className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-700 ring-1 ring-orange-200 transition active:scale-95"
            >
              {t.user.random}
            </button>
          </div>
        </div>

        <OptionRow label={t.user.hair}>
          {ALL_HAIR_STYLES.map((hair) => (
            <Option key={hair} selected={avatar.hair === hair} onSelect={() => setAvatar({ hair })} label={tr(HAIR_STYLES[hair])} round>
              <HumanFace avatar={{ ...avatar, hair }} className="block size-12" />
            </Option>
          ))}
        </OptionRow>

        <OptionRow label={t.user.hairColor}>
          {ALL_HAIR_COLORS.map((hairColor) => (
            <Option
              key={hairColor}
              selected={avatar.hairColor === hairColor}
              onSelect={() => setAvatar({ hairColor })}
              label={tr(HAIR_COLORS[hairColor].label)}
              round
            >
              <span className="block size-8 rounded-full" style={{ backgroundColor: HAIR_COLORS[hairColor].color }} />
            </Option>
          ))}
        </OptionRow>

        <OptionRow label={t.user.skin}>
          {ALL_SKIN_TONES.map((skin, i) => (
            <Option key={skin} selected={avatar.skin === skin} onSelect={() => setAvatar({ skin })} label={t.user.skinOption(i + 1)} round>
              <span className="block size-8 rounded-full" style={{ backgroundColor: SKIN_TONES[skin] }} />
            </Option>
          ))}
        </OptionRow>

        <div className="flex flex-wrap gap-x-6">
          <OptionRow label={t.user.glasses}>
            {[false, true].map((glasses) => (
              <Option
                key={String(glasses)}
                selected={avatar.glasses === glasses}
                onSelect={() => setAvatar({ glasses })}
                label={glasses ? t.user.withGlasses : t.user.noGlasses}
                round
              >
                <HumanFace avatar={{ ...avatar, glasses }} className="block size-12" />
              </Option>
            ))}
          </OptionRow>

          <OptionRow label={t.user.background}>
            {ALL_AVATAR_BGS.map((bg, i) => (
              <Option key={bg} selected={avatar.bg === bg} onSelect={() => setAvatar({ bg })} label={t.user.backgroundOption(i + 1)} round>
                <span className="block size-8 rounded-full" style={{ backgroundColor: AVATAR_BGS[bg].bg }} />
              </Option>
            ))}
          </OptionRow>
        </div>

        <button
          type="submit"
          className="mt-2 w-full rounded-2xl bg-orange-500 py-3.5 font-semibold text-white transition active:scale-[0.98]"
        >
          {t.common.save}
        </button>

      </form>
    </BottomSheet>
  )
}
