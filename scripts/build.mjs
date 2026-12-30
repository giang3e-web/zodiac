#!/usr/bin/env node
// Tạo toàn bộ trang HTML tĩnh của website từ dữ liệu trong thư mục data/.
// Chạy: node scripts/build.mjs   (chỉ cần khi sửa nội dung; người xem không cần chạy)
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DECK, SUITS, SUIT_ORDER, SIGNS, PLANETS, ELEMENT_NAMES, MODALITY_NAMES, RANK_MEANING, SUIT_INTRO,
  SIGN_CONTENT, ELEMENT_INTRO, MODALITY_INTRO, PLANET_MAJOR, RELATION_TEXT, ASPECTS,
  cardById, signById, cardsForSign, decanRanges, compatibility, fmtDay,
} from './lib.mjs';
import { LANGS, SITE_URL, langLinks, norm, buildTranslations, appExtras } from './i18n.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'Tarot & Hoàng Đạo';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (x) => JSON.stringify(x).replace(/</g, '\\u003c');

const ELEMENT_CLASS = { fire: 'el-fire', water: 'el-water', air: 'el-air', earth: 'el-earth' };

// Biểu tượng vẽ bằng SVG cho từng chất và cho Ẩn Chính (tự vẽ, không dùng hình của bộ bài nào).
const ICON = {
  wands: '<path d="M30 8 L34 8 L34 72 L30 72 Z"/><path d="M32 8 C26 2 22 10 32 14 C42 10 38 2 32 8Z"/><circle cx="25" cy="30" r="3"/><circle cx="39" cy="44" r="3"/>',
  cups: '<path d="M16 14 H48 C48 34 42 44 32 44 C22 44 16 34 16 14Z"/><rect x="30" y="44" width="4" height="16"/><rect x="20" y="60" width="24" height="5" rx="2"/>',
  swords: '<path d="M32 4 L36 14 L36 54 L28 54 L28 14 Z"/><rect x="18" y="54" width="28" height="5" rx="2"/><rect x="29.5" y="59" width="5" height="12"/><circle cx="32" cy="74" r="3.5"/>',
  pentacles: '<circle cx="32" cy="38" r="24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M32 18 L37.9 33.4 L54 33.4 L41 43 L46 58.6 L32 49 L18 58.6 L23 43 L10 33.4 L26.1 33.4 Z"/>',
  major: '<path d="M32 6 L37 30 L58 38 L37 46 L32 70 L27 46 L6 38 L27 30 Z"/>',
};
const icon = (key, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 64 78" aria-hidden="true" fill="currentColor">${ICON[key]}</svg>`;

function rel(depth) {
  return depth === 0 ? '' : '../'.repeat(depth);
}
const cardHref = (c, depth) => `${rel(depth)}tarot/${c.id}.html`;
const signHref = (s, depth) => `${rel(depth)}cung-hoang-dao/${s.id}.html`;

function layout({ title, description, depth, body, active, head = '', foot = '', path = '' }) {
  const links = path ? langLinks(path, 'vi') : { head: '', select: '' };
  const r = rel(depth);
  const nav = [
    ['home', 'index.html', 'Trang chủ'],
    ['tarot', 'tarot/index.html', '78 lá Tarot'],
    ['guide', 'tarot/huong-dan.html', 'Hướng dẫn đọc bài'],
    ['zodiac', 'cung-hoang-dao/index.html', '12 cung Hoàng đạo'],
    ['compat', 'cung-hoang-dao/tuong-hop.html', 'Độ hợp'],
  ];
  const fullTitle = title === SITE ? SITE : `${title} · ${SITE}`;
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="stylesheet" href="${r}assets/style.css">
<link rel="icon" href="${r}assets/favicon.svg" type="image/svg+xml">${head}${links.head}
</head>
<body>
<a class="skip" href="#main">Bỏ qua, vào nội dung</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${r}index.html">${icon('major', 'brand-icon')}<span>${esc(SITE)}</span></a>
    <nav aria-label="Điều hướng chính"><ul>
${nav.map(([k, href, label]) => `      <li><a href="${r}${href}"${k === active ? ' aria-current="page"' : ''}>${label}</a></li>`).join('\n')}${links.select ? `\n      <li>${links.select}</li>` : ''}
    </ul></nav>
  </div>
</header>
<main id="main" class="wrap">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <p>Tarot và chiêm tinh là công cụ để suy ngẫm và tự vấn, không phải lời tiên đoán chắc chắn hay lời khuyên chuyên môn về sức khỏe, tài chính hay pháp lý.</p>
    <p>Nội dung được viết riêng cho trang này, dựa trên bộ bài Rider‑Waite‑Smith và hệ tương ứng của Golden Dawn.</p>
  </div>
</footer>
<script src="${r}assets/site.js"></script>${foot}
</body>
</html>
`;
}

function crumbs(items) {
  return `<nav class="crumbs" aria-label="Đường dẫn"><ol>${items
    .map(([label, href]) => (href ? `<li><a href="${href}">${esc(label)}</a></li>` : `<li aria-current="page">${esc(label)}</li>`))
    .join('')}</ol></nav>`;
}

function cardTile(c, depth, { big = false } = {}) {
  const key = c.arcana === 'major' ? 'major' : c.suit;
  const sub = c.arcana === 'major' ? 'Ẩn Chính' : SUITS[c.suit].vi;
  const tag = big ? 'div' : 'a';
  const href = big ? '' : ` href="${cardHref(c, depth)}"`;
  const search = norm(`${c.name.vi} ${c.name.en} ${c.keywords.vi.join(' ')} ${c.keywords.en.join(' ')} ${c.upright.vi} ${c.extra.love}`);
  const attrs = big ? '' : ` data-card data-group="${c.arcana === 'major' ? 'major' : c.suit}" data-search="${esc(search)}"`;
  return `<${tag} class="tile ${ELEMENT_CLASS[c.element]}${big ? ' tile-big' : ''}"${href}${attrs}>
  <span class="tile-num">${esc(c.label)}</span>
  ${icon(key)}
  <span class="tile-name">${esc(c.name.vi)}</span>
  <span class="tile-en">${esc(c.name.en)}</span>
  <span class="tile-sub">${sub}</span>
</${tag}>`;
}

function signTile(s, depth) {
  return `<a class="sign-tile ${ELEMENT_CLASS[s.element]}" href="${signHref(s, depth)}">
  <span class="sign-glyph" aria-hidden="true">${s.symbol}&#xFE0E;</span>
  <span class="sign-name">${esc(s.vi)}</span>
  <span class="sign-en">${esc(s.en)}</span>
  <span class="sign-dates">${fmtDay(s.start)} – ${fmtDay(s.end)}</span>
</a>`;
}

const kw = (list) => `<ul class="chips">${list.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>`;
const planetVi = (p) => PLANETS[p].vi;

function astroText(c, depth) {
  const a = c.astro;
  if (c.arcana === 'major') {
    if (a.type === 'sign') {
      const s = signById(a.sign);
      return `Gắn với cung <a href="${signHref(s, depth)}">${esc(s.vi)} ${s.symbol}&#xFE0E;</a>`;
    }
    if (a.type === 'planet') {
      const signs = SIGNS.filter((s) => s.ruler === a.planet || s.modernRuler === a.planet);
      return `Gắn với hành tinh ${esc(planetVi(a.planet))}, hành tinh cai quản ${signs
        .map((s) => `<a href="${signHref(s, depth)}">${esc(s.vi)}</a>`)
        .join(', ')}`;
    }
    return `Gắn với nguyên tố ${esc(ELEMENT_NAMES[a.element].vi)}`;
  }
  if (a.type === 'decan') {
    const s = signById(a.sign);
    const [from, to] = decanRanges(s)[a.decan - 1];
    return `Decan ${a.decan} của cung <a href="${signHref(s, depth)}">${esc(s.vi)}</a> (khoảng ${fmtDay(from)} – ${fmtDay(to)}), hành tinh ${esc(planetVi(a.planet))}`;
  }
  if (a.type === 'court') {
    const s = signById(a.sign);
    return `Thường gắn với cung <a href="${signHref(s, depth)}">${esc(s.vi)}</a> (quy ước đơn giản hóa)`;
  }
  return `Gốc rễ của nguyên tố ${esc(ELEMENT_NAMES[c.element].vi)}, không gắn với cung cụ thể`;
}

