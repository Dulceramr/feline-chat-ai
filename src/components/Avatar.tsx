import { useState } from 'react'
import { HUMAN_AVATAR } from '../data/catProfile'
import { useI18n } from '../i18n/useI18n'
import type { Coat, Sender } from '../types'
import CatFace from './CatFace'

interface AvatarProps {
  sender: Sender
  className?: string
  /** Sólo para el gato: color de pelo (por defecto, el del gato activo). */
  coat?: Coat
}

/**
 * Avatar del chat. El gato es su carita con su color de pelo, para reconocer
 * a cada gato de un vistazo. El humano usa DiceBear, con un emoji de respaldo
 * si la imagen no carga (p. ej. sin conexión).
 */
export default function Avatar({ sender, className = 'size-8', coat }: AvatarProps) {
  const { t } = useI18n()
  const [failed, setFailed] = useState(false)

  if (sender === 'cat') {
    return (
      <span
        role="img"
        aria-label={t.chat.catAvatar}
        className={`relative block shrink-0 rounded-full bg-orange-100 ring-2 ring-white ${className}`}
      >
        <CatFace mood="relaxed" animated={false} coat={coat} className="absolute inset-[10%] block size-[80%]" />
      </span>
    )
  }

  if (failed) {
    return (
      <span
        role="img"
        aria-label={t.chat.yourAvatar}
        className={`flex shrink-0 items-center justify-center rounded-full bg-orange-100 ring-2 ring-white ${className}`}
      >
        🙋
      </span>
    )
  }

  return (
    <img
      src={HUMAN_AVATAR}
      alt={t.chat.yourAvatar}
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-full bg-orange-100 ring-2 ring-white ${className}`}
    />
  )
}
