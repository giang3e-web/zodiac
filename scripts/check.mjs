#!/usr/bin/env node
// Kiểm tra website: liên kết nội bộ, thẻ HTML đóng mở, dữ liệu đủ, và mã tìm cung theo ngày.
// Chạy: node scripts/check.mjs
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { DECK, SIGNS, MAJOR_EXTRA, MINOR_EXTRA, SIGN_CONTENT, cardsForSign, decanRanges } from './lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const fail = (msg) => problems.push(msg);

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (f.startsWith('.') || f === 'node_modules') return [];
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// 1. Dữ liệu
if (DECK.length !== 78) fail(`Bộ bài có ${DECK.length} lá, cần 78.`);
if (new Set(DECK.map((c) => c.id)).size !== 78) fail('Có id lá bài bị trùng.');
for (const c of DECK) {
  for (const k of ['love', 'work', 'advice']) if (!c.extra?.[k]) fail(`Thiếu ${k} cho ${c.id}`);
  if (c.arcana === 'major' && (!c.extra.image || !c.extra.journey)) fail(`Thiếu hình ảnh/hành trình cho ${c.id}`);
}
if (Object.keys(MAJOR_EXTRA).length !== 22) fail('MAJOR_EXTRA cần đúng 22 lá.');
for (const s of Object.keys(MINOR_EXTRA)) if (MINOR_EXTRA[s].length !== 14) fail(`MINOR_EXTRA.${s} cần 14 lá.`);
for (const s of SIGNS) {
  const c = SIGN_CONTENT[s.id];
  if (!c) { fail(`Thiếu nội dung cho cung ${s.id}`); continue; }
  for (const k of ['symbol', 'overview', 'strengths', 'weaknesses', 'love', 'work', 'careers', 'advice']) if (!c[k] || !c[k].length) fail(`Cung ${s.id} thiếu ${k}`);
  const t = cardsForSign(s);
  if (!t.major || t.decans.length !== 3 || t.rulers.some((r) => !r.card)) fail(`Lá bài tương ứng của ${s.id} chưa đủ.`);
  const r = decanRanges(s);
  if (r[0][0][0] !== s.start[0] || r[0][0][1] !== s.start[1] || r[2][1][0] !== s.end[0] || r[2][1][1] !== s.end[1]) fail(`Decan của ${s.id} không khớp ngày của cung.`);
}

// 2. Trang HTML
const files = walk(ROOT).filter((f) => f.endsWith('.html'));
const VOID = new Set(['meta', 'link', 'br', 'img', 'input', 'hr', 'source', 'wbr', 'col', 'area', 'base', 'embed', 'track']);
let links = 0;
for (const file of files) {
  const name = relative(ROOT, file);
  const html = readFileSync(file, 'utf8');
  if (!html.startsWith('<!DOCTYPE html>')) fail(`${name}: thiếu DOCTYPE`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(`${name}: cần đúng một thẻ h1`);
  if (!/<title>[^<]+<\/title>/.test(html)) fail(`${name}: thiếu title`);
  // Kiểm tra đóng mở thẻ (bỏ qua nội dung trong <script>).
  const stripped = html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, '<script></script>').replace(/<!--[\s\S]*?-->/g, '');
  const stack = [];
  for (const m of stripped.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g)) {
    const tag = m[1].toLowerCase();
    if (VOID.has(tag) || m[0].startsWith('<!')) continue;
    if (tag === 'svg' || stack.at(-1) === 'svg') {
      // SVG: chỉ đếm thẻ svg; các phần tử con tự đóng.
      if (tag !== 'svg') continue;
    }
    if (m[0].endsWith('/>')) continue;
    if (m[0].startsWith('</')) {
      const top = stack.pop();
      if (top !== tag) { fail(`${name}: thẻ </${tag}> không khớp <${top}>`); break; }
    } else stack.push(tag);
  }
  if (stack.length) fail(`${name}: thẻ chưa đóng: ${stack.join(', ')}`);
  // Id trùng
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) fail(`${name}: id trùng ${dup.join(', ')}`);
  // Liên kết và tài nguyên nội bộ
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|#)/.test(url)) continue;
    const [pathPart, hash] = url.split('#');
    const clean = pathPart.split('?')[0];
    const target = join(dirname(file), clean);
    links++;
    if (!existsSync(target)) { fail(`${name}: liên kết hỏng ${url}`); continue; }
    if (hash && target.endsWith('.html')) {
      const t = readFileSync(target, 'utf8');
      if (!t.includes(`id="${hash}"`)) fail(`${name}: không có neo #${hash} trong ${clean}`);
    }
  }
  // JSON nhúng phải đọc được
  for (const m of html.matchAll(/<script type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { fail(`${name}: JSON nhúng lỗi`); }
  }
}
const expected = 1 + 1 + 2 + 78 + 2 + 12 + 6 * (78 + 12 + 2); // 6 ngôn ngữ dịch; trang chủ, trang trải bài, 2 trang Tarot chung, 78 lá, 2 trang cung chung, 12 cung
if (files.length !== expected) fail(`Có ${files.length} trang, cần ${expected}.`);

// 3. Mã JavaScript của trang: chạy với một DOM giả tối thiểu và thử tìm cung cho cả 366 ngày.
const code = readFileSync(join(ROOT, 'assets/site.js'), 'utf8');
const fakeDoc = { querySelector: () => null, querySelectorAll: () => [] };
const sandbox = { module: { exports: {} }, document: fakeDoc, window: { location: { search: '' } }, URLSearchParams };
vm.runInNewContext(code, sandbox);
const { signForDate } = sandbox.module.exports;
const days = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const seen = new Set();
for (let m = 1; m <= 12; m++) {
  for (let d = 1; d <= days[m - 1]; d++) {
    const s = signForDate(SIGNS, m, d);
    if (!s) fail(`Không tìm được cung cho ${d}/${m}`);
    else seen.add(s.id);
  }
}
const spot = [[3, 21, 'aries'], [4, 19, 'aries'], [12, 22, 'capricorn'], [1, 19, 'capricorn'], [1, 20, 'aquarius'], [2, 29, 'pisces'], [10, 23, 'scorpio']];
for (const [m, d, id] of spot) if (signForDate(SIGNS, m, d)?.id !== id) fail(`${d}/${m} phải là ${id}`);
if (seen.size !== 12) fail('Tìm cung theo ngày không phủ đủ 12 cung.');

if (problems.length) {
  console.error(problems.map((p) => '✗ ' + p).join('\n'));
  process.exit(1);
}
console.log(`✓ ${files.length} trang, ${links} liên kết nội bộ đều tồn tại, thẻ HTML đóng mở đúng, dữ liệu đủ 78 lá và 12 cung, tìm cung đúng cho 366 ngày.`);
