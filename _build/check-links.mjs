import fs from 'node:fs';
import path from 'node:path';
import { brands } from './brands.mjs';

const root = path.join(import.meta.dirname, '..');
const norm = (s) => String(s).replace(/\D/g, '').replace(/^7/, '');
let bad = 0;

for (const b of brands) {
  const html = fs.readFileSync(path.join(root, b.folder, 'index.html'), 'utf8');
  const issues = [];
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);

  const tels = hrefs.filter((h) => h.startsWith('tel:')).map((h) => h.slice(4));
  const allowedTel = new Set(b.phones.map((p) => '+' + p.replace(/\D/g, '')));
  for (const t of tels) if (!allowedTel.has(t)) issues.push('tel не из карточки: ' + t);

  const was = hrefs.filter((h) => h.startsWith('https://wa.me/')).map((h) => h.slice(8).split('?')[0]);
  const allowedWa = new Set(b.wa.map((u) => u.slice(8)));
  for (const w of was) if (!allowedWa.has(w)) issues.push('wa.me не из карточки: ' + w);

  const tgs = hrefs.filter((h) => h.includes('t.me/'));
  for (const t of tgs) if (!b.tg.includes(t)) issues.push('telegram не из карточки: ' + t);

  const maxs = hrefs.filter((h) => h.includes('max.ru/'));
  for (const m of maxs) if (!b.max.includes(m)) issues.push('max не из карточки: ' + m);

  const gis = hrefs.filter((h) => h.includes('2gis.ru/'));
  for (const g of gis) if (g !== b.gis) issues.push('2gis не из карточки: ' + g);

  // внутренние якоря
  const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  for (const a of new Set(anchors)) if (!html.includes(`id="${a}"`)) issues.push('нет якоря #' + a);

  // дубли id
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
  if (dup.length) issues.push('дубли id: ' + [...new Set(dup)].join(', '));

  // внешние ссылки
  for (const m of html.matchAll(/<a [^>]*href="(https?:[^"]+)"[^>]*>/g)) {
    const tag = m[0];
    if (!/target="_blank"/.test(tag)) issues.push('внешняя без target: ' + m[1].slice(0, 50));
    if (!/rel="noopener"/.test(tag)) issues.push('внешняя без rel=noopener: ' + m[1].slice(0, 50));
  }

  if (issues.length) {
    bad++;
    console.log('\n' + b.folder);
    issues.forEach((i) => console.log('  - ' + i));
  } else {
    console.log(b.folder + ': ok (' + hrefs.length + ' ссылок)');
  }
}
console.log('\nстраниц с замечаниями: ' + bad);
