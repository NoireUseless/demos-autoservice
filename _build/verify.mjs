import fs from "node:fs";
import path from "node:path";
import { brands } from "./brands.mjs";
const root = path.join(import.meta.dirname, "..");
const banned = [
  { re: /₽|руб\.|рублей|руб\b/i, why: "цена" },
  { re: /скидк|акци[яи]|распродаж/i, why: "акция" },
  { re: /гаранти/i, why: "гарантия" },
  { re: /лет на рынке|с \d{4} года|более \d+ лет/i, why: "стаж" },
  { re: /\d+\s*(мин|час|дн[яей]|сут)/i, why: "срок" },
  { re: /бесплатн/i, why: "обещание" },
  { re: /\d+\s*%/, why: "процент" },
  { re: /лучший|лучшие|№\s*1/i, why: "превосходство" },
  { re: /оригинальн|сертифицирован|официальн(ый|ого) дилер/i, why: "статус" }
];
const ui = [2, 5, 4, 3, 2014, 26, 11, 2026, 1, 0];
const texts = (html) => html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/gi, " ").replace(/\s+/g, " ");
let fails = 0;
for (const b of brands) {
  const html = fs.readFileSync(path.join(root, b.folder, "index.html"), "utf8");
  const t = texts(html);
  const issues = [];
  for (const { re, why } of banned) {
    const m = t.match(re);
    if (m) issues.push(why + ": " + t.slice(Math.max(0, m.index - 40), m.index + 40).trim());
  }
  const ok = new Set(ui);
  const addDigits = (s) => {
    const raw = String(s);
    raw.split(/\D+/).filter(Boolean).forEach((n) => ok.add(Number(n)));
    const d = raw.replace(/\D+/g, "");
    if (!d) return;
    ok.add(Number(d));
    if (d.length === 11 && d[0] === "7") [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].forEach((x) => ok.add(Number(x)));
  };
  addDigits(b.rating); addDigits(b.reviews); addDigits(b.addr); b.phones.forEach(addDigits);
  [...b.wa, ...b.tg, ...b.max].forEach(addDigits);
  const strange = [...new Set([...t.matchAll(/\d+/g)].map((m) => Number(m[0])).filter((n) => !ok.has(n)))];
  if (strange.length) issues.push("числа вне данных: " + strange.join(", "));
  for (const [name, val] of [["рейтинг", b.rating.replace(".", ",")], ["отзывы", String(b.reviews)], ["адрес", b.addr], ["телефон", b.phones[0].replace(/\D/g, "")], ["2ГИС", b.gis], ["WhatsApp", b.wa[0]]]) {
    if (!(name === "телефон" ? html.replace(/\D/g, "").includes(val) : html.includes(val))) issues.push("нет " + name + " (" + val + ")");
  }
  if (issues.length) { fails++; console.log("\n" + b.folder); issues.forEach((i) => console.log("  - " + i)); }
  else console.log(b.folder + ": ok");
}
console.log("\nстраниц с замечаниями: " + fails);
