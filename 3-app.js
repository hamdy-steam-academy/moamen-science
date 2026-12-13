/* =========================================================
   مؤمن · علوم — تركيب الذرة ورموز العناصر
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- data ---------------- */
  var ELEMENTS = [
    { sym: 'C',  ar: 'كربون',    en: 'Carbon',    la: 'Carbo',       why: 'أول حرف من Carbon.' },
    { sym: 'N',  ar: 'نيتروجين', en: 'Nitrogen',  la: 'Nitrogenium', why: 'أول حرف من Nitrogenium.' },
    { sym: 'Cl', ar: 'كلور',     en: 'Chlorine',  la: 'Chlorum',     why: 'أول حرفين من Chlorum: C كابيتال و l small.' },
    { sym: 'Cr', ar: 'كروم',     en: 'Chromium',  la: 'Chromium',    why: 'أول حرفين من Chromium: C كابيتال و r small.' },
    { sym: 'Na', ar: 'صوديوم',   en: 'Sodium',    la: 'Natrium',     why: 'الاسم الإنجليزي Sodium، لكن الرمز من اللاتيني Natrium.' },
    { sym: 'K',  ar: 'بوتاسيوم', en: 'Potassium', la: 'Kalium',      why: 'الاسم الإنجليزي Potassium، لكن الرمز من اللاتيني Kalium.' },
    { sym: 'Cu', ar: 'نحاس',     en: 'Copper',    la: 'Cuprum',      why: 'الاسم الإنجليزي Copper، لكن الرمز من اللاتيني Cuprum.' },
    { sym: 'Fe', ar: 'حديد',     en: 'Iron',      la: 'Ferrum',      why: 'الاسم الإنجليزي Iron، لكن الرمز من اللاتيني Ferrum.' }
  ];

  function bySym(s) {
    for (var i = 0; i < ELEMENTS.length; i++) if (ELEMENTS[i].sym === s) return ELEMENTS[i];
    return null;
  }

  /* ---------------- storage ---------------- */
  var KEY = 'moamen.science.atom.v1';
  var S = {
    q1: [], q2: [],
    drills: { a: { done: 0, ok: 0 }, b: { done: 0, ok: 0 }, c: { done: 0, ok: 0 }, d: { done: 0, ok: 0 } },
    test: { done: false, score: 0, total: 12 }
  };

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && typeof raw === 'object') {
        S.q1 = raw.q1 || []; S.q2 = raw.q2 || [];
        S.drills = Object.assign(S.drills, raw.drills || {});
        S.test = Object.assign(S.test, raw.test || {});
      }
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }

  /* ---------------- dom helpers ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function ar(n) { // latin digits -> arabic-indic for display
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  /* ---------------- progress ---------------- */
  var STAGES = ['s1', 's2', 's3', 's4'];

  function stageFrac(id) {
    if (id === 's1') return Math.min(1, S.q1.length / 2);
    if (id === 's2') return Math.min(1, S.q2.length / 3);
    if (id === 's3') {
      var t = 0;
      ['a', 'b', 'c', 'd'].forEach(function (k) { t += Math.min(1, (S.drills[k].done || 0) / DRILL_LEN[k]); });
      return t / 4;
    }
    if (id === 's4') return S.test.done ? 1 : 0;
    return 0;
  }

  function progress() {
    var p = 0;
    STAGES.forEach(function (s) { p += stageFrac(s) / 4; });
    return p;
  }

  function paintProgress() {
    var p = Math.round(progress() * 100);
    var bar = $('#progBar'), txt = $('#progTxt');
    if (bar) bar.style.width = p + '%';
    if (txt) txt.textContent = ar(p) + '%';
    $$('#pathList .pitem').forEach(function (b) {
      var id = b.getAttribute('data-go');
      var f = stageFrac(id);
      b.classList.toggle('done', f >= 1);
      var n = $('.n', b);
      if (n) n.innerHTML = f >= 1 ? '✓' : n.getAttribute('data-i') || n.innerHTML;
    });
    $$('.bnav .nv').forEach(function (b) {
      var id = b.getAttribute('data-go');
      if (id === 's0') return;
      b.classList.toggle('done', stageFrac(id) >= 1);
    });
    var ca = $('#cntA'), cb = $('#cntB'), cc = $('#cntC'), cd = $('#cntD');
    if (ca) ca.textContent = ar(Math.min(S.drills.a.done, 8)) + '/٨';
    if (cb) cb.textContent = ar(Math.min(S.drills.b.done, 8)) + '/٨';
    if (cc) cc.textContent = ar(Math.min(S.drills.c.done, 8)) + '/٨';
    if (cd) cd.textContent = ar(Math.min(S.drills.d.done, 4)) + '/٤';
  }

  var DRILL_LEN = { a: 8, b: 8, c: 8, d: 4 };

  /* ---------------- routing ---------------- */
  var current = 's0';
  function show(id, opts) {
    if (!document.getElementById(id)) id = 's0';
    current = id;
    $$('.screen').forEach(function (s) { s.classList.toggle('on', s.id === id); });
    $$('.bnav .nv').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-go') === id); });
    if (!opts || !opts.noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
    paintProgress();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go]');
    if (!t) return;
    e.preventDefault();
    show(t.getAttribute('data-go'));
  });

  $('#brandHome').addEventListener('click', function (e) { e.preventDefault(); show('s0'); });

  /* reset */
  var resetArmed = false, resetTimer = null;
  $('#resetBtn').addEventListener('click', function () {
    var b = this;
    if (!resetArmed) {
      resetArmed = true;
      b.style.color = 'var(--bad)';
      b.style.borderColor = '#e2a9a3';
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(function () { resetArmed = false; b.style.color = ''; b.style.borderColor = ''; }, 2600);
      return;
    }
    resetArmed = false;
    b.style.color = ''; b.style.borderColor = '';
    try { localStorage.removeItem(KEY); } catch (e) {}
    S.q1 = []; S.q2 = [];
    S.drills = { a: { done: 0, ok: 0 }, b: { done: 0, ok: 0 }, c: { done: 0, ok: 0 }, d: { done: 0, ok: 0 } };
    S.test = { done: false, score: 0, total: 12 };
    location.reload();
  });

  /* ---------------- quiz engine ---------------- */
  function Quiz(cfg) {
    this.host = cfg.host;
    this.items = cfg.items;
    this.store = cfg.store || null;      // array reference to persist answers
    this.onDone = cfg.onDone || null;
    this.idx = cfg.start || 0;
    this.correct = 0;
    this.render();
  }

  Quiz.prototype.render = function () {
    var self = this, it = this.items[this.idx];
    var box = el('div', 'qbox');
    box.innerHTML =
      '<div class="qmeta"><span>سؤال ' + ar(this.idx + 1) + ' من ' + ar(this.items.length) + '</span>' +
      '<span class="streak" data-streak></span></div>' +
      '<div class="qtext">' + it.q + '</div>' +
      '<div class="opts" role="group"></div>' +
      '<div class="fb" data-fb></div>' +
      '<div class="qfoot"><button class="btn sm" data-next disabled>التالي ›</button></div>';

    var opts = $('.opts', box);
    it.opts.forEach(function (o, i) {
      var b = el('button', 'opt');
      b.type = 'button';
      b.innerHTML = '<span class="k">' + ar(i + 1) + '</span><span class="v">' + o.t + '</span>';
      b.addEventListener('click', function () { self.answer(i, box); });
      opts.appendChild(b);
    });

    this.host.innerHTML = '';
    this.host.appendChild(box);

    $('[data-next]', box).addEventListener('click', function () {
      self.idx++;
      if (self.idx >= self.items.length) { self.finish(); return; }
      self.render();
    });
  };

  Quiz.prototype.answer = function (i, box) {
    var it = this.items[this.idx];
    var btns = $$('.opt', box);
    var ok = (i === it.correct);
    btns.forEach(function (b, k) {
      b.disabled = true;
      if (k === it.correct) b.classList.add('correct');
      else if (k === i) b.classList.add('wrong');
      else b.classList.add('dim');
    });
    var fb = $('[data-fb]', box);
    fb.classList.add('on', ok ? 'ok' : 'no');
    fb.innerHTML = '<span class="lbl">' + (ok ? 'صح ✓' : 'مش صح ✗') + '</span>' +
      (ok ? (it.whyOk || 'تمام، إجابة صحيحة.') : (it.opts[i].why || it.whyNo || 'راجع القاعدة تاني.'));
    if (ok) this.correct++;
    if (this.store) this.store.push({ i: this.idx, ok: ok });
    save();
    $('[data-next]', box).disabled = false;
    $('[data-next]', box).textContent = (this.idx + 1 >= this.items.length) ? 'خلصت' : 'التالي ›';
    paintProgress();
  };

  Quiz.prototype.finish = function () {
    if (this.onDone) { this.onDone(this.correct, this.items.length); return; }
    var box = el('div', 'qbox');
    box.innerHTML = '<div class="qtext">خلصت ✓</div><p class="small">جبت ' + ar(this.correct) + ' من ' + ar(this.items.length) + '.</p>';
    this.host.innerHTML = '';
    this.host.appendChild(box);
  };

  /* expose for other modules in this file */
  window.__app = {
    ELEMENTS: ELEMENTS, bySym: bySym, S: S, save: save, Quiz: Quiz,
    el: el, ar: ar, $: $, $$: $$, paintProgress: paintProgress,
    DRILL_LEN: DRILL_LEN, show: show, stageFrac: stageFrac
  };

  /* ---------------- boot ---------------- */
  load();
  paintProgress();
  var start = (location.hash || '').replace('#', '');
  if (['s1', 's2', 's3', 's4'].indexOf(start) >= 0) { show(start, { noScroll: true }); window.scrollTo(0, 0); }

  /* element table (static render) */
  var tbody = $('#elemTable tbody');
  if (tbody) {
    ELEMENTS.forEach(function (e) {
      var tr = el('tr', 'tap');
      tr.innerHTML = '<td class="name">' + e.ar + '</td><td>' + e.en + '</td><td>' + e.la + '</td>' +
        '<td class="symcell">' + symHTML(e.sym) + '</td>';
      tr.addEventListener('click', function () {
        $$('#elemTable tr').forEach(function (r) { r.classList.remove('sel'); });
        tr.classList.add('sel');
        var why = $('#elemWhy');
        why.innerHTML = '<b>' + e.ar + ' · ' + symHTML(e.sym) + '</b> — ' + e.why;
      });
      tbody.appendChild(tr);
    });
  }

  function symHTML(s) {
    if (s.length === 1) return '<span class="cap">' + s + '</span>';
    return '<span class="cap">' + s[0] + '</span><span class="sm">' + s.slice(1) + '</span>';
  }
  window.__app.symHTML = symHTML;

  /* ---------------- atom model ---------------- */
  (function atom() {
    var nucParts = $('#nucParts');
    if (!nucParts) return;
    var SVGNS = 'http://www.w3.org/2000/svg';
    var protons = [[-13, -9], [9, -11], [-4, 4], [13, 3], [-16, 10], [3, 13]];
    var neutrons = [[0, -14], [-14, 0], [14, -2], [-7, -3], [7, 8], [-2, 14], [17, 12], [-17, -13]];

    function mk(cx, cy, r, fill, stroke, part) {
      var c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', r);
      c.setAttribute('fill', fill);
      if (stroke) { c.setAttribute('stroke', stroke); c.setAttribute('stroke-width', '1'); }
      c.setAttribute('data-part', part);
      c.style.cursor = 'pointer';
      return c;
    }

    protons.forEach(function (p) {
      nucParts.appendChild(mk(170 + p[0], 150 + p[1], 7.5, '#e05a4a', 'rgba(255,255,255,.35)', 'p'));
    });
    neutrons.forEach(function (p) {
      nucParts.appendChild(mk(170 + p[0], 150 + p[1], 7.5, '#3b7fb0', 'rgba(255,255,255,.3)', 'n'));
    });

    /* electrons: 2 on inner level, 4 on outer */
    var o1 = $('#orbit1'), o2 = $('#orbit2');
    var e1 = [[170, 72], [170, 228]];
    var e2 = [[87, 67], [253, 67], [87, 233], [253, 233]];
    function electron(cx, cy, parent) {
      var g = document.createElementNS(SVGNS, 'g');
      g.setAttribute('data-part', 'e');
      g.style.cursor = 'pointer';
      var halo = document.createElementNS(SVGNS, 'circle');
      halo.setAttribute('cx', cx); halo.setAttribute('cy', cy); halo.setAttribute('r', 10);
      halo.setAttribute('fill', 'rgba(143,208,232,.18)');
      var c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', 5.6);
      c.setAttribute('fill', '#8fd0e8');
      g.appendChild(halo); g.appendChild(c);
      parent.appendChild(g);
    }
    e1.forEach(function (p) { electron(p[0], p[1], o1); });
    e2.forEach(function (p) { electron(p[0], p[1], o2); });

    var INFO = {
      p: '<b>البروتون (p)</b> — جسيم موجب الشحنة داخل النواة. شحنته النسبية <b>+1</b> وكتلته <b>1 u</b>، وكتلته تساوي كتلة النيوترون.',
      n: '<b>النيوترون (n)</b> — جسيم متعادل الشحنة (شحنته <b>0</b>) داخل النواة، وكتلته <b>1 u</b>. وجوده مع البروتونات بيمنع النواة إنها تتفكك.',
      e: '<b>الإلكترون (e⁻)</b> — جسيم سالب الشحنة (<b>−1</b>) بيدور حول النواة في مستويات الطاقة، وكتلته <b>1/1836 u</b> — صغيرة جدًا فتُهمل عند حساب كتلة الذرة.',
      nuc: '<b>النواة</b> — في وسط الذرة، صغيرة جدًا مقارنة بحجمها، وفيها البروتونات الموجبة والنيوترونات المتعادلة؛ عشان كده النواة <b>موجبة الشحنة</b>.'
    };

    function select(part) {
      $$('.pchip').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-part') === part); });
      var info = $('#atomInfo');
      info.innerHTML = INFO[part] || INFO.nuc;
      $$('#atomSvg [data-part]').forEach(function (n) { n.style.opacity = (n.getAttribute('data-part') === part || part === 'nuc') ? '1' : '.42'; });
    }

    $$('.pchip').forEach(function (b) {
      b.addEventListener('click', function () { select(b.getAttribute('data-part')); });
    });
    $('#atomSvg').addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-part]');
      select(t ? t.getAttribute('data-part') : 'nuc');
    });
  })();
})();

