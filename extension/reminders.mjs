import { SITE, getAccount, getAssignments, deadlineTime } from './school.mjs';
export { deadlineTime } from './school.mjs';

export const REMINDER_KEY = 'assignmentRemindersV1';
export const REMINDER_ALARM = 'school-assignment-reminders';
export const REMINDER_NOTIFICATION = 'school-assignment-summary';
const TASKS_URL = `${SITE}/Home#!/task/list`;
const PERMISSIONS = { permissions: ['notifications'] };
const DAY = 24 * 60 * 60 * 1000;
// school.mjs normalizes positive numeric IDs to strings and rejects sentinel IDs.
const isId = (value) => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value) &&
  !/^(?:0+|-\d+|undefined|null|nan|false|unknown|anonymous)$/i.test(value);

function evaluate(state, items, now) {
  const seen = new Set(state.seen);
  const deadlines = new Set(state.deadlines);
  let newCount = 0;
  let dueCount = 0;
  for (const { id, endTime, learningTaskState } of items) {
    if (!isId(id)) continue;
    if (!seen.has(id)) {
      if (state.baseline) newCount++;
      seen.add(id);
    }
    if (learningTaskState !== 2) continue;
    const due = deadlineTime(endTime);
    const key = `${id}:${due}`;
    if (due > now && due <= now + DAY && !deadlines.has(key)) {
      deadlines.add(key);
      dueCount++;
    }
  }
  return { newCount, dueCount, next: { account: state.account, baseline: true, seen: [...seen], deadlines: [...deadlines] } };
}

