import { useState } from 'react'
import { ALL_BODY_SIGNALS, BODY_PARTS, BODY_SIGNALS, BODY_SIGNAL_DETAILS, isHealthSignal, type BodyPart } from '../data/bodySignals'
import { FAMILIES } from '../data/moods'
import BottomSheet from './BottomSheet'

const PARTS = Object.keys(BODY_PARTS) as BodyPart[]

/** Minúsculas y sin acentos, para buscar "pupila" o "PUPILAS" o "pupílas" por igual. */
const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Diccionario de lenguaje corporal felino: todas las señales, con más información. */
export default function BodyDictionarySheet({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [part, setPart] = useState<BodyPart | 'all'>('all')

  const q = normalize(query.trim())
  const results = ALL_BODY_SIGNALS.filter((signal) => {
    const info = BODY_SIGNALS[signal]
    const detail = BODY_SIGNAL_DETAILS[signal]
    if (part !== 'all' && info.part !== part) return false
    if (!q) return true
    return normalize(`${info.label} ${info.hint} ${detail.meaning} ${BODY_PARTS[info.part].label}`).includes(q)
  })

  return (
    <BottomSheet title="📖 Diccionario corporal" onClose={onClose}>
      <p className="-mt-2 mb-3 text-sm text-stone-500">
        Qué puede significar cada gesto de tu gato. Recuerda mirar el conjunto: una sola señal casi nunca lo dice todo.
      </p>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar: cola, orejas, miedo..."
        aria-label="Buscar en el diccionario"
        className="mb-3 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-base focus:border-orange-400 focus:ring-2 focus:ring-orange-200 focus:outline-none"
      />

      <div className="mb-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrar por parte del cuerpo">
        {(['all', ...PARTS] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={part === key}
            onClick={() => setPart(key)}
            className={`shrink-0 rounded-full px-3 py-1 text-sm font-medium transition active:scale-95 ${
              part === key ? 'bg-orange-500 text-white' : 'bg-stone-100 text-stone-700'
            }`}
          >
            {key === 'all' ? 'Todo' : `${BODY_PARTS[key].emoji} ${BODY_PARTS[key].label}`}
          </button>
        ))}
      </div>

      {results.length === 0 ? (
        <p className="py-6 text-center text-sm text-stone-400">No encontré señales con “{query}”.</p>
      ) : (
        <ul className="space-y-2">
          {results.map((signal) => {
            const info = BODY_SIGNALS[signal]
            const detail = BODY_SIGNAL_DETAILS[signal]
            return (
              <li key={signal}>
                <details className="group rounded-2xl border border-stone-200 bg-white open:border-orange-300 open:bg-orange-50/40">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-2.5 [&::-webkit-details-marker]:hidden">
                    <span className="text-2xl">{info.emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-stone-800">
                        {BODY_PARTS[info.part].label}: {info.label.toLowerCase()}
                      </span>
                      <span className="block text-xs text-stone-500">{info.hint}</span>
                    </span>
                    <span className="text-stone-400 transition group-open:rotate-180" aria-hidden="true">
                      ▾
                    </span>
                  </summary>
                  <div className="space-y-2 px-3 pb-3 text-sm leading-snug">
                    <p className="text-stone-700">{detail.meaning}</p>
                    <p className="text-stone-600">
                      <b className="font-semibold text-stone-700">⚠️ Ojo con el contexto:</b> {detail.context}
                    </p>
                    <p className="text-stone-600">
                      <b className="font-semibold text-stone-700">💡 Qué puedes hacer:</b> {detail.tip}
                    </p>
                    <div className="flex flex-wrap items-center gap-1 pt-1">
                      <span className="text-xs text-stone-500">Suele aparecer con:</span>
                      {info.families.map((family) => (
                        <span key={family} className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-700">
                          {FAMILIES[family].emoji} {FAMILIES[family].label}
                        </span>
                      ))}
                    </div>
                    {isHealthSignal(signal) && (
                      <p className="rounded-xl bg-teal-50 px-3 py-2 text-xs text-teal-900 ring-1 ring-teal-200">
                        🩺 Esta app no diagnostica. Ante la duda, consulta a tu veterinario.
                      </p>
                    )}
                  </div>
                </details>
              </li>
            )
          })}
        </ul>
      )}
    </BottomSheet>
  )
}
