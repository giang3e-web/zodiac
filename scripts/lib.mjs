// Dữ liệu và thuật toán dùng chung cho bộ tạo trang (scripts/build.mjs) và bộ kiểm tra.
import { MAJORS } from '../data/majors.js';
import { SUITS, RANKS, MINOR_TEXT } from '../data/minors.js';
import { SIGNS, PLANETS, ELEMENT_NAMES, MODALITY_NAMES } from '../data/zodiac.js';
import { MAJOR_EXTRA, MINOR_EXTRA, RANK_MEANING, SUIT_INTRO } from '../data/card-extra.js';
import { SIGN_CONTENT, ELEMENT_INTRO, MODALITY_INTRO } from '../data/sign-content.js';

export { SUITS, RANKS, SIGNS, PLANETS, ELEMENT_NAMES, MODALITY_NAMES };
export { MAJOR_EXTRA, MINOR_EXTRA, RANK_MEANING, SUIT_INTRO, SIGN_CONTENT, ELEMENT_INTRO, MODALITY_INTRO };

export const SUIT_ORDER = ['wands', 'cups', 'swords', 'pentacles'];

// Hành tinh cai quản từng decan của lá 2–10 (hệ Golden Dawn / Chaldean). Thứ tự: lá 2 → 10.
const DECAN_PLANETS = {
  wands: ['mars', 'sun', 'venus', 'saturn', 'jupiter', 'mars', 'mercury', 'moon', 'saturn'],
  cups: ['venus', 'mercury', 'moon', 'mars', 'sun', 'venus', 'saturn', 'jupiter', 'mars'],
  swords: ['moon', 'saturn', 'jupiter', 'venus', 'mercury', 'moon', 'jupiter', 'mars', 'sun'],
  pentacles: ['jupiter', 'mars', 'sun', 'mercury', 'moon', 'saturn', 'sun', 'venus', 'mercury'],
};
const MODALITY_BY_GROUP = ['cardinal', 'fixed', 'mutable'];

// Lá Ẩn Chính của từng hành tinh. Bảy hành tinh cổ điển theo Golden Dawn;
// ba hành tinh hiện đại theo quy ước phổ biến về sau (Khí, Nước, Lửa).
export const PLANET_MAJOR = {
  mercury: 'the-magician', moon: 'the-high-priestess', venus: 'the-empress', jupiter: 'wheel-of-fortune',
  mars: 'the-tower', sun: 'the-sun', saturn: 'the-world',
  uranus: 'the-fool', neptune: 'the-hanged-man', pluto: 'judgement',
};

export function signFor(element, modality) {
  return SIGNS.find((s) => s.element === element && s.modality === modality);
}

function minorAstro(suit, rank) {
  const element = SUITS[suit].element;
  if (rank >= 2 && rank <= 10) {
    const group = Math.floor((rank - 2) / 3);
    const decan = ((rank - 2) % 3) + 1;
    const sign = signFor(element, MODALITY_BY_GROUP[group]);
    return { type: 'decan', sign: sign.id, planet: DECAN_PLANETS[suit][rank - 2], decan };
  }
  // Quy ước đơn giản hóa cho lá triều đình: Hoàng Hậu → cung Khởi xướng, Vua → Kiên định, Hiệp Sĩ → Linh hoạt.
  const courtModality = { 13: 'cardinal', 14: 'fixed', 12: 'mutable' }[rank];
  if (courtModality) return { type: 'court', sign: signFor(element, courtModality).id, planet: null, decan: null };
  return { type: 'element', sign: null, planet: null, decan: null };
}

const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

function buildDeck() {
  const deck = [];
  for (const m of MAJORS) {
    let element = m.astro.id;
    let sign = null;
    let planet = null;
    if (m.astro.type === 'sign') {
      sign = m.astro.id;
      element = SIGNS.find((s) => s.id === sign).element;
    } else if (m.astro.type === 'planet') {
      planet = m.astro.id;
      element = PLANETS[planet].element;
    }
    deck.push({
      index: deck.length, id: m.id, arcana: 'major', number: m.number, label: ROMAN[m.number],
      suit: null, name: { vi: m.vi, en: m.en }, element,
      astro: { type: m.astro.type, sign, planet, element: m.astro.type === 'element' ? m.astro.id : null },
      keywords: m.keywords, upright: m.upright, reversed: m.reversed, extra: MAJOR_EXTRA[m.id],
    });
  }
  for (const suit of SUIT_ORDER) {
    for (const row of MINOR_TEXT[suit]) {
      const [rank, kwVi, kwEn, upVi, upEn, revVi, revEn] = row;
      const r = RANKS[rank];
      const [love, work, advice] = MINOR_EXTRA[suit][rank - 1];
      deck.push({
        index: deck.length, id: `${r.id}-of-${suit}`, arcana: 'minor', number: rank,
        label: rank === 1 ? 'A' : rank <= 10 ? String(rank) : r.vi,
        suit, court: rank >= 11, name: { vi: `${r.vi} ${SUITS[suit].vi}`, en: `${r.en} of ${SUITS[suit].en}` },
        element: SUITS[suit].element, astro: minorAstro(suit, rank),
        keywords: { vi: kwVi, en: kwEn }, upright: { vi: upVi, en: upEn }, reversed: { vi: revVi, en: revEn },
        extra: { love, work, advice },
      });
    }
  }
  return deck;
}

