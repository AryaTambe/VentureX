import assert from 'node:assert/strict'
import test from 'node:test'
import { checkLoginRateLimit, clearLoginRateLimit } from '../src/lib/server/login-rate-limit.js'

function requestFor(ip) {
  return new Request('https://venturex.example/api/auth/login', {
    headers: { 'x-forwarded-for': ip },
  })
}

test('limits repeated login attempts for one address and identifier', () => {
  const request = requestFor('192.0.2.10')
  const identifier = `rate-limit-test-${Date.now()}`
  const now = Date.now()

  for (let attempt = 0; attempt < 10; attempt += 1) {
    assert.equal(checkLoginRateLimit(request, identifier, now).limited, false)
  }
  const blocked = checkLoginRateLimit(request, identifier, now)
  assert.equal(blocked.limited, true)
  assert.ok(blocked.retryAfterSeconds > 0)

  clearLoginRateLimit(request, identifier)
  assert.equal(checkLoginRateLimit(request, identifier, now).limited, false)
})

test('expires a bucket after the fixed window', () => {
  const request = requestFor('192.0.2.11')
  const identifier = `rate-limit-expiry-${Date.now()}`
  const now = Date.now()

  for (let attempt = 0; attempt < 10; attempt += 1) {
    checkLoginRateLimit(request, identifier, now)
  }
  assert.equal(checkLoginRateLimit(request, identifier, now).limited, true)
  assert.equal(checkLoginRateLimit(request, identifier, now + 15 * 60 * 1000).limited, false)
})
