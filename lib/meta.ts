import type { Metadata } from 'next'

export const siteUrl = 'https://aston4215.com'

/** Every page a search engine should list. Add new pages here. */
export const publicPaths = ['/', '/publications', '/projects', '/projects/clark', '/projects/clark/docs', '/cv', '/contacts', '/privacy']

/** One place for title, description, canonical and og:url, so they always agree. */
export function pageMeta(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: 'Aston4215', type: 'website', images: '/opengraph-image.png' },
    twitter: { card: 'summary_large_image' },
  }
}
