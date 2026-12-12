import { useI18n } from '../i18n/useI18n'

/** Aviso de salud: siempre visible y prudente. La app no diagnostica. */
export default function HealthNotice({ className = '' }: { className?: string }) {
  const { t } = useI18n()
  return (
    <p className={`rounded-xl bg-teal-50 px-3 py-2 text-[13px] leading-snug text-teal-900 ring-1 ring-teal-200 ${className}`}>
      {t.health.notice}
      <span className="mt-0.5 block text-[11px] text-teal-700">{t.health.disclaimer}</span>
    </p>
  )
}
