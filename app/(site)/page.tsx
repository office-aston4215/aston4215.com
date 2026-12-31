import Link from 'next/link'
import { Fragment } from 'react'
import { contacts, home, profile, projects, publications, research } from '@/lib/content'
import { pageMeta, siteUrl } from '@/lib/meta'
import { ViewDetails } from './_components/Card'
import PublicationList from './_components/PublicationList'
import SpreadLink from './_components/SpreadLink'
import styles from './home.module.css'

export const metadata = { ...pageMeta('/', profile.name, profile.searchDescription), title: { absolute: profile.name } }

/** Tells Google the site's name and whose profile this is. */
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: 'Aston4215', alternateName: profile.name, url: `${siteUrl}/` },
    {
      '@type': 'ProfilePage',
      url: `${siteUrl}/`,
      mainEntity: {
        '@type': 'Person',
        name: profile.name,
        url: `${siteUrl}/`,
        image: `${siteUrl}/portrait.webp`,
        description: profile.searchDescription,
        email: profile.email,
        affiliation: { '@type': 'CollegeOrUniversity', name: 'Korea Advanced Institute of Science and Technology', alternateName: 'KAIST', url: 'https://www.kaist.ac.kr/' },
        knowsAbout: profile.interests,
        sameAs: contacts.filter((c) => c.href.startsWith('https:')).map((c) => c.href),
      },
    },
  ],
}

export default function HomePage() {
  const featured = publications.filter((p) => p.featured)
  const [lab] = research
  const [project] = projects
  return (
    <div className={`wrap ${styles.home}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <section className={`${styles.pair} ${styles.hero}`}>
        <div>
          <h1 className={styles.name}>{profile.name}</h1>
          <p className={styles.role}>{profile.role[0]}<br />{profile.role[1]}</p>
          <dl className={styles.facts}>
            {profile.facts.map((f) => <Fragment key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></Fragment>)}
            <dt>Interests</dt>
            <dd>{profile.interests.join(', ')}</dd>
            <dt>Email</dt>
            <dd><a className="link" href={`mailto:${profile.email}`}>{profile.email}</a></dd>
          </dl>
          <div className={styles.actions}>
            <Link className="btn" href="/cv">View CV</Link>
          </div>
        </div>
        <img className={styles.portrait} src="/portrait.webp" width={800} height={1029} alt={`Portrait of ${profile.name}`} fetchPriority="high" />
      </section>

      <div className={`${styles.pair} ${styles.row}`}>
        <div>
          <section>
            <h2 className="heading">About</h2>
            <p className={styles.about}>{home.about}</p>
          </section>
          <section className={styles.current}>
            <h2 className="heading">Current research</h2>
            <div className={styles.lab}>
              {lab.logo && <img src={lab.logo} alt="" />}
              <div>
                <h3 className={styles.entry}><a className="link" href={lab.href}>{lab.title}</a></h3>
                <p className={styles.text}>{lab.detail}</p>
                <p className={styles.meta}>{lab.period}</p>
              </div>
            </div>
          </section>
        </div>
        <section>
          <h2 className="heading">News</h2>
          <ul className={styles.news}>
            {home.news.map((n) => <li key={n.text}><span>{n.date}</span>{n.text}</li>)}
          </ul>
        </section>
      </div>

      {featured.length > 0 && <section className={styles.row}>
        <h2 className="heading">Selected publications</h2>
        <div className={`links ${styles.all}`}><Link className="link" href="/publications">All publications</Link></div>
        <PublicationList papers={featured} />
      </section>}

      <section className={`${styles.pair} ${styles.row}`}>
        <div>
          <h2 className="heading">Selected project</h2>
          <h3 className={styles.entry}><SpreadLink href={project.href}>{project.title}</SpreadLink></h3>
          <p className={styles.text}>{project.summary}</p>
          <div className={`links ${styles.more}`}>
            <ViewDetails href={project.href} title={project.title} spread />
          </div>
        </div>
        {/* The title is the same link, so the picture stays out of the tab order. */}
        <SpreadLink className={styles.picture} href={project.href} tabIndex={-1} aria-hidden="true"><img src={project.image} alt="" loading="lazy" /></SpreadLink>
      </section>
    </div>
  )
}
