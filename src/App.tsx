import { useCallback, useMemo, useRef, useState } from 'react'
import { personalEvents, socialEvents } from './data/events'
import { Timeline } from './components/Timeline'
import { EventDetail } from './components/EventDetail'
import { ConnectionLayer } from './components/ConnectionLayer'
import { RelationPanel } from './components/RelationPanel'
import { ConstellationView } from './components/ConstellationView'
import type { Connection, PersonalEvent, SocialEvent } from './types'
import './styles.css'

export default function App() {
  const [entered, setEntered] = useState(false)
  const [futureVisible, setFutureVisible] = useState(false)
  const [detailEvent, setDetailEvent] = useState<PersonalEvent | SocialEvent>()
  const [selectedSocial, setSelectedSocial] = useState<string>()
  const [selectedConnection, setSelectedConnection] = useState<string>()
  const [connections, setConnections] = useState<Connection[]>([])
  const [showMap, setShowMap] = useState(false)
  const [residue, setResidue] = useState(0)
  const nodes = useRef<Record<string, HTMLButtonElement | null>>({})
  const lateZone = useRef<HTMLElement>(null)
  const revealFuture = useCallback(() => setFutureVisible(true), [])
  const related = socialEvents.find(event => event.id === selectedSocial)?.relatedPersonalIds ?? []
  const activeConnection = connections.find(c => c.id === selectedConnection && !c.removed) ?? connections.filter(c => !c.removed).at(-1)
  const addConnection = (personalId: string) => {
    if (!selectedSocial || !related.includes(personalId)) return
    const existing = connections.find(c => c.personalId === personalId && c.socialId === selectedSocial && !c.removed)
    if (existing) { setSelectedConnection(existing.id); return }
    const next = { id: `${personalId}-${selectedSocial}-${Date.now()}`, personalId, socialId: selectedSocial }
    setConnections(items => [...items, next]); setSelectedConnection(next.id)
  }
  const remove = () => { if (!activeConnection) return; setConnections(items => items.map(c => c.id === activeConnection.id ? { ...c, removed: true } : c)); setResidue(n => n + 1); setSelectedConnection(undefined) }
  const visibleConnections = useMemo(() => connections.filter(c => !c.removed), [connections])

  function selectSocial(event: SocialEvent) {
    setSelectedSocial(event.id)
    const firstRelated = personalEvents.find(personal => event.relatedPersonalIds.includes(personal.id))
    if (!firstRelated) return

    const target = nodes.current[firstRelated.id]
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'nearest' })
  }

  function detailAction(event: PersonalEvent | SocialEvent) {
    if ('relatedPersonalIds' in event) {
      return { label: '回看可能相关的过去', run: () => selectSocial(event) }
    }
    if (related.includes(event.id)) {
      return { label: '建立这段对应', run: () => addConnection(event.id) }
    }
  }

  if (!entered) return <main className="opening"><div className="opening-content"><p className="eyebrow">互动档案 / 01</p><h1>身后未来 <em>The Future After Death</em></h1><blockquote>世界或许终于有时间重新理解她们，<br />她们却再也没有时间生活在一个更加理解她们的世界里。</blockquote><button className="enter-button" onClick={() => setEntered(true)}>进入时间之间</button><p className="content-note">内容提示：本作品涉及死亡、网络暴力与性别化伤害；你可随时暂停或退出。</p></div></main>
  return <main className="experience">
    <a className="skip-link" href="#personal-timeline">跳至时间线</a>
    <header><span>她的时间</span><span>迟来的对应关系</span><span>社会仍在继续的时间</span></header>
    <section className="time-grid">
      <div className="time-column"><Timeline side="personal" events={personalEvents} available relatedIds={related} connectedIds={visibleConnections.map(c => c.personalId)} nodeRefs={nodes} onOpen={setDetailEvent} onReachEnd={futureVisible ? undefined : revealFuture} /></div>
      <aside className="late-zone" ref={lateZone}><RelationPanel connection={activeConnection} personal={personalEvents.find(e => e.id === activeConnection?.personalId)} social={socialEvents.find(e => e.id === activeConnection?.socialId)} onRemove={remove} />{residue > 0 && <i className="residue" aria-hidden="true" />}</aside>
      <div className="time-column"><Timeline side="social" events={socialEvents} available={futureVisible} selectedId={selectedSocial} connectedIds={visibleConnections.map(c => c.socialId)} nodeRefs={nodes} onOpen={setDetailEvent} /></div>
      <ConnectionLayer connections={visibleConnections} nodes={nodes} lateZone={lateZone} />
    </section>
    {!futureVisible && <p className="guidance">沿着左侧的时间继续阅读。</p>}
    {futureVisible && !selectedSocial && <p className="continuation" role="status">她的时间已经结束。<br />社会的时间仍在继续。</p>}
    {visibleConnections.length >= 2 && <button className="map-trigger" onClick={() => setShowMap(true)}>查看关系星图</button>}
    {showMap && <ConstellationView connections={visibleConnections} personal={personalEvents} social={socialEvents} onClose={() => setShowMap(false)} />}
    {detailEvent && <EventDetail event={detailEvent} action={detailAction(detailEvent)} onDismiss={() => setDetailEvent(undefined)} />}
    <footer><p>这些关联显示了后来的改变，<br />也保留了无法被改变的缺席。</p><div><button onClick={() => document.querySelector('.timeline.social')?.scrollTo({ top: 0, behavior: 'smooth' })}>查看仍在继续的问题</button><button onClick={() => document.querySelector('.timeline.personal')?.scrollTo({ top: 0, behavior: 'smooth' })}>重新回看时间</button></div></footer>
  </main>
}
