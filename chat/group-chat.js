/* গ্রুপ চ্যাট (fix597) — lazy-loaded module; bridge: window.__GC
   ডাটা: Firestore messApp/groupchat {data: JSON {msgs, seen}} — হিসাব থেকে আলাদা।
   শেষ ২০০ মেসেজ থাকে। */
(function () {
'use strict';
var B = window.__GC || {};
var MAX = 200;
var data = null;          // {msgs:[], seen:{}}
var loading = true, loadErr = false, listening = false;
var draft = '', sending = false;
var selectMode = false, selected = {}, showDelPopup = false;
var unseenIds = null;     // এই ভিজিটে নতুন মেসেজের id সেট (দাগ/ডট)
var needCapture = true;
var onlineCount = null, presenceTimer = null, presenceMap = {}, presenceKey = '';
var lastScrollBottom = true;
var pushed = false;

function esc(s) { return B.esc ? B.esc(s) : String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function bn(v) { return B.bn ? B.bn(String(v)) : String(v); }
function me() { return B.me ? B.me() : null; }
function users() { return B.users ? B.users() : []; }
function userById(id) { var us = users(); for (var i = 0; i < us.length; i++) if (us[i].id === id) return us[i]; return null; }
function toast(m, t) { if (B.toast) B.toast(m, t); }
function ref() { return B.cloudRef ? B.cloudRef('groupchat') : null; }
function parseDoc(snap) {
  if (!snap || !snap.exists) return { msgs: [], seen: {} };
  var d = snap.data() || {};
  try { var p = JSON.parse(d.data || '{}'); return { msgs: Array.isArray(p.msgs) ? p.msgs : [], seen: (p.seen && typeof p.seen === 'object') ? p.seen : {} }; }
  catch (e) { return { msgs: [], seen: {} }; }
}
function visibleMsgs() {
  var m = me(); if (!data || !m) return [];
  return data.msgs.filter(function (x) { return x && !x.delAll && !(x.delFor && x.delFor.indexOf(m.id) !== -1); });
}
function unseenList() {
  var m = me(); if (!data || !m) return [];
  var seenTs = Number(data.seen[m.id]) || 0;
  return visibleMsgs().filter(function (x) { return x.uid !== m.id && x.ts > seenTs; });
}

/* ---------- ডাটা লোড / রিয়েলটাইম ---------- */
function ensureListener() {
  if (listening) return;
  var r = ref();
  if (!r) { setTimeout(ensureListener, 2000); return; }
  listening = true;
  r.onSnapshot(function (snap) {
    data = parseDoc(snap); loading = false; loadErr = false;
    if (needCapture) { captureUnseen(); }
    paint();
    markSeen();
  }, function () { loading = false; loadErr = true; paint(); });
}
function captureUnseen() {
  needCapture = false;
  unseenIds = {};
  unseenList().forEach(function (x) { unseenIds[x.id] = 1; });
}
function markSeen() {
  var m = me(); if (!m || !data) return;
  var un = unseenList(); if (!un.length) return;
  var maxTs = un[un.length - 1].ts;
  transact(function (d) { if ((Number(d.seen[m.id]) || 0) < maxTs) d.seen[m.id] = maxTs; });
}
function transact(mut) {
  var db = B.cloudDb ? B.cloudDb() : null, r = ref();
  if (!db || !r) return Promise.reject(new Error('offline'));
  return db.runTransaction(function (tx) {
    return tx.get(r).then(function (snap) {
      var d = parseDoc(snap);
      mut(d);
      if (d.msgs.length > MAX) d.msgs = d.msgs.slice(-MAX);
      tx.set(r, { data: JSON.stringify(d), updatedAt: Date.now() });
      return d;
    });
  });
}
function fetchPresence() {
  if (!B.cloudRef) return;
  try {
    B.cloudRef('presence').get().then(function (snap) {
      presenceMap = (snap && snap.exists && snap.data()) || {};
      var now = Date.now(), n = 0, counted = {};
      users().forEach(function (u) { if (u.role === 'member' && presenceMap[u.id] && now - Number(presenceMap[u.id]) < 150000) { n++; counted[u.id] = 1; } });
      var mSelf = me(); if (mSelf && !counted[mSelf.id]) n++;
      onlineCount = n; paintHeader();
      var key = Object.keys(presenceMap).filter(function (id) { return now - Number(presenceMap[id]) < 150000; }).sort().join(',');
      if (key !== presenceKey) { presenceKey = key; if (document.getElementById('gc-root')) paint(); }
    }).catch(function () {});
  } catch (e) {}
}

/* ---------- পাঠানো / ডিলিট ---------- */
function newMsg(text, who) {
  return { id: 'gc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    uid: who.id, name: who.name || '', room: who.room || '', role: who.role || 'member',
    text: text, ts: Date.now(), delFor: [] };
}
function send() {
  var m = me(); if (!m || sending) return;
  var inp = document.getElementById('gc-input');
  var text = ((inp && inp.value) || draft || '').trim().slice(0, 1000);
  if (!text) return;
  if (B.accessOn && !B.accessOn()) { toast('গ্রুপ চ্যাট এক্সেস বন্ধ আছে।', 'error'); return; }
  sending = true; draft = ''; if (inp) inp.value = '';
  lastScrollBottom = true;
  transact(function (d) { var msg = newMsg(text, m); d.msgs.push(msg); d.seen[m.id] = msg.ts; })
    .then(function () { sending = false; })
    .catch(function () { sending = false; draft = text; toast('মেসেজ পাঠানো যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); paint(); });
}
/* জরুরি/মিটিং নোটিশ — মেইন এডমিনের পক্ষ থেকে অটো পোস্ট */
function postAsMain(text) {
  var admin = null;
  users().forEach(function (u) { if (u.role === 'admin') admin = u; });
  var who = { id: admin ? admin.id : 'main-admin', name: '', room: '', role: 'main' };
  return transact(function (d) {
    var last = d.msgs[d.msgs.length - 1];
    if (last && last.role === 'main' && last.text === text && Date.now() - last.ts < 120000) return;
    d.msgs.push(newMsg(text, who));
  }).catch(function () {});
}
function doDelete(forAll) {
  var m = me(); if (!m) return;
  var ids = Object.keys(selected);
  if (!ids.length) return;
  if (forAll && m.role !== 'main') { toast('সবার জন্য ডিলিট শুধু মেইন এডমিন পারবেন।', 'error'); return; }
  showDelPopup = false; selectMode = false; selected = {};
  transact(function (d) {
    if (forAll) { d.msgs = d.msgs.filter(function (x) { return ids.indexOf(x.id) === -1; }); }
    else d.msgs.forEach(function (x) {
      if (ids.indexOf(x.id) !== -1) { x.delFor = x.delFor || []; if (x.delFor.indexOf(m.id) === -1) x.delFor.push(m.id); }
    });
  }).then(function () { toast(forAll ? 'সবার কাছ থেকে মুছে গেছে।' : 'শুধু আপনার জন্য মুছে গেছে।', 'success'); })
    .catch(function () { toast('ডিলিট করা যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); });
  paint();
}

/* ---------- সিলেক্ট মোড (লং-প্রেস) ---------- */
var pressTimer = null, pressId = null, pressMoved = false, pressX = 0, pressY = 0;
function bindPress() {
  var root = document.getElementById('gc-msgs'); if (!root || root.__gcBound) return;
  root.__gcBound = 1;
  root.addEventListener('pointerdown', function (e) {
    var el = e.target.closest ? e.target.closest('[data-gc-id]') : null;
    if (!el) return;
    pressId = el.getAttribute('data-gc-id'); pressMoved = false; pressX = e.clientX; pressY = e.clientY;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(function () {
      if (!pressMoved && pressId) { selectMode = true; selected[pressId] = 1; paint(); if (navigator.vibrate) navigator.vibrate(30); }
    }, 500);
  });
  root.addEventListener('pointermove', function (e) {
    if (Math.abs(e.clientX - pressX) > 10 || Math.abs(e.clientY - pressY) > 10) { pressMoved = true; clearTimeout(pressTimer); }
  });
  ['pointerup', 'pointercancel'].forEach(function (ev) { root.addEventListener(ev, function () { clearTimeout(pressTimer); }); });
  root.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('[data-gc-id]')) e.preventDefault(); });
  root.addEventListener('scroll', function () {
    lastScrollBottom = root.scrollHeight - root.scrollTop - root.clientHeight < 120;
  });
}
function tapMsg(id) {
  if (!selectMode) return;
  if (selected[id]) delete selected[id]; else selected[id] = 1;
  if (!Object.keys(selected).length) selectMode = false;
  paint();
}
function selectAll() {
  var all = visibleMsgs(), every = all.every(function (x) { return selected[x.id]; });
  selected = {};
  if (!every) all.forEach(function (x) { selected[x.id] = 1; });
  else selectMode = false;
  paint();
}

/* ---------- রেন্ডার ---------- */
var NAME_COLORS = ['#2563EB', '#EA580C', '#DB2777', '#059669', '#7C3AED', '#D97706', '#0891B2', '#DC2626'];
function nameColor(uid) { var h = 0; for (var i = 0; i < uid.length; i++) h = (h * 31 + uid.charCodeAt(i)) >>> 0; return NAME_COLORS[h % NAME_COLORS.length]; }
function isOnline(uid) {
  var m = me();
  if (m && uid === m.id) return true;
  return !!(presenceMap[uid] && Date.now() - Number(presenceMap[uid]) < 150000);
}
function avatarHtml(msg, size) {
  var u = userById(msg.uid);
  var src = u && typeof u.avatar === 'string' ? u.avatar.trim() : '';
  var st = 'width:' + size + 'px;height:' + size + 'px;border-radius:50%;flex-shrink:0;object-fit:cover;border:1.5px solid #A7F3D0';
  var inner;
  if (src) inner = '<img src="' + esc(src) + '" alt="" style="' + st + ';display:block" onerror="this.style.display=\'none\'">';
  else {
    var ch = msg.role === 'main' ? 'মে' : esc(String(msg.name || '?').trim().slice(0, 2));
    inner = '<div style="' + st + ';background:' + (msg.role === 'main' ? '#B45309' : nameColor(msg.uid)) + ';color:#fff;display:flex;align-items:center;justify-content:center;font-size:' + Math.round(size * 0.42) + 'px;font-weight:800">' + ch + '</div>';
  }
  var dot = isOnline(msg.uid)
    ? '<span style="position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;background:#22C55E;border:2px solid #fff;z-index:2"></span>' : '';
  return '<span style="position:relative;display:inline-block;flex-shrink:0;line-height:0">' + inner + dot + '</span>';
}
function shieldSvg(sz, color) {
  return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="' + color + '"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z"/><path d="M9 12l2 2 4-4" stroke="#7C3AED" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
function timeBn(ts) {
  var d = new Date(ts), h = d.getHours();
  var period = h < 4 ? 'রাত' : h < 12 ? 'সকাল' : h < 16 ? 'দুপুর' : h < 19 ? 'বিকাল' : 'রাত';
  var h12 = h % 12; if (!h12) h12 = 12;
  return period + ' ' + bn(h12) + ':' + bn(String(d.getMinutes()).padStart(2, '0'));
}
function dateKey(ts) { var d = new Date(ts); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
function dateLabel(ts) {
  var today = dateKey(Date.now()), yest = dateKey(Date.now() - 86400000);
  if (dateKey(ts) === today) return 'আজ';
  if (dateKey(ts) === yest) return 'গতকাল';
  var d = new Date(ts);
  var months = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  return bn(d.getDate()) + ' ' + months[d.getMonth()] + ' ' + bn(d.getFullYear());
}
function seenLine(msg) {
  var names = [];
  Object.keys(data.seen).forEach(function (uid) {
    if (uid === msg.uid || Number(data.seen[uid]) < msg.ts) return;
    var u = userById(uid);
    if (u && String(u.name || '').trim()) names.push(String(u.name).trim());
  });
  if (!names.length) return '<div style="text-align:right;font-size:10px;color:#94A3B8;margin-top:2px">✓ কেউ দেখেনি</div>';
  var show = names.slice(0, 3).join(', ') + (names.length > 3 ? ' +' + bn(names.length - 3) : '');
  return '<div style="text-align:right;font-size:10px;color:#64748B;margin-top:2px"><span style="color:#2563EB;font-weight:800">✓✓</span> ' + esc(show) + '</div>';
}
function msgHtml(msg) {
  var m = me(), own = msg.uid === m.id;
  var isNew = unseenIds && unseenIds[msg.id] && !own;
  var sel = !!selected[msg.id];
  var bubbleStyle, inner = '';
  if (own) bubbleStyle = 'background:#059669;color:#fff;border-radius:18px 6px 18px 18px';
  else bubbleStyle = 'background:#fff;color:#1E293B;border:1px solid #E2E8F0;border-radius:6px 18px 18px 18px';
  if (sel) bubbleStyle += ';border:2px solid #DC2626';
  if (msg.role === 'main') {
    inner += '<div style="display:flex;justify-content:flex-end;margin-bottom:3px"><span style="background:#FEF3C7;color:#B45309;font-size:9.5px;font-weight:800;padding:1px 7px;border-radius:999px;border:1px solid #FDE68A">মেইন এডমিন</span></div>';
  } else if (!own) {
    inner += '<div style="font-size:12.5px;font-weight:800;color:' + nameColor(msg.uid) + ';line-height:1.3">' + esc(msg.name) +
      (msg.room ? ' <span style="color:#9CA3AF;font-weight:600;font-size:10.5px">• রুম ' + esc(String(msg.room).replace(/^রুম[ঃ:]?\s*/, '')) + '</span>' : '') + '</div>';
  }
  inner += '<div style="font-size:14.5px;line-height:1.55;white-space:pre-wrap;word-break:break-word">' + esc(msg.text) + '</div>';
  inner += '<div style="text-align:right;font-size:10px;margin-top:2px;color:' + (own ? 'rgba(255,255,255,.75)' : '#9CA3AF') + '">' + timeBn(msg.ts) + '</div>';
  var corner = '';
  if (msg.role === 'sub') {
    corner = '<span style="position:absolute;top:0;right:0;width:22px;height:22px;background:linear-gradient(to top right,transparent 49%,#7C3AED 50%);border-top-right-radius:' + (own ? '5px' : '17px') + ';pointer-events:none"></span>' +
      '<span style="position:absolute;top:2px;right:2px;line-height:0;pointer-events:none">' + shieldSvg(9, '#fff') + '</span>';
  }
  var dot = isNew ? '<span style="position:absolute;top:-4px;right:-4px;width:11px;height:11px;border-radius:50%;background:#DC2626;border:2px solid #F2F8F4;z-index:2"></span>' : '';
  var check = sel ? '<span style="position:absolute;top:-8px;' + (own ? 'left:-8px' : 'right:-8px') + ';width:20px;height:20px;border-radius:50%;background:#DC2626;color:#fff;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;z-index:2">✓</span>' : '';
  var bubble = '<div style="position:relative;max-width:78%;padding:8px 12px 6px;' + bubbleStyle + ';box-shadow:0 1px 2px rgba(0,0,0,.06)">' + corner + dot + check + inner + '</div>';
  var row;
  if (own) row = '<div style="display:flex;justify-content:flex-end;align-items:flex-start;gap:7px">' + bubble + avatarHtml(msg, 34) + '</div>' +
    '<div style="margin-right:41px">' + seenLine(msg) + '</div>';
  else row = '<div style="display:flex;justify-content:flex-start;align-items:flex-start;gap:7px">' + avatarHtml(msg, 34) + bubble + '</div>';
  return '<div data-gc-id="' + msg.id + '" onclick="GROUPCHAT.tapMsg(\'' + msg.id + '\')" style="margin:10px 0;' + (selectMode && !sel ? 'opacity:.55' : '') + '">' + row + '</div>';
}
function headerHtml() {
  if (selectMode) {
    var n = Object.keys(selected).length;
    return '<div style="background:#1F2937;color:#fff;padding:12px 14px;border-radius:0">' +
      '<div style="display:flex;align-items:center;gap:10px">' +
      '<button type="button" onclick="GROUPCHAT.exitSelect()" style="background:none;border:none;color:#fff;font-size:18px;font-weight:800;cursor:pointer;padding:0 2px">✕</button>' +
      '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:15px">' + bn(n) + 'টা সিলেক্ট করা হয়েছে</div>' +
      '<div style="font-size:10.5px;color:#CBD5E1">লং-প্রেস করে সিলেক্ট, ট্যাপ করে আরও যোগ করুন</div></div>' +
      '<button type="button" onclick="GROUPCHAT.askDelete()" style="background:#DC2626;color:#fff;border:none;border-radius:999px;padding:7px 14px;font-size:12.5px;font-weight:800;cursor:pointer">ডিলিট (' + bn(n) + ')</button></div>' +
      '<button type="button" onclick="GROUPCHAT.selectAll()" style="margin-top:9px;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:4px 12px;font-size:11.5px;font-weight:700;cursor:pointer">সব সিলেক্ট</button></div>';
  }
  return '<div style="background:#059669;color:#fff;padding:13px 16px;border-radius:0">' +
    '<div style="display:flex;align-items:center;gap:10px">' +
    '<button type="button" onclick="GROUPCHAT.goHome()" style="background:none;border:none;color:#fff;font-size:19px;font-weight:800;cursor:pointer;padding:0 2px">←</button>' +
    '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:19px;line-height:1.25">গ্রুপ চ্যাট</div>' +
    '<div style="font-size:11.5px;color:#D1FAE5">আল-রশিদ ছাত্রাবাস - সকল মেম্বার</div></div>' +
    '<span id="gc-online" style="border:1.5px solid rgba(255,255,255,.7);border-radius:999px;padding:4px 11px;font-size:11px;font-weight:700;white-space:nowrap">● ' + (onlineCount === null ? '…' : bn(onlineCount) + ' জন অনলাইন') + '</span>' +
    '</div></div>';
}
function paintHeader() {
  var el = document.getElementById('gc-online');
  if (el && onlineCount !== null) el.textContent = '● ' + bn(onlineCount) + ' জন অনলাইন';
}
function delPopupHtml() {
  if (!showDelPopup) return '';
  var m = me(), n = Object.keys(selected).length, isMain = m && m.role === 'main';
  return '<div style="position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:22px" onclick="if(event.target===this)GROUPCHAT.closeDel()">' +
    '<div style="background:#fff;border-radius:22px;padding:20px;width:100%;max-width:340px;box-shadow:0 20px 50px rgba(0,0,0,.3)">' +
    '<div style="font-weight:800;font-size:16.5px;color:#0F172A;text-align:center">মেসেজ ডিলিট করুন</div>' +
    '<div style="font-size:12px;color:#64748B;text-align:center;margin:4px 0 14px">' + bn(n) + 'টা মেসেজ সিলেক্ট করা হয়েছে</div>' +
    '<button type="button" onclick="GROUPCHAT.doDelete(false)" style="width:100%;text-align:left;background:#F8FAFC;border:1.5px solid #E2E8F0;border-radius:14px;padding:11px 14px;cursor:pointer;margin-bottom:9px">' +
    '<div style="font-weight:800;font-size:14px;color:#0F172A">শুধু আমার জন্য ডিলিট</div><div style="font-size:11px;color:#64748B">শুধু আপনার ফোন থেকে মুছবে</div></button>' +
    '<button type="button" ' + (isMain ? 'onclick="GROUPCHAT.doDelete(true)"' : 'disabled') + ' style="width:100%;text-align:left;background:' + (isMain ? '#FEF2F2' : '#F8FAFC') + ';border:1.5px solid ' + (isMain ? '#FECACA' : '#E2E8F0') + ';border-radius:14px;padding:11px 14px;cursor:' + (isMain ? 'pointer' : 'not-allowed') + ';opacity:' + (isMain ? '1' : '.55') + ';margin-bottom:9px">' +
    '<div style="font-weight:800;font-size:14px;color:#DC2626">সবার জন্য ডিলিট</div><div style="font-size:11px;color:#64748B">সবার কাছ থেকে মুছে যাবে · শুধু এডমিন</div></button>' +
    '<button type="button" onclick="GROUPCHAT.closeDel()" style="width:100%;background:#0F172A;color:#fff;border:none;border-radius:14px;padding:11px;font-size:13.5px;font-weight:800;cursor:pointer">বাতিল</button>' +
    '</div></div>';
}
function paint() {
  var root = document.getElementById('gc-root');
  if (!root) return;
  var msgsEl = document.getElementById('gc-msgs');
  var prevScroll = msgsEl ? msgsEl.scrollTop : 0;
  var inp = document.getElementById('gc-input');
  var hadFocus = inp && document.activeElement === inp;
  if (inp) draft = inp.value;
  var body;
  if (loading) body = '<div style="text-align:center;color:#64748B;font-size:13px;font-weight:700;padding:42px 0">মেসেজ লোড হচ্ছে…</div>';
  else if (loadErr) body = '<div style="text-align:center;color:#DC2626;font-size:13px;font-weight:700;padding:42px 16px">মেসেজ আনা যায়নি — ইন্টারনেট সংযোগ দেখুন।</div>';
  else {
    var msgs = visibleMsgs();
    if (!msgs.length) body = '<div style="text-align:center;color:#64748B;font-size:13.5px;font-weight:700;padding:42px 16px">এখনো কোনো মেসেজ নেই।<br>প্রথম মেসেজটি পাঠান।</div>';
    else {
      var html = '', lastDate = '', dividerDone = false;
      var newCount = unseenIds ? Object.keys(unseenIds).filter(function (id) { return msgs.some(function (x) { return x.id === id; }); }).length : 0;
      msgs.forEach(function (msg) {
        var dk = dateKey(msg.ts);
        if (dk !== lastDate) {
          lastDate = dk;
          html += '<div style="text-align:center;margin:14px 0 4px"><span style="background:#E2E8F0;color:#475569;font-size:11px;font-weight:800;padding:3px 13px;border-radius:999px">' + dateLabel(msg.ts) + '</span></div>';
        }
        if (!dividerDone && newCount && unseenIds[msg.id]) {
          dividerDone = true;
          html += '<div style="display:flex;align-items:center;gap:10px;margin:16px 2px 6px"><div style="flex:1;height:1.5px;background:#FECACA"></div>' +
            '<span style="background:#DC2626;color:#fff;font-size:11px;font-weight:800;padding:4px 14px;border-radius:999px">নতুন মেসেজ ' + bn(newCount) + 'টা</span>' +
            '<div style="flex:1;height:1.5px;background:#FECACA"></div></div>';
        }
        html += msgHtml(msg);
      });
      body = html;
    }
  }
  root.innerHTML =
    '<div style="position:fixed;inset:0;z-index:99990;background:#F2F8F4;display:flex;flex-direction:column;height:100dvh;overflow:hidden">' +
    headerHtml() +
    '<div id="gc-msgs" style="flex:1;min-height:0;overflow-y:auto;padding:6px 13px 12px;-webkit-overflow-scrolling:touch;background-color:#F2F8F4;background-image:url(\'data:image/svg+xml;utf8,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27200%27%20height=%27200%27%20viewBox=%270%200%20200%20200%27%3E%3Cg%20transform=%27translate(8,10)%20scale(1.15)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M4%205h16v11H9l-5%204z%27/%3E%3Ccircle%20cx=%278.5%27%20cy=%2710.5%27%20r=%27.6%27%20fill=%27%230F766E%27/%3E%3Ccircle%20cx=%2712%27%20cy=%2710.5%27%20r=%27.6%27%20fill=%27%230F766E%27/%3E%3Ccircle%20cx=%2715.5%27%20cy=%2710.5%27%20r=%27.6%27%20fill=%27%230F766E%27/%3E%3C/g%3E%3Cg%20transform=%27translate(62,6)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M12%203l2.7%205.6%206.1.8-4.5%204.2%201.1%206-5.4-3-5.4%203%201.1-6L3.2%209.4l6.1-.8z%27/%3E%3C/g%3E%3Cg%20transform=%27translate(112,10)%20scale(1.1)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M5%2019C5%2010%2012%204%2020%204c0%208-6%2015-15%2015z%27/%3E%3Cpath%20d=%27M5%2019c3-6%207-10%2011-12%27/%3E%3C/g%3E%3Cg%20transform=%27translate(160,8)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M12%206C10%204.5%207%204%204%204v14c3%200%206%20.5%208%202%202-1.5%205-2%208-2V4c-3%200-6%20.5-8%202z%27/%3E%3Cpath%20d=%27M12%206v14%27/%3E%3C/g%3E%3Cg%20transform=%27translate(14,62)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Ccircle%20cx=%2712%27%20cy=%2712%27%20r=%279%27/%3E%3Cpath%20d=%27M8%2012.5l2.7%202.7L16%209.5%27/%3E%3C/g%3E%3Cg%20transform=%27translate(66,58)%20scale(1.15)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M20%2014.5A8.5%208.5%200%201%201%209.5%204a7%207%200%200%200%2010.5%2010.5z%27/%3E%3C/g%3E%3Cg%20transform=%27translate(118,62)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M12%2020s-7-4.3-9-8.8A5%205%200%200%201%2012%208a5%205%200%200%201%209%203.2C19%2015.7%2012%2020%2012%2020z%27/%3E%3C/g%3E%3Cg%20transform=%27translate(162,60)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M6%2016v-5a6%206%200%201%201%2012%200v5l1.5%203h-15z%27/%3E%3Cpath%20d=%27M10%2021a2%202%200%200%200%204%200%27/%3E%3C/g%3E%3Cg%20transform=%27translate(36,112)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M5%2019C5%2010%2012%204%2020%204c0%208-6%2015-15%2015z%27/%3E%3Cpath%20d=%27M5%2019c3-6%207-10%2011-12%27/%3E%3C/g%3E%3Cg%20transform=%27translate(88,108)%20scale(1.1)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M4%205h16v11H9l-5%204z%27/%3E%3C/g%3E%3Cg%20transform=%27translate(140,112)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M12%203l2.7%205.6%206.1.8-4.5%204.2%201.1%206-5.4-3-5.4%203%201.1-6L3.2%209.4l6.1-.8z%27/%3E%3C/g%3E%3Cg%20transform=%27translate(10,160)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M12%206C10%204.5%207%204%204%204v14c3%200%206%20.5%208%202%202-1.5%205-2%208-2V4c-3%200-6%20.5-8%202z%27/%3E%3Cpath%20d=%27M12%206v14%27/%3E%3C/g%3E%3Cg%20transform=%27translate(62,158)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M12%2020s-7-4.3-9-8.8A5%205%200%200%201%2012%208a5%205%200%200%201%209%203.2C19%2015.7%2012%2020%2012%2020z%27/%3E%3C/g%3E%3Cg%20transform=%27translate(114,160)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Ccircle%20cx=%2712%27%20cy=%2712%27%20r=%279%27/%3E%3Cpath%20d=%27M8%2012.5l2.7%202.7L16%209.5%27/%3E%3C/g%3E%3Cg%20transform=%27translate(160,156)%20scale(1.1)%27%20fill=%27none%27%20stroke=%27%230F766E%27%20stroke-width=%271.3%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20opacity=%27.13%27%3E%3Cpath%20d=%27M20%2014.5A8.5%208.5%200%201%201%209.5%204a7%207%200%200%200%2010.5%2010.5z%27/%3E%3C/g%3E%3C/svg%3E\');background-size:200px 200px">' + body + '</div>' +
    '<div style="display:flex;align-items:center;gap:9px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #E2E8F0">' +
    '<input id="gc-input" type="text" maxlength="1000" placeholder="মেসেজ লিখুন…" value="' + esc(draft) + '" ' +
    'oninput="GROUPCHAT.setDraft(this.value)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();GROUPCHAT.send();}" ' +
    'style="flex:1;min-width:0;border:1.5px solid #CBD5E1;border-radius:999px;padding:11px 17px;font-size:14px;outline:none;font-family:inherit">' +
    '<button type="button" onclick="GROUPCHAT.send()" aria-label="পাঠান" style="width:46px;height:46px;border-radius:50%;background:#059669;color:#fff;border:none;font-size:18px;cursor:pointer;flex-shrink:0;box-shadow:0 3px 10px rgba(5,150,105,.4)">➤</button>' +
    '</div></div>' + delPopupHtml();
  bindPress();
  var box = document.getElementById('gc-msgs');
  if (box) box.scrollTop = lastScrollBottom ? box.scrollHeight : prevScroll;
  if (hadFocus) { var ni = document.getElementById('gc-input'); if (ni) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); } }
}

window.GROUPCHAT = {
  renderPage: function () {
    ensureListener(); fetchPresence();
    if (!presenceTimer) presenceTimer = setInterval(function () { if (document.getElementById('gc-root')) fetchPresence(); }, 30000);
    setTimeout(paint, 0);
    return '<div id="gc-root"></div>';
  },
  open: function () { needCapture = true; unseenIds = null; selectMode = false; selected = {}; lastScrollBottom = true; ensureListener(); if (data) captureUnseen();
    if (!pushed) { pushed = true; try { history.pushState({ gc: 1 }, ''); } catch (e) {}
      window.addEventListener('popstate', function () { if (pushed) { pushed = false; selectMode = false; selected = {}; if (B.goHome) B.goHome(); } }); } },
  send: send, tapMsg: tapMsg, selectAll: selectAll, doDelete: doDelete, postAsMain: postAsMain,
  askDelete: function () { if (Object.keys(selected).length) { showDelPopup = true; paint(); } },
  closeDel: function () { showDelPopup = false; paint(); },
  exitSelect: function () { selectMode = false; selected = {}; paint(); },
  goHome: function () { selectMode = false; selected = {}; if (pushed) { try { history.back(); return; } catch (e) { pushed = false; } } if (B.goHome) B.goHome(); },
  setDraft: function (v) { draft = v; },
  _test: { visibleMsgs: visibleMsgs, unseenList: unseenList, parseDoc: parseDoc, setData: function (d) { data = d; loading = false; }, getData: function () { return data; } }
};
})();
