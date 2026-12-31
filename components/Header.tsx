'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { displayName, signOut, useUser } from '@/lib/supabase'
import styles from './Header.module.css'

const pages = [
  { href: '/publications', label: 'Publications' },
  { href: '/projects', label: 'Projects' },
  { href: '/cv', label: 'CV' },
  { href: '/contacts', label: 'Contacts' },
]

const closePopover = (e: React.MouseEvent<HTMLElement>) => e.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover()

export default function Header() {
  const path = usePathname().replace(/(.)\/$/, '$1')
  const user = useUser()
  const links = pages.map((p) => (
    <Link key={p.href} href={p.href} onClick={closePopover} aria-current={path === p.href ? 'page' : path.startsWith(p.href + '/') ? 'true' : undefined}>{p.label}</Link>
  ))
  return (
    <header className={styles.header}>
      <div className={`wrap ${styles.bar}`}>
        {/* Phones only: the button and the sidebar it opens take the place of the menu in the bar. */}
        <button type="button" className={styles.toggle} popoverTarget="site-menu" aria-label="Open menu">
          <svg width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M0 1h20M0 7h20M0 13h20" /></svg>
        </button>
        <nav id="site-menu" popover="auto" className={styles.menu} aria-label="Main">
          <button type="button" className={styles.toggle} popoverTarget="site-menu" popoverTargetAction="hide" aria-label="Close menu">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17" /></svg>
          </button>
          {links}
        </nav>
        <Link className={styles.mark} href="/" aria-label="Aston4215, home" translate="no">
          <svg viewBox="204 193 616 638" fill="currentColor" aria-hidden="true"><path d="M480.27 207.59 L576.37 374.04 A28.27 28.27 0 0 1 576.37 402.31 L353.61 788.13 A28.27 28.27 0 0 1 304.64 788.13 L208.55 621.69 A28.27 28.27 0 0 1 208.55 593.42 L431.31 207.59 A28.27 28.27 0 0 1 480.27 207.59Z"/><path d="M524.4 609.34 L695.9 609.34 A28.27 28.27 0 0 1 720.38 623.47 L815.45 788.13 A28.27 28.27 0 0 1 790.97 830.54 L429.33 830.54 A28.27 28.27 0 0 1 404.84 788.13 L499.91 623.47 A28.27 28.27 0 0 1 524.4 609.34Z"/></svg>
          Aston4215
        </Link>
        <nav className={styles.nav} aria-label="Main">{links}</nav>
        {/* That form asks for a sign-in of its own, so the one kept here is not shown. */}
        {path === '/projects/clark/oauth/consent' ? null : user ? (
          <>
            <button type="button" className={`btn quiet ${styles.user}`} popoverTarget="account-card" aria-label={`Account, ${displayName(user)}`}>
              <span>{displayName(user)}</span>
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M1 1l4 4 4-4" /></svg>
            </button>
            {/* Native popover: Escape, outside clicks and the expanded state come from the browser. */}
            <div id="account-card" popover="auto" className={styles.card}>
              <p><strong>{displayName(user)}</strong>{displayName(user) !== user.email && user.email}</p>
              <Link href="/account" onClick={closePopover}>My page</Link>
              <button type="button" onClick={signOut}>Sign out</button>
            </div>
          </>
        ) : (
          <Link className={`btn ${styles.account}`} href="/login">Sign in</Link>
        )}
      </div>
    </header>
  )
}
