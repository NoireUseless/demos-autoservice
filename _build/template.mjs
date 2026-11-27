import { SOURCE_NOTE } from './brands.mjs';

/* ---------- helpers ---------- */

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const telHref = (s) => 'tel:+' + String(s).replace(/[^\d]/g, '');
const ruNum = (s) => String(s).replace('.', ',');
const compactPhone = (s) => String(s).replace(/[\s()-]/g, '');
const waLink = (url, text) => `${url}?text=${encodeURIComponent(text)}`;

function fmtPhone(p) {
  const s = String(p).trim();
  const digits = s.replace(/\D/g, '');
  if (digits.length === 11 && digits[0] === '7' && !s.includes('(')) {
    return `+7 ${digits.slice(1, 4)} ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
  }
  return s;
}

function plural(n, one, few, many) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

function accentRgba(hex, alpha) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const channels = (b) => ['WhatsApp', ...(b.tg.length ? ['Telegram'] : []), ...(b.max.length ? ['MAX'] : []), 'звонок'].join(', ');
const linkPhone = (url) => {
  const m = String(url).match(/(\+?7\d{10})$/);
  if (!m) return '';
  const d = m[1].replace(/\D/g, '');
  return '+7 ' + d.slice(1, 4) + ' ' + d.slice(4, 7) + '-' + d.slice(7, 9) + '-' + d.slice(9, 11);
};
const helloText = (b) => `Здравствуйте! Пишу с сайта ${b.name}.`;
const helloWa = (b) => waLink(b.wa[0], helloText(b));
const heroWa = (b) => waLink(b.wa[0], `Здравствуйте! Пишу с сайта ${b.name}. Хочу записаться.`);
const costWa = (b) => waLink(b.wa[0], `Здравствуйте! Пишу с сайта ${b.name}. Хочу рассчитать стоимость по своему авто.`);

/* ---------- code-drawn technical plate ---------- */

function discSvg(rating) {
  const pct = ((parseFloat(rating) / 5) * 75).toFixed(2);
  let holes = '';
  for (let i = 0; i < 18; i++) {
    const a = ((i * 20 + 10) * Math.PI) / 180;
    holes += `<circle cx="${(180 + Math.cos(a) * 128).toFixed(1)}" cy="${(180 + Math.sin(a) * 128).toFixed(1)}" r="5.5"/>`;
  }
  let bolts = '';
  for (let i = 0; i < 5; i++) {
    const a = ((-90 + i * 72) * Math.PI) / 180;
    bolts += `<circle cx="${(180 + Math.cos(a) * 76).toFixed(1)}" cy="${(180 + Math.sin(a) * 76).toFixed(1)}" r="11"/>`;
  }
  let ticks = '';
  for (let i = 0; i <= 36; i++) {
    const a = ((135 + i * 7.5) * Math.PI) / 180;
    const r1 = 168;
    const r2 = i % 3 === 0 ? 178 : 174;
    ticks += `<line x1="${(180 + Math.cos(a) * r1).toFixed(1)}" y1="${(180 + Math.sin(a) * r1).toFixed(1)}" x2="${(180 + Math.cos(a) * r2).toFixed(1)}" y2="${(180 + Math.sin(a) * r2).toFixed(1)}"/>`;
  }
  return `<svg viewBox="0 0 360 360" role="img" aria-label="Схема тормозного диска и шкала рейтинга">
    <g fill="none" stroke="currentColor">
      <circle cx="180" cy="180" r="176" stroke-opacity=".12" stroke-dasharray="2 7"/>
      <g stroke-opacity=".22" stroke-width="1">${ticks}</g>
      <circle cx="180" cy="180" r="152" stroke-opacity=".55" stroke-width="1.5"/>
      <circle cx="180" cy="180" r="106" stroke-opacity=".28"/>
      <circle cx="180" cy="180" r="54" stroke-opacity=".45"/>
      <g stroke-opacity=".3" stroke-width="1">${holes}</g>
      <g stroke-opacity=".45">${bolts}</g>
    </g>
    <circle class="arc" cx="180" cy="180" r="152" fill="none" stroke="var(--accent)" stroke-width="3.5"
      stroke-linecap="round" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(135 180 180)"/>
  </svg>`;
}

function wheelSvg(rating) {
  const pct = ((parseFloat(rating) / 5) * 75).toFixed(2);
  let spokes = '';
  for (let i = 0; i < 5; i++) {
    const a = ((-90 + i * 72) * Math.PI) / 180;
    spokes += `<line x1="${(180 + Math.cos(a) * 44).toFixed(1)}" y1="${(180 + Math.sin(a) * 44).toFixed(1)}" x2="${(180 + Math.cos(a) * 128).toFixed(1)}" y2="${(180 + Math.sin(a) * 128).toFixed(1)}"/>`;
  }
  let bolts = '';
  for (let i = 0; i < 5; i++) {
    const a = ((-90 + i * 72 + 36) * Math.PI) / 180;
    bolts += `<circle cx="${(180 + Math.cos(a) * 28).toFixed(1)}" cy="${(180 + Math.sin(a) * 28).toFixed(1)}" r="6"/>`;
  }
  return `<svg viewBox="0 0 360 360" role="img" aria-label="Схема колеса и шкала рейтинга">
    <g fill="none" stroke="currentColor">
      <circle cx="180" cy="180" r="160" stroke-opacity=".55" stroke-width="16"/>
      <circle cx="180" cy="180" r="140" stroke-opacity=".3"/>
      <circle cx="180" cy="180" r="132" stroke-opacity=".5" stroke-width="1.5"/>
      <g stroke-opacity=".34" stroke-width="14" stroke-linecap="round">${spokes}</g>
      <circle cx="180" cy="180" r="46" stroke-opacity=".6" stroke-width="1.5"/>
      <g stroke-opacity=".5" stroke-width="1">${bolts}</g>
    </g>
    <circle class="arc" cx="180" cy="180" r="176" fill="none" stroke="var(--accent)" stroke-width="3"
      stroke-linecap="round" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(135 180 180)"/>
  </svg>`;
}

function gaugeSvg(rating) {
  const pct = ((parseFloat(rating) / 5) * 75).toFixed(2);
  let ticks = '';
  for (let i = 0; i <= 30; i++) {
    const a = ((135 + i * 9) * Math.PI) / 180;
    const outer = i % 5 === 0 ? 172 : 160;
    ticks += `<line x1="${(180 + Math.cos(a) * 144).toFixed(1)}" y1="${(180 + Math.sin(a) * 144).toFixed(1)}" x2="${(180 + Math.cos(a) * outer).toFixed(1)}" y2="${(180 + Math.sin(a) * outer).toFixed(1)}"/>`;
  }
  return `<svg viewBox="0 0 360 360" role="img" aria-label="Шкала рейтинга">
    <g fill="none" stroke="currentColor">
      <g stroke-opacity=".28" stroke-width="1.5">${ticks}</g>
      <circle cx="180" cy="180" r="120" stroke-opacity=".16" stroke-dasharray="1 6"/>
      <circle cx="180" cy="180" r="150" stroke-opacity=".2"/>
    </g>
    <circle class="arc" cx="180" cy="180" r="150" fill="none" stroke="var(--accent)" stroke-width="10"
      stroke-linecap="round" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(135 180 180)"/>
  </svg>`;
}

const MOTIFS = { disc: discSvg, wheel: wheelSvg, gauge: gaugeSvg };

/* ---------- sections ---------- */

function plate(b) {
  const rating = ruNum(b.rating);
  const w = plural(b.reviews, 'отзыв', 'отзыва', 'отзывов');
  const fig = `<div class="plate__fig">${MOTIFS[b.theme.motif](b.rating)}
      <div class="plate__score"><b>${rating}</b><span>${b.reviews} ${w}</span></div>
    </div>`;
  return `<aside class="plate" aria-label="Данные карточки 2ГИС">
    <div class="plate__top">
      <span class="mono">2ГИС / карточка</span>
      <a class="plate__link mono" href="${b.gis}" target="_blank" rel="noopener">открыть <span aria-hidden="true">↗</span></a>
    </div>
    ${fig}
    <dl class="plate__spec">
      <div><dt>Рейтинг</dt><dd>${rating} из 5</dd></div>
      <div><dt>Отзывы</dt><dd>${b.reviews}</dd></div>
      <div><dt>Рубрика</dt><dd>${esc(b.rubric)}</dd></div>
      <div><dt>Адрес</dt><dd>${esc(b.addr)}</dd></div>
    </dl>
  </aside>`;
}

function messengerLinks(b) {
  const out = [`<a href="${waLink(b.wa[0], helloText(b))}" target="_blank" rel="noopener">WhatsApp</a>`];
  if (b.tg.length) out.push(`<a href="${b.tg[0]}" target="_blank" rel="noopener">Telegram</a>`);
  if (b.max.length) out.push(`<a href="${b.max[0]}" target="_blank" rel="noopener">MAX</a>`);
  out.push(`<a href="${telHref(b.phones[0])}">Позвонить</a>`);
  return out;
}

function band(b) {
  const links = messengerLinks(b);
  return `<div class="band">
    <div class="wrap band__grid">
      <div class="band__cell">
        <span class="mono">Запись</span>
        <div class="band__links">${links.join('')}</div>
      </div>
      <div class="band__cell">
        <span class="mono">Адрес</span>
        <p class="band__v">${esc(b.addr)}<br><span class="dim">Владивосток</span></p>
        <a class="band__more" href="${b.gis}" target="_blank" rel="noopener">Карточка 2ГИС <span aria-hidden="true">↗</span></a>
      </div>
      <div class="band__cell">
        <span class="mono">График работы</span>
        <p class="band__v">Спросите по телефону<br><span class="dim">Часы в 2ГИС могут меняться</span></p>
      </div>
    </div>
  </div>`;
}

function specSection(b) {
  if (!b.spec) return '';
  return `<section class="sec" id="spec" aria-labelledby="spec-title">
    <div class="wrap">
      <div class="spec">
        <div class="spec__t">
          <p class="mono">Специализация</p>
          <h2 class="h2" id="spec-title">${esc(b.spec.title)}</h2>
        </div>
        <div class="spec__b">
          <p>${esc(b.spec.text)}</p>
          <p class="mono spec__note">${esc(b.spec.note)}</p>
        </div>
      </div>
    </div>
  </section>`;
}

function stepsSection(b) {
  return `<section class="sec" id="zapis" aria-labelledby="steps-title">
    <div class="wrap">
      <div class="sec__head">
        <h2 class="h2" id="steps-title">Как записаться</h2>
      </div>
      <div class="steps">
        <div class="step">
          <span class="step__n">01</span>
          <h3>Напишите, что с машиной</h3>
          <p>Марка, модель, год и что беспокоит. Фото или короткое видео тоже подойдут.</p>
        </div>
        <div class="step">
          <span class="step__n">02</span>
          <h3>Укажите, когда удобно</h3>
          <p>День и время можно написать в том же сообщении.</p>
        </div>
        <div class="step">
          <span class="step__n">03</span>
          <h3>Приезжайте по адресу</h3>
          <p>${esc(b.addr)}, Владивосток. Если что-то изменится, напишите в тот же чат.</p>
        </div>
      </div>
    </div>
  </section>`;
}

function costSection(b) {
  const wa = costWa(b);
  return `<section class="sec" id="stoimost" aria-labelledby="cost-title">
    <div class="wrap">
      <div class="cost">
        <div>
          <h2 class="h2" id="cost-title">Стоимость считают по вашему авто</h2>
          <p>Цена зависит от модели, года и объёма работ. Напишите в WhatsApp, что беспокоит, и приложите фото, если есть.</p>
          <p class="mono cost__note">Цен и списка услуг в карточке 2ГИС нет — их обсуждают в переписке.</p>
          <div class="cost__actions">
            <a class="btn btn--primary" href="${wa}" target="_blank" rel="noopener">Рассчитать по авто</a>
            <a class="btn btn--ghost" href="#kontakty">Заполнить заявку</a>
          </div>
        </div>
        <div class="blank">
          <div class="blank__head">
            <span class="mono">Что написать</span>
            <span class="mono">4 пункта</span>
          </div>
          <dl>
            <div class="blank__row"><dt>Автомобиль</dt><dd>марка, модель, год</dd></div>
            <div class="blank__row"><dt>Что беспокоит</dt><dd>своими словами</dd></div>
            <div class="blank__row"><dt>Когда удобно</dt><dd>день и время</dd></div>
            <div class="blank__row"><dt>Связь</dt><dd>${esc(channels(b))}</dd></div>
          </dl>
          <div class="blank__foot">
            <span class="mono">Можно без звонка</span>
            <a class="blank__go" href="#kontakty">Перейти к форме</a>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function checkSection(b) {
  const items = [
    ['Марка, модель и год', 'Чем точнее данные, тем меньше уточнений в переписке. Год и объём двигателя обычно нужны сразу.'],
    ['Что именно беспокоит', 'Стук, запах, ошибка на панели, плавающие обороты. Можно своими словами, без терминов.'],
    ['Когда это началось', 'После заправки, ремонта или мороза. Такие подробности сужают поиск.'],
    ['Фото или видео', 'Если проблему видно или слышно, снимите на телефон до визита.']
  ];
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  return `<section class="sec" id="podgotovka" aria-labelledby="check-title">
    <div class="wrap">
      <div class="sec__head">
        <h2 class="h2" id="check-title">Что вспомнить перед визитом</h2>
      </div>
      <div class="check">
        ${items.map(([t, d]) => `<div class="check__item">${icon}<div><b>${esc(t)}</b><span>${esc(d)}</span></div></div>`).join('')}
      </div>
    </div>
  </section>`;
}

function contactSection(b) {
  const rating = ruNum(b.rating);
  const w = plural(b.reviews, 'отзыв', 'отзыва', 'отзывов');
  const phones = b.phones
    .map((p) => `<a class="num" href="${telHref(p)}">${esc(fmtPhone(p))}</a>`)
    .join('<br>');
  const msgr = [];
  b.wa.forEach((url) => msgr.push(`<a class="btn btn--ghost" href="${waLink(url, helloText(b))}" target="_blank" rel="noopener">WhatsApp${b.wa.length > 1 ? ' · ' + linkPhone(url) : ''}</a>`));
  b.tg.forEach((url) => msgr.push(`<a class="btn btn--ghost" href="${url}" target="_blank" rel="noopener">Telegram${b.tg.length > 1 ? ' · ' + linkPhone(url) : ''}</a>`));
  if (b.max.length) msgr.push(`<a class="btn btn--ghost" href="${b.max[0]}" target="_blank" rel="noopener">MAX</a>`);

  const other = [b.tg.length ? 'Telegram' : '', b.max.length ? 'MAX' : ''].filter(Boolean).join(' или ');
  const copyHint = other ? ' Для ' + other + ' нажмите «Скопировать текст».' : '';

  const channelChips = [
    `<label class="chip"><input type="radio" name="channel" value="WhatsApp" checked><span>WhatsApp</span></label>`,
    b.tg.length ? `<label class="chip"><input type="radio" name="channel" value="Telegram"><span>Telegram</span></label>` : '',
    `<label class="chip"><input type="radio" name="channel" value="Звонок"><span>Звонок</span></label>`
  ].join('');

  return `<section class="sec" id="kontakty" aria-labelledby="contact-title">
    <div class="wrap">
      <div class="sec__head">
        <h2 class="h2" id="contact-title">Запись и контакты</h2>
        <span class="mono sec__meta">${rating} в 2ГИС · ${b.reviews} ${w}</span>
      </div>
      <div class="contact">
        <form class="form" id="lead-form" novalidate
          data-wa="${b.wa[0]}" data-name="${esc(b.name)}" data-addr="${esc(b.addr)}">
          <div class="field">
            <label for="f-car">Авто <span>марка, модель, год</span></label>
            <input class="inp" id="f-car" name="car" type="text" placeholder="Например, Toyota Corolla, 2014" autocomplete="off">
          </div>
          <div class="field">
            <label for="f-issue">Что беспокоит <span>можно коротко</span></label>
            <textarea class="inp" id="f-issue" name="issue" placeholder="Стук спереди на неровностях, загорелся значок на панели"></textarea>
          </div>
          <div class="field">
            <label for="f-who">Как к вам обращаться <span>необязательно</span></label>
            <input class="inp" id="f-who" name="who" type="text" placeholder="Имя" autocomplete="given-name">
          </div>
          <div class="field">
            <span class="field__label">Удобнее ответить</span>
            <div class="chips">${channelChips}</div>
          </div>
          <div class="form__foot">
            <button class="btn btn--primary" type="submit">Отправить в WhatsApp</button>
            <button class="btn btn--ghost" type="button" id="copy-msg">Скопировать текст</button>
          </div>
          <p class="form__note">Текст откроется в WhatsApp: проверьте и отправьте.${copyHint} Позвонить: <a href="${telHref(b.phones[0])}">${esc(fmtPhone(b.phones[0]))}</a>.</p>
        </form>

        <div class="cinfo">
          <dl class="cfacts">
            <div><dt>Адрес</dt><dd>${esc(b.addr)}<small>Владивосток</small></dd></div>
            <div><dt>Телефон</dt><dd>${phones}</dd></div>
            <div><dt>График</dt><dd>Уточняйте по телефону<small>Часы в 2ГИС могут меняться</small></dd></div>
            <div><dt>2ГИС</dt><dd><a href="${b.gis}" target="_blank" rel="noopener">${rating} · ${b.reviews} ${w} <span aria-hidden="true">↗</span></a><small>Карточка сервиса с отзывами</small></dd></div>
          </dl>
          <div class="msgr">${msgr.join('')}</div>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------- page ---------- */

export function render(b) {
  const t = b.theme;
  const rating = ruNum(b.rating);
  const w = plural(b.reviews, 'отзыв', 'отзыва', 'отзывов');
  const heroClass = 'hero hero--' + t.hero;
  const motionClass = t.motion === 'draw' ? 'rise' : 'fade';
  const accentShort = t.accent.replace('#', '');

  const root = `
  :root{
    --ink:#101215; --graphite:#171A1E; --steel:#22262C;
    --paper:#E9EBEE; --dim:#A6AEB8; --mute:#848D99;
    --line:rgba(233,237,242,.09); --line-strong:rgba(233,237,242,.17);
    --accent:${t.accent}; --accent-ink:${t.accentInk}; --accent-soft:${accentRgba(t.accent, 0.12)};
    --display:${t.display}; --dw:${t.displayWeight}; --dt:${t.displayTracking};
    --body:${t.body}; --mono:${t.mono};
    --r:${t.radius}; --h1min:${b.h1min}px;
    --ease:cubic-bezier(.22,.61,.24,1);
  }`;

  const css = `${root}
  *,*::before,*::after{box-sizing:border-box}
  html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
  body{margin:0;background:var(--ink);color:var(--paper);font:400 17px/1.6 var(--body);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
  h1,h2,h3,p,dl,dd,dt,figure{margin:0}
  ul,ol{margin:0;padding:0;list-style:none}
  a{color:inherit;text-decoration:none}
  button,input,textarea{font:inherit;color:inherit}
  svg{display:block}
  img{max-width:100%}
  ::selection{background:var(--accent);color:var(--accent-ink)}
  :focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:2px}
  .wrap{width:100%;max-width:1320px;margin:0 auto;padding:0 clamp(20px,4.2vw,40px)}
  .mono{font-family:var(--mono);font-size:11px;line-height:1.4;letter-spacing:.09em;text-transform:uppercase;color:var(--mute)}
  .dim{color:var(--mute)}
  .num{font-family:var(--mono);font-size:15px;letter-spacing:.01em;font-variant-numeric:tabular-nums}
  .skip{position:absolute;left:16px;top:-80px;z-index:100;background:var(--accent);color:var(--accent-ink);padding:10px 16px;border-radius:var(--r);transition:top .18s var(--ease)}
  .skip:focus{top:12px}

  .head{position:sticky;top:0;z-index:50;background:rgba(16,18,21,.84);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
  .head__in{display:flex;align-items:center;gap:clamp(14px,2.6vw,36px);height:72px}
  .brand{font-family:var(--display);font-weight:var(--dw);font-size:clamp(17px,2.1vw,21px);letter-spacing:var(--dt);line-height:1;white-space:nowrap}
  .nav{display:flex;gap:26px;margin-left:auto;font-size:14px;color:var(--dim)}
  .nav a{position:relative;padding:6px 0;transition:color .18s var(--ease)}
  .nav a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:var(--accent);transform:scaleX(0);transform-origin:left;transition:transform .2s var(--ease)}
  .nav a:hover{color:var(--paper)}
  .nav a:hover::after{transform:scaleX(1)}
  .head__phone{font-family:var(--mono);font-size:13.5px;color:var(--dim);white-space:nowrap;transition:color .18s var(--ease)}
  .head__phone:hover{color:var(--paper)}

  .btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;height:52px;padding:0 24px;border:1px solid transparent;border-radius:var(--r);font-family:var(--body);font-size:16px;font-weight:500;line-height:1;text-align:center;cursor:pointer;transition:background-color .18s var(--ease),border-color .18s var(--ease),color .18s var(--ease),filter .18s var(--ease)}
  .btn--primary{background:var(--accent);color:var(--accent-ink)}
  .btn--primary:hover{filter:brightness(.94) saturate(1.04)}
  .btn--ghost{border-color:var(--line-strong);color:var(--paper);background:transparent}
  .btn--ghost:hover{border-color:var(--accent);color:var(--accent)}
  .btn--sm{height:42px;padding:0 18px;font-size:14px}
  .btn:active{transform:translateY(1px)}

  .hero{position:relative;overflow:hidden;padding:clamp(40px,6vw,84px) 0 clamp(48px,7vw,96px)}
  .hero::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(to right,var(--line) 1px,transparent 1px),linear-gradient(to bottom,var(--line) 1px,transparent 1px);background-size:96px 96px;opacity:.55;-webkit-mask-image:radial-gradient(130% 100% at 72% 0%,#000 12%,transparent 78%);mask-image:radial-gradient(130% 100% at 72% 0%,#000 12%,transparent 78%)}
  .hero__grid{position:relative;display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr);gap:clamp(32px,5vw,72px);align-items:end}
  .hero__copy{min-width:0}
  .hero__kicker{display:inline-flex;align-items:center;gap:9px;font-family:var(--mono);font-size:11.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--dim)}
  .hero__kicker::before{content:"";width:6px;height:6px;flex:none;background:var(--accent);border-radius:50%}
  .hero h1{font-family:var(--display);font-weight:var(--dw);font-size:clamp(var(--h1min),7.2vw,108px);line-height:.9;letter-spacing:var(--dt);margin-top:20px}
  .hero__addr{margin-top:18px;font-family:var(--mono);font-size:13px;letter-spacing:.02em;color:var(--mute)}
  .hero__lead{margin-top:22px;max-width:52ch;font-size:clamp(16px,1.5vw,18px);line-height:1.55;color:var(--dim)}
  .hero__actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
  .hero__note{margin-top:16px;font-size:12.5px;color:var(--mute)}

  .hero--reverse .hero__grid{grid-template-columns:minmax(0,.86fr) minmax(0,1.14fr)}
  .hero--reverse .hero__copy{order:2}
  .hero--reverse .plate{order:1}

  .hero--stack .hero__grid{grid-template-columns:1fr;gap:0}
  .hero--stack h1{font-size:clamp(var(--h1min),11.6vw,164px);line-height:.86}
  .hero--stack .hero__lead{max-width:56ch}
  .hero--stack .plate{margin-top:clamp(32px,5vw,56px);grid-template-columns:minmax(0,260px) minmax(0,1fr);grid-template-areas:"fig top" "fig spec";gap:0 clamp(24px,4vw,48px);align-items:center;padding:24px}
  .hero--stack .plate__fig{grid-area:fig}
  .hero--stack .plate__top{grid-area:top;padding-bottom:10px}
  .hero--stack .plate__spec{grid-area:spec;border-top:0;grid-template-columns:repeat(4,minmax(0,1fr));gap:0 clamp(16px,2.4vw,36px);align-self:center}
  .hero--stack .plate__spec>div{flex-direction:column;align-items:flex-start;gap:2px;padding:0;border-bottom:0}
  .hero--stack .plate__spec dd{text-align:left;color:var(--paper);font-size:14px}

  .plate{position:relative;border:1px solid var(--line-strong);background:var(--graphite);border-radius:var(--r);padding:20px;display:grid;align-content:start;min-width:0}
  .plate::before,.plate::after{content:"";position:absolute;width:14px;height:14px;border-color:var(--accent);border-style:solid;opacity:.9;pointer-events:none}
  .plate::before{top:7px;left:7px;border-width:1px 0 0 1px}
  .plate::after{bottom:7px;right:7px;border-width:0 1px 1px 0}
  .plate__top{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--line)}
  .plate__link{transition:color .18s var(--ease)}
  .plate__link:hover{color:var(--accent)}
  .plate__fig{position:relative;display:grid;place-items:center;padding:18px 0 10px}
  .plate__fig svg{width:100%;max-width:296px;height:auto;color:var(--paper);opacity:.85}
  .plate__score{position:absolute;inset:0;display:grid;place-content:center;text-align:center;pointer-events:none}
  .plate__score::before{content:"";position:absolute;left:50%;top:50%;width:150px;height:150px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,var(--graphite) 54%,rgba(23,26,30,0) 100%)}
  .plate__score b{position:relative;display:block;font-family:var(--display);font-weight:var(--dw);font-size:clamp(44px,4.6vw,58px);line-height:.9;letter-spacing:var(--dt)}
  .plate__score span{position:relative;display:block;margin-top:8px;font-family:var(--mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}
  .plate__spec{display:grid;border-top:1px solid var(--line)}
  .plate__spec>div{display:flex;justify-content:space-between;gap:18px;padding:11px 0;border-bottom:1px solid var(--line);font-size:14px}
  .plate__spec>div:last-child{border-bottom:0;padding-bottom:2px}
  .plate__spec dt{color:var(--mute);flex:none}
  .plate__spec dd{text-align:right;color:var(--dim);overflow-wrap:anywhere}
  .plate__spec dd a:hover{color:var(--accent)}

  .band{border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--graphite)}
  .band__grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
  .band__cell{padding:26px 0;min-width:0}
  .band__cell+.band__cell{border-left:1px solid var(--line);padding-left:clamp(20px,3vw,36px)}
  .band__cell .mono{display:block;margin-bottom:8px;font-size:10.5px}
  .band__v{font-size:15.5px;line-height:1.5;color:var(--paper)}
  .band__v .dim{font-size:13px}
  .band__links{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:15px}
  .band__links a{border-bottom:1px solid var(--line-strong);transition:color .18s,border-color .18s}
  .band__links a:hover{color:var(--accent);border-color:var(--accent)}
  .band__more{display:inline-block;margin-top:8px;font-size:13px;color:var(--dim);border-bottom:1px solid var(--line-strong);transition:color .18s,border-color .18s}
  .band__more:hover{color:var(--accent);border-color:var(--accent)}

  .sec{padding:clamp(56px,7vw,104px) 0;border-top:1px solid var(--line)}
  section[id],main[id],div[id]{scroll-margin-top:88px}
  .band + .sec{border-top:0}
  .sec__head{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:clamp(28px,4vw,44px)}
  .h2{font-family:var(--display);font-weight:var(--dw);font-size:clamp(28px,3.8vw,50px);line-height:1;letter-spacing:var(--dt);max-width:24ch;text-wrap:balance}
  .sec__meta{flex:none}

  .spec{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,5vw,80px);align-items:start}
  .spec__t .mono{display:block;margin-bottom:18px}
  .spec__b p{color:var(--dim);font-size:17px;max-width:48ch}
  .spec__note{margin-top:24px;padding-top:16px;border-top:1px solid var(--line);color:var(--mute);text-transform:none;letter-spacing:.02em;font-size:12px;line-height:1.6;max-width:46ch}

  .steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--line-strong)}
  .step{padding:28px clamp(16px,2.4vw,32px) 0 0;min-width:0}
  .step+.step{border-left:1px solid var(--line);padding-left:clamp(16px,2.4vw,32px)}
  .step__n{font-family:var(--mono);font-size:11px;letter-spacing:.09em;color:var(--accent)}
  .step h3{margin:14px 0 8px;font-family:var(--display);font-weight:var(--dw);font-size:clamp(20px,2vw,24px);line-height:1.12;letter-spacing:var(--dt);text-wrap:balance}
  .step p{color:var(--dim);font-size:15.5px;line-height:1.55}

  .cost{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.86fr);gap:clamp(32px,6vw,80px);align-items:start}
  .cost p{color:var(--dim);max-width:46ch;margin-top:22px}
  .cost__actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
  .cost__note{margin-top:18px;font-size:11.5px;line-height:1.6;letter-spacing:.02em;text-transform:none;color:var(--mute);max-width:44ch}
  .blank{position:relative;border:1px solid var(--line-strong);background:var(--graphite);border-radius:var(--r);padding:22px}
  .blank__head{display:flex;justify-content:space-between;gap:16px;padding-bottom:14px;border-bottom:1px solid var(--line-strong)}
  .blank__row{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:14px 0;border-bottom:1px solid var(--line)}
  .blank__row dt{font-size:14px;color:var(--dim)}
  .blank__row dd{font-family:var(--mono);font-size:11.5px;letter-spacing:.02em;color:var(--mute);text-align:right}
  .blank__foot{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-top:16px}
  .blank__go{font-size:14px;color:var(--paper);border-bottom:1px solid var(--line-strong);transition:color .18s,border-color .18s}
  .blank__go:hover{color:var(--accent);border-color:var(--accent)}

  .check{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(24px,4vw,56px)}
  .check__item{display:grid;grid-template-columns:18px minmax(0,1fr);gap:14px;padding:20px 0;border-top:1px solid var(--line)}
  .check__item svg{width:16px;height:16px;margin-top:5px;color:var(--accent)}
  .check__item b{display:block;font-weight:500;font-size:16px;margin-bottom:3px}
  .check__item span{color:var(--dim);font-size:15px;line-height:1.5}

  .contact{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,.98fr);gap:clamp(32px,5vw,64px);align-items:start}
  .form{display:grid;gap:16px;max-width:540px}
  .field{display:grid;gap:8px}
  .field label,.field__label{font-size:13px;color:var(--dim)}
  .field label span{color:var(--mute)}
  .field>label>span::before{content:"· ";color:var(--mute)}
  .inp{width:100%;height:50px;padding:0 14px;background:var(--graphite);border:1px solid var(--line-strong);border-radius:var(--r);color:var(--paper);font-size:16px;transition:border-color .18s var(--ease),background-color .18s var(--ease)}
  .inp:hover{border-color:rgba(233,237,242,.28)}
  .inp:focus{outline:none;border-color:var(--accent);background:#1B1F24}
  .inp:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
  textarea.inp{height:auto;min-height:104px;padding:12px 14px;resize:vertical;line-height:1.5}
  .chips{display:flex;flex-wrap:wrap;gap:8px}
  .chip{position:relative}
  .chip input{position:absolute;width:1px;height:1px;opacity:0}
  .chip span{display:inline-flex;align-items:center;height:40px;padding:0 16px;border:1px solid var(--line-strong);border-radius:var(--r);font-size:14px;color:var(--dim);cursor:pointer;transition:border-color .18s,color .18s,background-color .18s}
  .chip input:checked+span{border-color:var(--accent);color:var(--paper);background:var(--accent-soft)}
  .chip input:focus-visible+span{outline:2px solid var(--accent);outline-offset:2px}
  .form__foot{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:4px}
  .form__note{font-size:12.5px;line-height:1.55;color:var(--mute);max-width:48ch}
  .form__note a{color:var(--dim);border-bottom:1px solid var(--line-strong)}
  .form__note a:hover{color:var(--accent)}

  .cfacts{display:grid;border-top:1px solid var(--line-strong)}
  .cfacts>div{display:grid;grid-template-columns:112px minmax(0,1fr);gap:16px;padding:16px 0;border-bottom:1px solid var(--line)}
  .cfacts dt{font-family:var(--mono);font-size:10.5px;line-height:1.5;letter-spacing:.09em;text-transform:uppercase;color:var(--mute);padding-top:3px}
  .cfacts dd{font-size:17px;line-height:1.45;overflow-wrap:anywhere}
  .cfacts dd small{display:block;margin-top:4px;font-size:12.5px;line-height:1.5;color:var(--mute)}
  .cfacts a{transition:color .18s}
  .cfacts a:hover{color:var(--accent)}
  .msgr{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}

  .foot{border-top:1px solid var(--line);padding:36px 0 44px}
  .foot__grid{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:20px 40px}
  .foot__name{font-family:var(--display);font-weight:var(--dw);font-size:18px;letter-spacing:var(--dt)}
  .foot p{margin-top:8px;font-size:12.5px;line-height:1.6;color:var(--mute);max-width:64ch}
  .foot__note{margin-top:0;max-width:56ch}
  .foot a{border-bottom:1px solid var(--line-strong)}
  .foot a:hover{color:var(--paper);border-color:var(--paper)}

  .mbar{position:fixed;inset:auto 0 0 0;z-index:60;display:none;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:rgba(16,18,21,.95);border-top:1px solid var(--line);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
  .mbar .btn{height:46px;padding:0 12px;font-size:15px}

  .toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,12px);z-index:80;max-width:calc(100vw - 32px);padding:12px 16px;border:1px solid var(--line-strong);border-radius:var(--r);background:var(--steel);color:var(--paper);font-size:14px;opacity:0;pointer-events:none;transition:opacity .2s var(--ease),transform .2s var(--ease)}
  .toast.is-on{opacity:1;transform:translate(-50%,0)}

  @media (prefers-reduced-motion: no-preference){
    .${motionClass}{animation:${t.motion === 'draw' ? 'rise' : 'fadeIn'} .7s var(--ease) both}
    .${motionClass}--2{animation-delay:.09s}
    .plate{animation:${t.motion === 'draw' ? 'rise' : 'fadeIn'} .9s .14s var(--ease) both}
    .plate .arc{animation:fadeIn .8s .5s var(--ease) both}
    @keyframes rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  }
  @media (prefers-reduced-motion: reduce){
    html{scroll-behavior:auto}
    *,*::before,*::after{animation-duration:.001ms !important;animation-delay:0s !important;transition-duration:.001ms !important}
  }

  @media (max-width:1080px){
    .hero__grid,.hero--reverse .hero__grid{grid-template-columns:1fr;gap:44px;align-items:start}
    .hero--reverse .hero__copy{order:1}
    .hero--reverse .plate{order:2}
    .plate{max-width:560px}
    .nav{display:none}
    .cost{grid-template-columns:1fr}
    .contact{grid-template-columns:1fr}
    .spec{grid-template-columns:1fr;gap:20px}
    .hero--stack .plate{grid-template-columns:minmax(0,260px) minmax(0,1fr)}
  }
  @media (max-width:860px){
    body{padding-bottom:78px}
    .head__phone{display:none}
    .mbar{display:grid}
    .toast{bottom:88px}
    .steps{grid-template-columns:1fr}
    .step+.step{border-left:0;border-top:1px solid var(--line);padding-left:0}
    .check{grid-template-columns:1fr}
    .band__grid{grid-template-columns:1fr}
    .band__cell+.band__cell{border-left:0;border-top:1px solid var(--line);padding-left:0}
    .sec__head{flex-direction:column;align-items:flex-start;gap:10px}
    .hero--stack .plate{grid-template-columns:1fr;grid-template-areas:"top" "fig" "spec";padding:18px}
    .hero--stack .plate__spec{border-top:1px solid var(--line);grid-template-columns:1fr 1fr;padding-top:4px;column-gap:24px}
    .hero--stack .plate__spec>div{padding:9px 0}
    .hero--stack .plate__spec>div:nth-last-child(-n+2){border-bottom:0}
    .hero--stack .plate__spec dd{font-size:13px}
  }
  @media (max-width:560px){
    .head__in{height:62px;gap:12px}
    .brand{font-size:16px}
    .btn--sm{height:40px;padding:0 13px;font-size:13.5px}
    .hero__actions .btn,.form__foot .btn,.cost__actions .btn{width:100%}
    .plate{padding:16px}
    .cfacts>div{grid-template-columns:1fr;gap:4px}
    .cfacts dt{padding-top:0}
    .blank{padding:18px}
    .blank__row{flex-direction:column;gap:4px}
    .blank__row dd{text-align:left}
    .hero--stack .plate__spec{grid-template-columns:1fr;column-gap:0}
    .hero--stack .plate__spec>div{padding:10px 0;border-bottom:1px solid var(--line)}
    .hero--stack .plate__spec>div:nth-last-child(-n+2){border-bottom:1px solid var(--line)}
    .hero--stack .plate__spec>div:last-child{border-bottom:0}
    .plate__fig svg{max-width:240px}
  }
  @media (max-width:400px){
    .head__in{gap:10px}
    .brand{font-size:15px}
    .btn--sm{padding:0 11px}
    .hero h1{font-size:clamp(36px,11vw,var(--h1min))}
    .h2{font-size:clamp(26px,7.4vw,34px)}
  }`;

  const navLinks = [
    b.spec ? '<a href="#spec">Специализация</a>' : '',
    '<a href="#zapis">Запись</a>',
    '<a href="#stoimost">Стоимость</a>',
    '<a href="#kontakty">Контакты</a>'
  ].join('');

  const favicon = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23101215'/%3E%3Cpath d='M14 47 32 17l18 30' fill='none' stroke='%23${accentShort}' stroke-width='7'/%3E%3C/svg%3E`;

  const title = `${b.name} — автосервис во Владивостоке, ${b.addrShort}`;
  const chans = ['WhatsApp', ...(b.tg.length ? ['Telegram'] : []), ...(b.max.length ? ['MAX'] : [])];
  const chansText = chans.length > 1 ? chans.slice(0, -1).join(', ') + ' или ' + chans[chans.length - 1] : chans[0];
  const desc = `${b.name}: ${b.rubric.toLowerCase()}, ${b.addr}, Владивосток. Рейтинг ${rating} в 2ГИС по ${b.reviews} ${w}. Запись: ${chansText}.`;

  const heroCopy = `<div class="hero__copy ${motionClass}">
        <p class="hero__kicker">${esc(b.kicker)}</p>
        <h1>${b.h1.map(esc).join('<br>')}</h1>
        <p class="hero__addr">${esc(b.addr)} · Владивосток</p>
        <p class="hero__lead">${esc(b.lead)}</p>
        <div class="hero__actions">
          <a class="btn btn--primary" href="${heroWa(b)}" target="_blank" rel="noopener">Записаться в WhatsApp</a>
          <a class="btn btn--ghost" href="${telHref(b.phones[0])}">Позвонить</a>
        </div>
        <p class="hero__note">Рейтинг и отзывы — из карточки 2ГИС на 26.11.2026</p>
      </div>`;

  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#101215">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:locale" content="ru_RU">
