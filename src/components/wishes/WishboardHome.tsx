import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Sparkles, TrendingUp, Heart } from 'lucide-react'
import { z } from 'zod'
import { NavbarV2 as Navbar } from '../layout/NavbarV2'
import { Modal } from '../ui/Modal'
import { CommunityWishCard } from './CommunityWishCard'
import { wishCategories, type WishCategory } from '../../lib/data'
import { useOrnaments } from '../../hooks/useOrnaments'
import { useWishSupports } from '../../hooks/useWishSupports'
import { useCommunityActivity } from '../../hooks/useCommunityActivity'
import type { NewWish, Ornament } from '../../types'

type SortOption = 'newest' | 'oldest' | 'most-liked'

const schema = z.object({
  wish: z.string().trim().min(1, 'Write a wish before publishing.').max(180, 'Keep your wish under 180 characters.'),
  categories: z.array(z.enum(wishCategories))
    .min(1, 'Select at least one category.')
    .max(5, 'You can select up to 5 categories.'),
})

export default function WishboardHome() {
  const [selected, setSelected] = useState<Ornament | null>(null)
  const [composerOpen, setComposerOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState<WishCategory | 'All'>('All')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const { activity, loading: activityLoading } = useCommunityActivity()
  const [currentPage, setCurrentPage] = useState(1)
  const WISHES_PER_PAGE = 6

  const {
    ornaments,
    stats,
    loading,
    submitting,
    error,
    submitWish,
  } = useOrnaments()

  const {
    counts,
    supportedIds,
    supportingIds,
    supportWish,
  } = useWishSupports()

  const sortedOrnaments = useMemo(() => {
    return [...ornaments].sort((a, b) => {
      if (sortBy === 'most-liked') {
        const likesDifference = (counts[b.id] ?? 0) - (counts[a.id] ?? 0)

        if (likesDifference !== 0) return likesDifference
      }

      const dateA = new Date(a.createdAtIso ?? 0).getTime()
      const dateB = new Date(b.createdAtIso ?? 0).getTime()

      return sortBy === 'oldest' ? dateA - dateB : dateB - dateA
    })
  }, [ornaments, counts, sortBy])

   const filteredOrnaments = activeCategory === 'All'
     ? sortedOrnaments
     : sortedOrnaments.filter(
         (ornament) => ornament.categories.includes(activeCategory),
       )
  const totalPages = Math.ceil(filteredOrnaments.length / WISHES_PER_PAGE)

  const paginatedOrnaments = filteredOrnaments.slice(
    (currentPage - 1) * WISHES_PER_PAGE,
    currentPage * WISHES_PER_PAGE,
  )

  const trendingWishes = useMemo(() => {
    return [...ornaments]
      .filter((ornament) => (counts[ornament.id] ?? 0) > 0)
      .sort((a, b) => {
        const likesDifference =
          (counts[b.id] ?? 0) - (counts[a.id] ?? 0)

        if (likesDifference !== 0) return likesDifference

        return (
          new Date(b.createdAtIso ?? 0).getTime() -
          new Date(a.createdAtIso ?? 0).getTime()
        )
      })
      .slice(0, 3)
  }, [ornaments, counts])
  useEffect(() => {
    setCurrentPage(1)
  }, [activeCategory, sortBy])
  useEffect(() => {
    if (loading || ornaments.length === 0) return

    const scrollToSharedWish = () => {
      const hash = window.location.hash

      if (!hash.startsWith('#wish-')) return

      const wishId = hash.replace('#wish-', '')

      const wishExists = ornaments.some(
        (ornament) => ornament.id === wishId,
      )

      if (!wishExists) return

      // Make sure the shared wish isn't hidden by a category filter.
      setActiveCategory('All')

      window.setTimeout(() => {
        const element = document.getElementById(`wish-${wishId}`)

        if (!element) return

        element.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })

        element.classList.add('is-shared-wish')

        window.setTimeout(() => {
          element.classList.remove('is-shared-wish')
        }, 3500)
      }, 150)
    }

    scrollToSharedWish()

    window.addEventListener('hashchange', scrollToSharedWish)

    return () => {
      window.removeEventListener('hashchange', scrollToSharedWish)
    }
  }, [loading, ornaments])

  const handleAddWish = () => {
    const isMobile = window.matchMedia('(max-width: 820px)').matches

    if (isMobile) {
      setComposerOpen(true)
      return
    }

    const composer = document.getElementById('wish-composer')
    const textarea = composer?.querySelector('textarea')

    if (!composer || !textarea) return

    composer.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })

    window.setTimeout(() => {
      textarea.focus({ preventScroll: true })
    }, 350)
  }


  return (
    <div id="make-a-wish" className="wishboard-shell">
      <Navbar onAdd={handleAddWish} />

<main>
  {/* HERO */}
  <section className="wishboard-hero">
    <div className="wishboard-container wishboard-hero-grid">
      <div className="wishboard-hero-copy">
        {/* HERO META + COMMUNITY ACTIVITY */}
        <div className="wishboard-hero-meta">
          <span className="wishboard-hero-edition">2027 EDITION</span>

          <div className="wishboard-activity-inner">
            <span>
              {activityLoading ? '...' : activity.visitors.toLocaleString()} visitors
            </span>
            <i>·</i>
            <span>
              {activityLoading ? '...' : activity.wishes.toLocaleString()} wishes made
            </span>
            <i>·</i>
            <span>
              {activityLoading ? '...' : activity.lastHour.toLocaleString()} wishes in the last hour
            </span>
          </div>
        </div>

        {/* Keep your existing h1 and paragraph below this */}
               <h1>
                 <span className="hero-title-line">What's your big</span>
                 <span className="hero-title-line">
                   wish for <span className="hero-title-accent">2027?</span>
                 </span>
               </h1>
              <p className="wishboard-lede">
                Build something. Learn something. Make something happen.
              </p>
            </div>

            <div id="wish-composer">
              <WishComposer
                submitting={submitting}
                submitError={error}
                onSubmit={submitWish}
                onPublished={() => setComposerOpen(false)}
              />
            </div>
          </div>
        </section>



{/* TRENDING */}
{trendingWishes.length > 0 && (
  <section className="wishboard-trending">
    <div className="wishboard-container">
      <div className="wishboard-trending-heading">
        <div>
          <p className="wishboard-kicker">
            <TrendingUp size={14} />
            TRENDING NOW
          </p>
          <h2>Community favourites</h2>
        </div>
        <span>TOP 3 · ALL TIME</span>
      </div>

      <div className="wishboard-trending-grid">
        {trendingWishes.map((ornament, index) => {
          const isSupported = supportedIds.has(ornament.id)
          const isSupporting = supportingIds.has(ornament.id)

          return (
            <article
              key={ornament.id}
              className="wishboard-trending-card"
            >
              <div className="wishboard-trending-card-top">
                <span>0{index + 1}</span>
                <span>{ornament.categories.join(' · ')}</span>
              </div>

              <button
                type="button"
                className="wishboard-trending-open"
                onClick={() => setSelected(ornament)}
              >
                {ornament.wish}
              </button>

              <div className="wishboard-trending-card-bottom">
                <span>Anonymous</span>

                <button
                  type="button"
                  className={`wishboard-support-button ${isSupported ? 'is-supported' : ''}`}
                  onClick={() => void supportWish(ornament.id)}
                  disabled={isSupporting}
                  aria-pressed={isSupported}
                  aria-label={isSupported ? 'Unlike wish' : 'Like wish'}
                >
                  <Heart
                    size={15}
                    fill={isSupported ? 'currentColor' : 'none'}
                  />
                  {counts[ornament.id] ?? 0}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  </section>
)}

        {/* COMMUNITY WALL */}
        <section id="community" className="wishboard-community">
          <div className="wishboard-container">
            <div className="wishboard-community-top">
              <div className="wishboard-section-heading">
                <div>
                  <p className="wishboard-kicker">THE WALL</p>
                  <h2>Community wishes</h2>
                </div>

                <p className="wishboard-live">
                  <span />
                  Live from the community · {loading ? 'syncing' : `${stats.total} wishes`}
                </p>
              </div>

              <div className="wishboard-toolbar">
                <div className="wishboard-filters" aria-label="Filter community wishes">
                  <span>Filter</span>

                  {(['All', ...wishCategories] as const).map((category) => (
                    <button
                      key={category}
                      type="button"
                      className={activeCategory === category ? 'is-active' : ''}
                      aria-pressed={activeCategory === category}
                      onClick={() => setActiveCategory(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="wishboard-sort" aria-label="Sort community wishes">
                  <span>Sort</span>

                  <button
                    type="button"
                    className={sortBy === 'newest' ? 'active' : ''}
                    aria-pressed={sortBy === 'newest'}
                    onClick={() => setSortBy('newest')}
                  >
                    Newest
                  </button>

                  <button
                    type="button"
                    className={sortBy === 'most-liked' ? 'active' : ''}
                    aria-pressed={sortBy === 'most-liked'}
                    onClick={() => setSortBy('most-liked')}
                  >
                    Most liked
                  </button>

                  <button
                    type="button"
                    className={sortBy === 'oldest' ? 'active' : ''}
                    aria-pressed={sortBy === 'oldest'}
                    onClick={() => setSortBy('oldest')}
                  >
                    Oldest
                  </button>
                </div>
              </div>
            </div>

{loading ? (
  <div className="wishboard-empty">Loading the latest wishes...</div>
) : ornaments.length === 0 ? (
  <div className="wishboard-empty">The wall is waiting for its first wish.</div>
) : filteredOrnaments.length === 0 ? (
  <div className="wishboard-empty">No wishes match this category yet.</div>
) : (
  <>
    <div className="wishboard-grid">
      {paginatedOrnaments.map((ornament) => (
        <CommunityWishCard
          key={ornament.id}
          ornament={ornament}
          onOpen={setSelected}
          supportCount={counts[ornament.id] ?? 0}
          supported={supportedIds.has(ornament.id)}
          supporting={supportingIds.has(ornament.id)}
          onSupport={supportWish}
        />
      ))}
    </div>
        {totalPages > 1 && (
          <div className="wishboard-pagination">
            <span>
              Showing {(currentPage - 1) * WISHES_PER_PAGE + 1}–
              {Math.min(currentPage * WISHES_PER_PAGE, filteredOrnaments.length)}
              {' '}of {filteredOrnaments.length} wishes
            </span>
    
            <div>
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
              >
                     Previous
              </button>
    
              <span>{currentPage} / {totalPages}</span>
    
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </>
    )}
          </div>
        </section>
      </main>

      <footer className="wishboard-footer">
        <div className="wishboard-container">
          <span>DevClaus ✳</span>
          <span>A little place for big wishes.</span>
        </div>
      </footer>

      <Modal
        open={!!selected}
        title="A community wish"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="wishboard-modal-wish">
            <span className="wishboard-modal-category">Community wish</span>
            <blockquote>“{selected.wish}”</blockquote>
            <p>Anonymous</p>
          </div>
        )}
      </Modal>

      {composerOpen && (
        <div
          className="wishboard-mobile-composer"
          role="dialog"
          aria-modal="true"
          aria-label="Make a wish"
        >
          <div className="wishboard-mobile-composer-inner">
            <button
              type="button"
              className="wishboard-close"
              onClick={() => setComposerOpen(false)}
              aria-label="Close wish form"
            >
              ×
            </button>

            <WishComposer
              submitting={submitting}
              submitError={error}
              onSubmit={submitWish}
              onPublished={() => setComposerOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

function WishComposer({
  submitting,
  submitError,
  onSubmit,
  onPublished,
}: {
  submitting: boolean
  submitError: string | null
  onSubmit: (wish: NewWish) => Promise<Ornament>
  onPublished: () => void
}) {
  const [wish, setWish] = useState('')
  const [categories, setCategories] = useState<WishCategory[]>(['Build'])
  const [error, setError] = useState('')
  const [published, setPublished] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()

    const result = schema.safeParse({
      wish,
      categories,
    })

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? 'Please check your wish.')
      return
    }

    setError('')

    try {
      await onSubmit({
        wish: result.data.wish,
        categories: result.data.categories,
      })

      setWish('')
      setCategories(['Build'])
      setPublished(true)

      window.setTimeout(() => {
        setPublished(false)
        onPublished()
      }, 1400)
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : submitError || 'Your wish could not be published. Please try again.',
      )
    }
  }

  if (published) {
    return (
      <div className="wishboard-published">
        <span><Check size={18} /></span>
        <strong>Your wish is out in the world.</strong>
        <p>Thanks for adding your voice to the 2027 wall.</p>
      </div>
    )
  }

  return (
    <form className="wishboard-composer" onSubmit={submit}>
      <div className="wishboard-composer-top">
        <span>I want to...</span>
        <Sparkles size={16} aria-hidden="true" />
      </div>

      <textarea
        value={wish}
        onChange={(event) => setWish(event.target.value)}
        placeholder="build a small tool that makes someone's day easier"
        maxLength={180}
        aria-label="Your 2027 wish"
        aria-describedby="wish-counter wish-error"
        autoFocus={false}
      />

      <div className="wishboard-counter" id="wish-counter">
        {wish.length}/180
      </div>


    <div className="wishboard-field">
      <label>Categories (select multiple)</label>
    
      <div
        className="wishboard-categories"
        role="group"
        aria-label="Wish categories"
      >
        {wishCategories.map((item) => {
          const isSelected = categories.includes(item)
    
          return (
            <button
              key={item}
              type="button"
              aria-pressed={isSelected}
              className={isSelected ? 'is-selected' : ''}
              onClick={() => {
                setCategories((current) =>
                  isSelected
                    ? current.filter((category) => category !== item)
                    : [...current, item],
                )
              }}
            >
              {item}
            </button>
          )
        })}
      </div>
    </div>


      {(error || submitError) && (
        <p className="wishboard-error" id="wish-error" role="alert">
          {error || submitError}
        </p>
      )}

      <button className="wishboard-submit" type="submit" disabled={submitting}>
        {submitting ? 'Publishing...' : 'Publish my 2027 wish'}
        <ArrowUpRight size={17} />
      </button>
    </form>
  )
}