import type { Link } from '@/lib/content'
import styles from './Card.module.css'
import SpreadLink from './SpreadLink'

type Props = {
  title: string
  image?: string
  /** A cover fills the frame, a figure is shown whole. */
  fit: 'cover' | 'figure'
  /** Where the picture, the title and View details lead. */
  href: string
  /** The page it leads to is black, so black spreads from the link. */
  spread?: boolean
  detail?: React.ReactNode
  text?: string
  /** Venue and year, just above the links. */
  note?: string
  links: Link[]
  /** What stands after the links, on the same line. */
  children?: React.ReactNode
}

export function Cards({ children }: { children: React.ReactNode }) {
  return <div className={styles.cards}>{children}</div>
}

export default function Card({ title, image, fit, href, spread, detail, text, note, links, children }: Props) {
  const A = spread ? SpreadLink : 'a'
  return (
    <article className={styles.card}>
      {/* The title is the same link, so the picture stays out of the tab order. */}
      <A className={styles.frame} href={href} tabIndex={-1} aria-hidden="true">{image && <img className={styles[fit]} src={image} alt="" loading="lazy" />}</A>
      <h3 className={styles.title}><A href={href}>{title}</A></h3>
      {detail && <p className={styles.detail}>{detail}</p>}
      {text && <p className={styles.text}>{text}</p>}
      <div className={styles.foot}>
        {note && <p className={styles.note}>{note}</p>}
        <div className="links">
          {links.map((l) => <a key={l.label} className="link" href={l.href} aria-label={`${l.label}: ${title}`}>{l.label}</a>)}
          {children}
        </div>
        <ViewDetails href={href} title={title} spread={spread} />
      </div>
    </article>
  )
}

export function ViewDetails({ href, title, spread }: { href: string; title: string; spread?: boolean }) {
  const A = spread ? SpreadLink : 'a'
  return <A className={styles.more} href={href} aria-label={`View details: ${title}`}>View details <span aria-hidden="true">→</span></A>
}
