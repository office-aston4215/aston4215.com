'use client'

import type { SupabaseClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AuthForm, CodeField, Field, GoogleButton } from '@/components/AuthForm'
import { authenticator, confirmsEmail, profileUpdate, savedName, withNext } from '@/lib/auth'
import { useReturnNotice } from '@/lib/browser'
import { changePassword, signOut, useUser } from '@/lib/supabase'
import Authenticator from './Authenticator'
import styles from './account.module.css'

const editing = { open: 'Edit', submit: 'Save', busy: 'Saving…', red: false }
const adding = { open: 'Add', submit: 'Add', busy: 'Adding…', red: false }
const deleting = { open: 'Delete', submit: 'Delete', busy: 'Deleting…', red: true }

/** Shows a value, and in its place a form while someone is changing it. Each row saves by itself: its profile fields, or whatever `action` does. */
function EditRow({ label, value, action, words = editing, children }: {
  label: string
  value: React.ReactNode
  action?: (data: Record<string, string>, client: SupabaseClient) => Promise<{ code?: string } | null | void>
  words?: typeof editing
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const form = useRef<HTMLDivElement>(null)
  const edit = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const input = open && form.current?.querySelector<HTMLInputElement>('input:not([type=hidden])')
    if (!input) return
    input.focus()
    input.setSelectionRange(input.value.length, input.value.length)
  }, [open])
  function close() {
    flushSync(() => setOpen(false)) // Edit has to be back before it can take the focus.
    edit.current?.focus()
  }
  return (
    <li className={styles.row}>
      <span className={styles.label}>{label}</span>
      {open ? (
        // Escape also ends Korean composition, and that must not close the form.
        <div ref={form} className={`${styles.edit} ${words.red ? styles.remove : ''}`} onKeyDown={(e) => { if (e.key === 'Escape' && !e.nativeEvent.isComposing) close() }}>
          <AuthForm
            submit={words.submit}
            busyLabel={words.busy}
            onCancel={close}
            action={action ?? (async (data, client) => {
              const { error } = await client.auth.updateUser(profileUpdate(data))
              if (error) return error
              setSaved(true)
              close()
            })}
          >
            {children}
          </AuthForm>
        </div>
      ) : <span className={styles.value}>{value}</span>}
      <div className={styles.end}>
        <span role="status">{saved && 'Saved'}</span>
        {!open && (
          <button ref={edit} type="button" aria-label={words.red ? label : `${words.open} ${label.toLowerCase()}`} className={words.red ? styles.red : undefined} onClick={() => { setSaved(false); setOpen(true) }}>
            <span className="link">{words.open}</span>
          </button>
        )}
      </div>
    </li>
  )
}

export default function Account() {
  const user = useUser()
  const router = useRouter()
  const notice = useReturnNotice()
  /** Why the account is signed out here on purpose. */
  const [ended, setEnded] = useState<{ message: string; signIn?: boolean }>()
  useEffect(() => { if (user === null && !ended) router.replace(withNext('/login', '/account')) }, [user, ended, router])

  // The focused button is gone, so the message takes the focus.
  if (ended) return (
    <>
      <p tabIndex={-1} ref={(p) => p?.focus()}>{ended.message}</p>
      {ended.signIn && <Link className={`btn ${styles.again}`} href={withNext('/login', '/account')}>Sign in</Link>}
    </>
  )
  if (!user) return <p role="status">Loading your account…</p>
  /** Shows why first, because signing out alone would lead to the sign-in page. */
  async function end(message: string, signIn = true) {
    setEnded({ message, signIn })
    await signOut()
  }
  const app = authenticator(user)
  const google = user.identities?.find((i) => i.provider === 'google')
  const name = savedName(user.user_metadata)
  const phone: string = user.user_metadata.phone_number ?? ''
  return (
    <>
      <section className={`columns ${styles.section}`}>
        <h2 className="heading">Profile</h2>
        <ul>
          <EditRow label="Name" value={name || <span className="soft">Not set</span>}>
            <Field label="Name" name="name" autoComplete="name" maxLength={80} required={false} defaultValue={name} placeholder="Your email if left empty" />
          </EditRow>
          <EditRow label="Phone number" value={phone || <span className="soft">Not set</span>}>
            <Field
              label="Phone number"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={24}
              pattern="\+?[0-9 \(\)\-]{7,23}"
              title="Use digits, spaces, hyphens and an optional + at the start"
              required={false}
              defaultValue={phone}
              placeholder="Projects you use can see it"
            />
          </EditRow>
          <li className={styles.row}>
            <span className={styles.label}>Joined</span>
            <span className={styles.value}>{new Date(user.created_at).toLocaleDateString('en', { dateStyle: 'long' })}</span>
          </li>
        </ul>
      </section>
      <section className={`columns ${styles.section}`}>
        <div>
          <h2 className="heading">Sign-in</h2>
          <p className={styles.note}>One account for every Aston4215 project.</p>
        </div>
        <ul>
          <li className={styles.row}>
            <span className={styles.label}>Email</span>
            <span className={styles.value}>{user.email}</span>
          </li>
          <EditRow
            label="Password"
            value={<span className="soft">For signing in with your email</span>}
            // Without the app, the row saves like the others.
            action={app && (async (data, client) => {
              const error = await changePassword(client, user, data)
              if (error) return error
              await end('Your password has been changed. Sign in again with the new one.')
            })}
          >
            <input type="hidden" name="username" autoComplete="username" value={user.email ?? ''} readOnly />
            <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" />
            {app && <CodeField placeholder="Authenticator app code" />}
          </EditRow>
          {app ? (
            <li className={styles.row}>
              <span className={styles.label}>Authenticator app</span>
              <span className={styles.value}>Added</span>
            </li>
          ) : (
            <EditRow
              label="Authenticator app"
              value={<span className="soft">Clark asks for its code when you sign in</span>}
              words={adding}
              action={async ({ factor, code }, client) => {
                if (!factor) return {}
                const { error } = await client.auth.mfa.challengeAndVerify({ factorId: factor, code })
                if (error) return error
                // This session now counts as one that passed a code, which the browser does not keep: see changePassword.
                await end('Your authenticator app has been added. Sign in again to go on.')
              }}
            >
              <Authenticator />
              <CodeField placeholder="6 digits from the app" />
            </EditRow>
          )}
          <li className={styles.row}>
            <span className={styles.label}>Google</span>
            {google
              ? <span className={styles.value}>{google.identity_data?.email ?? 'Connected'}</span>
              : <div className={styles.google}><GoogleButton link returnTo="/account" notice={notice} /></div>}
          </li>
        </ul>
      </section>
      <section className={`columns ${styles.section}`}>
        <div>
          <h2 className="heading">Account</h2>
          <p className={styles.note}>Deleting removes your profile and sign-in for every Aston4215 project. It cannot be undone.</p>
        </div>
        <ul>
          <EditRow
            label="Delete account"
            value={<span className="soft">Asks for your email first</span>}
            words={deleting}
            action={async ({ confirm }, client) => {
              if (!confirmsEmail(confirm, user.email)) return { code: 'email_mismatch' }
              const { error } = await client.rpc('delete_account')
              if (error) return error
              await end('Your account has been deleted.', false)
            }}
          >
            <Field label="Your email, to confirm" name="confirm" inputMode="email" autoCapitalize="none" autoComplete="off" spellCheck={false} placeholder="Type your email to confirm" />
          </EditRow>
        </ul>
      </section>
    </>
  )
}
