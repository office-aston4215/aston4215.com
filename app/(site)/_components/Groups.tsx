import styles from './Groups.module.css'

/** The row of buttons above the groups on /publications and /projects. */
export function Filters({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (option: string) => void }) {
  return (
    <div className={styles.filters} role="group" aria-label={label}>
      {['All', ...options].map((o) => (
        <button key={o} type="button" className={styles.filter} aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>
      ))}
    </div>
  )
}

/** A heading on the left, its cards on the right. */
export function Group({ heading, children }: { heading: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className={`columns ${styles.group}`}>
      <h2 className="heading">{heading}</h2>
      {children}
    </section>
  )
}
