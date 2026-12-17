/* مؤمن · علوم — محرّك مشترك للدروس (اختبارات + حفظ التقدّم) */
(function () {
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; });
  }

  function store(key, val) {
    var k = 'moamen-sci-' + key;
    try {
      if (val === undefined) {
        var raw = localStorage.getItem(k);
        return raw ? JSON.parse(raw) : null;
      }
      localStorage.setItem(k, JSON.stringify(val));
    } catch (e) {}
    return null;
  }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* ---------------------------------------------------------
     quiz(host, questions, opts)
     question: { q, opts:[{t, ok, why}], note }
     --------------------------------------------------------- */
  function quiz(host, questions, opts) {
    opts = opts || {};
    var i = 0, score = 0, answered = false;
    var marks = [];
    var storeKey = opts.key || 'quiz';

    function head() {
      var h = el('div', 'qmeta');
      h.appendChild(el('span', null, 'سؤال ' + ar(i + 1) + ' من ' + ar(questions.length)));
      h.appendChild(el('span', 'score', 'صح ' + ar(score)));
      return h;
    }

    function dots() {
      var d = el('div', 'dots');
      questions.forEach(function (_, k) {
        var s = el('i');
        if (marks[k] === 1) s.className = 'on';
        else if (marks[k] === 0) s.className = 'miss';
        d.appendChild(s);
      });
      return d;
    }

    function render() {
      host.innerHTML = '';
      var box = el('div', 'qbox');
      box.appendChild(head());
      box.appendChild(dots());
      box.appendChild(el('div', 'qtext', questions[i].q));

      var wrap = el('div', 'opts');
      var fb = el('div', 'fb');
      var foot = el('div', 'qfoot');
      var next = el('button', 'btn', 'السؤال اللي بعده ›');
      next.disabled = true;

      questions[i].opts.forEach(function (o, k) {
        var b = el('button', 'opt');
        b.appendChild(el('span', 'k', 'ابث'));
        var v = el('span', 'v');
        v.textContent = o.t;
        b.appendChild(v);
        b.addEventListener('click', function () { pick(k, wrap, fb, next, box); });
        wrap.appendChild(b);
      });

      box.appendChild(wrap);
      box.appendChild(fb);
      foot.appendChild(next);
      box.appendChild(foot);
      host.appendChild(box);
      answered = false;

      next.addEventListener('click', function () {
        i++;
        if (i >= questions.length) return finish();
        render();
        host.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });

      // fix option letters
      var ks = wrap.querySelectorAll('.opt .k');
      ['أ', 'ب', 'ج', 'د'].forEach(function (L, n) { if (ks[n]) ks[n].textContent = L; });
    }

    function pick(k, wrap, fb, next, box) {
      if (answered) return;
      answered = true;
      var q = questions[i];
      var ok = !!q.opts[k].ok;
      var btns = wrap.querySelectorAll('.opt');

      Array.prototype.forEach.call(btns, function (b, n) {
        b.disabled = true;
        if (q.opts[n].ok) b.classList.add('correct');
        else if (n === k) b.classList.add('wrong');
        else b.classList.add('dim');
      });

      if (ok) {
        score++;
        marks[i] = 1;
        fb.className = 'fb ok on';
        fb.innerHTML = '<span class="lbl">صح</span>' + (q.opts[k].why || 'إجابة صحيحة.');
      } else {
        marks[i] = 0;
        var right = '';
        q.opts.forEach(function (o) { if (o.ok) right = o.t; });
        fb.className = 'fb no on';
        fb.innerHTML = '<span class="lbl">الإجابة الصح: ' + right + '</span>' +
          (q.opts[k].why ? '<b>ليه اختيارك مش دقيق:</b> ' + q.opts[k].why + '<br>' : '') +
          (q.why || '');
      }

      var meta = box.querySelector('.qmeta .score');
      if (meta) meta.textContent = 'صح ' + ar(score);
      var d = box.querySelector('.dots');
      if (d && d.children[i]) d.children[i].className = ok ? 'on' : 'miss';
      next.disabled = false;
      next.textContent = (i === questions.length - 1) ? 'شوف النتيجة ›' : 'السؤال اللي بعده ›';
    }

    function finish() {
      var pct = Math.round((score / questions.length) * 100);
      var best = store(storeKey + '-best');
      if (best === null || score > best) store(storeKey + '-best', score);
      store(storeKey + '-last', score);

      host.innerHTML = '';
      var box = el('div', 'qbox');
      var r = el('div', 'result');
      var msg = pct === 100 ? 'كامل الدرجة. تمام كده.' :
                pct >= 75 ? 'مستوى حلو جدًا — راجع اللي غلط وخلاص.' :
                pct >= 50 ? 'أساس كويس. راجع الأجزاء اللي تحت وشوف الشرح تاني.' :
                'محصلش مشكلة — ارجع للشرح فوق، وبعدين جرّب تاني.';
      r.appendChild(el('div', 'big', ar(score) + ' / ' + ar(questions.length)));
      r.appendChild(el('div', 'lbl', pct + '% · ' + msg));
      box.appendChild(r);
      var foot = el('div', 'qfoot');
      var again = el('button', 'btn gold wide', 'جرّب تاني');
      again.addEventListener('click', function () {
        i = 0; score = 0; marks = []; render();
      });
      foot.appendChild(again);
      box.appendChild(foot);
      host.appendChild(box);
    }

    render();
  }

  window.LSN = { ar: ar, store: store, quiz: quiz, el: el };
})();
