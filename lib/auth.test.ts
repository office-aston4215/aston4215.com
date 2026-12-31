import assert from 'node:assert/strict'
import test from 'node:test'
import { authenticator, authMessage, confirmsEmail, returnNotice, safeNext, scopeLabels, savedName, profileUpdate, withNext } from './auth.ts'

test('safeNext keeps paths on this site', () => {
  assert.equal(safeNext('/oauth/consent?authorization_id=a1'), '/oauth/consent?authorization_id=a1')
  assert.equal(safeNext('/cv#awards'), '/cv#awards')
})

test('safeNext refuses every way off this site', () => {
  for (const bad of [null, '', 'https://evil.com', '//evil.com', '/\\evil.com', '/.//evil.com', '/a/..//evil.com', '/\t/evil.com', 'javascript:alert(1)', 'evil'])
    assert.equal(safeNext(bad), '/', String(bad))
})

test('a consent request survives the sign-in detour', () => {
  const next = '/oauth/consent?authorization_id=a1'
  const link = new URL(withNext('/login', next), 'https://aston4215.com')
  assert.equal(safeNext(link.searchParams.get('next')), next)
  assert.equal(withNext('/login', '/'), '/login')
})

test('coming back without a session says why', () => {
  assert.equal(returnNotice(''), undefined)
  assert.equal(returnNotice('#access_token=a1'), undefined)
  assert.match(returnNotice('#error=access_denied&error_code=otp_expired&error_description=x')!, /link works only once/)
  assert.match(returnNotice('#error=access_denied&error_description=x')!, /cancelled/)
  assert.equal(returnNotice('#error=access_denied&error_code=signup_disabled'), authMessage({ code: 'signup_disabled' }))
  assert.equal(returnNotice('#error=server_error'), authMessage({}))
})

test('a name chosen here outlives the one Google sends', () => {
  assert.equal(savedName({ name: 'Google Name' }), 'Google Name')
  assert.equal(savedName({ name: 'Google Name', display_name: 'Mine' }), 'Mine')
  assert.equal(savedName({ name: 'Google Name', display_name: '' }), '')
  assert.equal(savedName({}), '')
})

test('each My page row saves only itself', () => {
  assert.deepEqual(profileUpdate({ name: ' Kim ' }), { data: { name: 'Kim', display_name: 'Kim' } })
  assert.deepEqual(profileUpdate({ name: '' }), { data: { name: '', display_name: '' } })
  assert.deepEqual(profileUpdate({ phone: ' +82 10-1234-5678 ' }), { data: { phone_number: '+82 10-1234-5678' } })
  assert.deepEqual(profileUpdate({ password: 'new secret' }), { password: 'new secret' })
})

test('an authenticator app counts once its code was accepted', () => {
  const factor = (factor_type: string, status: string) => ({ factor_type, status })
  assert.equal(authenticator({}), undefined)
  assert.equal(authenticator({ factors: [factor('totp', 'unverified'), factor('phone', 'verified')] }), undefined)
  assert.deepEqual(authenticator({ factors: [factor('totp', 'unverified'), factor('totp', 'verified')] }), factor('totp', 'verified'))
})

test('only the email of the account confirms deleting it', () => {
  assert.equal(confirmsEmail(' Kim@Example.com ', 'kim@example.com'), true)
  assert.equal(confirmsEmail('lee@example.com', 'kim@example.com'), false)
  assert.equal(confirmsEmail('', ''), false)
  assert.equal(confirmsEmail('', undefined), false)
})

test('a Google account in use elsewhere says so', () => {
  assert.match(returnNotice('#error=invalid_request&error_code=identity_already_exists')!, /already connected/)
})

test('unknown errors and scopes still read sensibly', () => {
  assert.match(authMessage({}), /try again/)
  assert.deepEqual(scopeLabels('openid email custom'), ['Confirm who you are', 'See your email address', 'custom'])
})
