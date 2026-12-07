import { useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { Connection } from '../types'

type Point = { x: number; y: number }
type Line = {
  id: string
  past?: Point
  later: Point
  pastBreak: Point
  laterBreak: Point
  showPast: boolean
  showLater: boolean
}

type Props = {
  connections: Connection[]
  nodes: RefObject<Record<string, HTMLButtonElement | null>>
  lateZone: RefObject<HTMLElement | null>
  blankSource?: string
  layoutKey: string
}

function centerInLayer(node: Element, layer: DOMRect): Point {
  const rect = node.getBoundingClientRect()
  return {
    x: rect.left + rect.width / 2 - layer.left,
    y: rect.top + rect.height / 2 - layer.top,
  }
}

function curve(from: Point, to: Point) {
  const middleX = (from.x + to.x) / 2
  return `M ${from.x} ${from.y} C ${middleX} ${from.y}, ${middleX} ${to.y}, ${to.x} ${to.y}`
}

export function ConnectionLayer({ connections, nodes, lateZone, blankSource, layoutKey }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [lines, setLines] = useState<Line[]>([])

  useLayoutEffect(() => {
    const svg = svgRef.current
    const zone = lateZone.current
    if (!svg || !zone || (!connections.length && !blankSource)) {
      setLines([])
      return
    }

    const anchors: { id: string; past?: Element; later: Element }[] = connections.flatMap(connection => {
      const past = nodes.current[connection.personalId]?.querySelector('.event-node')
      const later = nodes.current[connection.socialId]?.querySelector('.event-node')
      return past && later ? [{ id: connection.id, past, later }] : []
    })
    if (blankSource) {
      const later = nodes.current[blankSource]?.querySelector('.event-node')
      if (later) anchors.push({ id: `blank-${blankSource}`, later })
    }

    const measure = () => {
      const layer = svg.getBoundingClientRect()
      if (!layer.width || !layer.height) {
        setLines([])
        return
      }

      const gap = zone.getBoundingClientRect()
      const withinTimeline = (point: Point, node: Element) => {
        const bounds = node.closest('.timeline')?.getBoundingClientRect()
        return !!bounds && point.y >= bounds.top - layer.top && point.y <= bounds.bottom - layer.top
      }
      const clampY = (y: number) => Math.max(0, Math.min(layer.height, y))

      setLines(anchors.map(anchor => {
        const past = anchor.past && centerInLayer(anchor.past, layer)
        const later = centerInLayer(anchor.later, layer)
        const breakY = past ? (clampY(past.y) + clampY(later.y)) / 2 : clampY(later.y)
        return {
          id: anchor.id,
          past,
          later,
          pastBreak: { x: gap.left - layer.left - 3, y: breakY },
          laterBreak: { x: gap.right - layer.left + 8, y: breakY },
          showPast: !!past && !!anchor.past && withinTimeline(past, anchor.past),
          showLater: withinTimeline(later, anchor.later),
        }
      }))
    }

    let frame = 0
    function scheduleMeasure() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        measure()
      })
    }

    const resizeObserver = new ResizeObserver(scheduleMeasure)
    resizeObserver.observe(svg)
    resizeObserver.observe(zone)
    for (const anchor of anchors) {
      for (const node of [anchor.past, anchor.later]) {
        const track = node?.closest('.timeline-track')
        if (track) resizeObserver.observe(track)
      }
    }

    measure()
    window.addEventListener('scroll', scheduleMeasure, { capture: true, passive: true })
    return () => {
      window.removeEventListener('scroll', scheduleMeasure, true)
      resizeObserver.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [connections, lateZone, nodes, blankSource, layoutKey])

  return (
    <svg ref={svgRef} className="connection-layer" aria-hidden="true">
      {lines.map(line => (
        <g key={line.id}>
          <g visibility={line.showLater ? 'visible' : 'hidden'}>
            <path className="connection-path" pathLength={1} d={curve(line.later, line.laterBreak)} />
            <circle className="absence-dot" cx={line.laterBreak.x - 4} cy={line.laterBreak.y} r={2.5} />
          </g>
          {line.past && <path
            className="connection-path connection-echo"
            pathLength={1}
            visibility={line.showPast ? 'visible' : 'hidden'}
            d={curve(line.pastBreak, line.past)}
          />}
        </g>
      ))}
    </svg>
  )
}
