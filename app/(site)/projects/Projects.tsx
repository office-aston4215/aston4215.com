'use client'

import { useState } from 'react'
import { projectPlaceholders, projects } from '@/lib/content'
import { Filters, Group } from '../_components/Groups'
import ProjectList from './ProjectList'

const all = [...projects, ...projectPlaceholders.slice(projects.length - 1)]
const categories = [...new Set(all.map((p) => p.category))]

export default function Projects() {
  const [category, setCategory] = useState('All')
  return (
    <>
      <Filters label="Filter by category" options={categories} value={category} onChange={setCategory} />
      {categories.filter((c) => category === 'All' || c === category).map((c) => (
        <Group key={c} heading={c}>
          <ProjectList projects={all.filter((p) => p.category === c)} />
        </Group>
      ))}
    </>
  )
}
