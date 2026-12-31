'use client'

import type { OAuthAuthorizationDetails, SupabaseClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Failure, Field } from '@/components/AuthForm'
import { useBrowserValue } from '@/lib/browser'
import { followsShown, grantUrl, isAuthorizationId, isSafeRedirect } from '@/lib/clark'
import { key, url } from '@/lib/supabase'
import styles from '../../../../auth.module.css'

const messages: Record<string, string> = {
  invalid_credentials: 'That email and password do not match. Check both, then try again.',
  mfa_verification_failed: 'That code is wrong. Enter the current one from your authenticator app.',
  mfa_challenge_expired: 'That code took too long. Enter the current one.',
  over_request_rate_limit: 'Too many attempts. Wait a few minutes, then try again.',
}
const message = (error: { code?: string }) => messages[error.code ?? ''] ?? 'That did not go through. Check your connection and try again.'
const refused = 'This app returns to an address that is not safe to open, so nothing was sent to it. Close this tab.'

/** The session lives in this page's memory only: it has passed a second factor, unlike the one the rest of the site keeps. */
let loading: Promise<SupabaseClient> | undefined
function clarkClient() {
  loading ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url!, key!, {
    auth: { storageKey: 'clark-consent', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  }))
  loading.catch(() => { loading = undefined }) // Offline: the next call tries again.
  return loading
}

/** Asks Clark itself to let the app in. Supabase gives apps tokens without a second factor, so Clark trusts this grant instead. Returns why not. */
async function grant(client: SupabaseClient, app: { id: string; name: string }): Promise<string | undefined> {
  const { data } = await client.auth.getSession()
  if (!data.session) return 'Your sign-in ended. Reload this page and sign in again.'
  try {
    const response = await fetch(grantUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${data.session.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: app.id, client_name: app.name }),
    })
    if (response.ok) return
    const body = await response.json().catch(() => ({}))
    return `Clark did not let this app in (${body.error ?? response.status}). Nothing was allowed.`
  } catch {
    return 'Clark did not answer. Its PC may be off. Nothing was allowed, so try again later.'
  }
}

type Step = { name: 'sign-in' } | { name: 'code'; factorId: string } | { name: 'request'; request: OAuthAuthorizationDetails } | { name: 'expired' }

