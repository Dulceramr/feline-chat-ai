import Waveform from './Waveform'
import { MicIcon, StopIcon } from './Icons'
import type { AppError, Phase } from '../types'

const formatDuration = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

const ERROR_TEXT: Record<AppError, string> = {
  denied: 'Necesito permiso para usar el micrófono. Actívalo en los ajustes del navegador.',
  unavailable: 'No encontré un micrófono disponible.',
  unsupported: 'Este navegador no permite grabar audio.',
  translation: 'Algo salió mal al analizar el audio. Inténtalo de nuevo.',
}

/**
 * Barra inferior. Fases:
 *  idle      → botón "Start Recording"
 *  recording → onda + temporizador + "Stop & Translate"
 *  analyzing → "Analizando audio con IA..."
 *  playing   → la conversación se está mostrando
 */
interface RecorderBarProps {
  phase: Phase
  elapsed: number
  analyser: AnalyserNode | null
  error: AppError | null
  onStart: () => void
  onStop: () => void
  onDemo: () => void
}

export default function RecorderBar({ phase, elapsed, analyser, error, onStart, onStop, onDemo }: RecorderBarProps) {
  return (
    <footer className="border-t border-stone-200 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
      <div className="mx-auto w-full max-w-md">
      {phase === 'recording' && (
        <div className="animate-fade-in">
          <div className="mb-2 flex items-center gap-3">
            <span className="relative flex size-3 shrink-0">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex size-3 rounded-full bg-red-500" />
            </span>
            <span className="w-10 font-mono text-sm tabular-nums text-stone-600">
              {formatDuration(elapsed)}
            </span>
            <Waveform analyser={analyser} className="flex-1" />
          </div>
          <button
            type="button"
            onClick={onStop}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 py-3.5 font-semibold text-white shadow-lg transition active:scale-[0.98]"
          >
            <StopIcon className="size-5" />
            Stop &amp; Translate
          </button>
        </div>
      )}

      {phase === 'analyzing' && (
        <div className="flex animate-fade-in items-center justify-center gap-3 py-3.5" role="status">
          <span className="size-5 animate-spin rounded-full border-2 border-orange-200 border-t-orange-500" />
          <span className="font-medium text-stone-600">Analizando audio con IA...</span>
        </div>
      )}

      {phase === 'playing' && (
        <div className="flex animate-fade-in items-center justify-center gap-2 py-3.5 text-sm text-stone-500" role="status">
          🐾 Traduciendo la conversación...
        </div>
      )}

      {phase === 'idle' && (
        <div className="animate-fade-in">
          {error && (
            <div className="mb-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
              <p>{ERROR_TEXT[error]}</p>
              {error !== 'translation' && (
                <button type="button" onClick={onDemo} className="mt-1 font-semibold underline">
                  Probar con audio simulado
                </button>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={onStart}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 py-3.5 font-semibold text-white shadow-lg shadow-orange-500/30 transition active:scale-[0.98] active:bg-orange-600"
          >
            <MicIcon className="size-5" />
            Start Recording
          </button>
        </div>
      )}
      </div>
    </footer>
  )
}
