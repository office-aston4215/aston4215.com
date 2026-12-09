// Redirect checks for Clark's OAuth consent page. With dynamic client registration anyone can register any redirect
// URI, so the page follows only https, or http to this computer (native and MCP clients), and only to the URI it showed.

const loopback = new Set(['localhost', '127.0.0.1', '[::1]']);

const parse = (value: unknown): URL | null => {
  if (typeof value !== 'string') return null;
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

const allowed = (url: URL | null): url is URL =>
  !!url && (url.protocol === 'https:' || (url.protocol === 'http:' && loopback.has(url.hostname)));

/** True when a redirect URI may be shown with an Approve button. */
export const isSafeRedirectUri = (uri: unknown): boolean => allowed(parse(uri));

/** True when the redirect returned by Supabase goes to the redirect URI that was shown. */
export function followsShownUri(redirectUrl: unknown, shownUri: string): boolean {
  const target = parse(redirectUrl);
  const shown = parse(shownUri);
  return allowed(target) && allowed(shown) && target.origin === shown.origin && target.pathname === shown.pathname;
}

// supabase-js puts the id into the request path unencoded, so only path-safe characters are accepted.
export const isAuthorizationId = (id: string | null): id is string => !!id && /^[A-Za-z0-9_-]+$/.test(id);
