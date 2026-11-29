const test = require('node:test');
const assert = require('node:assert/strict');
const Allowlist = require('../Extentions/allowlist.js');

test('exact host allows same host only', () => {
  const rules = ['https://example.com'];
  assert.equal(Allowlist.isAllowed(new URL('https://example.com/docs'), rules), true);
  assert.equal(Allowlist.isAllowed(new URL('https://sub.example.com/docs'), rules), false);
});

test('explicit wildcard allows subdomains but not the apex or lookalikes', () => {
  const rules = ['https://*.example.com'];
  assert.equal(Allowlist.isAllowed(new URL('https://docs.example.com'), rules), true);
  assert.equal(Allowlist.isAllowed(new URL('https://example.com'), rules), false);
  assert.equal(Allowlist.isAllowed(new URL('https://example.com.attacker.test'), rules), false);
});

test('path matching respects path-segment boundaries', () => {
  const rules = ['https://example.com/docs'];
  assert.equal(Allowlist.isAllowed(new URL('https://example.com/docs/api'), rules), true);
  assert.equal(Allowlist.isAllowed(new URL('https://example.com/docs-evil'), rules), false);
  assert.equal(Allowlist.isAllowed(new URL('https://example.com/other'), rules), false);
});

test('protocol and port must match the approved rule', () => {
  const rules = ['https://example.com'];
  assert.equal(Allowlist.isAllowed(new URL('http://example.com'), rules), false);
  assert.equal(Allowlist.isAllowed(new URL('https://example.com:8443'), rules), false);
});

test('credentials and malformed rules fail closed', () => {
  assert.equal(Allowlist.parseWebUrl('https://user:pass@example.com'), null);
  assert.equal(Allowlist.isAllowed(new URL('https://user:pass@example.com'), ['https://example.com']), false);
  assert.equal(Allowlist.isAllowed(new URL('https://example.com'), ['https://user:pass@example.com']), false);
  assert.equal(Allowlist.isAllowed(new URL('https://example.com'), ['https://']), false);
});
