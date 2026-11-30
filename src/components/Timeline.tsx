import { useEffect, useRef } from 'react'
import { EventCard } from './EventCard'
import type { PersonalEvent, SocialEvent } from '../types'

type Props = {
  side: 'personal' | 'social'
  events: PersonalEvent[] | SocialEvent[]
  selectedId?: string
  relatedIds?: string[]
  available: boolean
  connectedIds: string[]
  nodeRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>
  onOpen: (event: PersonalEvent | SocialEvent) => void
  onReachEnd?: () => void
}

export function Timeline({ side, events, selectedId, relatedIds = [], available, connectedIds, nodeRefs, onOpen, onReachEnd }: Props) {
  const terminalTitle = useRef<HTMLHeadingElement>(null)
  const personal = side === 'personal'

  useEffect(() => {
    const heading = terminalTitle.current
    if (!heading || !onReachEnd) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.8) {
        onReachEnd()
        observer.disconnect()
      }
    }, { rootMargin: '-60px 0px 0px', threshold: 0.8 })
    observer.observe(heading)
    return () => observer.disconnect()
  }, [onReachEnd])

  return (
    <section
      id={personal ? 'personal-timeline' : undefined}
      tabIndex={available ? 0 : undefined}
      className={`timeline ${side} ${!available ? 'is-veiled' : ''}`}
      aria-label={personal ? '她的时间线' : '社会仍在继续的时间线'}
    >
      <div className="timeline-track" inert={!available}>
        {events.map(event => (
          <EventCard
            key={event.id}
            event={event}
            side={side}
            active={selectedId === event.id}
            related={relatedIds.includes(event.id)}
            disabled={!available}
            connected={connectedIds.includes(event.id)}
            onClick={() => onOpen(event)}
            setNodeRef={el => { nodeRefs.current[event.id] = el }}
          />
        ))}
        {personal && (
          <article className="terminal-node" tabIndex={0}>
            <span>终止节点</span>
            <h3 ref={terminalTitle}>个人时间到此结束。</h3>
            <p>之后，社会仍在讨论、反思和改变。<br />但这些后来发生的事情，她已无法亲身经历。</p>
            <div className="terminal-line" />
          </article>
        )}
      </div>
      {!personal && <div className="veil" aria-hidden="true"><p>后来仍在远处<br />尚未被阅读</p></div>}
    </section>
  )
}
