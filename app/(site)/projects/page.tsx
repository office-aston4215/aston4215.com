import { profile, samplePages } from '@/lib/content'
import { pageMeta } from '@/lib/meta'
import Projects from './Projects'

export const metadata = {
  ...pageMeta('/projects', 'Projects', `Software projects by ${profile.name}, including Clark, a personal AI assistant that works across your PC, phone and watch.`),
  robots: { index: !samplePages.includes('/projects') },
}

export default function ProjectsPage() {
  return (
    <div className="wrap page">
      <h1 className="title">Projects</h1>
      <Projects />
    </div>
  )
}
