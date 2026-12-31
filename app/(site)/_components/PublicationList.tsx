'use client'

import { Fragment, useState } from 'react'
import { profile, type Publication } from '@/lib/content'
import Card, { Cards } from './Card'

export default function PublicationList({ papers }: { papers: Publication[] }) {
  return <Cards>{papers.map((p) => <PublicationItem key={p.title} paper={p} />)}</Cards>
}

function PublicationItem({ paper }: { paper: Publication }) {
  const [copied, setCopied] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(paper.bibtex!)
      setCopied('Copied')
    } catch {
      setCopied('Copy was blocked by the browser')
    }
    setTimeout(() => setCopied(''), 2000)
  }
  return (
    <Card title={paper.title} image={paper.image} fit="figure" href={paper.href} note={`${paper.venue}, ${paper.year}`} links={paper.links}
      detail={paper.authors.split(profile.name).map((part, i) => <Fragment key={i}>{i > 0 && <b>{profile.name}</b>}{part}</Fragment>)}>
      {paper.bibtex && <button type="button" className="link" onClick={copy}>Copy BibTeX</button>}
      <span role="status" className="soft">{copied}</span>
    </Card>
  )
}
