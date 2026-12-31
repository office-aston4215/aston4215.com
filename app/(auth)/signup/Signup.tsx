'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { AuthForm, EmailField, Field, GoogleButton } from '@/components/AuthForm'
import { withNext } from '@/lib/auth'
import { useNext } from '@/lib/browser'
import styles from '../auth.module.css'

export default function Signup() {
  const next = useNext()
  const router = useRouter()
  const [sentTo, setSentTo] = useState('')

  if (sentTo) return (
    <div role="status">
      <h1>Check your email</h1>
      <p className={styles.lede}>If {sentTo} can be used for a new account, a confirmation link is on its way. Open it to finish.</p>
      <div className={styles.foot}><Link className="link" href={withNext('/login', next)}>Sign in</Link></div>
    </div>
  )

  return (
    <>
      <h1>Create account</h1>
      <p className={styles.lede}>One account for every Aston4215 project.</p>
      <AuthForm
        submit="Create account"
        busyLabel="Creating account…"
        action={async ({ email, password }, client) => {
          const { data, error } = await client.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: location.origin + withNext('/login', next) },
          })
          // Same answer for a taken address, so the form does not reveal who has an account.
          if (error && error.code !== 'user_already_exists') return error
          if (data.session) router.replace(next)
          else setSentTo(email)
        }}
      >
        <EmailField />
        <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={8} hint="At least 8 characters" />
      </AuthForm>
      <GoogleButton returnTo={withNext('/login', next)} />
      <div className={styles.foot}><Link className="link" href={withNext('/login', next)}>Sign in instead</Link></div>
    </>
  )
}
