'use client'

import type { SupabaseClient } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { authMessage, notConnected } from '@/lib/auth'
import { connected, getSupabase } from '@/lib/supabase'
import styles from './AuthForm.module.css'

type FieldProps = { label: string; hint?: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>

export function Field({ label, hint, name, ...input }: FieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} required aria-describedby={hint && `${name}-hint`} {...input} />
      {hint && <p id={`${name}-hint`} className={styles.hint}>{hint}</p>}
    </div>
  )
}

export const EmailField = () => <Field label="Email" name="email" type="email" autoComplete="email" spellCheck={false} />

export const CodeField = (props: { placeholder?: string }) => (
  <Field label="Code from your authenticator app" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} title="6 digits" {...props} />
)

export function Failure({ children }: { children: React.ReactNode }) {
  return <div role="alert">{children && <p className={styles.error}>{children}</p>}</div>
}

/** Signs in or creates the account, or with `link` adds Google to the signed-in one. Google sends people back to `returnTo`. */
export function GoogleButton({ returnTo, link, notice }: { returnTo: string; link?: boolean; notice?: string }) {
  const [error, setError] = useState('')
  async function start() {
    if (!connected) return setError(notConnected)
    setError('')
    try {
      const { auth } = await getSupabase()
      const request = {
        provider: 'google' as const,
        // Always ask which account, or "Use another account" would sign the same one back in.
        options: { redirectTo: location.origin + returnTo, queryParams: { prompt: 'select_account' } },
      }
      const { error } = link ? await auth.linkIdentity(request) : await auth.signInWithOAuth(request)
      if (error) setError(authMessage(error))
    } catch {
      setError(authMessage({}))
    }
  }
  return (
    <>
      {!link && <p className={styles.or}>or</p>}
      <button type="button" className={`btn quiet ${styles.google}`} onClick={start}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        {link ? 'Connect Google' : 'Continue with Google'}
      </button>
      <Failure>{error || notice}</Failure>
    </>
  )
}

/** Runs one Supabase call per submit. The call returns an error to show, or nothing. */
export function AuthForm({ action, submit, busyLabel, notice, onCancel, children }: {
  action: (data: Record<string, string>, client: SupabaseClient) => Promise<{ code?: string } | null | void>
  submit: string
  busyLabel: string
  notice?: string
  /** Pairs a smaller submit button with Cancel, for a form inside a page. */
  onCancel?: () => void
  children: React.ReactNode
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { if (connected) getSupabase().catch(() => {}) }, []) // Ready before the form is sent.
  async function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    if (!connected) return setError(notConnected)
    // Read now: the event has no form after the first wait.
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>
    setBusy(true)
    setError('')
    try {
      const failure = await action(data, await getSupabase())
      if (failure) setError(authMessage(failure))
    } catch {
      setError(authMessage({}))
    } finally {
      setBusy(false)
    }
  }
  return (
    // method="post" keeps passwords out of the address bar if the form is sent before hydration.
    <form method="post" onSubmit={onSubmit} aria-busy={busy}>
      {children}
      <Failure>{error || notice}</Failure>
      {onCancel ? (
        <div className={styles.pair}>
          <button type="button" className="btn quiet" disabled={busy} onClick={onCancel}>Cancel</button>
          <button className="btn" disabled={busy}>{busy ? busyLabel : submit}</button>
        </div>
      ) : <button className="btn wide" disabled={busy}>{busy ? busyLabel : submit}</button>}
    </form>
  )
}
