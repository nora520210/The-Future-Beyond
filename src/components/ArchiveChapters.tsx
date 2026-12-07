import { useState } from 'react'
import type { FormEvent } from 'react'
import type { ArchiveCard } from '../types'
import { events, cardById } from '../data/events'
import { EventCard, OriginalQuote } from './EventCard'

type OpenCard = (card: ArchiveCard) => void
type OpenComparison = (cards: ArchiveCard[], heading: string, basis: string) => void

const archives = [
  { id: 'china', name: '中国', basis: '班昭讨论女子教育并写下家训，李清照记录自己整理金石文献的工作。' },
  { id: 'joseon', name: '朝鲜王朝', basis: '一份女性编纂的规范读本，与一位女性诗人写下并由弟弟编选传播的诗作并置。' },
  { id: 'japan', name: '日本', basis: '把江户时代的规范文本与两份平安时期的女性书写并置，进行跨时代对读。' },
]

export function HistoricalChapter({ onOpen, onCompare }: { onOpen: OpenCard; onCompare: OpenComparison }) {
  const [region, setRegion] = useState(archives[0])
  const about = events.filter(card => card.placement === `${region.id}-about`)
  const self = events.filter(card => card.placement === `${region.id}-self`)

  return <>
    <div className="chapter-tools">
      <div className="segmented" role="group" aria-label="切换档案地区">
        {archives.map(item => <button key={item.id} aria-pressed={item.id === region.id} onClick={() => setRegion(item)}>{item.name}</button>)}
      </div>
      <button className="archive-button" onClick={() => onCompare([...about, ...self], region.id === 'japan' ? '并读 · 日本跨时代档案' : `并读 · ${region.name}`, region.basis)}>并读</button>
    </div>
    <p className="archive-prompt">谁写下了这段文字？她在描述谁的经验？</p>
    {region.id === 'japan' && <p className="group-label">跨时代对读 · 江户时代与平安中期</p>}
    <div className="archive-columns">
      <section aria-label="关于女性的文字">
        <h2>关于女性的文字</h2>
        {about.map(card => <EventCard key={card.id} event={card} onClick={() => onOpen(card)} />)}
      </section>
      <section aria-label="女性自己写下的文字">
        <h2>女性自己写下的文字</h2>
        {self.map(card => <EventCard key={card.id} event={card} onClick={() => onOpen(card)} />)}
      </section>
    </div>
  </>
}

export function PublicationChapter({ onOpen, onNext }: { onOpen: OpenCard; onNext: () => void }) {
  const archive = cardById.get('H08')!
  return <section className="publication">
    <p className="group-label">1911 年 9 月｜《青鞜》创刊</p>
    {archive.quote && <OriginalQuote quote={archive.quote} />}
    <EventCard event={archive} onClick={() => onOpen(archive)} />
    <button className="archive-button primary" onClick={onNext}>进入第三章，听她如何表达自己的选择</button>
  </section>
}

export function FuturesChapter({ onOpen, note, finished, onSubmit, onDelete, onSkip, onExit }: {
  onOpen: OpenCard
  note: string
  finished: boolean
  onSubmit: (value: string) => void
  onDelete: () => void
  onSkip: () => void
  onExit: () => void
}) {
  const [draft, setDraft] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = draft.trim()
    if (!value) return
    onSubmit(value)
    setDraft('')
  }

  return <>
    <div className="futures-grid" aria-label="四份国际参照">
      {events.filter(card => card.chapter === 5).map(card => (
        <article key={card.id} className="future-card">
          <EventCard event={card} onClick={() => onOpen(card)} />
          <dl>
            <div><dt>处境</dt><dd>{card.context?.situation}</dd></div>
            <div><dt>行动者</dt><dd>{card.context?.actors}</dd></div>
            <div><dt>行动</dt><dd>{card.context?.action}</dd></div>
            <div><dt>出处</dt><dd>{card.source}</dd></div>
          </dl>
        </article>
      ))}
    </div>
    <section className="epilogue" aria-labelledby="epilogue-title">
      <h2 id="epilogue-title">尾声</h2>
      {!finished && <form onSubmit={submit}>
        <label htmlFor="visitor-note">关于女性的表达、身体自主或教育，你想为未来留下一句话吗？</label>
        <textarea id="visitor-note" value={draft} onChange={event => setDraft(event.target.value)} rows={3} maxLength={500} />
        <p>这句话仅在本次页面中保留。</p>
        <div className="chapter-tools">
          <button type="submit" className="archive-button primary" disabled={!draft.trim()}>加入本次织物</button>
          <button type="button" className="archive-button" onClick={onSkip}>跳过</button>
        </div>
      </form>}
      {note && <article className="visitor-note">
        <h3>本次观众留下的文字</h3>
        <p>{note}</p>
        <button className="quiet-button" onClick={onDelete}>删除这句话</button>
      </article>}
      {finished && <div className="epilogue-end" role="status">
        <p>体验到此结束。</p>
        <button className="archive-button" onClick={onExit}>返回开场</button>
      </div>}
    </section>
  </>
}
