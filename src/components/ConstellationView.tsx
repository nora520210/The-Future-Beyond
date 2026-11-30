import type { Connection, PersonalEvent, SocialEvent } from '../types'

export function ConstellationView({ connections, personal, social, onClose }: { connections: Connection[]; personal: PersonalEvent[]; social: SocialEvent[]; onClose: () => void }) {
  return <section className="constellation" aria-label="关系星图">
    <button className="close-button" onClick={onClose}>返回时间线</button><p>关系星图</p><h2>未能共享的未来</h2>
    <div className="starfield">
      <div className="star-column left">{connections.map(c => <span key={c.id}>{personal.find(x => x.id === c.personalId)?.title}</span>)}</div>
      <div className="void-node">未能共享<br />的未来</div>
      <div className="star-column right">{connections.map(c => <span key={c.id}>{social.find(x => x.id === c.socialId)?.title}</span>)}</div>
    </div>
    <p className="constellation-note">每一条线都指向中心的空白：社会改变可以抵达后来，却不能抵达她的未来。</p>
  </section>
}
