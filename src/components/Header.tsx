'use client'

import Link from 'next/link'
import { useState } from 'react'
import { FiArrowUpRight, FiMenu, FiX } from 'react-icons/fi'

const links = [
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Selected work' },
]

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="wordmark" href="/" aria-label="Htet Aung Khant home">
          <span className="wordmark-glyph">h<span>.</span></span>
          <span>Htet Aung Khant<small>Backend engineer</small></span>
        </Link>
        <nav className="desktop-links" aria-label="Main navigation">
          {links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}
        </nav>
        <Link className="nav-cta" href="/contact">Start a conversation <FiArrowUpRight /></Link>
        <button className="menu-toggle" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <FiX /> : <FiMenu />}</button>
      </div>
      {open && <nav className="mobile-links" aria-label="Mobile navigation">{[...links, { href: '/contact', label: 'Contact' }].map((link) => <Link href={link.href} key={link.href} onClick={() => setOpen(false)}>{link.label}<FiArrowUpRight /></Link>)}</nav>}
    </header>
  )
}
