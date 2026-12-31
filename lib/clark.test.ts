import assert from 'node:assert/strict'
import test from 'node:test'
import { followsShown, isAuthorizationId, isSafeRedirect } from './clark.ts'

test('an app may return to https or to this computer only', () => {
  for (const ok of ['https://claude.ai/api/mcp/auth_callback', 'http://localhost:3334/cb', 'http://127.0.0.1/cb', 'http://[::1]:8080/cb'])
    assert.ok(isSafeRedirect(ok), ok)
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'http://example.com/cb', 'vscode://x/cb', 'not a url', undefined, 42])
    assert.ok(!isSafeRedirect(bad), String(bad))
})

test('the followed address is the one that was shown', () => {
  const shown = 'https://a.com/cb'
  assert.ok(followsShown('https://a.com/cb?code=x&state=y', shown))
  assert.ok(followsShown('http://localhost:3334/cb?code=x', 'http://localhost:3334/cb'))
  for (const bad of ['https://a.com.evil/cb?code=x', 'https://a.com/cb/../other', 'https://a.com/other?code=x', 'https://evil.com/cb', 'http://a.com/cb', 'https://a.com:8443/cb', 'javascript:alert(1)', 'data:text/html,x', undefined])
    assert.ok(!followsShown(bad, shown), String(bad))
  assert.ok(!followsShown('javascript:alert(1)', 'javascript:alert(1)'))
  assert.ok(!followsShown('http://evil.com/cb', 'http://evil.com/cb'))
})

test('an authorization id cannot change the request path', () => {
  assert.ok(isAuthorizationId('3f2a9c1e-7b4d-4e8a-9c0f-1a2b3c4d5e6f'))
  for (const bad of [null, undefined, '', '../../user', 'a/b', 'a?b', 'a%2Fb']) assert.ok(!isAuthorizationId(bad), String(bad))
})
