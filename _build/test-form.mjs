// Проверка формы: заполняет поля и перехватывает window.open.
import { spawn } from 'node:child_process';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9444;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const url = process.argv[2];

const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', '--no-first-run', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${process.env.LOCALAPPDATA}\\Temp\\opencode\\edge-test-profile`, 'about:blank'], { stdio: 'ignore' });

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
    const { r, j } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? j(new Error(JSON.stringify(msg.error))) : r(msg.result);
  } else if (msg.method) (ev.get(msg.method) || []).forEach((f) => f(msg.params));
};
const send = (method, params = {}) => new Promise((r, j) => {
  const mid = ++id;
  pending.set(mid, { r, j });
  ws.send(JSON.stringify({ id: mid, method, params }));
});
const once = (m) => new Promise((r) => {
  const f = (p) => { ev.set(m, (ev.get(m) || []).filter((x) => x !== f)); r(p); };
  ev.set(m, [...(ev.get(m) || []), f]);
});

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
const loaded = once('Page.loadEventFired');
await send('Page.navigate', { url });
await loaded;
await sleep(1200);

const res = await send('Runtime.evaluate', {
  returnByValue: true,
  expression: `(() => {
    const out = { steps: [] };
    window.__opened = [];
    const realOpen = window.open;
    window.open = (u) => { window.__opened.push(u); return null; };

    const form = document.getElementById('lead-form');
    if (!form) { out.error = 'no form'; return out; }

    // 1. пустая форма
    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    out.steps.push({ step: 'empty', opened: window.__opened.length, toast: document.getElementById('toast').textContent });

    // 2. заполненная
    form.elements.car.value = 'Toyota Corolla, 2014';
    form.elements.issue.value = 'Стук спереди';
    form.elements.who.value = 'Иван';
    const tg = form.querySelector('input[name="channel"][value="Telegram"]');
    if (tg) tg.checked = true;
    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    const u = window.__opened[0] || '';
    out.steps.push({
      step: 'filled',
      opened: window.__opened.length,
      waBaseOk: u.startsWith('https://wa.me/'),
      text: decodeURIComponent(u.split('text=')[1] || ''),
      toast: document.getElementById('toast').textContent
    });

    out.mbar = !!document.querySelector('.mbar');
    out.h1 = document.querySelector('h1') ? document.querySelector('h1').innerText : null;
    out.title = document.title;
    out.buttons = [...document.querySelectorAll('a,button')].map(b => b.textContent.trim()).filter(Boolean).slice(0, 30);
    window.open = realOpen;
    return out;
  })()`
});
console.log(JSON.stringify(res.result.value, null, 1));
ws.close();
proc.kill();
process.exit(0);
