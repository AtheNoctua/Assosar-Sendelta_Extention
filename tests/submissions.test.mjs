import test from 'node:test';
import assert from 'node:assert/strict';
import { submitOnce } from '../extension/submissions.mjs';

// All persistence and school operations are synthetic, in-memory node:test mocks.
function fixture(t, initialMarker = null) {
  const events = [];
  const markers = [];
  let marker = initialMarker;
  const payload = { assignmentId: 'synthetic-assignment', answer: 'synthetic answer', attachments: [] };
  const confirmed = { confirmed: true, submissionId: 'synthetic-submission' };
  const hooks = {
    payload,
    verifyAccount: t.mock.fn(async () => { events.push('verifyAccount'); }),
    checkCurrent: t.mock.fn(() => { events.push('checkCurrent'); }),
    readMarker: t.mock.fn(async () => { events.push('readMarker'); return marker; }),
    writeMarker: t.mock.fn(async record => {
      events.push(`writeMarker:${record.status}`);
      marker = { ...record };
      markers.push(marker);
    }),
    preflight: t.mock.fn(async () => { events.push('preflight'); }),
    send: t.mock.fn(async () => { events.push('send'); }),
    reconcile: t.mock.fn(async () => { events.push('reconcile'); return confirmed; })
  };
  return { hooks, events, markers, payload, confirmed, get marker() { return marker; } };
}

function assertUncertain(f) {
  assert.equal(f.marker.status, 'uncertain');
  assert.deepEqual(f.markers.map(record => record.status), ['uncertain']);
  assert.equal(typeof f.marker.at, 'number');
  assert.ok(Number.isFinite(f.marker.at));
}

test('confirmed submission sends exactly once, after the durable marker, then writes verified', async t => {
  const f = fixture(t);
  assert.strictEqual(await submitOnce(f.hooks), f.confirmed);
  assert.equal(f.hooks.send.mock.callCount(), 1);
  assert.strictEqual(f.hooks.send.mock.calls[0].arguments[0], f.payload);
  assert.equal(f.hooks.reconcile.mock.callCount(), 1);
  assert.strictEqual(f.hooks.reconcile.mock.calls[0].arguments[0], f.payload);
  assert.deepEqual(f.markers.map(record => record.status), ['uncertain', 'verified']);
  assert.equal(f.marker.status, 'verified');
  assert.deepEqual(f.events, [
    'checkCurrent', 'verifyAccount', 'checkCurrent', 'readMarker', 'preflight',
    'verifyAccount', 'checkCurrent', 'writeMarker:uncertain', 'checkCurrent', 'verifyAccount', 'checkCurrent', 'send',
    'verifyAccount', 'checkCurrent', 'reconcile', 'verifyAccount', 'checkCurrent', 'writeMarker:verified'
  ]);
});

for (const status of ['uncertain', 'verified']) {
  test(`existing ${status} marker blocks another submission`, async t => {
    const existing = { status, at: 123 };
    const f = fixture(t, existing);
    await assert.rejects(submitOnce(f.hooks), /存在提交记录.*不要重复提交/);
    assert.strictEqual(f.marker, existing);
    assert.equal(f.hooks.preflight.mock.callCount(), 0);
    assert.equal(f.hooks.writeMarker.mock.callCount(), 0);
    assert.equal(f.hooks.send.mock.callCount(), 0);
    assert.equal(f.hooks.reconcile.mock.callCount(), 0);
  });
}

test('preflight failure neither writes a marker nor sends', async t => {
  const f = fixture(t);
  const error = new Error('synthetic preflight rejection');
  f.hooks.preflight.mock.mockImplementation(async () => { throw error; });
  await assert.rejects(submitOnce(f.hooks), error);
  assert.equal(f.marker, null);
  assert.equal(f.hooks.writeMarker.mock.callCount(), 0);
  assert.equal(f.hooks.send.mock.callCount(), 0);
  assert.equal(f.hooks.reconcile.mock.callCount(), 0);
});

test('failure to persist the uncertain marker prevents send', async t => {
  const f = fixture(t);
  const error = new Error('synthetic storage quota failure');
  f.hooks.writeMarker.mock.mockImplementation(async () => { throw error; });
  await assert.rejects(submitOnce(f.hooks), error);
  assert.equal(f.hooks.preflight.mock.callCount(), 1);
  assert.equal(f.hooks.writeMarker.mock.callCount(), 1);
  assert.equal(f.hooks.writeMarker.mock.calls[0].arguments[0].status, 'uncertain');
  assert.equal(f.marker, null);
  assert.equal(f.hooks.send.mock.callCount(), 0);
  assert.equal(f.hooks.reconcile.mock.callCount(), 0);
});

