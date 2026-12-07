import type { Connection } from '../types'
import { cardById } from '../data/events'

export function ConstellationView({ connections, onClose }: { connections: Connection[]; onClose: () => void }) {
  return (
    <section className="constellation" aria-label="关系星图">
      <button className="close-button" onClick={onClose}>返回时间线</button>
      <p>关系星图</p>
      <h2>未能共享的未来</h2>
      <div className="starfield">
        <div className="star-column left">{connections.map(c => <span key={c.id}>{cardById.get(c.personalId)?.title}</span>)}</div>
        <div className="void-node">未能共享<br />的未来</div>
        <div className="star-column right">{connections.map(c => <span key={c.id}>{cardById.get(c.socialId)?.title}</span>)}</div>
      </div>
      <p className="constellation-note">这些关联显示了后来的改变，也保留了无法被改变的缺席。</p>
    </section>
  )
}
