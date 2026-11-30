import type { PersonalEvent, SocialEvent, Connection } from '../types'

export function RelationPanel({ connection, personal, social, onRemove }: { connection?: Connection; personal?: PersonalEvent; social?: SocialEvent; onRemove: () => void }) {
  if (!connection || !personal || !social) return <div className="relation-empty"><span>迟到区域</span><p>选择一件后来的事，<br />再回看它可能回应的过去。</p></div>
  return <article className="relation-panel" aria-live="polite">
    <span>一段迟来的对应关系</span><h2>{personal.year} / {social.year}</h2>
    <dl><dt>过去</dt><dd>{personal.description}</dd><dt>后来</dt><dd>{social.response}</dd><dt>可能的意义</dt><dd>它可能为今天仍处于类似处境的人，留下一种被看见、被支持或提出异议的可能。</dd><dt>无法被改变的部分</dt><dd>这项行动发生时，她已无法进入、评价或参与这个后来到来的未来。</dd></dl>
    <button className="quiet-button" onClick={onRemove}>移除这段对应</button>
  </article>
}
