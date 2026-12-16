// Workspace shell: module navigation, placeholder views and local appearance
// settings. Preferences only affect presentation; no submission safety code
// depends on this module.
import {
  MODULES, SKINS, loadPrefs, savePrefs, defaultPrefs, orderedModules,
  visibleModules, viewableModules, toggleModule, moveModule
} from './features.mjs';

const $ = id => document.getElementById(id);
const BG_DB = 'assosar-appearance';
const BG_STORE = 'files';
const BG_KEY = 'background';
const MAX_BG_BYTES = 8 * 1024 * 1024;

let prefs = loadPrefs();
let activeView = 'assignments';
let previousView = 'assignments';
let backgroundUrl = '';

function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = options.text;
  if (options.title) node.title = options.title;
  if (options.type) node.type = options.type;
  if (options.id) node.id = options.id;
  if (options.attrs) for (const [key, value] of Object.entries(options.attrs)) node.setAttribute(key, String(value));
  if (options.dataset) for (const [key, value] of Object.entries(options.dataset)) node.dataset[key] = String(value);
  if (options.onClick) node.addEventListener('click', options.onClick);
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child !== null && child !== undefined) node.append(child);
  }
  return node;
}

function openAppearanceDb() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) return reject(new Error('IndexedDB unavailable'));
    const request = indexedDB.open(BG_DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(BG_STORE)) request.result.createObjectStore(BG_STORE);
    };
    request.onerror = () => reject(request.error || new Error('无法打开外观存储'));
    request.onsuccess = () => resolve(request.result);
  });
}

async function appearanceRequest(mode, action) {
  const db = await openAppearanceDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(BG_STORE, mode);
      let request;
      tx.oncomplete = () => resolve(request?.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
      request = action(tx.objectStore(BG_STORE));
    });
  } finally { db.close(); }
}

async function readBackgroundBlob() {
  return (await appearanceRequest('readonly', store => store.get(BG_KEY))) || null;
}
async function writeBackgroundBlob(blob) {
  await appearanceRequest('readwrite', store => store.put(blob, BG_KEY));
}
async function deleteBackgroundBlob() {
  await appearanceRequest('readwrite', store => store.delete(BG_KEY));
}

function hexToRgb(color) {
  const value = String(color || '').trim();
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (!match) return null;
  let hex = match[1];
  if (hex.length === 3) hex = hex.split('').map(part => part + part).join('');
  return [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16));
}

function applyScrim() {
  if (typeof getComputedStyle !== 'function' || !document.body?.style?.setProperty) return;
  const background = getComputedStyle(document.body).getPropertyValue('--bg').trim();
  const rgb = hexToRgb(background);
  const alpha = Math.max(0, Math.min(0.9, Number(prefs.background?.scrim) || 0));
  document.body.style.setProperty('--bg-scrim-color', rgb ? `rgba(${rgb.join(', ')}, ${alpha})` : `rgba(0, 0, 0, ${alpha})`);
}

function applySkin() {
  if (document.body?.dataset) {
    if (prefs.skin === 'system') delete document.body.dataset.skin;
    else document.body.dataset.skin = prefs.skin;
  }
  applyScrim();
}

