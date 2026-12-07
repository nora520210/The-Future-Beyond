import { useEffect, useRef, useState } from 'react'
import { cardById, events } from './data/events'
import { relatedCardId, relations, relationsFor } from './data/relations'
import { HistoricalChapter, PublicationChapter, FuturesChapter } from './components/ArchiveChapters'
import { Timeline } from './components/Timeline'
import { EventDetail } from './components/EventDetail'
import { ConnectionLayer } from './components/ConnectionLayer'
import { RelationPanel } from './components/RelationPanel'
import { ConstellationView } from './components/ConstellationView'
import { CinematicStage, RevealText } from './components/CinematicStage'
import type { ArchiveCard, Chapter, Connection, Relation } from './types'
import './styles.css'
import './cinematic.css'

const chapters = [
  { id: 1, title: '谁书写了女性？', english: 'Who Wrote Her?' },
  { id: 2, title: '女性如何回应书写？', english: 'Women Who Wrote Back' },
  { id: 3, title: '她的声音与选择', english: 'Her Voice, Her Choices' },
  { id: 4, title: '她离开之后，什么继续发生？', english: 'What Continued After Her?' },
  { id: 5, title: '未来仍在发生', english: 'Futures Still Being Made' },
] as const

function sortKey(card: ArchiveCard) {
  const date = card.sortDate ?? ''
  // Position year-only material in its year without assigning a month or day.
  return date.length === 4 ? `${date}-~` : date
}

function chronology(a: ArchiveCard, b: ArchiveCard) {
  const aKey = sortKey(a)
  const bKey = sortKey(b)
  return aKey === bKey ? 0 : aKey < bKey ? -1 : 1
}
const personalEntries = events.filter(card => card.placement === 'personal').sort(chronology).map(card => ({
  card,
  companion: card.id === 'S01' ? cardById.get('M01') : card.id === 'S02' ? cardById.get('M02') : undefined,
}))
const socialEntries = events.filter(card => card.chapter === 4 && card.placement !== 'background' && card.id !== 'M03')
  .sort(chronology).map(card => card.id === 'S06'
    ? { card, companion: cardById.get('M03'), sharedLabel: '同一场访谈 · 两份档案' }
    : { card })

const filters = [
  { id: 'all', label: '全部' },
  { id: 'responses', label: '雪莉相关回应' },
  { id: 'korea', label: '韩国其他女性行动' },
] as const

type Detail = { cards: ArchiveCard[]; heading?: string; basis?: string; back?: ArchiveCard }