// ---------- Trang lá bài ----------
function cardPage(c) {
  const depth = 1;
  const prev = DECK[(c.index + 77) % 78];
  const next = DECK[(c.index + 1) % 78];
  const isMajor = c.arcana === 'major';
  const group = isMajor ? 'Ẩn Chính (Major Arcana)' : `Ẩn Phụ · Chất ${SUITS[c.suit].vi} (${SUITS[c.suit].en})`;
  const facts = [
    ['Nhóm', group],
    [isMajor ? 'Số' : 'Hạng', isMajor ? `${c.number} (${c.label})` : esc(c.label)],
    ['Nguyên tố', ELEMENT_NAMES[c.element].vi],
    ['Chiêm tinh', astroText(c, depth)],
  ];
  const related = isMajor
    ? ''
    : `<section class="panel"><h2>Về chất ${esc(SUITS[c.suit].vi)} và hạng ${esc(c.label)}</h2>
<p>${esc(SUIT_INTRO[c.suit])}</p>
<p>${esc(RANK_MEANING[c.number])}</p>
<p><a href="index.html#${c.suit}">Xem cả 14 lá ${esc(SUITS[c.suit].vi)}</a></p></section>`;
  const majorBits = isMajor
    ? `<section class="panel"><h2>Hình ảnh trên lá bài</h2><p>${esc(c.extra.image)}</p></section>
<section class="panel"><h2>Trong hành trình của Chàng Khờ</h2><p>${esc(c.extra.journey)}</p></section>`
    : '';
  const body = `${crumbs([['Trang chủ', '../index.html'], ['78 lá Tarot', 'index.html'], [c.name.vi]])}
<article class="card-page">
  <div class="card-head">
    ${cardTile(c, depth, { big: true })}
    <div>
      <h1>${esc(c.name.vi)} <span class="en">${esc(c.name.en)}</span></h1>
      <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <h2 class="h-small">Từ khóa</h2>
      ${kw(c.keywords.vi)}
      <p class="en-kw" lang="en">${esc(c.keywords.en.join(' · '))}</p>
    </div>
  </div>
  <div class="grid-2">
    <section class="panel upright"><h2>Ý nghĩa xuôi</h2><p>${esc(c.upright.vi)}</p></section>
    <section class="panel reversed"><h2>Ý nghĩa ngược</h2><p>${esc(c.reversed.vi)}</p></section>
  </div>
  <div class="grid-3">
    <section class="panel"><h2>Tình yêu</h2><p>${esc(c.extra.love)}</p></section>
    <section class="panel"><h2>Công việc &amp; tiền bạc</h2><p>${esc(c.extra.work)}</p></section>
    <section class="panel advice"><h2>Lời khuyên</h2><p>${esc(c.extra.advice)}</p></section>
  </div>
  ${majorBits}
  ${related}
  <nav class="pager" aria-label="Lá trước và lá sau">
    <a href="${prev.id}.html" rel="prev">← ${esc(prev.name.vi)}</a>
    <a href="${next.id}.html" rel="next">${esc(next.name.vi)} →</a>
  </nav>
</article>`;
  return layout({
    title: `${c.name.vi} (${c.name.en})`,
    description: `Ý nghĩa lá ${c.name.vi} (${c.name.en}) trong Tarot: xuôi, ngược, tình yêu, công việc và lời khuyên.`,
    depth, body, active: 'tarot', path: `tarot/${c.id}.html`,
  });
}

