import assert from 'node:assert/strict'
import test from 'node:test'
import { getSafeLocalRedirect } from '../src/lib/server/safe-local-redirect.js'

const callbackUrl = new URL('https://venturex.example/auth/callback')

test('allows a local path and preserves query/hash parts', () => {
  assert.equal(
    getSafeLocalRedirect(callbackUrl, '/my-passes?from=signup#pass').href,
    'https://venturex.example/my-passes?from=signup#pass',
  )
})

test('rejects protocol-relative and absolute external destinations', () => {
  assert.equal(getSafeLocalRedirect(callbackUrl, '//evil.example').href, 'https://venturex.example/dashboard')
  assert.equal(getSafeLocalRedirect(callbackUrl, 'https://evil.example').href, 'https://venturex.example/dashboard')
})

test('rejects a leading slash followed by backslashes that URL parsing treats as an external host', () => {
  assert.equal(getSafeLocalRedirect(callbackUrl, '/\\evil.example').href, 'https://venturex.example/dashboard')
})
