import type { SupabaseClient, User } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { authenticator, savedName } from './auth'

/** Both are public. Clark signs in through the same project. */
export const url = process.env.NEXT_PUBLIC_SUPABASE_URL
export const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

/** false until the two public settings exist, so the public pages never depend on Supabase. */
export const connected = !!(url && key)

let announce: (client: SupabaseClient) => void
const loaded = new Promise<SupabaseClient>((resolve) => { announce = resolve })
let loading: Promise<SupabaseClient> | undefined

/** Supabase is a third of the site's code, so it loads only for someone who has an account here or is using a form. */
export function getSupabase(): Promise<SupabaseClient> {
  loading ??= import('@supabase/supabase-js').then(({ createClient }) => {
    const client = createClient(url!, key!)
    announce(client)
    return client
  })
  loading.catch(() => { loading = undefined }) // Offline: the next call tries again.
  return loading
}

/** Signs out here only. Sessions on other devices stay. */
export async function signOut() {
  await (await getSupabase()).auth.signOut({ scope: 'local' })
}

/** With an authenticator app, Supabase changes the password only after a code. End that session with signOut: Clark trusts one that passed a code, so the browser does not keep it. */
export async function changePassword({ auth }: SupabaseClient, user: User, { password, code }: Record<string, string>) {
  const factor = authenticator(user)
  if (factor) {
    const { error } = await auth.mfa.challengeAndVerify({ factorId: factor.id, code: code.trim() })
    if (error) return error
  }
  return (await auth.updateUser({ password })).error
}

/** A stored session, or the tokens an email link or Google brings back in the address. */
function mayBeSignedIn(): boolean {
  if (/[#&?](access_token|code)=/.test(location.hash + location.search)) return true
  try {
    return Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k))
  } catch {
    return false
  }
}

/** The name set on My page or sent by Google, or the email until there is one. */
export const displayName = (user: User): string => savedName(user.user_metadata).trim() || user.email || 'Account'

/** undefined while loading, null when signed out. */
export function useUser(): User | null | undefined {
  const [user, setUser] = useState<User | null | undefined>(connected ? undefined : null)
  useEffect(() => {
    if (!connected) return
    let stop: (() => void) | undefined, gone = false
    const check = () => {
      if (mayBeSignedIn()) getSupabase().catch(() => setUser(null))
      else setUser(null)
    }
    // Whoever loads Supabase, the header hears of it too.
    loaded.then((client) => {
      if (gone) return
      const { data } = client.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
      stop = () => data.subscription.unsubscribe()
    })
    check()
    addEventListener('storage', check) // Signed in from another tab.
    return () => { gone = true; stop?.(); removeEventListener('storage', check) }
  }, [])
  return user
}
