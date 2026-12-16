import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import {
  deadlineTime, registerReminders, REMINDER_ALARM, REMINDER_KEY, REMINDER_NOTIFICATION,
} from '../extension/reminders.mjs';

const now = Date.parse('2026-09-01T04:00:00Z');
const pending = (id, endTime) => ({ id, name: 'Private assignment title', subjectName: 'Private subject', url: 'https://private.test/document', endTime, learningTaskState: 2 });
const origin = 'chrome-extension://extension-id/';
const sender = { id: 'extension-id', url: `${origin}workspace.html` };

function event() {
  const listeners = new Set();
  return {
    addListener: listener => listeners.add(listener),
    hasListener: listener => listeners.has(listener),
    removeListener: listener => listeners.delete(listener),
    send: (...args) => [...listeners].map(listener => listener(...args)),
  };
}

async function mock({ disk = {}, alarms = new Map(), granted = false, active = new Map() } = {}) {
  const notices = [], tabs = [], reads = [];
  const cfg = { granted, account: 'student-A', items: [], error: undefined, afterItems: undefined, failNotice: false };
  const notifications = {
    onClicked: event(),
    create: async (id, notification) => {
      if (cfg.failNotice) throw new Error('creation failed');
      notices.push({ id, ...notification });
      active.set(id, notification);
    },
    clear: async id => active.delete(id),
  };
  const browser = {
    runtime: { id: sender.id, getURL: path => origin + path, onMessage: event(), onInstalled: event(), onStartup: event() },
    alarms: {
      onAlarm: event(), get: async name => alarms.get(name),
      create: async (name, settings) => alarms.set(name, settings),
      clear: async name => alarms.delete(name),
    },
    storage: { local: {
      get: async key => ({ [key]: structuredClone(disk[key]) }),
      set: async values => Object.assign(disk, structuredClone(values)),
      remove: async key => { delete disk[key]; },
    } },
    permissions: { contains: async () => cfg.granted, onAdded: event(), onRemoved: event() },
    get notifications() { return cfg.granted ? notifications : undefined; },
    tabs: { create: async tab => tabs.push(tab) },
  };
  const school = {
    getAccount: async () => {
      reads.push('account');
      if (cfg.error) throw cfg.error;
      return cfg.account;
    },
    getAssignments: async () => {
      reads.push('assignments');
      if (cfg.afterItems) await cfg.afterItems();
      return { semester: { id: 'semester-secret', name: 'Private semester' }, items: cfg.items };
    },
  };
  await registerReminders(browser, school, () => now);
  const enablePermission = () => {
    cfg.granted = true;
    browser.permissions.onAdded.send({ permissions: ['notifications'] });
  };
  const disablePermission = async () => {
    cfg.granted = false;
    active.clear(); // Chromium removes notification access when the optional grant disappears.
    await Promise.all(browser.permissions.onRemoved.send({ permissions: ['notifications'] }));
  };
  function message(type, account = 'student-A', enabled, source = sender) {
    return new Promise(resolve => {
      const responses = browser.runtime.onMessage.send({ type: `reminders:${type}`, account, enabled }, source, resolve);
      if (!responses.includes(true)) resolve(undefined);
    });
  }
  const poll = (name = REMINDER_ALARM) => Promise.all(browser.alarms.onAlarm.send({ name }));
  return { disk, alarms, active, cfg, notices, tabs, reads, browser, notifications, enablePermission, disablePermission, message, poll };
}

test('MV3 wiring uses an opt-in notification permission and a valid local PNG', async () => {
  const manifest = JSON.parse(await readFile(new URL('../extension/manifest.json', import.meta.url), 'utf8'));
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.background.type, 'module');
  assert.deepEqual(manifest.optional_permissions, ['notifications']);
  assert.ok(manifest.permissions.includes('alarms') && manifest.permissions.includes('storage'));
  assert.ok(!manifest.permissions.includes('notifications'));
  const icon = await readFile(new URL('../extension/reminder-icon.png', import.meta.url));
  assert.equal(icon.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
});

