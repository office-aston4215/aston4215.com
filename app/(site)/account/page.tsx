import FrameGuard from '@/components/FrameGuard'
import { pageMeta } from '@/lib/meta'
import Account from './Account'

export const metadata = { ...pageMeta('/account', 'My page', 'Your Aston4215 account.'), robots: { index: false } }

export default function AccountPage() {
  return (
    <div className="wrap page">
      <h1 className="title">My page</h1>
      <noscript>Turn on JavaScript to use your account.</noscript>
      <FrameGuard><Account /></FrameGuard>
    </div>
  )
}