// ---------- Danh sách 78 lá ----------
function tarotIndex() {
  const depth = 1;
  const groups = [
    ['major', 'Ẩn Chính (Major Arcana)', '22 lá đánh số 0 đến 21, kể về những bài học lớn và bước ngoặt của cuộc đời, thường được gọi là hành trình của Chàng Khờ.'],
    ...SUIT_ORDER.map((s) => [s, `Chất ${SUITS[s].vi} (${SUITS[s].en})`, SUIT_INTRO[s]]),
  ];
  const body = `${crumbs([['Trang chủ', '../index.html'], ['78 lá Tarot']])}
<h1>78 lá bài Tarot</h1>
<p class="lead">Bộ Tarot gồm 22 lá Ẩn Chính và 56 lá Ẩn Phụ chia thành bốn chất. Chọn một lá để đọc ý nghĩa xuôi, ngược, trong tình yêu, công việc và lời khuyên. Nếu mới bắt đầu, hãy đọc <a href="huong-dan.html">hướng dẫn đọc bài</a>.</p>
<div class="toolbar" role="search">
  <label for="card-filter">Tìm lá bài</label>
  <input id="card-filter" type="search" placeholder="Tên lá hoặc từ khóa, ví dụ: tình yêu, Cups, Ẩn Sĩ" data-filter autocomplete="off">
  <div class="group-buttons" role="group" aria-label="Lọc theo nhóm">
    <button type="button" data-group-btn="all" aria-pressed="true">Tất cả</button>
    ${groups.map(([k, t]) => `<button type="button" data-group-btn="${k}" aria-pressed="false">${k === 'major' ? 'Ẩn Chính' : SUITS[k].vi}</button>`).join('\n    ')}
  </div>
  <button type="button" class="btn" data-random>Rút ngẫu nhiên một lá</button>
  <p class="filter-count" data-count aria-live="polite"></p>
</div>
${groups
  .map(([k, t, intro]) => {
    const cards = DECK.filter((c) => (k === 'major' ? c.arcana === 'major' : c.suit === k));
    return `<section class="group" id="${k}" data-section="${k}">
  <h2>${esc(t)}</h2>
  <p>${esc(intro)}</p>
  <div class="tiles">
${cards.map((c) => cardTile(c, depth)).join('\n')}
  </div>
</section>`;
  })
  .join('\n')}`;
  return layout({ title: '78 lá bài Tarot', description: 'Danh sách đầy đủ 78 lá bài Tarot với ý nghĩa xuôi, ngược, tình yêu, công việc, bằng tiếng Việt.', depth, body, active: 'tarot', path: 'tarot/index.html' });
}

