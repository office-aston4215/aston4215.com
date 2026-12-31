'use client'

import type { SupabaseClient } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AuthForm, Field, GoogleButton } from '@/components/AuthForm'
import { confirmsEmail, profileUpdate, savedName, withNext } from '@/lib/auth'
import { useReturnNotice } from '@/lib/browser'
import { signOut, useUser } from '@/lib/supabase'
import styles from './account.module.css'

/** Shows a value, and in its place a form while someone is changing it. Each row saves by itself. With `remove` the form deletes instead. */
function EditRow({ label, value, remove, children }: {
  label: string
  value: React.ReactNode
  remove?: (data: Record<string, string>, client: SupabaseClient) => Promise<{ code?: string } | null | void>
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
        <div ref={form} className={`${styles.edit} ${remove ? styles.remove : ''}`} onKeyDown={(e) => { if (e.key === 'Escape' && !e.nativeEvent.isComposing) close() }}>
          <AuthForm
            submit={remove ? 'Delete' : 'Save'}
            busyLabel={remove ? 'Deleting…' : 'Saving…'}
            onCancel={close}
            action={remove ?? (async (data, client) => {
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
          <button ref={edit} type="button" aria-label={remove ? label : `Edit ${label.toLowerCase()}`} className={remove && styles.red} onClick={() => { setSaved(false); setOpen(true) }}>
            <span className="link">{remove ? 'Delete' : 'Edit'}</span>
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
  const [deleted, setDeleted] = useState(false)
  useEffect(() => { if (user === null && !deleted) router.replace(withNext('/login', '/account')) }, [user, deleted, router])

  // The focused button is gone, so the message takes the focus.
  if (deleted) return <p tabIndex={-1} ref={(p) => p?.focus()}>Your account has been deleted.</p>
  if (!user) return <p role="status">Loading your account…</p>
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
          <EditRow label="Password" value={<span className="soft">For signing in with your email</span>}>
            <input type="hidden" name="username" autoComplete="username" value={user.email ?? ''} readOnly />
            <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" />
          </EditRow>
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
            remove={async ({ confirm }, client) => {
              if (!confirmsEmail(confirm, user.email)) return { code: 'email_mismatch' }
              const { error } = await client.rpc('delete_account')
              if (error) return error
              setDeleted(true) // Before signing out, which would lead to the sign-in page.
              await signOut()
            }}
          >
            <Field label="Your email, to confirm" name="confirm" inputMode="email" autoCapitalize="none" autoComplete="off" spellCheck={false} placeholder="Type your email to confirm" />
          </EditRow>
        </ul>
      </section>
    </>
  )
}
