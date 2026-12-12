import { PERSONALITIES } from '../data/catProfile'
import { useI18n } from '../i18n/useI18n'
import type { CatProfile } from '../types'
import BottomSheet from './BottomSheet'
import CatFace from './CatFace'

interface CatSwitcherSheetProps {
  cats: CatProfile[]
  activeId: string
  onSelect: (id: string) => void
  onAdd: () => void
  onEdit: (id: string) => void
  onClose: () => void
}

/** Lista de gatos: se abre tocando el nombre del gato en el encabezado. */
export default function CatSwitcherSheet({ cats, activeId, onSelect, onAdd, onEdit, onClose }: CatSwitcherSheetProps) {
  const { t, tr } = useI18n()

  return (
    <BottomSheet title={t.cats.title} onClose={onClose}>
      <ul className="space-y-2">
        {cats.map((cat) => {
          const isActive = cat.id === activeId
          const personality = PERSONALITIES[cat.personality]
          return (
            <li key={cat.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelect(cat.id)}
                aria-current={isActive ? 'true' : undefined}
                className={`flex min-w-0 flex-1 items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left transition active:scale-[0.99] ${
                  isActive ? 'border-orange-500 bg-orange-50' : 'border-stone-200 bg-white'
                }`}
              >
                <CatFace mood={isActive ? 'greeting' : 'relaxed'} coat={cat.coat} animated={isActive} className="size-12 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-stone-900">{cat.name}</span>
                  <span className="block truncate text-sm text-stone-500">
                    {personality.emoji} {tr(personality.label)}
                  </span>
                </span>
                {isActive && (
                  <span className="text-lg text-orange-500" aria-label={t.cats.selected}>
                    ✓
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => onEdit(cat.id)}
                aria-label={t.cats.edit(cat.name)}
                className="shrink-0 rounded-full p-3 text-lg transition active:scale-95 active:bg-stone-100"
              >
                ✏️
              </button>
            </li>
          )
        })}
      </ul>

      <button
        type="button"
        onClick={onAdd}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-orange-300 py-3 font-semibold text-orange-700 transition active:scale-[0.98] active:bg-orange-50"
      >
        <span className="text-lg leading-none">+</span> {t.cats.add}
      </button>
    </BottomSheet>
  )
}
