import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE, getSubmissionSnapshot, assertFirstSubmission, assertClassMeetingProbe,
  makeSubmissionPayload, submitAssignment
} from '../extension/school.mjs';

// Synthetic fixtures only. Every API test replaces fetch; no school credentials or traffic.
const snapshot = (extra = {}) => ({ state: 2, mode: 0, sourceType: 1, synced: 0,
  finishState: null, closed: false, remark: '', documents: [], ...extra });
const detail = (extra = {}) => ({ id: 123, learningTaskState: 2, mode: 0,
  sourceType: 1, isSynchroToMobiled: 0, finishState: null, isFirstSubmissionClosed: false,
  remark: '', learningTaskStudentDocuments: [], subjectName: '班会（示例班级）',
  learningTaskName: 'Synthetic class meeting', ...extra });
const hasCode = code => error => { assert.equal(error.code, code); return true; };
function mockFetch(t, data, extra = {}, status = 200) {
  return t.mock.method(globalThis, 'fetch', async () => ({
    status, ok: status >= 200 && status < 300, redirected: false, type: 'basic',
    text: async () => JSON.stringify({ state: 0, data, ...extra })
  }));
}

test('default snapshot return remains exact even when task metadata exists', async t => {
  const fetch = mockFetch(t, detail());
  assert.deepEqual(await getSubmissionSnapshot(123), snapshot());
  assert.deepEqual(await getSubmissionSnapshot(123, { includeTask: false }), snapshot());
  assert.equal(fetch.mock.callCount(), 2);
});

test('includeTask adds only exact-response plain-text subject and task title via GET', async t => {
  const fetch = mockFetch(t, detail());
  assert.deepEqual(await getSubmissionSnapshot('123', { includeTask: true }), {
    ...snapshot(), subjectName: '班会（示例班级）', title: 'Synthetic class meeting'
  });
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, `${SITE}/api/LearningTask/GetDetail?learningTaskId=123`);
  assert.equal(options.method, 'GET');
  assert.equal(options.body, undefined);
  assert.equal(fetch.mock.callCount(), 1);
});

for (const [name, changed, subjectName, title] of [
  ['name fallback', { learningTaskName: undefined, name: 'Synthetic fallback' }, '班会（示例班级）', 'Synthetic fallback'],
  ['empty learningTaskName fallback', { learningTaskName: '', name: 'Synthetic fallback' }, '班会（示例班级）', 'Synthetic fallback'],
  ['missing subject is not guessed from task title', { subjectName: undefined, learningTaskName: '班会' }, '', '班会'],
  ['non-string metadata stays empty', { subjectName: { name: '班会' }, learningTaskName: 7, name: [] }, '', ''],
  ['plain text is not interpreted', { subjectName: '<b>班会</b>', learningTaskName: '<b>Synthetic</b>' }, '<b>班会</b>', '<b>Synthetic</b>']
]) {
  test(`includeTask ${name}`, async t => {
    mockFetch(t, detail(changed));
    assert.deepEqual(await getSubmissionSnapshot(123, { includeTask: true }), {
      ...snapshot(), subjectName, title
    });
  });
}

for (const id of [undefined, 456, '0123']) {
  test(`includeTask rejects non-exact response task ID ${String(id)}`, async t => {
    const fetch = mockFetch(t, detail({ id }));
    await assert.rejects(getSubmissionSnapshot('123', { includeTask: true }), hasCode('format'));
    assert.equal(fetch.mock.callCount(), 1);
  });
}

test('includeTask rejects invalid requested ID without fetch', async t => {
  const fetch = mockFetch(t, detail());
  await assert.rejects(getSubmissionSnapshot('../Save', { includeTask: true }), hasCode('input'));
  assert.equal(fetch.mock.callCount(), 0);
});

