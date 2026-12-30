/* fix790: সারিতে ক্লিক করলে নিচে না খুলে নতুন পেজ ওঠে
 * (৭৪ নম্বর নমুনা) — উপরে ← সহ হেডিং, ভিতরে আগের এডিট
 * বক্সই; ঠিক আছে চাপলে লিস্টে ফিরে সেভ করুন দিলে সেভ হয়,
 * বাতিল/← চাপলে বদল ছাড়া ফেরে। রিফ্রেশে পেজেই থাকে।
 * fix768: কল থেকে জরিমানা/অন্যান্য/গ্যাসের সারি তোলা —
 * Schedule-এর Call ট্যাবে ওই তিনটা আর নেই; SMS ট্যাবে
 * তিনটাই আগের মতোই আছে।
 * fix767: জরিমানা/ব্যালেন্স/অন্যান্য/গ্যাসের সারি Schedule-এ —
 * বাকির মতো তারিখ চিপ + নির্দিষ্ট সময়/কত ঘণ্টা আগে, SMS ও কল
 * দুইটাতেই। রেজিস্ট্রেশন/পরিশোধ ঘটনা ঘটলেই যায়, সারি নেই।
 * fix756: সময় পিকার ঠিক — হাইলাইট বক্স লেখার পেছনে, মাঝের
 * সারিতে সিলেক্ট করা বেলা/ঘণ্টা/মিনিট দেখা যায়, স্ক্রল করলে
 * মাঝের লেখা বোল্ড হয়। fix755: শিডিউল পেজ (৮ নম্বর নমুনা) — Access & Password পেজের
 * তৃতীয় বাটন Schedule; নিচে SMS | Call বাটন। সারিতে চাপ দিলে
 * নির্দিষ্ট সময় / কত ঘণ্টা আগে দুটো অপশন খোলে, সময়ের জন্য
 * একটাই বাটন — চাপ দিলে স্ক্রল করে সময় ঠিক করার পেজ ওঠে
 * (৫/৬ নমুনা)। বাকির তারিখ চিপ + "+ তারিখ" দিয়ে ১–৩১ থেকে
 * সিলেক্ট (৭ নমুনা)। শেষে "সেভ করুন" দিলে state.smsSchedule
 * সেভ হয়; পাঠানোর কাজ সার্ভার (poller) এই শিডিউল মেনে করে।
 * Access সুইচগুলো আগের মতোই; এখানে শুধু সময়/তারিখ বদলায়। */
