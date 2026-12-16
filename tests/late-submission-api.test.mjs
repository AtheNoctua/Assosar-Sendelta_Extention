import test, { beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  SchoolError, assertSubmissionAttempt, assertFirstSubmission, assertClassMeetingProbe
} from '../extension/school.mjs';

// Synthetic snapshots only. These preflights must never make any network request.
let fetch;
beforeEach(t => {
  fetch = t.mock.method(globalThis, 'fetch', () => {
    throw new Error('Submission preflight must not use the network');
  });
});
afterEach(() => assert.equal(fetch.mock.callCount(), 0));

const snapshot = (extra = {}) => ({ state: 2, mode: 0, sourceType: 1, synced: 0,
  finishState: null, closed: false, remark: '', documents: [], ...extra });
const inputError = error => {
  assert.ok(error instanceof SchoolError);
  assert.equal(error.code, 'input');
  return true;
};

for (const closed of [true, false]) {
  test(`submission attempt accepts known boolean closed=${closed}`, () => {
    assert.equal(assertSubmissionAttempt(snapshot({ closed })), undefined);
  });

  for (const subjectName of ['物理', '数学', '语文', '英语', '化学', '生物', '历史', '地理',
    '体育', '艺术', '计算机', '其他任意科目', '数学（示例班级）', '班会', '', undefined]) {
    test(`submission attempt has no subject allowlist: ${String(subjectName)}, closed=${closed}`, () => {
      assert.doesNotThrow(() => assertSubmissionAttempt(snapshot({ subjectName, closed })));
    });
  }

  test(`submission attempt needs no subject metadata, closed=${closed}`, () => {
    const original = snapshot({ closed });
    assert.equal(Object.hasOwn(original, 'subjectName'), false);
    assert.doesNotThrow(() => assertSubmissionAttempt(original));
  });

  test(`submission attempt preserves strict non-exempt values and whitespace, closed=${closed}`, () => {
    for (const sourceType of [0, 1, 3]) {
      for (const finishState of [null, 0, 1, 5, 7]) {
        assert.doesNotThrow(() => assertSubmissionAttempt(snapshot({
          closed, sourceType, finishState, remark: ' \r\n\t '
        })));
      }
    }
  });
}

for (const [name, closed] of [
  ['undefined', undefined], ['null', null], ['zero', 0], ['one', 1], ['NaN', NaN],
  ['string true', 'true'], ['string false', 'false'], ['empty string', ''],
  ['object', {}], ['array', []], ['boxed false', new Boolean(false)],
  ['boxed true', new Boolean(true)], ['bigint', 0n], ['symbol', Symbol('closed')]
]) {
  test(`submission attempt rejects unknown closed flag: ${name}`, () => {
    assert.throws(() => assertSubmissionAttempt(snapshot({ closed })), error => {
      inputError(error);
      assert.match(error.message, /无法确认.*关闭状态/);
      return true;
    });
  });
}

test('missing snapshot or closed property is an unknown closure state, never implicit permission', () => {
  const missingClosed = snapshot();
  delete missingClosed.closed;
  for (const original of [missingClosed, undefined, null]) {
    assert.throws(() => assertSubmissionAttempt(original), error => {
      inputError(error);
      assert.match(error.message, /无法确认.*关闭状态/);
      return true;
    });
  }
});

for (const [name, changed] of [
  ...[3, 4, 5, 0, -1, 99, '2', null, undefined].map(state => [`state ${String(state)}`, { state }]),
  ...[1, 2, -1, '0', false, null, undefined].map(mode => [`mode ${String(mode)}`, { mode }]),
  ...[2, 1.5, '1', null, undefined, false, NaN, Infinity].map(sourceType => [`sourceType ${String(sourceType)}`, { sourceType }]),
  ...[1, -1, '0', null, undefined, false].map(synced => [`synced ${String(synced)}`, { synced }]),
  ...[6, '0', 1.5, undefined, false, NaN, Infinity].map(finishState => [`finishState ${String(finishState)}`, { finishState }]),
  ['existing answer', { remark: 'Synthetic existing answer' }],
  ['existing attachment', { documents: [{ name: 'synthetic.txt', url: '/synthetic/existing.txt' }] }]
]) {
  for (const closed of [true, false]) {
    test(`submission attempt retains non-deadline restriction: ${name}, closed=${closed}`, () => {
      const original = snapshot({ subjectName: '物理', closed, ...changed });
      // Match the strict gate's actual error, not a reimplementation of its policy.
      let expectedMessage;
      assert.throws(() => assertFirstSubmission({ ...original, closed: false }), error => {
        inputError(error);
        expectedMessage = error.message;
        return true;
      });
      assert.throws(() => assertSubmissionAttempt(original), error => {
        inputError(error);
        assert.equal(error.message, expectedMessage);
        return true;
      });
    });
  }
}

for (const closed of [true, false]) {
  test(`submission attempt does not mutate a frozen passing snapshot, closed=${closed}`, () => {
    const documents = Object.freeze([]);
    const metadata = Object.freeze({ synthetic: true });
    const original = Object.freeze(snapshot({ closed, documents, metadata, subjectName: '数学' }));
    const before = structuredClone(original);
    assert.doesNotThrow(() => assertSubmissionAttempt(original));
    assert.deepEqual(original, before);
    assert.equal(original.documents, documents);
    assert.equal(original.metadata, metadata);
    assert.equal(original.closed, closed);
  });

  test(`submission attempt does not mutate a frozen rejected snapshot, closed=${closed}`, () => {
    const document = Object.freeze({ name: 'synthetic.txt', url: '/synthetic/existing.txt' });
    const documents = Object.freeze([document]);
    const original = Object.freeze(snapshot({ closed, documents }));
    const before = structuredClone(original);
    assert.throws(() => assertSubmissionAttempt(original), inputError);
    assert.deepEqual(original, before);
    assert.equal(original.documents, documents);
    assert.equal(original.documents[0], document);
  });
}

test('unknown closed rejection leaves the original snapshot unchanged', () => {
  const original = Object.freeze(snapshot({ closed: 'true' }));
  const before = structuredClone(original);
  assert.throws(() => assertSubmissionAttempt(original), inputError);
  assert.deepEqual(original, before);
});

test('strict first-submission API remains closed even after a permitted attempt', () => {
  const original = snapshot({ closed: true, subjectName: '数学' });
  assert.throws(() => assertFirstSubmission(original), error => {
    inputError(error);
    assert.match(error.message, /学校已关闭这份作业的首次提交/);
    return true;
  });
  assert.doesNotThrow(() => assertSubmissionAttempt(original));
  assert.throws(() => assertFirstSubmission(original), inputError);
  assert.doesNotThrow(() => assertFirstSubmission(snapshot({ closed: false })));
});

test('legacy class probe retains subject restriction and its own unknown-closed error', () => {
  assert.doesNotThrow(() => assertSubmissionAttempt(snapshot({ subjectName: '物理', closed: true })));
  assert.throws(() => assertClassMeetingProbe(snapshot({ subjectName: '物理', closed: true })), error => {
    inputError(error);
    assert.equal(error.message, '本次提交探测仅限班会作业。');
    return true;
  });
  for (const closed of [true, false]) {
    assert.doesNotThrow(() => assertClassMeetingProbe(snapshot({ subjectName: '班会（示例班级）', closed })));
  }
  assert.throws(() => assertClassMeetingProbe(snapshot({ subjectName: '班会', closed: undefined })), error => {
    inputError(error);
    assert.equal(error.message, '无法确认首次提交关闭状态，已停止班会提交探测。');
    return true;
  });
});
