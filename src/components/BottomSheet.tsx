import { useEffect, useId, type ReactNode } from 'react'
import { CloseIcon } from './Icons'
import { useI18n } from '../i18n/useI18n'

interface BottomSheetProps {
  title: ReactNode
  onClose: () => void
  children: ReactNode
}

/** Hoja que sube desde abajo, como en las apps nativas. Se cierra con ✕, Escape o tocando fuera. */
export default function BottomSheet({ title, onClose, children }: BottomSheetProps) {
  const { t } = useI18n()
  const titleId = useId()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="absolute inset-0 z-20 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button
        type="button"
        aria-label={t.common.close}
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-stone-900/40"
      />
      <div className="relative max-h-[85%] w-full animate-slide-up overflow-y-auto rounded-t-3xl bg-white px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:max-w-lg sm:rounded-3xl sm:pb-5">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-stone-200 sm:hidden" />
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-lg font-bold text-stone-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="shrink-0 rounded-full p-1.5 text-stone-500 active:bg-stone-100"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
