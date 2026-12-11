import { useCallback, useEffect, useRef, useState } from 'react'
import type { RecorderError } from '../types'

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext
  }
}

export interface AudioRecorder {
  isRecording: boolean
  /** Segundos transcurridos de la grabación actual. */
  elapsed: number
  /** Para dibujar la onda en vivo (null si no se está grabando). */
  analyser: AnalyserNode | null
  error: RecorderError | null
  start: () => Promise<boolean>
  /** Detiene la grabación y resuelve con el audio grabado (o null). */
  stop: () => Promise<Blob | null>
  clearError: () => void
}

/** Graba un único archivo de audio continuo con MediaRecorder. */
export function useAudioRecorder(): AudioRecorder {
  const [isRecording, setIsRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)
  const [error, setError] = useState<RecorderError | null>(null)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined)

  const release = useCallback(() => {
    clearInterval(timerRef.current)
    streamRef.current?.getTracks().forEach((track) => track.stop())
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      void audioCtxRef.current.close()
    }
    streamRef.current = null
    audioCtxRef.current = null
    recorderRef.current = null
    setAnalyser(null)
    setIsRecording(false)
  }, [])

  // Libera el micrófono si el componente se desmonta a mitad de grabación.
  useEffect(() => release, [release])

  const start = useCallback(async () => {
    setError(null)

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('unsupported')
      return false
    }

    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          // La supresión de ruido puede "limpiar" maullidos y ronroneos: la desactivamos.
          noiseSuppression: false,
          autoGainControl: true,
        },
      })
    } catch (err) {
      setError(err instanceof DOMException && err.name === 'NotAllowedError' ? 'denied' : 'unavailable')
      return false
    }

    const AudioCtx = window.AudioContext ?? window.webkitAudioContext
    const audioCtx = new AudioCtx()
    const source = audioCtx.createMediaStreamSource(stream)
    const analyserNode = audioCtx.createAnalyser()
    analyserNode.fftSize = 256
    analyserNode.smoothingTimeConstant = 0.75
    source.connect(analyserNode)

    // Sin mimeType explícito: cada navegador usa su formato nativo (webm en Chrome, mp4 en Safari).
    const recorder = new MediaRecorder(stream)
    chunksRef.current = []
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data)
    }
    recorder.start(250)

    streamRef.current = stream
    audioCtxRef.current = audioCtx
    recorderRef.current = recorder
    setAnalyser(analyserNode)
    setElapsed(0)
    setIsRecording(true)

    const startedAt = Date.now()
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000))
    }, 250)

    return true
  }, [])

  const stop = useCallback(
    () =>
      new Promise<Blob | null>((resolve) => {
        const recorder = recorderRef.current
        if (!recorder || recorder.state === 'inactive') {
          release()
          resolve(null)
          return
        }
        recorder.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' })
          chunksRef.current = []
          release()
          resolve(blob)
        }
        recorder.stop()
      }),
    [release],
  )

  const clearError = useCallback(() => setError(null), [])

  return { isRecording, elapsed, analyser, error, start, stop, clearError }
}
