
import { useState } from 'react'
import { ArrowUpRight, Heart, Share2 } from 'lucide-react'
import type { Ornament } from '../../types'

interface CommunityWishCardProps {
  ornament: Ornament
  onOpen: (ornament: Ornament) => void
  supportCount: number
  supported: boolean
  supporting: boolean
  onSupport: (wishId: string) => Promise<void>
}

export function CommunityWishCard({
  ornament,
  onOpen,
  supportCount,
  supported,
  supporting,
  onSupport,
}: CommunityWishCardProps) {
  const [supportError, setSupportError] = useState('')

  const wishUrl = `${window.location.origin}${window.location.pathname}#wish-${ornament.id}`

  const shareText = `Someone's wish for 2027:\n\n"${ornament.wish}"\n\nWhat's your wish for 2027? Share it anonymously on DevClaus.`

  const shareUrl = `https://twitter.com/intent/tweet?${new URLSearchParams({
    text: shareText,
    url: wishUrl,
  }).toString()}`

  const handleSupport = async () => {
    if (supporting) return

    setSupportError('')

    try {
      await onSupport(ornament.id)
    } catch (error) {
      setSupportError(
        error instanceof Error
          ? error.message
          : 'Could not update your like.',
      )
    }
  }

  return (
    <article
      id={`wish-${ornament.id}`}
      className="wish-card wishboard-wish-card"
    >
      <div className="wish-card-content">
        <div className="wishboard-card-top">
          <div className="wishboard-card-categories">
            {ornament.categories.map((category) => (
              <span key={category} className="wishboard-card-category">
                {category}
              </span>
            ))}
          </div>

          <button
            type="button"
            className="wishboard-card-open"
            onClick={() => onOpen(ornament)}
            aria-label="Read anonymous community wish"
          >
            <ArrowUpRight size={16} />
          </button>
        </div>

        <p className="wishboard-card-message">{ornament.wish}</p>

        <div className="wishboard-card-meta">
          <strong>Anonymous</strong>
          <time dateTime={ornament.createdAtIso}>
            {ornament.createdAt}
          </time>
        </div>

        <div className="wishboard-card-actions">
          <button
            type="button"
            className={`wishboard-support-button ${supported ? 'is-supported' : ''}`}
            onClick={handleSupport}
            disabled={supporting}
            aria-pressed={supported}
            aria-label={
              supported
                ? `Unlike this wish. ${supportCount} likes`
                : `Like this wish. ${supportCount} likes`
            }
          >
            <Heart
              size={17}
              fill={supported ? 'currentColor' : 'none'}
              stroke={supported ? '#ef4444' : 'currentColor'}
            />
            <span>{supported ? 'Rooted for' : 'Root for this'}</span>
            <strong>{supportCount}</strong>
          </button>

          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="wishboard-share-button"
            aria-label="Share this anonymous wish on X"
            title="Share on X"
          >
            <Share2 size={16} />
            <span>X</span>
          </a>
        </div>

        {supportError && (
          <p className="wishboard-support-error" role="alert">
            {supportError}
          </p>
        )}
      </div>
    </article>
  )
}