// ---------- Hướng dẫn ----------
function guidePage() {
  const depth = 1;
  const r = (id) => cardHref(cardById(id), depth);
  const body = `${crumbs([['Trang chủ', '../index.html'], ['Hướng dẫn đọc bài']])}
<h1>Hướng dẫn đọc bài Tarot</h1>
<p class="lead">Tarot là một bộ 78 lá bài giàu hình ảnh, được dùng để suy ngẫm về một câu hỏi hoặc một giai đoạn trong cuộc sống. Mỗi lá là một câu chuyện nhỏ; khi đặt cạnh nhau, chúng giúp bạn nhìn vấn đề từ nhiều góc độ.</p>

<section class="panel"><h2>Cấu trúc bộ bài</h2>
<ul>
<li><strong>22 lá Ẩn Chính</strong> (Major Arcana), đánh số 0 đến 21, từ <a href="${r('the-fool')}">Chàng Khờ</a> đến <a href="${r('the-world')}">Thế Giới</a>. Chúng nói về những chủ đề lớn, những bước ngoặt và bài học quan trọng.</li>
<li><strong>56 lá Ẩn Phụ</strong> (Minor Arcana), chia thành bốn chất: Gậy, Cốc, Kiếm và Tiền. Mỗi chất có 10 lá số (Át đến 10) và 4 lá triều đình (Tiểu Đồng, Hiệp Sĩ, Hoàng Hậu, Vua). Chúng nói về những tình huống hằng ngày.</li>
</ul></section>

<section class="panel"><h2>Bốn chất và bốn nguyên tố</h2>
<div class="table-wrap"><table>
<thead><tr><th scope="col">Chất</th><th scope="col">Nguyên tố</th><th scope="col">Lĩnh vực</th><th scope="col">Cung tương ứng</th></tr></thead>
<tbody>
${SUIT_ORDER.map((s) => {
  const el = SUITS[s].element;
  const signs = SIGNS.filter((x) => x.element === el);
  return `<tr><td><a href="index.html#${s}">${esc(SUITS[s].vi)}</a> (${SUITS[s].en})</td><td>${ELEMENT_NAMES[el].vi}</td><td>${esc(SUITS[s].domain.vi)}</td><td>${signs.map((x) => `<a href="${signHref(x, depth)}">${esc(x.vi)}</a>`).join(', ')}</td></tr>`;
}).join('\n')}
</tbody></table></div></section>

<section class="panel"><h2>Ý nghĩa các con số</h2>
<dl class="numbers">
${Object.entries(RANK_MEANING).map(([n, t]) => `<div><dt>${n <= 10 ? (n === '1' ? 'Át' : n) : ['Tiểu Đồng', 'Hiệp Sĩ', 'Hoàng Hậu', 'Vua'][n - 11]}</dt><dd>${esc(t)}</dd></div>`).join('\n')}
</dl></section>

<section class="panel"><h2>Lá xuôi và lá ngược</h2>
<p>Khi rút bài, một lá có thể nằm xuôi hoặc lộn ngược. Lá xuôi thể hiện năng lượng của lá một cách trọn vẹn. Lá ngược thường cho thấy năng lượng đó đang bị chặn lại, bị đẩy quá mức, hoặc đang diễn ra ở bên trong hơn là bên ngoài. Nhiều người đọc bài không dùng lá ngược; bạn có thể chọn cách nào phù hợp với mình.</p></section>

<section class="panel"><h2>Các cách trải bài phổ biến</h2>
<ul>
<li><strong>Một lá:</strong> rút một lá cho câu hỏi trong ngày. Đơn giản và dễ luyện tập.</li>
<li><strong>Ba lá:</strong> Quá khứ, Hiện tại, Tương lai; hoặc Tình huống, Thử thách, Lời khuyên.</li>
<li><strong>Thập tự Celtic (10 lá):</strong> trải bài kinh điển để nhìn sâu vào một vấn đề, gồm hiện tại, trở ngại, nền tảng, quá khứ, mục tiêu, tương lai gần, bản thân, môi trường, hy vọng và nỗi sợ, kết quả.</li>
<li><strong>12 Nhà Hoàng đạo (12 lá):</strong> mỗi lá ứng với một lĩnh vực trong cuộc sống, từ bản thân, tiền bạc, giao tiếp đến gia đình, tình yêu, công việc.</li>
</ul></section>

<section class="panel"><h2>Các bước đọc một lượt bài</h2>
<ol>
<li>Viết ra câu hỏi cụ thể. Câu hỏi mở như "Mình cần biết gì về…" thường hữu ích hơn câu hỏi có hoặc không.</li>
<li>Xáo bài trong lúc nghĩ về câu hỏi, rồi rút số lá theo cách trải đã chọn.</li>
<li>Nhìn tổng thể trước: có nhiều lá Ẩn Chính không? Chất nào chiếm ưu thế? Có nhiều lá ngược không?</li>
<li>Đọc từng lá theo vị trí của nó, rồi nối các lá thành một câu chuyện.</li>
<li>Kết thúc bằng một hành động nhỏ bạn có thể làm, dựa trên lời khuyên của lượt bài.</li>
</ol></section>

<section class="panel"><h2>Tarot và chiêm tinh</h2>
<p>Theo hệ thống của Golden Dawn, mỗi lá Ẩn Chính gắn với một cung Hoàng đạo, một hành tinh hoặc một nguyên tố; các lá số 2 đến 10 của Ẩn Phụ gắn với từng decan (khoảng 10 ngày) của các cung. Vì vậy mỗi <a href="${rel(depth)}cung-hoang-dao/index.html">cung Hoàng đạo</a> đều có những lá bài tương ứng, và mỗi trang lá bài đều ghi tương ứng chiêm tinh của nó.</p></section>`;
  return layout({ title: 'Hướng dẫn đọc bài Tarot', description: 'Cấu trúc bộ bài Tarot, bốn chất, ý nghĩa các con số, lá ngược, các cách trải bài và cách đọc một lượt bài.', depth, body, active: 'guide', path: 'tarot/huong-dan.html' });
}

