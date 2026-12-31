'use client'

import { useEffect, useRef } from 'react'
import { parts, pose, settled, travelled } from '@/lib/walk'
import styles from './clark.module.css'

/**
 * The logo, walking in. The CSS animation carries it across the page; this moves its legs to match, and ends on the logo's own outline.
 * With reduced motion there is no animation, so it simply stands there.
 */
export default function Wolf({ d }: { d: string }) {
  const svg = useRef<SVGSVGElement>(null)
  const logo = parts(d)

  useEffect(() => {
    const el = svg.current!
    const walk = el.getAnimations()[0]
    if (!walk) return
    const [far, near] = el.querySelectorAll('path')
    const { delay = 0, duration } = walk.effect!.getTiming()
    const time = () => (walk.startTime === null ? 0 : (+document.timeline.currentTime! - +walk.startTime - delay) / +duration!)
    const draw = ({ body, hind, front }: typeof logo, outline: number) => {
      far.setAttribute('d', hind + front)
      near.setAttribute('d', body)
      near.setAttribute('stroke-width', `${outline}`)
    }

    // The distance in the logo's units, from where the wolf is now.
    const left = parseFloat(getComputedStyle(el).translate) / (el.clientWidth / 740)
    const distance = left / (1 - travelled(time()))
    let frame = 0
    const step = () => {
      const s = time()
      if (!(distance > 0) || s >= settled(distance)) return draw(logo, 0)
      draw(pose(logo, Math.max(0, s), distance), 12 * Math.min(1, 3 * Math.max(0, 1 - s)))
      frame = requestAnimationFrame(step)
    }
    step()
    return () => cancelAnimationFrame(frame)
  }, [d])

  // The black outline keeps the near legs apart from the far ones when they cross.
  return (
    <svg ref={svg} className={styles.clark} viewBox="140 112 740 800" role="img" aria-label="Clark, a white wolf looking up">
      <path d={logo.hind + logo.front} />
      <path d={logo.body} stroke="var(--black)" strokeWidth={0} paintOrder="stroke" />
    </svg>
  )
}
