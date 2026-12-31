'use client'

import { useState } from 'react'
import { publicationPlaceholders, publications, showSamples } from '@/lib/content'
import { Filters, Group } from '../_components/Groups'
import PublicationList from '../_components/PublicationList'

const papers = publications.length || !showSamples ? publications : publicationPlaceholders
const types = [...new Set(papers.map((p) => p.type))].sort()
const years = [...new Set(papers.map((p) => p.year))].sort((a, b) => b - a)

export default function Publications() {
  const [type, setType] = useState<string>('All')
  if (!papers.length) return <p className="soft">No publications yet.</p>
  const shown = papers.filter((p) => type === 'All' || p.type === type)
  return (
    <>
      <Filters label="Filter by type" options={types} value={type} onChange={setType} />
      {/* A sample, so it goes with the first real paper. A type filter leaves it out. */}
      {type === 'All' && !publications.length && <Group heading="In progress">
        <PublicationList papers={publicationPlaceholders.slice(0, 1)} />
      </Group>}
      {years.filter((y) => shown.some((p) => p.year === y)).map((y) => (
        <Group key={y} heading={y}>
          <PublicationList papers={shown.filter((p) => p.year === y)} />
        </Group>
      ))}
    </>
  )
}
