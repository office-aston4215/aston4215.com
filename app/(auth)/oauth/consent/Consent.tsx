'use client'

import type { OAuthAuthorizationDetails } from '@supabase/supabase-js'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Failure } from '@/components/AuthForm'
import { authMessage, scopeLabels, withNext } from '@/lib/auth'
import { connected, getSupabase, signOut, useUser } from '@/lib/supabase'
import styles from '../../auth.module.css'

export default function Consent() {
  const user = useUser()
  const userId = user === undefined ? undefined : user?.id ?? null
  const router = useRouter()
  const [request, setRequest] = useState<OAuthAuthorizationDetails>()
  const [invalid, setInvalid] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const id = new URLSearchParams(location.search).get('authorization_id')
    if (!connected || !id) return setInvalid(true)
    if (userId === undefined) return
    if (userId === null) return router.replace(withNext('/login', `/oauth/consent?authorization_id=${encodeURIComponent(id)}`))
    let stale = false
    getSupabase().then((client) => client.auth.oauth.getAuthorizationDetails(id)).then(({ data }) => {
      if (stale) return
      if (!data) setInvalid(true)
      else if ('authorization_id' in data) setRequest(data)
      else location.assign(data.redirect_url) // Allowed before, so go straight on.
    }, () => { if (!stale) setInvalid(true) })
    return () => { stale = true }
  }, [userId, router])

  async function decide(allow: boolean) {
    if (!request) return
    setBusy(true)
    setError('')
    try {
      // We navigate ourselves, so the page can show an error instead of leaving on one.
      const options = { skipBrowserRedirect: true }
      const { oauth } = (await getSupabase()).auth
      const { data, error } = allow
        ? await oauth.approveAuthorization(request.authorization_id, options)
        : await oauth.denyAuthorization(request.authorization_id, options)
      if (data) return location.assign(data.redirect_url)
      setError(authMessage(error))
    } catch {
      setError(authMessage({}))
    }
    setBusy(false)
  }

  if (invalid) return (
    <>
      <h1>This request does not work</h1>
      <p className={styles.lede}>It has expired or is incomplete. Go back to the project and sign in again from there.</p>
      <Link className="btn wide" href="/projects">See projects</Link>
    </>
  )
  if (!request) return <p role="status">Checking the request…</p>

  return (
    <div aria-busy={busy}>
      <h1>Continue to {request.client.name}?</h1>
      <p className={styles.lede}>You are signed in as {request.user.email}. You will be sent to {new URL(request.redirect_uri).host}.</p>
      <p className={styles.lede}>{request.client.name} will be able to:</p>
      <ul className={styles.scopes}>
        {scopeLabels(request.scope).map((s) => <li key={s}>{s}</li>)}
        {/* Supabase puts saved profile details in every project's token, whatever it asked for. */}
        {user?.user_metadata.phone_number && <li>See the phone number you saved</li>}
      </ul>
      <Failure>{error}</Failure>
      <button type="button" className="btn wide" disabled={busy} onClick={() => decide(true)}>Allow</button>
      <button type="button" className="btn quiet wide" disabled={busy} onClick={() => decide(false)}>Cancel</button>
      <div className={styles.foot}>
        <button type="button" className="link" onClick={signOut}>Use another account</button>
      </div>
    </div>
  )
}
