import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSubmission, writeSubmission, clearAccount, readDraft, writeDraft } from '../extension/storage.mjs';

// Small asynchronous IDB test double: writes commit only at transaction.complete.
function database(t) {
  const stores = new Map(['cache', 'drafts', 'uploads'].map(name => [name, new Map()]));
  let fail = false, version;
  const db = {
    objectStoreNames: { contains: name => stores.has(name) },
    createObjectStore(name) { stores.set(name, new Map()); },
    close() {},
    transaction(names) {
      const pending = [];
      const tx = {
        objectStore(name) {
          assert.ok(names.includes(name));
          return {
            get(key) { const request = {}; pending.push(() => { request.result = structuredClone(stores.get(name).get(JSON.stringify(key))); }); return request; },
            put(value, key) { const request = {}; pending.push(() => stores.get(name).set(JSON.stringify(key), structuredClone(value))); return request; },
            delete(key) { const request = {}; pending.push(() => {
              if (key?.range) {
                for (const stored of stores.get(name).keys()) if (JSON.parse(stored)[0] === key.account) stores.get(name).delete(stored);
              } else stores.get(name).delete(JSON.stringify(key));
            }); return request; }
          };
        },
        abort() { this.aborted = true; }
      };
      queueMicrotask(() => {
        if (fail || tx.aborted) { fail = false; tx.error = new Error('synthetic transaction abort'); tx.onabort?.(); return; }
        pending.forEach(action => action());
        tx.oncomplete?.();
      });
      return tx;
    }
  };
  const install = (name, value) => {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
    t.after(() => previous ? Object.defineProperty(globalThis, name, previous) : delete globalThis[name]);
  };
  install('indexedDB', { open(name, requestedVersion) {
    assert.equal(name, 'task-extension-local-storage');
    version = requestedVersion;
    const request = { result: db };
    queueMicrotask(() => { request.onupgradeneeded?.(); request.onsuccess?.(); });
    return request;
  } });
  install('IDBKeyRange', { bound(lower) { return { range: true, account: lower[0] }; } });
  return { stores, version: () => version, failNext: () => { fail = true; } };
}

test('submission markers migrate to v2 and persist only allowlisted metadata, scoped to account and task', async t => {
  const env = database(t);
  assert.equal(await readSubmission('student-a', '1'), null);
  assert.equal(env.version(), 2);
  assert.ok(env.stores.has('submissions'));
  await writeSubmission('student-a', '1', { status: 'uncertain', at: 42, url: 'https://example.invalid/private', remark: 'not stored' });
  assert.deepEqual(await readSubmission('student-a', '1'), { status: 'uncertain', at: 42 });
  assert.equal(await readSubmission('student-b', '1'), null);
  assert.equal(await readSubmission('student-a', '2'), null);
  await writeSubmission('student-a', '1', { status: 'verified', at: 43 });
  assert.deepEqual(await readSubmission('student-a', '1'), { status: 'verified', at: 43 });
});

test('an aborted marker transaction rejects and does not leave a false persisted marker', async t => {
  const env = database(t);
  env.failNext();
  await assert.rejects(writeSubmission('a', 1, { status: 'uncertain', at: 1 }), /保存提交状态失败/);
  assert.equal(await readSubmission('a', 1), null);
});

test('clearing an account removes its markers and drafts but preserves other accounts', async t => {
  database(t);
  for (const owner of ['a', 'b']) {
    await writeSubmission(owner, 1, { status: 'uncertain', at: 1 });
    await writeDraft(owner, 1, 'synthetic draft');
  }
  await clearAccount('a');
  assert.equal(await readSubmission('a', 1), null);
  assert.equal(await readDraft('a', 1), '');
  assert.deepEqual(await readSubmission('b', 1), { status: 'uncertain', at: 1 });
  assert.equal(await readDraft('b', 1), 'synthetic draft');
});

test('invalid submission markers are refused before opening IndexedDB', async t => {
  const env = database(t);
  for (const record of [null, {}, { status: 'pending', at: 1 }, { status: 'verified', at: NaN }]) {
    await assert.rejects(writeSubmission('a', 1, record), /提交状态无效/);
  }
  assert.equal(env.version(), undefined);
});
