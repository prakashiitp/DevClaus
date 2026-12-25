
import { Menu, X, ArrowUpRight, Coffee } from 'lucide-react'
import { useEffect, useState } from 'react'

export function NavbarV2({ onAdd }: { onAdd: () => void }) {
  const [open, setOpen] = useState(false)

  const close = () => setOpen(false)

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const handleAdd = () => {
    close()
    onAdd()
  }

  return (
    <header className="wishboard-header">
      <nav className="wishboard-nav" aria-label="Primary navigation">
        <a
          className="wishboard-brand"
          href="#make-a-wish"
          onClick={close}
        >
          <span>DevClaus</span>
          <b aria-hidden="true">✳</b>
        </a>

        <span className="wishboard-edition">2027 Edition</span>
        <div
          id="wishboard-navigation"
          className={`wishboard-nav-links ${open ? 'is-open' : ''}`}
        >
        <a
          href="https://buymeacoffee.com/prakashjha"
          target="_blank"
          rel="noopener noreferrer"
          className="bmc-navbar-button"
        >
          <Coffee size={14} strokeWidth={2.5} />
          Buy me a coffee
        </a>            
          <a href="#community" onClick={close}>
            Community
          </a>

        <a
          href="https://x.com/prkxh"
          target="_blank"
          rel="noopener noreferrer"
          className="wishboard-follow-link"
          onClick={close}
        >
          Follow 𝕏 @prkxh
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>

          <button
            type="button"
            className="wishboard-nav-cta"
            onClick={handleAdd}
          >
            Make a wish
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          className="wishboard-menu"
          onClick={() => setOpen((current) => !current)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="wishboard-navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>
    </header>
  )
}
