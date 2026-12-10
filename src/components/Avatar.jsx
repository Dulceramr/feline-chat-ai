import { useState } from 'react'
import { AVATARS } from '../data/catProfile'

const FALLBACK = { cat: '🐱', human: '🙋' }

/** Avatar de DiceBear con un emoji de respaldo si la imagen no carga (p. ej. sin conexión). */
export default function Avatar({ sender, className = 'size-8' }) {
  const [failed, setFailed] = useState(false)
  const label = sender === 'cat' ? 'Avatar del gato' : 'Tu avatar'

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
