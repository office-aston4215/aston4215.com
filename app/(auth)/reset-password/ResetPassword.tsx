'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AuthForm, Field } from '@/components/AuthForm'
import { useUser } from '@/lib/supabase'
import styles from '../auth.module.css'

export default function ResetPassword() {
  const user = useUser()
  const [done, setDone] = useState(false)

  if (done) return (
    <div role="status">
      <h1>Password changed</h1>
      <p className={styles.lede}>You are signed in with your new password.</p>
      <Link className="btn wide" href="/">Go to home</Link>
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
        action={async ({ password }, client) => {
          const { error } = await client.auth.updateUser({ password })
          if (error) return error
          setDone(true)
        }}
      >
        <input type="hidden" name="username" autoComplete="username" value={user.email ?? ''} readOnly />
        <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={8} hint="At least 8 characters" />
      </AuthForm>
    </>
  )
}
