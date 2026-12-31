import type { CvEntry } from '@/lib/content'
import styles from './Entry.module.css'

export default function Entry({ entry }: { entry: CvEntry }) {
  return (
    <div className={styles.entry}>
      <h3>{entry.title}</h3>
      {entry.period && <span className={styles.period}>{entry.period}</span>}
      <p>{entry.detail}</p>
      {entry.points && <ul className={styles.points}>{entry.points.map((p) => <li key={p}>{p}</li>)}</ul>}
    </div>
  )
}
