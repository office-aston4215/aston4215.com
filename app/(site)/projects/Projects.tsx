'use client'

import { useState } from 'react'
import { projectPlaceholders, projects, showSamples } from '@/lib/content'
import Card, { Cards } from '../_components/Card'
import { Filters, Group } from '../_components/Groups'

const all = [...projects, ...(showSamples ? projectPlaceholders.slice(projects.length - 1) : [])]
const categories = [...new Set(all.map((p) => p.category))]

export default function Projects() {
  const [category, setCategory] = useState('All')
  return (
    <>
      <Filters label="Filter by category" options={categories} value={category} onChange={setCategory} />
      {categories.filter((c) => category === 'All' || c === category).map((c) => (
        <Group key={c} heading={c}>
          <Cards>
            {all.filter((p) => p.category === c).map((p) => (
              // Every project page on this site is black.
              <Card key={p.title} title={p.title} image={p.image} fit="cover" href={p.href} spread={p.href.startsWith('/')} text={p.summary} links={p.links} />
            ))}
          </Cards>
        </Group>
      ))}
    </>
  )
}
