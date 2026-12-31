import { cv, profile } from '@/lib/content'
import { pageMeta } from '@/lib/meta'
import Entry from './Entry'
import styles from './cv.module.css'

export const metadata = pageMeta('/cv', 'CV', `Curriculum vitae of ${profile.name}, computer science undergraduate at KAIST: education, AI and robotics research experience, awards, teaching and skills.`)

export default function CvPage() {
  return (
    <div className="wrap page">
      <div className={styles.cvHead}>
        <h1 className="title">CV</h1>
        {profile.cvPdf && <a className="btn" href={profile.cvPdf} download>Download PDF</a>}
      </div>
      <div className={`columns ${styles.cv}`}>
        <nav className={styles.toc} aria-label="CV sections">
          {cv.map((s) => <a key={s.id} href={`#${s.id}`}>{s.heading}</a>)}
        </nav>
        <div>
          {cv.map((s) => (
            <section key={s.id} id={s.id} className={styles.section}>
              <h2 className="heading">{s.heading}</h2>
              {s.dated ? (
                <ul className={styles.dated}>
                  {s.entries.map((e) => (
                    <li key={e.title}><span className={styles.date}>{e.period}</span><div><h3>{e.title}</h3><p>{e.detail}</p></div></li>
                  ))}
                </ul>
              ) : s.entries.map((e) => <Entry key={e.title} entry={e} />)}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
