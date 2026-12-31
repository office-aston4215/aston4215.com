import Link from 'next/link'
import styles from './Tabs.module.css'

const tabs = [
  { href: '/projects/clark', label: 'Overview' },
  { href: '/projects/clark/docs', label: 'Docs' },
]

/** The two pages about Clark. They look like tabs and are links, so each has an address of its own. */
export default function Tabs({ current }: { current: 'Overview' | 'Docs' }) {
  return (
    <nav className={styles.tabs} aria-label="Clark">
      {tabs.map(({ href, label }) => <Link key={href} href={href} aria-current={label === current ? 'page' : undefined}>{label}</Link>)}
    </nav>
  )
}
