import { useEffect, useId, useRef } from 'react'
import type { PersonalEvent, SocialEvent } from '../types'
import { EventCopy, EventMeta } from './EventCard'

type Props = {
  event: PersonalEvent | SocialEvent
  action?: { label: string; run: () => void }
  onDismiss: () => void
}

export function EventDetail({ event, action, onDismiss }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function dismiss() {
    dialogRef.current?.close()
    onDismiss()
  }

  return (
    <dialog
      ref={dialogRef}
      className="event-detail"
      aria-labelledby={titleId}
      onCancel={e => { e.preventDefault(); dismiss() }}
      onClick={e => { if (e.target === e.currentTarget) dismiss() }}
    >
      <div className="event-detail-body">
        <div className="event-detail-top">
          <EventMeta event={event} />
          <button type="button" className="event-detail-close" onClick={dismiss}>关闭详情</button>
        </div>
        <h2 id={titleId}>{event.title}</h2>
        <EventCopy event={event} />
        {action && (
          <button type="button" className="event-detail-action" onClick={() => {
            dismiss()
            action.run()
          }}>
            {action.label}
          </button>
        )}
      </div>
    </dialog>
  )
}
