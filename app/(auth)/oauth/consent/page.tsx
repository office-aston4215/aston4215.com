import { pageMeta } from '@/lib/meta'
import Consent from './Consent'

export const metadata = pageMeta('/oauth/consent', 'Continue to project', 'Choose whether a project can use your Aston4215 account.')

export default function ConsentPage() {
  return <Consent />
}
