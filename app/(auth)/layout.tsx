import type { Metadata } from 'next'
import FrameGuard from '@/components/FrameGuard'
import styles from './auth.module.css'

export const metadata: Metadata = { robots: { index: false } }

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.stage}>
      <div data-auth className={styles.panel}>
        <noscript>Turn on JavaScript to use your account.</noscript>
        <FrameGuard>{children}</FrameGuard>
      </div>
    </div>
  )
}