export const DECK = buildDeck();
export const cardById = (id) => DECK.find((c) => c.id === id);
export const signById = (id) => SIGNS.find((s) => s.id === id);

/** Các lá bài gắn với một cung: lá Ẩn Chính, lá của hành tinh cai quản, 3 lá decan, lá triều đình. */
export function cardsForSign(sign) {
  const major = DECK.find((c) => c.arcana === 'major' && c.astro.sign === sign.id);
  const rulers = [...new Set([sign.ruler, sign.modernRuler])].map((p) => ({ planet: p, card: cardById(PLANET_MAJOR[p]) }));
  const decans = DECK.filter((c) => c.astro.type === 'decan' && c.astro.sign === sign.id).sort((a, b) => a.astro.decan - b.astro.decan);
  const court = DECK.filter((c) => c.astro.type === 'court' && c.astro.sign === sign.id);
  return { major, rulers, decans, court };
}

/** Chia khoảng ngày của cung thành 3 decan (ngày bắt đầu mỗi decan, dạng [tháng, ngày]). */
export function decanRanges(sign) {
  const year = 2001; // năm không nhuận, chỉ dùng để đếm ngày
  const start = Date.UTC(year, sign.start[0] - 1, sign.start[1]);
  let end = Date.UTC(year, sign.end[0] - 1, sign.end[1]);
  if (end < start) end = Date.UTC(year + 1, sign.end[0] - 1, sign.end[1]);
  const length = Math.round((end - start) / 86400000) + 1;
  const ranges = [];
  for (let d = 0; d < 3; d++) {
    const from = Math.ceil((d * length) / 3);
    const to = Math.ceil(((d + 1) * length) / 3) - 1;
    const f = new Date(start + from * 86400000);
    const t = new Date(start + to * 86400000);
    ranges.push([[f.getUTCMonth() + 1, f.getUTCDate()], [t.getUTCMonth() + 1, t.getUTCDate()]]);
  }
  return ranges;
}

export function elementRelation(a, b) {
  if (a === b) return 'same';
  const pair = [a, b].sort().join('-');
  if (pair === 'air-fire' || pair === 'earth-water') return 'friendly';
  if (pair === 'earth-fire' || pair === 'air-water') return 'neutral';
  return 'opposed';
}

export const RELATION_TEXT = {
  same: { name: 'Cùng nguyên tố', text: 'Hai người hiểu nhau rất nhanh vì có cùng cách cảm nhận thế giới, nhưng cũng dễ khuếch đại điểm yếu của nhau.' },
  friendly: { name: 'Nguyên tố hỗ trợ', text: 'Hai nguyên tố nuôi dưỡng nhau (Lửa cần Khí, Đất cần Nước), nên mối quan hệ thường tự nhiên và bổ trợ.' },
  neutral: { name: 'Nguyên tố trung tính', text: 'Hai nguyên tố không xung khắc nhưng cũng không tự nhiên hòa quyện; cần sự tò mò để hiểu nhau.' },
  opposed: { name: 'Nguyên tố đối lập', text: 'Hai cách sống rất khác nhau (Lửa và Nước, Khí và Đất). Mối quan hệ có thể thú vị nhưng cần nhiều thấu hiểu.' },
};

export const ASPECTS = [
  { name: 'Trùng tụ (cùng cung)', score: 80, text: 'Cùng một cung: như soi gương. Rất đồng điệu, nhưng dễ thiếu sự bổ sung.' },
  { name: 'Bán lục hợp (30°)', score: 50, text: 'Hai cung cạnh nhau: khác nguyên tố, khác nhịp, cần thời gian để quen.' },
  { name: 'Lục hợp (60°)', score: 75, text: 'Cách nhau hai cung: thân thiện, dễ trò chuyện, hỗ trợ nhau như bạn bè.' },
  { name: 'Vuông góc (90°)', score: 40, text: 'Cách nhau ba cung: nhiều ma sát và thử thách, nhưng cũng tạo động lực trưởng thành.' },
  { name: 'Tam hợp (120°)', score: 90, text: 'Cùng nguyên tố, cách nhau bốn cung: hòa hợp tự nhiên nhất trong chiêm tinh truyền thống.' },
  { name: 'Lệch góc (150°)', score: 35, text: 'Cách nhau năm cung: hai thế giới khó gặp nhau, cần điều chỉnh nhiều.' },
  { name: 'Xung chiếu (180°)', score: 60, text: 'Hai cung đối diện: hút nhau mạnh vì bù trừ cho nhau, nhưng dễ giằng co.' },
];

/** Điểm hợp 0–100 = điểm góc chiếu, +5 nếu cùng hành tinh cai quản, +5 nếu cùng tính chất (khác cung). */
export function compatibility(s1, s2) {
  const raw = Math.abs(s1.index - s2.index);
  const distance = Math.min(raw, 12 - raw);
  const aspect = ASPECTS[distance];
  let score = aspect.score;
  const sameRuler = s1 !== s2 && (s1.ruler === s2.ruler || s1.modernRuler === s2.modernRuler);
  if (sameRuler) score += 5;
  if (s1.modality === s2.modality && s1 !== s2) score += 5;
  score = Math.max(0, Math.min(100, score));
  return { distance, aspect, relation: elementRelation(s1.element, s2.element), sameRuler, score };
}

export const pad = (n) => String(n).padStart(2, '0');
export const fmtDay = ([m, d]) => `${pad(d)}/${pad(m)}`;
export const signName = (s) => s.vi;
