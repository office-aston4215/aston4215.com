/** Clark signs in through a Supabase project of its own, not the one in lib/supabase.ts: accounts there are made by hand. Both values are public. */
export const clarkAuth = {
  url: 'https://somwfqssrvdlwpptshyl.supabase.co',
  key: 'sb_publishable_cZZyt1nLy2JMcD9LK7m3KQ_21gqKfHo',
}

/** Clark lets an app in only after its owner granted it here with a second factor. It answers https://aston4215.com only. */
export const grantUrl = 'https://clark.aston4215.com/mem/grants'

const loopback = ['localhost', '127.0.0.1', '[::1]']

/** Any app can register with Clark's sign-in, with any address to return to. Only https, or http to this computer, is followed. */
function safeUrl(value: unknown): URL | undefined {
  if (typeof value !== 'string' || !URL.canParse(value)) return
  const url = new URL(value)
  if (url.protocol === 'https:' || (url.protocol === 'http:' && loopback.includes(url.hostname))) return url
}

export const isSafeRedirect = (uri: unknown): boolean => !!safeUrl(uri)

/** Whether the address Supabase returned is the one the page showed. */
export function followsShown(redirectUrl: unknown, shownUri: string): boolean {
  const target = safeUrl(redirectUrl), shown = safeUrl(shownUri)
  return !!target && !!shown && target.origin === shown.origin && target.pathname === shown.pathname
}

/** supabase-js puts the id into a request path as it is, so nothing that could change the path is accepted. */
export const isAuthorizationId = (id: string | null | undefined): id is string => !!id && /^[A-Za-z0-9_-]+$/.test(id)
