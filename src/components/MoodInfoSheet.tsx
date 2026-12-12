import { FAMILIES, MOODS, confidenceLevel } from '../data/moods'
import { catSound } from '../data/catVoice'
import { useI18n } from '../i18n/useI18n'
import type { CatMessage } from '../types'
import BottomSheet from './BottomSheet'
import CatFace from './CatFace'
import HealthNotice from './HealthNotice'
import { BODY_SIGNALS, hasHealthSignal } from '../data/bodySignals'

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
  const { t, tr } = useI18n()
  const mood = MOODS[message.mood]
  const sound = catSound(message.aiMood, message.soundIndex)
  const aiMood = MOODS[message.aiMood]
  const family = FAMILIES[mood.family]
  const { durationSec, intensity, pitch } = message.acoustics

  return (
    <BottomSheet
      title={
        <>
          {mood.emoji} {t.info.title(tr(mood.label))}
        </>
      }
      onClose={onClose}
    >
      {(mood.family === 'health' || hasHealthSignal(message.bodySignals)) && <HealthNotice className="mb-4" />}

      <div className="mb-4 flex items-center gap-3">
        <CatFace mood={message.mood} className="size-16 shrink-0" />
        <div>
          <p className="text-sm text-stone-500">{t.info.sound}</p>
          <p className="text-xl font-semibold text-stone-800 italic">“{tr(sound.sound)}”</p>
        </div>
      </div>

      <p className="text-sm font-semibold text-stone-800">{t.info.aiHeard}</p>
      <ul className="mb-3 divide-y divide-stone-100">
        <Row label={`⏱ ${durationSec.toFixed(1)} s`} meaning={durationSec >= 1.5 ? t.info.longSound : t.info.shortSound} />
        <Row {...t.info.intensity[intensity]} />
        <Row {...t.info.pitch[pitch]} />
      </ul>

      <p className="mb-4 rounded-xl bg-stone-50 px-3 py-2.5 text-sm leading-snug text-stone-700">🔎 {tr(sound.signal)}</p>

      {message.bodySignals.length > 0 && (
        <>
          <p className="text-sm font-semibold text-stone-800">{t.info.youSaw}</p>
          <ul className="mb-4 divide-y divide-stone-100">
            {message.bodySignals.map((signal) => (
              <Row key={signal} label={`${BODY_SIGNALS[signal].emoji} ${tr(BODY_SIGNALS[signal].label)}`} meaning={tr(BODY_SIGNALS[signal].hint)} />
            ))}
          </ul>
        </>
      )}

      <dl className="mb-4 space-y-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-stone-500">{t.info.family}</dt>
          <dd className="text-right font-medium text-stone-800">
            {family.emoji} {tr(family.label)} <span className="font-normal text-stone-500">· {tr(family.description)}</span>
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-stone-500">{t.info.aiSaid}</dt>
          <dd className="text-right font-medium text-stone-800">
            {aiMood.emoji} {tr(aiMood.label)}{' '}
            <span className="font-normal text-stone-500">
              ({Math.round(message.confidence * 100)}%, {t.info.confidence[confidenceLevel(message.confidence)]})
            </span>
          </dd>
        </div>
        {message.corrected && (
          <div className="flex justify-between gap-3">
            <dt className="text-stone-500">{t.info.youAdjusted}</dt>
            <dd className="text-right font-medium text-emerald-700">
              ✓ {mood.emoji} {tr(mood.label)}
            </dd>
          </div>
        )}
      </dl>

      <p className="text-xs leading-snug text-stone-400">
        {t.info.footnote}
      </p>
    </BottomSheet>
  )
}