// ---------- Trang cung ----------
function signPage(s) {
  const depth = 1;
  const c = SIGN_CONTENT[s.id];
  const { major, rulers, decans, court } = cardsForSign(s);
  const ranges = decanRanges(s);
  const compat = SIGNS.filter((o) => o !== s)
    .map((o) => ({ o, ...compatibility(s, o) }))
    .sort((a, b) => b.score - a.score || a.o.index - b.o.index);
  const best = compat.slice(0, 3);
  const hard = compat.slice(-2).reverse();
  const opposite = SIGNS[(s.index + 6) % 12];
  const rulerText = s.ruler === s.modernRuler ? planetVi(s.ruler) : `${planetVi(s.ruler)} (cổ điển), ${planetVi(s.modernRuler)} (hiện đại)`;
  const prev = SIGNS[(s.index + 11) % 12];
  const next = SIGNS[(s.index + 1) % 12];
  const mini = (card, note) => `<li><a class="mini ${ELEMENT_CLASS[card.element]}" href="${cardHref(card, depth)}">${icon(card.arcana === 'major' ? 'major' : card.suit, 'mini-icon')}<span><strong>${esc(card.name.vi)}</strong><br><small>${note}</small></span></a></li>`;
  const compatRow = (x) => `<li><a href="${x.o.id}.html">${esc(x.o.vi)} ${x.o.symbol}&#xFE0E;</a> <span class="score" style="--score:${x.score}">${x.score}/100</span> <small>${esc(x.aspect.name)}, ${esc(RELATION_TEXT[x.relation].name.toLowerCase())}</small></li>`;
  const body = `${crumbs([['Trang chủ', '../index.html'], ['12 cung Hoàng đạo', 'index.html'], [s.vi]])}
<article class="sign-page">
  <div class="sign-head ${ELEMENT_CLASS[s.element]}">
    <span class="sign-glyph big" aria-hidden="true">${s.symbol}&#xFE0E;</span>
    <div>
      <h1>${esc(s.vi)} <span class="en">${esc(s.en)}</span></h1>
      <p class="dates">${fmtDay(s.start)} – ${fmtDay(s.end)}</p>
      <dl class="facts">
        <div><dt>Biểu tượng</dt><dd>${esc(c.symbol)}</dd></div>
        <div><dt>Nguyên tố</dt><dd>${ELEMENT_NAMES[s.element].vi}</dd></div>
        <div><dt>Tính chất</dt><dd>${esc(MODALITY_NAMES[s.modality].vi)}</dd></div>
        <div><dt>Hành tinh cai quản</dt><dd>${esc(rulerText)}</dd></div>
        <div><dt>Cung đối diện</dt><dd><a href="${opposite.id}.html">${esc(opposite.vi)}</a></dd></div>
      </dl>
      ${kw(s.traits.vi)}
    </div>
  </div>
  <p class="lead">${esc(c.overview)}</p>
  <div class="grid-2">
    <section class="panel upright"><h2>Điểm mạnh</h2><ul>${c.strengths.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
    <section class="panel reversed"><h2>Điểm cần lưu ý</h2><ul>${c.weaknesses.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
  </div>
  <div class="grid-2">
    <section class="panel"><h2>Tình yêu</h2><p>${esc(c.love)}</p></section>
    <section class="panel"><h2>Công việc</h2><p>${esc(c.work)}</p><h3 class="h-small">Lĩnh vực phù hợp</h3>${kw(c.careers)}</section>
  </div>
  <section class="panel advice"><h2>Lời khuyên</h2><p>${esc(c.advice)}</p></section>

  <section class="panel"><h2>Ba decan của ${esc(s.vi)}</h2>
  <p>Mỗi cung được chia thành ba phần khoảng 10 ngày, gọi là decan. Mỗi decan có một hành tinh phụ trợ và một lá Ẩn Phụ tương ứng.</p>
  <div class="table-wrap"><table>
  <thead><tr><th scope="col">Decan</th><th scope="col">Ngày (khoảng)</th><th scope="col">Hành tinh</th><th scope="col">Lá bài</th></tr></thead>
  <tbody>${decans.map((d, i) => `<tr><td>${i + 1}</td><td>${fmtDay(ranges[i][0])} – ${fmtDay(ranges[i][1])}</td><td>${planetVi(d.astro.planet)}</td><td><a href="${cardHref(d, depth)}">${esc(d.name.vi)}</a></td></tr>`).join('')}</tbody>
  </table></div>
  <p class="note">Ranh giới giữa các cung có thể lệch một ngày tùy năm và giờ sinh.</p></section>

  <section class="panel"><h2>Lá bài Tarot của ${esc(s.vi)}</h2>
  <ul class="mini-list">
    ${mini(major, 'Lá Ẩn Chính của cung')}
    ${rulers.map((x) => mini(x.card, `Lá của ${planetVi(x.planet)}, hành tinh cai quản`)).join('\n    ')}
    ${decans.map((d) => mini(d, `Decan ${d.astro.decan}`)).join('\n    ')}
    ${court.map((d) => mini(d, 'Lá triều đình (quy ước đơn giản hóa)')).join('\n    ')}
  </ul></section>

  <section class="panel"><h2>Độ hợp với các cung khác</h2>
  <div class="grid-2">
    <div><h3 class="h-small">Hợp nhất</h3><ul class="compat-list">${best.map(compatRow).join('')}</ul></div>
    <div><h3 class="h-small">Cần nhiều thấu hiểu</h3><ul class="compat-list">${hard.map(compatRow).join('')}</ul></div>
  </div>
  <p><a href="tuong-hop.html?a=${s.id}">Xem bảng độ hợp đầy đủ</a></p></section>

  <nav class="pager" aria-label="Cung trước và cung sau">
    <a href="${prev.id}.html" rel="prev">← ${esc(prev.vi)}</a>
    <a href="${next.id}.html" rel="next">${esc(next.vi)} →</a>
  </nav>
</article>`;
  return layout({
    title: `Cung ${s.vi} (${s.en})`,
    description: `Cung ${s.vi} (${fmtDay(s.start)} – ${fmtDay(s.end)}): tính cách, tình yêu, công việc, độ hợp và lá bài Tarot tương ứng.`,
    depth, body, active: 'zodiac', path: `cung-hoang-dao/${s.id}.html`,
  });
}

