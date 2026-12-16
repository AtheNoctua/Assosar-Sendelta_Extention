#!/usr/bin/env node
// Build a redacted map of school API endpoints from HAR captures.
//
// SAFETY: This script never prints or writes cookies, authorization headers,
// query values, response values, student data, answers, scores or attachment
// URLs. It records only structure: method, path, parameter names, JSON field
// names and types. A canary check refuses to emit output if collected secret
// header values appear in the result.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const isSchoolHost = hostname => hostname === 'sendeltastudent.schoolis.cn' || hostname.endsWith('.schoolis.cn');
const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]{0,63}$/;
const SENSITIVE_KEY = /(?:token|cookie|authorization|password|passwd|secret|session|credential|signature|sign)/i;
const WRITE_WORDS = new Set(['save', 'update', 'delete', 'create', 'add', 'edit', 'set', 'submit', 'remove', 'insert', 'import', 'upload', 'change', 'modify', 'reset', 'publish', 'cancel', 'apply', 'bind', 'unbind', 'login', 'logout', 'continue', 'sync', 'finish', 'confirm']);
const READ_WORDS = new Set(['get', 'list', 'query', 'search', 'detail', 'info', 'is', 'has', 'select', 'find', 'load', 'fetch', 'view', 'check', 'exists', 'options', 'config', 'count']);
const MAX_KEYS = 60;
const MAX_DISCOVERED = 1000;

const isPlainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isSafeKey = key => typeof key === 'string' && IDENT.test(key) && !SENSITIVE_KEY.test(key);

function safeKeys(value) {
  if (!isPlainObject(value)) return [];
  return Object.keys(value).filter(isSafeKey).slice(0, MAX_KEYS);
}

function outline(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) {
    const first = value[0];
    if (isPlainObject(first)) return { type: 'array', itemKeys: safeKeys(first) };
    return { type: 'array', item: first === undefined ? 'empty' : typeof first };
  }
  if (isPlainObject(value)) {
    const result = { type: 'object', keys: safeKeys(value) };
    const fields = {};
    for (const key of safeKeys(value).slice(0, 40)) {
      const item = value[key];
      if (Array.isArray(item)) {
        if (isPlainObject(item[0])) fields[key] = { type: 'array', itemKeys: safeKeys(item[0]) };
        else fields[key] = { type: 'array', item: item.length ? typeof item[0] : 'empty' };
      } else if (isPlainObject(item)) {
        fields[key] = { type: 'object', keys: safeKeys(item) };
      } else {
        fields[key] = item === null ? 'null' : typeof item;
      }
    }
    if (Object.keys(fields).length) result.fields = fields;
    return result;
  }
  return typeof value;
}

function actionWords(apiPath) {
  const action = apiPath.split('/').filter(Boolean).pop() || '';
  return action
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[^A-Za-z]+/)
    .filter(Boolean)
    .map(word => word.toLowerCase());
}

export function classifyEndpoint(method, apiPath) {
  const verb = String(method || '').toUpperCase();
  const words = actionWords(apiPath);
  const first = words[0] || '';
  // The leading verb decides: a write verb wins even for GET, e.g.
  // ContinueAnswerForLearningtask is GET in the capture but has an unconfirmed
  // server-side effect. Nouns later in the name (LoginName) must not trigger it.
  if (WRITE_WORDS.has(first)) return 'write';
  if (verb === 'GET' || verb === 'HEAD') return 'read';
  if (READ_WORDS.has(first) || words.some(word => READ_WORDS.has(word))) return 'read';
  return 'unknown';
}

function normalizeMethod(method) {
  return String(method || 'GET').toUpperCase();
}

function decodeContent(content) {
  if (!content || typeof content.text !== 'string') return null;
  if (content.encoding === 'base64') {
    try { return Buffer.from(content.text, 'base64').toString('utf8'); } catch { return null; }
  }
  return content.text;
}

function headerValue(headers, name) {
  if (!Array.isArray(headers)) return '';
  const found = headers.find(header => String(header?.name || '').toLowerCase() === name.toLowerCase());
  return typeof found?.value === 'string' ? found.value : '';
}

const isApiPath = pathname => pathname.startsWith('/api/') || pathname.startsWith('/v2/');
const routePath = pathname => /^\/(?:newstu|Questionnaire)\/[A-Za-z0-9_\/-]+/.test(pathname) ? pathname.replace(/\/+$/, '') : null;