function setBackgroundUrl(url) {
  if (backgroundUrl && backgroundUrl !== url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(backgroundUrl);
  backgroundUrl = url || '';
  const body = document.body;
  if (!body) return;
  if (backgroundUrl) {
    body.classList?.add('has-bg');
    body.style?.setProperty?.('--bg-image', `url("${backgroundUrl}")`);
  } else {
    body.classList?.remove('has-bg');
    body.style?.removeProperty?.('--bg-image');
  }
  applyScrim();
}

async function loadSavedBackground() {
  try {
    const blob = await readBackgroundBlob();
    setBackgroundUrl(blob ? URL.createObjectURL(blob) : '');
  } catch { setBackgroundUrl(''); }
}

function scrollToTop() {
  const scroller = document.scrollingElement || document.documentElement;
  if (scroller) scroller.scrollTop = 0;
}

function setView(view) {
  const assignments = $('shell-view-assignments');
  const placeholder = $('shell-view-placeholder');
  const settings = $('shell-view-settings');
  if (!assignments || !placeholder || !settings) return;
  assignments.hidden = view !== 'assignments';
  placeholder.hidden = view !== 'placeholder';
  settings.hidden = view !== 'settings';
  const settingsButton = $('shell-settings');
  if (settingsButton) settingsButton.setAttribute('aria-pressed', String(view === 'settings'));
  document.body.dataset.view = view;
}

function renderNav() {
  const nav = $('shell-nav');
  if (!nav) return;
  nav.replaceChildren();
  const order = orderedModules(prefs);
  const visible = visibleModules(prefs);
  for (const module of visible) {
    const index = String(order.indexOf(module) + 1).padStart(2, '0');
    const indexNode = el('span', { className: 'shell-tab-index', text: index, attrs: { 'aria-hidden': 'true' } });
    if (module.status === 'external') {
      const link = el('a', {
        className: 'shell-tab shell-tab-external',
        attrs: { href: module.externalUrl, target: '_blank', rel: 'noopener noreferrer' },
        dataset: { module: module.id },
        title: module.description
      }, [indexNode, el('span', { className: 'shell-tab-name', text: module.name }), el('span', { className: 'shell-tab-arrow', text: '↗', attrs: { 'aria-hidden': 'true' } })]);
      nav.append(link);
      continue;
    }
    const button = el('button', {
      className: 'shell-tab',
      type: 'button',
      dataset: { module: module.id },
      title: module.description,
      onClick: () => openModule(module.id)
    }, [indexNode, el('span', { className: 'shell-tab-name', text: module.name })]);
    if (activeView === module.id && activeView !== 'settings') button.setAttribute('aria-current', 'page');
    nav.append(button);
  }
}

function fillPlaceholder(module) {
  const order = orderedModules(prefs);
  const index = String(order.findIndex(item => item.id === module.id) + 1).padStart(2, '0');
  $('placeholder-index').textContent = index;
  $('placeholder-kicker').textContent = module.en;
  $('placeholder-title').textContent = module.name;
  $('placeholder-description').textContent = module.description;
  const link = $('placeholder-link');
  if (link) link.href = module.externalUrl;
}

function openModule(id) {
  const module = MODULES.find(item => item.id === id);
  if (!module || module.status === 'external') return;
  if (id === 'assignments') {
    activeView = 'assignments';
    previousView = 'assignments';
    setView('assignments');
  } else {
    activeView = id;
    previousView = id;
    fillPlaceholder(module);
    setView('placeholder');
  }
  renderNav();
  scrollToTop();
}

function ensureActiveView() {
  if (activeView === 'settings') return;
  const viewable = viewableModules(prefs);
  if (activeView === 'assignments' && prefs.enabled.assignments) return;
  if (activeView !== 'assignments' && viewable.some(module => module.id === activeView)) return;
  const next = viewable[0];
  if (next) { openModule(next.id); return; }
  // Defensive fallback: never leave the shell with no visible view.
  prefs = toggleModule(prefs, 'assignments', true);
  savePrefs(prefs);
  openModule('assignments');
}

function focusAfterRender(selector) {
  const target = selector ? document.querySelector(selector) : null;
  if (target && typeof target.focus === 'function') target.focus();
}

function renderSettings() {
  const mount = $('settings-mount');
  if (!mount) return;
  mount.replaceChildren();
  const feedback = el('p', { id: 'settings-feedback', className: 'settings-feedback muted', attrs: { role: 'status', 'aria-live': 'polite' } });
  const header = el('header', { className: 'settings-head' }, [
    el('p', { className: 'eyebrow', text: 'PREFERENCES · 0.7.1' }),
    el('h1', { id: 'settings-title', className: 'shell-display', text: '设置', attrs: { tabindex: '-1' } }),
    el('p', { className: 'shell-lead', text: '调整功能模块的顺序、开关与外观。这里只改变工作台外观，不影响提交安全逻辑。' })
  ]);

  // Modules
  const moduleSection = el('section', { className: 'settings-section', attrs: { 'aria-labelledby': 'settings-modules-title' } }, [
    el('div', { className: 'settings-section-head' }, [
      el('h2', { id: 'settings-modules-title', text: '功能模块' }),
      el('p', { className: 'muted', text: '上下移动调整导航顺序；关闭的模块不显示。至少保留一个可查看模块。' })
    ])
  ]);
  const list = el('ol', { className: 'settings-modules' });
  orderedModules(prefs).forEach((module, index) => {
    const enabled = prefs.enabled[module.id] !== false;
    const statusText = module.status === 'ready' ? '已接入' : module.status === 'external' ? '跳转校宝' : '壳体占位';
    const up = el('button', {
      className: 'module-move quiet', type: 'button', dataset: { module: module.id, dir: '-1' },
      attrs: { 'aria-label': `上移 ${module.name}${index === 0 ? '' : ''}` },
      onClick: () => {
        prefs = moveModule(prefs, module.id, -1);
        savePrefs(prefs); renderNav(); renderSettings();
        focusAfterRender(`.module-move[data-module="${module.id}"][data-dir="-1"]`);
      }
    }, '↑');
    up.disabled = index === 0;
    const down = el('button', {
      className: 'module-move quiet', type: 'button', dataset: { module: module.id, dir: '1' },
      attrs: { 'aria-label': `下移 ${module.name}` },
      onClick: () => {
        prefs = moveModule(prefs, module.id, 1);
        savePrefs(prefs); renderNav(); renderSettings();
        focusAfterRender(`.module-move[data-module="${module.id}"][data-dir="1"]`);
      }
    }, '↓');
    down.disabled = index === orderedModules(prefs).length - 1;
    const toggle = el('button', {
      className: 'module-toggle',
      type: 'button',
      dataset: { module: module.id },
      attrs: { role: 'switch', 'aria-checked': String(enabled), 'aria-label': `${enabled ? '关闭' : '开启'} ${module.name}` },
      onClick: () => {
        const next = toggleModule(prefs, module.id, !enabled);
        if (next === prefs || JSON.stringify(next) === JSON.stringify(prefs)) {
          feedback.textContent = '至少保留一个可查看模块。';
          return;
        }
        prefs = next; savePrefs(prefs); ensureActiveView(); renderNav(); renderSettings();
        focusAfterRender(`.module-toggle[data-module="${module.id}"]`);
      }
    }, enabled ? '开' : '关');
    const row = el('li', { className: 'settings-module-row', dataset: { module: module.id } }, [
      el('span', { className: 'settings-module-index', text: String(index + 1).padStart(2, '0'), attrs: { 'aria-hidden': 'true' } }),
      el('div', { className: 'settings-module-copy' }, [
        el('div', { className: 'settings-module-title-line' }, [
          el('span', { className: 'settings-module-name', text: module.name }),
          el('span', { className: 'settings-module-en', text: module.en }),
          el('span', { className: `settings-status settings-status-${module.status}`, text: statusText })
        ]),
        el('p', { className: 'settings-module-desc muted', text: module.description })
      ]),
      el('div', { className: 'settings-module-controls' }, [up, down, toggle])
    ]);
    list.append(row);
  });
  const resetButton = el('button', {
    className: 'quiet', type: 'button', id: 'settings-reset',
    onClick: () => {
      prefs = defaultPrefs();
      savePrefs(prefs);
      applySkin();
      setBackgroundUrl(backgroundUrl); // keep existing background preview; label cleared below
      ensureActiveView(); renderNav(); renderSettings();
      const nextFeedback = $('settings-feedback');
      if (nextFeedback) nextFeedback.textContent = '已恢复默认模块顺序与皮肤。背景请在下方单独移除。';
    }
  }, '恢复默认模块与皮肤');
  moduleSection.append(list, el('div', { className: 'settings-actions' }, [resetButton]));
  moduleSection.append(feedback);

  // Skins
  const skinSection = el('section', { className: 'settings-section', attrs: { 'aria-labelledby': 'settings-skin-title' } }, [
    el('div', { className: 'settings-section-head' }, [
      el('h2', { id: 'settings-skin-title', text: '空间皮肤' }),
      el('p', { className: 'muted', text: '颜色只是基底；排版与几何动效保持一致。' })
    ])
  ]);
  const skinGrid = el('div', { className: 'skin-grid' });
  for (const skin of SKINS) {
    const active = prefs.skin === skin.id;
    const button = el('button', {
      className: `skin-option${active ? ' is-active' : ''}`,
      type: 'button',
      dataset: { skin: skin.id },
      attrs: { 'aria-pressed': String(active) },
      onClick: () => {
        prefs.skin = skin.id; savePrefs(prefs); applySkin(); renderSettings();
        focusAfterRender(`.skin-option[data-skin="${skin.id}"]`);
      }
    }, [
      el('span', { className: 'skin-swatch', attrs: { 'aria-hidden': 'true' } }),
      el('span', { className: 'skin-copy' }, [
        el('span', { className: 'skin-name', text: skin.name }),
        el('span', { className: 'skin-note', text: skin.note })
      ])
    ]);
    skinGrid.append(button);
  }
  skinSection.append(skinGrid);

  // Background
  const backgroundSection = el('section', { className: 'settings-section', attrs: { 'aria-labelledby': 'settings-bg-title' } }, [
    el('div', { className: 'settings-section-head' }, [
      el('h2', { id: 'settings-bg-title', text: '背景图片' }),
      el('p', { className: 'muted', text: '仅保存在本机浏览器，不上传、不打包；可以随时移除。' })
    ])
  ]);
  const bgStatus = el('p', { id: 'bg-status', className: 'muted', text: prefs.background?.label ? `已设置：${prefs.background.label}` : (backgroundUrl ? '已设置本机背景' : '未设置背景') });
  const fileInput = el('input', { id: 'shell-bg-file', type: 'file', attrs: { accept: 'image/*', 'aria-label': '选择背景图片' } });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const note = $('settings-feedback');
    if (!file.type.startsWith('image/')) { if (note) note.textContent = '请选择图片文件。'; return; }
    if (file.size > MAX_BG_BYTES) { if (note) note.textContent = '图片过大，请选择 8 MiB 以内的图片。'; return; }
    try {
      await writeBackgroundBlob(file);
      await loadSavedBackground();
      prefs.background.label = file.name;
      savePrefs(prefs);
      bgStatus.textContent = `已设置：${file.name}`;
      if (note) note.textContent = '背景已保存在本机浏览器。';
    } catch {
      if (note) note.textContent = '无法保存背景，请稍后重试。';
    }
  });
  const removeButton = el('button', {
    className: 'quiet', type: 'button', id: 'shell-bg-remove',
    onClick: async () => {
      try { await deleteBackgroundBlob(); } catch { /* Removing the preview still helps. */ }
      setBackgroundUrl('');
      prefs.background.label = '';
      savePrefs(prefs);
      bgStatus.textContent = '未设置背景';
      const note = $('settings-feedback');
      if (note) note.textContent = '已移除本机背景。';
    }
  }, '移除背景');
  const scrimLabel = el('label', { className: 'settings-range-label', attrs: { for: 'shell-bg-scrim' } }, [
    el('span', { text: '文字底衬浓度' }),
    el('span', { className: 'settings-range-value', text: `${Math.round((prefs.background?.scrim ?? 0.55) * 100)}%` })
  ]);
  const scrimInput = el('input', {
    id: 'shell-bg-scrim', type: 'range', attrs: { min: '0', max: '0.9', step: '0.05', value: String(prefs.background?.scrim ?? 0.55) }
  });
  scrimInput.addEventListener('input', () => {
    prefs.background.scrim = Number(scrimInput.value);
    savePrefs(prefs);
    applyScrim();
    scrimLabel.lastElementChild.textContent = `${Math.round(prefs.background.scrim * 100)}%`;
  });
  backgroundSection.append(
    el('div', { className: 'settings-background-row' }, [fileInput, removeButton]),
    bgStatus,
    scrimLabel,
    scrimInput
  );

  const aboutSection = el('section', { className: 'settings-section settings-about', attrs: { 'aria-labelledby': 'settings-about-title' } }, [
    el('h2', { id: 'settings-about-title', text: '关于 0.7.1 壳子' }),
    el('p', { className: 'muted', text: '当前先把接管外壳、模块导航和外观系统搭好。日程、成绩、考勤、资料库等模块目前可打开校宝原页，数据接入会在后续版本完成。' })
  ]);

  mount.append(header, moduleSection, skinSection, backgroundSection, aboutSection);
}

function openSettings() {
  if (activeView !== 'settings') previousView = activeView;
  activeView = 'settings';
  renderSettings();
  setView('settings');
  renderNav();
  const title = $('settings-title');
  if (title) title.focus();
  scrollToTop();
}

function closeSettings() {
  const fallback = MODULES.find(module => module.id === previousView && prefs.enabled[module.id] && module.status !== 'external');
  openModule(fallback ? fallback.id : (viewableModules(prefs)[0]?.id || 'assignments'));
}

export function mountShell() {
  applySkin();
  renderNav();
  setView('assignments');
  void loadSavedBackground();
  const settingsButton = $('shell-settings');
  if (settingsButton) {
    settingsButton.addEventListener('click', () => {
      if (activeView === 'settings') closeSettings();
      else openSettings();
    });
  }
  // Keep the DOM safe if the guard element is absent in a future embed.
  return { openModule, openSettings, closeSettings };
}
