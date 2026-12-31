'use client'

import { useLayoutEffect } from 'react'

/**
 * Lets the page's own CSS play an element's motion when it scrolls into view: data-state goes from "wait" to "go" once.
 * data-reveal="0.6" waits until that share of the element is in sight, for a picture that must be seen whole.
 * Elements are [data-reveal] and the children of [data-reveal-each]. Those that arrive together get --i, their order.
 * Without this script, or with reduced motion, nothing is ever hidden.
 */
export default function Reveal() {
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // The tall top margin also plays what a jump (End, a link, find in page) has passed.
    // Without a number, data-reveal is "true" in the page: any part in sight is enough.
    const share = (el: Element) => Number((el as HTMLElement).dataset.reveal) || 0
    const sight = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting && e.intersectionRatio >= share(e.target)).forEach(({ target }, i) => {
        const el = target as HTMLElement
        el.style.setProperty('--i', `${i}`)
        el.dataset.state = 'go'
        sight.unobserve(el)
      })
    }, { rootMargin: '100000px 0px -15% 0px', threshold: [0, 0.6] })
    for (const el of document.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-each] > *')) {
      // After a reload in the middle of the page, what is already on screen stays.
      if (scrollY > 0 && el.getBoundingClientRect().top < innerHeight) { delete el.dataset.state; continue }
      el.dataset.state = 'wait'
      sight.observe(el)
    }
    return () => sight.disconnect()
  }, [])
  return null
}
