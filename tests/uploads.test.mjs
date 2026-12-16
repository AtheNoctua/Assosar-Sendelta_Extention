import test from 'node:test';
import assert from 'node:assert/strict';
import { pendingUploads, uploadQueue } from '../extension/uploads.mjs';

const file = id => ({ id, file: { id }, status: 'pending' });
const auth = new Error('请重新登录');
auth.code = 'auth';
function fixture() {
  const events = [];
  const saved = [];
  const hooks = {
    verify: async () => { events.push('verify'); },
    checkCurrent: () => { events.push('current'); },
    save: async record => { saved.push(record); events.push(`${record.id}:${record.status}`); },
    upload: async blob => { events.push(`upload:${blob.id}`); return { url: `https://example.test/${blob.id}` }; },
    progress: (record, index, total) => { events.push(`${record.id}:${index}/${total}`); },
    uploaded: id => { events.push(`result:${id}`); }
  };
  return { events, saved, hooks };
}

test('batch selection only includes pending records with a file', () => {
  const a = file('a');
  assert.deepEqual(pendingUploads([a, { ...file('b'), status: 'failed' }, { ...file('c'), status: 'done' }, { status: 'pending' }]), [a]);
});

test('uploads strictly in order and releases each successful local file', async () => {
  const { hooks, events, saved } = fixture();
  assert.deepEqual(await uploadQueue([file('a'), file('b')], hooks), { complete: 2, failed: 0 });
  assert.deepEqual(events, ['a:1/2', 'verify', 'a:failed', 'current', 'upload:a', 'a:done', 'verify', 'result:a', 'b:2/2', 'verify', 'b:failed', 'current', 'upload:b', 'b:done', 'verify', 'result:b']);
  assert.equal(saved[0].file.id, 'a');
  assert.equal('file' in saved[1], false);
});

test('keeps unconfirmed files for manual retry and continues the batch', async () => {
  const { hooks, saved, events } = fixture();
  const upload = hooks.upload;
  hooks.upload = async blob => { if (blob.id === 'a') throw new Error('网络超时'); return upload(blob); };
  assert.deepEqual(await uploadQueue([file('a'), file('b')], hooks), { complete: 1, failed: 1 });
  assert.match(saved[1].error, /网络超时.*重复附件/);
  assert.equal(saved[1].file.id, 'a');
  assert.ok(events.includes('result:b'));
  assert.ok(!events.includes('result:a'));
});

test('stops before POST if local upload context changes', async () => {
  const { hooks, events } = fixture();
  hooks.checkCurrent = () => { throw auth; };
  await assert.rejects(uploadQueue([file('a'), file('b')], hooks), auth);
  assert.deepEqual(events, ['a:1/2', 'verify', 'a:failed']);
});

test('stops on auth rejection without retrying or processing later files', async () => {
  const { hooks, events, saved } = fixture();
  hooks.upload = async () => { throw auth; };
  await assert.rejects(uploadQueue([file('a'), file('b')], hooks), auth);
  assert.deepEqual(events, ['a:1/2', 'verify', 'a:failed', 'current']);
  assert.equal(saved[0].file.id, 'a');
});

test('does not send when the queue state could not be saved', async () => {
  const { hooks, events } = fixture();
  hooks.save = async () => { throw new Error('Quota exceeded'); };
  await assert.rejects(uploadQueue([file('a')], hooks), /Quota exceeded/);
  assert.deepEqual(events, ['a:1/1', 'verify']);
});
