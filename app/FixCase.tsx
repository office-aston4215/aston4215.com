'use client'

import { useEffect } from 'react'
import { publicPaths } from '@/lib/meta'

const paths = [...publicPaths, '/login', '/signup', '/account']

/** GitHub Pages paths are case-sensitive, so send /CV to /cv and /Projects to /projects. */
export default function FixCase() {
  useEffect(() => {
    const here = location.pathname.replace(/\/$/, '')
    const match = paths.find((p) => p.toLowerCase() === here.toLowerCase())
    if (match && match !== here) location.replace(match + location.search + location.hash)
  }, [])
  return null
}
