import { useId } from 'react'
import { AVATAR_BGS, HAIR_COLORS, SKIN_TONES } from '../data/userProfile'
import type { HairStyle, HumanAvatar } from '../types'

// Avatar de la persona, dibujado en SVG con el mismo estilo que las caritas de gato.

/** Pelo que va detrás de la cabeza (largo, rizado, coleta). */
function HairBack({ hair, color }: { hair: HairStyle; color: string }) {
  switch (hair) {
    case 'long':
      return <path d="M24 46 Q24 18 50 18 Q76 18 76 46 L78 86 Q50 92 22 86 Z" fill={color} />
    case 'curly':
      return (
        <g fill={color}>
          {[
            [26, 34], [36, 22], [50, 18], [64, 22], [74, 34], [78, 48], [22, 48], [24, 62], [76, 62],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="11" />
          ))}
        </g>
      )
    case 'ponytail':
      return <path d="M70 36 Q88 40 84 66 Q82 76 76 80 Q80 62 70 50 Z" fill={color} />
    default:
      return null
  }
}

/** Pelo que va encima de la frente. */
function HairFront({ hair, color }: { hair: HairStyle; color: string }) {
  switch (hair) {
    case 'short':
      return <path d="M27 46 Q26 20 50 20 Q74 20 73 46 Q66 32 52 31 Q38 30 27 46 Z" fill={color} />
    case 'long':
      return <path d="M27 50 Q26 21 50 21 Q74 21 73 50 Q70 34 58 30 Q48 38 30 40 Z" fill={color} />
    case 'curly':
      return (
        <g fill={color}>
          {[
            [34, 30], [44, 25], [56, 25], [66, 30], [30, 40], [70, 40],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="8" />
          ))}
        </g>
      )
    case 'bun':
      return (
        <g fill={color}>
          <circle cx="50" cy="14" r="10" />
          <path d="M27 46 Q26 21 50 21 Q74 21 73 46 Q64 30 50 30 Q36 30 27 46 Z" />
        </g>
      )
    case 'ponytail':
      return <path d="M27 46 Q26 21 50 21 Q74 21 73 46 Q62 30 48 31 Q36 33 27 46 Z" fill={color} />
    case 'bald':
      return null
  }
}

interface HumanFaceProps {
  avatar: HumanAvatar
  className?: string
}

export default function HumanFace({ avatar, className = 'size-10' }: HumanFaceProps) {
  const skin = SKIN_TONES[avatar.skin]
  const hair = HAIR_COLORS[avatar.hairColor].color
  const { bg, shirt } = AVATAR_BGS[avatar.bg]
  const line = '#3b2a20'
  const clipId = `${useId().replace(/[^a-zA-Z0-9_-]/g, '')}-circle`

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <circle cx="50" cy="50" r="50" fill={bg} />
        <HairBack hair={avatar.hair} color={hair} />
        {/* Cuello y playera */}
        <rect x="43" y="66" width="14" height="14" fill={skin} />
        <path d="M18 100 Q20 78 50 76 Q80 78 82 100 Z" fill={shirt} />
        <path d="M42 77 Q50 84 58 77" fill="none" stroke={skin} strokeWidth="3" strokeLinecap="round" />
        {/* Cabeza */}
        <circle cx="28" cy="50" r="5" fill={skin} />
        <circle cx="72" cy="50" r="5" fill={skin} />
        <ellipse cx="50" cy="47" rx="22" ry="24" fill={skin} />
        <HairFront hair={avatar.hair} color={hair} />
        {/* Cara */}
        <circle cx="42" cy="50" r="2.6" fill={line} />
        <circle cx="58" cy="50" r="2.6" fill={line} />
        <path d="M38.5 44 Q42 42 45.5 44 M54.5 44 Q58 42 61.5 44" fill="none" stroke={line} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        <path d="M44 59 Q50 64 56 59" fill="none" stroke={line} strokeWidth="1.8" strokeLinecap="round" />
        <g fill="#f472b6" opacity="0.25">
          <ellipse cx="35" cy="57" rx="4.5" ry="2.6" />
          <ellipse cx="65" cy="57" rx="4.5" ry="2.6" />
        </g>
        {avatar.glasses && (
          <g fill="none" stroke={line} strokeWidth="1.8">
            <circle cx="42" cy="50" r="6.5" fill="#ffffff" fillOpacity="0.25" />
            <circle cx="58" cy="50" r="6.5" fill="#ffffff" fillOpacity="0.25" />
            <path d="M48.5 50 L51.5 50 M35.5 49 L29 47 M64.5 49 L71 47" />
          </g>
        )}
      </g>
    </svg>
  )
}
