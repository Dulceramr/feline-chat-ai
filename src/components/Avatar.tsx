import { useState } from 'react'
import { AVATARS } from '../data/catProfile'
import { useI18n } from '../i18n/useI18n'
import type { Sender } from '../types'

const FALLBACK: Record<Sender, string> = { cat: '🐱', human: '🙋' }

/** Avatar de DiceBear con un emoji de respaldo si la imagen no carga (p. ej. sin conexión). */
interface AvatarProps {
  sender: Sender
  className?: string
}

export default function Avatar({ sender, className = 'size-8' }: AvatarProps) {
  const { t } = useI18n()
  const [failed, setFailed] = useState(false)
  const label = sender === 'cat' ? t.chat.catAvatar : t.chat.yourAvatar

  if (failed) {
    return (
      <span
        role="img"
        aria-label={label}
        className={`flex shrink-0 items-center justify-center rounded-full bg-orange-100 ring-2 ring-white ${className}`}
      >
        {FALLBACK[sender]}
      </span>
    )
  }

  return (
    <img
      src={AVATARS[sender]}
      alt={label}
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-full bg-orange-100 ring-2 ring-white ${className}`}
    />
  )
}
