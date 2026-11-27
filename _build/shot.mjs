// Headless screenshot + layout audit через CDP (Edge). Без зависимостей.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const args = process.argv.slice(2);
const url = args[0];
const width = parseInt(args[1] || '1440', 10);
const height = parseInt(args[2] || '900', 10);
const outPath = args[3] || 'shot.png';
const full = args[4] === 'full';
const scrollY = parseInt(args[5] || '0', 10);

const userDir = join(process.env.LOCALAPPDATA || process.env.TEMP, 'Temp', 'opencode', 'edge-cdp-profile');
mkdirSync(dirname(resolve(outPath)), { recursive: true });

const proc = spawn(EDGE, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${userDir}`,
  'about:blank'
], { stdio: 'ignore' });

async function getTarget() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error('CDP target not found');
}

const wsUrl = await getTarget();
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let id = 0;
const pending = new Map();
const events = new Map();
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
  } else if (msg.method) {
    const list = events.get(msg.method) || [];
    list.forEach((fn) => fn(msg.params));
  }
};
function send(method, params = {}) {
  const mid = ++id;
  ws.send(JSON.stringify({ id: mid, method, params }));
  return new Promise((res, rej) => pending.set(mid, { res, rej }));
}
function once(method) {
  return new Promise((res) => {
    const list = events.get(method) || [];
    const fn = (p) => { events.set(method, (events.get(method) || []).filter((f) => f !== fn)); res(p); };
    events.set(method, [...list, fn]);
  });
}

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width, height, deviceScaleFactor: 1, mobile: width < 800
});
await send('Emulation.setEmulatedMedia', {
  features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }]
});
const loaded = once('Page.loadEventFired');
await send('Page.navigate', { url });
await loaded;
await sleep(2500);
if (scrollY) {
  await send('Runtime.evaluate', { expression: `document.documentElement.style.scrollBehavior='auto';window.scrollTo(0, ${scrollY})` });
  await sleep(800);
}

const audit = await send('Runtime.evaluate', {
  returnByValue: true,
  expression: `(() => {
    const vw = document.documentElement.clientWidth;
    const bad = [];
    document.querySelectorAll('body *').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      if (r.right > vw + 1.5 || r.left < -1.5) {
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed') return;
        bad.push({ tag: el.tagName.toLowerCase(), cls: (el.className && el.className.toString().slice(0,60)) || '', left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width) });
      }
    });
    return {
      vw,
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      docHeight: document.documentElement.scrollHeight,
      overflow: bad.slice(0, 12)
    };
  })()`
});

const info = audit.result.value;
console.log(JSON.stringify(info, null, 1));

const shotHeight = full ? Math.min(info.docHeight, 9000) : height;
const shot = scrollY && !full
  ? await send('Page.captureScreenshot', { format: 'png' })
  : await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height: shotHeight, scale: 1 }
    });
writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
console.log('saved', outPath, width + 'x' + shotHeight);

ws.close();
proc.kill();
process.exit(0);
