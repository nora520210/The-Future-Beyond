import { useId } from 'react'
import type { ArchiveCard, ArchiveQuote } from '../types'

type Props = {
  event: ArchiveCard
  side?: 'personal' | 'social'
  active?: boolean
  related?: boolean
  connected?: boolean
  compact?: boolean
  onClick: () => void
  setNodeRef?: (element: HTMLButtonElement | null) => void
}

export function EventCard({ event, side, active, related, connected, compact, onClick, setNodeRef }: Props) {
  const titleId = useId()
  return (
    <button type="button" ref={setNodeRef} data-card-id={event.id}
      className={['event-card', side, active && 'is-active', related && 'is-related', connected && 'is-connected', compact && 'is-compact'].filter(Boolean).join(' ')}
      onClick={onClick} aria-haspopup="dialog" aria-labelledby={titleId}
      aria-describedby={related ? `${titleId}-action` : undefined}>
      {side && <span className="event-node" aria-hidden="true" />}
      <EventMeta event={event} />
      <span id={titleId} className="event-title">{event.title}</span>
      <span className="event-actor">{event.actor}</span>
      {event.id === 'H01' && <span className="event-text">女性执笔 · 历史规范</span>}
      {event.id === 'H03' && <span className="event-text">女性编纂的规范</span>}
      <span id={`${titleId}-action`} className="card-action">{related ? '对应候选 · 查看档案' : '查看档案'}</span>
      {connected && <span className="connection-mark">已留下一段对应</span>}
    </button>
  )
}

export function EventMeta({ event }: { event: ArchiveCard }) {
  return <span className="card-meta"><span>{event.date}</span><span className="card-id">{event.id}</span></span>
}

export function OriginalQuote({ quote }: { quote: ArchiveQuote }) {
  return (
    <figure className="archive-quote">
      <blockquote>{quote.text}</blockquote>
      <p>{quote.translationKind}：{quote.translation}</p>
      {quote.attribution && <figcaption>{quote.attribution}</figcaption>}
    </figure>
  )
}
