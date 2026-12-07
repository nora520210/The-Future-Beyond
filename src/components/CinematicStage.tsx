import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { createStageRenderer } from './stageRenderer'

const guides = [0, 1, 2, 3, 4]
const embers = Array.from({ length: 22 }, (_, index) => ({
  left: 8 + ((index * 37) % 85),
  top: 8 + ((index * 23) % 85),
  delay: -(index % 13),
  duration: 9 + (index % 6),
}))

export function RevealText({ text }: { text: string }) {
  return <span aria-hidden="true">
    {Array.from(text, (character, index) => (
      <span className="reveal-letter" key={index} style={{ animationDelay: `${index * 35}ms` }}>
        {character === ' ' ? '\u00a0' : character}
      </span>
    ))}
  </span>
}

export function CinematicStage({ chapter }: { chapter: number }) {
  const stage = useRef<HTMLDivElement>(null)
  const sculpture = useRef<HTMLCanvasElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const pointer = useRef<HTMLSpanElement>(null)
  const trail = useRef<HTMLSpanElement>(null)
  const chapterNumber = useRef(chapter)
  const refresh = useRef<() => void>(null)

  useEffect(() => {
    chapterNumber.current = chapter
    refresh.current?.()
  }, [chapter])

  useEffect(() => {
    const root = stage.current
    const canvas = sculpture.current
    const cursorLayer = cursor.current
    const cursorDot = pointer.current
    const cursorRing = trail.current
    if (!root || !canvas || !cursorLayer || !cursorDot || !cursorRing) return

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const desktopPointer = matchMedia('(hover: hover) and (pointer: fine)')
    let renderer = createStageRenderer(canvas)
    if (renderer) root.dataset.rendered = 'true'

    let frame = 0
    let lastDraw = 0
    let targetScroll = 0
    let easedScroll = 0
    let pointerX = 0
    let pointerY = 0
    let easedX = 0
    let easedY = 0
    let ringX = 0
    let ringY = 0
    let pointerVisible = false
    let needsResize = true
    let renderedScroll = -1
    let renderedX = 0
    let renderedY = 0

    function scheduleFrame() {
      if (!frame) frame = requestAnimationFrame(paint)
    }

    function scrollProgress(scroller: Element) {
      const available = scroller.scrollHeight - scroller.clientHeight
      return available > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / available)) : 0
    }

    function updateScroll(event?: Event) {
      const target = event?.target
      if (target instanceof Element && !target.matches('.timeline')) return
      const scroller = target instanceof Element ? target : document.scrollingElement
      const pageProgress = scroller ? scrollProgress(scroller) : 0
      const base = chapterNumber.current / 5
      targetScroll = Math.min(1, base + pageProgress * 0.15)
      root!.style.setProperty('--reading-progress', String(pageProgress))
      scheduleFrame()
    }

    function onPointer(event: PointerEvent) {
      if (motion.matches || !desktopPointer.matches || event.pointerType !== 'mouse') return
      if (event.target instanceof Element && event.target.closest('dialog')) {
        hidePointer()
        return
      }
      pointerX = event.clientX
      pointerY = event.clientY
      if (!pointerVisible) {
        ringX = pointerX
        ringY = pointerY
      }
      pointerVisible = true
      cursorLayer!.dataset.visible = 'true'
      const actionable = event.target instanceof Element && event.target.closest('button:not(:disabled), a, summary')
      cursorLayer!.dataset.actionable = String(!!actionable)
      cursorDot!.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`
      scheduleFrame()
    }

    function hidePointer() {
      pointerVisible = false
      cursorLayer!.dataset.visible = 'false'
      scheduleFrame()
    }

    function paint(time: number) {
      frame = 0
      if (document.hidden) return
      const animate = !motion.matches
      easedScroll = animate ? easedScroll + (targetScroll - easedScroll) * 0.11 : targetScroll
      const shift = animate && pointerVisible && chapterNumber.current === 0
      const x = shift ? (pointerX / window.innerWidth - 0.5) * 2 : 0
      const y = shift ? (pointerY / window.innerHeight - 0.5) * 2 : 0
      easedX = animate ? easedX + (x - easedX) * 0.14 : 0
      easedY = animate ? easedY + (y - easedY) * 0.14 : 0

      if (pointerVisible && animate) {
        ringX += (pointerX - ringX) * 0.23
        ringY += (pointerY - ringY) * 0.23
        cursorRing!.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`
      }

      const sculptureMoved = Math.abs(renderedScroll - easedScroll) > 0.002
        || Math.abs(renderedX - easedX) > 0.008 || Math.abs(renderedY - easedY) > 0.008
      if (renderer && (needsResize || (sculptureMoved && (!animate || time - lastDraw > 42)))) {
        if (needsResize) renderer.resize()
        needsResize = false
        lastDraw = time
        renderedScroll = easedScroll
        renderedX = easedX
        renderedY = easedY
        renderer.draw(animate ? time / 1000 : 0, easedScroll, easedX, easedY)
      }

      const sculptureInFlight = renderer && (sculptureMoved || Math.abs(targetScroll - easedScroll) > 0.002
        || Math.abs(x - easedX) > 0.008 || Math.abs(y - easedY) > 0.008)
      const ringInFlight = pointerVisible && (Math.abs(pointerX - ringX) > 0.3 || Math.abs(pointerY - ringY) > 0.3)
      if (animate && (sculptureInFlight || ringInFlight)) scheduleFrame()
    }

    function redraw() {
      updateScroll()
    }

    function onResize() {
      needsResize = true
      redraw()
    }

    function onMotionChange() {
      hidePointer()
      redraw()
    }

    function showStaticSculpture() {
      renderer = undefined
      delete root!.dataset.rendered
    }

    refresh.current = redraw
    canvas.addEventListener('webglcontextlost', showStaticSculpture)
    window.addEventListener('scroll', updateScroll, { capture: true, passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.documentElement.addEventListener('pointerleave', hidePointer)
    window.addEventListener('blur', hidePointer)
    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', redraw)
    motion.addEventListener('change', onMotionChange)
    desktopPointer.addEventListener('change', onMotionChange)
    redraw()

    return () => {
      refresh.current = null
      cancelAnimationFrame(frame)
      renderer?.dispose()
      delete root.dataset.rendered
      canvas.removeEventListener('webglcontextlost', showStaticSculpture)
      window.removeEventListener('scroll', updateScroll, true)
      window.removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', hidePointer)
      window.removeEventListener('blur', hidePointer)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', redraw)
      motion.removeEventListener('change', onMotionChange)
      desktopPointer.removeEventListener('change', onMotionChange)
    }
  }, [])

  return <>
    <div className="cinematic-stage" ref={stage} aria-hidden="true">
      <div className="ambient-metal" />
      <div className="stage-sculpture">
        <canvas ref={sculpture} />
      </div>
      <div className="stage-embers">
        {embers.map((ember, index) => (
          <span key={index} style={{
            left: `${ember.left}%`, top: `${ember.top}%`,
            '--ember-delay': `${ember.delay}s`, '--ember-duration': `${ember.duration}s`,
          } as CSSProperties} />
        ))}
      </div>
      <div className="stage-grid">
        {guides.map(index => (
          <span className="stage-guide" key={index} style={{ '--guide': index } as CSSProperties}>
            <i /><i />
          </span>
        ))}
      </div>
      <div className="stage-progress">
        {guides.map(index => (
          <span key={index} className={chapter > index + 1 ? 'is-past' : chapter === index + 1 ? 'is-current' : undefined} />
        ))}
      </div>
    </div>
    <div className="stage-cursor" ref={cursor} aria-hidden="true">
      <span className="cursor-point" ref={pointer} />
      <span className="cursor-trail" ref={trail} />
    </div>
  </>
}
