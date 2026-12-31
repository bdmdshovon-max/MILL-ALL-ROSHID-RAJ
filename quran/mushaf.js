/* fix861: মুসহাফ পড়ুন — সব পেজের মাপ সমান (কভারসহ একই উচ্চতা),
   উচ্চারণ/অর্থেরও আলাদা কভার (নমুনা ১৯৯), আর তিনটার পেজ আলাদা আলাদা
   মনে থাকবে (একটায় পৃষ্ঠা ৩ থাকলে অন্যটা ৩ হবে না, নিজের জায়গা/কভার
   থেকে খুলবে)। পাতা উল্টানোর অ্যানিমেশন তিনটাতেই; টাচে উল্টানো বন্ধ।
   ব্যাকগ্রাউন্ড বক্স ছাড়া, ছাপা মুসহাফের পৃষ্ঠা (stream + cache)।
   Lazy module; bridge: window.__M */
(function () {
  'use strict';
  var B = window.__M || {};
  var bn = B.bn || function (n) { return String(n); };
  var esc = B.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var names = B.names || [];
  var mode = 'mushaf', page = 1, cover = false;
  var dataCache = {}, dataBusy = {}, dataErr = {};
  var JUZ_START = [1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
  /* মাদানী মুসহাফে কোন সূরা কোন পৃষ্ঠায় শুরু (১১৪ সূরা); PREV = যে পৃষ্ঠায়
     আগের সূরার শেষ অংশও আছে — দুটোই পৃষ্ঠা ধরে যাচাই করা (fix859) */
  var SURAH_START = [1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];
  var PREV_PAGE = [106,221,235,255,267,293,312,359,385,396,404,434,440,458,467,489,502,515,520,523,528,531,534,537,545,551,554,564,566,568,570,575,577,578,580,583,589,592,594,596,599,600];
  /* তিনটার পেজ সম্পূর্ণ আলাদা: মুসহাফে পৃষ্ঠা ৩ থাকলে উচ্চারণ/অর্থ ৩ হবে না —
     প্রতিটা নিজের শেষ জায়গা থেকে, না থাকলে নিজের কভার থেকে খুলবে */
  var pos = { mushaf: { p: 1, c: true }, pron: { p: 1, c: true }, meaning: { p: 1, c: true } };
  try {
    var m = localStorage.getItem('mushafMode');
    if (m === 'mushaf' || m === 'pron' || m === 'meaning') mode = m;
    ['mushaf', 'pron', 'meaning'].forEach(function (k) {
      var v = JSON.parse(localStorage.getItem('mushafPos_' + k) || 'null');
      if (v && v.p >= 1 && v.p <= 604) pos[k] = { p: Math.round(v.p), c: !!v.c };
    });
    /* পুরনো এক-পেজের হিসাব শুধু তখনকার বাটনটাতেই যাবে, বাকি দুটো কভার থেকে */
    if (!localStorage.getItem('mushafPos_' + mode)) {
      var p = parseInt(localStorage.getItem('mushafPage') || '1', 10);
      if (p >= 1 && p <= 604) pos[mode] = { p: p, c: p === 1 };
    }
  } catch (e) {}
  page = pos[mode].p; cover = pos[mode].c;
  function save() {
    pos[mode] = { p: page, c: cover };
    try {
      localStorage.setItem('mushafMode', mode);
      localStorage.setItem('mushafPage', String(page));
      ['mushaf', 'pron', 'meaning'].forEach(function (k) {
        localStorage.setItem('mushafPos_' + k, JSON.stringify(pos[k]));
      });
    } catch (e) {}
  }
  function render() { if (B.render) B.render(); }
  function paraOf(p) {
    var j = 1;
    for (var i = 0; i < JUZ_START.length; i++) if (p >= JUZ_START[i]) j = i + 1;
    return j;
  }
  function para() { return paraOf(page); }
  function surahsOf(p) {
    var base = [];
    for (var n = 1; n <= 114; n++) if (SURAH_START[n - 1] === p) base.push(n);
    if (!base.length) {
      var cur = 1;
      for (var m = 1; m <= 114; m++) if (SURAH_START[m - 1] < p) cur = m;
      return [cur];
    }
    if (PREV_PAGE.indexOf(p) >= 0 && base[0] > 1) base.unshift(base[0] - 1);
    return base;
  }
  function shortName(n) {
    return String(names[n - 1] || '').replace(/^(আল|আন|আত|আর|আশ|আস|আয|আদ)-/, '');
  }
  /* নমুনা ১৯৭: সাদা বইয়ের বক্সের ভিতরে ছাপা পৃষ্ঠার ঠিক উপরে হেডার —
     বামে সূরা, মাঝে পারা, ডানে পৃষ্ঠা, নিচে পাতলা সবুজ দাগ। কভারে নেই। */
  function pageHeader(p) {
    var label = 'সূরা ' + surahsOf(p).map(shortName).join(' • ');
    return '<div style="display:flex;align-items:center;gap:8px;height:38px;padding:0 14px;border-bottom:1px solid #A7F3D0;color:#0F766E;font-size:13.5px;font-weight:800;line-height:1.35;background:#FFFFFF;box-sizing:border-box;flex-shrink:0">' +
      '<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(label) + '</span>' +
      '<span style="white-space:nowrap">পারা ' + bn(paraOf(p)) + '</span>' +
      '<span style="flex:1;min-width:0;text-align:right;white-space:nowrap">পৃষ্ঠা ' + bn(p) + ' / ' + bn(604) + '</span></div>';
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
    pos[mode] = { p: page, c: cover };
    mode = m; page = pos[m].p; cover = pos[m].c;
    save(); render();
  }
  function go(p) {
    p = Math.round(Number(p));
    if (!(p >= 1 && p <= 604)) { if (B.toast) B.toast('পৃষ্ঠা নম্বর ১ থেকে ৬০৪-এর মধ্যে লিখুন।', 'error'); return; }
    page = p; cover = false; save(); render();
  }
  function jump() {
    var el = document.getElementById('mushafPageInput');
    var v = el ? String(el.value || '').replace(/[০-৯]/g, function (c) { return '০১২৩৪৫৬৭৮৯'.indexOf(c); }) : '';
    go(parseInt(v, 10));
  }
  function imgErr(el) {
    var f = +(el.dataset.f || 0), p = +(el.dataset.p || page);
    if (f < 2) { el.dataset.f = String(f + 1); el.src = imgUrl(p, f + 1); return; }
    el.style.display = 'none';
    var box = document.getElementById('mushafImgErr');
    if (box) box.style.display = 'block';
  }

  /* ---------- কভার ও পাতা উল্টানো ---------- */
  function coverFace(fill) {
    var cv = mode === 'pron'
      ? { bg: 'linear-gradient(160deg,#0A4D5C 0%,#063B47 55%,#042A33 100%)', badge: 'বাংলা উচ্চারণ', sub: 'আরবির নিচে বাংলা উচ্চারণসহ<br>বই আকারে পড়ুন — মোট ' + bn(604) + ' পৃষ্ঠা', tc: '#CFFAFE' }
      : mode === 'meaning'
      ? { bg: 'linear-gradient(160deg,#5B3A17 0%,#4A2E12 55%,#2E1C08 100%)', badge: 'বাংলা অর্থ', sub: 'আরবির নিচে বাংলা অর্থসহ<br>বই আকারে পড়ুন — মোট ' + bn(604) + ' পৃষ্ঠা', tc: '#FDE68A' }
      : { bg: 'linear-gradient(160deg,#065F46 0%,#064E3B 55%,#022C22 100%)', badge: '', sub: 'ছাপা মুসহাফের মতো বই আকারে পড়ুন<br>মোট ' + bn(604) + ' পৃষ্ঠা', tc: '#A7F3D0' };
    return '<div style="position:relative;box-sizing:border-box;height:100%;' +
      'background:' + cv.bg + ';color:#FDE68A;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:34px 22px;overflow:hidden">' +
      '<div style="position:absolute;inset:10px;border:2px solid #D4AF37;border-radius:4px;pointer-events:none"></div>' +
      '<div style="position:absolute;inset:16px;border:1px solid rgba(212,175,55,.55);border-radius:3px;pointer-events:none"></div>' +
      '<div style="width:92px;height:92px;border:2px solid #D4AF37;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:40px;color:#FDE68A;margin-bottom:18px;background:rgba(212,175,55,.08)">۞</div>' +
      '<div dir="rtl" style="font-size:44px;font-weight:800;line-height:1.5;color:#FDE68A">القرآن الكريم</div>' +
      '<div style="font-size:21px;font-weight:800;color:#FEF3C7;margin-top:6px">আল-কুরআনুল কারীম</div>' +
      (cv.badge ? '<div style="margin-top:14px;border:1.5px solid #D4AF37;border-radius:999px;padding:6px 26px;font-size:17px;font-weight:800;color:#FFFFFF;background:rgba(0,0,0,.18)">' + cv.badge + '</div>' : '') +
      '<div style="width:64px;height:2px;background:#D4AF37;margin:18px 0"></div>' +
      '<div style="font-size:13.5px;font-weight:700;line-height:1.9;color:' + cv.tc + '">' + cv.sub + '</div>' +
      '<div style="margin-top:22px;border:1.5px solid #D4AF37;border-radius:999px;padding:8px 18px;font-size:13px;font-weight:800;color:#FDE68A;background:rgba(0,0,0,.18)">বামে টানলে বা বই খুলুন বাটনে বই খুলবে</div></div>';
  }
  /* নমুনা ১৯৮: উচ্চারণ/অর্থ একটানা বইয়ের পৃষ্ঠা — হেডার, আয়াতের মাঝে
     হালকা ড্যাশ দাগ, আলাদা কার্ড নয়। */
  function ayahsHtml(rows) {
    return rows.map(function (r, i) {
      var extra;
      if (mode === 'pron') {
        extra = '<img src="https://quranapibn.sayed.app/images/bengaliP/' + r[0] + '/' + r[0] + '-' + r[1] + '.png" alt="বাংলা উচ্চারণ" loading="lazy" onerror="this.style.display=\'none\'" style="display:block;max-width:100%;height:auto;margin-top:8px">';
      } else {
        extra = '<div style="font-size:13.5px;line-height:1.8;color:#4B5563;margin-top:6px">' + esc(r[3]) + '</div>';
      }
      return '<div style="padding:12px 14px;box-sizing:border-box;' + (i ? 'border-top:1px dashed #CBD5E1;' : '') + '">' +
        '<span style="display:flex;align-items:flex-start;gap:10px"><span style="width:28px;height:28px;border-radius:50%;background:#0F766E;color:#FFFFFF;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0">' + bn(r[1]) + '</span>' +
        '<span dir="rtl" style="flex:1;text-align:right;font-size:19px;line-height:1.8;color:#111827">' + esc(r[2]) + '</span></span>' + extra + '</div>';
    }).join('');
  }
  function textFace(p, fill) {
    var rows = dataCache[p], inner;
    if (rows) inner = ayahsHtml(rows);
    else if (dataErr[p] && p === page && !fill) inner = '<div style="padding:24px 16px;text-align:center;color:#B91C1C;font-size:13.5px;font-weight:700;line-height:1.8">ইন্টারনেট সংযোগ পাওয়া যায়নি।<br><button type="button" onclick="MUSHAF.retry()" style="margin-top:8px;background:#0F766E;color:#FFFFFF;border:none;border-radius:12px;padding:9px 22px;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer">আবার চেষ্টা করুন</button></div>';
    else inner = '<div style="padding:26px;text-align:center;color:#0F766E;font-size:14px;font-weight:800">লোড হচ্ছে...</div>';
    return '<div style="display:flex;flex-direction:column;background:#FFFFFF;box-sizing:border-box;height:100%;overflow:hidden">' +
      pageHeader(p) + '<div style="flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch">' + inner + '</div></div>';
  }
  function faceHtml(p, fill) {
    if (p === 0) return coverFace(fill);
    if (mode !== 'mushaf') return textFace(p, fill);
    return '<div style="display:flex;flex-direction:column;background:#FFFFFF;box-sizing:border-box;height:100%;overflow:hidden">' +
      pageHeader(p) +
      '<img src="' + imgUrl(p) + '" data-p="' + p + '" alt="মুসহাফের পৃষ্ঠা ' + bn(p) + '" onerror="MUSHAF.imgErr(this)" draggable="false" style="display:block;width:100%;flex:1;min-height:0;object-fit:contain;background:#FFFFFF;-webkit-user-drag:none;user-select:none"></div>';
  }
  var flip = null; /* {dir,target,prog,anim} */
  var drag = null; /* {x,y,w,started} */
  var lastDragEnd = 0;
  function sheetEl() { return document.getElementById('mushafSheet'); }
  function underEl() { return document.getElementById('mushafUnder'); }
  function targetFor(dir) {
    if (cover) return dir > 0 ? 1 : null;
    var t = page + dir;
    /* কভার (০) তিনটাতেই পৃষ্ঠা ১-এর আগে, প্রতিটার নিজের কভার */
    return (t >= 0 && t <= 604) ? t : null;
  }
  function beginFlip(dir) {
    if (flip) return false;
    var target = targetFor(dir);
    var sheet = sheetEl(), under = underEl();
    if (target == null || !sheet || !under) return false;
    if (target >= 1 && mode === 'mushaf') { var i = new Image(); i.src = imgUrl(target); }
    if (target >= 1 && mode !== 'mushaf') ensureData(target);
    var cur = cover ? 0 : page;
    under.innerHTML = faceHtml(dir > 0 ? target : cur, false);
    sheet.innerHTML = faceHtml(dir > 0 ? cur : target, true) +
      '<div id="mushafShade" style="position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.38),rgba(0,0,0,0) 55%);opacity:0"></div>';
    sheet.style.display = 'block';
    sheet.style.transition = 'none';
    flip = { dir: dir, target: target, prog: 0, anim: false };
    setProg(0);
    return true;
  }
  function setProg(p) {
    if (!flip) return;
    flip.prog = Math.max(0, Math.min(1, p));
    var sheet = sheetEl();
    if (!sheet) return;
    var ang = flip.dir > 0 ? -90 * flip.prog : -90 * (1 - flip.prog);
    sheet.style.transform = 'rotateY(' + ang + 'deg)';
    var shade = document.getElementById('mushafShade');
    if (shade) shade.style.opacity = String(0.85 * (flip.dir > 0 ? flip.prog : 1 - flip.prog));
  }
  function endFlip(complete) {
    if (!flip || flip.anim) return;
    var sheet = sheetEl(), f = flip;
    if (!sheet) { flip = null; return; }
    f.anim = true;
    var from = f.prog, to = complete ? 1 : 0;
    var dur = Math.max(120, 340 * Math.abs(to - from)), t0 = null;
    function frame(ts) {
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      setProg(from + (to - from) * e);
      if (k < 1) { requestAnimationFrame(frame); return; }
      flip = null;
      if (complete) {
        if (f.target === 0) { cover = true; page = 1; }
        else { cover = false; page = f.target; }
        save(); render();
      } else {
        render();
      }
    }
    requestAnimationFrame(frame);
  }
  function step(d) {
    if (flip) return;
    if (beginFlip(d)) { endFlip(true); return; }
    if (cover && d > 0) { cover = false; page = 1; save(); render(); return; }
    go(page + d);
  }
  /* টাচে পৃষ্ঠা উল্টানো বন্ধ — শুধু টেনে বা আগের/পরের বাটনে উল্টাবে */
  function coverTap() {}
  function touchStart(ev) {
    var t = ev.touches && ev.touches[0];
    if (!t || flip) { drag = null; return; }
    var wrap = document.getElementById('mushafFlipWrap');
    drag = { x: t.clientX, y: t.clientY, w: wrap ? wrap.clientWidth : 320, started: false };
  }
  function touchMove(ev) {
    var t = ev.touches && ev.touches[0];
    if (!t || !drag) return;
    var dx = t.clientX - drag.x, dy = t.clientY - drag.y;
    if (!drag.started) {
      if (Math.abs(dx) < 12) return;
      if (Math.abs(dx) <= Math.abs(dy)) { drag = null; return; }
      if (!beginFlip(dx < 0 ? 1 : -1)) { drag = null; return; }
      drag.started = true;
    }
    if (ev.cancelable) ev.preventDefault();
    setProg(Math.abs(dx) / Math.max(160, drag.w * 0.72));
  }
  function touchEnd(ev) {
    if (drag && drag.started && flip) {
      lastDragEnd = Date.now();
      endFlip(flip.prog > 0.5);
    }
    drag = null;
  }

  function ensureData(p) {
    if (!(p >= 1 && p <= 604)) return;
    if (dataCache[p] || dataBusy[p]) return;
    try {
      var c = JSON.parse(localStorage.getItem('mushafPageData' + p) || 'null');
      if (Array.isArray(c) && c.length) { dataCache[p] = c; return; }
    } catch (e) {}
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
      if (mode === 'mushaf') return;
      if (flip && flip.target === p) {
        /* উল্টানোর মাঝে ডেটা এলে অ্যানিমেশন না ভেঙে মুখটা বদলে দাও */
        var under = underEl(), sheet = sheetEl();
        if (flip.dir > 0 && under) under.innerHTML = faceHtml(p, false);
        if (flip.dir < 0 && sheet) {
          sheet.innerHTML = faceHtml(p, true) +
            '<div id="mushafShade" style="position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.38),rgba(0,0,0,0) 55%);opacity:0"></div>';
          setProg(flip.prog);
        }
        return;
      }
      if (page === p && !cover) render();
    });
  }
  function retry() { delete dataErr[page]; ensureData(page); render(); }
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
    var base = 'flex:1;height:42px;border-radius:14px;font-family:inherit;font-size:15px;font-weight:800;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:6px;';
    var prevOff, nextOff, prevLabel, nextLabel;
    if (cover) {
      prevOff = true; nextOff = false;
      prevLabel = '← আগের পৃষ্ঠা';
      nextLabel = 'বই খুলুন (পৃষ্ঠা ' + bn(1) + ') →';
    } else if (page === 1) {
      prevOff = false; nextOff = false;
      prevLabel = '← কভার';
      nextLabel = 'পরের পৃষ্ঠা (' + bn(2) + ') →';
    } else {
      prevOff = page <= 1; nextOff = page >= 604;
      prevLabel = '← আগের পৃষ্ঠা (' + bn(Math.max(1, page - 1)) + ')';
      nextLabel = 'পরের পৃষ্ঠা (' + bn(Math.min(604, page + 1)) + ') →';
    }
    return '<div style="display:flex;gap:8px;margin-top:12px">' +
      '<button type="button" onclick="MUSHAF.step(-1)"' + (prevOff ? ' disabled' : '') + ' style="' + base + 'background:#FFFFFF;color:#0F766E;border:1.5px solid #0F766E;cursor:' + (prevOff ? 'default' : 'pointer') + ';opacity:' + (prevOff ? '.45' : '1') + '">' + prevLabel + '</button>' +
      '<button type="button" onclick="MUSHAF.step(1)"' + (nextOff ? ' disabled' : '') + ' style="' + base + 'background:#0F766E;color:#FFFFFF;border:1.5px solid #0F766E;cursor:' + (nextOff ? 'default' : 'pointer') + ';opacity:' + (nextOff ? '.45' : '1') + '">' + nextLabel + '</button></div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin-top:12px">' +
      '<span style="font-size:13px;font-weight:800;color:#111827;white-space:nowrap">পৃষ্ঠা নম্বর লিখুন:</span>' +
      '<input id="mushafPageInput" type="text" inputmode="numeric" value="' + bn(page) + '" onkeydown="if(event.key===\'Enter\')MUSHAF.jump()" style="width:64px;height:38px;border:1.5px solid #D1D5DB;border-radius:12px;text-align:center;font-family:inherit;font-size:15px;font-weight:800;color:#111827;box-sizing:border-box;outline:none;background:#FFFFFF">' +
      '<button type="button" onclick="MUSHAF.jump()" style="height:38px;padding:0 20px;background:#0F766E;color:#FFFFFF;border:none;border-radius:12px;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer">যান</button>' +
      '<span style="margin-left:auto;font-size:13px;font-weight:800;color:#64748B;white-space:nowrap">পারা ' + bn(para()) + '</span></div>';
  }
  /* তিন অবস্থাতেই একই বইয়ের বক্স + পাতা উল্টানো; টাচে উল্টাবে না,
     শুধু আঙুল টানলে বা আগের/পরের বাটনে উল্টাবে। */
  function bookWrap(cur) {
    /* সব পেজের মাপ সমান: প্রস্থ অনুযায়ী নির্দিষ্ট অনুপাতের উচ্চতা
       (ছাপা পৃষ্ঠা 1260×2038 + হেডার), কভার/উচ্চারণ/অর্থও একই মাপে */
    return '<div id="mushafFlipWrap" ontouchstart="MUSHAF.touchStart(event)" ontouchmove="MUSHAF.touchMove(event)" ontouchend="MUSHAF.touchEnd(event)" ontouchcancel="MUSHAF.touchEnd(event)" style="position:relative;background:#FFFFFF;border:1px solid #D1D5DB;border-radius:6px;box-shadow:3px 3px 0 #D1FAE5;overflow:hidden;box-sizing:border-box;perspective:1400px;touch-action:pan-y;aspect-ratio:29/50">' +
      '<div id="mushafUnder" style="height:100%">' + faceHtml(cur, false) + '</div>' +
      '<div id="mushafSheet" style="display:none;position:absolute;inset:0;transform-origin:left center;backface-visibility:hidden;will-change:transform;background:#FFFFFF;box-shadow:6px 0 18px rgba(0,0,0,.18)"></div>' +
      '<div id="mushafImgErr" style="display:none;position:absolute;left:0;right:0;bottom:0;background:#FFFFFF;padding:20px 16px;text-align:center;color:#B91C1C;font-size:13.5px;font-weight:700;line-height:1.8">পৃষ্ঠাটা লোড করা যাচ্ছে না।<br>ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</div></div>';
  }
  function mushafBody() {
    preload();
    return bookWrap(cover ? 0 : page) +
      '<div style="text-align:center;font-size:12px;color:#64748B;line-height:1.7;margin-top:10px">' +
      (cover ? 'কভার — বামে টানলে বা নিচের বাটনে বই খুলবে'
             : 'ছাপা মুসহাফের পৃষ্ঠা — পৃষ্ঠা ' + bn(page) + ' / ' + bn(604) + ', আঙুল দিয়ে টেনে পৃষ্ঠা উল্টানো যাবে') + '</div>';
  }
  function textBody() {
    ensureData(page);
    ensureData(page - 1);
    ensureData(page + 1);
    return bookWrap(cover ? 0 : page) +
      '<div style="text-align:center;font-size:12px;color:#64748B;line-height:1.7;margin-top:10px">' +
      (cover ? 'কভার — বামে টানলে বা নিচের বাটনে বই খুলবে'
             : 'পৃষ্ঠা ' + bn(page) + ' / ' + bn(604) + ' — ' + (mode === 'pron' ? 'আরবির নিচে বাংলা উচ্চারণ' : 'আরবির নিচে বাংলা অর্থ') +
               '<br>আঙুল দিয়ে টেনে বইয়ের মতো পৃষ্ঠা উল্টানো যাবে') + '</div>';
  }
  function renderPage() {
    return '<div style="background:transparent;border:1.5px solid transparent;border-radius:16px;padding:12px;box-sizing:border-box">' +
      pills() + (mode === 'mushaf' ? mushafBody() : textBody()) + controls() + '</div>';
  }
  window.MUSHAF = {
    render: renderPage, setMode: setMode, go: go, step: step, jump: jump,
    touchStart: touchStart, touchMove: touchMove, touchEnd: touchEnd,
    coverTap: coverTap, imgErr: imgErr, retry: retry,
    _state: function () { return { mode: mode, page: page, cover: cover, pos: JSON.parse(JSON.stringify(pos)), flip: flip ? { dir: flip.dir, target: flip.target, prog: flip.prog } : null }; }
  };
})();