export default function App() {
  const [chapter, setChapter] = useState<Chapter | 0>(0)
  const [futureVisible, setFutureVisible] = useState(false)
  const [filter, setFilter] = useState<(typeof filters)[number]['id']>('all')
  const [detail, setDetail] = useState<Detail>()
  const [selectedSocial, setSelectedSocial] = useState<string>()
  const [activeId, setActiveId] = useState<string>()
  const [connections, setConnections] = useState<Connection[]>([])
  const [blankSource, setBlankSource] = useState<string>()
  const [showMap, setShowMap] = useState(false)
  const [residue, setResidue] = useState(false)
  const [note, setNote] = useState('')
  const [finished, setFinished] = useState(false)
  const nodes = useRef<Record<string, HTMLButtonElement | null>>({})
  const lateZone = useRef<HTMLElement>(null)
  const chapterHeading = useRef<HTMLHeadingElement>(null)
  const revealFromTerminal = useRef(false)

  const current = chapters.find(item => item.id === chapter)
  const timelineChapter = chapter === 3 || chapter === 4
  const singleCard = detail?.cards.length === 1 ? detail.cards[0] : undefined
  const active = connections.find(connection => connection.id === activeId) ?? connections.at(-1)
  const activeRelation = relations.find(relation => relation.id === active?.id)
  const visibleSocial = socialEntries.filter(({ card }) => filter === 'all' || card.placement === filter)
  const related = selectedSocial ? timelineRelations(selectedSocial) : []
  const chapterNumber = current?.id ?? 0

  useEffect(() => {
    window.scrollTo(0, 0)
    chapterHeading.current?.focus({ preventScroll: true })
    if (chapter === 4 && revealFromTerminal.current) {
      revealFromTerminal.current = false
      if (window.matchMedia('(max-width: 760px)').matches) {
        const socialTimeline = document.getElementById('social-timeline')
        socialTimeline?.focus({ preventScroll: true })
        socialTimeline?.scrollIntoView({ block: 'start' })
      }
    }
  }, [chapter])

  function go(next: Chapter | 0) {
    setDetail(undefined)
    setShowMap(false)
    if (next === 4) setFutureVisible(true)
    setChapter(next)
  }

  function openCard(card: ArchiveCard) {
    setDetail({ cards: [card] })
  }

  function openComparison(cards: ArchiveCard[], heading: string, basis: string) {
    setDetail({ cards, heading, basis })
  }

  function compare(card: ArchiveCard, relation: Relation) {
    const other = cardById.get(relatedCardId(relation, card.id))!
    setDetail({
      cards: [card, other],
      heading: `${relation.type} · ${card.id} 与 ${other.id}`,
      basis: relation.basis,
      back: card,
    })
  }

  function chooseLater(card: ArchiveCard) {
    setDetail(undefined)
    setBlankSource(undefined)
    setSelectedSocial(card.id)
    const first = timelineRelations(card.id)[0]
    if (!first) return
    // The dialog restores its trigger focus as it closes. Move focus after that close.
    requestAnimationFrame(() => {
      const target = nodes.current[relatedCardId(first, card.id)]
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'nearest' })
    })
  }

  function showLateZone() {
    requestAnimationFrame(() => {
      lateZone.current?.focus({ preventScroll: true })
      if (window.matchMedia('(max-width: 760px)').matches) lateZone.current?.scrollIntoView({ block: 'start' })
    })
  }

  function connect(relation: Relation, past: ArchiveCard, laterId: string) {
    setDetail(undefined)
    setBlankSource(undefined)
    setSelectedSocial(laterId)
    setActiveId(relation.id)
    setConnections(current => current.some(connection => connection.id === relation.id)
      ? current : [...current, { id: relation.id, personalId: past.id, socialId: laterId }])
    showLateZone()
  }

  function attemptBlank(card: ArchiveCard) {
    setDetail(undefined)
    setSelectedSocial(card.id)
    setBlankSource(card.id)
    showLateZone()
  }

  function removeConnection() {
    if (!active) return
    setConnections(current => current.filter(connection => connection.id !== active.id))
    setResidue(true)
  }

  const heading = current && <div className="chapter-heading">
    <p>第 {current.id} 章</p>
    <h1 key={current.id} tabIndex={-1} ref={chapterHeading} aria-label={current.title}><RevealText text={current.title} /></h1>
    <span lang="en">{current.english}</span>
    {chapter === 4 && <a className="social-jump" href="#social-timeline">跳到社会时间</a>}
  </div>

  return <div className={`work-shell ${timelineChapter ? 'has-timelines' : ''}`} data-chapter={chapter}>
    <CinematicStage chapter={chapter} />
    {chapter === 0 ? (
      <main className="opening">
        <div className="opening-content">
          <h1 aria-label="身后未来 The Future After Death"><RevealText text="身后未来" /> <em lang="en">The Future After Death</em></h1>
          <blockquote>世界或许终于有时间重新理解她们，<br />她们却再也没有时间生活在一个更加理解她们的世界里。</blockquote>
          <button className="enter-button" onClick={() => go(1)}>进入时间之间</button>
          <p className="content-note">内容提示：本作品涉及死亡、网络暴力与性别化伤害。你可随时跳过材料或退出。</p>
          <ChapterDirectory chapter={chapter} onGo={go} />
        </div>
      </main>
    ) : (
      <nav className="story-nav" aria-label="章节导航">
        <span className="story-name">身后未来</span>
        <ChapterDirectory chapter={chapter} onGo={go} />
        <div className="nav-actions">
          {chapterNumber > 1 && <button onClick={() => go((chapterNumber - 1) as Chapter)}>上一章</button>}
          {chapterNumber < 5 && <button onClick={() => go((chapterNumber + 1) as Chapter)}>下一章</button>}
          <button onClick={() => go(0)}>退出体验</button>
        </div>
      </nav>
    )}

    {current && !timelineChapter && <main className="chapter-page" key={chapter}>
      {heading}
      {chapter === 1 && <HistoricalChapter onOpen={openCard} onCompare={openComparison} />}
      {chapter === 2 && <PublicationChapter onOpen={openCard} onNext={() => go(3)} />}
      {chapter === 5 && <FuturesChapter onOpen={openCard} note={note} finished={finished}
        onSubmit={value => { setNote(value); setFinished(true) }}
        onDelete={() => setNote('')} onSkip={() => setFinished(true)} onExit={() => go(0)} />}
    </main>}

    <main hidden={!timelineChapter} className="experience">
      {timelineChapter && heading}
      <div className="time-grid">
        <Timeline side="personal" entries={personalEntries} available nodeRefs={nodes}
          onOpen={openCard} relatedIds={related.map(relation => relatedCardId(relation, selectedSocial!))}
          connectedIds={connections.map(connection => connection.personalId)}
          terminal={<article className="terminal-node" tabIndex={0}>
            <span>2019 · 个人时间终点</span>
            <h3>个人时间到此结束。</h3>
            <p>之后，社会仍在讨论、反思和改变。<br />她已无法亲身经历这些后来发生的事。</p>
            {chapter === 3 && <button className="archive-button primary" onClick={() => {
              revealFromTerminal.current = true
              go(4)
            }}>查看后来发生的事</button>}
            <button className="quiet-button" onClick={() => openCard(cardById.get('S07')!)}>回看档案 S07 ·《致真理》</button>
            {selectedSocial && <button className="quiet-button" onClick={() => attemptBlank(cardById.get(selectedSocial)!)}>尝试接到终点之后</button>}
            <div className="terminal-line" aria-hidden="true" />
          </article>} />
        <aside className="late-zone" ref={lateZone} tabIndex={-1} aria-label="迟到区域">
          <RelationPanel relation={activeRelation}
            past={cardById.get(active?.personalId ?? '')} later={cardById.get(active?.socialId ?? '')}
            blank={cardById.get(blankSource ?? '')} choosing={related.length > 0} residue={residue}
            onRemove={removeConnection} onClearBlank={() => setBlankSource(undefined)} />
          {connections.length >= 2 && <button className="archive-button map-entry" onClick={() => setShowMap(true)}>查看关系星图</button>}
        </aside>
        <Timeline side="social" entries={visibleSocial} available={futureVisible} nodeRefs={nodes}
          selectedId={selectedSocial} onOpen={openCard} connectedIds={connections.map(connection => connection.socialId)}
          controls={<div className="social-controls">
            <div className="segmented" role="group" aria-label="社会材料分组">
              {filters.map(item => <button key={item.id} aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}</button>)}
            </div>
            <section className="historical-background" aria-label="回看历史背景">
              <p>回看历史背景 · 2018 年</p>
              <button className="quiet-button" data-card-id="K01" onClick={() => openCard(cardById.get('K01')!)}>K01 · 惠化站反偷拍集会</button>
            </section>
          </div>} />
        <ConnectionLayer connections={connections} nodes={nodes} lateZone={lateZone} blankSource={blankSource} layoutKey={`${chapter}-${filter}`} />
      </div>
    </main>

    {showMap && <ConstellationView connections={connections} onClose={() => setShowMap(false)} />}
    {detail && <EventDetail events={detail.cards} heading={detail.heading} basis={detail.basis}
      onDismiss={() => setDetail(undefined)} onBack={detail.back ? () => openCard(detail.back!) : undefined}>
      {singleCard && <CardRelationActions card={singleCard} timelineChapter={timelineChapter && futureVisible}
        selectedSocial={selectedSocial} onCompare={relation => compare(singleCard, relation)}
        onChoose={() => chooseLater(singleCard)} onBlank={() => attemptBlank(singleCard)}
        onConnect={(relation, laterId) => connect(relation, singleCard, laterId)}
        onHistory={() => setDetail({ cards: [cardById.get('K01')!], heading: '历史回望 · 2018 年的惠化站集会', basis: '2024 年集会组织者回顾了六年前的集会。', back: singleCard })} />}
    </EventDetail>}
  </div>
}

