// Tạo các trang lá bài và trang cung bằng ngôn ngữ khác (thư mục en/, ko/, ja/, zh/, ar/, fr/).
// Tên lá, từ khóa và ý nghĩa lấy từ assets/lang/; hình ảnh, lời khuyên, nội dung cung lấy từ data/i18n/.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { DECK, SIGNS, ASPECTS, cardsForSign, decanRanges, compatibility } from './lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const LANG_NAMES = { vi: 'Tiếng Việt', en: 'English', ko: '한국어', ja: '日本語', zh: '中文', ar: 'العربية', fr: 'Français' };
export const LANGS = Object.keys(LANG_NAMES);
export const SITE_URL = 'https://giang3e-web.github.io/zodiac/';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (x) => JSON.stringify(x).replace(/</g, '\\u003c');
export const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim();
const fill = (s, o = {}) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const P = (s) => s.split('|');
const EL = ['fire', 'earth', 'air', 'water'];
const MOD = ['cardinal', 'fixed', 'mutable'];
const PL = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const SUIT = ['cups', 'pentacles', 'swords', 'wands']; // thứ tự trong assets/lang/
const REL = ['same', 'friendly', 'neutral', 'opposed'];

/** Thẻ chọn ngôn ngữ và các thẻ hreflang cho một trang có bản dịch. path: ví dụ "tarot/the-fool.html". */
export function langLinks(path, lang) {
  const up = '../'.repeat(path.split('/').length - 1 + (lang === 'vi' ? 0 : 1));
  const at = (l) => (l === 'vi' ? '' : `${l}/`) + path;
  return {
    head: LANGS.map((l) => `\n<link rel="alternate" hreflang="${l}" href="${SITE_URL}${at(l)}">`).join(''),
    select: `<select data-lang-switch aria-label="Language" autocomplete="off">${LANGS.map((l) => `<option value="${up}${at(l)}" lang="${l}"${l === lang ? ' selected' : ''}>${LANG_NAMES[l]}</option>`).join('')}</select>`,
  };
}

/** Chữ cho trang chủ và phần luận giải mở rộng ở các ngôn ngữ khác, nạp cùng ứng dụng trải bài. */
export async function appExtras() {
  const home = {}, detail = {};
  for (const l of LANGS.filter((x) => x !== 'vi')) {
    const D = (await import(`../data/i18n/${l}.js`)).default, G = (await import(`../data/i18n/pages/${l}.js`)).default;
    home[l] = { brand: D.brand, skip: D.skip, fT: D.fT, fD: D.fD, fM: D.fM, fB: D.fB, fR: D.fR, fE: D.fE, p1T: G.p1T, p1: G.p1, p2T: G.p2T, p2: G.p2 };
    const majors = D.majors.split('\n').map(P), adv = D.advices.split('\n').map(P);
    detail[l] = Object.fromEntries(DECK.map((c) => [c.id, c.arcana === 'major' ? { image: majors[c.number][0], journey: majors[c.number][1], advice: majors[c.number][2] } : { advice: adv[SUIT.indexOf(c.suit)][c.number - 1] }]));
  }
  return { home, detail };
}

function loadApp() {
  const box = { TAROT: {} };
  for (const l of LANGS) vm.runInNewContext(readFileSync(join(ROOT, `assets/lang/${l}.js`), 'utf8'), box);
  return box.TAROT;
}

export async function buildTranslations(write, { icon, ELEMENT_CLASS }) {
  const app = loadApp();
  let pages = 0;
  for (const lang of LANGS.filter((l) => l !== 'vi')) {
    const D = (await import(`../data/i18n/${lang}.js`)).default;
    const G = (await import(`../data/i18n/pages/${lang}.js`)).default;
    pages += buildLang(lang, app[lang], D, G, (p, h) => write(`${lang}/${p}`, h), { icon, ELEMENT_CLASS });
  }
  return pages;
}

