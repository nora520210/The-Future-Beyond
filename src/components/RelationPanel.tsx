import type { ArchiveCard, Relation } from '../types'

type Props = {
  relation?: Relation
  past?: ArchiveCard
  later?: ArchiveCard
  blank?: ArchiveCard
  choosing: boolean
  residue: boolean
  onRemove: () => void
  onClearBlank: () => void
}

export function RelationPanel({ relation, past, later, blank, choosing, residue, onRemove, onClearBlank }: Props) {
  return (
    <div className="relation-content" aria-live="polite">
      <h2 className="timeline-label">迟到区域</h2>
      {blank ? (
        <article className="relation-panel">
          <span className="blank-mark" aria-hidden="true" />
          <h3>未能共享的未来</h3>
          <p>{blank.id} · {blank.title}</p>
          <p>连线止于空位。你仍可回看个人时间一侧的档案，继续浏览后来发生的事。</p>
          <button className="quiet-button" onClick={onClearBlank}>返回档案对应</button>
        </article>
      ) : relation && past && later ? (
        <article className="relation-panel">
          <h3>{relation.type}</h3>
          <p className="relation-ids">{past.id} · {later.id}</p>
          <p>{relation.basis}</p>
          <p>后来发生的事，她已无法进入、评价或参与。</p>
          <button className="quiet-button" onClick={onRemove}>移除这段对应</button>
        </article>
      ) : (
        <p className="relation-empty">{choosing ? '打开左侧高亮的档案，查看依据并建立对应。' : '从后来的材料出发，回看个人时间一侧可对读的档案。'}</p>
      )}
      {choosing && (blank || relation) && <p className="relation-empty">也可以继续打开左侧高亮的档案。</p>}
      {residue && <span className="residue" aria-hidden="true" />}
    </div>
  )
}
