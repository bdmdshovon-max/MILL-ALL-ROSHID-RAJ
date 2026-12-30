/* fix828: SMS/কল সম্পূর্ণ হিস্ট্রিতে ডেট + ধরন ফিল্টার
 * (১১৮–১২৩ নম্বর নমুনা)। দুই বাটন পাশাপাশি, উচ্চতা 34px
 * (উপরের ফিরুন বাটনের সমান)। সিলেক্ট না থাকলে সাদা বাটন,
 * বর্ডার অ্যাশ (#94A3B8), লেখা কলে নীল / SMS-এ সবুজ;
 * সিলেক্ট করলে বাটন নীল/সবুজ ভরা, লেখা সাদা। ডেট বাটনে
 * ক্যালেন্ডার, ধরন বাটনে ধরনের লিস্ট (সংখ্যাসহ) খোলে;
 * শুধু ডেট, শুধু ধরন, বা দুটো একসাথেও সিলেক্ট করা যায়।
 * হিসাবের ডেটা বদলায় না — শুধু দেখানো হিস্ট্রি ছাঁকা হয়। */
(function () {
  'use strict';
  var KINDS = {
    sms: ['due', 'bazar', 'settlement', 'meeting', 'fine', 'fixed', 'balance', 'other', 'gas'],
    call: ['due', 'bazar', 'meeting', 'fixed', 'balance']
  };
  /* পুরনো হিস্ট্রিতে থাকতে পারে এমন ধরন — ওই মাসে থাকলে লিস্টে আসবে */
  var EXTRA = ['registration', 'fine', 'settlement', 'other', 'gas'];
  var sel = { sms: { d: 0, k: '' }, call: { d: 0, k: '' } };
  try {
    var saved = JSON.parse(localStorage.getItem('histFilter') || '{}');
    ['sms', 'call'].forEach(function (t) {
      if (saved[t]) { sel[t].d = Number(saved[t].d) || 0; sel[t].k = String(saved[t].k || ''); }
    });
  } catch (e) {}
  function save() { try { localStorage.setItem('histFilter', JSON.stringify(sel)); } catch (e) {} }
  function H() { return window.__HF || {}; }
  function bn(x) { return H().bn ? H().bn(String(x)) : String(x); }
  function months() { return H().months || []; }
  function label(kind) { return H().label ? H().label(kind) : kind; }
  function shortLabel(kind) {
    if (kind === 'fixed') return 'ফিক্সড মিল';
    return label(kind).replace(/ (কল|SMS)$/, '');
  }
  function key(c) { return c ? 'call' : 'sms'; }
  function dayOf(l) { var t = new Date(l.ts); return isNaN(t) ? 0 : t.getDate(); }

  function filter(logs, c) {
    var s = sel[key(c)];
    if (!s.d && !s.k) return logs;
    return logs.filter(function (l) {
      if (s.d && dayOf(l) !== s.d) return false;
      if (s.k && (l.kind || 'due') !== s.k) return false;
      return true;
    });
  }
  function pill(c, y, m) {
    var s = sel[key(c)], parts = [];
    if (s.d) parts.push(bn(s.d) + ' ' + months()[m]);
    if (s.k) parts.push(shortLabel(s.k));
    if (!parts.length) return months()[m] + ' ' + bn(y);
    return parts.join(' • ') + (s.d ? ' ' + bn(y) : '');
  }
  function emptyText(c) {
    var s = sel[key(c)];
    if (s.d && s.k) return 'এই ডেটে/ধরনে কোনো হিস্ট্রি নেই।';
    if (s.d) return 'এই ডেটে কোনো হিস্ট্রি নেই।';
    if (s.k) return 'এই ধরনে কোনো হিস্ট্রি নেই।';
    return '';
  }

  var ctx = null; /* শেষ bar() কল থেকে: {logs,c,B,y,m} */
  function bar(logs, c, B, y, m) {
    ctx = { logs: logs, c: c, B: B, y: y, m: m };
    var s = sel[key(c)];
    function btn(which, icon, text, on) {
      return '<button data-hf="' + which + '" style="flex:1;height:34px;box-sizing:border-box;border-radius:10px;' +
        'border:1.5px solid ' + (on ? B[0] : '#94A3B8') + ';background:' + (on ? B[0] : '#fff') + ';' +
        'color:' + (on ? '#fff' : B[0]) + ';font-size:13px;font-weight:800;display:flex;align-items:center;' +
        'justify-content:center;gap:5px;white-space:nowrap;overflow:hidden;padding:0 6px">' +
        '<span>' + icon + '</span><span style="overflow:hidden;text-overflow:ellipsis">' + text + '</span>' +
        '<span style="font-size:10px">▾</span></button>';
    }
    var html = '<div style="display:flex;gap:10px">' +
      btn('date', '📅', s.d ? 'ডেট — ' + bn(s.d) + ' ' + months()[m] : 'ডেট — সব ডেট', !!s.d) +
      btn('kind', '☰', s.k ? 'ধরন — ' + shortLabel(s.k) : 'ধরন — সব ধরন', !!s.k) +
      '</div>';
    if (s.d || s.k) {
      html += '<button data-hf="clear" style="display:block;margin:2px auto 0;background:none;border:none;' +
        'color:#DC2626;font-size:12px;font-weight:800;padding:2px 8px">সব দেখুন ✕' +
        (s.d && s.k ? ' (ডেট + ধরন দুটোই উঠে যাবে)' : '') + '</button>';
    }
    return html;
  }

  function closeSheet() {
    var el = document.getElementById('hfSheet');
    if (el) el.remove();
  }
  function sheet(inner) {
    closeSheet();
    var wrap = document.createElement('div');
    wrap.id = 'hfSheet';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:9600;background:rgba(15,23,42,.45);' +
      'display:flex;align-items:flex-end;justify-content:center';
    wrap.innerHTML = '<div style="background:#fff;width:100%;max-width:460px;max-height:82vh;overflow:auto;' +
      'border-radius:22px 22px 0 0;padding:16px 16px 20px;box-sizing:border-box">' + inner + '</div>';
    wrap.addEventListener('click', function (ev) { if (ev.target === wrap) closeSheet(); });
    document.body.appendChild(wrap);
  }
  function sheetBtns() {
    return '<div style="display:flex;gap:44px;margin-top:16px">' +
      '<button data-hf="cancel" style="flex:1;height:44px;border-radius:999px;border:1.5px solid #CBD5E1;' +
      'background:#fff;color:#111827;font-size:14px;font-weight:800">বাতিল করুন</button>' +
      '<button data-hf="ok" style="flex:1;height:44px;border-radius:999px;border:none;background:' +
      ctx.B[0] + ';color:#fff;font-size:14px;font-weight:800">ঠিক আছে</button></div>';
  }
  function apply() {
    save(); closeSheet();
    if (H().sel) H().sel();
    if (H().render) H().render();
  }

  var draft = 0;
  function openDate() {
    var s = sel[key(ctx.c)];
    draft = s.d;
    var first = new Date(ctx.y, ctx.m, 1).getDay();
    var days = new Date(ctx.y, ctx.m + 1, 0).getDate();
    var today = new Date();
    var cells = '';
    ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'].forEach(function (w) {
      cells += '<div style="text-align:center;font-size:11px;font-weight:800;color:#64748B;padding:4px 0">' + w + '</div>';
    });
    for (var i = 0; i < first; i++) cells += '<div></div>';
    for (var d = 1; d <= days; d++) {
      var on = draft === d;
      var isToday = today.getFullYear() === ctx.y && today.getMonth() === ctx.m && today.getDate() === d;
      cells += '<button data-hf-day="' + d + '" style="height:40px;border-radius:999px;border:' +
        (isToday && !on ? '1.5px solid ' + ctx.B[0] : '1.5px solid transparent') + ';background:' +
        (on ? ctx.B[0] : 'transparent') + ';color:' + (on ? '#fff' : '#111827') +
        ';font-size:14px;font-weight:' + (on || isToday ? '800' : '600') + '">' + bn(d) + '</button>';
    }
    sheet('<div style="text-align:center;font-size:16px;font-weight:800;color:#111827;margin-bottom:6px">' +
      months()[ctx.m] + ' ' + bn(ctx.y) + '</div>' +
      '<button data-hf-day="0" style="display:block;margin:0 auto 8px;height:34px;padding:0 18px;border-radius:999px;' +
      'border:1.5px solid ' + (draft ? '#94A3B8' : ctx.B[0]) + ';background:' + (draft ? '#fff' : ctx.B[0]) +
      ';color:' + (draft ? ctx.B[0] : '#fff') + ';font-size:13px;font-weight:800">সব ডেট</button>' +
      '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px">' + cells + '</div>' + sheetBtns());
  }

  var draftK = '';
  function openKind() {
    var s = sel[key(ctx.c)];
    draftK = s.k;
    var base = ctx.logs.filter(function (l) { return !s.d || dayOf(l) === s.d; });
    var kinds = KINDS[key(ctx.c)].slice();
    EXTRA.forEach(function (k) {
      if (kinds.indexOf(k) < 0 && base.some(function (l) { return (l.kind || 'due') === k; })) kinds.push(k);
    });
    function row(k, text, count) {
      var on = draftK === k;
      return '<button data-hf-kind="' + k + '" style="width:100%;display:flex;align-items:center;gap:8px;' +
        'padding:11px 12px;border-radius:12px;border:1.5px solid ' + (on ? ctx.B[0] : '#E2E8F0') + ';' +
        'background:' + (on ? ctx.B[1] : '#fff') + ';margin-bottom:8px;text-align:left">' +
        '<span style="flex:1;font-size:14px;font-weight:' + (on ? '800' : '600') + ';color:#111827">' + text + '</span>' +
        '<span style="font-size:12px;font-weight:700;color:#64748B">' + bn(count) + 'টি</span>' +
        (on ? '<span style="color:' + ctx.B[0] + ';font-size:16px;font-weight:800">✓</span>' : '') + '</button>';
    }
    var html = '<div style="text-align:center;font-size:16px;font-weight:800;color:#111827;margin-bottom:12px">ধরন সিলেক্ট করুন</div>' +
      row('', 'সব ধরন', base.length);
    kinds.forEach(function (k) {
      html += row(k, label(k), base.filter(function (l) { return (l.kind || 'due') === k; }).length);
    });
    sheet(html + sheetBtns());
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var dayBtn = t.closest('[data-hf-day]');
    if (dayBtn && ctx) { draft = Number(dayBtn.getAttribute('data-hf-day')) || 0; openDateDraft(); return; }
    var kindBtn = t.closest('[data-hf-kind]');
    if (kindBtn && ctx) { draftK = kindBtn.getAttribute('data-hf-kind') || ''; openKindDraft(); return; }
    var b = t.closest('[data-hf]');
    if (!b || !ctx) return;
    var what = b.getAttribute('data-hf');
    if (what === 'date') openDate();
    else if (what === 'kind') openKind();
    else if (what === 'clear') { sel[key(ctx.c)] = { d: 0, k: '' }; apply(); }
    else if (what === 'cancel') closeSheet();
    else if (what === 'ok') {
      var s = sel[key(ctx.c)];
      if (document.querySelector('[data-hf-day]')) s.d = draft; else s.k = draftK;
      apply();
    }
  });
  /* draft বদলালে শিট আবার আঁকা — draft মান ধরে রাখতে */
  function openDateDraft() { var keep = draft; openDate(); draft = keep; repaintDate(); }
  function repaintDate() {
    document.querySelectorAll('[data-hf-day]').forEach(function (el) {
      var d = Number(el.getAttribute('data-hf-day')) || 0;
      if (d === 0) {
        el.style.border = '1.5px solid ' + (draft ? '#94A3B8' : ctx.B[0]);
        el.style.background = draft ? '#fff' : ctx.B[0];
        el.style.color = draft ? ctx.B[0] : '#fff';
      } else {
        var on = draft === d;
        el.style.background = on ? ctx.B[0] : 'transparent';
        el.style.color = on ? '#fff' : '#111827';
        el.style.fontWeight = on ? '800' : '600';
      }
    });
  }
  function openKindDraft() {
    document.querySelectorAll('[data-hf-kind]').forEach(function (el) {
      var on = (el.getAttribute('data-hf-kind') || '') === draftK;
      el.style.border = '1.5px solid ' + (on ? ctx.B[0] : '#E2E8F0');
      el.style.background = on ? ctx.B[1] : '#fff';
    });
    /* টিক চিহ্ন ঠিক করতে শিট আবার আঁকা, draft ধরে রেখে */
    var keep = draftK, s = sel[key(ctx.c)], old = s.k;
    s.k = keep; openKind(); s.k = old; draftK = keep;
  }

  window.HISTF = { f: filter, bar: bar, pill: pill, empty: emptyText, sel: sel };
})();
