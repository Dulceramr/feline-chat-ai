import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Graba un único archivo de audio continuo con MediaRecorder y expone un
 * AnalyserNode para dibujar la onda en vivo.
 *
 * error: null | 'unsupported' | 'denied' | 'unavailable'
 */
export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [analyser, setAnalyser] = useState(null)
  const [error, setError] = useState(null)

  const recorderRef = useRef(null)
  const streamRef = useRef(null)
  const audioCtxRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)

  const release = useCallback(() => {
    clearInterval(timerRef.current)
    streamRef.current?.getTracks().forEach((track) => track.stop())
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close()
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

    let stream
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
      setError(err?.name === 'NotAllowedError' ? 'denied' : 'unavailable')
      return false
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext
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

  /** Detiene la grabación y resuelve con el Blob de audio (o null). */
  const stop = useCallback(
    () =>
      new Promise((resolve) => {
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