function routeFromUrl(raw) {
  if (typeof raw !== 'string') return null;
  try {
    const url = new URL(raw);
    const hashMatch = /#!\/[A-Za-z0-9_\/-]+/.exec(url.hash || '');
    if (hashMatch) return hashMatch[0];
    const path = routePath(url.pathname);
    if (path) return path;
    if (url.pathname === '/Home' || url.pathname === '/home') return '/Home';
  } catch { /* ignore malformed URLs */ }
  return null;
}

function routeFromReferer(value) {
  if (typeof value !== 'string' || !value) return null;
  const hashMatch = /#!\/[A-Za-z0-9_\/-]+/.exec(value);
  if (hashMatch) return hashMatch[0];
  try {
    const path = routePath(new URL(value).pathname);
    if (path) return path;
  } catch { /* ignore malformed URLs */ }
  return null;
}

function queryNames(url, queryString) {
  const names = new Set();
  try {
    for (const key of new URL(url).searchParams.keys()) names.add(key);
  } catch { /* ignore */ }
  if (Array.isArray(queryString)) {
    for (const item of queryString) if (typeof item?.name === 'string' && item.name) names.add(item.name);
  }
  return names;
}

function bodyFields(postData) {
  const names = new Set();
  if (!postData) return names;
  if (Array.isArray(postData.params)) {
    for (const item of postData.params) if (typeof item?.name === 'string' && isSafeKey(item.name)) names.add(item.name);
  }
  const mime = String(postData.mimeType || '').toLowerCase();
  const text = typeof postData.text === 'string' ? postData.text : '';
  if (!text) return names;
  if (mime.includes('json')) {
    try {
      const parsed = JSON.parse(text);
      const addKeys = value => {
        if (isPlainObject(value)) for (const key of safeKeys(value)) names.add(key);
        else if (Array.isArray(value) && isPlainObject(value[0])) for (const key of safeKeys(value[0])) names.add(key);
      };
      addKeys(parsed);
    } catch { /* not valid JSON, do not copy raw text */ }
  } else if (mime.includes('x-www-form-urlencoded')) {
    for (const key of new URLSearchParams(text).keys()) if (isSafeKey(key)) names.add(key);
  } else if (mime.includes('multipart/form-data')) {
    for (const match of text.matchAll(/name="([A-Za-z_][A-Za-z0-9_]*)"?/g)) if (isSafeKey(match[1])) names.add(match[1]);
  }
  return names;
}

function parseResponse(content) {
  const text = decodeContent(content);
  if (!text) return null;
  try {
    const parsed = JSON.parse(text);
    if (isPlainObject(parsed)) {
      return {
        responseKeys: safeKeys(parsed),
        dataOutline: Object.hasOwn(parsed, 'data') ? outline(parsed.data) : null
      };
    }
    return { responseKeys: [], dataOutline: outline(parsed) };
  } catch {
    return null;
  }
}

function collectSecrets(har) {
  const secrets = new Set();
  const add = value => { if (typeof value === 'string' && value.trim().length >= 8) secrets.add(value.trim()); };
  const sensitiveHeader = /^(?:cookie|authorization|set-cookie|x-.*token.*|.*token.*)$/i;
  for (const entry of har?.log?.entries || []) {
    for (const headers of [entry?.request?.headers, entry?.response?.headers]) {
      if (!Array.isArray(headers)) continue;
      for (const header of headers) {
        if (sensitiveHeader.test(String(header?.name || ''))) add(header?.value);
      }
    }
    for (const cookie of [...(entry?.request?.cookies || []), ...(entry?.response?.cookies || [])]) add(cookie?.value);
    try {
      const url = new URL(entry?.request?.url || '');
      for (const [key, value] of url.searchParams) {
        if (/(?:token|cookie|auth|session|sign|secret|key)/i.test(key)) add(value);
      }
    } catch { /* ignore */ }
  }
  return [...secrets];
}

