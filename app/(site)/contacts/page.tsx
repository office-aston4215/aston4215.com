import { contacts, profile } from '@/lib/content'
import { icons } from '@/lib/icons'
import { pageMeta } from '@/lib/meta'
import styles from './contacts.module.css'

export const metadata = pageMeta('/contacts', 'Contacts', `Contact ${profile.name} at KAIST by email for research or general inquiries, or find the GitHub, LinkedIn and Instagram profiles.`)

const isEmail = (c: (typeof contacts)[number]) => c.href.startsWith('mailto:')
const groups = [
  { heading: 'Email', items: contacts.filter(isEmail) },
  { heading: 'Profiles', items: contacts.filter((c) => !isEmail(c)) },
]

export default function ContactsPage() {
  return (
    <div className="wrap page">
      <h1 className="title">Contacts</h1>
      {groups.map((g) => (
        <section key={g.heading} className={`columns ${styles.contacts}`}>
          <h2 className="heading">{g.heading}</h2>
          <ul>
            {g.items.map((c) => (
              <li key={c.label}>
                <a href={c.href}>
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={icons[c.icon]} /></svg>
                  <strong>{c.label}</strong>
                  <span className="link">{c.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