test('send error still succeeds when read-only reconciliation confirms the submission', async t => {
  const f = fixture(t);
  f.hooks.send.mock.mockImplementation(async () => { throw new Error('synthetic response lost after commit'); });
  assert.strictEqual(await submitOnce(f.hooks), f.confirmed);
  assert.equal(f.hooks.send.mock.callCount(), 1);
  assert.equal(f.hooks.reconcile.mock.callCount(), 1);
  assert.deepEqual(f.markers.map(record => record.status), ['uncertain', 'verified']);
});

for (const sendFails of [false, true]) {
  test(`unconfirmed result retains uncertain without automatic retry (send ${sendFails ? 'rejects' : 'resolves'})`, async t => {
    const f = fixture(t);
    f.hooks.reconcile.mock.mockImplementation(async () => ({ confirmed: false }));
    if (sendFails) f.hooks.send.mock.mockImplementation(async () => { throw new Error('synthetic transport error'); });
    await assert.rejects(submitOnce(f.hooks), error => {
      assert.match(error.message, /提交结果未确认.*不会自动重试/);
      if (sendFails) assert.match(error.message, /synthetic transport error/);
      return true;
    });
    assertUncertain(f);
    assert.equal(f.hooks.send.mock.callCount(), 1);
    assert.equal(f.hooks.reconcile.mock.callCount(), 1);
    // A later invocation is also blocked by the retained marker, not retried.
    await assert.rejects(submitOnce(f.hooks), /存在提交记录/);
    assert.equal(f.hooks.send.mock.callCount(), 1);
    assert.equal(f.hooks.reconcile.mock.callCount(), 1);
    assertUncertain(f);
  });
}

test('reconciliation exception retains uncertain and never resends', async t => {
  const f = fixture(t);
  f.hooks.reconcile.mock.mockImplementation(async () => { throw new Error('synthetic reconciliation unavailable'); });
  await assert.rejects(submitOnce(f.hooks), /提交结果未确认.*synthetic reconciliation unavailable.*不要重复提交/);
  assertUncertain(f);
  assert.equal(f.hooks.send.mock.callCount(), 1);
  assert.equal(f.hooks.reconcile.mock.callCount(), 1);
  await assert.rejects(submitOnce(f.hooks), /存在提交记录/);
  assert.equal(f.hooks.send.mock.callCount(), 1);
});

test('account verification exception after send does not reconcile or resend', async t => {
  const f = fixture(t);
  f.hooks.verifyAccount.mock.mockImplementation(async () => {
    if (f.hooks.send.mock.callCount()) throw new Error('synthetic account verification failed');
  });
  await assert.rejects(submitOnce(f.hooks), /提交结果未确认.*synthetic account verification failed/);
  assertUncertain(f);
  assert.equal(f.hooks.send.mock.callCount(), 1);
  assert.equal(f.hooks.reconcile.mock.callCount(), 0);
});

test('account switch while reconciling prevents writing a verified marker', async t => {
  const f = fixture(t);
  f.hooks.verifyAccount.mock.mockImplementation(async () => {
    if (f.hooks.reconcile.mock.callCount()) throw new Error('synthetic account switched');
  });
  await assert.rejects(submitOnce(f.hooks), /提交结果未确认.*synthetic account switched/);
  assertUncertain(f);
  assert.equal(f.hooks.send.mock.callCount(), 1);
  assert.equal(f.hooks.reconcile.mock.callCount(), 1);
  assert.strictEqual(await f.hooks.reconcile.mock.calls[0].result, f.confirmed);
});

test('current-context switch after reconciliation also prevents writing verified', async t => {
  const f = fixture(t);
  f.hooks.checkCurrent.mock.mockImplementation(() => {
    if (f.hooks.reconcile.mock.callCount()) throw new Error('synthetic stale account context');
  });
  await assert.rejects(submitOnce(f.hooks), /提交结果未确认.*synthetic stale account context/);
  assertUncertain(f);
  assert.equal(f.hooks.send.mock.callCount(), 1);
  assert.equal(f.hooks.reconcile.mock.callCount(), 1);
});

test('account changes during marker persistence prevent POST and retain the durable lock', async t => {
  const f = fixture(t);
  f.hooks.verifyAccount.mock.mockImplementation(async () => {
    if (f.marker) throw new Error('synthetic account changed before POST');
  });
  await assert.rejects(submitOnce(f.hooks), /account changed before POST/);
  assertUncertain(f);
  assert.equal(f.hooks.send.mock.callCount(), 0);
  assert.equal(f.hooks.reconcile.mock.callCount(), 0);
});

test('checkCurrent exception immediately after marker persistence prevents POST', async t => {
  const f = fixture(t);
  const error = new Error('synthetic context changed during marker write');
  f.hooks.checkCurrent.mock.mockImplementation(() => {
    if (f.marker) throw error;
  });
  await assert.rejects(submitOnce(f.hooks), error);
  assertUncertain(f);
  assert.equal(f.hooks.preflight.mock.callCount(), 1);
  assert.equal(f.hooks.send.mock.callCount(), 0);
  assert.equal(f.hooks.reconcile.mock.callCount(), 0);
});
