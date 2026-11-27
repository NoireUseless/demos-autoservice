import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brands } from './brands.mjs';
import { render } from './template.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function out(folder, html) {
  const dir = join(root, folder);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html, 'utf8');
  console.log('built', folder + '/index.html', (html.length / 1024).toFixed(1) + ' KB');
}

for (const b of brands) out(b.folder, render(b));

// Эталон: тот же билд, что и для лучшего лида — его же и показываем как образец.
out('_etalon', render(brands[0]).replace('<head>', '<head>\n<!-- reference build: svoy-avtoservis -->'));
