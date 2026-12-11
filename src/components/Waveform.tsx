import { useEffect, useRef } from 'react'

const BAR_COUNT = 36
const BAR_GAP = 3

/**
 * Onda de audio animada. Con `analyser` dibuja el micrófono real;
 * sin él (modo demo) dibuja una onda simulada.
 */
interface WaveformProps {
  analyser: AnalyserNode | null
  className?: string
}

export default function Waveform({ analyser, className = '' }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const data = analyser ? new Uint8Array(analyser.frequencyBinCount) : null
    let frame = 0

    const draw = (time: number) => {
      const dpr = window.devicePixelRatio || 1
      const { clientWidth: width, clientHeight: height } = canvas
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr
        canvas.height = height * dpr
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      if (analyser && data) analyser.getByteFrequencyData(data)

      const barWidth = (width - BAR_GAP * (BAR_COUNT - 1)) / BAR_COUNT
      ctx.fillStyle = '#f97316'

      for (let i = 0; i < BAR_COUNT; i++) {
        // Barras simétricas desde el centro, como una nota de voz.
        const distance = Math.abs(i - (BAR_COUNT - 1) / 2) / (BAR_COUNT / 2)
        let level
        if (data) {
          const bin = Math.floor(distance * data.length * 0.6)
          // Un leve "respiro" para que la onda se vea viva incluso en silencio.
          level = Math.max((data[bin] ?? 0) / 255, 0.12 + 0.08 * Math.sin(time / 250 + i * 0.5))
        } else {
          level = 0.35 + 0.3 * Math.sin(time / 180 + i * 0.6) * Math.cos(time / 420 + i * 0.25)
        }
        const barHeight = Math.max(4, level * height * (1 - distance * 0.35))
        const x = i * (barWidth + BAR_GAP)
        const y = (height - barHeight) / 2
        ctx.beginPath()
        ctx.roundRect(x, y, barWidth, barHeight, barWidth / 2)
        ctx.fill()
      }

      frame = requestAnimationFrame(draw)
    }

    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [analyser])

  return <canvas ref={canvasRef} className={`block h-10 w-full ${className}`} aria-hidden="true" />
}
