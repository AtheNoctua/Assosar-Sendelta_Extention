// ==UserScript==
// @name         Sendelta 助手 - 直达导航与作业排序（只读）
// @namespace    assosar.sendelta.helper
// @version      0.1.0
// @description  痛点1/2 改善：侧边直达导航（任务/日程/成绩）+ 作业总览按科目分组、未提交优先排序。仅 GET 读取，不修改任何数据，不影响原生提交流程。
// @author       RaincatSky / Assosar
// @license      CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/legalcode)
// @match        https://sendeltastudent.schoolis.cn/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  /* ==================== 配置 ==================== */
  const CFG = {
    groupStripSuffix: true,   // 分组键去掉科目名尾部的 (xxxxxx) 班级码，如同名科目合并
    doneSort: 'desc',         // 已完成组内排序：'desc'=最近截止在前 / 'asc'=最早在前
    cacheTTL: 60 * 1000,      // 列表缓存毫秒（面板内“刷新”可强制更新）
    fallbackSemester: { id: 34527, begin: '2026-08-01', end: '2027-01-31', name: '2026-2027学年 第1学期(回退)' }
  };

  const STATE = {
    1: { label: '未发布', color: '#8a8a8a' },
    2: { label: '未提交', color: '#d93025' },
    3: { label: '已提交', color: '#1a73e8' },
    4: { label: '已批改', color: '#188038' },
    5: { label: '批改中', color: '#e39b00' }
  };

  const NAV = [
    { label: '任务', hash: '#!/task/list' },
    { label: '日程', hash: '#!/schedule' },
    { label: '成绩', hash: '#!/realtime/list' }
  ];

  /* ==================== 数据层（全部 GET） ==================== */
  const jget = (u) => fetch(u, { credentials: 'include' }).then((r) => r.json());

  async function detectSemester() {
    try {
      const r = await jget('/api/School/GetSchoolSemesters');
      const arr = Array.isArray(r.data) ? r.data : [];
      const now = new Date();
      const pick = arr.find((s) => s.isNow) ||
        arr.find((s) => new Date(s.startDate) <= now && now <= new Date(s.endDate));
      if (pick) {
        return { id: pick.id, begin: pick.startDate.slice(0, 10), end: pick.endDate.slice(0, 10), name: pick.name };
      }
    } catch (e) { console.warn('[assosar] 学期探测失败，使用回退值', e); }
    return { ...CFG.fallbackSemester };
  }

  async function fetchAll(sem) {
    const all = [];
    let total = Infinity;
    for (let page = 1; page <= 50 && all.length < total; page++) {
      const u = `/api/LearningTask/GetList?semesterId=${sem.id}&subjectId=null&typeId=null&key=` +
        `&beginTime=${sem.begin}&endTime=${sem.end}&mode=null&pageIndex=${page}&pageSize=500`;
      const r = await jget(u);
      if (!r || !r.data || !Array.isArray(r.data.list)) {
        throw new Error('接口返回异常 state=' + (r && r.state));
      }
      total = r.data.totalCount || 0;
      if (!r.data.list.length) break;
      all.push(...r.data.list);
      if (r.data.list.length < 500) break;
    }
    return all.slice(0, total || all.length);
  }

  /* ==================== 排序：科目分组 + 未提交优先 ==================== */
  function groupKeyOf(item) {
    let n = item.subjectName || '';
    if (CFG.groupStripSuffix) n = n.replace(/\([^()]*\)\s*$/, '');
    return n || '未分科';
  }

  function buildGroups(items) {
    const map = new Map();
    for (const it of items) {
      const g = groupKeyOf(it);
      if (!map.has(g)) map.set(g, []);
      map.get(g).push(it);
    }
    const out = [];
    for (const name of [...map.keys()].sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'))) {
      const arr = map.get(name).sort((a, b) => {
        const ua = a.learningTaskState === 2 ? 0 : 1;
        const ub = b.learningTaskState === 2 ? 0 : 1;
        if (ua !== ub) return ua - ub;
        const da = +new Date(a.endTime), db = +new Date(b.endTime);
        if (ua === 0) return da - db;                                   // 未提交：最早截止在前（逾期自然置顶）
        return CFG.doneSort === 'desc' ? db - da : da - db;             // 已完成：默认最近截止在前
      });
      out.push({ name, items: arr, unsubmitted: arr.filter((x) => x.learningTaskState === 2).length });
    }
    return out;
  }
  /* ==================== UI（Shadow DOM 隔离，纯增量，关闭即回原生） ==================== */
  const host = document.createElement('div');
  host.id = 'assosar-hub';
  const root = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = `
    :host { all: initial; }
    .strip { position: fixed; right: 0; top: 24%; z-index: 2147483646; display: flex;
             flex-direction: column; gap: 4px; font-family: system-ui, "Microsoft YaHei", sans-serif; }
    .strip button { width: 42px; min-height: 40px; padding: 6px 2px; font-size: 13px; line-height: 1.2;
             border: 1px solid #d0d0d5; border-right: none; border-radius: 6px 0 0 6px; background: #fff;
             color: #333; cursor: pointer; box-shadow: -1px 1px 4px rgba(0,0,0,.10); }
    .strip button:hover { background: #f0f6ff; color: #1a73e8; }
    .strip button[hidden] { display: none; }
    .panel { position: fixed; right: 48px; top: 24%; z-index: 2147483645; width: min(560px, calc(100vw - 70px));
             max-height: 74vh; background: #fff; border: 1px solid #d8d8dd; border-radius: 10px;
             box-shadow: 0 6px 28px rgba(0,0,0,.20); display: flex; flex-direction: column;
             font-family: system-ui, "Microsoft YaHei", sans-serif; font-size: 13px; color: #222; }
    .panel[hidden] { display: none; }
    .hd { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-bottom: 1px solid #ececf0;
          background: #fafbfc; border-radius: 10px 10px 0 0; }
    .hd b { font-size: 14px; }
    .hd .meta { flex: 1; color: #888; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .hd button { border: 1px solid #d0d0d5; background: #fff; border-radius: 5px; padding: 3px 10px;
                 font-size: 12px; cursor: pointer; color: #444; }
    .hd button:hover { background: #f0f6ff; }
    .bd { overflow: auto; padding: 6px 0 10px; }
    .grp { position: sticky; top: 0; z-index: 1; padding: 7px 12px; background: #f4f6f9;
           border-top: 1px solid #e6e8ee; border-bottom: 1px solid #e6e8ee;
           font-weight: 600; display: flex; justify-content: space-between; }
    .grp .cnt { font-weight: 400; font-size: 12px; color: #888; }
    .grp .cnt .hot { color: #d93025; font-weight: 600; }
    .row { display: grid; grid-template-columns: 60px 116px 1fr auto; gap: 8px; align-items: center;
           padding: 6px 12px; border-bottom: 1px solid #f2f2f5; }
    .row:hover { background: #fafcff; }
    .badge { color: #fff; font-size: 11px; text-align: center; border-radius: 3px; padding: 2px 0; }
    .tm { color: #666; font-variant-numeric: tabular-nums; font-size: 12px; }
    .nm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .od { color: #d93025; font-size: 11px; border: 1px solid #f3c0bd; border-radius: 3px; padding: 0 4px; }
    .msg { padding: 26px 16px; text-align: center; color: #888; line-height: 1.8; }
    .msg button { display: inline-block; margin-top: 6px; padding: 4px 14px; border: 1px solid #d0d0d5;
                  background: #fff; border-radius: 5px; cursor: pointer; font-size: 13px; }
    .msg button:hover { background: #f0f6ff; }
  `;

  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div class="strip">
      ${NAV.map((n) => `<button data-hash="${n.hash}" title="直达${n.label}">${n.label}</button>`).join('')}
      <button id="sortBtn" title="作业按科目分组、未提交优先" hidden>排序</button>
    </div>
    <div class="panel" hidden>
      <div class="hd">
        <b>作业排序</b><span class="meta" id="meta"></span>
        <button id="refreshBtn">刷新</button><button id="closeBtn">✕</button>
      </div>
      <div class="bd" id="body"><div class="msg">加载中…</div></div>
    </div>`;

  root.append(style, wrap);
  document.documentElement.appendChild(host);
  const $ = (sel) => root.querySelector(sel);
  const panel = $('.panel'), body = $('#body'), meta = $('#meta'), sortBtn = $('#sortBtn');

  /* ---- 路由感知：仅作业列表页显示“排序”按钮，进入详情/其他页自动收起 ---- */
  const onTaskList = () => {
    const h = location.hash || '';
    return h.startsWith('#!/task/list') && !h.includes('/detail');
  };
  function syncRoute() { sortBtn.hidden = !onTaskList(); if (!onTaskList()) closePanel(); }
  addEventListener('hashchange', syncRoute);

  /* ---- 导航按钮：页面内换 hash；不在 /Home 时整页跳转（由路由器接管） ---- */
  root.querySelectorAll('.strip button[data-hash]').forEach((b) => {
    b.addEventListener('click', () => {
      const h = b.dataset.hash;
      if (location.pathname === '/Home') location.hash = h;
      else location.href = location.origin + '/Home' + h;
    });
  });

  /* ---- 排序面板 ---- */
  let cache = { ts: 0, sem: null, items: [] };
  let opened = false;

  function openPanel() { opened = true; panel.hidden = false; refresh(false); }
  function closePanel() { opened = false; panel.hidden = true; }
  sortBtn.addEventListener('click', () => (opened ? closePanel() : openPanel()));
  $('#closeBtn').addEventListener('click', closePanel);
  $('#refreshBtn').addEventListener('click', () => refresh(true));
  syncRoute();

  async function refresh(force) {
    if (!force && Date.now() - cache.ts < CFG.cacheTTL && cache.items.length) { render(); return; }
    body.textContent = '';
    const loading = document.createElement('div');
    loading.className = 'msg';
    loading.textContent = '加载中…';
    body.appendChild(loading);
    meta.textContent = '';
    try {
      const sem = await detectSemester();
      const items = await fetchAll(sem);
      cache = { ts: Date.now(), sem, items };
      render();
    } catch (e) {
      console.error('[assosar] 列表加载失败', e);
      body.textContent = '';
      const msg = document.createElement('div');
      msg.className = 'msg';
      msg.textContent = '加载失败：' + (e && e.message ? e.message : e) + '（原生列表未受影响）';
      const br = document.createElement('br');
      const btn = document.createElement('button');
      btn.textContent = '重试';
      btn.addEventListener('click', () => refresh(true));
      msg.append(br, btn);
      body.appendChild(msg);
    }
  }

  function render() {
    const { sem, items } = cache;
    const groups = buildGroups(items);
    const un = items.filter((i) => i.learningTaskState === 2).length;
    meta.textContent = `共 ${items.length} 条 · 未提交 ${un} · ${sem.name || ''} · ${new Date().toLocaleTimeString()}`;
    body.textContent = '';

    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'msg';
      empty.textContent = '本学期暂无作业';
      body.appendChild(empty);
      return;
    }

    const now = Date.now();
    for (const g of groups) {
      const gh = document.createElement('div');
      gh.className = 'grp';
      const gname = document.createElement('span');
      gname.textContent = g.name;
      const gcnt = document.createElement('span');
      gcnt.className = 'cnt';
      gcnt.append('共 ' + g.items.length + ' · ');
      const hot = document.createElement('span');
      hot.className = 'hot';
      hot.textContent = g.unsubmitted ? '未提交 ' + g.unsubmitted : '已全部处理';
      gcnt.appendChild(hot);
      gh.append(gname, gcnt);
      body.appendChild(gh);

      for (const it of g.items) {
        const st = STATE[it.learningTaskState] || { label: '状态' + it.learningTaskState, color: '#999999' };
        const row = document.createElement('div');
        row.className = 'row';

        const bd = document.createElement('span');
        bd.className = 'badge';
        bd.style.background = st.color;
        bd.textContent = st.label;

        const tm = document.createElement('span');
        tm.className = 'tm';
        tm.textContent = String(it.endTime || '').replace('T', ' ').slice(0, 16);

        const nm = document.createElement('span');
        nm.className = 'nm';
        nm.textContent = it.name || '';
        nm.title = (it.name || '') + '（' + (it.subjectName || '') + '）';

        row.append(bd, tm, nm);

        if (it.learningTaskState === 2 && it.endTime && +new Date(it.endTime) < now) {
          const od = document.createElement('span');
          od.className = 'od';
          od.textContent = '逾期';
          row.appendChild(od);
        }
        body.appendChild(row);
      }
    }
    meta.title = `学期 ${sem.id} · ${sem.begin} ~ ${sem.end}`;
    console.log(`[assosar] 排序视图渲染完成：${items.length} 条 / ${groups.length} 科目`);
  }

  console.log('[assosar] v0.1.0 已加载（只读：导航直达 + 作业排序）');

})();
