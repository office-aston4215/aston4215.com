'use client'

import { useBrowserValue } from '@/lib/browser'
import { siteUrl } from '@/lib/meta'

/** GitHub Pages cannot send frame-ancestors, so account forms refuse to render inside another site's frame. */
export default function FrameGuard({ children }: { children: React.ReactNode }) {
  const framed = useBrowserValue(() => window.top !== window.self, false)
  if (!framed) return children
  return (
    <p>
      For your security, this page only works in its own tab.{' '}
      <a className="link" href={siteUrl} target="_blank" rel="noreferrer">Open Aston4215</a>
    </p>
  )
}