function ChapterDirectory({ chapter, onGo }: { chapter: Chapter | 0; onGo: (chapter: Chapter) => void }) {
  return <details className="chapter-directory">
    <summary>章节目录</summary>
    <ol>
      {chapters.map(item => (
        <li key={item.id}><button aria-current={chapter === item.id ? 'step' : undefined} onClick={event => {
          const directory = event.currentTarget.closest('details')
          if (directory) directory.open = false
          onGo(item.id)
        }}>{item.id} · {item.title}</button></li>
      ))}
    </ol>
  </details>
}

function timelineRelations(cardId: string) {
  return relationsFor(cardId).filter(relation => cardById.get(relatedCardId(relation, cardId))?.chapter === 3)
}

function CardRelationActions({ card, timelineChapter, selectedSocial, onCompare, onChoose, onBlank, onConnect, onHistory }: {
  card: ArchiveCard
  timelineChapter: boolean
  selectedSocial?: string
  onCompare: (relation: Relation) => void
  onChoose: () => void
  onBlank: () => void
  onConnect: (relation: Relation, laterId: string) => void
  onHistory: () => void
}) {
  const applicableRelations = relationsFor(card.id)
  const selectedRelation = applicableRelations.find(relation => relatedCardId(relation, card.id) === selectedSocial)
  const isLater = timelineChapter && (card.placement === 'responses' || card.placement === 'korea')

  return <>
    {isLater && <div className="chapter-tools">
      {timelineRelations(card.id).length > 0 && <button className="archive-button primary" onClick={onChoose}>回看可能相关的过去</button>}
      <button className="archive-button" onClick={onBlank}>尝试接到终点之后</button>
    </div>}
    {timelineChapter && card.chapter === 3 && selectedSocial && selectedRelation &&
      <div className="direct-action">
        <p>{selectedRelation.type} · {selectedRelation.basis}</p>
        <button className="archive-button primary" onClick={() => onConnect(selectedRelation, selectedSocial)}>建立这段对应</button>
      </div>}
    {card.id === 'K06' && <button className="archive-button" onClick={onHistory}>回看 2018 年的集会</button>}
    {applicableRelations.length > 0 && <section className="related-reading" aria-label="可对读的档案">
      <h3>可对读的档案</h3>
      <ul>{applicableRelations.map(relation => {
        const other = cardById.get(relatedCardId(relation, card.id))!
        return <li key={relation.id}>
          <button className="quiet-button" onClick={() => onCompare(relation)}>{relation.type} · {other.id} {other.title}</button>
          <p>{relation.basis}</p>
        </li>
      })}</ul>
    </section>}
  </>
}