/* =========================================================
   Part 2 — quick checks, drills, test, certificate
   ========================================================= */
(function () {
  'use strict';
  var A = window.__app;
  var el = A.el, ar = A.ar, $ = A.$, $$ = A.$$, S = A.S, ELEMENTS = A.ELEMENTS, Quiz = A.Quiz, symHTML = A.symHTML;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* build an MCQ item from correct text + distractors [{t, why}] */
  function mcq(q, correctText, whyOk, distractors) {
    var opts = [{ t: correctText, why: '', ok: true }].concat(distractors.map(function (d) {
      return { t: d.t, why: d.why, ok: false };
    }));
    opts = shuffle(opts);
    var ci = 0;
    opts.forEach(function (o, i) { if (o.ok) ci = i; });
    return { q: q, opts: opts, correct: ci, whyOk: whyOk };
  }

  /* ---------------- quick checks ---------------- */
  var Q1 = [
    mcq('العنصر هو ...', 'وحدة بناء وتكوين جميع المواد',
      'صح — العنصر هو وحدة بناء وتكوين جميع المواد، زي ما الكتاب قال بالحرف.',
      [
        { t: 'أصغر جزء من المادة يمكن تقسيمه', why: 'ده مش تعريف العنصر. العنصر هو وحدة البناء اللي كل المواد متكوّنة منها.' },
        { t: 'مجموعة من الجزيئات المرتبطة', why: 'الجزيء هو مجموعة ذرات مرتبطة، مش العنصر. العنصر أشمل من كده.' },
        { t: 'نوع من البلورات المنتظمة', why: 'البلورة شكل من أشكال ترتيب الذرات، مش تعريف العنصر.' }
      ]),
    mcq('جزيء الماء يتكون من ...', 'ذرتي هيدروجين وذرة أكسجين',
      'صح — زي الشكل في الكتاب: ذرتين صغيرتين (هيدروجين) وذرة كبيرة (أكسجين).',
      [
        { t: 'ذرة هيدروجين وذرتي أكسجين', why: 'العكس. المية H₂O: هيدروجين ٢ وأكسجين ١.' },
        { t: 'ذرتي هيدروجين وذرتي أكسجين', why: 'لو كانت كده يبقى اسمها فوق أكسيد الهيدروجين، مش ماء.' },
        { t: 'ذرة كربون وذرتي أكسجين', why: 'دي ثاني أكسيد الكربون، مش الماء.' }
      ])
  ];

  var Q2 = [
    mcq('مكونات نواة الذرة هي ...', 'بروتونات ونيوترونات',
      'صح — النواة فيها بروتونات موجبة ونيوترونات متعادلة.',
      [
        { t: 'بروتونات وإلكترونات', why: 'الإلكترونات مش جوه النواة، هي بتدور حولها في مستويات الطاقة.' },
        { t: 'نيوترونات وإلكترونات', why: 'ناقص البروتونات. النواة = بروتونات + نيوترونات.' },
        { t: 'إلكترونات فقط', why: 'الإلكترونات خارج النواة خالص.' }
      ]),
    mcq('الشحنة الكهربية النسبية للبروتون هي ...', '+1',
      'صح — البروتون موجب: شحنته +1 وكتلته 1 u.',
      [
        { t: '0', why: 'الصفر شحنة النيوترون، مش البروتون.' },
        { t: '−1', why: '−1 شحنة الإلكترون (سالب).' },
        { t: '+2', why: 'مفيش جسيم في الدرس شحنته +2. البروتون +1.' }
      ]),
    mcq('من وضع أول نموذج للذرة على أساس تجريبي؟', 'رذرفورد',
      'صح — رذرفورد (أوائل القرن العشرين) وضع أول نموذج تجريبي للذرة.',
      [
        { t: 'دالتون', why: 'دالتون وضع أول نظرية علمية، مش نموذج تجريبي.' },
        { t: 'ديموقريطوس', why: 'ديموقريطوس فيلسوف يوناني، فكرته كانت فلسفية مش تجريبية.' },
        { t: 'تشادويك', why: 'تشادويك اكتشف النيوترون، لكن النموذج التجريبي لرذرفورد.' }
      ])
  ];

  function mountQuiz(hostId, items, storeArr, doneLabel) {
    var host = document.getElementById(hostId);
    if (!host) return;
    if (storeArr.length >= items.length) {
      var ok = storeArr.filter(function (x) { return x.ok; }).length;
      host.innerHTML = '<div class="qbox"><div class="qmeta"><span>أسئلة سريعة</span><span class="streak">خلصت ✓</span></div>' +
        '<div class="qtext">إجاباتك محفوظة: ' + ar(ok) + ' صح من ' + ar(items.length) + '.</div>' +
        '<div class="qfoot"><button class="btn ghost sm" id="' + hostId + 'Redo">أعد الأسئلة</button></div></div>';
      document.getElementById(hostId + 'Redo').addEventListener('click', function () {
        storeArr.length = 0;
        A.save();
        mountQuiz(hostId, items, storeArr, doneLabel);
      });
      return;
    }
    new Quiz({ host: host, items: items, store: storeArr, start: storeArr.length });
  }

  /* ---------------- drills ---------------- */
  var DRILL_A = ELEMENTS.map(function (e) {
    var dis = {
      'C': [{ t: 'Ca', why: 'Ca دي الكالسيوم، مش الكربون.' }, { t: 'K', why: 'K دي البوتاسيوم.' }, { t: 'Cr', why: 'Cr دي الكروم — قريبة في الشكل بس عنصر تاني.' }],
      'N': [{ t: 'Na', why: 'Na دي الصوديوم، مش النيتروجين.' }, { t: 'Ni', why: 'Ni دي النيكل؛ النيتروجين حرف واحد N.' }, { t: 'n', why: 'n بحرف small مينفعش؛ الرمز لازم يبدأ Capital.' }],
      'Cl': [{ t: 'C', why: 'C لوحدها الكربون؛ الكلور حرفين: Cl.' }, { t: 'Ch', why: 'مفيش رمز Ch. الكلور من Chlorum = Cl.' }, { t: 'Cr', why: 'Cr دي الكروم، مش الكلور.' }],
      'Cr': [{ t: 'C', why: 'C لوحدها الكربون؛ الكروم حرفين: Cr.' }, { t: 'CR', why: 'CR غلط: الحرف التاني لازم small → Cr.' }, { t: 'Cl', why: 'Cl دي الكلور.' }],
      'Na': [{ t: 'S', why: 'S دي الكبريت؛ الصوديوم رمزه من Natrium = Na.' }, { t: 'So', why: 'مفيش رمز So؛ خدنا من Natrium الحرفين Na.' }, { t: 'N', why: 'N دي النيتروجين.' }],
      'K': [{ t: 'P', why: 'P دي الفسفور؛ البوتاسيوم رمزه من Kalium = K.' }, { t: 'Po', why: 'مفيش رمز Po؛ البوتاسيوم K.' }, { t: 'k', why: 'k small مينفعش؛ لازم K كابيتال.' }],
      'Cu': [{ t: 'C', why: 'C دي الكربون.' }, { t: 'Co', why: 'Co دي الكوبالت؛ النحاس من Cuprum = Cu.' }, { t: 'CU', why: 'CU غلط: الحرف التاني لازم small → Cu.' }],
      'Fe': [{ t: 'F', why: 'F دي الفلور؛ الحديد من Ferrum = Fe.' }, { t: 'Ir', why: 'Ir دي الإيريديوم، مش الحديد.' }, { t: 'fe', why: 'fe غلط: الحرف الأول لازم Capital → Fe.' }]
    }[e.sym];
    return mcq('إيه رمز عنصر <b>' + e.ar + '</b>؟', symHTML(e.sym), 'صح — ' + e.ar + ': ' + e.why, dis);
  });

  var DRILL_B = ELEMENTS.map(function (e) {
    var names = ELEMENTS.filter(function (x) { return x.sym !== e.sym; });
    var dis = shuffle(names).slice(0, 3).map(function (x) {
      return { t: x.ar, why: x.sym + ' هي ' + x.ar + '، مش ' + e.ar + '.' };
    });
    return mcq('الرمز <span class="sym">' + e.sym + '</span> لأي عنصر؟', e.ar,
      'صح — ' + e.sym + ' = ' + e.ar + '. ' + e.why, dis);
  });

  var DRILL_D = ['Na', 'K', 'Cu', 'Fe'].map(function (s) {
    var e = A.bySym(s);
    var dis = ELEMENTS.filter(function (x) { return x.la !== e.la; });
    var pool = shuffle(dis).slice(0, 3).map(function (x) {
      return { t: x.la, why: x.la + ' هو اسم ' + x.ar + ' اللاتيني، مش ' + e.ar + '.' };
    });
    return mcq('الرمز <span class="sym">' + s + '</span> مأخوذ من أي اسم لاتيني؟', e.la,
      'صح — ' + e.ar + ' اسمه اللاتيني ' + e.la + '، وعشان كده رمزه ' + s + ' مش أول حرف من اسمه الإنجليزي.', pool);
  });

  function latinOf(sym) { var e = A.bySym(sym); return e ? e.la : ''; }

  function typeCheck(sym, raw) {
    var e = A.bySym(sym);
    var val = (raw || '').trim();
    if (!val) return { ok: false, msg: 'اكتب الرمز الأول.' };
    if (val === sym) return { ok: true, msg: 'صح — ' + e.ar + ': ' + e.why };
    if (val.toLowerCase() === sym.toLowerCase()) {
      if (sym.length === 1) return { ok: false, msg: 'قربت! الرمز حرف واحد ولازم يكون <b>Capital</b>: اكتب ' + sym + ' مش ' + val + '.' };
      if (val[0] !== val[0].toUpperCase()) return { ok: false, msg: 'قربت! الحرف الأول لازم <b>Capital</b>: اكتب ' + sym + ' مش ' + val + '.' };
      return { ok: false, msg: 'قربت! الحرف التاني لازم <b>small</b>: اكتب ' + sym + ' مش ' + val + '.' };
    }
    var other = null;
    ELEMENTS.forEach(function (x) { if (x.sym.toLowerCase() === val.toLowerCase()) other = x; });
    if (other) return { ok: false, msg: 'ده رمز <b>' + other.ar + '</b> (' + other.sym + ') مش ' + e.ar + '.' };
    if (sym.length === 1) return { ok: false, msg: 'الرمز حرف واحد من الاسم اللاتيني ' + e.la + ': <b>' + sym + '</b>.' };
    return { ok: false, msg: 'الرمز أول حرفين من ' + e.la + ': <b>' + sym + '</b> (الأول Capital والتاني small).' };
  }

  /* drill runner */
  var drillHost = document.getElementById('drillHost');
  var currentDrill = 'a';

  function drillResult(key) {
    var d = S.drills[key];
    return '<div class="qbox"><div class="qmeta"><span>تدريب ' + ({ a: '١', b: '٢', c: '٣', d: '٤' }[key]) + '</span><span class="streak">خلصت ✓</span></div>' +
      '<div class="qtext">نتيجتك: ' + ar(Math.min(d.ok, A.DRILL_LEN[key])) + ' صح من ' + ar(A.DRILL_LEN[key]) + '.</div>' +
      '<p class="small">' + (d.ok >= A.DRILL_LEN[key] ? 'ممتاز، التدريب ده تمام. جرّب اللي بعده.' : 'مش مشكلة — أعد التدريب وهتلاقي الأسئلة اتغيّر ترتيبها.') + '</p>' +
      '<div class="qfoot"><button class="btn sm" data-restart="' + key + '">أعد التدريب</button>' +
      (key !== 'd' ? '<button class="btn ghost sm" data-nextdrill="' + key + '">التدريب اللي بعده ›</button>' : '<button class="btn ghost sm" data-go="s4">اختبر نفسك ›</button>') +
      '</div></div>';
  }

  function renderDrill(key, opts) {
    if (!drillHost) return;
    currentDrill = key;
    $$('#drillTabs .tab').forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-drill') === key); });
    var len = A.DRILL_LEN[key];
    if (!opts || !opts.restart) {
      if ((S.drills[key].done || 0) >= len) { drillHost.innerHTML = drillResult(key); return; }
    }
    if (key === 'c') return renderType(key);
    var items = key === 'a' ? DRILL_A : key === 'b' ? DRILL_B : DRILL_D;
    var q = items[(S.drills[key].done || 0) % items.length];
    drillHost.innerHTML = '';
    var box = el('div', 'qbox');
    box.innerHTML = '<div class="qmeta"><span>سؤال ' + ar((S.drills[key].done || 0) + 1) + ' من ' + ar(len) + '</span>' +
      '<span class="streak">✓ ' + ar(S.drills[key].ok || 0) + '</span></div>' +
      '<div class="qtext">' + q.q + '</div><div class="opts"></div><div class="fb" data-fb></div>' +
      '<div class="qfoot"><button class="btn sm" data-next disabled>التالي ›</button></div>';
    var optsHost = $('.opts', box);
    q.opts.forEach(function (o, i) {
      var b = el('button', 'opt');
      b.type = 'button';
      b.innerHTML = '<span class="k">' + ar(i + 1) + '</span><span class="v">' + o.t + '</span>';
      b.addEventListener('click', function () {
        var ok = (i === q.correct);
        $$('.opt', box).forEach(function (bb, k) {
          bb.disabled = true;
          if (k === q.correct) bb.classList.add('correct');
          else if (k === i) bb.classList.add('wrong');
          else bb.classList.add('dim');
        });
        var fb = $('[data-fb]', box);
        fb.classList.add('on', ok ? 'ok' : 'no');
        fb.innerHTML = '<span class="lbl">' + (ok ? 'صح ✓' : 'مش صح ✗') + '</span>' + (ok ? q.whyOk : (o.why || 'راجع القاعدة.'));
        if (ok) S.drills[key].ok = (S.drills[key].ok || 0) + 1;
        S.drills[key].done = (S.drills[key].done || 0) + 1;
        A.save(); A.paintProgress();
        $('[data-next]', box).disabled = false;
        $('[data-next]', box).textContent = (S.drills[key].done >= len) ? 'خلصت' : 'التالي ›';
      });
      optsHost.appendChild(b);
    });
    $('[data-next]', box).addEventListener('click', function () {
      if (S.drills[key].done >= len) drillHost.innerHTML = drillResult(key);
      else renderDrill(key);
    });
    drillHost.appendChild(box);
  }

  function renderType(key) {
    var len = A.DRILL_LEN[key];
    var pool = shuffle(ELEMENTS);
    var item = pool[(S.drills[key].done || 0) % pool.length];
    var box = el('div', 'qbox');
    box.innerHTML = '<div class="qmeta"><span>سؤال ' + ar((S.drills[key].done || 0) + 1) + ' من ' + ar(len) + '</span>' +
      '<span class="streak">✓ ' + ar(S.drills[key].ok || 0) + '</span></div>' +
      '<div class="qtext">اكتب رمز عنصر <b>' + item.ar + '</b>:</div>' +
      '<div class="typein"><input type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="..." aria-label="اكتب الرمز"></div>' +
      '<div class="kbdhint">حروف إنجليزي — خد بالك من Capital و small.</div>' +
      '<div class="fb" data-fb></div>' +
      '<div class="qfoot"><button class="btn sm" data-check>تحقق</button><button class="btn ghost sm" data-next hidden>التالي ›</button></div>';
    var input = $('input', box);
    var fb = $('[data-fb]', box);
    var nextB = $('[data-next]', box);
    var checkB = $('[data-check]', box);

    function check() {
      if (input.disabled) return;
      var r = typeCheck(item.sym, input.value);
      fb.classList.add('on', r.ok ? 'ok' : 'no');
      fb.innerHTML = '<span class="lbl">' + (r.ok ? 'صح ✓' : 'مش صح ✗') + '</span>' + r.msg;
      input.classList.add(r.ok ? 'ok' : 'no');
      input.disabled = true;
      checkB.hidden = true;
      nextB.hidden = false;
      if (r.ok) S.drills[key].ok = (S.drills[key].ok || 0) + 1;
      S.drills[key].done = (S.drills[key].done || 0) + 1;
      A.save(); A.paintProgress();
      nextB.textContent = (S.drills[key].done >= len) ? 'خلصت' : 'التالي ›';
    }
    checkB.addEventListener('click', check);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    nextB.addEventListener('click', function () {
      if (S.drills[key].done >= len) drillHost.innerHTML = drillResult(key);
      else renderDrill(key);
    });
    drillHost.innerHTML = '';
    drillHost.appendChild(box);
    setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 120);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-drill]');
    if (t) { renderDrill(t.getAttribute('data-drill')); return; }
    var r = e.target.closest('[data-restart]');
    if (r) {
      var k = r.getAttribute('data-restart');
      S.drills[k] = { done: 0, ok: 0 }; A.save(); A.paintProgress();
      renderDrill(k, { restart: true }); return;
    }
    var n = e.target.closest('[data-nextdrill]');
    if (n) {
      var order = ['a', 'b', 'c', 'd'];
      var kk = n.getAttribute('data-nextdrill');
      renderDrill(order[order.indexOf(kk) + 1], { restart: true });
      return;
    }
  });

  /* ---------------- mount ---------------- */
  mountQuiz('q1box', Q1, S.q1);
  mountQuiz('q2box', Q2, S.q2);
  renderDrill('a');
})();

