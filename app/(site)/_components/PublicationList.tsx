'use client'

import { Fragment, useState } from 'react'
import { profile, type Publication } from '@/lib/content'
import Card, { Cards, ViewDetails } from './Card'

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
    <Card title={paper.title} level="h3" image={paper.image} fit="figure" href={paper.href} note={`${paper.venue}, ${paper.year}`}
      detail={paper.authors.split(profile.name).map((part, i) => <Fragment key={i}>{i > 0 && <b>{profile.name}</b>}{part}</Fragment>)}
      links={<>
        {paper.links.map((l) => <a key={l.label} className="link" href={l.href} aria-label={`${l.label}: ${paper.title}`}>{l.label}</a>)}
        {paper.bibtex && <button type="button" className="link" onClick={copy}>Copy BibTeX</button>}
        <span role="status" className="soft">{copied}</span>
      </>}>
      <ViewDetails href={paper.href} title={paper.title} />
    </Card>
  )
}