<link rel="icon" href="${favicon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${t.fonts}&display=swap" rel="stylesheet">
<style>${css}</style>
</head>
<body>
<a class="skip" href="#main">К содержанию</a>

<header class="head">
  <div class="wrap head__in">
    <a class="brand" href="#top">${esc(b.name)}</a>
    <nav class="nav" aria-label="Разделы страницы">${navLinks}</nav>
    <a class="head__phone" href="${telHref(b.phones[0])}">${esc(fmtPhone(b.phones[0]))}</a>
    <a class="btn btn--primary btn--sm" href="${helloWa(b)}" target="_blank" rel="noopener">Написать</a>
  </div>
</header>

<main id="main">
  <section class="${heroClass}" id="top">
    <div class="wrap hero__grid">
      ${t.hero === 'reverse' ? plate(b) + heroCopy : heroCopy + plate(b)}
    </div>
  </section>

  ${band(b)}
  ${specSection(b)}
  ${(t.order || ['steps', 'cost', 'check']).map((k) => ({ steps: stepsSection, cost: costSection, check: checkSection })[k](b)).join('')}
  ${contactSection(b)}
</main>

<footer class="foot">
  <div class="wrap foot__grid">
    <div>
      <div class="foot__name">${esc(b.name)}</div>
      <p>${esc(b.addr)}, Владивосток · <a href="${b.gis}" target="_blank" rel="noopener">2ГИС: ${rating} · ${b.reviews} ${w}</a></p>
    </div>
    <p class="foot__note">Демо-концепт главной страницы, не официальный сайт сервиса. ${esc(SOURCE_NOTE)}.</p>
  </div>
