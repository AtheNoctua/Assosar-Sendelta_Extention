import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';

// Run from any directory: node tests/workspace-browser-smoke.mjs
// No server, installed extension, school login, saved browser profile, or credentials.
// Actual workspace modules and real Chromium DOM / IndexedDB / Web Locks execute.
// Every page request is fulfilled from this source allowlist or synthetic API state;
// unknown requests are aborted. Never add route.continue() / route.fetch().
const require = createRequire(import.meta.url);
const playwrightRoot = process.env.PLAYWRIGHT_ROOT || 'C:/Users/zhaoj/AppData/Roaming/npm/node_modules/omniroute/node_modules/playwright';
const { chromium } = require(playwrightRoot);
const playwrightVersion = require(path.join(playwrightRoot, 'package.json')).version;
const executablePath = process.env.CHROMIUM_PATH || 'C:/Users/zhaoj/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const root = fileURLToPath(new URL('../', import.meta.url));
const evidenceDir = path.join(root, 'evidence/ui-beta');
const localOrigin = 'https://workspace-fixture.invalid';
const schoolOrigin = 'https://sendeltastudent.schoolis.cn';
const allowedSources = ['workspace.html', 'workspace.css', 'workspace.mjs', 'features.mjs', 'shell.mjs', 'school.mjs', 'storage.mjs', 'attachments.mjs', 'uploads.mjs', 'submissions.mjs'];
const sources = new Map(await Promise.all(allowedSources.map(async name => [name, await readFile(path.join(root, 'extension', name), 'utf8')])));
const report = {
  scope: 'Real Chromium executes unmodified workspace HTML/CSS/module graph with mocked chrome extension APIs and fully intercepted synthetic school APIs. No installed extension/background service worker, real login, real school traffic, real upload/Save/download, or notification delivery is tested.',
  generatedAt: new Date().toISOString(), node: process.version, playwright: playwrightVersion,
  executablePath, sourceHashes: Object.fromEntries([...sources].map(([name, text]) => [name, createHash('sha256').update(text).digest('hex')])),
  isolation: { profile: 'Chromium launch temporary profile, discarded on close; never imports user data', serviceWorkers: 'blocked', unknownRequests: 'abort', externalDNS: 'MAP * ~NOTFOUND', realCredentials: 'not read / not supplied', realSchoolRequests: 0, networkPassthrough: false },
  scenarios: [], screenshots: [], errors: []
};
await mkdir(evidenceDir, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath, args: ['--disable-background-networking', '--disable-component-update', '--disable-default-apps', '--no-first-run', '--host-resolver-rules=MAP * ~NOTFOUND'] });
report.chromium = browser.version();

