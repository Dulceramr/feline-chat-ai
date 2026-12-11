/** Aviso de salud: siempre visible y prudente. La app no diagnostica. */
export default function HealthNotice({ className = '' }: { className?: string }) {
  return (
    <p className={`rounded-xl bg-teal-50 px-3 py-2 text-[13px] leading-snug text-teal-900 ring-1 ring-teal-200 ${className}`}>
      🩺 Si este sonido es nuevo para ti o se repite, vale la pena consultarlo con tu veterinario.
      <span className="mt-0.5 block text-[11px] text-teal-700">Esta app no diagnostica.</span>
    </p>
  )
}
