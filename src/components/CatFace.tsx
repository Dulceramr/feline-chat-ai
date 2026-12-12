import { useContext, useId, type CSSProperties } from 'react'
import { COATS, type CoatPalette } from '../data/catProfile'
import type { Coat, Mood } from '../types'
import { CoatContext } from './coatContext'

// Cara de gato dibujada en SVG. Cada emoción usa señales reales del lenguaje
// corporal felino: orejas, pupilas, párpados, bigotes y boca.

type Ears = 'forward' | 'side' | 'back'
type Mouth = 'smile' | 'neutral' | 'frown' | 'meow' | 'chatter' | 'hiss'
type Whiskers = 'forward' | 'relaxed' | 'back'
type Motion = 'bounce' | 'sway' | 'breathe' | 'tremble' | 'shake' | 'tilt' | 'droop' | 'none'

interface FaceConfig {
  ears: Ears
  /** Ancho de la pupila: 1.2 (rendija) a 6.5 (muy dilatada). */
  pupil: number
  /** Cuánto bajan los párpados: 0 (abiertos) a 1 (cerrados). */
  lid: number
  /** Inclinación de los párpados: + enojado (ceño), − triste. */
  lidTilt: number
  mouth: Mouth
  whiskers: Whiskers
  motion: Motion
  blush?: boolean
  tear?: boolean
  sweat?: boolean
}

const FACES: Record<Mood, FaceConfig> = {
  // Social: orejas adelante, ojos tranquilos
  greeting: { ears: 'forward', pupil: 3, lid: 0, lidTilt: 0, mouth: 'meow', whiskers: 'relaxed', motion: 'bounce' },
  affectionate: { ears: 'forward', pupil: 3, lid: 0.5, lidTilt: 0, mouth: 'smile', whiskers: 'relaxed', motion: 'sway', blush: true },
  relaxed: { ears: 'forward', pupil: 1.6, lid: 0.55, lidTilt: 0, mouth: 'smile', whiskers: 'relaxed', motion: 'breathe' },
  // Juego y caza: pupilas grandes, bigotes adelante
  playful: { ears: 'forward', pupil: 6, lid: 0, lidTilt: 0, mouth: 'smile', whiskers: 'forward', motion: 'bounce' },
  hunter: { ears: 'forward', pupil: 6.5, lid: 0.15, lidTilt: 0, mouth: 'chatter', whiskers: 'forward', motion: 'tremble' },
  curious: { ears: 'forward', pupil: 4.5, lid: 0, lidTilt: 0, mouth: 'neutral', whiskers: 'forward', motion: 'tilt' },
  // Peticiones: boca abierta maullando
  hungry: { ears: 'forward', pupil: 4, lid: 0, lidTilt: 0, mouth: 'meow', whiskers: 'relaxed', motion: 'bounce' },
  attention: { ears: 'forward', pupil: 4, lid: 0, lidTilt: 0, mouth: 'meow', whiskers: 'forward', motion: 'bounce' },
  door: { ears: 'forward', pupil: 3.5, lid: 0, lidTilt: 0, mouth: 'meow', whiskers: 'relaxed', motion: 'tilt' },
  // Malestar: orejas de lado
  stressed: { ears: 'side', pupil: 5.5, lid: 0, lidTilt: -10, mouth: 'frown', whiskers: 'back', motion: 'tremble', sweat: true },
  frustrated: { ears: 'side', pupil: 2.2, lid: 0.35, lidTilt: 24, mouth: 'frown', whiskers: 'relaxed', motion: 'shake' },
  lonely: { ears: 'side', pupil: 4.5, lid: 0.2, lidTilt: -18, mouth: 'frown', whiskers: 'relaxed', motion: 'droop', tear: true },
  // Defensivo: orejas atrás, bigotes atrás
  annoyed: { ears: 'side', pupil: 1.6, lid: 0.42, lidTilt: 26, mouth: 'neutral', whiskers: 'back', motion: 'shake' },
  scared: { ears: 'back', pupil: 6.5, lid: 0, lidTilt: -8, mouth: 'hiss', whiskers: 'back', motion: 'tremble' },
  threatening: { ears: 'back', pupil: 2, lid: 0.42, lidTilt: 30, mouth: 'hiss', whiskers: 'back', motion: 'shake' },
  // Salud (Feline Grimace Scale): ojos entrecerrados, orejas separadas, bigotes rectos
  discomfort: { ears: 'side', pupil: 3, lid: 0.5, lidTilt: -6, mouth: 'neutral', whiskers: 'relaxed', motion: 'breathe' },
}

