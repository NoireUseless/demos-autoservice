// Консольные ошибки и неудачные запросы по всем страницам.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { brands } from './brands.mjs';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9339;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const root = path.join(import.meta.dirname, '..');

const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', '--no-first-run',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${process.env.LOCALAPPDATA}\\Temp\\opencode\\edge-console-profile`, 'about:blank'], { stdio: 'ignore' });

async function target() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const p = list.find((t) => t.type === 'page');
      if (p) return p.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error('no cdp');
}

const ws = new WebSocket(await target());
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0;
const pending = new Map();
const ev = new Map();
let logs = [];
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) {
    const { r, j } = pending.get(msg.id); pending.delete(msg.id);
    msg.error ? j(new Error(JSON.stringify(msg.error))) : r(msg.result);
  } else if (msg.method) {
    if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
      logs.push('console.' + msg.params.type + ': ' + msg.params.args.map((a) => a.value || a.description || '').join(' ').slice(0, 160));
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails;
      logs.push('exception: ' + (d.exception && d.exception.description || d.text || '').slice(0, 200));
    }
    if (msg.method === 'Network.loadingFailed') {
      logs.push('fail: ' + msg.params.errorText + ' ' + (msg.params.blockedReason || '') + ' ' + (msg.params.type || ''));
    }
    (ev.get(msg.method) || []).forEach((f) => f(msg.params));
  }
};
const send = (m, p = {}) => new Promise((r, j) => { const mid = ++id; pending.set(mid, { r, j }); ws.send(JSON.stringify({ id: mid, method: m, params: p })); });
const once = (m) => new Promise((r) => { const f = (p) => { ev.set(m, (ev.get(m) || []).filter((x) => x !== f)); r(p); }; ev.set(m, [...(ev.get(m) || []), f]); });

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

for (const b of brands) {
  logs = [];
  const loaded = once('Page.loadEventFired');
  await send('Page.navigate', { url: 'file:///' + path.join(root, b.folder, 'index.html').replace(/\\/g, '/') });
  await loaded;
  await sleep(2200);
  const u = [...new Set(logs)].slice(0, 5);
  console.log(b.folder + ': ' + (u.length ? '\n  ' + u.join('\n  ') : 'ok'));
}

ws.close();
proc.kill();
process.exit(0);