export function buildApiMap(hars, sources = [], extraRoutes = []) {
  const endpoints = new Map();
  const routes = new Map();
  const discoveredApis = new Map();
  const discoveredRoutes = new Set();
  const secrets = new Set();
  const addSecret = value => { if (typeof value === 'string' && value.trim().length >= 8) secrets.add(value.trim()); };

  for (let index = 0; index < hars.length; index++) {
    const har = hars[index];
    const source = sources[index] || `har-${index + 1}`;
    for (const secret of collectSecrets(har)) addSecret(secret);
    const entries = har?.log?.entries || [];

    for (const entry of entries) {
      const method = normalizeMethod(entry?.request?.method);
      let url;
      try { url = new URL(entry?.request?.url || ''); } catch { continue; }
      if (!isSchoolHost(url.hostname)) continue;
      if (isApiPath(url.pathname)) {
        const apiPath = url.pathname;
        const entryRoutes = new Set();
        for (const raw of [entry?.request?.url, headerValue(entry?.request?.headers, 'referer')]) {
          const route = raw === entry?.request?.url ? routeFromUrl(raw) : routeFromReferer(raw);
          if (route) entryRoutes.add(route);
        }
        const methodInfo = {
          classification: classifyEndpoint(method, apiPath),
          queryParams: queryNames(entry.request.url, entry.request.queryString),
          bodyFields: bodyFields(entry.request.postData),
          responseKeys: [],
          dataOutlines: []
        };
        const parsed = parseResponse(entry?.response?.content);
        if (parsed) {
          methodInfo.responseKeys = parsed.responseKeys;
          if (parsed.dataOutline) methodInfo.dataOutlines = [parsed.dataOutline];
        }
        if (!endpoints.has(apiPath)) endpoints.set(apiPath, new Map());
        const byMethod = endpoints.get(apiPath);
        if (!byMethod.has(method)) {
          byMethod.set(method, {
            classification: methodInfo.classification,
            count: 0,
            hosts: new Set(),
            queryParams: new Set(),
            bodyFields: new Set(),
            responseKeys: new Set(),
            dataOutlines: new Map()
          });
        }
        const target = byMethod.get(method);
        target.count++;
        target.hosts.add(url.hostname);
        for (const name of methodInfo.queryParams) target.queryParams.add(name);
        for (const name of methodInfo.bodyFields) target.bodyFields.add(name);
        for (const name of methodInfo.responseKeys) target.responseKeys.add(name);
        for (const shape of methodInfo.dataOutlines) {
          const key = JSON.stringify(shape);
          if (!target.dataOutlines.has(key) && target.dataOutlines.size < 3) target.dataOutlines.set(key, shape);
        }
        for (const route of entryRoutes) {
          if (!routes.has(route)) routes.set(route, new Set());
          routes.get(route).add(`${method} ${apiPath}`);
        }
      } else if (!isApiPath(url.pathname)) {
        const route = routeFromUrl(entry.request.url);
        if (route) {
          if (!routes.has(route)) routes.set(route, new Set());
        }
      }

      const mime = String(entry?.response?.content?.mimeType || '').toLowerCase();
      const isScript = mime.includes('javascript') || /\.js(?:$|\?)/i.test(url.pathname);
      const isDocument = mime.includes('text/html') || url.pathname === '/Home';
      if (!isScript && !isDocument) continue;
      const text = decodeContent(entry?.response?.content);
      if (!text) continue;
      const scanLimit = isScript ? 3_000_000 : 1_000_000;
      const scoped = text.slice(0, scanLimit);
      for (const match of scoped.matchAll(/\/(?:api|v2)\/[A-Za-z0-9_\/-]+/g)) {
        const apiPath = match[0].replace(/\/+$/, '');
        if (!isApiPath(apiPath) || apiPath.length > 200) continue;
        if (!discoveredApis.has(apiPath)) discoveredApis.set(apiPath, { classification: classifyEndpoint('POST', apiPath), sources: new Set() });
        if (discoveredApis.size <= MAX_DISCOVERED) discoveredApis.get(apiPath).sources.add(source);
      }
      for (const match of scoped.matchAll(/#!\/[A-Za-z0-9_\/-]+/g)) {
        if (match[0].length <= 120) discoveredRoutes.add(match[0]);
      }
      for (const match of scoped.matchAll(/(?<![A-Za-z0-9_\/-])\/newstu\/[A-Za-z0-9_\/-]+/g)) {
        if (match[0].length <= 120) discoveredRoutes.add(match[0].replace(/\/+$/, ''));
      }
    }
  }

  for (const route of extraRoutes) {
    if (typeof route === 'string' && route.startsWith('#!/') && route.length <= 120) {
      if (!routes.has(route)) routes.set(route, new Set());
    }
  }

  const allSecrets = [...new Set([...secrets, ...hars.flatMap(collectSecrets)])];
  const endpointList = [...endpoints.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([apiPath, byMethod]) => {
    const methods = [...byMethod.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([method, info]) => ({
      method,
      classification: info.classification,
      count: info.count,
      hosts: [...info.hosts].sort(),
      queryParams: [...info.queryParams].sort(),
      bodyFields: [...info.bodyFields].sort(),
      responseKeys: [...info.responseKeys].sort(),
      dataOutlines: [...info.dataOutlines.values()]
    }));
    const classifications = new Set(methods.map(item => item.classification));
    const classification = classifications.has('write') ? 'write' : classifications.has('unknown') ? 'unknown' : 'read';
    return { path: apiPath, classification, methods };
  });

  const routeList = [...routes.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([route, set]) => ({
    route,
    endpoints: [...set].sort()
  }));

  const discoveredList = [...discoveredApis.entries()]
    .filter(([apiPath]) => !endpoints.has(apiPath))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([apiPath, info]) => ({
      path: apiPath,
      classificationHint: info.classification,
      observed: false,
      sources: [...info.sources].sort()
    }));

  const staticRoutes = [...discoveredRoutes]
    .filter(route => !routes.has(route))
    .sort()
    .map(route => ({ route, observed: false }));

  const map = {
    generatedAt: new Date().toISOString(),
    policy: 'Structure-only map. No cookies, authorization headers, query values, response values, student data, answers, scores or attachment URLs are stored.',
    sources: sources.length ? sources : hars.map((_, index) => `har-${index + 1}`),
    summary: {
      apiEndpoints: endpointList.length,
      writeEndpoints: endpointList.filter(item => item.classification === 'write').map(item => item.path),
      unknownEndpoints: endpointList.filter(item => item.classification === 'unknown').map(item => item.path),
      routes: routeList.length,
      discoveredApis: discoveredList.length,
      discoveredRoutes: staticRoutes.length
    },
    routes: routeList,
    endpoints: endpointList,
    discovered: { apis: discoveredList, routes: staticRoutes },
    limitations: [
      '已观察接口只代表本次捕获会话访问过的页面；未访问的模块不会出现。',
      '静态发现是前端文本扫描，可能有误报或漏掉动态拼接的路径，需以实际请求为准。',
      '读写分类是启发式；任何写入接口在使用前都要逐个人工确认。',
      '本工具不记录任何值，字段含义与请求语义仍需针对性核查。'
    ]
  };

  assertNoSecrets(map, allSecrets);
  return map;
}

