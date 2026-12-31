'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './clark.module.css'

/** How fast each part of the film plays, by the second it ends at: the run, the crouch, the turn, and the head going up. About 3.6 seconds in all, from 6.6. */
const speeds = [[2, 2], [3, 2], [5.6, 2], [Infinity, 1.25]] as const

/**
 * The wolf runs in, turns and becomes the logo. When the film ends, or cannot play, the sharp logo takes its place.
 * With reduced motion the film is never loaded.
 */
export default function Wolf() {
  const film = useRef<HTMLVideoElement>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const video = film.current!
    let frame = 0
    let left = false // Pausing below also rejects play(); that is not a film that cannot play.
    const pace = () => {
      const speed = speeds.find(([end]) => video.currentTime < end)![1]
      if (video.playbackRate !== speed) video.playbackRate = speed
      const { currentTime: t, offsetWidth: width } = video
      const left = video.parentElement!.getBoundingClientRect().left + video.offsetLeft
      // The film crouches with its nose 12% of its width beyond the logo's right edge, close to the page's. So the wolf stops that much earlier,
      // though not left of the page's middle (a phone has no room), and makes it up while it turns, from 3.5s to 5.5s.
      const back = Math.max(0, Math.min(0.12 * width, left + 0.575 * width - document.documentElement.clientWidth / 2))
      const turn = Math.min(1, Math.max(0, (t - 3.5) / 2))
      // The film's left edge cuts the wolf until 1.05s, so it stays beyond the page's until then: the run starts further left and ends at 2.1s.
      // The curve is the wolf's own way of slowing down, so its run is only longer. 2.83 is 1 / (1 - 1.05 / 2.1) ** 1.5.
      const run = 2.83 * Math.max(0, left - back) * Math.max(0, 1 - t / 2.1) ** 1.5
      video.style.translate = `${-run - back * (1 - turn * turn * (3 - 2 * turn))}px`
      frame = requestAnimationFrame(pace)
    }
    pace()
    video.muted = true // React leaves the attribute out of the HTML, and a film with sound may not start by itself.
    video.play().catch(() => { if (!left) setDone(true) })
    return () => { left = true; cancelAnimationFrame(frame); video.pause() }
  }, [])

  return (
    <div className={styles.clark} data-done={done || undefined}>
      <video ref={film} src="/projects/clark.mp4" preload="none" muted playsInline aria-hidden="true" onEnded={() => setDone(true)} />
      <img src="/projects/clark-mark.svg" width={740} height={800} alt="Clark, a white wolf looking up" />
    </div>
  )
}
