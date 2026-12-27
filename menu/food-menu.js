/* খাবার মেনু (fix623: কনফার্ম বাটন (সেভে মিলশীট নয়, কনফার্মে আপডেট) + আগের দিন রাত ৮টার নিয়ম + হিস্ট্রি নমুনা ৩৪; fix622: নমুনা ২৬ — মেনু করার জায়গায় ফিরুন হেডলাইনের ভিতরে বামে ছোট; fix621) — lazy-loaded module; bridge: window.__FM
   সাব-এডমিন: খাবার মেনু সিলেক্ট + খাবার মেনুর হিস্ট্রি (শুধু নিজের মাস)
   মেইন এডমিন: খাবার অ্যাড / এডিট + খাবার মেনুর হিস্ট্রি (মেম্বারের রিকোয়েস্ট কনফার্ম/ডিলিট)
   মেম্বার: খাবার মেনুর হিস্ট্রি + খাবার মেনু রিকোয়েস্ট (পেন্ডিং, অটোমেটিক অ্যাড হয় না)
   ডাটা: messApp/foodmenu {items:[], requests:[{name,at}], menus:{date:{lunch:[],dinner:[],morning:[],confirmed:bool}}, confirmedMenus:{date:{...}}} — PDF শুধু confirmedMenus (পুরনো ডাটা কনফার্ম ধরা) */
