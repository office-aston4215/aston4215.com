import { pageMeta } from '@/lib/meta'
import ClarkConsent from './ClarkConsent'

export const metadata = pageMeta('/projects/clark/oauth/consent', 'Connect to Clark', 'Choose whether an app can use your Clark.')

export default function ClarkConsentPage() {
  return <ClarkConsent />
}