(function () {
  'use strict';
  var B = window.__SCHED || {};
  var KINDS = {
    sms: [['due', 'বাকির SMS'], ['bazar', 'বাজার ডেট SMS'], ['meeting', 'মিটিংয়ের SMS'], ['fixed', 'ফিক্সড মিলের SMS'], ['fine', 'জরিমানার SMS'], ['balance', 'ব্যালেন্স SMS'], ['other', 'অন্যান্য SMS'], ['gas', 'গ্যাস SMS']],
    call: [['due', 'বাকির কল'], ['bazar', 'বাজারের কল'], ['meeting', 'মিটিংয়ের কল'], ['fixed', 'ফিক্সড মিলের কল'], ['balance', 'ব্যালেন্স কল']]
  };
  var DATE_KINDS = ['due', 'fine', 'balance', 'other', 'gas'];
  var DEF = {
    sms: {
      due: { dates: [10, 15, 20, 25], mode: 'fixed', time: '17:30', before: 120 },
      bazar: { mode: 'fixed', time: '20:00', before: 240 },
      meeting: { mode: 'before', time: '18:00', before: 120 },
      fixed: { mode: 'fixed', time: '22:00', before: 120 },
      fine: { dates: [10, 15, 20, 25], mode: 'fixed', time: '17:30', before: 120 },
      balance: { dates: [10, 15, 20, 25], mode: 'fixed', time: '17:30', before: 120 },
      other: { dates: [10, 15, 20, 25], mode: 'fixed', time: '17:30', before: 120 },
      gas: { dates: [10, 15, 20, 25], mode: 'fixed', time: '17:30', before: 120 }
    },
    call: {
      due: { dates: [10, 20], mode: 'fixed', time: '17:00', before: 120 },
      bazar: { mode: 'fixed', time: '19:30', before: 270 },
      meeting: { mode: 'before', time: '18:00', before: 90 },
      fixed: { mode: 'fixed', time: '21:30', before: 150 },
      balance: { dates: [10, 20], mode: 'fixed', time: '17:00', before: 120 }
    }
  };
  var channel = 'sms';
  try { if (localStorage.getItem('scheduleChannel') === 'call') channel = 'call'; } catch (e) {}
  var draft = null, draftBase = '', openKind = null, edit = null;
  function persistEdit() {
    try {
      if (openKind && edit) localStorage.setItem('scheduleEditPage', JSON.stringify({ channel: channel, kind: openKind, edit: edit }));
      else localStorage.removeItem('scheduleEditPage');
    } catch (e) {}
  }
  try {
    var savedPage = JSON.parse(localStorage.getItem('scheduleEditPage') || 'null');
    if (savedPage && (savedPage.channel === 'sms' || savedPage.channel === 'call')
      && KINDS[savedPage.channel].some(function (k) { return k[0] === savedPage.kind; })) {
      channel = savedPage.channel;
      openKind = savedPage.kind;
      edit = normOne(DEF[channel][openKind], savedPage.edit);
    }
  } catch (e) {}

  function bn(s) { return B.bn ? B.bn(String(s)) : String(s); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function normOne(def, v) {
    var o = clone(def);
    if (!v || typeof v !== 'object') return o;
    if (def.dates && Array.isArray(v.dates)) {
      var ds = v.dates.map(Number).filter(function (d) { return d >= 1 && d <= 31; });
      ds = Array.from(new Set(ds)).sort(function (a, b) { return a - b; });
      if (ds.length) o.dates = ds;
    }
    if (v.mode === 'fixed' || v.mode === 'before') o.mode = v.mode;
    if (/^\d{2}:\d{2}$/.test(v.time || '')) o.time = v.time;
    var b = Number(v.before);
    if (Number.isFinite(b) && b >= 15 && b <= 1440) o.before = Math.round(b);
    return o;
  }
  function normAll(v) {
    var out = { sms: {}, call: {} };
    ['sms', 'call'].forEach(function (ch) {
      KINDS[ch].forEach(function (k) {
        out[ch][k[0]] = normOne(DEF[ch][k[0]], v && v[ch] ? v[ch][k[0]] : null);
      });
    });
    return out;
  }
  function saved() { return normAll(B.state ? B.state.smsSchedule : null); }
  function ensureDraft() {
    var s = saved(), sj = JSON.stringify(s);
    if (!draft || (sj !== draftBase && JSON.stringify(draft) === draftBase)) {
      draft = clone(s); draftBase = sj;
    }
  }
  function bela(h) {
    return h >= 5 && h < 12 ? 'সকাল' : h >= 12 && h < 16 ? 'দুপুর'
      : h >= 16 && h < 19 ? 'বিকেল' : h === 19 ? 'সন্ধ্যা' : 'রাত';
  }
  function timeText(t) {
    var p = String(t).split(':').map(Number), h = p[0], m = p[1];
    var h12 = h % 12 || 12;
    return bela(h) + ' ' + bn(h12) + (m ? ':' + bn(String(m).padStart(2, '0')) : 'টা');
  }
  function beforeText(min) {
    var h = Math.floor(min / 60), m = min % 60;
    if (h === 1 && m === 30) return 'দেড় ঘণ্টা আগে';
    var s = '';
    if (h) s += bn(h) + ' ঘণ্টা';
    if (m) s += (s ? ' ' : '') + bn(m) + ' মিনিট';
    return (s || '০ মিনিট') + ' আগে';
  }
  function summary(ch, kind, v) {
    if (DATE_KINDS.indexOf(kind) !== -1) {
      var ds = v.dates.map(bn).join(', ') + ' তারিখ';
      if (v.mode === 'fixed') return ds + ' ' + timeText(v.time) + (String(v.time).endsWith(':00') ? 'য়' : '-এ');
      var mins = 1440 - v.before;
      var t = String(Math.floor(mins / 60) % 24).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
      return ds + ' ' + timeText(t) + (t.endsWith(':00') ? 'য়' : '-এ');
    }
    if (kind === 'bazar') {
      return v.mode === 'fixed'
        ? 'বাজারের আগের দিন ' + timeText(v.time) + (String(v.time).endsWith(':00') ? 'য়' : '-এ')
        : 'বাজারের ' + beforeText(v.before);
    }
    if (kind === 'meeting') {
      return v.mode === 'fixed'
        ? 'মিটিংয়ের দিন ' + timeText(v.time) + (String(v.time).endsWith(':00') ? 'য়' : '-এ')
        : 'মিটিংয়ের ' + beforeText(v.before);
    }
    return v.mode === 'fixed'
      ? 'আগের দিন ' + timeText(v.time) + (String(v.time).endsWith(':00') ? 'য়' : '-এ')
      : 'ফিক্সড মিলের ' + beforeText(v.before);
  }
  function colors(ch) {
    return ch === 'sms'
      ? { main: '#059669', dark: '#047857', head: '#CCFBF1', soft: '#ECFDF5', border: '#A7F3D0' }
      : { main: '#2563EB', dark: '#1D4ED8', head: '#DBEAFE', soft: '#EFF6FF', border: '#BFDBFE' };
  }
  function editorHtml(ch, kind) {
    var c = colors(ch), v = edit;
    var h = '<div style="padding:14px 16px 16px;background:' + c.soft + '">';
    if (DATE_KINDS.indexOf(kind) !== -1) {
      h += '<div style="font-size:12px;font-weight:800;color:#475569;margin-bottom:8px">তারিখ (চাপ দিলে বাদ, + তারিখে নতুন যোগ)</div><div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px">';
      v.dates.forEach(function (d) {
        h += '<button type="button" onclick="SCHEDULE.removeDate(' + d + ')" style="height:32px;padding:0 14px;border-radius:999px;border:none;background:' + c.main + ';color:#fff;font-size:13px;font-weight:800">' + bn(d) + ' ×</button>';
      });
      h += '<button type="button" onclick="SCHEDULE.openDates()" style="height:32px;padding:0 14px;border-radius:999px;border:1.5px dashed ' + c.main + ';background:#fff;color:' + c.dark + ';font-size:13px;font-weight:800">+ তারিখ</button></div>';
    }
    function opt(mode, title, sub) {
      var on = v.mode === mode;
      return '<button type="button" onclick="SCHEDULE.setMode(\'' + mode + '\')" style="flex:1;text-align:left;padding:10px 12px;border-radius:14px;background:' + (on ? c.soft : '#fff') + ';border:1.5px solid ' + (on ? c.main : '#E2E8F0') + '">'
        + '<div style="font-size:13px;font-weight:800;color:' + (on ? c.dark : '#111827') + '">' + (on ? '● ' : '○ ') + title + '</div>'
        + '<div style="font-size:11px;color:#94A3B8;margin-top:2px">' + sub + '</div></button>';
    }
    h += '<div style="display:flex;gap:10px;margin-bottom:14px">'
      + opt('fixed', 'নির্দিষ্ট সময়', v.mode === 'fixed' ? timeText(v.time) : 'চাপ দিয়ে সেট করুন')
      + opt('before', 'কত ঘণ্টা আগে', v.mode === 'before' ? beforeText(v.before) : 'চাপ দিয়ে সেট করুন')
      + '</div>';
    h += '<div style="font-size:12px;font-weight:800;color:#475569;margin-bottom:8px">' + (v.mode === 'fixed' ? 'সময়' : 'কত ঘণ্টা আগে') + '</div>';
    h += '<button type="button" onclick="SCHEDULE.openPicker()" style="width:100%;height:52px;border-radius:14px;background:#fff;border:1.5px solid ' + c.main + ';display:flex;align-items:center;justify-content:space-between;padding:0 16px">'
      + '<span style="font-size:17px;font-weight:800;color:' + c.dark + '">' + (v.mode === 'fixed' ? timeText(v.time) : beforeText(v.before)) + '</span>'
      + '<span style="font-size:12px;font-weight:800;color:' + c.dark + '">পরিবর্তন করুন ›</span></button>';
    h += '<div style="display:flex;gap:10px;margin-top:14px">'
      + '<button type="button" onclick="SCHEDULE.cancelEdit()" style="flex:1;height:44px;border-radius:999px;background:#fff;border:1.5px solid #E2E8F0;font-size:13px;font-weight:800;color:#111827">বাতিল করুন</button>'
      + '<button type="button" onclick="SCHEDULE.okEdit()" style="flex:1;height:44px;border-radius:999px;background:' + c.main + ';border:none;font-size:13px;font-weight:800;color:#fff">ঠিক আছে</button></div></div>';
    return h;
  }
  function pageHtml() {
    var ch = channel, c = colors(ch);
    var k = KINDS[ch].find(function (x) { return x[0] === openKind; });
    var label = k ? k[1] : '';
    var sub = DATE_KINDS.indexOf(openKind) !== -1 ? 'তারিখ ও সময় পরিবর্তন করুন' : 'সময় পরিবর্তন করুন';
    return '<div style="background:#fff;border-radius:24px;overflow:hidden;border:1.5px solid ' + c.border + ';box-shadow:0 1px 3px rgba(0,0,0,.05)">'
      + '<div style="background:' + c.main + ';color:#fff;padding:16px;display:flex;gap:12px;align-items:flex-start">'
      + '<button type="button" onclick="SCHEDULE.cancelEdit()" aria-label="ফিরুন" style="background:none;border:none;color:#fff;font-size:18px;font-weight:800;padding:2px 0;line-height:1;cursor:pointer">←</button>'
      + '<div><div style="font-size:19px;font-weight:800;line-height:1.25">' + label + ' শিডিউল</div>'
      + '<div style="font-size:12px;opacity:.85;margin-top:3px">' + sub + '</div></div></div>'
      + editorHtml(ch, openKind) + '</div>';
  }
  function html() {
    ensureDraft();
    if (openKind && edit) return pageHtml();
    var ch = channel, c = colors(ch);
    var h = '<div style="display:flex;justify-content:center"><div style="display:flex;width:340px;max-width:100%;background:#fff;border-radius:999px;padding:4px;box-shadow:0 1px 3px rgba(0,0,0,.06)">';
    ['sms', 'call'].forEach(function (x) {
      var on = ch === x, col = x === 'sms' ? '#059669' : '#2563EB';
      h += '<button type="button" onclick="SCHEDULE.setChannel(\'' + x + '\')" style="flex:1;height:38px;border-radius:999px;border:none;font-size:14px;font-weight:800;background:' + (on ? col : '#fff') + ';color:' + (on ? '#fff' : col) + '">' + (x === 'sms' ? 'SMS' : 'Call') + '</button>';
    });
    h += '</div></div>';
    h += '<div style="background:#fff;border-radius:24px;overflow:hidden;border:1.5px solid ' + c.border + ';box-shadow:0 1px 3px rgba(0,0,0,.05)">';
    h += '<div style="background:' + c.head + ';color:' + c.dark + ';font-size:15px;font-weight:800;padding:14px 16px">' + (ch === 'sms' ? '✉ SMS শিডিউল' : '📞 কল শিডিউল') + '</div>';
    KINDS[ch].forEach(function (k, i) {
      var kind = k[0];
      h += '<div style="' + (i ? 'border-top:1px solid #F1F5F9;' : '') + '">'
        + '<button type="button" onclick="SCHEDULE.toggleRow(\'' + kind + '\')" style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;background:#fff;border:none;text-align:left">'
        + '<span><span style="display:block;font-size:15px;font-weight:800;color:' + c.dark + '">' + k[1] + '</span>'
        + '<span style="display:block;font-size:12px;color:#94A3B8;margin-top:3px">' + summary(ch, kind, draft[ch][kind]) + '</span></span>'
        + '<span style="width:34px;height:34px;border-radius:50%;background:' + c.soft + ';color:' + c.dark + ';display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;flex-shrink:0">›</span></button></div>';
    });
    h += '</div>';
    h += '<div style="text-align:center;font-size:12px;color:#64748B">যেকোনো সারিতে চাপ দিলে তারিখ ও সময় বদলানো যাবে</div>';
    h += '<button type="button" onclick="SCHEDULE.saveAll()" style="width:100%;height:52px;border-radius:16px;border:none;background:#059669;color:#fff;font-size:15px;font-weight:800">সেভ করুন</button>';
    return h;
  }
  function rerender() { if (B.render) B.render(); }

  /* ---- bottom sheet: scroll picker / date grid ---- */
  var sheet = null;
  function closeSheet() { if (sheet) { sheet.remove(); sheet = null; } }
  function openSheet(inner) {
    closeSheet();
    try { PS(); } catch (e) {}
    sheet = document.createElement('div');
    sheet.style.cssText = 'position:fixed;inset:0;z-index:9500;background:rgba(15,23,42,.45);display:flex;align-items:flex-end;justify-content:center';
    sheet.innerHTML = '<div style="background:#fff;width:100%;max-width:412px;border-radius:24px 24px 0 0;padding:10px 18px 20px;box-sizing:border-box">'
      + '<div style="width:44px;height:5px;border-radius:99px;background:#E2E8F0;margin:2px auto 12px"></div>' + inner + '</div>';
    sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
    document.body.appendChild(sheet);
    return sheet;
  }
  function sheetButtons(okFn, color) {
    return '<div style="display:flex;gap:10px;margin-top:14px">'
      + '<button type="button" onclick="SCHEDULE.closeSheet()" style="flex:1;height:46px;border-radius:999px;background:#fff;border:1.5px solid #E2E8F0;font-size:13px;font-weight:800;color:#111827">বাতিল করুন</button>'
      + '<button type="button" onclick="SCHEDULE.' + okFn + '()" style="flex:1;height:46px;border-radius:999px;background:' + color + ';border:none;font-size:13px;font-weight:800;color:#fff">ঠিক আছে</button></div>';
  }
  var pick = null;
  function column(id, items, selIdx, color) {
    var h = '<div id="' + id + '" onscroll="SCHEDULE.pickScroll(\'' + id + '\')" style="flex:1;text-align:center;position:relative;z-index:1;height:180px;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch">';
    h += '<div style="height:72px"></div>';
    items.forEach(function (it, i) {
      h += '<div data-i="' + i + '" onclick="SCHEDULE.pickTap(\'' + id + '\',' + i + ')" style="height:36px;line-height:36px;scroll-snap-align:center;font-size:16px;cursor:pointer;font-weight:' + (i === selIdx ? '800' : '600') + ';color:' + (i === selIdx ? color : '#94A3B8') + '">' + it + '</div>';
    });
    h += '<div style="height:72px"></div></div>';
    return h;
  }
  function pickerHtml(c, cols) {
    var h = '<style>#schBela::-webkit-scrollbar,#schHour::-webkit-scrollbar,#schMin::-webkit-scrollbar{display:none;width:0;height:0}</style>'
      + '<div style="display:flex;gap:6px;margin-bottom:6px">';
    cols.forEach(function (col) {
      h += '<div style="flex:1;text-align:center;font-size:11px;line-height:14px;font-weight:800;color:#94A3B8">' + col[1] + '</div>';
    });
    h += '</div><div style="position:relative;height:180px">'
      + '<div style="position:absolute;left:0;right:0;top:71px;height:38px;box-sizing:border-box;z-index:0;border-radius:12px;background:' + c.soft + ';border:1.5px solid ' + c.border + ';pointer-events:none"></div>'
      + '<div style="position:relative;display:flex;gap:6px;height:180px">';
    cols.forEach(function (col) { h += column(col[0], col[2], col[3], c.dark); });
    return h + '</div></div>';
  }
  function scrollToSel(id, idx) {
    var set = function () { var el = document.getElementById(id); if (el) el.scrollTop = idx * 36; };
    set();
    if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(set); });
    setTimeout(set, 60);
  }
  function pickScroll(id) {
    var el = document.getElementById(id);
    if (!el || !pick) return;
    var items = el.querySelectorAll('[data-i]');
    var idx = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / 36)));
    if (el.dataset.sel === String(idx)) return;
    el.dataset.sel = String(idx);
    items.forEach(function (it, i) {
      it.style.fontWeight = i === idx ? '800' : '600';
      it.style.color = i === idx ? pick.color : '#94A3B8';
    });
  }
  function pickTap(id, idx) {
    var el = document.getElementById(id);
    if (el) el.scrollTo({ top: idx * 36, behavior: 'smooth' });
  }
  function colIdx(id, count) {
    var el = document.getElementById(id);
    if (!el) return 0;
    return Math.max(0, Math.min(count - 1, Math.round(el.scrollTop / 36)));
  }
  function kindLabel() {
    var k = KINDS[channel].find(function (x) { return x[0] === openKind; });
    return k ? k[1] : '';
  }
  function openPicker() {
    if (!edit) return;
    var c = colors(channel);
    var inner = '';
    if (edit.mode === 'fixed') {
      var p = edit.time.split(':').map(Number);
      var belas = ['সকাল', 'দুপুর', 'বিকেল', 'সন্ধ্যা', 'রাত'];
      var hours = [], mins = [];
      for (var i = 1; i <= 12; i++) hours.push(bn(i));
      for (var j = 0; j < 60; j++) mins.push(bn(String(j).padStart(2, '0')));
      pick = { mode: 'fixed', belas: belas, color: c.dark };
      inner = '<div style="text-align:center;font-size:17px;font-weight:800;color:#111827">সময় সেট করুন</div>'
        + '<div style="text-align:center;font-size:12px;color:#94A3B8;margin:3px 0 14px">' + kindLabel() + '</div>'
        + pickerHtml(c, [['schBela', 'বেলা', belas, belas.indexOf(bela(p[0]))], ['schHour', 'ঘণ্টা', hours, (p[0] % 12 || 12) - 1], ['schMin', 'মিনিট', mins, p[1]]])
        + '<div style="text-align:center;font-size:11px;color:#94A3B8;margin-top:10px">উপরে–নিচে স্ক্রল করে বেলা, ঘণ্টা ও মিনিট ঠিক করুন</div>'
        + sheetButtons('okPicker', c.main);
      openSheet(inner);
      scrollToSel('schBela', belas.indexOf(bela(p[0])));
      scrollToSel('schHour', (p[0] % 12 || 12) - 1);
      scrollToSel('schMin', p[1]);
    } else {
      var hs = [], ms = ['০০', '১৫', '৩০', '৪৫'];
      for (var i2 = 0; i2 <= 24; i2++) hs.push(bn(i2));
      pick = { mode: 'before', color: c.dark };
      inner = '<div style="text-align:center;font-size:17px;font-weight:800;color:#111827">কত ঘণ্টা আগে সেট করুন</div>'
        + '<div style="text-align:center;font-size:12px;color:#94A3B8;margin:3px 0 14px">' + kindLabel() + '</div>'
        + pickerHtml(c, [['schHour', 'ঘণ্টা', hs, Math.floor(edit.before / 60)], ['schMin', 'মিনিট', ms, Math.round((edit.before % 60) / 15) % 4]])
        + '<div style="text-align:center;font-size:11px;color:#94A3B8;margin-top:10px">উপরে–নিচে স্ক্রল করে ঘণ্টা ও মিনিট ঠিক করুন</div>'
        + sheetButtons('okPicker', c.main);
      openSheet(inner);
      scrollToSel('schHour', Math.floor(edit.before / 60));
      scrollToSel('schMin', Math.round((edit.before % 60) / 15) % 4);
    }
  }
  function okPicker() {
    if (!edit || !pick) { closeSheet(); return; }
    if (pick.mode === 'fixed') {
      var b = pick.belas[colIdx('schBela', 5)];
      var h12 = colIdx('schHour', 12) + 1;
      var m = colIdx('schMin', 60);
      var h24;
      if (b === 'সকাল') h24 = h12 % 12;
      else if (b === 'রাত') h24 = h12 >= 8 ? h12 + 12 : h12 % 12;
      else h24 = (h12 % 12) + 12;
      edit.time = String(h24).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    } else {
      var total = colIdx('schHour', 25) * 60 + colIdx('schMin', 4) * 15;
      if (total < 15) { if (B.toast) B.toast('কমপক্ষে ১৫ মিনিট আগে সেট করুন।', 'error'); return; }
      edit.before = Math.min(1440, total);
    }
    closeSheet(); persistEdit(); rerender();
  }
  var datePick = null;
  function openDates() {
    if (!edit) return;
    datePick = edit.dates.slice();
    drawDates();
  }
  function drawDates() {
    var c = colors(channel);
    var inner = '<div style="text-align:center;font-size:17px;font-weight:800;color:#111827">তারিখ সিলেক্ট করুন</div>'
      + '<div style="text-align:center;font-size:12px;color:#94A3B8;margin:3px 0 14px">তারিখে চাপ দিলে যোগ হবে, আবার চাপ দিলে বাদ যাবে</div>'
      + '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px">';
    for (var d = 1; d <= 31; d++) {
      var on = datePick.indexOf(d) !== -1;
      inner += '<button type="button" onclick="SCHEDULE.toggleDate(' + d + ')" style="height:40px;border-radius:12px;border:1.5px solid ' + (on ? c.main : '#E2E8F0') + ';background:' + (on ? c.main : '#F8FAFC') + ';color:' + (on ? '#fff' : '#475569') + ';font-size:14px;font-weight:800">' + bn(d) + '</button>';
    }
    inner += '</div>' + sheetButtons('okDates', c.main);
    openSheet(inner);
  }
  function toggleDate(d) {
    var i = datePick.indexOf(d);
    if (i === -1) datePick.push(d); else datePick.splice(i, 1);
    datePick.sort(function (a, b) { return a - b; });
    drawDates();
  }
  function okDates() {
    if (!datePick.length) { if (B.toast) B.toast('কমপক্ষে একটা তারিখ সিলেক্ট করুন।', 'error'); return; }
    edit.dates = datePick.slice();
    closeSheet(); persistEdit(); rerender();
  }

  window.SCHEDULE = {
    html: html,
    setChannel: function (ch) {
      channel = ch === 'call' ? 'call' : 'sms';
      openKind = null; edit = null; persistEdit();
      try { localStorage.setItem('scheduleChannel', channel); } catch (e) {}
      rerender();
    },
    toggleRow: function (kind) {
      ensureDraft();
      if (openKind === kind) { openKind = null; edit = null; }
      else { openKind = kind; edit = clone(draft[channel][kind]); }
      persistEdit(); rerender();
    },
    setMode: function (mode) { if (edit) { edit.mode = mode; persistEdit(); rerender(); } },
    removeDate: function (d) {
      if (!edit) return;
      if (edit.dates.length <= 1) { if (B.toast) B.toast('কমপক্ষে একটা তারিখ থাকতে হবে।', 'error'); return; }
      edit.dates = edit.dates.filter(function (x) { return x !== d; });
      persistEdit(); rerender();
    },
    openDates: openDates, toggleDate: toggleDate, okDates: okDates,
    openPicker: openPicker, okPicker: okPicker, closeSheet: closeSheet, pickScroll: pickScroll, pickTap: pickTap,
    cancelEdit: function () { openKind = null; edit = null; persistEdit(); rerender(); },
    okEdit: function () {
      if (!edit || !openKind) return;
      draft[channel][openKind] = clone(edit);
      openKind = null; edit = null; persistEdit();
      rerender();
    },
    saveAll: function () {
      ensureDraft();
      if (openKind && edit) { draft[channel][openKind] = clone(edit); openKind = null; edit = null; persistEdit(); }
      if (B.state) B.state.smsSchedule = clone(draft);
      if (B.save) B.save();
      draftBase = JSON.stringify(saved());
      if (B.toast) B.toast('শিডিউল সেভ হয়েছে।', 'success');
      rerender();
    }
  };
  rerender();
})();
