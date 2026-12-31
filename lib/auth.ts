/** Where to go after sign-in. Only paths on this site; anything else becomes "/". */
export function safeNext(next: string | null): string {
  if (!next?.startsWith('/')) return '/'
  const base = 'https://site.invalid'
  try {
    const url = new URL(next, base)
    // "/.//evil.com" stays on our origin but normalises to "//evil.com".
    if (url.origin !== base || url.pathname.startsWith('//')) return '/'
    return url.pathname + url.search + url.hash
  } catch {
    return '/'
  }
}

export function withNext(path: string, next: string): string {
  return next === '/' ? path : `${path}?next=${encodeURIComponent(next)}`
}

const messages: Record<string, string> = {
  invalid_credentials: 'That email and password do not match. Check both, or reset your password.',
  email_not_confirmed: 'Confirm your email first. Open the link we sent you, or create the account again to get a new one.',
  weak_password: 'Choose a stronger password. Use at least 8 characters and avoid common words.',
  same_password: 'Choose a password you have not used here before.',
  email_address_invalid: 'Enter an email address that can receive mail.',
  over_email_send_rate_limit: 'Too many emails were sent. Wait a few minutes, then try again.',
  over_request_rate_limit: 'Too many attempts. Wait a few minutes, then try again.',
  identity_already_exists: 'That Google account is already connected to an account here. Choose another one.',
  manual_linking_disabled: 'Connecting Google is turned off right now.',
  email_mismatch: 'That is not the email of this account. Type the one shown under Sign-in.',
  signup_disabled: 'New accounts are closed right now.',
  mfa_verification_failed: 'That code is wrong. Enter the current one from your authenticator app.',
  mfa_challenge_expired: 'That code took too long. Enter the current one.',
  mfa_totp_enroll_not_enabled: 'Adding an authenticator app is turned off right now.',
  insufficient_aal: 'This account has an authenticator app. Reload this page, then enter its code too.',
}

export function authMessage(error: { code?: string }): string {
  return messages[error.code ?? ''] ?? 'That did not go through. Check your connection and try again.'
}

export const notConnected = 'Accounts are not connected yet. Try again later.'

/** Why an email link or Google sent someone back without signing them in. Reads the address fragment Supabase returns. */
export function returnNotice(hash: string): string | undefined {
  const params = new URLSearchParams(hash.slice(1))
  const error = params.get('error')
  const code = params.get('error_code') ?? undefined
  if (!error) return
  if (code === 'otp_expired') return 'This link works only once and was already used or has expired. Your email may be confirmed already, so try signing in.'
  if (error === 'access_denied' && !code) return 'Google sign-in was cancelled, so nothing changed.'
  return authMessage({ code })
}

/** Google sign-in overwrites `name`, so a name chosen on My page is also kept as `display_name`. Empty means show the email. */
export const savedName = (metadata: { name?: string; display_name?: string }): string => metadata.display_name ?? metadata.name ?? ''

/** Each row on My page saves alone, so this sends only the fields in its form. Supabase keeps the rest. */
export function profileUpdate({ name, phone, password }: { name?: string; phone?: string; password?: string }) {
  if (name !== undefined) return { data: { name: name.trim(), display_name: name.trim() } }
  if (phone !== undefined) return { data: { phone_number: phone.trim() } }
  return { password }
}

/** The authenticator app of the account, once its first code was accepted. One that was only shown its QR code does not count. */
export const authenticator = <F extends { factor_type: string; status: string }>(user: { factors?: F[] }): F | undefined =>
  user.factors?.find((f) => f.factor_type === 'totp' && f.status === 'verified')

/** Typing the account's own email is what confirms deleting it. */
export const confirmsEmail = (typed: string, email?: string): boolean => !!email && typed.trim().toLowerCase() === email.toLowerCase()

const scopes: Record<string, string> = {
  openid: 'Confirm who you are',
  email: 'See your email address',
  profile: 'See your name and basic profile',
  phone: 'See your phone number',
}

export function scopeLabels(scope: string): string[] {
  return scope.split(' ').filter(Boolean).map((s) => scopes[s] ?? s)
}
