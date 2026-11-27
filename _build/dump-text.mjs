import fs from 'node:fs';
const file = process.argv[2];
let h = fs.readFileSync(file, 'utf8');
h = h.replace(/<head[\s\S]*?<\/head>/gi, ' ');
h = h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ');
const body = h
  .replace(/<\/(p|h1|h2|h3|li|div|dd|dt|section|footer)>/g, '\n')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&quot;/g, '"').replace(/&laquo;/g, '«').replace(/&raquo;/g, '»')
  .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' ')
  .split('\n').map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s.length > 1);
console.log(body.join('\n'));
