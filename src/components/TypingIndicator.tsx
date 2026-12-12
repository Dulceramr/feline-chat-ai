import Avatar from './Avatar'
import { useI18n } from '../i18n/useI18n'
import type { Sender } from '../types'

export default function TypingIndicator({ sender }: { sender: Sender }) {
  const { t } = useI18n()
  const isCat = sender === 'cat'

  return (
    <div className={`flex animate-fade-in items-end gap-2 ${isCat ? '' : 'flex-row-reverse'}`}>
      <Avatar sender={sender} />
      <div
        className={`flex items-center gap-1 rounded-2xl px-4 py-3 shadow-sm ${
          isCat ? 'rounded-bl-md bg-white' : 'rounded-br-md bg-orange-500'
        }`}
        role="status"
        aria-label={t.chat.typing}
      >
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className={`size-2 animate-bounce rounded-full ${isCat ? 'bg-stone-400' : 'bg-orange-100'}`}
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  )
}
