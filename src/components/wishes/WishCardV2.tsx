import { ArrowUpRight, Sparkles } from 'lucide-react'
import type { Ornament } from '../../types'
import { ornamentLabels } from '../../lib/data'

export function WishCardV2({ ornament, onOpen }: { ornament: Ornament; onOpen: (ornament: Ornament) => void }) {
  return <article className={`wish-card wish-card-${ornament.type}`}><div className={`wish-mark mark-${ornament.type}`} aria-hidden="true"><Sparkles size={11} /></div><div className="wish-card-content"><div className="wish-card-top"><span>{ornamentLabels[ornament.type]}</span><button onClick={() => onOpen(ornament)} aria-label={`Read ${ornament.author}'s wish`}><ArrowUpRight size={17} aria-hidden="true" /></button></div><p>“{ornament.wish}”</p><div className="wish-author"><span className="wish-author-name">{ornament.author}</span>{ornament.handle && <span>{ornament.handle}</span>}<time>{ornament.createdAt}</time></div></div></article>
}
