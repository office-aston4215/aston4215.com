import { profile, samplePages } from '@/lib/content'
import { pageMeta } from '@/lib/meta'
import Publications from './Publications'

export const metadata = {
  ...pageMeta('/publications', 'Publications', `Papers, preprints and research in progress by ${profile.name}, a KAIST researcher in artificial intelligence and information security.`),
  robots: { index: !samplePages.includes('/publications') },
}

export default function PublicationsPage() {
  return (
    <div className="wrap page">
      <h1 className="title">Publications</h1>
      <Publications />
    </div>
  )
}
