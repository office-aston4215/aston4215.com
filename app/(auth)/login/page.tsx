import { pageMeta } from '@/lib/meta'
import Login from './Login'

export const metadata = pageMeta('/login', 'Sign in', 'Sign in to your Aston4215 account.')

export default function LoginPage() {
  return <Login />
}
