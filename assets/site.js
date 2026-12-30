// Tương tác nhỏ cho website: lọc lá bài, rút ngẫu nhiên, tìm cung theo ngày sinh, xem độ hợp.
// Là script thường (không phải module) để chạy được cả khi mở file trực tiếp trên máy.
(function () {
  'use strict';

  function norm(s) {
    return String(s).normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim();
  }
  function readJson(sel) {
    var el = document.querySelector(sel);
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (err) { return null; }
  }
  function md(m, d) { return m * 100 + d; }

  /** Tìm cung theo ngày và tháng. signs: [{start:[m,d], end:[m,d], ...}] */
  function signForDate(signs, month, day) {
    var x = md(month, day);
    for (var i = 0; i < signs.length; i++) {
      var a = md(signs[i].start[0], signs[i].start[1]);
      var b = md(signs[i].end[0], signs[i].end[1]);
      if (a <= b ? x >= a && x <= b : x >= a || x <= b) return signs[i];
    }
    return null;
  }
  function daysInMonth(m) { return [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }

  // ---- Lọc lá bài ----
  var filter = document.querySelector('[data-filter]');
  var tiles = Array.prototype.slice.call(document.querySelectorAll('[data-card]'));
  var groupBtns = Array.prototype.slice.call(document.querySelectorAll('[data-group-btn]'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  var count = document.querySelector('[data-count]');
  var activeGroup = 'all';

  function applyFilter() {
    var q = filter ? norm(filter.value) : '';
    var shown = 0;
    tiles.forEach(function (t) {
      // Khớp cụm từ ở đầu một từ, ví dụ "an si" khớp "Ẩn Sĩ" nhưng không khớp "than sinh".
      var text = ' ' + (t.getAttribute('data-search') || '');
      var okGroup = activeGroup === 'all' || t.getAttribute('data-group') === activeGroup;
      // Tiếng Trung, Nhật, Hàn, Ả Rập không tách từ như chữ Latinh nên khớp ở mọi vị trí.
      var okText = !q || text.indexOf((/[a-z0-9]/.test(q) ? ' ' : '') + q) !== -1;
      t.hidden = !(okGroup && okText);
      if (!t.hidden) shown++;
    });
    sections.forEach(function (s) {
      s.hidden = !s.querySelector('[data-card]:not([hidden])');
    });
    if (count) count.textContent = q || activeGroup !== 'all' ? (count.getAttribute('data-count-text') || 'Đang hiện {n} trên {t} lá.').replace('{n}', shown).replace('{t}', tiles.length) : '';
  }
  if (filter) filter.addEventListener('input', applyFilter);
  groupBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      activeGroup = b.getAttribute('data-group-btn');
      groupBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      applyFilter();
    });
  });

  // ---- Đổi ngôn ngữ ----
  var switcher = document.querySelector('[data-lang-switch]');
  if (switcher) switcher.addEventListener('change', function () {
    try { localStorage.setItem('tarot-lang', switcher.selectedOptions[0].lang); } catch (err) { /* không sao */ }
    window.location.href = switcher.value;
  });

  // ---- Rút ngẫu nhiên một lá ----
  var deck = readJson('[data-deck]');
  if (!deck) deck = tiles.map(function (t) { return { h: t.getAttribute('href') }; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-random]'), function (btn) {
    btn.addEventListener('click', function () {
      if (!deck.length) return;
      var buf = new Uint32Array(1);
      (window.crypto || window.msCrypto).getRandomValues(buf);
      window.location.href = deck[buf[0] % deck.length].h;
    });
  });

  // ---- Tìm cung theo ngày sinh ----
  var finder = document.querySelector('[data-finder]');
  if (finder) {
    var out = finder.querySelector('[data-finder-result]');
    finder.addEventListener('submit', function (e) {
      e.preventDefault();
      var signs = readJson('[data-signs]') || [];
      var day = Number(finder.elements.day.value);
      var month = Number(finder.elements.month.value);
      if (day > daysInMonth(month)) {
        out.textContent = finder.getAttribute('data-invalid') || 'Tháng ' + month + ' không có ngày ' + day + '.';
        return;
      }
      var s = signForDate(signs, month, day);
      out.textContent = '';
      if (!s) return;
      var parts = (finder.getAttribute('data-result') || 'Ngày ' + day + '/' + month + ' thuộc cung {s}.').split('{s}');
      out.appendChild(document.createTextNode(parts[0]));
      var a = document.createElement('a');
      a.href = s.href;
      a.textContent = s.vi + ' ' + s.symbol + '\uFE0E';
      out.appendChild(a);
      out.appendChild(document.createTextNode(parts[1] || ''));
    });
  }

  // ---- Độ hợp ----
  var compat = document.querySelector('[data-compat]');
  if (compat) {
    var data = readJson('[data-compat-data]');
    var res = compat.querySelector('[data-compat-result]');
    var params = new URLSearchParams(window.location.search);
    var ids = data.signs.map(function (s) { return s.id; });
    if (ids.indexOf(params.get('a')) !== -1) compat.elements.a.value = params.get('a');
    if (ids.indexOf(params.get('b')) !== -1) compat.elements.b.value = params.get('b');
    else compat.elements.b.value = ids[(ids.indexOf(compat.elements.a.value) + 4) % 12];
    var render = function () {
      var i = ids.indexOf(compat.elements.a.value);
      var j = ids.indexOf(compat.elements.b.value);
      var cell = data.matrix[i][j];
      var aspect = data.aspects[cell[1]];
      var relation = data.relations[cell[2]];
      var A = data.signs[i];
      var B = data.signs[j];
      res.innerHTML = '';
      var p1 = document.createElement('p');
      p1.className = 'big-score';
      p1.textContent = cell[0] + '/100';
      var p2 = document.createElement('p');
      var slots = { a: A.vi, ea: A.element, b: B.vi, eb: B.element, n: aspect.name, t: aspect.text };
      p2.textContent = (data.pair || '{a} ({ea}) và {b} ({eb}): {n}. {t}').replace(/\{(\w+)\}/g, function (m, k) { return slots[k]; });
      var p3 = document.createElement('p');
      p3.textContent = relation.name + ': ' + relation.text + (cell[3] ? ' ' + (data.same || 'Hai cung có chung hành tinh cai quản.') : '');
      res.appendChild(p1);
      res.appendChild(p2);
      res.appendChild(p3);
    };
    compat.addEventListener('change', render);
    render();
  }

  // Cho phép kiểm thử trong Node.
  if (typeof module !== 'undefined') module.exports = { norm: norm, signForDate: signForDate };
})();
