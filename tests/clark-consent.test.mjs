import assert from 'node:assert/strict';
import { test } from 'node:test';
import { followsShownUri, isAuthorizationId, isSafeRedirectUri } from '../src/lib/clark-redirect.ts';
import { readDist } from './helpers.mjs';

const page = readDist('apps/clark/oauth/consent/index.html');
// Astro moves the page's script into dist/_astro, so the checks read the page together with its scripts.
const scripts = [...page.matchAll(/<script[^>]*src="\/(_astro\/[^"]+\.js)"/g)].map((m) => readDist(m[1]));
const all = [page, ...scripts].join('\n');

test('the consent page exists with its sign-in fields and decision buttons', () => {
  assert.match(page, /<title>Authorize access to Clark<\/title>/);
  for (const id of ['email', 'password', 'code']) assert.match(page, new RegExp(`<label for="${id}"`));
  assert.match(page, /id="approve"/);
  assert.match(page, /id="deny"/);
  assert.ok(scripts.length > 0, 'page script missing');
});

test('the page holds no secret key and keeps the session in memory', () => {
  // supabase-js itself contains the bare prefix `sb_secret_` in its key-type check; a key has characters after it.
  assert.doesNotMatch(all, /service_role|sb_secret_[A-Za-z0-9]/);
  // The page's own client options, next to its hosted URL, not any persistSession in the library.
  assert.match(all, /somwfqssrvdlwpptshyl\.supabase\.co.{0,120}persistSession:\s*(false|!1)/s);
  assert.match(all, /sb_publishable_[A-Za-z0-9]/);
});

test('redirect URIs: https or loopback http only', () => {
  for (const ok of ['https://claude.ai/api/mcp/auth_callback', 'http://localhost:3334/cb', 'http://127.0.0.1/cb', 'http://[::1]:8080/cb'])
    assert.ok(isSafeRedirectUri(ok), ok);
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'http://example.com/cb', 'vscode://x/cb', 'not a url', undefined, 42])
    assert.ok(!isSafeRedirectUri(bad), String(bad));
});

test('the followed redirect must match the shown URI by origin and path', () => {
  const shown = 'https://a.com/cb';
  assert.ok(followsShownUri('https://a.com/cb?code=x&state=y', shown));
  assert.ok(followsShownUri('http://localhost:3334/cb?code=x', 'http://localhost:3334/cb'));
  for (const bad of [
    'https://a.com.evil/cb?code=x',
    'https://a.com/cb/../other',
    'https://a.com/other?code=x',
    'https://evil.com/cb',
    'http://a.com/cb',
    'https://a.com:8443/cb',
    'javascript:alert(1)',
    'data:text/html,x',
    undefined,
  ])
    assert.ok(!followsShownUri(bad, shown), String(bad));
  assert.ok(!followsShownUri('javascript:alert(1)', 'javascript:alert(1)'));
  assert.ok(!followsShownUri('http://evil.com/cb', 'http://evil.com/cb'));
});

test('authorization ids with path characters are refused', () => {
  assert.ok(isAuthorizationId('3f2a9c1e-7b4d-4e8a-9c0f-1a2b3c4d5e6f'));
  for (const bad of [null, '', '../../user', 'a/b', 'a?b', 'a%2Fb']) assert.ok(!isAuthorizationId(bad), String(bad));
});

test('the page refuses to render or act in a frame', () => {
  assert.match(all, /window\.top\s*!==?\s*window\.self/);
  // Every form starts hidden, so a framed page shows none of them.
  for (const id of ['sign-in', 'second-factor', 'request']) assert.match(page, new RegExp(`id="${id}"[^>]*hidden`));
});

test('approving first grants the client on Clark with the aal2 session (D-CL)', () => {
  assert.match(all, /https:\/\/clark-api\.aston4215\.com\/mem\/grants/);
});