test('off by default, restricted message sender, optional grant and live consent', async () => {
  const h = await mock();
  assert.deepEqual(await h.message('get'), { enabled: false });
  assert.equal(await h.message('set', 'student-A', true, { ...sender, url: 'https://sendeltastudent.schoolis.cn/' }), undefined);
  assert.equal(await h.message('get', 'student-A', undefined, { ...sender, url: `${sender.url}#other` }), undefined);
  assert.equal(await h.message('get', 'student-A', undefined, { ...sender, url: `${origin}other.html#panel` }), undefined);
  assert.equal(await h.message('get', 'student-A', undefined, { ...sender, url: `${sender.url}?other#panel` }), undefined);
  assert.equal(await h.message('get', 'student-A', undefined, { ...sender, id: 'different-extension' }), undefined);
  assert.deepEqual(await h.message('get', 'student-A', undefined, { ...sender, url: `${sender.url}#panel` }), { enabled: false });
  assert.equal((await h.message('set', 'student-A', true)).enabled, false);
  await h.poll();
  assert.deepEqual(h.reads, []);
  assert.equal(h.alarms.size, 0);
  h.enablePermission();
  assert.equal((await h.message('set', 'student-B', true)).enabled, false);
  assert.equal(h.alarms.size, 0);
  assert.deepEqual(await h.message('set', 'student-A', true), { enabled: true });
  assert.deepEqual(await h.message('get'), { enabled: true });
  assert.deepEqual(await h.message('get', 'student-B'), { enabled: false });
  assert.deepEqual(h.alarms.get(REMINDER_ALARM), { delayInMinutes: 1, periodInMinutes: 30 });
  const before = h.reads.length;
  await h.poll('not-ours');
  assert.equal(h.reads.length, before);
  assert.deepEqual(await h.message('set', 'student-A', false), { enabled: false });
  assert.deepEqual(h.disk, {});
  assert.equal(h.alarms.size, 0);
});

test('verified first poll baselines only new tasks; counts and deadline dedup persist across restarts', async () => {
  const first = await mock({ granted: true });
  await first.message('set', 'student-A', true);
  first.cfg.items = [
    pending('soon', '2026-09-02T12:00:00'), // Exactly 24 hours, portal time.
    pending('later', '2026-09-02T12:00:01'),
    pending('now', '2026-09-01T12:00:00'),
    pending('invalid', '2026-09-31T00:00:00'),
    { ...pending('submitted', '2026-09-01T19:00:00'), learningTaskState: 3 },
  ];
  first.reads.length = 0;
  await first.poll();
  assert.deepEqual(first.reads, ['account', 'assignments', 'account']);
  assert.deepEqual(first.notices, [{
    id: REMINDER_NOTIFICATION, type: 'basic', title: '校宝作业提醒',
    iconUrl: `${origin}reminder-icon.png`, message: '1 项未提交作业将在 24 小时内截止',
  }]);
  const h = await mock({ disk: first.disk, granted: true });
  assert.ok(h.alarms.has(REMINDER_ALARM)); // A new browser lifetime lost the alarm, but not storage.
  h.cfg.items = [...first.cfg.items, pending('new', '2026-09-01T18:00:00+08:00'), pending('new-later', '2026-09-05')];
  await Promise.all([h.poll(), h.poll()]); // A duplicate in-flight alarm shares one poll.
  assert.deepEqual(h.reads, ['account', 'assignments', 'account']);
  assert.equal(h.notices[0].message, '2 项新作业；1 项未提交作业将在 24 小时内截止');
  await h.poll();
  assert.equal(h.notices.length, 1);
  assert.deepEqual(Object.keys(h.disk[REMINDER_KEY]).sort(), ['account', 'baseline', 'deadlines', 'seen']);
  assert.doesNotMatch(JSON.stringify(h.disk), /Private|https:|semester-secret/);
  await Promise.all(h.notifications.onClicked.send('someone-elses-notification'));
  await Promise.all(h.notifications.onClicked.send(REMINDER_NOTIFICATION));
  assert.deepEqual(h.tabs, [{ url: 'https://sendeltastudent.schoolis.cn/Home#!/task/list' }]);
});

