import { conversationTitle } from '../hooks/useConversations'
import { useI18n } from '../i18n/useI18n'
import { MOODS } from '../data/moods'
import type { CatMessage, Conversation, UserProfile } from '../types'
import HumanFace from './HumanFace'
import CatFace from './CatFace'
import { TrashIcon } from './Icons'

interface ConversationListProps {
  conversations: Conversation[]
  activeId: string
  catName: string
  /** Mientras se graba o se reproduce una conversación no se puede cambiar de chat. */
  disabled: boolean
  onNew: () => void
  onOpen: (id: string) => void
  onDelete: (id: string) => void
  onOpenDictionary: () => void
  user: UserProfile
  onOpenSettings: () => void
}

function lastCatMessage(conversation: Conversation): CatMessage | undefined {
  return conversation.messages.findLast((m): m is CatMessage => m.sender === 'cat')
}

/** Lista del historial: botón de nueva conversación + conversaciones guardadas. */
export default function ConversationList({
  conversations,
  activeId,
  catName,
  disabled,
  onNew,
  onOpen,
  onDelete,
  onOpenDictionary,
  user,
  onOpenSettings,
}: ConversationListProps) {
  const { t, tr, date } = useI18n()
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-lg font-bold text-stone-900">🐾 Feline Chat</p>
          {/* Tu avatar: abre Ajustes (perfil e idioma) */}
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.user.open}
            className="flex min-w-0 items-center gap-2 rounded-full py-1 pr-1 pl-3 text-sm font-medium text-stone-600 transition active:bg-stone-200"
          >
            <span className="truncate">{user.name ? t.user.greeting(user.name) : t.user.menu}</span>
            <HumanFace avatar={user.avatar} className="size-9 shrink-0" />
          </button>
        </div>
        <button
          type="button"
          onClick={onNew}
          disabled={disabled}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 py-3 font-semibold text-white transition active:scale-[0.98] disabled:opacity-40"
        >
          <span className="text-lg leading-none">+</span> {t.history.newConversation}
        </button>
        <button
          type="button"
          onClick={onOpenDictionary}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-50 py-2.5 font-semibold text-orange-700 ring-1 ring-orange-200 transition active:scale-[0.98]"
        >
          {t.history.dictionary}
        </button>
      </div>

      <p className="px-4 pb-1 text-xs font-semibold tracking-wide text-stone-400 uppercase">{t.history.title}</p>
      <div className="flex-1 overflow-y-auto px-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {conversations.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-stone-400">
            {t.history.empty(catName)}
          </p>
        ) : (
          <ul className="space-y-1">
            {conversations.map((conversation) => {
              const lastCat = lastCatMessage(conversation)
              const isActive = conversation.id === activeId
              const title = conversationTitle(conversation, t.history.untitled)
              return (
                <li key={conversation.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => onOpen(conversation.id)}
                    disabled={disabled && !isActive}
                    aria-current={isActive ? 'true' : undefined}
                    className={`flex w-full items-center gap-3 rounded-2xl py-2 pr-10 pl-2 text-left transition active:scale-[0.99] disabled:opacity-40 ${
                      isActive ? 'bg-orange-100' : 'active:bg-stone-100'
                    }`}
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-orange-50">
                      {lastCat ? <CatFace mood={lastCat.mood} className="size-10" animated={false} /> : '🐱'}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-stone-800">{title}</span>
                      <span className="block truncate text-xs text-stone-500">
                        {date(conversation.updatedAt)}
                        {lastCat && ` · ${tr(MOODS[lastCat.mood].label)}`}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(conversation.id)}
                    disabled={disabled}
                    aria-label={t.history.delete(title)}
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-2 text-stone-400 transition active:bg-stone-200 active:text-rose-600 disabled:opacity-30"
                  >
                    <TrashIcon className="size-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
