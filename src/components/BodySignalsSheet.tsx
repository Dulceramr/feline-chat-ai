import { BODY_PARTS, BODY_SIGNALS, SIGNALS_BY_PART, evaluateSignals, hasHealthSignal, type BodyPart } from '../data/bodySignals'
import { FAMILIES, MOODS } from '../data/moods'
import type { BodySignal, CatMessage, Mood } from '../types'
import BottomSheet from './BottomSheet'
import CatFace from './CatFace'
import HealthNotice from './HealthNotice'

interface BodySignalsSheetProps {
  message: CatMessage
  catName: string
  onToggleSignal: (id: string, signal: BodySignal) => void
  onMoodChange: (id: string, mood: Mood) => void
  onClose: () => void
}

const PARTS = Object.keys(BODY_PARTS) as BodyPart[]

/** Botón "+": el humano registra lo que vio en el cuerpo del gato. */
export default function BodySignalsSheet({ message, catName, onToggleSignal, onMoodChange, onClose }: BodySignalsSheetProps) {
  const verdict = evaluateSignals(message)
  const mood = MOODS[message.mood]

  return (
    <BottomSheet title={`¿Qué viste en ${catName}?`} onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-stone-500">
        Marca lo que notaste mientras maullaba. El cuerpo ayuda a interpretar mejor el sonido.
      </p>

      <div className="space-y-4">
        {PARTS.map((part) => (
          <section key={part}>
            <h3 className="mb-1.5 text-sm font-semibold text-stone-800">
              {BODY_PARTS[part].emoji} {BODY_PARTS[part].label}
            </h3>
            <div className="flex flex-wrap gap-2">
              {SIGNALS_BY_PART[part].map((signal) => {
                const info = BODY_SIGNALS[signal]
                const selected = message.bodySignals.includes(signal)
                return (
                  <button
                    key={signal}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onToggleSignal(message.id, signal)}
                    className={`rounded-2xl border-2 px-3 py-1.5 text-left transition active:scale-95 ${
                      selected ? 'border-orange-500 bg-orange-50' : 'border-stone-200 bg-white'
                    }`}
                  >
                    <span className="block text-sm font-medium text-stone-800">
                      {info.emoji} {info.label}
                    </span>
                    <span className="block text-[11px] text-stone-500">{info.hint}</span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Resultado: combina el sonido (IA) con lo que viste (cuerpo) */}
      <div className="mt-5 rounded-2xl bg-stone-50 p-3" aria-live="polite">
        {verdict.kind === 'none' && (
          <p className="text-sm text-stone-500">Aún no marcaste ninguna señal.</p>
        )}
        {verdict.kind === 'match' && (
          <div className="flex items-center gap-3">
            <CatFace mood={message.mood} className="size-12 shrink-0" />
            <p className="text-sm text-stone-700">
              ✅ <b>Coincide.</b> Lo que viste apoya que {catName} está <b>{mood.label.toLowerCase()}</b>.
            </p>
          </div>
        )}
        {verdict.kind === 'suggest' && (
          <div>
            <p className="mb-2 text-sm text-stone-700">
              💡 Lo que viste apunta más a <b>{FAMILIES[verdict.family].label}</b>. ¿Quieres ajustar?
            </p>
            <div className="flex flex-wrap gap-2">
              {verdict.moods.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onMoodChange(message.id, m)}
                  className="flex items-center gap-1.5 rounded-full bg-white py-1 pr-3 pl-1 text-sm font-medium text-stone-800 ring-1 ring-stone-200 transition active:scale-95"
                >
                  <CatFace mood={m} className="size-7" animated={false} />
                  {MOODS[m].label}
                </button>
              ))}
            </div>
          </div>
        )}
        {verdict.kind === 'mismatch' && (
          <p className="text-sm text-stone-700">
            🤔 El cuerpo y el sonido no coinciden. Los gatos a veces mezclan señales: obsérvalo con calma un rato más.
          </p>
        )}
      </div>

      {hasHealthSignal(message.bodySignals) && <HealthNotice className="mt-3" />}

      <button
        type="button"
        onClick={onClose}
        className="mt-5 w-full rounded-2xl bg-orange-500 py-3.5 font-semibold text-white transition active:scale-[0.98]"
      >
        Listo
      </button>
    </BottomSheet>
  )
}
