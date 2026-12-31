import Link from 'next/link'
import { profile } from '@/lib/content'
import styles from './layout.module.css'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <footer className={`wrap ${styles.footer}`}>
        <div className={styles.footerRow}>
          <span>Copyright © 2026 {profile.name} All Rights Reserved.</span>
          <Link className="link" href="/privacy">Privacy Policy</Link>
        </div>
      </footer>
    </>
  )
}
