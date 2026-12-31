'use client'

import { useEffect, useRef, useState } from 'react'
import { Failure } from '@/components/AuthForm'
import { authMessage } from '@/lib/auth'
import { getSupabase } from '@/lib/supabase'
import styles from './account.module.css'

/** Asks Supabase for a new key and drops those that were shown before but never confirmed. */
async function enroll() {
  const { auth } = await getSupabase()
  const { data: known, error } = await auth.mfa.listFactors()
  if (error) throw error
  for (const f of known.all) if (f.factor_type === 'totp' && f.status === 'unverified') await auth.mfa.unenroll({ factorId: f.id })
  const { data, error: failed } = await auth.mfa.enroll({ factorType: 'totp', issuer: 'Aston4215' })
  if (failed) throw failed
  return { id: data.id, qr: data.totp.qr_code, secret: data.totp.secret }
}

/** The key for the authenticator app, inside the form that sends its first code. */
export default function Authenticator() {
  const [key, setKey] = useState<Awaited<ReturnType<typeof enroll>>>()
  const [error, setError] = useState('')
  const asked = useRef(false)
  useEffect(() => {
    if (asked.current) return // Development runs effects twice, and the second key would undo the first.
    asked.current = true
    enroll().then(setKey, (e) => setError(authMessage(e)))
  }, [])
  return (
    <div className={styles.scan}>
      <p>Scan this with your authenticator app, then enter the code it shows.</p>
      {!error && <div className={styles.qr}>{key && <img src={key.qr} alt="QR code for your authenticator app" />}</div>}
      {key && <p>Or type this key into the app: <code>{key.secret}</code></p>}
      <Failure>{error}</Failure>
      <input type="hidden" name="factor" value={key?.id ?? ''} readOnly />
    </div>
  )
}
