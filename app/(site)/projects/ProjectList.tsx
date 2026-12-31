import type { Project } from '@/lib/content'
import Card, { Cards, ViewDetails } from '../_components/Card'

/** Every project page on this site is black. */
const black = (p: Project) => p.href.startsWith('/')

export default function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <Cards>
      {projects.map((p) => (
        <Card key={p.title} title={p.title} level="h3" image={p.image} fit="cover" href={p.href} spread={black(p)} text={p.summary}
          links={p.links.map((l) => <a key={l.label} className="link" href={l.href} aria-label={`${l.label}: ${p.title}`}>{l.label}</a>)}>
          <ViewDetails href={p.href} title={p.title} spread={black(p)} />
        </Card>
      ))}
    </Cards>
  )
}
