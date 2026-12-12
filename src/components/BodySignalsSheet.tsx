import {
  BODY_PARTS,
  BODY_SIGNALS,
  SIGNALS_BY_PART,
  evaluateSignals,
  hasHealthSignal,
  isHealthSignal,
  isSignalConsistent,
  type BodyPart,
} from '../data/bodySignals'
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
  onOpenDictionary: () => void
  onClose: () => void
}

const PARTS = Object.keys(BODY_PARTS) as BodyPart[]

function SignalChip({ signal, selected, onToggle }: { signal: BodySignal; selected: boolean; onToggle: () => void }) {
  const info = BODY_SIGNALS[signal]
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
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
}

/**
 * Botón "+": el humano agrega detalles de lo que vio en el cuerpo del gato.
 * Sólo se ofrecen señales coherentes con el sonido (más las de salud, que
 * siempre están disponibles).
 */
export default function BodySignalsSheet({
  message,
  catName,
  onToggleSignal,
  onMoodChange,
  onOpenDictionary,
  onClose,
}: BodySignalsSheetProps) {
  const verdict = evaluateSignals(message)
  const mood = MOODS[message.mood]

  // Señales coherentes con el sonido; también las ya marcadas, para poder desmarcarlas.
  const visible = (signal: BodySignal) =>
    !isHealthSignal(signal) && (isSignalConsistent(signal, message.aiMood) || message.bodySignals.includes(signal))

  const partsWithSignals = PARTS.map((part) => ({ part, signals: SIGNALS_BY_PART[part].filter(visible) })).filter(
    (group) => group.signals.length > 0,
  )
  const healthSignals = PARTS.flatMap((part) => SIGNALS_BY_PART[part]).filter(isHealthSignal)

  return (
    <BottomSheet title={`¿Qué viste en ${catName}?`} onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-stone-500">
        Agrega detalles de lo que notaste mientras maullaba. Te mostramos las señales que encajan con este sonido.
      </p>

      <div className="space-y-4">
        {partsWithSignals.map(({ part, signals }) => (
          <section key={part}>
            <h3 className="mb-1.5 text-sm font-semibold text-stone-800">
              {BODY_PARTS[part].emoji} {BODY_PARTS[part].label}
            </h3>
            <div className="flex flex-wrap gap-2">
              {signals.map((signal) => (
                <SignalChip
                  key={signal}
                  signal={signal}
                  selected={message.bodySignals.includes(signal)}
                  onToggle={() => onToggleSignal(message.id, signal)}
                />
              ))}
            </div>
          </section>
        ))}

        {/* Salud: siempre disponible, porque los gatos esconden el dolor */}
        <section>
          <h3 className="mb-0.5 text-sm font-semibold text-stone-800">🩺 ¿Notaste algo raro?</h3>
          <p className="mb-1.5 text-[11px] text-stone-500">Los gatos esconden el dolor, incluso pueden ronronear. Estas señales no cambian la emoción.</p>
          <div className="flex flex-wrap gap-2">
            {healthSignals.map((signal) => (
              <SignalChip
                key={signal}
                signal={signal}
                selected={message.bodySignals.includes(signal)}
                onToggle={() => onToggleSignal(message.id, signal)}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Resultado: combina el sonido (IA) con lo que viste (cuerpo) */}
      <div className="mt-5 rounded-2xl bg-stone-50 p-3" aria-live="polite">
        {verdict.kind === 'none' && <p className="text-sm text-stone-500">Marca lo que viste para afinar la interpretación.</p>}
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
      </div>

      {hasHealthSignal(message.bodySignals) && <HealthNotice className="mt-3" />}

      <button type="button" onClick={onOpenDictionary} className="mt-4 w-full text-center text-sm font-medium text-orange-600 active:text-orange-800">
        📖 ¿Quieres saber qué significa cada señal? Abre el diccionario
      </button>

      <button
        type="button"
        onClick={onClose}
        className="mt-3 w-full rounded-2xl bg-orange-500 py-3.5 font-semibold text-white transition active:scale-[0.98]"
      >
        Listo
      </button>
    </BottomSheet>
  )
}
