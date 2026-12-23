import { Menu, X, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'

export function NavbarV2({ onAdd }: { onAdd: () => void }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return <header className="wishboard-header"><nav className="wishboard-nav" aria-label="Primary navigation"><a className="wishboard-brand" href="#top" onClick={close}><span>DevClaus</span><b>✳</b></a><span className="wishboard-edition">2027 Edition</span><div className={`wishboard-nav-links ${open ? 'is-open' : ''}`}><a href="#community" onClick={close}>Community</a><button className="wishboard-nav-cta" onClick={() => { close(); onAdd() }}>Make a wish <ArrowUpRight size={15} aria-hidden="true" /></button></div><button className="wishboard-menu" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X /> : <Menu />}</button></nav></header>
}
