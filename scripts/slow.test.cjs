const test = require('node:test');
const assert = require('node:assert/strict');
const { slowFor, MAX_MS } = require('../lib/slow.cjs');
const u = q => new URL('http://localhost/' + (q ? '?' + q : ''));

test('slow mode is off by default', () => {
  assert.deepEqual(slowFor(u(), undefined), { delay: 0, setCookie: null });
});

test('?slow=5000 delays and remembers the choice in a cookie', () => {
  const r = slowFor(u('slow=5000'), undefined);
  assert.equal(r.delay, 5000);
  assert.match(r.setCookie, /^slow=5000;/);
});

test('the cookie keeps later clicks slow without the query parameter', () => {
  assert.equal(slowFor(u(), 'slow=5000').delay, 5000);
  assert.equal(slowFor(u(), 'a=1; slow=300000; b=2').delay, MAX_MS);
});

test('?slow=0 clears the cookie and restores full speed', () => {
  const r = slowFor(u('slow=0'), 'slow=5000');
  assert.equal(r.delay, 0);
  assert.match(r.setCookie, /^slow=;.*Max-Age=0/);
});

test('the delay is capped at five minutes and junk is ignored', () => {
  assert.equal(slowFor(u('slow=999999999'), undefined).delay, MAX_MS);
  assert.equal(slowFor(u('slow=abc'), undefined).delay, 0);
  assert.equal(slowFor(u(), 'slow=-10').delay, 0);
});