// The I/O seam keeps all background behavior testable without a live portal or Chrome profile.
export function registerReminders(browser, school = { getAccount, getAssignments }, now = Date.now) {
  const storage = browser.storage.local;
  let revision = 0;
  let pendingPoll;
  let boundClick;
  let queue = Promise.resolve();
  function serial(work) {
    const job = queue.then(work);
    queue = job.catch(() => {});
    return job;
  }

  async function read() {
    const state = (await storage.get(REMINDER_KEY))[REMINDER_KEY];
    if (!isId(state?.account)) return null;
    return {
      account: state.account,
      baseline: state.baseline === true,
      seen: Array.isArray(state.seen) ? state.seen.filter(isId) : [],
      deadlines: Array.isArray(state.deadlines) ? state.deadlines.filter(key =>
        typeof key === 'string' && /^[a-zA-Z0-9_-]{1,128}:-?\d{1,16}$/.test(key)) : [],
    };
  }

  const save = state => storage.set({ [REMINDER_KEY]: state });
  const granted = () => browser.permissions.contains(PERMISSIONS);
  const clearNotice = () => Promise.resolve().then(() => browser.notifications?.clear(REMINDER_NOTIFICATION)).catch(() => {});
  async function ensureAlarm() {
    if (!(await browser.alarms.get(REMINDER_ALARM))) {
      await browser.alarms.create(REMINDER_ALARM, { delayInMinutes: 1, periodInMinutes: 30 });
    }
  }
  async function removeOptIn() {
    await storage.remove(REMINDER_KEY);
    revision++;
    await clearNotice();
    await browser.alarms.clear(REMINDER_ALARM);
  }
  async function reconcile() {
    const state = await read();
    if (state && await granted()) {
      await ensureAlarm();
    } else if (state) {
      await removeOptIn();
    } else {
      await clearNotice();
      await browser.alarms.clear(REMINDER_ALARM);
    }
  }

  async function settings({ type, account, enabled }) {
    if (!isId(account) || (type === 'reminders:set' && typeof enabled !== 'boolean')) {
      return { enabled: false, error: '请先同步校宝作业后重试。' };
    }
    return serial(async () => {
      const state = await read();
      if (type === 'reminders:get') return { enabled: state?.account === account && await granted() };
      if (!enabled) {
        if (state?.account === account) await removeOptIn();
        return { enabled: false };
      }
      // Confirm live login before accepting opt-in; not needed to read settings or stop them.
      if (!await granted()) return { enabled: false, error: '请先允许扩展发送通知。' };
      try {
        if (await school.getAccount() !== account) return { enabled: false, error: '校宝账号已切换，请同步后重试。' };
      } catch {
        return { enabled: false, error: '无法确认校宝登录状态，请登录并同步后重试。' };
      }
      if (!await granted()) return { enabled: false, error: '请先允许扩展发送通知。' };
      bindClick();
      await ensureAlarm();
      if (state?.account !== account) {
        await clearNotice();
        await save({ account, baseline: false, seen: [], deadlines: [] });
        revision++;
      }
      return { enabled: true };
    });
  }

  async function poll() {
    const { state, ticket } = await serial(async () => ({ state: await read(), ticket: revision }));
    if (!state || !await granted()) return;
    const pause = () => serial(() => ticket === revision ? clearNotice() : undefined);
    let items;
    try {
      if (await school.getAccount() !== state.account) return pause();
      ({ items } = await school.getAssignments());
      if (await school.getAccount() !== state.account) return pause();
    } catch (error) {
      if (error?.code === 'auth') await pause();
      return; // Offline/timeouts/malformed portal responses leave the baseline untouched.
    }
    return serial(async () => {
      if (!await granted() || ticket !== revision) return;
      const { next, newCount, dueCount } = evaluate(state, items, now());
      const notifying = newCount > 0 || dueCount > 0;
      if (!notifying && state.baseline) return;
      if (notifying && !browser.notifications?.create) return;
      // Commit before displaying: if the worker is torn down after display, the
      // next worker does not repeat it. Roll back only on a reported create error.
      await save(next);
      if (!notifying || ticket !== revision) return;
      const messages = [];
      if (newCount) messages.push(`${newCount} 项新作业`);
      if (dueCount) messages.push(`${dueCount} 项未提交作业将在 24 小时内截止`);
      try {
        await browser.notifications.create(REMINDER_NOTIFICATION, {
          type: 'basic',
          iconUrl: browser.runtime.getURL('reminder-icon.png'),
          title: '校宝作业提醒',
          message: messages.join('；'),
        });
      } catch {
        await save(state);
      }
    });
  }

  function runPoll() {
    if (!pendingPoll) {
      pendingPoll = poll().catch(() => {}).finally(() => { pendingPoll = undefined; });
    }
    return pendingPoll;
  }
  function onClick(id) {
    if (id !== REMINDER_NOTIFICATION) return;
    return Promise.resolve().then(() => browser.tabs.create({ url: TASKS_URL })).catch(() => {});
  }
  function bindClick() {
    try {
      const event = browser.notifications?.onClicked;
      if (!event || (event === boundClick && event.hasListener(onClick))) return;
      event.addListener(onClick);
      boundClick = event;
    } catch { /* Optional API access can disappear when the browser revokes permission. */ }
  }

  const workspaceURL = browser.runtime.getURL('workspace.html');
  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (sender.id !== browser.runtime.id || (sender.url !== workspaceURL && sender.url !== `${workspaceURL}#panel`) ||
        (message?.type !== 'reminders:get' && message?.type !== 'reminders:set')) return;
    void settings(message).then(sendResponse, () => sendResponse({ enabled: false, error: '提醒设置暂时不可用，请稍后重试。' }));
    return true;
  });
  browser.alarms.onAlarm.addListener(alarm => alarm.name === REMINDER_ALARM ? runPoll() : undefined);
  const start = () => serial(reconcile).catch(() => {});
  browser.runtime.onStartup.addListener(start);
  browser.runtime.onInstalled.addListener(start);
  browser.permissions.onAdded.addListener(({ permissions }) => {
    if (permissions?.includes('notifications')) bindClick();
  });
  browser.permissions.onRemoved.addListener(({ permissions }) => {
    if (!permissions?.includes('notifications')) return;
    revision++; // Immediately invalidate any poll in flight.
    try { boundClick?.removeListener(onClick); } catch { /* API already revoked. */ }
    boundClick = undefined;
    return serial(removeOptIn).catch(() => {});
  });
  bindClick();
  return start();
}
