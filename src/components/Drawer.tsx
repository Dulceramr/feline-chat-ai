import { useEffect, type ReactNode } from 'react'
import { useI18n } from '../i18n/useI18n'

interface DrawerProps {
  onClose: () => void
  children: ReactNode
}

/** Menú lateral que entra desde la izquierda (en teléfonos y en iPad vertical). */
export default function Drawer({ onClose, children }: DrawerProps) {
  const { t } = useI18n()
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-30 lg:hidden" role="dialog" aria-modal="true" aria-label={t.app.menu}>
      <button type="button" aria-label={t.app.closeMenu} onClick={onClose} className="absolute inset-0 animate-fade-in bg-stone-900/40" />
      <nav className="absolute inset-y-0 left-0 w-[85%] max-w-sm animate-slide-in-left bg-white shadow-2xl">{children}</nav>
    </div>
  )
}
