import styles from './Card.module.css'
import SpreadLink from './SpreadLink'

type Props = {
  title: string
  level: 'h2' | 'h3'
  image?: string
  /** A cover fills the frame, a figure is shown whole, a logo sits small in the middle. */
  fit: 'cover' | 'figure' | 'logo'
  /** Where the picture and the title lead. */
  href?: string
  /** The page it leads to is black, so black spreads from the link. */
  spread?: boolean
  detail?: React.ReactNode
  text?: string
  /** Dates or venue, just above the links. */
  note?: string
  links?: React.ReactNode
  children?: React.ReactNode
}

export function Cards({ children }: { children: React.ReactNode }) {
  return <div className={styles.cards}>{children}</div>
}

export default function Card({ title, level: Heading, image, fit, href, spread, detail, text, note, links, children }: Props) {
  const A = spread ? SpreadLink : 'a'
  const picture = image && <img className={styles[fit]} src={image} alt="" loading="lazy" />
  return (
    <article className={styles.card}>
      {/* The title is the same link, so the picture stays out of the tab order. */}
      {href ? <A className={styles.frame} href={href} tabIndex={-1} aria-hidden="true">{picture}</A> : <div className={styles.frame}>{picture}</div>}
      <Heading className={styles.title}>{href ? <A href={href}>{title}</A> : title}</Heading>
      {detail && <p className={styles.detail}>{detail}</p>}
      {text && <p className={styles.text}>{text}</p>}
      <div className={styles.foot}>
        {note && <p className={styles.note}>{note}</p>}
        {links && <div className="links">{links}</div>}
        {children}
      </div>
    </article>
  )
}

export function ViewDetails({ href, title, spread }: { href: string; title: string; spread?: boolean }) {
  const A = spread ? SpreadLink : 'a'
  return <A className={styles.more} href={href} aria-label={`View details: ${title}`}>View details <span aria-hidden="true">→</span></A>
}