// ---------- Danh sách 12 cung ----------
function zodiacIndex() {
  const depth = 1;
  const body = `${crumbs([['Trang chủ', '../index.html'], ['12 cung Hoàng đạo']])}
<h1>12 cung Hoàng đạo</h1>
<p class="lead">Cung Hoàng đạo (cung Mặt Trời) được xác định theo ngày sinh, dựa trên vị trí của Mặt Trời trên vòng Hoàng đạo. Mỗi cung mang một nguyên tố, một tính chất và một hành tinh cai quản, từ đó tạo nên những nét tính cách đặc trưng.</p>
${signFinder(depth)}
<div class="sign-grid">
${SIGNS.map((s) => signTile(s, depth)).join('\n')}
</div>
<section class="panel"><h2>Bốn nguyên tố</h2>
<ul>${Object.values(ELEMENT_INTRO).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>
<section class="panel"><h2>Ba tính chất</h2>
<ul>${Object.values(MODALITY_INTRO).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>
<section class="panel"><h2>Bảng tóm tắt</h2>
<div class="table-wrap"><table>
<thead><tr><th scope="col">Cung</th><th scope="col">Ngày</th><th scope="col">Nguyên tố</th><th scope="col">Tính chất</th><th scope="col">Hành tinh</th><th scope="col">Lá Ẩn Chính</th></tr></thead>
<tbody>
${SIGNS.map((s) => {
  const { major } = cardsForSign(s);
  const ruler = s.ruler === s.modernRuler ? planetVi(s.ruler) : `${planetVi(s.ruler)} / ${planetVi(s.modernRuler)}`;
  return `<tr><td><a href="${s.id}.html">${s.symbol}&#xFE0E; ${esc(s.vi)}</a></td><td>${fmtDay(s.start)} – ${fmtDay(s.end)}</td><td>${ELEMENT_NAMES[s.element].vi}</td><td>${esc(MODALITY_NAMES[s.modality].vi.split(' (')[0])}</td><td>${esc(ruler)}</td><td><a href="${cardHref(major, depth)}">${esc(major.name.vi)}</a></td></tr>`;
}).join('\n')}
</tbody></table></div></section>`;
  return layout({ title: '12 cung Hoàng đạo', description: '12 cung Hoàng đạo: ngày sinh, nguyên tố, tính chất, hành tinh cai quản, tính cách và lá bài Tarot tương ứng.', depth, body, active: 'zodiac', path: 'cung-hoang-dao/index.html' });
}

function signFinder(depth) {
  const data = SIGNS.map((s) => ({ id: s.id, vi: s.vi, symbol: s.symbol, start: s.start, end: s.end, href: signHref(s, depth) }));
  return `<form class="finder" data-finder>
  <h2 class="h-small">Bạn thuộc cung nào?</h2>
  <div class="finder-row">
    <label>Ngày <select name="day" required>${Array.from({ length: 31 }, (_, i) => `<option>${i + 1}</option>`).join('')}</select></label>
    <label>Tháng <select name="month" required>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Tháng ${i + 1}</option>`).join('')}</select></label>
    <button type="submit" class="btn">Xem cung</button>
  </div>
  <p class="finder-result" data-finder-result aria-live="polite"></p>
  <script type="application/json" data-signs>${json(data)}</script>
</form>`;
}