const EAR_TRANSFORM: Record<Ears, string> = {
  forward: 'rotate(0deg) scale(1)',
  side: 'rotate(-35deg) scale(0.95)',
  // Aplastadas: giradas hacia atrás y más cortas.
  back: 'rotate(-78deg) scale(0.78)',
}
const WHISKER_ROTATION: Record<Whiskers, number> = { forward: 12, relaxed: 0, back: -18 }


/** Transforma un elemento SVG alrededor de un punto (en unidades del viewBox). */
const around = (x: number, y: number, transform: string): CSSProperties => ({
  transform,
  transformOrigin: `${x}px ${y}px`,
  transformBox: 'view-box',
  transition: 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
})

function Ear({ ears, coat, fill }: { ears: Ears; coat: CoatPalette; fill: string }) {
  return (
    <g style={around(28, 36, EAR_TRANSFORM[ears])}>
      <path d="M14 46 L42 26 L13 6 Z" fill={fill} stroke={coat.dark} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M19 40 L36 29 L18 14 Z" fill="#f6a5b4" />
    </g>
  )
}

function Whiskers({ whiskers, line }: { whiskers: Whiskers; line: string }) {
  return (
    <g style={around(30, 68, `rotate(${WHISKER_ROTATION[whiskers]}deg)`)} stroke={line} strokeWidth="1" strokeLinecap="round" opacity="0.7">
      <path d="M30 66 L6 61" />
      <path d="M30 68.5 L5 68.5" />
      <path d="M30 71 L7 76" />
    </g>
  )
}

interface EyeProps {
  cx: number
  clipId: string
  config: FaceConfig
  coat: CoatPalette
  /** -1 para el ojo derecho (refleja la inclinación). */
  side: 1 | -1
  blinkDelay: string
}

function Eye({ cx, clipId, config, coat, side, blinkDelay }: EyeProps) {
  const cy = 54
  const lidStyle = (level: number): CSSProperties => ({
    transform: `rotate(${config.lidTilt * side}deg) scaleY(${level})`,
    transformOrigin: '50% 0',
    transformBox: 'fill-box',
    transition: 'transform 0.4s ease',
  })

  return (
    <g>
      <clipPath id={clipId}>
        <ellipse cx={cx} cy={cy} rx="8" ry="7.5" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <ellipse cx={cx} cy={cy} rx="8" ry="7.5" fill={coat.iris} />
        <ellipse
          cx={cx}
          cy={cy}
          rx="6.5"
          ry="6.8"
          fill="#1c1917"
          style={{ ...around(cx, cy, `scaleX(${config.pupil / 6.5})`), transition: 'transform 0.4s ease' }}
        />
        <circle cx={cx + 2.6} cy={cy - 3} r="1.7" fill="white" />
        {/* Párpado según la emoción */}
        <rect x={cx - 10} y={cy - 9} width="20" height="18" fill={coat.fur} style={lidStyle(config.lid)} />
        {/* Parpadeo ocasional */}
        <rect x={cx - 10} y={cy - 9} width="20" height="18" fill={coat.fur} className="cat-blink" style={{ animationDelay: blinkDelay }} />
      </g>
      {/* Contorno: se oculta durante el parpadeo y aparece la línea del ojo cerrado */}
      <ellipse cx={cx} cy={cy} rx="8" ry="7.5" fill="none" stroke={coat.line} strokeWidth="1.2" className="cat-blink-open" style={{ animationDelay: blinkDelay }} />
      <path
        d={`M${cx - 7.5} ${cy + 0.5} Q${cx} ${cy + 5} ${cx + 7.5} ${cy + 0.5}`}
        fill="none"
        stroke={coat.line}
        strokeWidth="1.4"
        strokeLinecap="round"
        className="cat-blink-closed"
        style={{ animationDelay: blinkDelay }}
      />
    </g>
  )
}

function MouthShape({ mouth, line }: { mouth: Mouth; line: string }) {
  const stroke = { stroke: line, strokeWidth: 1.4, strokeLinecap: 'round' as const, fill: 'none' }
  switch (mouth) {
    case 'smile':
      return <path d="M50 67.5 L50 70.5 M43 70 Q46.5 74.5 50 70.5 Q53.5 74.5 57 70" {...stroke} />
    case 'neutral':
      return <path d="M50 67.5 L50 71 M45 72.5 Q50 70.5 55 72.5" {...stroke} />
    case 'frown':
      return <path d="M50 67.5 L50 70.5 M44 75 Q50 69 56 75" {...stroke} />
    case 'meow':
      return (
        <g>
          <path d="M50 67.5 L50 69.5" {...stroke} />
          <ellipse cx="50" cy="74" rx="4.5" ry="5" fill="#5a2a1a" />
          <ellipse cx="50" cy="77" rx="2.8" ry="1.8" fill="#f08aa0" />
        </g>
      )
    case 'chatter':
      return (
        <g>
          <path d="M50 67.5 L50 70" {...stroke} />
          <ellipse cx="50" cy="72.5" rx="3" ry="2.4" fill="#5a2a1a" />
        </g>
      )
    case 'hiss':
      return (
        <g>
          <path d="M40 70.5 Q50 86 60 70.5 Q50 74.5 40 70.5 Z" fill="#5a2a1a" />
          <path d="M43.5 72 L45 76.5 L46.8 72.8 Z M56.5 72 L55 76.5 L53.2 72.8 Z" fill="white" />
        </g>
      )
  }
}

