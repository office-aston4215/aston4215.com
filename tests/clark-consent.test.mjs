import assert from 'node:assert/strict';
import { test } from 'node:test';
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
  assert.match(all, /persistSession:\s*(false|!1)/);
  assert.match(all, /sb_publishable_[A-Za-z0-9]/);
});
