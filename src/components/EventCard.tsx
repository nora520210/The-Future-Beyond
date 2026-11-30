import { useId } from 'react'
import type { PersonalEvent, SocialEvent } from '../types'

type Props = {
  event: PersonalEvent | SocialEvent
  side: 'personal' | 'social'
  active?: boolean
  related?: boolean
  disabled?: boolean
  connected?: boolean
  onClick: () => void
  setNodeRef?: (element: HTMLButtonElement | null) => void
}

export function EventCard({ event, side, active, related, disabled, connected, onClick, setNodeRef }: Props) {
  const titleId = useId()
  return (
    <button
      type="button"
      ref={setNodeRef}
      className={`event-card ${side} ${active ? 'is-active' : ''} ${related ? 'is-related' : ''} ${connected ? 'is-connected' : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-haspopup="dialog"
      aria-labelledby={titleId}
      aria-describedby={related ? `${titleId}-action` : undefined}
    >
      <span className="event-node" aria-hidden="true" />
      <EventMeta event={event} />
      <span id={titleId} className="event-title">{event.title}</span>
      <EventCopy event={event} />
      <span id={`${titleId}-action`} className="card-action">{related ? '关联候选 · 查看详情' : '查看详情'}</span>
      {connected && <span className="connection-mark">已留下一段对应</span>}
    </button>
  )
}

export function EventMeta({ event }: { event: PersonalEvent | SocialEvent }) {
  return (
    <span className="card-meta">
      <span>{event.year}</span>
      <span className={`kind ${event.kind}`}>{event.kind}</span>
    </span>
  )
}

export function EventCopy({ event }: { event: PersonalEvent | SocialEvent }) {
  if ('happened' in event) {
    return (
      <span className="social-copy">
        <span className="event-text"><b>发生了什么</b>{event.happened}</span>
        <span className="event-text"><b>它试图回应什么</b>{event.response}</span>
        <span className="event-text"><b>仍未解决的问题</b>{event.unresolved}</span>
      </span>
    )
  }

  return (
    <>
      <span className="event-text">{event.description}</span>
      <span className="tags">{event.tags.map(tag => <i key={tag}>{tag}</i>)}</span>
    </>
  )
}
