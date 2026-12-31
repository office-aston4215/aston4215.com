import { pageMeta } from '@/lib/meta'
import Signup from './Signup'

export const metadata = pageMeta('/signup', 'Create account', 'Create an Aston4215 account.')

export default function SignupPage() {
  return <Signup />
}
