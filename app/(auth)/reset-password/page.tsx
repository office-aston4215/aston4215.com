import { pageMeta } from '@/lib/meta'
import ResetPassword from './ResetPassword'

export const metadata = pageMeta('/reset-password', 'New password', 'Choose a new password for your Aston4215 account.')

export default function ResetPasswordPage() {
  return <ResetPassword />
}