/* =========================================================
   Part 3 — final test + certificate
   ========================================================= */
(function () {
  'use strict';
  var A = window.__app;
  var el = A.el, ar = A.ar, $ = A.$, $$ = A.$$, S = A.S, Quiz = A.Quiz, symHTML = A.symHTML;
  var host = document.getElementById('testHost');
  var certWrap = document.getElementById('certWrap');
  var btns = document.getElementById('testBtns');
  if (!host) return;

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function mcq(q, correctText, whyOk, distractors) {
    var opts = [{ t: correctText, why: '', ok: true }].concat(distractors.map(function (d) { return { t: d.t, why: d.why, ok: false }; }));
    opts = shuffle(opts);
    var ci = 0; opts.forEach(function (o, i) { if (o.ok) ci = i; });
    return { q: q, opts: opts, correct: ci, whyOk: whyOk };
  }

  var TEST = [
    mcq('العنصر هو ...', 'وحدة بناء وتكوين جميع المواد',
      'صح — ده تعريف الكتاب بالحرف.',
      [{ t: 'أصغر جزء من المادة يمكن تقسيمه', why: 'ده مش تعريف العنصر؛ العنصر وحدة البناء.' },
       { t: 'مجموعة من الجزيئات المرتبطة', why: 'الجزيء = ذرات مرتبطة، مش العنصر.' },
       { t: 'نوع من البلورات', why: 'البلورة ترتيب منتظم، مش تعريف العنصر.' }]),
    mcq('مما تتكون نواة الذرة؟', 'بروتونات ونيوترونات',
      'صح — النواة فيها بروتونات موجبة ونيوترونات متعادلة.',
      [{ t: 'بروتونات وإلكترونات', why: 'الإلكترونات بره النواة في مستويات الطاقة.' },
       { t: 'إلكترونات ونيوترونات', why: 'ناقص البروتونات.' },
       { t: 'إلكترونات فقط', why: 'الإلكترونات مش جوه النواة.' }]),
    mcq('الشحنة الكهربية النسبية للبروتون هي ...', '+1',
      'صح — البروتون +1، الإلكترون −1، النيوترون 0.',
      [{ t: '−1', why: '−1 للإلكترون.' }, { t: '0', why: '0 للنيوترون.' }, { t: '+2', why: 'مفيش جسيم بشحنة +2 في الدرس.' }]),
    mcq('كتلة الإلكترون بوحدة الكتلة الذرية تساوي ...', '1/1836 u',
      'صح — كتلة الإلكترون 1/1836 u، صغيرة جدًا فتُهمل عند حساب كتلة الذرة.',
      [{ t: '1 u', why: '1 u للبروتون والنيوترون.' }, { t: '1836 u', why: 'مقلوبة: الإلكترون 1/1836 من الوحدة.' }, { t: '0 u', why: 'ليها كتلة، بس صغيرة جدًا.' }]),
    mcq('من وضع أول نظرية علمية عن الذرة؟', 'دالتون',
      'صح — دالتون، أوائل القرن التاسع عشر.',
      [{ t: 'ديموقريطوس', why: 'ديموقريطوس فكرة فلسفية، مش نظرية علمية.' },
       { t: 'رذرفورد', why: 'رذرفورد نموذج تجريبي، مش أول نظرية.' },
       { t: 'تومسون', why: 'تومسون مكتشف الإلكترون.' }]),
    mcq('من وضع أول نموذج للذرة على أساس تجريبي؟', 'رذرفورد',
      'صح — رذرفورد، أوائل القرن العشرين.',
      [{ t: 'دالتون', why: 'دالتون نظرية، مش نموذج تجريبي.' },
       { t: 'تشادويك', why: 'تشادويك اكتشف النيوترون.' },
       { t: 'ديموقريطوس', why: 'فيلسوف يوناني قديم.' }]),
    mcq('من اكتشف النيوترون؟', 'جيمس تشادويك',
      'صح — جيمس تشادويك مكتشف النيوترون، وجوزيف تومسون مكتشف الإلكترون.',
      [{ t: 'جوزيف تومسون', why: 'تومسون اكتشف الإلكترون.' },
       { t: 'رذرفورد', why: 'رذرفورد النموذج التجريبي.' },
       { t: 'دالتون', why: 'دالتون أول نظرية.' }]),
    mcq('رمز عنصر الحديد هو ...', 'Fe',
      'صح — الحديد من Ferrum = Fe (مش من Iron).',
      [{ t: 'Ir', why: 'Ir دي الإيريديوم.' }, { t: 'F', why: 'F دي الفلور.' }, { t: 'Fr', why: 'Fr دي الفرانسيوم.' }]),
    mcq('لماذا رمز الصوديوم Na وليس S؟', 'لأن الرمز مأخوذ من الاسم اللاتيني Natrium',
      'صح — الصوديوم اسمه اللاتيني Natrium، فرمزها Na. و S دي الكبريت.',
      [{ t: 'لأن S حرف small', why: 'S كابيتال عادي، بس هي رمز عنصر تاني.' },
       { t: 'لأن الصوديوم عنصر نادر', why: 'مالهاش علاقة بالندرة.' },
       { t: 'لأن S رمز الكلور', why: 'الكلور Cl؛ S دي الكبريت.' }]),
    mcq('أي كتابة صحيحة لرمز الكروم؟', 'Cr',
      'صح — Cr: الحرف الأول Capital والتاني small.',
      [{ t: 'CR', why: 'الاتنين كابيتال ممنوع؛ التاني لازم small.' },
       { t: 'cr', why: 'الأول لازم Capital.' },
       { t: 'Ch', why: 'مفيش رمز Ch للكروم؛ الكروم من Chromium = Cr.' }]),
    mcq('جزيء الماء يتكون من ...', 'ذرتي هيدروجين وذرة أكسجين',
      'صح — زي نموذج الكتاب.',
      [{ t: 'ذرة هيدروجين وذرتي أكسجين', why: 'العكس.' },
       { t: 'ذرتي هيدروجين وذرتي أكسجين', why: 'دي مش الماء.' },
       { t: 'ذرة كربون وذرتي أكسجين', why: 'دي ثاني أكسيد الكربون.' }]),
    mcq('لماذا توصف نواة الذرة بأنها موجبة الشحنة؟', 'لاحتوائها على بروتونات موجبة ونيوترونات متعادلة',
      'صح — البروتونات الموجبة هي اللي بتدي النواة شحنتها الموجبة.',
      [{ t: 'لأنها تحتوي على إلكترونات سالبة', why: 'الإلكترونات بره النواة.' },
       { t: 'لأن حجمها كبير', why: 'بالعكس، حجمها ضئيل جدًا.' },
       { t: 'لأن كتلتها صغيرة', why: 'الكتلة مالها علاقة بالشحنة.' }])
  ];

  function startTest() {
    S.test.done = false;
    A.save();
    certWrap.innerHTML = '';
    btns.innerHTML = '';
    new Quiz({
      host: host,
      items: shuffle(TEST),
      onDone: function (correct, total) {
        S.test.done = true;
        S.test.score = correct;
        S.test.total = total;
        A.save();
        A.paintProgress();
        showResult(correct, total);
      }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function today() {
    try {
      return new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) { return ''; }
  }

  function showResult(score, total) {
    host.innerHTML = '';
    var pass = score >= 8;
    btns.innerHTML = '<button class="btn ghost" id="retryTest">أعد الاختبار</button>' +
      (pass ? '<button class="btn" id="printCert">اطبع الشهادة</button>' : '');
    var retry = document.getElementById('retryTest');
    if (retry) retry.addEventListener('click', startTest);
    var pr = document.getElementById('printCert');
    if (pr) pr.addEventListener('click', function () {
      document.body.classList.add('printing');
      window.print();
      setTimeout(function () { document.body.classList.remove('printing'); }, 900);
    });

    if (!pass) {
      certWrap.innerHTML = '<div class="lock"><b>نتيجتك ' + ar(score) + ' من ' + ar(total) + '.</b><br>' +
        'الشهادة بتفتح من ٨ صح. راجع «افهم» و«تدرّب» وجرّب تاني — مش مشكلة خالص.</div>';
      return;
    }

    certWrap.innerHTML =
      '<div class="cert">' +
        '<div class="ct">شهادة إتمام درس</div>' +
        '<h2>تركيب الذرة ورموز العناصر</h2>' +
        '<div class="lvl">علوم · الصف الأول الإعدادي · الوحدة الأولى</div>' +
        '<div class="nm">مؤمن</div>' +
        '<div class="lvl">أتمّ الدرس والتدريبات بنجاح</div>' +
        '<div class="sc">النتيجة: ' + ar(score) + ' من ' + ar(total) + ' ✓</div>' +
        '<div class="sig">Designed by Dr. Mohamed Hamdy</div>' +
        '<div class="dt">' + today() + '</div>' +
      '</div>';
  }

  function boot() {
    if (S.test.done) {
      showResult(S.test.score, S.test.total);
      return;
    }
    host.innerHTML = '<div class="qbox"><div class="qmeta"><span>الاختبار النهائي</span><span class="streak">١٢ سؤال</span></div>' +
      '<div class="qtext">جاهز؟ الاختبار على الدرس كله: المادة والذرات، نماذج الذرة، المكونات، والرموز.</div>' +
      '<p class="small">كل سؤال بيتصحح فورًا ويوريك السبب. محتاج ٨ صح عشان تفتح الشهادة.</p>' +
      '<div class="qfoot"><button class="btn" id="startTest">ابدأ الاختبار</button></div></div>';
    certWrap.innerHTML = '';
    document.getElementById('startTest').addEventListener('click', startTest);
  }

  boot();
})();