export function assertNoSecrets(map, secrets) {
  const text = JSON.stringify(map);
  if (/https?:\/\//i.test(text)) throw new Error('Canary failed: output contains a URL.');
  for (const secret of secrets) {
    if (typeof secret === 'string' && secret.length >= 8 && text.includes(secret)) {
      throw new Error('Canary failed: a collected secret value would appear in output.');
    }
  }
}

function outlineText(value) {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return `[${value.map(outlineText).join(', ')}]`;
  if (isPlainObject(value)) {
    if (value.type === 'object') {
      const keys = value.keys?.length ? `{${value.keys.join(', ')}}` : '{}';
      const fields = value.fields ? ` fields: ${Object.entries(value.fields).map(([key, item]) => `${key}: ${outlineText(item)}`).join('; ')}` : '';
      return `object${keys}${fields}`;
    }
    if (value.type === 'array') {
      if (value.itemKeys) return `array<object{${value.itemKeys.join(', ')}}>`;
      if (value.item) return `array<${value.item}>`;
      return 'array';
    }
    return String(value.type || value);
  }
  return String(value);
}



export function renderMarkdown(map) {
  const lines = [];
  lines.push('# 校宝接口地图（脱敏）', '');
  lines.push(`> 生成时间：${map.generatedAt}`, '');
  lines.push('> 本文件只记录结构信息：接口路径、方法、参数名、字段名与类型。**不包含** Cookie、Authorization、令牌、查询值、响应值、学生信息、答案、成绩或附件地址。', '');
  lines.push('## 概览', '');
  lines.push(`- 输入 HAR：${map.sources.join('、') || '—'}`);
  lines.push(`- 已观察接口：${map.summary.apiEndpoints}（其中写入 ${map.summary.writeEndpoints.length}，未知 ${map.summary.unknownEndpoints.length}）`);
  lines.push(`- 有请求记录的路由：${map.summary.routes}`);
  lines.push(`- 静态发现但未观察到的接口：${map.summary.discoveredApis}`);
  lines.push(`- 静态发现但未观察到的路由：${map.summary.discoveredRoutes}`);
  lines.push('');
  lines.push('## 路由与接口', '');
  if (!map.routes.length) lines.push('（未从 Referer 或页面请求中提取到 `#!/` 路由）', '');
  else {
    lines.push('| 路由 | 接口（方法） |', '|---|---|');
    for (const item of map.routes) {
      lines.push(`| \`${item.route}\` | ${item.endpoints.length ? item.endpoints.map(value => `\`${value}\``).join('<br>') : '—'} |`);
    }
    lines.push('');
  }
  lines.push('## 接口清单', '');
  for (const endpoint of map.endpoints) {
    lines.push(`### \`${endpoint.path}\``, '');
    lines.push(`- 总分类：**${endpoint.classification}**`);
    for (const method of endpoint.methods) {
      lines.push(`- ${method.method}（${method.classification}，观察 ${method.count} 次）`);
      lines.push(`  - 主机：${method.hosts.length ? method.hosts.map(value => `\`${value}\``).join('、') : '—'}`);
      lines.push(`  - 查询参数名：${method.queryParams.length ? method.queryParams.map(value => `\`${value}\``).join('、') : '—'}`);
      lines.push(`  - 请求体字段名：${method.bodyFields.length ? method.bodyFields.map(value => `\`${value}\``).join('、') : '—'}`);
      lines.push(`  - 响应顶层字段：${method.responseKeys.length ? method.responseKeys.map(value => `\`${value}\``).join('、') : '—'}`);
      if (method.dataOutlines.length) lines.push(`  - data 结构：${method.dataOutlines.map(outlineText).join('；')}`);
    }
    lines.push('');
  }
  lines.push('## 静态发现但未观察到请求的接口', '');
  if (!map.discovered.apis.length) lines.push('（无）', '');
  else {
    lines.push('| 接口 | 推测分类 | 说明 |', '|---|---|---|');
    for (const item of map.discovered.apis) {
      lines.push(`| \`${item.path}\` | ${item.classificationHint} | 来自静态文本扫描，仅路径，结构未知 |`);
    }
    lines.push('');
  }
  lines.push('## 静态发现但未观察到请求的路由', '');
  if (!map.discovered.routes.length) lines.push('（无）', '');
  else lines.push(map.discovered.routes.map(item => `- \`${item.route}\``).join('\n'), '');
  lines.push('## 说明与限制', '');
  for (const item of map.limitations) lines.push(`- ${item}`);
  lines.push('');
  return lines.join('\n');
}

