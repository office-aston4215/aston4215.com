'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { AuthForm, EmailField, Field, GoogleButton } from '@/components/AuthForm'
import { withNext } from '@/lib/auth'
import { useNext, useReturnNotice } from '@/lib/browser'
import { useUser } from '@/lib/supabase'
import styles from '../auth.module.css'

export default function Login() {
  const next = useNext()
  const notice = useReturnNotice()
  const user = useUser()
  const router = useRouter()

  // Covers a fresh sign-in, a return from Google, a confirmed email link, and someone who was already signed in.
  useEffect(() => { if (user) router.replace(next) }, [user, next, router])

  return (
    <>
      <h1>Sign in</h1>
      <p className={styles.lede}>One account for every Aston4215 project.</p>
      <AuthForm
        submit="Sign in"
        busyLabel="Signing in…"
        notice={notice}
        action={async ({ email, password }, client) => (await client.auth.signInWithPassword({ email, password })).error}
      >
        <EmailField />
        <Field label="Password" name="password" type="password" autoComplete="current-password" />
      </AuthForm>
      <GoogleButton returnTo={withNext('/login', next)} />
      <div className={styles.foot}>
        <Link className="link" href={withNext('/signup', next)}>Create account</Link>
        <Link className="link" href="/forgot-password">Forgot password?</Link>
      </div>
    </>
  )
}
