import { useContext } from 'react'
import { useI18n } from '../i18n/useI18n'
import type { Coat, Sender } from '../types'
import CatFace from './CatFace'
import { HumanAvatarContext } from './coatContext'
import HumanFace from './HumanFace'

interface AvatarProps {
  sender: Sender
  className?: string
  /** Sólo para el gato: color de pelo (por defecto, el del gato activo). */
  coat?: Coat
}

/**
 * Avatar del chat, dibujado en SVG (funciona sin internet):
 * el gato es su carita con su color de pelo; la persona, el avatar que armó en Ajustes.
 */
export default function Avatar({ sender, className = 'size-8', coat }: AvatarProps) {
  const { t } = useI18n()
  const human = useContext(HumanAvatarContext)

  if (sender === 'cat') {
    return (
      <span role="img" aria-label={t.chat.catAvatar} className={`relative block shrink-0 rounded-full bg-orange-100 ring-2 ring-white ${className}`}>
        <CatFace mood="relaxed" animated={false} coat={coat} className="absolute inset-[10%] block size-[80%]" />
      </span>
    )
  }

  return (
    <span role="img" aria-label={t.chat.yourAvatar} className={`block shrink-0 rounded-full ring-2 ring-white ${className}`}>
      <HumanFace avatar={human} className="block size-full" />
    </span>
  )
}