function parseArgs(argv) {
  const files = [];
  const routes = [];
  let md = 'docs/api-map.md';
  let json = 'evidence/2.0/api-map.json';
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    if (arg === '--md') { md = argv[++index]; continue; }
    if (arg === '--json') { json = argv[++index]; continue; }
    if (arg === '--route') { routes.push(argv[++index]); continue; }
    if (arg === '--help' || arg === '-h') { files.push('--help'); continue; }
    if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    files.push(arg);
  }
  return { files, md, json, routes };
}

async function main() {
  const { files, md, json, routes } = parseArgs(process.argv.slice(2));
  if (!files.length || files.includes('--help')) {
    console.error("Usage: node scripts/api-map.mjs <file.har> [more.har ...] [--route '#!/route'] [--md docs/api-map.md] [--json evidence/2.0/api-map.json]");
    process.exit(files.length ? 0 : 1);
  }
  const hars = [];
  const sources = [];
  for (const file of files) {
    const parsed = JSON.parse(await readFile(file, 'utf8'));
    hars.push(parsed);
    sources.push(path.basename(file));
  }
  const map = buildApiMap(hars, sources, routes);
  const markdown = renderMarkdown(map);
  for (const secret of hars.flatMap(collectSecrets)) {
    if (secret.length >= 8 && markdown.includes(secret)) throw new Error('Canary failed: a secret value would appear in markdown.');
  }
  if (/https?:\/\//i.test(markdown)) throw new Error('Canary failed: markdown contains a URL.');
  await mkdir(path.dirname(path.resolve(md)), { recursive: true });
  await mkdir(path.dirname(path.resolve(json)), { recursive: true });
  await writeFile(md, markdown, 'utf8');
  await writeFile(json, JSON.stringify(map, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify({ md, json, summary: map.summary, sources: sources.length }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
