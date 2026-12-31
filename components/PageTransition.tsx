'use client'

import { usePathname } from 'next/navigation'
import { ViewTransition } from 'react'

/** The key makes every page an exit and an enter. React drops page-wide transitions that only change a layout's contents. */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  return <ViewTransition key={usePathname()} default="none" enter="page" exit="page">{children}</ViewTransition>
}