test('mismatch before or after reads and logout pause without cross-account state changes', async () => {
  const h = await mock({ granted: true });
  await h.message('set', 'student-A', true);
  h.cfg.items = [pending('soon', '2026-09-01')];
  await h.poll();
  assert.ok(h.active.has(REMINDER_NOTIFICATION));
  const baseline = structuredClone(h.disk);
  h.cfg.account = 'student-B';
  h.reads.length = 0;
  await h.poll();
  assert.deepEqual(h.reads, ['account']);
  assert.equal(h.active.size, 0);
  assert.deepEqual(h.disk, baseline);
  h.cfg.account = 'student-A';
  h.cfg.items.push(pending('foreign', '2026-09-01'));
  h.cfg.afterItems = () => { h.cfg.account = 'student-B'; };
  await h.poll();
  assert.deepEqual(h.disk, baseline);
  assert.equal(h.notices.length, 1);
  h.cfg.error = { code: 'auth' };
  await h.poll();
  assert.deepEqual(h.disk, baseline);
  h.cfg.error = undefined;
  h.cfg.afterItems = undefined;
  assert.deepEqual(await h.message('set', 'student-B', true), { enabled: true });
  assert.deepEqual(await h.message('get', 'student-A'), { enabled: false });
  await h.poll();
  assert.equal(h.notices[1].message, '2 项未提交作业将在 24 小时内截止');
});

test('offline poll does not consume baseline; a reported notification failure is retryable', async () => {
  const h = await mock({ granted: true });
  await h.message('set', 'student-A', true);
  h.cfg.items = [pending('soon', '2026-09-01')];
  h.cfg.error = { code: 'network' };
  await h.poll();
  assert.equal(h.disk[REMINDER_KEY].baseline, false);
  h.cfg.error = undefined;
  h.cfg.failNotice = true;
  await h.poll();
  assert.equal(h.disk[REMINDER_KEY].baseline, false);
  h.cfg.failNotice = false;
  await h.poll();
  assert.equal(h.disk[REMINDER_KEY].baseline, true);
  assert.equal(h.notices.length, 1);
});

test('disabling or revoking permission invalidates an already in-flight portal poll', async () => {
  for (const revoke of [false, true]) {
    const h = await mock({ granted: true });
    await h.message('set', 'student-A', true);
    h.cfg.items = [pending('soon', '2026-09-01')];
    const entered = Promise.withResolvers();
    const release = Promise.withResolvers();
    h.cfg.afterItems = () => { entered.resolve(); return release.promise; };
    const polling = h.poll();
    await entered.promise;
    if (revoke) await h.disablePermission();
    else await h.message('set', 'student-A', false);
    release.resolve();
    await polling;
    assert.equal(h.notices.length, 0);
    assert.deepEqual(h.disk, {});
    assert.equal(h.alarms.size, 0);
  }
});

test('deadline parser honors explicit offsets, implicit CST, and the end of date-only deadlines', () => {
  assert.equal(deadlineTime('2026-09-01 12:00:00'), now);
  assert.equal(deadlineTime('2026-09-01T04:00:00Z'), now);
  assert.equal(deadlineTime('2026-09-01T12:00:00+0800'), now);
  assert.equal(deadlineTime('2026-09-01'), Date.parse('2026-09-01T15:59:59.999Z'));
  for (const value of ['', '2026-02-30', '2026-09-01T24:00:00', 'next Wednesday', null]) {
    assert.ok(Number.isNaN(deadlineTime(value)), String(value));
  }
});