test('normal closed gate still rejects while the explicit class probe permits known true', () => {
  const original = snapshot({ closed: true, subjectName: '班会' });
  assert.throws(() => assertFirstSubmission(original), hasCode('input'));
  assert.doesNotThrow(() => assertClassMeetingProbe(original));
  assert.equal(original.closed, true, 'probe must not mutate the snapshot');
  assert.throws(() => assertFirstSubmission(original), hasCode('input'));
});

for (const subjectName of ['班会', ' 班会 ', '班会（示例班级）', ' 班会 (Synthetic class)  ']) {
  test(`class probe accepts exact normalized subject ${subjectName}`, () => {
    for (const closed of [true, false]) {
      assert.doesNotThrow(() => assertClassMeetingProbe(snapshot({ subjectName, closed })));
    }
  });
}

for (const subjectName of [undefined, null, 123, '', '数学', '主题班会', '班会活动',
  '不是班会', '班会（示例）额外', '班会（外（内））', '<b>班会</b>', '(班会)', '数学（班会）']) {
  test(`class probe rejects out-of-scope subject ${String(subjectName)}`, () => {
    assert.throws(() => assertClassMeetingProbe(snapshot({ subjectName, closed: true })), hasCode('input'));
  });
}

for (const closed of [undefined, null, 0, 1, 'true', 'false', {}, []]) {
  test(`class probe fails closed on unknown flag ${JSON.stringify(closed)}`, () => {
    assert.throws(() => assertClassMeetingProbe(snapshot({ subjectName: '班会', closed })), hasCode('input'));
  });
}

for (const [name, changed] of [
  ...[3, 4, 5, 0, '2'].map(state => [`state ${state}`, { state }]),
  ...[1, 2, '0', null, undefined].map(mode => [`mode ${mode}`, { mode }]),
  ['existing answer', { remark: 'Synthetic existing answer' }],
  ['existing attachment', { documents: [{ name: 'synthetic.txt', url: `${SITE}/synthetic.txt` }] }],
  ...[2, 1.5, '1', null, undefined].map(sourceType => [`sourceType ${sourceType}`, { sourceType }]),
  ...[1, '0', null, undefined, false].map(synced => [`synced ${synced}`, { synced }]),
  ...[6, '0', 1.5, undefined].map(finishState => [`finishState ${finishState}`, { finishState }])
]) {
  test(`class probe retains first-submission restriction: ${name}`, () => {
    for (const closed of [true, false]) {
      assert.throws(() => assertClassMeetingProbe(snapshot({ subjectName: '班会', closed, ...changed })), hasCode('input'));
    }
  });
}

test('optional Save diagnostics contain HTTP and numeric API state only', async t => {
  const fetch = mockFetch(t, true, { msg: 'Synthetic private response', unrelated: 'Synthetic private field' });
  const diagnostic = {};
  await submitAssignment(makeSubmissionPayload(123, 'Synthetic answer', []), diagnostic);
  assert.deepEqual(diagnostic, { http: 200, state: 0 });
  assert.equal(fetch.mock.callCount(), 1);
});

for (const [name, data, extra, status, code, diagnostic] of [
  ['API rejection', null, { state: 7, msg: 'Synthetic private response' }, 200, 'api', { http: 200, state: 7 }],
  ['authentication rejection', null, { state: 401, msg: 'Synthetic private response' }, 200, 'auth', { http: 200, state: 401 }],
  ['HTTP rejection', null, {}, 500, 'http', { http: 500 }],
  ['invalid success body', false, {}, 200, 'format', { http: 200, state: 0 }]
]) {
  test(`Save diagnostics preserve ${name} behavior without retries or private output`, async t => {
    const fetch = mockFetch(t, data, extra, status);
    const actual = {};
    await assert.rejects(submitAssignment(makeSubmissionPayload(123, 'Synthetic answer', []), actual), error => {
      assert.equal(error.code, code);
      assert.doesNotMatch(error.message, /Synthetic private/);
      return true;
    });
    assert.deepEqual(actual, diagnostic);
    assert.equal(fetch.mock.callCount(), 1);
  });
}
