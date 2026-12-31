'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AuthForm, EmailField } from '@/components/AuthForm'
import styles from '../auth.module.css'

export default function ForgotPassword() {
  const [sentTo, setSentTo] = useState('')
  if (sentTo) return (
    <div role="status">
      <h1>Check your email</h1>
      <p className={styles.lede}>If {sentTo} has an account, a reset link is on its way.</p>
      <div className={styles.foot}><Link className="link" href="/login">Sign in</Link></div>
    </div>
  )
  return (
    <>
      <h1>Reset password</h1>
      <p className={styles.lede}>Enter your email and we will send you a link.</p>
      <AuthForm
        submit="Send link"
        busyLabel="Sending link…"
        action={async ({ email }, client) => {
          const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/reset-password` })
          if (error) return error
          setSentTo(email)
        }}
      >
        <EmailField />
      </AuthForm>
      <div className={styles.foot}><Link className="link" href="/login">Sign in instead</Link></div>
    </>
  )
}