const fixtureTasks = () => [
  { id: 101, name: '示例数据 · 匀变速直线运动练习与实验记录', subjectName: '物理', learningTaskState: 2, endTime: '2099-12-31T18:00:00+08:00' },
  { id: 102, name: '示例数据 · 函数与方程：长标题与英文ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789换行检查', subjectName: '数学', learningTaskState: 2, endTime: '2020-01-01T18:00:00+08:00' },
  { id: 103, name: '示例数据 · 阅读与表达', subjectName: '英语', learningTaskState: 3, endTime: '2099-12-31T18:00:00+08:00' },
  { id: 104, name: '示例数据 · 现代文阅读反馈', subjectName: '语文', learningTaskState: 4, endTime: '2099-12-31T18:00:00+08:00' },
  { id: 105, name: '示例数据 · 反应速率批改中', subjectName: '化学', learningTaskState: 5, endTime: '2099-12-31T18:00:00+08:00' },
  { id: 106, name: '示例数据 · 尚未发布任务', subjectName: '综合', learningTaskState: 1, endTime: '' }
];
async function scenario(name, viewport, colorScheme, run, { embedded = false, closed = false, frameWidth = viewport.width } = {}) {
  const result = { name, viewport, colorScheme, embedded, frameWidth, closed, checks: [], layouts: [], requests: [], aborted: [], runtimeMessages: [], mockSaves: [], mockUploads: 0, pageErrors: [], consoleErrors: [], status: 'running' };
  report.scenarios.push(result);
  const context = await browser.newContext({ viewport, colorScheme, locale: 'zh-CN', timezoneId: 'Asia/Shanghai', serviceWorkers: 'block', reducedMotion: 'reduce', acceptDownloads: false });
  const tasks = fixtureTasks();
  const documents = new Map(), remarks = new Map();
  await context.addInitScript(() => {
    const messages = [], downloadCalls = [];
    globalThis.__fixture = { messages, downloadCalls };
    // Only workspace's chrome-dependent APIs are mocked, not DOM/storage/fetch.
    globalThis.chrome = {
      runtime: { async sendMessage(message) { messages.push(message); return { enabled: message.type === 'reminders:set' && message.enabled === true }; } },
      permissions: { async request() { return false; } },
      downloads: { onChanged: { addListener() {} }, async download(options) { downloadCalls.push(options); return downloadCalls.length; }, async search() { return [{ state: 'complete' }]; } }
    };
  });
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    const requestInfo = { origin: url.origin, path: url.pathname, method: request.method(), disposition: 'fulfilled' };
    result.requests.push(requestInfo);
    const cors = { 'Access-Control-Allow-Origin': localOrigin, 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
    const respond = data => route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ state: 0, data }) });
    if (url.origin === localOrigin && url.pathname === '/fixture-host.html') {
      return route.fulfill({ contentType: 'text/html', body: `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>示例数据 · 隔离嵌入测试</title><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}iframe{border:0;width:${frameWidth}px;max-width:100%;height:100%;display:block}</style><iframe title="示例数据 · 作业工作台" src="/workspace.html?embedded=1#panel"></iframe>` });
    }
    const filename = url.pathname.slice(1);
    if (url.origin === localOrigin && sources.has(filename) && request.method() === 'GET') {
      return route.fulfill({ contentType: filename.endsWith('.mjs') ? 'text/javascript' : filename.endsWith('.css') ? 'text/css' : 'text/html', body: sources.get(filename) });
    }
    if (url.origin === schoolOrigin) {
      if (request.method() === 'OPTIONS' && url.pathname === '/api/LearningTask/Save') return route.fulfill({ status: 204, headers: cors });
      switch (url.pathname) {
        case '/api/MemberShip/GetCurrentStudentInfo': if (request.method() === 'GET') return respond({ studentInfoId: 'fixture_student_11' }); break;
        case '/api/School/GetSchoolSemesters': if (request.method() === 'GET') return respond([{ id: 1, name: '示例数据 · 模拟学期', isNow: true, startDate: '2020-01-01', endDate: '2099-12-31' }]); break;
        case '/api/LearningTask/GetList': if (request.method() === 'GET') return respond({ totalCount: tasks.length, list: tasks }); break;
        case '/api/LearningTask/GetDetail': {
          const item = tasks.find(item => String(item.id) === url.searchParams.get('learningTaskId'));
          if (request.method() === 'GET' && item) return respond({ ...item, learningTaskName: item.name, content: '<p>示例数据：完成练习并说明解题步骤。</p><p>仅在本地隔离浏览器中演示，不会交给学校。</p>', mode: 0, sourceType: 1, isSynchroToMobiled: 0, isFirstSubmissionClosed: closed, finishState: null, remark: remarks.get(item.id) || '', learningTaskDocuments: [{ name: '示例数据-题目说明.pdf', url: 'https://fixture-files.invalid/worksheet.pdf' }], learningTaskStudentDocuments: documents.get(item.id) || [], teacherCommentDocuments: [] });
          break;
        }
        case '/api/LearningTask/UploadDocument': if (request.method() === 'POST') { result.mockUploads++; return respond({ url: 'https://fixture-files.invalid/mock-answer.txt' }); } break;
        case '/api/LearningTask/Save': {
          if (request.method() !== 'POST') break;
          const body = request.postDataJSON();
          assert.equal(body.learningTaskId, 101, 'Only explicit fixture task may be saved');
          assert.ok(body.remark.startsWith('示例数据'), 'Never Save an answer not owned by the synthetic fixture');
          result.mockSaves.push(body);
          const task = tasks.find(item => item.id === 101);
          task.learningTaskState = 3;
          remarks.set(101, body.remark);
          documents.set(101, body.learningTaskStudentDocuments.map((doc, index) => ({ ...doc, id: index + 1 })));
          return respond(true);
        }
      }
    }
    requestInfo.disposition = 'aborted';
    result.aborted.push({ origin: url.origin, path: url.pathname });
    return route.abort('blockedbyclient');
  });
  const page = await context.newPage();
  page.on('pageerror', error => result.pageErrors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') result.consoleErrors.push(message.text()); });
  page.on('dialog', dialog => dialog.dismiss());
  const check = (label, actual, expected = true) => { assert.deepEqual(actual, expected, label); result.checks.push(label); };
  try {
    await page.goto(`${localOrigin}/${embedded ? 'fixture-host.html' : 'workspace.html'}`, { waitUntil: 'load' });
    const view = embedded ? page.frameLocator('iframe') : page;
    const frame = embedded ? page.frames().find(frame => frame.url().includes('workspace.html')) : page.mainFrame();
    await view.locator('#refresh:not([disabled])').waitFor();
    await view.locator('.task-row').first().waitFor();
    check('Actual module synchronized synthetic task list', await view.locator('.task-row').count(), 6);
    check('Four cache statistics: total/pending/overdue/submitted', await frame.evaluate(() => ['total', 'pending', 'overdue', 'submitted'].map(key => document.getElementById(`stat-${key}`).textContent)), ['6', '2', '1', '3']);
    check('Initial detail empty state is present', await view.locator('#detail-empty').isVisible(), viewport.width > 720 && !embedded);
    const layout = async label => {
      const metrics = await frame.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const outside = [...document.querySelectorAll('body *')].filter(el => {
          const r = el.getBoundingClientRect(), s = getComputedStyle(el);
          return r.width && r.height && s.display !== 'none' && s.visibility !== 'hidden' && (r.right > width + 1 || r.left < -1) && !el.matches('.skip-link,.sr-only');
        }).slice(0, 12).map(el => ({ tag: el.tagName, id: el.id, class: el.getAttribute('class'), left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right }));
        return { width, documentWidth: document.documentElement.scrollWidth, bodyWidth: document.body.scrollWidth, outside };
      });
      result.layouts.push({ label, ...metrics });
      check(`${label}: no document horizontal overflow`, metrics.documentWidth <= metrics.width + 1);
      check(`${label}: no offscreen visible content`, metrics.outside, []);
    };
    const hit = async selector => {
      const locator = view.locator(selector);
      await locator.scrollIntoViewIfNeeded();
      check(`${selector}: center hit target is unobscured`, await locator.evaluate(el => {
        const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        const target = document.elementFromPoint(x, y);
        return !!target && (target === el || el.contains(target));
      }));
    };
    const screenshot = async filename => {
      await frame.evaluate(() => window.scrollTo(0, 0));
      const fullPath = path.join(evidenceDir, filename);
      await page.screenshot({ path: fullPath, fullPage: !embedded });
      report.screenshots.push(`evidence/ui-beta/${filename}`);
    };
    await layout('initial-list');
    await run({ page, view, frame, check, layout, hit, screenshot, result });
    result.runtimeMessages = await frame.evaluate(() => globalThis.__fixture.messages);
    check('No Chromium page errors', result.pageErrors, []);
    check('No unexpected intercepted requests', result.aborted, []);
    check('No real browser download invoked', await frame.evaluate(() => globalThis.__fixture.downloadCalls.length), 0);
    result.status = 'passed';
  } catch (error) {
    result.status = 'failed'; result.failure = error.stack || String(error); report.errors.push({ name, message: error.message });
  } finally { await context.close(); }
}
async function filters({ view, frame, check, layout }) {
  await view.locator('#pending-only').check();
  check('Pending-only filter shows only two pending tasks', await view.locator('.task-row').count(), 2);
  check('Statistics remain based on cache, not filter', await view.locator('#stat-total').textContent(), '6');
  await view.locator('#search').fill('无匹配的示例关键词');
  check('Unmatched search gives empty state', await view.locator('#list').innerText(), '没有符合筛选条件的作业。');
  await view.locator('#search').fill('');
  await view.locator('#sort-mode').selectOption('deadline');
  check('Deadline sorting puts overdue pending task first', await view.locator('.task-row').first().getAttribute('data-task'), '102');
  await layout('pending-filter-and-deadline-sort');
  await view.locator('#pending-only').uncheck();
  await view.locator('#sort-mode').selectOption('subject');
}
async function openTask({ view, frame, check, layout, hit }) {
  const row = view.locator('.task-row[data-task="101"]');
  await row.focus();
  await row.press('Enter');
  await view.locator('#draft:not([disabled])').waitFor();
  await view.locator('#prepare-submit:not([disabled])').waitFor();
  check('Keyboard Enter selects actual task', await view.locator('#detail-title').textContent(), fixtureTasks()[0].name);
  check('Task selection focuses detail heading', await frame.evaluate(() => document.activeElement.id), 'detail-title');
  check('Detail empty state disappears after selecting task', await view.locator('#detail-empty').isVisible(), false);
  await hit('#draft');
  await layout('selected-detail');
}
async function reviewTask(ctx, { save = false, upload = false } = {}) {
  const { view, frame, check, layout, hit, result } = ctx;
  await view.locator('#draft').fill('示例数据：这是隔离 fixture 的模拟答案。只验证本地流程，不会向学校发送。');
  await view.locator('#draft-status').filter({ hasText: '草稿已保存在此浏览器。' }).waitFor();
  if (upload) {
    await view.locator('#files').setInputFiles({ name: '示例数据-answer.txt', mimeType: 'text/plain', buffer: Buffer.from('synthetic fixture bytes only') });
    await view.locator('#queue-status').filter({ hasText: '已加入 1 个文件' }).waitFor();
    await view.locator('#prepare-submit:not([disabled])').waitFor();
    check('File selection stays local before prepare', result.mockUploads, 0);
  }
  await hit('#prepare-submit');
  await view.locator('#prepare-submit').click();
  await view.locator('#submit-review').waitFor();
  await view.locator('#submit-cancel:not([disabled])').waitFor();
  check('Prepare emits no fixture Save before consent', result.mockSaves.length, 0);
  check('Confirmation is disabled before consent', await view.locator('#submit-confirm').isDisabled());
  check('Preview shows exact visible answer', await view.locator('#submit-answer').textContent(), await view.locator('#draft').inputValue());
  check('Preview receives keyboard focus', await frame.evaluate(() => document.activeElement.id), 'review-title');
  if (upload) check('Prepare uploads fixture file once', result.mockUploads, 1);
  if (result.closed) check('Late submission warning remains visible', /首次提交已关闭.*学校可能拒绝/s.test(await view.locator('#submit-summary').textContent()));
  await layout('submission-review');
  await hit('#submit-consent');
  await view.locator('#submit-consent').focus();
  await view.locator('#submit-consent').press('Space');
  check('Keyboard Space consent enables confirmation', await view.locator('#submit-confirm').isEnabled());
  await hit('#submit-confirm');
  await hit('#submit-cancel');
  if (save) {
    await view.locator('#submit-confirm').click();
    await view.locator('#submit-status').filter({ hasText: '正式提交成功' }).waitFor();
    check('Explicit confirmation calls synthetic fixture Save once', result.mockSaves.length, 1);
    check('Verified synthetic Save updates pending count', await view.locator('#stat-pending').textContent(), '1');
    await view.locator('#verify-submit').click();
    await view.locator('#submit-status').filter({ hasText: '核验成功' }).waitFor();
    check('Read-only verification never replays Save', result.mockSaves.length, 1);
  } else {
    await view.locator('#submit-cancel').click();
    check('Return-to-edit hides review', await view.locator('#submit-review').isVisible(), false);
    check('Return-to-edit resets consent', await view.locator('#submit-consent').isChecked(), false);
    check('Return-to-edit focuses prepare button', await frame.evaluate(() => document.activeElement.id), 'prepare-submit');
    check('Return-to-edit emits no Save', result.mockSaves.length, 0);
  }
}
try {
  await scenario('desktop-1440-light', { width: 1440, height: 1000 }, 'light', async ctx => {
    await ctx.page.keyboard.press('Tab');
    ctx.check('First keyboard Tab exposes skip-to-list link', await ctx.frame.evaluate(() => document.activeElement.classList.contains('skip-link')));
    await ctx.page.keyboard.press('Enter');
    ctx.check('Skip link focuses list heading', await ctx.frame.evaluate(() => document.activeElement.id), 'list-title');
    await filters(ctx);
    await ctx.screenshot('desktop-1440-light-example-data.png');
    await openTask(ctx);
    await reviewTask(ctx, { save: true, upload: true });
    await ctx.layout('verified-fixture-save');
  });
  await scenario('shell-navigation-1440', { width: 1440, height: 1000 }, 'light', async ctx => {
    const { view, frame, check, layout, screenshot } = ctx;
    check('Shell nav renders enabled module tabs', await view.locator('#shell-nav .shell-tab').count(), 8);
    check('Assignments module is current by default', await view.locator('#shell-nav .shell-tab[data-module="assignments"]').getAttribute('aria-current'), 'page');
    await view.locator('#shell-nav .shell-tab[data-module="schedule"]').click();
    check('Pending module opens placeholder view', await view.locator('#shell-view-placeholder').isVisible());
    check('Placeholder shows module name', await view.locator('#placeholder-title').textContent(), '日程');
    await layout('shell-schedule-placeholder');
    await screenshot('shell-schedule-placeholder-example-data.png');
    await view.locator('#shell-settings').click();
    check('Settings view opens', await view.locator('#shell-view-settings').isVisible());
    check('Settings heading is present', await view.locator('#settings-title').textContent(), '设置');
    await layout('shell-settings');
    await screenshot('shell-settings-example-data.png');
    await view.locator('.skin-option[data-skin="midnight"]').click();
    check('Skin selection applies to body', await frame.evaluate(() => document.body.dataset.skin), 'midnight');
    await layout('shell-settings-midnight');
    await view.locator('.module-toggle[data-module="exam"]').click();
    check('Disabled module disappears from navigation', await view.locator('#shell-nav [data-module="exam"]').count(), 0);
    await view.locator('#shell-nav .shell-tab[data-module="assignments"]').click();
    check('Assignments view returns from settings', await view.locator('#shell-view-assignments').isVisible());
    await layout('shell-return-assignments');
  });
  await scenario('mobile-390-light-review', { width: 390, height: 844 }, 'light', async ctx => {
    await filters(ctx);
    await openTask(ctx);
    await reviewTask(ctx);
    await ctx.view.locator('#prepare-submit').click();
    await ctx.view.locator('#submit-review').waitFor();
    await ctx.screenshot('mobile-390-light-review-example-data.png');
    await ctx.view.locator('#submit-cancel').click();
    await ctx.view.locator('#back-list').click();
    ctx.check('Mobile back returns focus to originating task row', await ctx.frame.evaluate(() => document.activeElement.dataset.task), '101');
    await ctx.layout('mobile-return-list');
  });
  await scenario('mobile-320-light-late', { width: 320, height: 740 }, 'light', async ctx => {
    await filters(ctx); await openTask(ctx); await reviewTask(ctx);
    await ctx.view.locator('#back-list').click();
    ctx.check('320px back restores row focus', await ctx.frame.evaluate(() => document.activeElement.dataset.task), '101');
    await ctx.layout('320-return-list');
  }, { closed: true });
  await scenario('embedded-580-light', { width: 580, height: 900 }, 'light', async ctx => {
    ctx.check('Embedded body is enabled in actual iframe #panel route', await ctx.frame.evaluate(() => document.body.classList.contains('embedded')));
    ctx.check('Embedded URL includes requested query flag', new URL(ctx.frame.url()).searchParams.get('embedded'), '1');
    ctx.check('Embedded close control visible', await ctx.view.locator('#panel-close').isVisible());
    await filters(ctx);
    await ctx.screenshot('embedded-580-light-example-data.png');
    await openTask(ctx); await reviewTask(ctx);
    await ctx.view.locator('#back-list').click();
    ctx.check('Embedded back restores original row focus', await ctx.frame.evaluate(() => document.activeElement.dataset.task), '101');
    await ctx.frame.evaluate(() => { window.__received = []; window.parent.addEventListener('message', event => window.__received.push(event.data)); });
    await ctx.frame.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    // workspace uses the school origin as postMessage target. Our isolated host
    // intentionally has a different origin: no claim of school-side close handling.
    ctx.check('Embedded Escape handler executes without Save', ctx.result.mockSaves.length, 0);
  }, { embedded: true });
  await scenario('embedded-258-in-320-late', { width: 320, height: 740 }, 'light', async ctx => {
    ctx.check('Narrow iframe has actual 258px internal viewport', await ctx.frame.evaluate(() => document.documentElement.clientWidth), 258);
    ctx.check('Narrow iframe enters actual embedded mode', await ctx.frame.evaluate(() => document.body.classList.contains('embedded')));
    await filters(ctx); await openTask(ctx); await reviewTask(ctx);
    await ctx.view.locator('#back-list').click();
    ctx.check('258px back restores original task row focus', await ctx.frame.evaluate(() => document.activeElement.dataset.task), '101');
    await ctx.layout('258px-return-list');
  }, { embedded: true, closed: true, frameWidth: 258 });
  await scenario('desktop-1440-dark', { width: 1440, height: 1000 }, 'dark', async ctx => {
    ctx.check('Dark media query actually matches', await ctx.frame.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches));
    const lightBg = '#f4f6f5';
    ctx.check('Dark design token changes from light palette', await ctx.frame.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()) !== lightBg);
    await openTask(ctx);
    await ctx.screenshot('desktop-1440-dark-detail-example-data.png');
    await ctx.layout('dark-detail');
  });
} finally {
  await browser.close();
  report.summary = { passed: report.scenarios.filter(item => item.status === 'passed').length, failed: report.scenarios.filter(item => item.status !== 'passed').length, checks: report.scenarios.reduce((sum, item) => sum + item.checks.length, 0), interceptedRequests: report.scenarios.reduce((sum, item) => sum + item.requests.length, 0), mockSaves: report.scenarios.reduce((sum, item) => sum + item.mockSaves.length, 0), mockUploads: report.scenarios.reduce((sum, item) => sum + item.mockUploads, 0) };
  await writeFile(path.join(evidenceDir, 'browser-smoke-report.json'), JSON.stringify(report, null, 2) + '\n');
}
console.log(JSON.stringify({ ...report.summary, report: 'evidence/ui-beta/browser-smoke-report.json', errors: report.errors }, null, 2));
if (report.summary.failed) process.exitCode = 1;
