import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createContentSecurityPolicy,
  evaluateRequest,
  getAllowedHosts,
  MAX_REQUEST_BODY_BYTES,
  MAX_REQUEST_URL_LENGTH,
} from '../lib/security.ts'

const baseRequest = {
  method: 'GET',
  host: 'localhost:3000',
  urlLength: 32,
  fetchSite: 'same-origin',
  contentLength: null,
}

test('host allowlist defaults to loopback and normalizes configured hosts', () => {
  const hosts = getAllowedHosts('Private.Example., dashboard.internal')
  assert(hosts.has('localhost'))
  assert(hosts.has('127.0.0.1'))
  assert(hosts.has('[::1]'))
  assert(hosts.has('private.example'))
  assert(hosts.has('dashboard.internal'))
  assert(!hosts.has('private.example.evil.test'))
})

test('request guard accepts a normal same-origin read', () => {
  assert.equal(evaluateRequest(baseRequest), null)
})

test('request guard fails closed for untrusted hosts and cross-site traffic', () => {
  assert.equal(evaluateRequest({ ...baseRequest, host: 'localhost.evil.test' })?.status, 421)
  assert.equal(evaluateRequest({ ...baseRequest, host: 'evil.test@localhost' })?.status, 421)
  assert.equal(evaluateRequest({ ...baseRequest, host: '2130706433' })?.status, 421)
  assert.equal(evaluateRequest({ ...baseRequest, host: '0177.0.0.1' })?.status, 421)
  assert.equal(evaluateRequest({ ...baseRequest, fetchSite: 'cross-site' })?.status, 403)
})

test('request guard rejects mutation methods and oversized input', () => {
  assert.equal(evaluateRequest({ ...baseRequest, method: 'POST' })?.status, 405)
  assert.equal(
    evaluateRequest({ ...baseRequest, urlLength: MAX_REQUEST_URL_LENGTH + 1 })?.status,
    414,
  )
  assert.equal(
    evaluateRequest({
      ...baseRequest,
      contentLength: String(MAX_REQUEST_BODY_BYTES + 1),
    })?.status,
    413,
  )
  assert.equal(evaluateRequest({ ...baseRequest, contentLength: 'not-a-number' })?.status, 400)
})

test('production CSP permits only nonced scripts', () => {
  const csp = createContentSecurityPolicy('MDEyMzQ1Njc4OWFiY2RlZg==')
  assert.match(csp, /script-src 'self' 'nonce-[^']+' 'strict-dynamic'/)
  assert.match(csp, /script-src-attr 'none'/)
  assert.match(csp, /object-src 'none'/)
  assert.doesNotMatch(csp, /script-src [^;]*'unsafe-inline'/)
  assert.doesNotMatch(csp, /'unsafe-eval'/)
})
