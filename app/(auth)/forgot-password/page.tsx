import { pageMeta } from '@/lib/meta'
import ForgotPassword from './ForgotPassword'

export const metadata = pageMeta('/forgot-password', 'Reset password', 'Get a link to reset your Aston4215 password.')

export default function ForgotPasswordPage() {
  return <ForgotPassword />
}
