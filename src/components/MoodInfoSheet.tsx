import { FAMILIES, MOODS, confidenceLabel } from '../data/moods'
import type { CatMessage, Intensity, PitchContour } from '../types'
import BottomSheet from './BottomSheet'
import CatFace from './CatFace'
import HealthNotice from './HealthNotice'
import { BODY_SIGNALS, hasHealthSignal } from '../data/bodySignals'

const INTENSITY: Record<Intensity, { label: string; meaning: string }> = {
  low: { label: '🔈 Suave', meaning: 'Sonido bajito: suele ir con estados tranquilos.' },
  medium: { label: '🔉 Media', meaning: 'Volumen normal.' },
  high: { label: '🔊 Fuerte', meaning: 'Sonido fuerte: el gato está más agitado o insiste.' },
}

const PITCH: Record<PitchContour, { label: string; meaning: string }> = {
  rising: { label: '📈 El tono sube', meaning: 'Un tono que sube suele aparecer en situaciones amistosas.' },
  falling: { label: '📉 El tono baja', meaning: 'Un tono que baja suele aparecer en quejas o estrés.' },
  flat: { label: '➖ Tono parejo', meaning: 'Típico de ronroneos, gruñidos y castañeteos.' },
}

function Row({ label, meaning }: { label: string; meaning: string }) {
  return (
    <li className="flex gap-3 py-2">
      <span className="w-32 shrink-0 text-sm font-medium text-stone-800">{label}</span>
      <span className="text-sm text-stone-500">{meaning}</span>
    </li>
  )
}

/** Detalle de "por qué" la IA interpretó así un maullido (se abre con ⓘ). */
export default function MoodInfoSheet({ message, onClose }: { message: CatMessage; onClose: () => void }) {
  const mood = MOODS[message.mood]
  const aiMood = MOODS[message.aiMood]
  const family = FAMILIES[mood.family]
  const { durationSec, intensity, pitch } = message.acoustics

  return (
    <BottomSheet
      title={
        <>
          {mood.emoji} ¿Por qué “{mood.label}”?
        </>
      }
      onClose={onClose}
    >
      {(mood.family === 'health' || hasHealthSignal(message.bodySignals)) && <HealthNotice className="mb-4" />}

      <div className="mb-4 flex items-center gap-3">
        <CatFace mood={message.mood} className="size-16 shrink-0" />
        <div>
          <p className="text-sm text-stone-500">Sonido</p>
          <p className="text-xl font-semibold text-stone-800 italic">“{message.sound}”</p>
        </div>
      </div>

      <p className="text-sm font-semibold text-stone-800">🤖 Lo que escuchó la IA</p>
      <ul className="mb-3 divide-y divide-stone-100">
        <Row label={`⏱ ${durationSec.toFixed(1)} s`} meaning={durationSec >= 1.5 ? 'Sonido largo: suele ser una queja o una petición.' : 'Sonido corto.'} />
        <Row {...INTENSITY[intensity]} />
        <Row {...PITCH[pitch]} />
      </ul>

      <p className="mb-4 rounded-xl bg-stone-50 px-3 py-2.5 text-sm leading-snug text-stone-700">🔎 {message.signal}</p>

      {message.bodySignals.length > 0 && (
        <>
          <p className="text-sm font-semibold text-stone-800">👀 Lo que tú viste</p>
          <ul className="mb-4 divide-y divide-stone-100">
            {message.bodySignals.map((signal) => (
              <Row key={signal} label={`${BODY_SIGNALS[signal].emoji} ${BODY_SIGNALS[signal].label}`} meaning={BODY_SIGNALS[signal].hint} />
            ))}
          </ul>
        </>
      )}

      <dl className="mb-4 space-y-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-stone-500">Familia</dt>
          <dd className="text-right font-medium text-stone-800">
            {family.emoji} {family.label} <span className="font-normal text-stone-500">· {family.description}</span>
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-stone-500">La IA dijo</dt>
          <dd className="text-right font-medium text-stone-800">
            {aiMood.emoji} {aiMood.label}{' '}
            <span className="font-normal text-stone-500">
              ({Math.round(message.confidence * 100)}%, {confidenceLabel(message.confidence)})
            </span>
          </dd>
        </div>
        {message.corrected && (
          <div className="flex justify-between gap-3">
            <dt className="text-stone-500">Tú lo ajustaste a</dt>
            <dd className="text-right font-medium text-emerald-700">
              ✓ {mood.emoji} {mood.label}
            </dd>
          </div>
        )}
      </dl>

      <p className="text-xs leading-snug text-stone-400">
        Al ajustar, solo puedes elegir emociones parecidas a lo que detectó la IA. Es una interpretación
        lúdica basada en investigación sobre vocalizaciones felinas, no una traducción literal.
      </p>
    </BottomSheet>
  )
}
