'use client'

import { useLayoutEffect } from 'react'

/**
 * Lets the page's own CSS play an element's motion when it scrolls into view: data-state goes from "wait" to "go" once.
 * Elements are [data-reveal] and the children of [data-reveal-each]. Those that arrive together get --i, their order.
 * Without this script, or with reduced motion, nothing is ever hidden.
 */
export default function Reveal() {
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // The tall top margin also plays what a jump (End, a link, find in page) has passed.
    const sight = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
        const el = target as HTMLElement
        el.style.setProperty('--i', `${i}`)
        el.dataset.state = 'go'
        sight.unobserve(el)
      })
    }, { rootMargin: '100000px 0px -15% 0px' })
    for (const el of document.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-each] > *')) {
      // After a reload in the middle of the page, what is already on screen stays.
      if (scrollY > 0 && el.getBoundingClientRect().top < innerHeight) continue
      el.dataset.state = 'wait'
      sight.observe(el)
    }
    return () => sight.disconnect()
  }, [])
  return null
}
