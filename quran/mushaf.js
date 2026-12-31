/* fix856: মুসহাফ পড়ুন — ছাপা মুসহাফের পৃষ্ঠা (stream + browser cache),
   বাংলা উচ্চারণ ও বাংলা অর্থ। Lazy module; bridge: window.__M */
(function () {
  'use strict';
  var B = window.__M || {};
  var bn = B.bn || function (n) { return String(n); };
  var esc = B.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var names = B.names || [];
  var mode = 'mushaf', page = 1, touchX = null, touchY = null;
  var dataCache = {}, dataBusy = {}, dataErr = {};
  var JUZ_START = [1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
  try {
    var m = localStorage.getItem('mushafMode');
    if (m === 'mushaf' || m === 'pron' || m === 'meaning') mode = m;
    var p = parseInt(localStorage.getItem('mushafPage') || '1', 10);
    if (p >= 1 && p <= 604) page = p;
  } catch (e) {}
  function save() {
    try { localStorage.setItem('mushafMode', mode); localStorage.setItem('mushafPage', String(page)); } catch (e) {}
  }
  function render() { if (B.render) B.render(); }
  function para() {
    var j = 1;
    for (var i = 0; i < JUZ_START.length; i++) if (page >= JUZ_START[i]) j = i + 1;
    return j;
  }
  function imgUrl(p, stage) {
    if (!stage) return 'https://android.quran.com/data/width_1260/page' + ('00' + p).slice(-3) + '.png';
    return (stage > 1 ? 'https://raw.githubusercontent.com/SakinaDevGroup/mushaf-madani-cdn/main/light/p'
      : 'https://cdn.jsdelivr.net/gh/SakinaDevGroup/mushaf-madani-cdn@main/light/p') + p + '.png';
  }
  function preload() {
    [page - 1, page + 1].forEach(function (p) {
      if (p >= 1 && p <= 604) { var i = new Image(); i.src = imgUrl(p); }
    });
  }
  function setMode(m) {
    if (m !== 'mushaf' && m !== 'pron' && m !== 'meaning') return;
    mode = m; save(); render();
  }
  function go(p) {
    p = Math.round(Number(p));
    if (!(p >= 1 && p <= 604)) { if (B.toast) B.toast('পৃষ্ঠা নম্বর ১ থেকে ৬০৪-এর মধ্যে লিখুন।', 'error'); return; }
    page = p; save(); render();
  }
  function step(d) { go(page + d); }
  function jump() {
    var el = document.getElementById('mushafPageInput');
    var v = el ? String(el.value || '').replace(/[০-৯]/g, function (c) { return '০১২৩৪৫৬৭৮৯'.indexOf(c); }) : '';
    go(parseInt(v, 10));
  }
  function touchStart(ev) {
    var t = ev.touches && ev.touches[0];
    touchX = t ? t.clientX : null; touchY = t ? t.clientY : null;
  }
  function touchEnd(ev) {
    var t = ev.changedTouches && ev.changedTouches[0];
    if (!t || touchX == null) return;
    var dx = t.clientX - touchX, dy = t.clientY - touchY;
    touchX = touchY = null;
    if (Math.abs(dx) < 55 || Math.abs(dx) <= Math.abs(dy)) return;
    /* বইয়ের মতো: বামে টানলে পরের পৃষ্ঠা, ডানে টানলে আগের পৃষ্ঠা */
    if (dx < 0 && page < 604) step(1);
    else if (dx > 0 && page > 1) step(-1);
  }
  function imgErr(el) {
    var f = +(el.dataset.f || 0);
    if (f < 2) { el.dataset.f = String(f + 1); el.src = imgUrl(page, f + 1); return; }
    el.style.display = 'none';
    var box = document.getElementById('mushafImgErr');
    if (box) box.style.display = 'block';
  }
  function ensureData() {
    if (dataCache[page] || dataBusy[page]) return;
    try {
      var c = JSON.parse(localStorage.getItem('mushafPageData' + page) || 'null');
      if (Array.isArray(c) && c.length) { dataCache[page] = c; return; }
    } catch (e) {}
    var p = page;
    dataBusy[p] = 1; delete dataErr[p];
    var get = function (edition) {
      return fetch('https://api.alquran.cloud/v1/page/' + p + '/' + edition)
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) {
          var ayahs = d && d.data && d.data.ayahs;
          if (!Array.isArray(ayahs) || !ayahs.length) throw 0;
          return ayahs;
        });
    };
    Promise.all([get('quran-uthmani'), get('bn.bengali')]).then(function (res) {
      var ar = res[0], bnl = res[1];
      if (ar.length !== bnl.length) throw 0;
      var rows = ar.map(function (a, i) {
        return [a.surah && a.surah.number, a.numberInSurah,
          String(a.text || '').replace(/^\ufeff/, ''), String(bnl[i].text || '')];
      });
      dataCache[p] = rows;
      try { localStorage.setItem('mushafPageData' + p, JSON.stringify(rows)); } catch (e) {}
    }).catch(function () { dataErr[p] = 1; }).then(function () {
      delete dataBusy[p];
      if (page === p && mode !== 'mushaf') render();
    });
  }
  function retry() { delete dataErr[page]; ensureData(); render(); }
  function pills() {
    var btn = function (m, label) {
      var on = mode === m;
      return '<button type="button" onclick="MUSHAF.setMode(\'' + m + '\')" style="flex:1;height:30px;border:none;border-radius:999px;cursor:pointer;font-family:inherit;font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;' +
        (on ? 'background:#059669;color:#fff' : 'background:transparent;color:#64748B') + '">' + label + '</button>';
    };
    return '<div style="background:#fff;border:1px solid #CBD5E1;border-radius:999px;padding:3px;display:flex;box-sizing:border-box;margin-bottom:12px">' +
      btn('mushaf', 'মুসহাফ') + btn('pron', 'উচ্চারণ') + btn('meaning', 'অর্থ') + '</div>';
  }
  function controls() {
    var prevOff = page <= 1, nextOff = page >= 604;
    var base = 'flex:1;height:42px;border-radius:14px;font-family:inherit;font-size:15px;font-weight:800;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:6px;';
    return '<div style="display:flex;gap:8px;margin-top:12px">' +
      '<button type="button" onclick="MUSHAF.step(-1)"' + (prevOff ? ' disabled' : '') + ' style="' + base + 'background:#FFFFFF;color:#0F766E;border:1.5px solid #0F766E;cursor:' + (prevOff ? 'default' : 'pointer') + ';opacity:' + (prevOff ? '.45' : '1') + '">← আগের পৃষ্ঠা (' + bn(Math.max(1, page - 1)) + ')</button>' +
      '<button type="button" onclick="MUSHAF.step(1)"' + (nextOff ? ' disabled' : '') + ' style="' + base + 'background:#0F766E;color:#FFFFFF;border:1.5px solid #0F766E;cursor:' + (nextOff ? 'default' : 'pointer') + ';opacity:' + (nextOff ? '.45' : '1') + '">পরের পৃষ্ঠা (' + bn(Math.min(604, page + 1)) + ') →</button></div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin-top:12px">' +
      '<span style="font-size:13px;font-weight:800;color:#111827;white-space:nowrap">পৃষ্ঠা নম্বর লিখুন:</span>' +
      '<input id="mushafPageInput" type="text" inputmode="numeric" value="' + bn(page) + '" onkeydown="if(event.key===\'Enter\')MUSHAF.jump()" style="width:64px;height:38px;border:1.5px solid #D1D5DB;border-radius:12px;text-align:center;font-family:inherit;font-size:15px;font-weight:800;color:#111827;box-sizing:border-box;outline:none;background:#FFFFFF">' +
      '<button type="button" onclick="MUSHAF.jump()" style="height:38px;padding:0 20px;background:#0F766E;color:#FFFFFF;border:none;border-radius:12px;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer">যান</button>' +
      '<span style="margin-left:auto;font-size:13px;font-weight:800;color:#64748B;white-space:nowrap">পারা ' + bn(para()) + '</span></div>';
  }
  function mushafBody() {
    preload();
    return '<div ontouchstart="MUSHAF.touchStart(event)" ontouchend="MUSHAF.touchEnd(event)" style="background:#FFFFFF;border:1px solid #D1D5DB;border-radius:6px;box-shadow:3px 3px 0 #D1FAE5;overflow:hidden;box-sizing:border-box">' +
      '<img src="' + imgUrl(page) + '" alt="মুসহাফের পৃষ্ঠা ' + bn(page) + '" onerror="MUSHAF.imgErr(this)" style="display:block;width:100%;height:auto;min-height:420px;object-fit:contain;background:#FFFFFF">' +
      '<div id="mushafImgErr" style="display:none;padding:34px 16px;text-align:center;color:#B91C1C;font-size:13.5px;font-weight:700;line-height:1.8">পৃষ্ঠাটা লোড করা যাচ্ছে না।<br>ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</div></div>' +
      '<div style="text-align:center;font-size:12px;color:#64748B;line-height:1.7;margin-top:10px">ছাপা মুসহাফের পৃষ্ঠা — পৃষ্ঠা ' + bn(page) + ' / ' + bn(604) + ', আঙুল দিয়ে টেনে পৃষ্ঠা উল্টানো যাবে</div>';
  }
  function textBody() {
    ensureData();
    var rows = dataCache[page];
    if (!rows) {
      if (dataErr[page]) return '<div style="padding:24px 16px;text-align:center;color:#B91C1C;font-size:13.5px;font-weight:700;line-height:1.8">ইন্টারনেট সংযোগ পাওয়া যায়নি।<br><button type="button" onclick="MUSHAF.retry()" style="margin-top:8px;background:#0F766E;color:#FFFFFF;border:none;border-radius:12px;padding:9px 22px;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer">আবার চেষ্টা করুন</button></div>';
      return '<div style="padding:26px;text-align:center;color:#0F766E;font-size:14px;font-weight:800">লোড হচ্ছে...</div>';
    }
    var lastSurah = 0;
    var html = rows.map(function (r) {
      var head = '';
      if (r[0] !== lastSurah) {
        lastSurah = r[0];
        head = '<div style="background:#CCFBF1;color:#115E59;border-radius:12px;padding:8px 12px;font-size:14px;font-weight:800;margin:0 0 8px">সূরা ' + esc(names[r[0] - 1] || '') + '</div>';
      }
      var extra;
      if (mode === 'pron') {
        extra = '<img src="https://quranapibn.sayed.app/images/bengaliP/' + r[0] + '/' + r[0] + '-' + r[1] + '.png" alt="বাংলা উচ্চারণ" loading="lazy" onerror="this.style.display=\'none\'" style="display:block;max-width:100%;height:auto;margin-top:8px">';
      } else {
        extra = '<div style="font-size:13.5px;line-height:1.8;color:#4B5563;margin-top:6px">' + esc(r[3]) + '</div>';
      }
      return head + '<div style="background:#F0FDF9;border:1.5px solid #A7F3D0;border-radius:14px;padding:10px 12px;margin-bottom:8px;box-sizing:border-box">' +
        '<span style="display:flex;align-items:flex-start;gap:10px"><span style="width:28px;height:28px;border-radius:50%;background:#0F766E;color:#FFFFFF;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0">' + bn(r[1]) + '</span>' +
        '<span dir="rtl" style="flex:1;text-align:right;font-size:19px;line-height:1.8;color:#111827">' + esc(r[2]) + '</span></span>' + extra + '</div>';
    }).join('');
    return html + '<div style="text-align:center;font-size:12px;color:#64748B;line-height:1.7">পৃষ্ঠা ' + bn(page) + ' / ' + bn(604) + ' — ' + (mode === 'pron' ? 'আরবির নিচে বাংলা উচ্চারণ' : 'আরবির নিচে বাংলা অর্থ') + '</div>';
  }
  function renderPage() {
    return '<div style="background:#FFFFFF;border:1.5px solid #A7F3D0;border-radius:16px;padding:12px;box-sizing:border-box">' +
      pills() + (mode === 'mushaf' ? mushafBody() : textBody()) + controls() + '</div>';
  }
  window.MUSHAF = {
    render: renderPage, setMode: setMode, go: go, step: step, jump: jump,
    touchStart: touchStart, touchEnd: touchEnd, imgErr: imgErr, retry: retry
  };
})();
