import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import type { ArchiveCard } from '../types'
import { EventMeta, OriginalQuote } from './EventCard'

type Props = {
  events: ArchiveCard[]
  heading?: string
  basis?: string
  onDismiss: () => void
  onBack?: () => void
  children?: ReactNode
}

export function EventDetail({ events, heading, basis, onDismiss, onBack, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()
  const headingText = heading ?? events[0].title

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  useEffect(() => {
    dialogRef.current?.scrollTo(0, 0)
    titleRef.current?.focus({ preventScroll: true })
  }, [headingText])

  function dismiss() {
    dialogRef.current?.close()
    onDismiss()
  }

  return (
    <dialog ref={dialogRef} className={`event-detail ${events.length > 1 ? 'is-comparison' : ''}`}
      aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); dismiss() }}
      onClick={event => { if (event.target === event.currentTarget) dismiss() }}>
      <div className="event-detail-body">
        <div className="event-detail-top">
          {onBack && <button className="event-detail-close" onClick={onBack}>返回原档案</button>}
          <button className="event-detail-close" onClick={dismiss}>关闭详情</button>
        </div>
        <h2 id={titleId} ref={titleRef} tabIndex={-1}>{headingText}</h2>
        {basis && <p className="comparison-basis">{basis}</p>}
        <div className="detail-materials">
          {events.map(event => <EventMaterial key={event.id} event={event} showTitle={events.length > 1} />)}
        </div>
        {children && <div className="detail-actions">{children}</div>}
      </div>
    </dialog>
  )
}

function EventMaterial({ event, showTitle }: { event: ArchiveCard; showTitle: boolean }) {
  return (
    <article className="archive-material" data-detail-id={event.id}>
      <EventMeta event={event} />
      {showTitle && <h3>{event.title}</h3>}
      <dl className="archive-metadata">
        <div><dt>主体</dt><dd>{event.actor}</dd></div>
        <div><dt>档案归属</dt><dd>{event.archive}</dd></div>
      </dl>
      {event.id === 'S06' && <p className="group-label">受访个体自述受到鼓舞</p>}
      {event.id === 'H08' ? (
        <>
          <details className="archive-disclosure">
            <summary>读创刊辞</summary>
            {event.quote && <OriginalQuote quote={event.quote} />}
          </details>
          <details className="archive-disclosure">
            <summary>看共同出版</summary>
            <p className="event-text">{event.body}</p>
          </details>
        </>
      ) : event.displaySections ? (
        event.displaySections.map(section => (
          <section key={section.label}>
            <h4>{section.label}</h4>
            <p className="event-text">{section.text}</p>
          </section>
        ))
      ) : (
        <>
          {event.quote && <OriginalQuote quote={event.quote} />}
          {event.body.split('\n').map(paragraph => <p key={paragraph} className="event-text">{paragraph}</p>)}
        </>
      )}
      <div className="archive-source"><h4>出处</h4><p>{event.source}</p></div>
    </article>
  )
}
