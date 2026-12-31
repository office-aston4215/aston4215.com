'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'

/** A link to a black page: black spreads from the link until it covers the screen, then the page opens. */
export default function SpreadLink({ href, ...rest }: React.ComponentProps<'a'> & { href: string }) {
  const router = useRouter()
  const link = useRef<HTMLAnchorElement>(null)
  const cover = useRef<HTMLDivElement | null>(null)
  // This link leaves with its page, so the cover is lifted in the same frame the black page appears.
  useLayoutEffect(() => () => {
    if (!cover.current) return
    cover.current.remove()
    cover.current = null
    delete document.documentElement.dataset.spreading
  }, [])

  const spread = () => {
    const box = link.current!.getBoundingClientRect()
    const x = box.x + box.width / 2, y = box.y + box.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const el = cover.current = document.createElement('div')
    el.style.cssText = 'position:fixed;inset:0;z-index:var(--z-cover);background:var(--black)'
    document.documentElement.append(el)
    document.documentElement.dataset.spreading = '' // Keeps the header above the black, see globals.css.
    el.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 550, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
    ).onfinish = () => { if (cover.current) router.push(href) }
  }

  return (
    <Link {...rest} ref={link} href={href} onNavigate={(e) => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      e.preventDefault()
      if (!cover.current) spread()
    }} />
  )
}
