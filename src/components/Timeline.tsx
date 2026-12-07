import type { ReactNode, RefObject } from 'react'
import { EventCard } from './EventCard'
import type { ArchiveCard } from '../types'

type Entry = { card: ArchiveCard; companion?: ArchiveCard; sharedLabel?: string }

type Props = {
  side: 'personal' | 'social'
  entries: Entry[]
  available: boolean
  selectedId?: string
  relatedIds?: string[]
  connectedIds: string[]
  nodeRefs: RefObject<Record<string, HTMLButtonElement | null>>
  onOpen: (event: ArchiveCard) => void
  controls?: ReactNode
  terminal?: ReactNode
}

export function Timeline({ side, entries, available, selectedId, relatedIds = [], connectedIds, nodeRefs, onOpen, controls, terminal }: Props) {
  const personal = side === 'personal'
  const title = personal ? '她的时间' : '社会仍在继续的时间'

  function renderCard(event: ArchiveCard, compact = false) {
    return <EventCard key={event.id} event={event} side={side} compact={compact}
      active={selectedId === event.id} related={relatedIds.includes(event.id)} connected={connectedIds.includes(event.id)}
      onClick={() => onOpen(event)} setNodeRef={el => { nodeRefs.current[event.id] = el }} />
  }

  return (
    <div className="time-column">
      <h2 className="timeline-label">{title}</h2>
      <section id={personal ? 'personal-timeline' : 'social-timeline'} tabIndex={available ? 0 : undefined}
        className={`timeline ${side} ${available ? '' : 'is-veiled'}`} aria-label={title}>
        {available ? <>
          {controls}
          <div className="timeline-track">
            {entries.map(({ card, companion, sharedLabel }) => (
              <div className="timeline-entry" key={card.id}>
                {sharedLabel && <p className="group-label">{sharedLabel}</p>}
                {renderCard(card)}
                {companion && !sharedLabel && <p className="group-label media-label">同期外部材料</p>}
                {companion && renderCard(companion, !sharedLabel)}
              </div>
            ))}
            {terminal}
          </div>
        </> : <div className="future-curtain">
          <span aria-hidden="true" />
          <p>后来仍在远处。<br />可以在个人时间的终点展开。</p>
        </div>}
      </section>
    </div>
  )
}