</footer>

<div class="mbar">
  <a class="btn btn--primary" href="${helloWa(b)}" target="_blank" rel="noopener">WhatsApp</a>
  <a class="btn btn--ghost" href="${telHref(b.phones[0])}">Позвонить</a>
</div>

<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
(function(){
  var form = document.getElementById('lead-form');
  var toast = document.getElementById('toast');
  var t;
  function say(msg){
    if(!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(t);
    t = setTimeout(function(){ toast.classList.remove('is-on'); }, 3400);
  }
  if(!form) return;
  var WA = form.getAttribute('data-wa');
  var NAME = form.getAttribute('data-name');
  var ADDR = form.getAttribute('data-addr');

  function text(){
    var car = (form.elements.car.value || '').trim();
    var issue = (form.elements.issue.value || '').trim();
    var who = (form.elements.who.value || '').trim();
    var ch = form.querySelector('input[name="channel"]:checked');
    var lines = ['Здравствуйте! Пишу с сайта ' + NAME + '.'];
    if (who) lines.push('Меня зовут ' + who + '.');
    if (car) lines.push('Авто: ' + car);
    if (issue) lines.push('Что беспокоит: ' + issue);
    lines.push('Удобнее ответить: ' + (ch ? ch.value : 'WhatsApp'));
    lines.push('Адрес сервиса: ' + ADDR + ', Владивосток');
    return lines.join('\\n');
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var car = (form.elements.car.value || '').trim();
    var issue = (form.elements.issue.value || '').trim();
    if (!car && !issue) {
      form.elements.car.focus();
      say('Заполните хотя бы авто или что беспокоит');
      return;
    }
    window.open(WA + '?text=' + encodeURIComponent(text()), '_blank', 'noopener');
    say('Открыли WhatsApp с готовым текстом');
  });

  function fallbackCopy(str){
    var ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  var copy = document.getElementById('copy-msg');
  if (copy) copy.addEventListener('click', function(){
    var body = text();
    function done(){
      say('Текст скопирован — вставьте в любой чат');
    }
    function fail(){
      say(fallbackCopy(body) ? 'Текст скопирован — вставьте в любой чат' : 'Не удалось скопировать. Выделите текст вручную');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(body).then(done, fail);
    } else {
      fail();
    }
  });
})();
</script>
</body>
</html>`;
}
