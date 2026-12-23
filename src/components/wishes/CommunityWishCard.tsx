import { ArrowUpRight } from 'lucide-react'
import type { Ornament } from '../../types'
import { categoryForOrnamentType } from '../../lib/data'

export function CommunityWishCard({ ornament, onOpen }: { ornament: Ornament; onOpen: (ornament: Ornament) => void }) {
  const category = categoryForOrnamentType[ornament.type]
  const xUrl = ornament.handle ? `https://x.com/${ornament.handle.replace(/^@/, '')}` : null
  return <article className="wish-card wishboard-wish-card">
    <div className="wish-card-content">
      <div className="wishboard-card-top"><span className="wishboard-card-category">{category}</span><button className="wishboard-card-open" onClick={() => onOpen(ornament)} aria-label={`Read ${ornament.author}'s wish`}><ArrowUpRight size={16} /></button></div>
      <p className="wishboard-card-message">{ornament.wish}</p>
      <div className="wishboard-card-meta"><strong>{ornament.author}</strong>{xUrl && <a href={xUrl} target="_blank" rel="noreferrer">{ornament.handle}</a>}<time dateTime={ornament.createdAtIso}>{ornament.createdAt}</time></div>
      <div className="wishboard-card-actions" aria-label="Future wish actions"><span>Support &amp; share</span><small>Coming soon</small></div>
    </div>
  </article>
}
