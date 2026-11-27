// Аудит адаптива: переполнения, тап-таргеты, обрезка текста, теснота шапки.
// node _build/audit.mjs <url> <width> [<width> ...]
import { spawn } from 'node:child_process';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9335;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2);
const url = args[0];
const widths = args.slice(1).map(Number);

const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${process.env.LOCALAPPDATA}\\Temp\\opencode\\edge-audit-profile`, 'about:blank'], { stdio: 'ignore' });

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
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) {
    const { r, j } = pending.get(msg.id); pending.delete(msg.id);
    msg.error ? j(new Error(JSON.stringify(msg.error))) : r(msg.result);
  } else if (msg.method) (ev.get(msg.method) || []).forEach((f) => f(msg.params));
};
const send = (method, params = {}) => new Promise((r, j) => { const mid = ++id; pending.set(mid, { r, j }); ws.send(JSON.stringify({ id: mid, method, params })); });
const once = (m) => new Promise((r) => { const f = (p) => { ev.set(m, (ev.get(m) || []).filter((x) => x !== f)); r(p); }; ev.set(m, [...(ev.get(m) || []), f]); });

await send('Page.enable');
await send('Runtime.enable');

const expression = `(() => {
  const vw = document.documentElement.clientWidth;
  const overflow = [];
  document.querySelectorAll('body *').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed') return;
    if (r.right > vw + 1.5 || r.left < -1.5) {
      overflow.push({ tag: el.tagName.toLowerCase(), cls: String(el.className || '').slice(0, 48), l: Math.round(r.left), r: Math.round(r.right) });
    }
  });

  const small = [];
  document.querySelectorAll('.btn, .mbar a, .mbar button, .nav__cta, .chip, .switch label, input, textarea, select, button[type=submit]').forEach((el) => {
    if (el.matches('input[type=radio], input[type=checkbox], input[type=hidden]')) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    if (r.height < 39 || r.width < 39) small.push({ sel: el.tagName.toLowerCase() + '.' + String(el.className || '').split(' ')[0], w: Math.round(r.width), h: Math.round(r.height), txt: (el.textContent || '').trim().slice(0, 24) });
  });

  const clipped = [];
  document.querySelectorAll('h1, h2, h3, p, dd, dt, a, span, b, strong, li').forEach((el) => {
    if (el.children.length) return;
    const cs = getComputedStyle(el);
    if (el.scrollWidth > el.clientWidth + 2 && cs.overflow !== 'visible' && el.clientWidth > 0) {
      clipped.push({ tag: el.tagName.toLowerCase(), cls: String(el.className || '').slice(0, 40), sw: el.scrollWidth, cw: el.clientWidth, txt: (el.textContent || '').trim().slice(0, 30) });
    }
  });

  const head = document.querySelector('.head, header');
  const brand = document.querySelector('.brand, .head__brand, .logo');
  const cta = head && head.querySelector('.btn, .nav__cta, .head__action');
  let gap = null;
  if (brand && cta) {
    const a = brand.getBoundingClientRect(), b = cta.getBoundingClientRect();
    if (Math.abs(a.top - b.top) < 30) gap = Math.round(b.left - a.right);
  }

  const h1 = document.querySelector('h1');
  const h1r = h1 ? h1.getBoundingClientRect() : null;

  return {
    vw, scrollWidth: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight,
    overflow: overflow.slice(0, 10), small: small.slice(0, 10), clipped: clipped.slice(0, 10), headGap: gap,
    h1: h1r ? { w: Math.round(h1r.width), h: Math.round(h1r.height), fs: getComputedStyle(h1).fontSize, sw: h1.scrollWidth, cw: h1.clientWidth } : null
  };
})()`;

for (const width of widths) {
  await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 800 });
  const loaded = once('Page.loadEventFired');
  await send('Page.navigate', { url });
  await loaded;
  await sleep(1600);
  const r = await send('Runtime.evaluate', { returnByValue: true, expression });
  const v = r.result.value;
  const bad = v.overflow.length || v.small.length || v.clipped.length || (v.headGap !== null && v.headGap < 8) || v.scrollWidth > width;
  console.log(`${width}px ${bad ? 'FAIL' : 'ok'} | h=${v.h} overflow=${v.overflow.length} small=${v.small.length} clipped=${v.clipped.length} gap=${v.headGap} h1=${v.h1 ? v.h1.fs + ' sw' + v.h1.sw + '/cw' + v.h1.cw : '-'}`);
  if (v.overflow.length) console.log('  overflow:', JSON.stringify(v.overflow));
  if (v.small.length) console.log('  small:', JSON.stringify(v.small));
  if (v.clipped.length) console.log('  clipped:', JSON.stringify(v.clipped));
}

ws.close();
proc.kill();
process.exit(0);