(function () {
'use strict';
var B = window.__FM || {};
var SLOT_ICON = {
    lunch: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4" fill="#F59E0B" stroke="none"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dinner: '<svg width="19" height="19" viewBox="0 0 24 24"><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z" fill="#2563EB"/></svg>',
    morning: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#EA580C" stroke-width="2" stroke-linecap="round"><path d="M5 18a7 7 0 0 1 14 0" fill="#FDBA74" stroke="none"/><path d="M12 5V3M5.6 7.6L4.2 6.2M18.4 7.6l1.4-1.4M3 21h18M6 18h12"/></svg>'
};
var SLOTS = [['lunch', 'দুপুর', '#FEF3C7'], ['dinner', 'রাত', '#DBEAFE'], ['morning', 'সকাল', '#FFEDD5']];
var MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
var SEED = ['মুরগি ভুনা', 'মুরগি আলু ঝোল', 'মুরগি আলু দেশি ঝোল', 'গরুর মাংস ভুনা', 'খাসির মাংস ভুনা', 'রুই মাছ ভুনা', 'ডিম ভুনা', 'ডাল', 'ভাত', 'সবজি', 'খিচুড়ি', 'রুটি', 'আলু ভর্তা'];
var store = null, loaded = false, loading = false;
var tab = null, date = null, fmYear = null, fmMonth = null, editSlot = null, draftSel = [], viewOnly = false;
var editItemIdx = -1, delItemIdx = -1, delReqIdx = -1, lastRole = null;

function esc(s) { return B.esc ? B.esc(s) : String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function bn(v) { return B.bn ? B.bn(String(v)) : String(v); }
function today() { return B.today ? B.today() : new Date().toISOString().slice(0, 10); }
function role() { return B.role ? B.role() : 'member'; }
function isMain() { return role() === 'main'; }
function toast(m, t) { if (B.toast) B.toast(m, t); }
function render() { if (B.render) B.render(); }
function weekday(d) { var p = String(d).split('-').map(Number); return ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'][new Date(p[0], p[1] - 1, p[2]).getDay()] || ''; }
function dateBn(d) { var p = String(d).split('-').map(Number); return bn(p[2]) + ' ' + MONTHS[p[1] - 1] + ' ' + bn(p[0]); }
function norm(s) { return String(s || '').trim().replace(/\s+/g, ' '); }
function menuText(list) { return (list || []).filter(Boolean).map(function (x) { return '(' + x + ')'; }).join(' + '); }
function canDate(d) { return !B.canDate || B.canDate(d); }
function allowedMonths() { return B.allowedMonths ? B.allowedMonths() : null; } /* null = সব মাস; নইলে ['2026-12',...] */
/* রাত ৮টার নিয়ম: কোনো দিনের মেনু আগের দিন রাত ৮টা থেকে করা যাবে; তার আগে লক (আজ/আগের দিন সবসময় খোলা) */
function timeLocked(d) { var p = String(d).split('-').map(Number); return new Date() < new Date(p[0], p[1] - 1, p[2] - 1, 20, 0, 0); }
function unlockText(d) { var p = String(d).split('-').map(Number); var prev = new Date(p[0], p[1] - 1, p[2] - 1); return bn(prev.getDate()) + ' ' + MONTHS[prev.getMonth()] + ' রাত ৮টা থেকে এই দিনের মেনু করা যাবে।'; }
function cloneMenu(m) { var o = {}; SLOTS.forEach(function (x) { o[x[0]] = ((m || {})[x[0]] || []).slice(); }); return o; }
function hasMenu(m) { return !!m && SLOTS.some(function (x) { return ((m[x[0]]) || []).length; }); }
function isConfirmedEntry(m) { return hasMenu(m) && m.confirmed !== false; } /* পুরনো সেভ করা মেনু কনফার্ম ধরেই ছিল */

function cacheRead() { try { return JSON.parse(localStorage.getItem('foodMenuStore') || 'null'); } catch (e) { return null; } }
function cacheWrite() { try { localStorage.setItem('foodMenuStore', JSON.stringify(store)); } catch (e) {} }
function blankStore() { return { items: SEED.slice(), requests: [], menus: {}, confirmedMenus: {} }; }
function fixStore(st) {
    if (!st || typeof st !== 'object') return blankStore();
    if (!Array.isArray(st.items) || !st.items.length) st.items = SEED.slice();
    if (!Array.isArray(st.requests)) st.requests = [];
    st.requests = st.requests.filter(function (r) { return r && norm(r.name); });
    if (!st.menus || typeof st.menus !== 'object') st.menus = {};
    if (!st.confirmedMenus || typeof st.confirmedMenus !== 'object') st.confirmedMenus = {};
    return st;
}
function ensureStore(cb) {
    if (loaded) { if (cb) cb(); return; }
    if (!store) store = fixStore(cacheRead());
    if (loading) return;
    loading = true;
    var done = function () { loading = false; loaded = true; cacheWrite(); render(); if (cb) cb(); };
    if (!B.cloudRef) { setTimeout(function () { if (B.cloudRef) { loading = false; ensureStore(cb); } else done(); }, 2500); return; }
    try {
        B.cloudRef('foodmenu').get().then(function (snap) {
            var raw = snap && snap.exists ? snap.data() : null;
            var parsed = raw && typeof raw.data === 'string' ? JSON.parse(raw.data) : null;
            if (parsed) store = fixStore(parsed);
            done();
        }).catch(done);
    } catch (e) { done(); }
}
/* পরিবর্তন transaction-এ: সার্ভারের সর্বশেষ কপির উপর প্রয়োগ, যাতে কারো সেভ হারিয়ে/ডাবল না হয় */
function saveChange(mutator, okMsg) {
    mutator(store); cacheWrite(); render();
    var fail = function () { toast('ইন্টারনেটে সেভ করা গেল না — এই ফোনে সেভ আছে, আবার সেভ করুন।', 'error'); };
    if (!B.cloudRef || !B.cloudDb) { fail(); return; }
    try {
        B.cloudDb().runTransaction(function (tx) {
            var ref = B.cloudRef('foodmenu');
            return tx.get(ref).then(function (snap) {
                var raw = snap && snap.exists ? snap.data() : null;
                var cur = fixStore(raw && typeof raw.data === 'string' ? JSON.parse(raw.data) : null);
                mutator(cur);
                tx.set(ref, { data: JSON.stringify(cur) });
                return cur;
            });
        }).then(function (cur) { store = cur; cacheWrite(); if (okMsg) toast(okMsg, 'success'); render(); }).catch(fail);
    } catch (e) { fail(); }
}
function addItemTo(st, name) {
    name = norm(name); if (!name) return false;
    var exists = st.items.some(function (x) { return norm(x) === name; });
    if (!exists) st.items.push(name);
    st.requests = (st.requests || []).filter(function (r) { return norm(r.name) !== name; });
    return !exists;
}
function requestItem() {
    if (role() !== 'member') return;
    var el = document.getElementById('fm-request-item');
    var name = norm(el ? el.value : '');
    if (!name) { toast('খাবারের নাম লিখুন।', 'error'); return; }
    if (store.items.some(function (x) { return norm(x) === name; })) { toast('এই খাবার আগেই তালিকায় আছে।', 'error'); return; }
    if ((store.requests || []).some(function (r) { return norm(r.name) === name; })) { toast('এই খাবারের রিকোয়েস্ট আগেই পেন্ডিং আছে।', 'error'); return; }
    saveChange(function (st) {
        if (st.items.some(function (x) { return norm(x) === name; })) return;
        if (!st.requests.some(function (r) { return norm(r.name) === name; })) st.requests.push({ name: name, at: Date.now() });
    }, 'রিকোয়েস্ট পাঠানো হয়েছে।');
}
function confirmRequest(idx) {
    if (!isMain()) return;
    var req = (store.requests || [])[idx]; if (!req) return;
    var name = norm(req.name); delReqIdx = -1;
    saveChange(function (st) { addItemTo(st, name); }, 'খাবার কনফার্ম হয়ে তালিকায় যোগ হয়েছে।');
}
function delRequest(idx) { delReqIdx = idx; editItemIdx = -1; delItemIdx = -1; render(); }
function confirmDelRequest(idx) {
    if (!isMain()) return;
    var req = (store.requests || [])[idx]; if (!req) return;
    var name = norm(req.name); delReqIdx = -1;
    saveChange(function (st) { st.requests = st.requests.filter(function (r) { return norm(r.name) !== name; }); }, 'রিকোয়েস্ট ডিলিট হয়েছে।');
}

function initState() {
    if (date) return;
    date = today();
    var p = date.split('-').map(Number); fmYear = p[0]; fmMonth = p[1] - 1;
    if (!canDate(date)) {
        var am = allowedMonths();
        if (am && am.length) { var k = am.indexOf(date.slice(0, 7)) !== -1 ? date.slice(0, 7) : am[am.length - 1]; fmYear = +k.slice(0, 4); fmMonth = +k.slice(5, 7) - 1; date = k + '-01'; }
    }
    tab = isMain() ? 'add' : (role() === 'member' ? 'request' : 'menu');
}
function syncRoleState() {
    var r = role();
    var valid = r === 'main' ? ['add', 'history', 'menu'] : r === 'member' ? ['history', 'request'] : ['menu', 'history'];
    if (lastRole !== r) {
        lastRole = r; editSlot = null; viewOnly = false; editItemIdx = -1; delItemIdx = -1; delReqIdx = -1;
        tab = r === 'main' ? 'add' : r === 'member' ? 'request' : 'menu';
        if (r === 'sub' && date && !canDate(date)) {
            var am = allowedMonths();
            if (am && am.length) { var k = am[am.length - 1]; date = k + '-01'; fmYear = +k.slice(0, 4); fmMonth = +k.slice(5, 7) - 1; if (B.ensureMonth) B.ensureMonth(date); }
        }
    } else if (valid.indexOf(tab) === -1 || (r === 'main' && tab === 'menu' && !viewOnly)) {
        editSlot = null; viewOnly = false;
        tab = r === 'main' ? 'add' : r === 'member' ? 'request' : 'menu';
    }
}
function open() { /* হোম বাটন থেকে ঢুকলে আজকের তারিখ অটোমেটিক */
    date = null; editSlot = null; viewOnly = false; editItemIdx = -1; delItemIdx = -1; delReqIdx = -1; initState();
    if (B.ensureMonth) B.ensureMonth(date);
    ensureStore();
}
function setTab(t) { tab = t; editSlot = null; viewOnly = false; render(); }
function setMonth(y, m) {
    var key = y + '-' + String(m + 1).padStart(2, '0');
    var am = allowedMonths();
    if (am && am.indexOf(key) === -1) { toast('এই মাসে আপনার অ্যাক্সেস নেই', 'error'); return; }
    fmYear = y; fmMonth = m;
    if (tab === 'menu') { /* মাস বদলালে ওই মাসের ১ তারিখ (চলতি মাস হলে আজ) */
        var t = today();
        date = t.slice(0, 7) === key ? t : key + '-01';
        if (B.ensureMonth) B.ensureMonth(date);
    }
    render();
}
function setDate(d) {
    if (!d) { render(); return; }
    if (!canDate(d)) { toast('এই মাসে আপনার অ্যাক্সেস নেই', 'error'); render(); return; }
    date = d; var p = d.split('-').map(Number); fmYear = p[0]; fmMonth = p[1] - 1;
    if (B.state) { B.state.selectedYear = fmYear; B.state.selectedMonth = fmMonth; }
    if (B.ensureMonth) B.ensureMonth(d);
    render();
}
function openSlot(slot) {
    if (viewOnly || role() !== 'sub') return;
    if (!canDate(date)) { toast('এই মাসে আপনার অ্যাক্সেস নেই', 'error'); return; }
    if (timeLocked(date)) { toast('এখনো সময় আসেনি', 'error'); return; }
    if (isConfirmedEntry(store.menus[date])) return; /* কনফার্ম করা মেনু এডিট বাটন দিয়েই খুলবে */
    editSlot = slot;
    var cur = (store.menus[date] || {})[slot] || [];
    draftSel = cur.slice();
    render();
}
function toggleItem(name) {
    var i = draftSel.indexOf(name);
    if (i === -1) draftSel.push(name); else draftSel.splice(i, 1);
    render();
}
function addManual() {
    var el = document.getElementById('fm-manual');
    var name = norm(el ? el.value : '');
    if (!name) { toast('খাবারের নাম লিখুন।', 'error'); return; }
    if (draftSel.indexOf(name) === -1) draftSel.push(name);
    render();
}
function saveSlot() {
    if (role() !== 'sub') return;
    if (!canDate(date)) { toast('এই মাসে আপনার অ্যাক্সেস নেই', 'error'); return; }
    if (timeLocked(date)) { toast('এখনো সময় আসেনি', 'error'); return; }
    var d = date, slot = editSlot, sel = draftSel.slice();
    editSlot = null;
    saveChange(function (st) {
        sel.forEach(function (n) { addItemTo(st, n); }); /* নতুন খাবার মেইন এডমিনের তালিকায় অটোমেটিক, সাধারণভাবেই */
        if (!st.menus[d]) st.menus[d] = {};
        /* কনফার্ম না করা পর্যন্ত মিলশীট বদলাবে না: আগের কনফার্ম মেনু snapshot-এ রেখে ড্রাফট বদলায় */
        if (isConfirmedEntry(st.menus[d]) && !st.confirmedMenus[d]) st.confirmedMenus[d] = cloneMenu(st.menus[d]);
        st.menus[d][slot] = sel;
        st.menus[d].confirmed = false;
    }, 'মেনু সেভ হয়েছে।');
}
function confirmMenu() {
    if (role() !== 'sub' || viewOnly) return;
    if (!canDate(date)) { toast('এই মাসে আপনার অ্যাক্সেস নেই', 'error'); return; }
    if (timeLocked(date)) { toast('এখনো সময় আসেনি', 'error'); return; }
    var d = date;
    if (!store.menus[d] || store.menus[d].confirmed !== false) return;
    saveChange(function (st) {
        if (!st.menus[d]) st.menus[d] = {};
        st.confirmedMenus[d] = cloneMenu(st.menus[d]); /* এখনই মিলশীটে আপডেট হবে */
        st.menus[d].confirmed = true;
    }, 'মেনু কনফার্ম হয়েছে।');
}
function editMenu() {
    if (role() !== 'sub' || viewOnly) return;
    if (!canDate(date)) { toast('এই মাসে আপনার অ্যাক্সেস নেই', 'error'); return; }
    if (timeLocked(date)) { toast('এখনো সময় আসেনি', 'error'); return; }
    var d = date;
    if (!isConfirmedEntry(store.menus[d])) return;
    saveChange(function (st) {
        if (!st.menus[d]) return;
        if (!st.confirmedMenus[d]) st.confirmedMenus[d] = cloneMenu(st.menus[d]); /* আবার কনফার্ম না করা পর্যন্ত মিলশীটে আগেরটাই */
        st.menus[d].confirmed = false;
    });
}
function addItemMain() {
    if (!isMain()) return;
    var el = document.getElementById('fm-new-item');
    var name = norm(el ? el.value : '');
    if (!name) { toast('খাবারের নাম লিখুন।', 'error'); return; }
    if (store.items.some(function (x) { return norm(x) === name; })) { toast('এই খাবার আগেই তালিকায় আছে।', 'error'); return; }
    saveChange(function (st) { addItemTo(st, name); }, 'খাবার অ্যাড হয়েছে।');
}
function editItemMain(idx) { editItemIdx = idx; delItemIdx = -1; render(); var el = document.getElementById('fm-edit-item'); if (el) { el.focus(); el.select(); } }
function saveEditItemMain(idx) {
    if (!isMain()) return;
    var el = document.getElementById('fm-edit-item');
    var name = norm(el ? el.value : '');
    if (!name) { toast('খাবারের নাম লিখুন।', 'error'); return; }
    var old = store.items[idx];
    editItemIdx = -1;
    saveChange(function (st) {
        var i = st.items.indexOf(old); if (i !== -1) st.items[i] = name;
        st.requests = st.requests.filter(function (r) { return norm(r.name) !== name; });
        [st.menus, st.confirmedMenus].forEach(function (all) { Object.keys(all).forEach(function (d) { SLOTS.forEach(function (s) { var a = all[d][s[0]]; if (Array.isArray(a)) all[d][s[0]] = a.map(function (x) { return x === old ? name : x; }); }); }); });
    }, 'খাবার এডিট হয়েছে।');
}
function delItemMain(idx) { delItemIdx = idx; editItemIdx = -1; render(); }
function confirmDelItemMain(idx) {
    if (!isMain()) return;
    var old = store.items[idx];
    delItemIdx = -1;
    saveChange(function (st) { st.items = st.items.filter(function (x) { return x !== old; }); }, 'খাবার ডিলিট হয়েছে।');
}
function openHistoryDay(d) {
    if (role() === 'member') return;
    if (!canDate(d)) { toast('এই মাসে আপনার অ্যাক্সেস নেই', 'error'); return; }
    date = d; var p = d.split('-').map(Number); fmYear = p[0]; fmMonth = p[1] - 1;
    if (B.state) { B.state.selectedYear = fmYear; B.state.selectedMonth = fmMonth; }
    if (B.ensureMonth) B.ensureMonth(d);
    if (isMain()) { tab = 'menu'; viewOnly = true; } else { tab = 'menu'; viewOnly = false; }
    editSlot = null;
    render();
}

function tabsHtml() {
    var pair = isMain() ? [['add', 'খাবার অ্যাড / এডিট'], ['history', 'খাবার মেনুর হিস্ট্রি']]
        : role() === 'member' ? [['history', 'খাবার মেনুর হিস্ট্রি'], ['request', 'খাবার মেনু রিকোয়েস্ট']]
        : [['menu', 'খাবার মেনু'], ['history', 'খাবার মেনুর হিস্ট্রি']];
    var btn = function (t, label) {
        var on = tab === t || (t === 'add' && tab === 'menu' && viewOnly);
        return '<button onclick="FOODMENU.setTab(\'' + t + '\')" style="flex:1;height:38px;border-radius:12px;font-size:15px;font-weight:800;cursor:pointer;box-sizing:border-box;border:1.5px solid ' + (on ? '#0F766E' : '#D1D5DB') + ';' +
            (on ? 'background:#0F766E;color:#fff' : 'background:#fff;color:#0F766E') + '">' + label + '</button>';
    };
    return '<div style="display:flex;gap:8px">' + btn(pair[0][0], pair[0][1]) + btn(pair[1][0], pair[1][1]) + '</div>';
}
function boxHead(title, sub, back) {
    /* নমুনা ২৬: শুধু মেনু করার জায়গায় ← ফিরুন হেডলাইনের ভিতরে বাম দিকে ছোট করে, আগের গাঢ় রঙেই */
    var backBtn = back ? '<button onclick="FOODMENU.backSlot()" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);height:26px;background:#0F172A;color:#fff;border:none;border-radius:999px;padding:0 11px;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap">← ফিরুন</button>' : '';
    return '<div style="position:relative;background:#059669;color:#fff;text-align:center;height:60px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px 12px;border-radius:22px 22px 0 0">' + backBtn + '<div style="font-size:16px;font-weight:800;line-height:1.35">' + title + '</div>' +
        (sub ? '<div style="font-size:11px;opacity:.9;margin-top:1px;line-height:1.4">' + sub + '</div>' : '') + '</div>';
}
function boxWrap(head, body) {
    return '<div class="bg-white shadow-sm" style="border:2px solid #059669 !important;border-radius:24px;overflow:hidden">' + head + '<div style="padding:16px">' + body + '</div></div>';
}
function mealOffDay(d) { return B.mealOff ? B.mealOff(d) : false; }
function slotOff(d, slot) { return B.slotOff ? B.slotOff(d, slot) : mealOffDay(d); }

function menuTabHtml() {
    var off = mealOffDay(date);
    var menu = store.menus[date] || {};
    var dateBox = '<div style="display:flex;gap:8px">' +
        '<label style="flex:1;min-width:0;height:42px;box-sizing:border-box;background:#fff;border:1px solid #D1D5DB;border-radius:16px;padding:0 12px;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative">' +
        '<span style="font-size:14px;font-weight:700;color:#DC2626;white-space:nowrap">📅 ' + dateBn(date) + ' ▾</span>' +
        '<input type="date" value="' + date + '" onchange="FOODMENU.setDate(this.value)" style="position:absolute;inset:0;opacity:0;cursor:pointer;width:100%"></label>' +
        '<div style="width:128px;flex-shrink:0;height:42px;box-sizing:border-box;background:#fff;border:1px solid #D1D5DB;border-radius:16px;display:flex;align-items:center;justify-content:center">' +
        '<span style="font-size:14px;font-weight:800;color:#1F2937">' + weekday(date) + '</span></div></div>';
    var body;
    var locked = role() === 'sub' && !viewOnly && timeLocked(date);
    var confirmed = isConfirmedEntry(menu);
    if (!canDate(date)) {
        body = '<div style="background:#F1F5F9;border:1.5px solid #E2E8F0;border-radius:16px;text-align:center;padding:12px 10px;min-height:71px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;margin-top:12px;font-size:14px;font-weight:800;color:#64748B">এই মাসে আপনার অ্যাক্সেস নেই</div>';
    } else if (locked) {
        /* নমুনা ৩১: এখনো সময় আসেনি — ধূসর লক বক্স, বেলাগুলো ধূসর ও লক, কনফার্ম বন্ধ */
        body = '<div style="background:#F1F5F9;border:1.5px solid #E2E8F0;border-radius:16px;text-align:center;padding:18px 10px 16px;margin-top:12px">' +
            '<div style="width:40px;height:40px;border-radius:50%;background:#E2E8F0;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:17px">🔒</div>' +
            '<div style="font-size:16px;font-weight:800;color:#334155;margin-top:8px">এখনো সময় আসেনি</div>' +
            '<div style="font-size:12px;color:#64748B;margin-top:3px">' + unlockText(date) + '</div></div>' +
            SLOTS.map(function (s) {
                return '<div style="display:flex;align-items:center;gap:12px;border:1.5px solid #E2E8F0;border-radius:14px;padding:11px 14px;min-height:46px;box-sizing:border-box;margin-top:8px;background:#F8FAFC;opacity:.75">' +
                    '<span style="width:34px;height:34px;border-radius:50%;background:' + s[2] + ';display:flex;align-items:center;justify-content:center;flex-shrink:0">' + SLOT_ICON[s[0]] + '</span>' +
                    '<span style="flex:1;min-width:0"><span style="display:block;font-size:14px;font-weight:800;color:#475569">' + s[1] + '</span>' +
                    '<span style="display:block;font-size:12.5px;color:#94A3B8;margin-top:1px">মেনু সিলেক্ট করা যাবে না</span></span>' +
                    '<span style="font-size:13px;flex-shrink:0">🔒</span></div>';
            }).join('') +
            '<button disabled style="width:100%;height:38px;background:#E2E8F0;color:#94A3B8;border:none;border-radius:12px;font-size:15px;font-weight:800;margin-top:12px;cursor:not-allowed">কনফার্ম করুন</button>';
    } else if (off) {
        body = '<div style="background:#FEE2E2;border:1.5px solid #FCA5A5;border-radius:16px;text-align:center;padding:12px 10px;min-height:71px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;margin-top:12px">' +
            '<div style="font-size:15px;font-weight:800;color:#DC2626">মিল OFF</div>' +
            '<div style="font-size:10.5px;color:#B91C1C;margin-top:2px">এই দিন সারাদিনের মিল অফ ছিল</div></div>';
    } else {
        body = '<div style="margin-top:4px"></div>' + SLOTS.map(function (s) {
            var list = menu[s[0]] || [];
            var txt = slotOff(date, s[0]) ? '<span style="color:#DC2626;font-weight:800">মিল OFF</span>' : (list.length ? esc(menuText(list)) : '<span style="color:#94A3B8">মেনু সিলেক্ট করুন</span>');
            var click = (!viewOnly && !isMain() && !confirmed) ? ' onclick="FOODMENU.openSlot(\'' + s[0] + '\')" style="cursor:pointer;' : ' style="';
            return '<div' + click + 'display:flex;align-items:center;gap:12px;border:1.5px solid #E2E8F0;border-radius:14px;padding:11px 14px;min-height:46px;box-sizing:border-box;margin-top:8px;background:#fff">' +
                '<span style="width:34px;height:34px;border-radius:50%;background:' + s[2] + ';display:flex;align-items:center;justify-content:center;flex-shrink:0">' + SLOT_ICON[s[0]] + '</span>' +
                '<span style="min-width:0"><span style="display:block;font-size:14px;font-weight:800;color:#0F172A">' + s[1] + '</span>' +
                '<span style="display:block;font-size:12.5px;color:#475569;margin-top:1px">' + txt + '</span></span></div>';
        }).join('');
        if (role() === 'sub' && !viewOnly) {
            if (confirmed) {
                /* নমুনা ৩০: কনফার্ম করা হয়েছে শুধু বর্ডার (বাটন নয়) + গাঢ় নীল এডিট; উচ্চতা উপরের মেনু বাটনের সমান 38px */
                body += '<div style="display:flex;gap:8px;margin-top:12px">' +
                    '<div style="flex:1.25;height:38px;box-sizing:border-box;background:#fff;border:2px solid #059669;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#059669;white-space:nowrap">✓ কনফার্ম করা হয়েছে</div>' +
                    '<button onclick="FOODMENU.editMenu()" style="flex:1;height:38px;background:#1E40AF;color:#fff;border:none;border-radius:12px;font-size:14px;font-weight:800;cursor:pointer;white-space:nowrap">✎ এডিট করুন</button></div>';
            } else if (menu && menu.confirmed === false) {
                body += '<div style="text-align:center;margin-top:12px"><span style="display:inline-block;background:#FEF3C7;color:#B45309;border:1px solid #FDE68A;border-radius:999px;padding:4px 14px;font-size:11.5px;font-weight:800">এখনো কনফার্ম করা হয়নি</span></div>' +
                    '<button onclick="FOODMENU.confirmMenu()" style="width:100%;height:38px;background:#059669;color:#fff;border:none;border-radius:12px;font-size:15px;font-weight:800;cursor:pointer;margin-top:10px">কনফার্ম করুন</button>';
            }
        }
    }
    return boxWrap(boxHead('খাবার মেনু', 'দুপুর, রাত ও সকালের মেনু সিলেক্ট করুন'), dateBox + body);
}
function slotEditorHtml() {
    var s = SLOTS.filter(function (x) { return x[0] === editSlot; })[0];
    var all = store.items.slice();
    draftSel.forEach(function (n) { if (all.indexOf(n) === -1) all.push(n); });
    var dayMenu = store.menus[date] || {};
    var badgeStyle = { lunch: 'background:#FEF3C7;color:#B45309;border:1px solid #FDE68A', dinner: 'background:#DBEAFE;color:#1D4ED8;border:1px solid #BFDBFE', morning: 'background:#FFEDD5;color:#C2410C;border:1px solid #FED7AA' };
    var rows = all.map(function (name) {
        var on = draftSel.indexOf(name) !== -1;
        /* নমুনা ২৩: ওই দিনের অন্য বেলায় সেভ করা থাকলে ডান কর্নারে সেই বেলার ব্যাজ (দুই বেলায় থাকলে দুটোই); পরের দিন থাকবে না */
        var badges = SLOTS.filter(function (x) { return x[0] !== editSlot && (dayMenu[x[0]] || []).indexOf(name) !== -1; }).map(function (x) {
            return '<span style="' + badgeStyle[x[0]] + ';border-radius:999px;padding:3px 10px;font-size:10.5px;font-weight:800;white-space:nowrap;flex-shrink:0">' + x[1] + '</span>';
        }).join('');
        return '<button onclick="FOODMENU.toggleItem(\'' + esc(name).replace(/'/g, "\\'") + '\')" style="width:100%;display:flex;align-items:center;gap:10px;text-align:left;border:1.5px solid ' + (on ? '#059669' : '#E2E8F0') + ';background:' + (on ? '#ECFDF5' : '#fff') + ';border-radius:14px;padding:11px 14px;min-height:46px;box-sizing:border-box;margin-top:8px;cursor:pointer">' +
            '<span style="width:22px;height:22px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;' + (on ? 'background:#059669;color:#fff' : 'border:2px solid #CBD5E1;color:transparent') + '">✓</span>' +
            '<span style="flex:1;min-width:0;font-size:14px;font-weight:' + (on ? '800' : '600') + ';color:#0F172A">' + esc(name) + '</span>' + badges + '</button>';
    }).join('');
    var body = '<div style="font-size:12px;color:#64748B;font-weight:700">' + dateBn(date) + ' · ' + weekday(date) + '</div>' + rows +
        '<div style="display:flex;align-items:center;gap:10px;margin:16px 0 4px"><span style="flex:1;border-top:1px solid #E2E8F0"></span><span style="font-size:11px;color:#94A3B8;font-weight:700">অথবা নিজে লিখুন</span><span style="flex:1;border-top:1px solid #E2E8F0"></span></div>' +
        '<div style="display:flex;gap:8px"><input id="fm-manual" type="text" placeholder="নতুন খাবারের নাম লিখুন" style="flex:1;min-width:0;height:46px;box-sizing:border-box;border:1.5px solid #CBD5E1;border-radius:14px;padding:0 12px;font-size:14px;outline:none">' +
        '<button onclick="FOODMENU.addManual()" style="height:46px;background:#059669;color:#fff;border:none;border-radius:14px;padding:0 16px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap">যোগ করুন</button></div>' +
        '<div style="border:1.5px dashed #6EE7B7;background:#F0FDF4;border-radius:14px;text-align:center;padding:12px;margin-top:14px">' +
        '<div style="font-size:10px;color:#94A3B8;font-weight:700">PDF-এ এভাবে আসবে</div>' +
        '<div style="font-size:15px;font-weight:800;color:#0F172A;margin-top:3px">' + (draftSel.length ? esc(menuText(draftSel)) : '—') + '</div></div>' +
        '<button onclick="FOODMENU.saveSlot()" style="width:100%;height:46px;background:#059669;color:#fff;border:none;border-radius:14px;font-size:15px;font-weight:800;cursor:pointer;margin-top:14px">সেভ করুন</button>';
    return boxWrap(boxHead(s[1] + 'র মেনু', 'সেভ করা খাবার থেকে সিলেক্ট করুন', true), body);
}
function requestTabHtml() {
    var row = function (inner) {
        return '<div style="display:flex;align-items:center;gap:8px;border:1.5px solid #E2E8F0;border-radius:14px;padding:11px 14px;min-height:46px;box-sizing:border-box;margin-top:8px;background:#fff">' + inner + '</div>';
    };
    var saved = store.items.map(function (name) {
        return row('<span style="flex:1;font-size:14px;font-weight:600;color:#0F172A">' + esc(name) + '</span>');
    }).join('');
    var dots = '<span style="font-size:10px;letter-spacing:1px"><span class="fm-dot">●</span><span class="fm-dot" style="animation-delay:.2s">●</span><span class="fm-dot" style="animation-delay:.4s">●</span></span>';
    var pending = (store.requests || []).length ? store.requests.map(function (r) {
        return row('<span style="flex:1;font-size:14px;font-weight:600;color:#0F172A">' + esc(r.name) + '</span>' +
            '<span style="background:#FFFBEB;color:#B45309;border:1px solid #FDE68A;border-radius:999px;padding:4px 10px;font-size:10.5px;font-weight:800;white-space:nowrap">রিকোয়েস্ট পাঠানো হয়েছে • অপেক্ষমাণ ' + dots + '</span>');
    }).join('') : row('<span style="flex:1;font-size:13px;color:#94A3B8">কোনো পেন্ডিং খাবার নেই</span>');
    var body = '<style>@keyframes fmDotPulse{0%,100%{opacity:.15}50%{opacity:1}}.fm-dot{animation:fmDotPulse 1.2s infinite}</style>' +
        '<div style="font-size:13px;font-weight:800;color:#065F46">সেভ করা খাবার</div>' + saved +
        '<div style="border-top:1.5px solid #A7F3D0;margin:16px 0 12px"></div>' +
        '<div style="font-size:13px;font-weight:800;color:#D97706">পেন্ডিং খাবার</div>' + pending +
        '<div style="font-size:13px;font-weight:800;color:#065F46;margin-top:16px">অ্যাড খাবার</div>' +
        '<div style="display:flex;gap:8px;margin-top:8px"><input id="fm-request-item" type="text" placeholder="নতুন খাবারের নাম লিখুন" style="flex:1;min-width:0;height:46px;box-sizing:border-box;border:1.5px solid #CBD5E1;border-radius:14px;padding:0 12px;font-size:14px;outline:none">' +
        '<button onclick="FOODMENU.requestItem()" style="height:46px;background:#059669;color:#fff;border:none;border-radius:14px;padding:0 16px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap">রিকোয়েস্ট পাঠান</button></div>' +
        '<div style="text-align:center;font-size:11.5px;color:#047857;margin-top:12px;line-height:1.7">রিকোয়েস্ট পাঠালেই খাবারটা অটোমেটিক অ্যাড হয়ে যাবে না।<br>কনফার্ম হলেই তালিকায় যোগ হবে।</div>';
    return boxWrap(boxHead('খাবার মেনু রিকোয়েস্ট', 'কি কি খাবার আছে দেখুন, নতুন খাবার রিকোয়েস্ট করুন'), body);
}
function addTabHtml() {
    var rows = store.items.map(function (name, idx) {
        if (editItemIdx === idx) {
            return '<div style="display:flex;gap:8px;border:1.5px solid #059669;border-radius:14px;padding:8px 10px;margin-top:8px;background:#F0FDF4;align-items:center">' +
                '<input id="fm-edit-item" type="text" value="' + esc(name) + '" style="flex:1;min-width:0;height:34px;box-sizing:border-box;border:1.5px solid #CBD5E1;border-radius:12px;padding:0 10px;font-size:14px;outline:none">' +
                '<button onclick="FOODMENU.saveEditItemMain(' + idx + ')" style="background:#059669;color:#fff;border:none;height:30px;border-radius:999px;padding:0 14px;font-size:12px;font-weight:800;cursor:pointer">সেভ</button>' +
                '<button onclick="FOODMENU.cancelEdit()" style="background:#E5E7EB;color:#334155;border:none;height:30px;border-radius:999px;padding:0 14px;font-size:12px;font-weight:800;cursor:pointer">বাতিল</button></div>';
        }
        if (delItemIdx === idx) {
            return '<div style="display:flex;align-items:center;gap:8px;border:1.5px solid #FCA5A5;background:#FEF2F2;border-radius:14px;padding:11px 14px;margin-top:8px">' +
                '<span style="flex:1;font-size:13px;font-weight:700;color:#B91C1C">“' + esc(name) + '” ডিলিট করবেন?</span>' +
                '<button onclick="FOODMENU.confirmDelItemMain(' + idx + ')" style="background:#DC2626;color:#fff;border:none;height:30px;border-radius:999px;padding:0 14px;font-size:12px;font-weight:800;cursor:pointer">হ্যাঁ, ডিলিট</button>' +
                '<button onclick="FOODMENU.cancelEdit()" style="background:#E5E7EB;color:#334155;border:none;height:30px;border-radius:999px;padding:0 14px;font-size:12px;font-weight:800;cursor:pointer">বাতিল</button></div>';
        }
        return '<div style="display:flex;align-items:center;gap:8px;border:1.5px solid #E2E8F0;border-radius:14px;padding:11px 14px;min-height:46px;box-sizing:border-box;margin-top:8px;background:#fff">' +
            '<span style="flex:1;font-size:14px;font-weight:600;color:#0F172A">' + esc(name) + '</span>' +
            '<button onclick="FOODMENU.editItemMain(' + idx + ')" style="background:#EFF6FF;color:#2563EB;border:1px solid #BFDBFE;height:30px;border-radius:999px;padding:0 14px;font-size:12px;font-weight:800;cursor:pointer">এডিট</button>' +
            '<button onclick="FOODMENU.delItemMain(' + idx + ')" style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;height:30px;border-radius:999px;padding:0 14px;font-size:12px;font-weight:800;cursor:pointer">ডিলিট</button></div>';
    }).join('');
    var reqRows = (store.requests || []).map(function (r, idx) {
        if (delReqIdx === idx) {
            return '<div style="display:flex;align-items:center;gap:8px;border:1.5px solid #FCA5A5;background:#FEF2F2;border-radius:14px;padding:11px 14px;margin-top:8px">' +
                '<span style="flex:1;font-size:13px;font-weight:700;color:#B91C1C">“' + esc(r.name) + '” রিকোয়েস্ট ডিলিট করবেন?</span>' +
                '<button onclick="FOODMENU.confirmDelRequest(' + idx + ')" style="background:#DC2626;color:#fff;border:none;height:30px;border-radius:999px;padding:0 14px;font-size:12px;font-weight:800;cursor:pointer">হ্যাঁ, ডিলিট</button>' +
                '<button onclick="FOODMENU.cancelEdit()" style="background:#E5E7EB;color:#334155;border:none;height:30px;border-radius:999px;padding:0 14px;font-size:12px;font-weight:800;cursor:pointer">বাতিল</button></div>';
        }
        return '<div style="display:flex;align-items:center;gap:8px;border:1.5px solid #E2E8F0;border-radius:14px;padding:11px 14px;min-height:46px;box-sizing:border-box;margin-top:8px;background:#fff">' +
            '<span style="flex:1;min-width:0"><span style="display:block;font-size:14px;font-weight:600;color:#0F172A">' + esc(r.name) + '</span>' +
            '<span style="display:inline-block;background:#FFFBEB;color:#B45309;border:1px solid #FDE68A;border-radius:999px;padding:1px 8px;font-size:9.5px;font-weight:800;white-space:nowrap;margin-top:2px">মেম্বারের রিকোয়েস্ট</span></span>' +
            '<button onclick="FOODMENU.confirmRequest(' + idx + ')" style="background:#059669;color:#fff;border:none;height:30px;border-radius:999px;padding:0 14px;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap">কনফার্ম করুন</button>' +
            '<button onclick="FOODMENU.delRequest(' + idx + ')" style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;height:30px;border-radius:999px;padding:0 14px;font-size:12px;font-weight:800;cursor:pointer">ডিলিট</button></div>';
    }).join('');
    var head = '<div style="background:#059669;color:#fff;text-align:center;height:60px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px 12px;border-radius:22px 22px 0 0"><div style="font-size:16px;font-weight:800;line-height:1.35">খাবার অ্যাড / এডিট</div>' +
        '<span style="display:inline-block;background:#FACC15;color:#713F12;font-size:10px;font-weight:800;border-radius:999px;padding:1px 12px;margin-top:2px;line-height:1.4">শুধু মেইন এডমিন</span></div>';
    var body = '<div style="display:flex;gap:8px"><input id="fm-new-item" type="text" placeholder="নতুন খাবারের নাম লিখুন" style="flex:1;min-width:0;height:46px;box-sizing:border-box;border:1.5px solid #CBD5E1;border-radius:14px;padding:0 12px;font-size:14px;outline:none">' +
        '<button onclick="FOODMENU.addItemMain()" style="height:46px;background:#059669;color:#fff;border:none;border-radius:14px;padding:0 16px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap">অ্যাড করুন</button></div>' + rows + reqRows +
        ((store.requests || []).length ? '<div style="text-align:center;font-size:11px;color:#047857;margin-top:12px;line-height:1.7">রিকোয়েস্টের খাবারের পাশে এডিটের বদলে কনফার্ম করুন অপশন থাকবে।<br>কনফার্মে ক্লিক করলেই খাবারটা অ্যাড হয়ে যাবে।</div>' : '') +
        '<div style="text-align:center;font-size:11px;color:#64748B;margin-top:12px;line-height:1.7">মেইন এডমিন যেকোনো সময় খাবার অ্যাড / এডিট / ডিলিট করতে পারবেন।<br>সাব-এডমিন নতুন খাবার লিখে সেভ করলে সেটাও এই তালিকায় অটোমেটিক যোগ হয়ে যাবে।</div>';
    return boxWrap(head, body);
}
function historyHtml() {
    var days = new Date(fmYear, fmMonth + 1, 0).getDate();
    var t = today();
    var cards = '';
    for (var d = 1; d <= days; d++) {
        var ds = fmYear + '-' + String(fmMonth + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        var menu = store.menus[ds] || {};
        var isToday = ds === t;
        var has = hasMenu(menu);
        var inner;
        var lockedDay = timeLocked(ds) && !hasMenu(menu);
        if (lockedDay && !mealOffDay(ds)) {
            /* নমুনা ৩৪: হিস্ট্রিতে কনফার্মের লেখা নেই, তারিখের পাশে ব্যাজও নেই — শুধু নিচে এক জায়গায় এই লেখা */
            inner = '<div style="padding:10px 12px;background:#fff;font-size:11.5px;color:#94A3B8">' + unlockText(ds) + '</div>';
        } else if (mealOffDay(ds)) {
            inner = '<div style="background:#FEE2E2;text-align:center;padding:12px 10px;min-height:71px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center">' +
                '<div style="font-size:15px;font-weight:800;color:#DC2626">মিল OFF</div>' +
                '<div style="font-size:10.5px;color:#B91C1C;margin-top:2px">এই দিন সারাদিনের মিল অফ ছিল</div></div>';
        } else {
            inner = '<div style="padding:8px 12px;min-height:70px;box-sizing:border-box;background:#fff">' + SLOTS.map(function (s) {
                var list = menu[s[0]] || [];
                var txt = slotOff(ds, s[0]) ? '<span style="color:#DC2626;font-weight:800">মিল OFF</span>' : (list.length ? esc(menuText(list)) : 'মেনু সিলেক্ট করা হয়নি');
                return '<div style="font-size:11.5px;color:#334155;line-height:1.6"><b style="color:#047857">' + s[1] + ':</b> ' + txt + '</div>';
            }).join('') + '</div>';
        }
        var dateColor = mealOffDay(ds) ? '#DC2626' : has ? '#059669' : (lockedDay ? '#000000' : (ds > t ? '#94A3B8' : '#000000'));
        cards += '<div data-fm-day="' + ds + '"' + (role() === 'member' ? '' : ' onclick="FOODMENU.openHistoryDay(\'' + ds + '\')"') + ' style="' + (role() === 'member' ? '' : 'cursor:pointer;') + 'border:2px solid ' + (isToday ? '#059669' : '#E5E7EB') + ';border-radius:16px;overflow:hidden;margin-top:12px;background:#fff">' +
            '<div style="background:#F1F5F9;display:flex;align-items:center;gap:7px;padding:5px 12px;font-size:12px">' +
            '<span style="font-weight:700;color:' + dateColor + '">📅 ' + bn(d) + ' ' + MONTHS[fmMonth] + ', ' + bn(fmYear) + '</span>' +
            (isToday ? '<span style="background:#059669;color:#fff;font-size:9.5px;font-weight:800;border-radius:999px;padding:1px 9px">আজ</span>' : '') +
            '<span style="margin-left:auto;color:#64748B">' + weekday(ds) + '</span></div>' + inner + '</div>';
    }
    /* fix619: হিস্ট্রি কার্ড মিল-এন্ট্রি কার্ডের মাপে; fix618: নমুনা ২২ — পেছনে বড় পেজ/বক্স নেই, হেডিংয়ে বক্স নেই; হেডলাইন ও সাবলেখা ছোট */
    return '<div><div style="padding:2px 2px 0"><div style="font-size:16px;font-weight:800;color:#0F172A;line-height:1.35">খাবার মেনুর হিস্ট্রি</div>' +
        '<div style="font-size:12px;color:#64748B;margin-top:1px">কোন দিন কোন মেনু ছিল</div></div>' + cards + '</div>';
}
function renderPage() {
    syncRoleState(); initState(); ensureStore();
    /* fix619: নিচে আলাদা মাস বক্স নেই — উপরের বছর/মাস সিলেক্টরই মেনু ও হিস্ট্রির মাস ঠিক করবে */
    if (B.state && typeof B.state.selectedYear === 'number' && typeof B.state.selectedMonth === 'number' && (tab === 'history' || tab === 'menu')) {
        if (fmYear !== B.state.selectedYear || fmMonth !== B.state.selectedMonth) {
            fmYear = B.state.selectedYear; fmMonth = B.state.selectedMonth;
            if (tab === 'menu' && !viewOnly) {
                var key0 = fmYear + '-' + String(fmMonth + 1).padStart(2, '0');
                var t0 = today();
                date = t0.slice(0, 7) === key0 ? t0 : key0 + '-01';
                if (B.ensureMonth) B.ensureMonth(date);
            }
        }
    }
    var html = '<div style="display:flex;flex-direction:column;gap:12px">' + tabsHtml();
    if (editSlot) html += slotEditorHtml();
    else if (tab === 'history') html += historyHtml();
    else if (tab === 'add' && isMain()) html += addTabHtml();
    else if (tab === 'request' && role() === 'member') html += requestTabHtml();
    else html += menuTabHtml();
    html += '</div>';
    setTimeout(function () { try {
        var key = fmYear + '-' + String(fmMonth + 1).padStart(2, '0');
        if (tab === 'history') {
            var t = today();
            if (t.slice(0, 7) === key) {
                var el = document.querySelector('[data-fm-day="' + t + '"]');
                if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }
        }
    } catch (e) {} }, 60);
    return html;
}
/* মিলশীট PDF-এর ২ নম্বর পেজ — নমুনা ৬ হুবহু */
function pdfPageHtml(dateStr) {
    ensureStore();
    if (!store) store = fixStore(cacheRead());
    var p = String(dateStr).split('-').map(Number);
    /* মিলশীটে শুধু কনফার্ম করা মেনু; সেভ করা ড্রাফট কনফার্ম না হলে আসবে না (পুরনো ডাটা কনফার্ম ধরা) */
    var entry = store.menus[dateStr] || {};
    var menu = store.confirmedMenus[dateStr] || (entry.confirmed === false ? {} : entry);
    var boxes = SLOTS.map(function (s) {
        var list = menu[s[0]] || [];
        var txt = slotOff(dateStr, s[0]) ? 'মিল OFF' : (list.length ? esc(menuText(list)) : 'মেনু সিলেক্ট করা হয়নি');
        return '<div style="display:flex;align-items:stretch;border:1.5px solid #333;border-radius:14px;overflow:hidden;margin:0 auto 26px;width:86%;background:#fff">' +
            '<div style="background:#E5E7EB;border-right:1.5px solid #333;width:44px;flex-shrink:0;display:flex;align-items:center;justify-content:center">' +
            '<span style="writing-mode:vertical-rl;transform:rotate(180deg);font-size:14px;color:#111;padding:10px 0">' + s[1] + '</span></div>' +
            '<div style="flex:1;display:flex;align-items:center;justify-content:center;text-align:center;font-size:16px;color:#111;padding:22px 16px">' + txt + '</div></div>';
    }).join('');
    return '<div class="fm-pdf-sheet" style="position:relative;font-family:\'PdfBangla\',\'AdorshoDigits\',\'Hind Siliguri\',sans-serif;background:#fff;color:#111;width:100%;min-width:900px;margin:0 auto;padding:18px 10px 30px">' +
        '<div style="text-align:center"><span style="display:inline-block;border:1.5px solid #333;padding:5px 34px;font-size:17px;font-weight:700">দৈনিক খাবার মেনু || ' + MONTHS[p[1] - 1] + '-' + p[0] + '</span></div>' +
        '<div style="display:flex;justify-content:space-between;width:88%;margin:22px auto 30px;font-size:13px"><span>তারিখঃ ' + dateBn(dateStr) + '</span><span>বারঃ ' + weekday(dateStr) + '</span></div>' +
        boxes + '</div>';
}

window.FOODMENU = {
    renderPage: renderPage, pdfPageHtml: pdfPageHtml, open: open,
    setTab: setTab, setMonth: setMonth, setDate: setDate,
    openSlot: openSlot, toggleItem: toggleItem, addManual: addManual, saveSlot: saveSlot, confirmMenu: confirmMenu, editMenu: editMenu,
    backSlot: function () { editSlot = null; render(); },
    addItemMain: addItemMain, editItemMain: editItemMain, saveEditItemMain: saveEditItemMain,
    requestItem: requestItem, confirmRequest: confirmRequest, delRequest: delRequest, confirmDelRequest: confirmDelRequest,
    delItemMain: delItemMain, confirmDelItemMain: confirmDelItemMain,
    cancelEdit: function () { editItemIdx = -1; delItemIdx = -1; delReqIdx = -1; render(); },
    openHistoryDay: openHistoryDay,
    _test: { get store() { return store; }, setStore: function (s) { store = fixStore(s); loaded = true; }, menuText: menuText, timeLocked: timeLocked, unlockText: unlockText, setDateTab: function (d, t) { date = d; tab = t; editSlot = null; viewOnly = false; var pp = d.split('-').map(Number); fmYear = pp[0]; fmMonth = pp[1] - 1; } }
};
})();