interface CatFaceProps {
  mood: Mood
  className?: string
  /** Con `false` se dibuja quieto (p. ej. si el usuario prefiere menos movimiento). */
  animated?: boolean
  /** Color de pelo; por defecto, el del gato activo. */
  coat?: Coat
}

export default function CatFace({ mood, className = 'size-14', animated = true, coat: coatProp }: CatFaceProps) {
  const activeCoat = useContext(CoatContext)
  const palette = COATS[coatProp ?? activeCoat]
  const config = FACES[mood]
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  // Retraso pseudoaleatorio y estable por instancia, para que no parpadeen todos a la vez.
  const blinkDelay = `${(id.length * 7 + id.charCodeAt(id.length - 1)) % 40 / 10}s`
  const motionClass = animated && config.motion !== 'none' ? `cat-motion-${config.motion}` : ''

  return (
    <svg viewBox="0 0 100 100" className={`overflow-visible ${className}`} aria-hidden="true">
      <g className={motionClass} style={{ transformOrigin: '50px 90px', transformBox: 'view-box' }}>
        {/* Orejas (la derecha es el reflejo de la izquierda) */}
        <Ear ears={config.ears} coat={palette} fill={palette.ears?.[0] ?? palette.fur} />
        <g transform="translate(100 0) scale(-1 1)">
          <Ear ears={config.ears} coat={palette} fill={palette.ears?.[1] ?? palette.fur} />
        </g>

        {/* Cabeza */}
        <clipPath id={`${id}-head`}>
          <ellipse cx="50" cy="57" rx="38" ry="33" />
        </clipPath>
        <ellipse cx="50" cy="57" rx="38" ry="33" fill={palette.fur} />
        {palette.patches && (
          <g clipPath={`url(#${id}-head)`}>
            {palette.patches.map((patch) => (
              <path key={patch.d} d={patch.d} fill={patch.color} />
            ))}
          </g>
        )}
        <ellipse cx="50" cy="57" rx="38" ry="33" fill="none" stroke={palette.dark} strokeWidth="1.5" />
        <path d="M44 27 L46 36 M50 25 L50 36 M56 27 L54 36" stroke={palette.dark} strokeWidth="2.6" strokeLinecap="round" />
        {palette.stripes && (
          <path
            d="M13 52 L24 54 M14 60 L24 60 M87 52 L76 54 M86 60 L76 60 M38 30 L40 36 M62 30 L60 36"
            stroke={palette.dark}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}
        <ellipse cx="44" cy="71" rx="8" ry="6" fill={palette.light} />
        <ellipse cx="56" cy="71" rx="8" ry="6" fill={palette.light} />

        <Eye cx={36} clipId={`${id}-l`} config={config} coat={palette} side={1} blinkDelay={blinkDelay} />
        <Eye cx={64} clipId={`${id}-r`} config={config} coat={palette} side={-1} blinkDelay={blinkDelay} />

        {config.blush && (
          <g fill="#f472b6" opacity="0.35">
            <ellipse cx="24" cy="66" rx="6" ry="3.5" />
            <ellipse cx="76" cy="66" rx="6" ry="3.5" />
          </g>
        )}
        {config.tear && <path d="M30 62 Q26.5 68 30 70 Q33.5 68 30 62 Z" fill="#7cc7f2" />}
        {config.sweat && <path d="M82 30 Q78.5 36 82 38 Q85.5 36 82 30 Z" fill="#7cc7f2" />}

        {/* Nariz, boca y bigotes */}
        <path d="M46.5 63.5 L53.5 63.5 L50 67.5 Z" fill="#f08aa0" stroke="#d46a82" strokeWidth="0.8" strokeLinejoin="round" />
        <MouthShape mouth={config.mouth} line={palette.line} />
        <Whiskers whiskers={config.whiskers} line={palette.line} />
        <g transform="translate(100 0) scale(-1 1)">
          <Whiskers whiskers={config.whiskers} line={palette.line} />
        </g>
      </g>
    </svg>
  )
}