function buildLang(lang, T, D, G, write, { icon, ELEMENT_CLASS }) {
  const els = P(D.els), mods = P(D.mods), planets = P(D.planets), signNames = P(T.signs), suits = P(T.suits), suitForms = P(T.sg || T.suits), ranks = P(T.ranks), nav = P(T.site), th = P(D.th);
  const el = (e) => els[EL.indexOf(e)];
  const planet = (p) => planets[PL.indexOf(p)];
  const sName = (s) => signNames[s.index];
  const rankName = (n) => ranks[n - 1].replace(/ من$/, '');
  const majorText = D.majors.split('\n').map(P);
  const advice = D.advices.split('\n').map(P);
  const texts = T.cards.split('\n').map(P);
  const majorNames = P(T.majors);
  const day = new Intl.DateTimeFormat(T.loc, { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const fmt = ([m, d]) => day.format(new Date(Date.UTC(2001, m - 1, d)));
  const range = (a, b) => `${fmt(a)} – ${fmt(b)}`;
  const kw = (list) => `<ul class="chips">${list.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>`;
  const keys = (s) => s.split(/\s*[,،、，]\s*/);

  // Gộp dữ liệu từng lá theo id
  const card = new Map();
  for (const c of DECK) {
    const major = c.arcana === 'major';
    const si = major ? -1 : SUIT.indexOf(c.suit);
    const t = texts[major ? c.number : 22 + si * 14 + c.number - 1];
    card.set(c.id, {
      si, name: major ? majorNames[c.number] : fill(T.minor, { r: ranks[c.number - 1], s: suitForms[si] }),
      kx: t[0], kn: t[1], up: t[2], down: t[3], loveUp: t[4], loveDown: t[5], workUp: t[6], workDown: t[7],
      advice: major ? majorText[c.number][2] : advice[si][c.number - 1],
      image: major && majorText[c.number][0], journey: major && majorText[c.number][1],
    });
  }
  const X = (c) => card.get(c.id);
  const cardHref = (c) => `../tarot/${c.id}.html`;
  const signHref = (s) => `../cung-hoang-dao/${s.id}.html`;
  const signLink = (s) => `<a href="${signHref(s)}">${esc(sName(s))}</a>`;

  function layout({ title, description, body, active, path }) {
    const home = `../../index.html?lang=${lang}`;
    const links = langLinks(path, lang);
    const items = [['home', home, nav[0]], ['tarot', '../tarot/index.html', nav[1]], ['guide', '../tarot/huong-dan.html', nav[2]], ['zodiac', '../cung-hoang-dao/index.html', nav[3]], ['compat', '../cung-hoang-dao/tuong-hop.html', nav[4]]];
    return `<!DOCTYPE html>
<html lang="${lang}"${T.dir ? ` dir="${T.dir}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · ${esc(D.brand)}</title>
<meta name="description" content="${esc(description)}">
<link rel="stylesheet" href="../../assets/style.css">
<link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml">${links.head}
</head>
<body>
<a class="skip" href="#main">${esc(D.skip)}</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${home}">${icon('major', 'brand-icon')}<span>${esc(D.brand)}</span></a>
    <nav><ul>
${items.map(([k, href, label]) => `      <li><a href="${href}"${k === active ? ' aria-current="page"' : ''}>${esc(label)}</a></li>`).join('\n')}
      <li>${links.select}</li>
    </ul></nav>
  </div>
</header>
<main id="main" class="wrap">
${body}
</main>
<footer class="site-footer"><div class="wrap"><p>${esc(T.note)}</p></div></footer>
<script src="../../assets/site.js"></script>
</body>
</html>
`;
  }
  const crumbs = (items) => `<nav class="crumbs"><ol>${[[nav[0], `../../index.html?lang=${lang}`], ...items].map(([label, href]) => (href ? `<li><a href="${href}">${esc(label)}</a></li>` : `<li aria-current="page">${esc(label)}</li>`)).join('')}</ol></nav>`;
  const pager = (prev, next) => `<nav class="pager">
    <a href="${prev[0]}.html" rel="prev">${T.dir ? '→' : '←'} ${esc(prev[1])}</a>
    <a href="${next[0]}.html" rel="next">${esc(next[1])} ${T.dir ? '←' : '→'}</a>
  </nav>`;

  function tile(c, big) {
    const x = X(c), major = x.si < 0, tag = big ? 'div' : 'a';
    const search = norm([x.name, c.name.en, x.kx, x.kn, x.up].join(' '));
    const attrs = big ? '' : ` href="${c.id}.html" data-card data-group="${major ? 'major' : c.suit}" data-search="${esc(search)}"`;
    return `<${tag} class="tile ${ELEMENT_CLASS[c.element]}${big ? ' tile-big' : ''}"${attrs}>
  <span class="tile-num">${major ? c.label : c.number === 1 ? 'A' : c.number <= 10 ? c.number : esc(rankName(c.number))}</span>
  ${icon(major ? 'major' : c.suit)}
  <span class="tile-name">${esc(x.name)}</span>
  ${lang === 'en' ? '' : `<span class="tile-en" lang="en">${esc(c.name.en)}</span>`}
  <span class="tile-sub">${esc(major ? T.maj : suits[x.si])}</span>
</${tag}>`;
  }

  function astro(c) {
    const a = c.astro, sign = SIGNS.find((s) => s.id === a.sign);
    if (c.arcana === 'major') {
      if (a.type === 'sign') return fill(D.aSign, { x: signLink(sign) });
      if (a.type === 'planet') return fill(D.aPlanet, { p: esc(planet(a.planet)), x: SIGNS.filter((s) => s.ruler === a.planet || s.modernRuler === a.planet).map(signLink).join(T.sep) });
      return fill(D.aElem, { e: esc(el(a.element)) });
    }
    if (a.type === 'decan') return fill(D.aDecan, { n: a.decan, x: signLink(sign), d: range(...decanRanges(sign)[a.decan - 1]), p: esc(planet(a.planet)) });
    if (a.type === 'court') return fill(D.aCourt, { x: signLink(sign) });
    return fill(D.aRoot, { e: esc(el(c.element)) });
  }

  // ---- Trang lá bài ----
  for (const c of DECK) {
    const x = X(c), major = x.si < 0;
    const prev = DECK[(c.index + 77) % 78], next = DECK[(c.index + 1) % 78];
    const facts = [
      [D.group, esc(major ? T.maj : `${D.minor} · ${suits[x.si]}`)],
      major ? [D.number, `${c.number} (${c.label})`] : [D.rank, esc(rankName(c.number))],
      [D.element, esc(el(c.element))],
      [D.astro, astro(c)],
    ];
    const two = (u, d) => `<p><b>${esc(T.up)}:</b> ${esc(u)}</p><p><b>${esc(T.dn)}:</b> ${esc(d)}</p>`;
    const extra = major
      ? `<section class="panel"><h2>${esc(D.image)}</h2><p>${esc(x.image)}</p></section>
<section class="panel"><h2>${esc(D.journey)}</h2><p>${esc(x.journey)}</p></section>`
      : `<section class="panel"><h2>${esc(fill(D.about, { s: suits[x.si], r: rankName(c.number) }))}</h2>
<p>${esc(P(D.suits)[x.si])}</p><p>${esc(P(D.ranks)[c.number - 1])}</p>
<p><a href="index.html#${c.suit}">${esc(fill(D.all14, { s: suits[x.si] }))}</a></p></section>`;
    const body = `${crumbs([[nav[1], 'index.html'], [x.name]])}
<article class="card-page">
  <div class="card-head">
    ${tile(c, true)}
    <div>
      <h1>${esc(x.name)}${lang === 'en' ? '' : ` <span class="en" lang="en">${esc(c.name.en)}</span>`}</h1>
      <dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <h2 class="h-small">${esc(D.kw)}</h2>
      ${kw(keys(x.kx))}
    </div>
  </div>
  <div class="grid-2">
    <section class="panel upright"><h2>${esc(T.up)}</h2><p>${esc(x.up)}</p></section>
    <section class="panel reversed"><h2>${esc(T.dn)}</h2><p>${esc(x.down)}</p>${kw(keys(x.kn))}</section>
  </div>
  <div class="grid-3">
    <section class="panel"><h2>${esc(T.love)}</h2>${two(x.loveUp, x.loveDown)}</section>
    <section class="panel"><h2>${esc(T.work)}</h2>${two(x.workUp, x.workDown)}</section>
    <section class="panel advice"><h2>${esc(D.advice)}</h2><p>${esc(x.advice)}</p></section>
  </div>
  ${extra}
  ${pager([prev.id, X(prev).name], [next.id, X(next).name])}
</article>`;
    write(`tarot/${c.id}.html`, layout({ title: lang === 'en' ? x.name : `${x.name} (${c.name.en})`, description: `${x.name}: ${x.kx}. ${x.up}`, body, active: 'tarot', path: `tarot/${c.id}.html` }));
  }

  // ---- Danh sách 78 lá ----
  const groups = [['major', T.maj, D.majI], ...['wands', 'cups', 'swords', 'pentacles'].map((s) => [s, suits[SUIT.indexOf(s)], P(D.suits)[SUIT.indexOf(s)]])];
  write('tarot/index.html', layout({
    title: nav[1], description: D.tlead, active: 'tarot', path: 'tarot/index.html',
    body: `${crumbs([[nav[1]]])}
<h1>${esc(nav[1])}</h1>
<p class="lead">${esc(D.tlead)}</p>
<div class="toolbar" role="search">
  <label for="card-filter">${esc(D.find)}</label>
  <input id="card-filter" type="search" placeholder="${esc(T.phs)}" data-filter autocomplete="off">
  <div class="group-buttons" role="group">
    <button type="button" data-group-btn="all" aria-pressed="true">${esc(T.every)}</button>
    ${groups.map(([k, t]) => `<button type="button" data-group-btn="${k}" aria-pressed="false">${esc(t)}</button>`).join('\n    ')}
  </div>
  <button type="button" class="btn" data-random>${esc(D.rand)}</button>
  <p class="filter-count" data-count data-count-text="${esc(D.count)}" aria-live="polite"></p>
</div>
${groups.map(([k, t, intro]) => `<section class="group" id="${k}" data-section="${k}">
  <h2>${esc(t)}</h2>
  <p>${esc(intro)}</p>
  <div class="tiles">
${DECK.filter((c) => (k === 'major' ? c.arcana === 'major' : c.suit === k)).map((c) => tile(c)).join('\n')}
  </div>
</section>`).join('\n')}`,
  }));

  // ---- Trang cung ----
  const signText = D.signs.split('\n').map((l) => { const [symbol, traits, overview, strong, weak, love, work, fields, adv] = P(l); const list = (s) => s.split('; '); return { symbol, traits: list(traits), overview, strong: list(strong), weak: list(weak), love, work, fields: list(fields), adv }; });
  const rulers = (s, sep) => (s.ruler === s.modernRuler ? planet(s.ruler) : sep ? `${planet(s.ruler)} / ${planet(s.modernRuler)}` : fill(D.two, { a: planet(s.ruler), b: planet(s.modernRuler) }));
  const aspects = P(D.aspects), rels = P(D.rels);
  for (const s of SIGNS) {
    const c = signText[s.index], name = sName(s), ranges = decanRanges(s), own = cardsForSign(s);
    const compat = SIGNS.filter((o) => o !== s).map((o) => ({ o, ...compatibility(s, o) })).sort((a, b) => b.score - a.score || a.o.index - b.o.index);
    const opp = SIGNS[(s.index + 6) % 12], prev = SIGNS[(s.index + 11) % 12], next = SIGNS[(s.index + 1) % 12];
    const mini = (d, note) => `<li><a class="mini ${ELEMENT_CLASS[d.element]}" href="${cardHref(d)}">${icon(d.arcana === 'major' ? 'major' : d.suit, 'mini-icon')}<span><strong>${esc(X(d).name)}</strong><br><small>${esc(note)}</small></span></a></li>`;
    const row = (x) => `<li><a href="${x.o.id}.html">${esc(sName(x.o))} ${x.o.symbol}&#xFE0E;</a> <span class="score">${x.score}/100</span> <small>${esc(aspects[ASPECTS.findIndex((a) => a.name === x.aspect.name)])}${T.sep}${esc(rels[REL.indexOf(x.relation)])}</small></li>`;
    const list = (a) => `<ul>${a.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
    const body = `${crumbs([[nav[3], 'index.html'], [name]])}
<article class="sign-page">
  <div class="sign-head ${ELEMENT_CLASS[s.element]}">
    <span class="sign-glyph big" aria-hidden="true">${s.symbol}&#xFE0E;</span>
    <div>
      <h1>${esc(name)}${lang === 'en' ? '' : ` <span class="en" lang="en">${esc(s.en)}</span>`}</h1>
      <p class="dates">${range(s.start, s.end)}</p>
      <dl class="facts">
        ${[[D.symbol, esc(c.symbol)], [D.element, esc(el(s.element))], [D.mod, esc(mods[MOD.indexOf(s.modality)])], [D.ruler, esc(rulers(s))], [D.opp, `<a href="${opp.id}.html">${esc(sName(opp))}</a>`]].map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}
      </dl>
      ${kw(c.traits)}
    </div>
  </div>
  <p class="lead">${esc(c.overview)}</p>
  <div class="grid-2">
    <section class="panel upright"><h2>${esc(D.strong)}</h2>${list(c.strong)}</section>
    <section class="panel reversed"><h2>${esc(D.weak)}</h2>${list(c.weak)}</section>
  </div>
  <div class="grid-2">
    <section class="panel"><h2>${esc(T.love)}</h2><p>${esc(c.love)}</p></section>
    <section class="panel"><h2>${esc(D.work)}</h2><p>${esc(c.work)}</p><h3 class="h-small">${esc(D.fields)}</h3>${kw(c.fields)}</section>
  </div>
  <section class="panel advice"><h2>${esc(D.advice)}</h2><p>${esc(c.adv)}</p></section>
  <section class="panel"><h2>${esc(fill(D.decT, { s: name }))}</h2>
  <p>${esc(D.decP)}</p>
  <div class="table-wrap"><table>
  <thead><tr>${th.slice(0, 4).map((t) => `<th scope="col">${esc(t)}</th>`).join('')}</tr></thead>
  <tbody>${own.decans.map((d, i) => `<tr><td>${i + 1}</td><td>${range(...ranges[i])}</td><td>${esc(planet(d.astro.planet))}</td><td><a href="${cardHref(d)}">${esc(X(d).name)}</a></td></tr>`).join('')}</tbody>
  </table></div>
  <p class="note">${esc(D.edge)}</p></section>
  <section class="panel"><h2>${esc(fill(D.cardsT, { s: name }))}</h2>
  <ul class="mini-list">
    ${[mini(own.major, D.mMajor), ...own.rulers.map((r) => mini(r.card, fill(D.mRuler, { p: planet(r.planet) }))), ...own.decans.map((d) => mini(d, `${th[0]} ${d.astro.decan}`)), ...own.court.map((d) => mini(d, D.mCourt))].join('\n    ')}
  </ul></section>
  <section class="panel"><h2>${esc(D.compT)}</h2>
  <div class="grid-2">
    <div><h3 class="h-small">${esc(D.best)}</h3><ul class="compat-list">${compat.slice(0, 3).map(row).join('')}</ul></div>
    <div><h3 class="h-small">${esc(D.hard)}</h3><ul class="compat-list">${compat.slice(-2).reverse().map(row).join('')}</ul></div>
  </div>
  <p><a href="tuong-hop.html?a=${s.id}">${esc(G.full)}</a></p></section>
  ${pager([prev.id, sName(prev)], [next.id, sName(next)])}
</article>`;
    write(`cung-hoang-dao/${s.id}.html`, layout({ title: lang === 'en' ? name : `${name} (${s.en})`, description: `${name} (${range(s.start, s.end)}): ${c.overview}`, body, active: 'zodiac', path: `cung-hoang-dao/${s.id}.html` }));
  }

  // ---- Danh sách 12 cung ----
  const month = new Intl.DateTimeFormat(T.loc, { month: 'long', timeZone: 'UTC' });
  const finder = SIGNS.map((s) => ({ id: s.id, vi: sName(s), symbol: s.symbol, start: s.start, end: s.end, href: `${s.id}.html` }));
  const paras = (s) => `<ul>${P(s).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
  write('cung-hoang-dao/index.html', layout({
    title: T.zt, description: D.zlead, active: 'zodiac', path: 'cung-hoang-dao/index.html',
    body: `${crumbs([[nav[3]]])}
<h1>${esc(T.zt)}</h1>
<p class="lead">${esc(D.zlead)}</p>
<form class="finder" data-finder data-result="${esc(D.fR)}" data-invalid="${esc(D.fE)}">
  <h2 class="h-small">${esc(D.fT)}</h2>
  <div class="finder-row">
    <label>${esc(D.fD)} <select name="day" required>${Array.from({ length: 31 }, (_, i) => `<option>${i + 1}</option>`).join('')}</select></label>
    <label>${esc(D.fM)} <select name="month" required>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${esc(month.format(new Date(Date.UTC(2001, i, 1))))}</option>`).join('')}</select></label>
    <button type="submit" class="btn">${esc(D.fB)}</button>
  </div>
  <p class="finder-result" data-finder-result aria-live="polite"></p>
  <script type="application/json" data-signs>${json(finder)}</script>
</form>
<div class="sign-grid">
${SIGNS.map((s) => `<a class="sign-tile ${ELEMENT_CLASS[s.element]}" href="${s.id}.html">
  <span class="sign-glyph" aria-hidden="true">${s.symbol}&#xFE0E;</span>
  <span class="sign-name">${esc(sName(s))}</span>
  <span class="sign-dates">${range(s.start, s.end)}</span>
</a>`).join('\n')}
</div>
<section class="panel"><h2>${esc(D.elT)}</h2>${paras(D.elI)}</section>
<section class="panel"><h2>${esc(D.modT)}</h2>${paras(D.modI)}</section>
<section class="panel"><h2>${esc(D.sumT)}</h2>
<div class="table-wrap"><table>
<thead><tr>${[th[4], th[5], D.element, D.mod, th[2], T.maj].map((t) => `<th scope="col">${esc(t)}</th>`).join('')}</tr></thead>
<tbody>
${SIGNS.map((s) => { const m = cardsForSign(s).major; return `<tr><td><a href="${s.id}.html">${s.symbol}&#xFE0E; ${esc(sName(s))}</a></td><td>${range(s.start, s.end)}</td><td>${esc(el(s.element))}</td><td>${esc(mods[MOD.indexOf(s.modality)])}</td><td>${esc(rulers(s, true))}</td><td><a href="${cardHref(m)}">${esc(X(m).name)}</a></td></tr>`; }).join('\n')}
</tbody></table></div></section>`,
  }));

  // ---- Hướng dẫn đọc bài ----
  const mark = (s, open = '<strong>', close = '</strong>') => esc(s).replace('[[', open).replace(']]', close);
  const byId = (id) => { const c = DECK.find((d) => d.id === id); return `<a href="${c.id}.html">${esc(X(c).name)}</a>`; };
  const order = ['wands', 'cups', 'swords', 'pentacles'], suitEl = { wands: 'fire', cups: 'water', swords: 'air', pentacles: 'earth' };
  const areas = P(T.sd);
  write('tarot/huong-dan.html', layout({
    title: nav[2], description: G.lead, active: 'guide', path: 'tarot/huong-dan.html',
    body: `${crumbs([[nav[2]]])}
<h1>${esc(nav[2])}</h1>
<p class="lead">${esc(G.lead)}</p>
<section class="panel"><h2>${esc(G.sT)}</h2><ul><li>${fill(mark(G.s1), { fool: byId('the-fool'), world: byId('the-world') })}</li><li>${mark(G.s2)}</li></ul></section>
<section class="panel"><h2>${esc(G.eT)}</h2><div class="table-wrap"><table>
<thead><tr>${P(G.eH).map((t) => `<th scope="col">${esc(t)}</th>`).join('')}</tr></thead>
<tbody>
${order.map((s) => `<tr><td><a href="index.html#${s}">${esc(suits[SUIT.indexOf(s)])}</a></td><td>${esc(el(suitEl[s]))}</td><td>${esc(areas[SUIT.indexOf(s)])}</td><td>${SIGNS.filter((x) => x.element === suitEl[s]).map(signLink).join(T.sep)}</td></tr>`).join('\n')}
</tbody></table></div></section>
<section class="panel"><h2>${esc(G.nT)}</h2><dl class="numbers">
${P(D.ranks).map((t, i) => `<div><dt>${esc(rankName(i + 1))}</dt><dd>${esc(t)}</dd></div>`).join('\n')}
</dl></section>
<section class="panel"><h2>${esc(G.rT)}</h2><p>${esc(G.rP)}</p></section>
<section class="panel"><h2>${esc(G.spT)}</h2><ul>${P(G.sp).map((t) => `<li>${mark(t)}</li>`).join('')}</ul></section>
<section class="panel"><h2>${esc(G.stT)}</h2><ol>${P(G.st).map((t) => `<li>${esc(t)}</li>`).join('')}</ol></section>
<section class="panel"><h2>${esc(G.aT)}</h2><p>${mark(G.aP, '<a href="../cung-hoang-dao/index.html">', '</a>')}</p></section>`,
  }));

  // ---- Độ hợp ----
  const matrix = SIGNS.map((a) => SIGNS.map((b) => compatibility(a, b)));
  const aspText = P(G.asp), relText = P(G.rel);
  const data = {
    signs: SIGNS.map((s) => ({ id: s.id, vi: sName(s), symbol: s.symbol, element: el(s.element) })),
    matrix: matrix.map((r) => r.map((x) => [x.score, x.distance, x.relation, x.sameRuler ? 1 : 0])),
    aspects: aspects.map((name, i) => ({ name, text: aspText[i] })),
    relations: Object.fromEntries(REL.map((k, i) => [k, { name: rels[i][0].toUpperCase() + rels[i].slice(1), text: relText[i] }])),
    pair: G.pair, same: G.same,
  };
  const options = SIGNS.map((s) => `<option value="${s.id}">${esc(sName(s))}</option>`).join('');
  write('cung-hoang-dao/tuong-hop.html', layout({
    title: G.cT, description: G.cL, active: 'compat', path: 'cung-hoang-dao/tuong-hop.html',
    body: `${crumbs([[nav[3], 'index.html'], [nav[4]]])}
<h1>${esc(G.cT)}</h1>
<p class="lead">${esc(G.cL)}</p>
<form class="compat-form" data-compat>
  <label>${esc(G.c1)} <select name="a">${options}</select></label>
  <label>${esc(G.c2)} <select name="b">${options}</select></label>
  <div class="compat-result" data-compat-result aria-live="polite"></div>
  <script type="application/json" data-compat-data>${json(data)}</script>
</form>
<section class="panel"><h2>${esc(G.mT)}</h2>
<div class="table-wrap"><table class="matrix">
<thead><tr><th scope="col"><span class="sr">${esc(th[4])}</span></th>${SIGNS.map((s) => `<th scope="col" title="${esc(sName(s))}"><a href="${s.id}.html">${s.symbol}&#xFE0E;</a></th>`).join('')}</tr></thead>
<tbody>
${SIGNS.map((a, i) => `<tr><th scope="row"><a href="${a.id}.html">${a.symbol}&#xFE0E; ${esc(sName(a))}</a></th>${matrix[i].map((x, j) => `<td class="lvl-${Math.floor(x.score / 20)}" title="${esc(sName(a))} / ${esc(sName(SIGNS[j]))}: ${x.score}/100">${x.score}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div></section>
<section class="panel"><h2>${esc(G.hT)}</h2><p>${esc(G.hP)}</p>
<dl class="numbers">${ASPECTS.map((a, i) => `<div><dt>${esc(aspects[i])}: ${a.score}</dt><dd>${esc(aspText[i])}</dd></div>`).join('')}</dl></section>`,
  }));
  return DECK.length + SIGNS.length + 4;
}
