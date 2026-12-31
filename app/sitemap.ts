import type { MetadataRoute } from 'next'
import { samplePages } from '@/lib/content'
import { publicPaths, siteUrl } from '@/lib/meta'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.filter((path) => !samplePages.includes(path)).map((path) => ({ url: siteUrl + path.replace(/\/?$/, '/') }))
}
