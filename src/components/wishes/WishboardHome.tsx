import { useMemo, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Sparkles } from 'lucide-react'
import { z } from 'zod'
import { NavbarV2 as Navbar } from '../layout/NavbarV2'
import { Modal } from '../ui/Modal'
import { CommunityWishCard } from './CommunityWishCard'
import { categoryForOrnamentType, wishCategories, type WishCategory } from '../../lib/data'
import { useOrnaments } from '../../hooks/useOrnaments'
import type { NewWish, Ornament, OrnamentType } from '../../types'

const categoryTypes: Record<WishCategory, OrnamentType> = { Build: 'red', Learn: 'blue', Career: 'gold', 'Open Source': 'gift', Personal: 'star' }
const schema = z.object({ wish: z.string().trim().min(1, 'Write a wish before publishing.').max(180, 'Keep your wish under 180 characters.'), handle: z.string().trim().max(30, 'Keep your X username under 30 characters.').optional(), category: z.enum(wishCategories) })

export default function WishboardHome() {
  const [selected, setSelected] = useState<Ornament | null>(null)
  const [composerOpen, setComposerOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState<WishCategory | 'All'>('All')
  const { ornaments, stats, loading, submitting, error, submitWish } = useOrnaments()
  const sortedOrnaments = useMemo(() => [...ornaments].sort((a, b) => new Date(b.createdAtIso ?? 0).getTime() - new Date(a.createdAtIso ?? 0).getTime()), [ornaments])
  const filteredOrnaments = activeCategory === 'All' ? sortedOrnaments : sortedOrnaments.filter((ornament) => categoryForOrnamentType[ornament.type] === activeCategory)

  return <div id="top" className="wishboard-shell">
    <Navbar onAdd={() => setComposerOpen(true)} />
    <main>
      <section className="wishboard-hero">
        <div className="wishboard-container wishboard-hero-grid">
          <div className="wishboard-hero-copy">
            <p className="wishboard-kicker">2027 EDITION</p>
            <h1>What's your big wish for 2027?</h1>
            <p className="wishboard-lede">Build something. Learn something. Make something happen.</p>
          </div>
          <WishComposer submitting={submitting} submitError={error} onSubmit={submitWish} onPublished={() => setComposerOpen(false)} />
        </div>
      </section>

      <section id="community" className="wishboard-community">
        <div className="wishboard-container">
          <div className="wishboard-filters" aria-label="Filter community wishes"><span>Filter</span>{(['All', ...wishCategories] as const).map((category) => <button key={category} type="button" className={activeCategory === category ? 'is-active' : ''} aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
          <div className="wishboard-section-heading"><div><p className="wishboard-kicker">THE WALL</p><h2>Community wishes</h2></div><p className="wishboard-live"><span /> Live from the community · {loading ? 'syncing' : `${stats.total} wishes`}</p></div>
          {loading ? <div className="wishboard-empty">Loading the latest wishes...</div> : ornaments.length === 0 ? <div className="wishboard-empty">The wall is waiting for its first wish.</div> : filteredOrnaments.length === 0 ? <div className="wishboard-empty">No wishes match this category yet.</div> : <div className="wishboard-grid">{filteredOrnaments.map((ornament) => <CommunityWishCard key={ornament.id} ornament={ornament} onOpen={setSelected} />)}</div>}
        </div>
      </section>
    </main>
    <footer className="wishboard-footer"><div className="wishboard-container"><span>DevClaus ✳</span><span>A little place for big wishes.</span></div></footer>
    <Modal open={!!selected} title="A community wish" onClose={() => setSelected(null)}>{selected && <div className="wishboard-modal-wish"><span className="wishboard-modal-category">Community wish</span><blockquote>“{selected.wish}”</blockquote><p>{selected.author}{selected.handle ? ` · ${selected.handle}` : ''}</p></div>}</Modal>
    {composerOpen && <div className="wishboard-mobile-composer" role="dialog" aria-modal="true" aria-label="Make a wish"><div className="wishboard-mobile-composer-inner"><button className="wishboard-close" onClick={() => setComposerOpen(false)} aria-label="Close wish form">×</button><WishComposer submitting={submitting} submitError={error} onSubmit={submitWish} onPublished={() => setComposerOpen(false)} /></div></div>}
  </div>
}

function WishComposer({ submitting, submitError, onSubmit, onPublished }: { submitting: boolean; submitError: string | null; onSubmit: (wish: NewWish) => Promise<Ornament>; onPublished: () => void }) {
  const [wish, setWish] = useState('')
  const [handle, setHandle] = useState('')
  const [category, setCategory] = useState<WishCategory>('Build')
  const [error, setError] = useState('')
  const [published, setPublished] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const result = schema.safeParse({ wish, handle: handle || undefined, category })
    if (!result.success) { setError(result.error.issues[0]?.message ?? 'Please check your wish.'); return }
    setError('')
    try { await onSubmit({ wish: result.data.wish, handle: result.data.handle, ornamentType: categoryTypes[result.data.category] }); setWish(''); setHandle(''); setPublished(true); window.setTimeout(() => { setPublished(false); onPublished() }, 1400) }
    catch (caught) { setError(caught instanceof Error ? caught.message : submitError || 'Your wish could not be published. Please try again.') }
  }
  if (published) return <div className="wishboard-published"><span><Check size={18} /></span><strong>Your wish is out in the world.</strong><p>Thanks for adding your voice to the 2027 wall.</p></div>
  return <form className="wishboard-composer" onSubmit={submit}>
    <div className="wishboard-composer-top"><span>I want to...</span><Sparkles size={16} aria-hidden="true" /></div>
    <textarea value={wish} onChange={(event) => setWish(event.target.value)} placeholder="build a small tool that makes someone's day easier" maxLength={180} aria-label="Your 2027 wish" aria-describedby="wish-counter wish-error" autoFocus={false} />
    <div className="wishboard-counter" id="wish-counter">{wish.length}/180</div>
    <div className="wishboard-field"><label>Category</label><div className="wishboard-categories" role="radiogroup" aria-label="Wish category">{wishCategories.map((item) => <button key={item} type="button" role="radio" aria-checked={category === item} className={category === item ? 'is-selected' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
    <label className="wishboard-handle">X username <span>optional</span><input value={handle} onChange={(event) => setHandle(event.target.value)} placeholder="@yourhandle" maxLength={30} /></label>
    {(error || submitError) && <p className="wishboard-error" id="wish-error" role="alert">{error || submitError}</p>}
    <button className="wishboard-submit" type="submit" disabled={submitting}>{submitting ? 'Publishing...' : 'Publish my 2027 wish'} <ArrowUpRight size={17} /></button>
  </form>
}