// ---------- Trang độ hợp ----------
function compatPage() {
  const depth = 1;
  const matrix = SIGNS.map((a) => SIGNS.map((b) => compatibility(a, b)));
  const data = {
    signs: SIGNS.map((s) => ({ id: s.id, vi: s.vi.split(' (')[0], symbol: s.symbol, element: ELEMENT_NAMES[s.element].vi })),
    matrix: matrix.map((row) => row.map((x) => [x.score, x.distance, x.relation, x.sameRuler ? 1 : 0])),
    aspects: ASPECTS.map((a) => ({ name: a.name, text: a.text })),
    relations: RELATION_TEXT,
  };
  const options = SIGNS.map((s) => `<option value="${s.id}">${esc(s.vi)}</option>`).join('');
  const body = `${crumbs([['Trang chủ', '../index.html'], ['12 cung Hoàng đạo', 'index.html'], ['Độ hợp']])}
<h1>Độ hợp giữa các cung Hoàng đạo</h1>
<p class="lead">Chọn hai cung để xem mức độ hòa hợp theo chiêm tinh truyền thống. Đây chỉ là cung Mặt Trời; một lá số đầy đủ còn nhiều yếu tố khác, và mọi mối quan hệ đều phụ thuộc vào chính hai người.</p>
<form class="compat-form" data-compat>
  <label>Cung thứ nhất <select name="a">${options}</select></label>
  <label>Cung thứ hai <select name="b">${options}</select></label>
  <div class="compat-result" data-compat-result aria-live="polite"></div>
  <script type="application/json" data-compat-data>${json(data)}</script>
</form>
<section class="panel"><h2>Bảng điểm 12 × 12</h2>
<div class="table-wrap"><table class="matrix">
<thead><tr><th scope="col"><span class="sr">Cung</span></th>${SIGNS.map((s) => `<th scope="col" title="${esc(s.vi)}"><a href="${s.id}.html">${s.symbol}&#xFE0E;</a></th>`).join('')}</tr></thead>
<tbody>
${SIGNS.map((a, i) => `<tr><th scope="row"><a href="${a.id}.html">${a.symbol}&#xFE0E; ${esc(a.vi.split(' (')[0])}</a></th>${matrix[i].map((x, j) => `<td class="lvl-${Math.floor(x.score / 20)}" title="${esc(a.vi)} và ${esc(SIGNS[j].vi)}: ${x.score}/100">${x.score}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div></section>
<section class="panel"><h2>Cách tính</h2>
<p>Điểm dựa trên góc chiếu giữa hai cung trên vòng Hoàng đạo, cộng 5 điểm nếu hai cung có chung hành tinh cai quản và 5 điểm nếu cùng tính chất (Khởi xướng, Kiên định hoặc Linh hoạt).</p>
<dl class="numbers">${ASPECTS.map((a) => `<div><dt>${esc(a.name)}: ${a.score}</dt><dd>${esc(a.text)}</dd></div>`).join('')}</dl></section>`;
  return layout({ title: 'Độ hợp giữa các cung', description: 'Xem độ hợp giữa 12 cung Hoàng đạo theo góc chiếu và nguyên tố, kèm bảng điểm 12 × 12.', depth, body, active: 'compat', path: 'cung-hoang-dao/tuong-hop.html' });
}

// ---------- Trang chủ ----------
function homePage() {
  const depth = 0;
  const app = readFileSync(join(ROOT, 'templates/trai-bai.tmpl'), 'utf8');
  const body = `<div id="app">
${app}</div>
<div id="zodiac">
<section><h2 data-t="zt">12 cung Hoàng đạo</h2><p data-t="zn">Chọn một cung để đọc tính cách, tình yêu, công việc và các lá Tarot tương ứng.</p>
${signFinder(depth)}
<div class="sign-grid">
${SIGNS.map((s) => signTile(s, depth)).join('\n')}
</div></section>
<section class="grid-2" id="intro">
  <div class="panel"><h2>Mới làm quen với Tarot?</h2><p>Tìm hiểu cấu trúc bộ bài, bốn chất, ý nghĩa các con số và cách đọc một lượt bài trong <a href="tarot/huong-dan.html">hướng dẫn đọc bài</a>.</p></div>
  <div class="panel"><h2>Hai cung có hợp nhau?</h2><p>Xem <a href="cung-hoang-dao/tuong-hop.html">bảng độ hợp</a> giữa 12 cung theo góc chiếu và nguyên tố.</p></div>
</section>
</div>`;
  const head = '\n<link rel="stylesheet" href="assets/reading.css">' + LANGS.map((l) => `\n<link rel="alternate" hreflang="${l}" href="${SITE_URL}?lang=${l}">`).join('');
  const foot = '\n<script>window.TAROT = {};</script>' + LANGS.map((l) => `\n<script src="assets/lang/${l}.js"></script>`).join('') + '\n<script src="assets/lang/chi-tiet.js"></script>\n<script src="assets/reading.js"></script>';
  return layout({ title: 'Giải bài Tarot', description: 'Rút bài và giải bài Tarot chi tiết bằng 7 ngôn ngữ, tra cứu 78 lá và 12 cung Hoàng đạo.', depth, body, active: 'home', head, foot });
}

/** Luận giải mở rộng cho ứng dụng trải bài, lấy từ data/ (bản đầy đủ nhất là tiếng Việt). */
async function detailData() {
  const { home, detail: other } = await appExtras();
  const detail = { vi: {}, ...other };
  for (const c of DECK) {
    const { image, journey, love, work, advice } = c.extra;
    detail.vi[c.id] = { upright: c.upright.vi, reversed: c.reversed.vi, love, work, advice, image, journey };
    Object.assign(detail.en[c.id], { upright: c.upright.en, reversed: c.reversed.en });
  }
  return `// Tạo bởi scripts/build.mjs, đừng sửa trực tiếp.\nTAROT.detail = ${JSON.stringify(detail)};\nTAROT.home = ${JSON.stringify(home)};\n`;
}

// ---------- Ghi ra đĩa ----------
function write(path, html) {
  const full = join(ROOT, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html);
}

rmSync(join(ROOT, 'tarot'), { recursive: true, force: true });
rmSync(join(ROOT, 'cung-hoang-dao'), { recursive: true, force: true });
write('index.html', homePage());
write('assets/lang/chi-tiet.js', await detailData());
write('tarot/index.html', tarotIndex());
write('tarot/huong-dan.html', guidePage());
for (const c of DECK) write(`tarot/${c.id}.html`, cardPage(c));
write('cung-hoang-dao/index.html', zodiacIndex());
write('cung-hoang-dao/tuong-hop.html', compatPage());
for (const s of SIGNS) write(`cung-hoang-dao/${s.id}.html`, signPage(s));
for (const l of LANGS) if (l !== 'vi') rmSync(join(ROOT, l), { recursive: true, force: true });
const translated = await buildTranslations(write, { icon, ELEMENT_CLASS });
console.log(`Đã tạo ${3 + DECK.length + 2 + SIGNS.length} trang tiếng Việt và ${translated} trang dịch.`);
