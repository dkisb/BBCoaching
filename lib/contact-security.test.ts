import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { clientIp } from './client-ip'
import { consumeContactRateLimit, resetContactRateLimit } from './contact-rate-limit'
import { turnstileSiteKey } from './runtime-env'
import { resetTurnstileWarning, verifyTurnstileToken } from './turnstile'

afterEach(() => {
  resetContactRateLimit()
  resetTurnstileWarning()
  delete process.env.TURNSTILE_SECRET_KEY
  delete process.env.TURNSTILE_SITE_KEY
  delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
})

test('client IP prefers CF-Connecting-IP over X-Forwarded-For', () => {
  const headers = new Headers({
    'cf-connecting-ip': '203.0.113.9',
    'x-forwarded-for': '198.51.100.4, 10.0.0.1',
  })
  assert.equal(clientIp(headers), '203.0.113.9')
})

test('client IP falls back to the first X-Forwarded-For address', () => {
  const headers = new Headers({ 'x-forwarded-for': ' 198.51.100.4 , 10.0.0.1 ' })
  assert.equal(clientIp(headers), '198.51.100.4')
  assert.equal(clientIp(new Headers()), 'unknown')
})

test('allows 5 contact posts per minute and rejects the 6th', () => {
  const start = 1_700_000_000_000
  for (let i = 0; i < 5; i++) {
    assert.deepEqual(consumeContactRateLimit('203.0.113.9', start + i * 1000), { allowed: true })
  }
  const blocked = consumeContactRateLimit('203.0.113.9', start + 5000)
  assert.equal(blocked.allowed, false)
  if (!blocked.allowed) assert.ok(blocked.retryAfterSeconds >= 1 && blocked.retryAfterSeconds <= 60)

  assert.deepEqual(consumeContactRateLimit('203.0.113.9', start + 60_000), { allowed: true })
  assert.deepEqual(consumeContactRateLimit('198.51.100.8', start + 5000), { allowed: true })
})

test('site key is read at runtime and prefers TURNSTILE_SITE_KEY', () => {
  assert.equal(turnstileSiteKey(), '')
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = 'public-key'
  assert.equal(turnstileSiteKey(), 'public-key')
  process.env.TURNSTILE_SITE_KEY = 'server-key'
  assert.equal(turnstileSiteKey(), 'server-key')
})

test('skips Turnstile verification when the secret is unset', async () => {
  assert.equal(await verifyTurnstileToken('', '203.0.113.9'), 'skipped')
  assert.equal(await verifyTurnstileToken('anything', '203.0.113.9'), 'skipped')
})

test('rejects a missing or failed token when the secret is set', async () => {
  process.env.TURNSTILE_SECRET_KEY = 'test-secret'
  const original = globalThis.fetch
  let body = ''
  globalThis.fetch = async (_input, init) => {
    body = String(init?.body ?? '')
    return new Response(JSON.stringify({ success: false }), { status: 200 })
  }
  try {
    assert.equal(await verifyTurnstileToken('', '203.0.113.9'), 'invalid')
    assert.equal(await verifyTurnstileToken('bad-token', '203.0.113.9'), 'invalid')
    assert.match(body, /secret=test-secret/)
    assert.match(body, /response=bad-token/)
    assert.match(body, /remoteip=203\.0\.113\.9/)
  } finally {
    globalThis.fetch = original
  }
})

test('accepts a token Cloudflare marks successful', async () => {
  process.env.TURNSTILE_SECRET_KEY = 'test-secret'
  const original = globalThis.fetch
  globalThis.fetch = async (input) => {
    assert.equal(String(input), 'https://challenges.cloudflare.com/turnstile/v0/siteverify')
    return new Response(JSON.stringify({ success: true }), { status: 200 })
  }
  try {
    assert.equal(await verifyTurnstileToken('good-token', 'unknown'), 'ok')
  } finally {
    globalThis.fetch = original
  }
})
