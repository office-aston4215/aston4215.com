'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AuthForm, CodeField, Field } from '@/components/AuthForm'
import { authenticator } from '@/lib/auth'
import { changePassword, signOut, useUser } from '@/lib/supabase'
import styles from '../auth.module.css'

export default function ResetPassword() {
  const user = useUser()
  const [done, setDone] = useState<'in' | 'out'>()

  if (done) return (
    <div role="status">
      <h1>Password changed</h1>
      <p className={styles.lede}>{done === 'in' ? 'You are signed in with your new password.' : 'Sign in with your new password.'}</p>
      {done === 'in' ? <Link className="btn wide" href="/">Go to home</Link> : <Link className="btn wide" href="/login">Sign in</Link>}
    </div>
  )
  if (user === undefined) return <p role="status">Checking your link…</p>
  if (user === null) return (
    <>
      <h1>This link does not work</h1>
      <p className={styles.lede}>It has expired or was already used.</p>
      <Link className="btn wide" href="/forgot-password">Get a new link</Link>
    </>
  )
  return (
    <>
      <h1>Choose a new password</h1>
      <p className={styles.lede}>For {user.email}</p>
      <AuthForm
        submit="Change password"
        busyLabel="Changing password…"
        action={async (data, client) => {
          const error = await changePassword(client, user, data)
          if (error) return error
          setDone(authenticator(user) ? 'out' : 'in') // Before signing out, which would say the link does not work.
          if (authenticator(user)) await signOut()
        }}
      >
        <input type="hidden" name="username" autoComplete="username" value={user.email ?? ''} readOnly />
        <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={8} hint="At least 8 characters" />
        {authenticator(user) && <CodeField />}
      </AuthForm>
    </>
  )
}