export default function ClarkConsent() {
  // undefined in the static HTML, before the address is known.
  const id = useBrowserValue<string | null | undefined>(() => new URLSearchParams(location.search).get('authorization_id'), undefined)
  const [step, setStep] = useState<Step>({ name: 'sign-in' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)

  // The last form had the focus and is gone. The code field takes it by itself.
  useEffect(() => { if (step.name === 'request' || step.name === 'expired') heading.current?.focus() }, [step.name])

  /** Runs one step. It returns an error to show, true when the page is leaving, or nothing. */
  async function run(work: (client: SupabaseClient) => Promise<string | true | void>) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const result = await work(await clarkClient())
      if (result === true) return // Leaving: the buttons stay off.
      if (result) setError(result)
    } catch {
      setError(message({}))
    }
    setBusy(false)
  }

  const submit = (work: (client: SupabaseClient, data: Record<string, string>) => Promise<string | true | void>) => (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>
    run((client) => work(client, data))
  }

  const signIn = submit(async (client, { email, password }) => {
    const { error } = await client.auth.signInWithPassword({ email, password })
    if (error) return message(error)
    const { data, error: failed } = await client.auth.mfa.listFactors()
    if (failed) return message(failed)
    const [factor] = data.totp
    if (!factor) return 'This account has no authenticator app, so it cannot allow access.'
    setStep({ name: 'code', factorId: factor.id })
  })

  const verify = submit(async (client, { code }) => {
    if (step.name !== 'code' || !isAuthorizationId(id)) return
    const { error } = await client.auth.mfa.challengeAndVerify({ factorId: step.factorId, code })
    if (error) return message(error)
    const { data: level } = await client.auth.mfa.getAuthenticatorAssuranceLevel()
    if (level?.currentLevel !== 'aal2') return 'The code was not accepted. Try the current one.'
    const { data, error: failed } = await client.auth.oauth.getAuthorizationDetails(id)
    if (failed) return failed.status && failed.status < 500 ? setStep({ name: 'expired' }) : message(failed)
    if ('authorization_id' in data) return setStep({ name: 'request', request: data })
    // Allowed before, so go straight on. No address was shown to compare with.
    if (!isSafeRedirect(data.redirect_url)) return refused
    location.assign(data.redirect_url)
    return true
  })

  const decide = (request: OAuthAuthorizationDetails, allow: boolean) => run(async (client) => {
    if (allow) {
      const problem = await grant(client, request.client)
      if (problem) return problem
    }
    // We navigate ourselves, after checking the address.
    const options = { skipBrowserRedirect: true }
    const { oauth } = client.auth
    const { data, error } = allow
      ? await oauth.approveAuthorization(request.authorization_id, options)
      : await oauth.denyAuthorization(request.authorization_id, options)
    if (error) return message(error)
    if (!followsShown(data.redirect_url, request.redirect_uri)) return refused
    location.assign(data.redirect_url)
    return true
  })

  if (id === undefined) return <p role="status">Checking the request…</p>

  if (!isAuthorizationId(id) || step.name === 'expired') return (
    <>
      <h1 ref={heading} tabIndex={-1}>This request does not work</h1>
      <p className={styles.lede}>It has expired or is incomplete. Go back to the app and connect to Clark again from there.</p>
      <Link className="btn wide" href="/projects/clark">See Clark</Link>
    </>
  )

  if (step.name === 'sign-in') return (
    <>
      <h1>Connect to Clark</h1>
      <p className={styles.lede}>An app is asking to use your Clark. Sign in with the aston4215.com account your Clark uses to see which one.</p>
      {/* method="post" keeps passwords out of the address bar if the form is sent before hydration. */}
      <form key="sign-in" method="post" onSubmit={signIn} aria-busy={busy}>
        <Field label="Email" name="email" type="email" autoComplete="username" spellCheck={false} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" />
        <Failure>{error}</Failure>
        <button className="btn wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </>
  )

  if (step.name === 'code') return (
    <>
      <h1>Enter your code</h1>
      <p className={styles.lede}>Open your authenticator app and enter the 6 digits for this account.</p>
      <form key="code" method="post" onSubmit={verify} aria-busy={busy}>
        <Field label="Code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} title="6 digits" autoFocus />
        <Failure>{error}</Failure>
        <button className="btn wide" disabled={busy}>{busy ? 'Checking…' : 'Continue'}</button>
      </form>
    </>
  )

  const { request } = step
  const name = request.client.name || request.client.id
  const safe = isSafeRedirect(request.redirect_uri)
  return (
    <div aria-busy={busy}>
      <h1 ref={heading} tabIndex={-1}>Connect {name} to Clark?</h1>
      <p className={styles.lede}>You are signed in as {request.user.email}. The app chose its own name, so check the address you will be sent to:</p>
      <p className={styles.address}>{request.redirect_uri}</p>
      <p className={styles.lede}>It will be able to:</p>
      <ul className={styles.scopes}>
        <li>Read what Clark remembers</li>
        <li>Add new memories</li>
        {/* Supabase puts these in every app's token, whatever it asked for. */}
        <li>See your email address and the profile details you saved</li>
      </ul>
      <Failure>{error || (!safe && 'This app returns to an address that is neither https nor this computer, so it cannot be allowed.')}</Failure>
      {safe && <button type="button" className="btn wide" disabled={busy} onClick={() => decide(request, true)}>Allow</button>}
      <button type="button" className="btn quiet wide" disabled={busy} onClick={() => decide(request, false)}>Cancel</button>
    </div>
  )
}
