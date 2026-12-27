/* খাবার মেনু (fix618) — lazy-loaded module; bridge: window.__FM
   সাব-এডমিন: খাবার মেনু সিলেক্ট + খাবার মেনুর হিস্ট্রি (শুধু নিজের মাস)
   মেইন এডমিন: খাবার অ্যাড / এডিট + খাবার মেনুর হিস্ট্রি (মেম্বারের রিকোয়েস্ট কনফার্ম/ডিলিট)
   মেম্বার: খাবার মেনুর হিস্ট্রি + খাবার মেনু রিকোয়েস্ট (পেন্ডিং, অটোমেটিক অ্যাড হয় না)
   ডাটা: messApp/foodmenu {items:[], requests:[{name,at}], menus:{date:{lunch:[],dinner:[],morning:[]}}} */
(function () {
'use strict';
var B = window.__FM || {};
var SLOTS = [['lunch', 'দুপুর', '🍲', '#FEF3C7'], ['dinner', 'রাত', '🌙', '#DBEAFE'], ['morning', 'সকাল', '🌅', '#FFEDD5']];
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

function cacheRead() { try { return JSON.parse(localStorage.getItem('foodMenuStore') || 'null'); } catch (e) { return null; } }
function cacheWrite() { try { localStorage.setItem('foodMenuStore', JSON.stringify(store)); } catch (e) {} }
function blankStore() { return { items: SEED.slice(), requests: [], menus: {} }; }
function fixStore(st) {
    if (!st || typeof st !== 'object') return blankStore();
    if (!Array.isArray(st.items) || !st.items.length) st.items = SEED.slice();
    if (!Array.isArray(st.requests)) st.requests = [];
    st.requests = st.requests.filter(function (r) { return r && norm(r.name); });
    if (!st.menus || typeof st.menus !== 'object') st.menus = {};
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
    if (B.ensureMonth) B.ensureMonth(d);
    render();
}
function openSlot(slot) {
    if (viewOnly || role() !== 'sub') return;
    if (!canDate(date)) { toast('এই মাসে আপনার অ্যাক্সেস নেই', 'error'); return; }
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
    var d = date, slot = editSlot, sel = draftSel.slice();
    editSlot = null;
    saveChange(function (st) {
        sel.forEach(function (n) { addItemTo(st, n); }); /* নতুন খাবার মেইন এডমিনের তালিকায় অটোমেটিক, সাধারণভাবেই */
        if (!st.menus[d]) st.menus[d] = {};
        st.menus[d][slot] = sel;
    }, 'মেনু সেভ হয়েছে।');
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
        Object.keys(st.menus).forEach(function (d) { SLOTS.forEach(function (s) { var a = st.menus[d][s[0]]; if (Array.isArray(a)) st.menus[d][s[0]] = a.map(function (x) { return x === old ? name : x; }); }); });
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
        return '<button onclick="FOODMENU.setTab(\'' + t + '\')" style="flex:1;height:42px;border-radius:999px;font-size:14px;font-weight:800;cursor:pointer;border:1.5px solid #059669;' +
            (on ? 'background:#059669;color:#fff' : 'background:#fff;color:#047857') + '">' + label + '</button>';
    };
    return '<div style="display:flex;gap:10px">' + btn(pair[0][0], pair[0][1]) + btn(pair[1][0], pair[1][1]) + '</div>';
}
function monthScrollHtml() {
    var am = allowedMonths();
    var years = [];
    if (am && am.length) { am.forEach(function (k) { var y = +k.slice(0, 4); if (years.indexOf(y) === -1) years.push(y); }); }
    else { var cy = new Date().getFullYear(); for (var y = cy - 2; y <= cy + 2; y++) years.push(y); }
    if (years.indexOf(fmYear) === -1) years.push(fmYear);
    years.sort();
    var chips = '';
    years.forEach(function (y) {
        for (var m = 0; m < 12; m++) {
            var key = y + '-' + String(m + 1).padStart(2, '0');
            if (am && am.indexOf(key) === -1) continue;
            var on = y === fmYear && m === fmMonth;
            chips += '<button data-fm-month="' + key + '" onclick="FOODMENU.setMonth(' + y + ',' + m + ')" style="flex-shrink:0;height:38px;padding:0 18px;border-radius:12px;font-size:13px;font-weight:800;cursor:pointer;border:1px solid ' +
                (on ? '#059669;background:#059669;color:#fff' : '#E2E8F0;background:#fff;color:#334155') + '">' + MONTHS[m] + (y !== new Date().getFullYear() ? ' ' + bn(y) : '') + '</button>';
        }
    });
    return '<div class="bg-white rounded-3xl border border-slate-200/80 shadow-sm" style="padding:10px"><div id="fm-month-scroll" class="no-scrollbar" style="display:flex;gap:8px;overflow-x:auto;touch-action:pan-x;padding-bottom:2px">' + chips + '</div></div>';
}
function boxHead(title, sub) {
    return '<div style="background:#059669;color:#fff;text-align:center;padding:14px 12px;border-radius:24px 24px 0 0"><div style="font-size:17px;font-weight:800">' + title + '</div>' +
        (sub ? '<div style="font-size:11px;opacity:.9;margin-top:2px">' + sub + '</div>' : '') + '</div>';
}
function boxWrap(head, body) {
    return '<div class="bg-white shadow-sm" style="border:2px solid #059669 !important;border-radius:24px;overflow:hidden">' + head + '<div style="padding:14px">' + body + '</div></div>';
}
function mealOffDay(d) { return B.mealOff ? B.mealOff(d) : false; }
function slotOff(d, slot) { return B.slotOff ? B.slotOff(d, slot) : mealOffDay(d); }

function menuTabHtml() {
    var off = mealOffDay(date);
    var menu = store.menus[date] || {};
    var dateBox = '<div style="display:flex;gap:10px">' +
        '<label style="flex:1.25;background:#F0FDF4;border:1.5px solid #059669;border-radius:14px;padding:8px 12px;text-align:center;cursor:pointer;position:relative">' +
        '<span style="display:block;font-size:10px;color:#94A3B8;font-weight:700">তারিখ</span>' +
        '<span style="font-size:15px;font-weight:800;color:#0F172A">📅 ' + dateBn(date) + ' ▾</span>' +
        '<input type="date" value="' + date + '" onchange="FOODMENU.setDate(this.value)" style="position:absolute;inset:0;opacity:0;cursor:pointer;width:100%"></label>' +
        '<div style="flex:1;background:#EEF2F7;border-radius:14px;padding:8px 12px;text-align:center">' +
        '<span style="display:block;font-size:10px;color:#94A3B8;font-weight:700">বার</span>' +
        '<span style="font-size:15px;font-weight:800;color:#0F172A">' + weekday(date) + '</span></div></div>' +
        '<div style="text-align:center;font-size:11px;color:#059669;font-weight:700;margin-top:6px">তারিখের বক্সে ক্লিক করলেই তারিখ সিলেক্ট করা যাবে</div>';
    var body;
    if (off) {
        body = '<div style="background:#FEE2E2;border:1.5px solid #FCA5A5;border-radius:18px;text-align:center;padding:34px 12px;margin-top:12px">' +
            '<div style="font-size:24px;font-weight:800;color:#DC2626">মিল OFF</div>' +
            '<div style="font-size:12px;color:#B91C1C;margin-top:4px">এই দিন সারাদিনের মিল অফ ছিল</div></div>' +
            '<div style="text-align:center;font-size:11px;color:#64748B;margin-top:10px">মিল OFF দিনে মেনু সিলেক্ট করতে হবে না</div>';
    } else {
        body = SLOTS.map(function (s) {
            var list = menu[s[0]] || [];
            var txt = slotOff(date, s[0]) ? '<span style="color:#DC2626;font-weight:800">মিল OFF</span>' : (list.length ? esc(menuText(list)) : '<span style="color:#94A3B8">মেনু সিলেক্ট করুন</span>');
            var click = (!viewOnly && !isMain()) ? ' onclick="FOODMENU.openSlot(\'' + s[0] + '\')" style="cursor:pointer;' : ' style="';
            return '<div' + click + 'display:flex;align-items:center;gap:12px;border:1.5px solid #E2E8F0;border-radius:16px;padding:12px 14px;margin-top:12px;background:#fff">' +
                '<span style="width:38px;height:38px;border-radius:50%;background:' + s[3] + ';display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">' + s[2] + '</span>' +
                '<span style="min-width:0"><span style="display:block;font-size:15px;font-weight:800;color:#0F172A">' + s[1] + '</span>' +
                '<span style="display:block;font-size:13px;color:#475569;margin-top:2px">' + txt + '</span></span></div>';
        }).join('');
    }
    return boxWrap(boxHead('খাবার মেনু'), dateBox + body);
}
function slotEditorHtml() {
    var s = SLOTS.filter(function (x) { return x[0] === editSlot; })[0];
    var all = store.items.slice();
    draftSel.forEach(function (n) { if (all.indexOf(n) === -1) all.push(n); });
    var rows = all.map(function (name) {
        var on = draftSel.indexOf(name) !== -1;
        return '<button onclick="FOODMENU.toggleItem(\'' + esc(name).replace(/'/g, "\\'") + '\')" style="width:100%;display:flex;align-items:center;gap:10px;text-align:left;border:1.5px solid ' + (on ? '#059669' : '#E2E8F0') + ';background:' + (on ? '#ECFDF5' : '#fff') + ';border-radius:14px;padding:11px 14px;margin-top:8px;cursor:pointer">' +
            '<span style="width:22px;height:22px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;' + (on ? 'background:#059669;color:#fff' : 'border:2px solid #CBD5E1;color:transparent') + '">✓</span>' +
            '<span style="font-size:14px;font-weight:' + (on ? '800' : '600') + ';color:#0F172A">' + esc(name) + '</span></button>';
    }).join('');
    var body = '<button onclick="FOODMENU.backSlot()" style="background:#0F172A;color:#fff;border:none;border-radius:999px;padding:8px 16px;font-size:12px;font-weight:800;cursor:pointer">← ফিরুন</button>' +
        '<div style="font-size:12px;color:#64748B;font-weight:700;margin-top:10px">' + dateBn(date) + ' · ' + weekday(date) + '</div>' + rows +
        '<div style="display:flex;align-items:center;gap:10px;margin:16px 0 4px"><span style="flex:1;border-top:1px solid #E2E8F0"></span><span style="font-size:11px;color:#94A3B8;font-weight:700">অথবা নিজে লিখুন</span><span style="flex:1;border-top:1px solid #E2E8F0"></span></div>' +
        '<div style="display:flex;gap:8px"><input id="fm-manual" type="text" placeholder="নতুন খাবারের নাম লিখুন" style="flex:1;min-width:0;border:1.5px solid #CBD5E1;border-radius:12px;padding:11px 12px;font-size:14px;outline:none">' +
        '<button onclick="FOODMENU.addManual()" style="background:#059669;color:#fff;border:none;border-radius:12px;padding:0 18px;font-size:13px;font-weight:800;cursor:pointer">যোগ করুন</button></div>' +
        '<div style="border:1.5px dashed #6EE7B7;background:#F0FDF4;border-radius:14px;text-align:center;padding:12px;margin-top:14px">' +
        '<div style="font-size:10px;color:#94A3B8;font-weight:700">PDF-এ এভাবে আসবে</div>' +
        '<div style="font-size:15px;font-weight:800;color:#0F172A;margin-top:3px">' + (draftSel.length ? esc(menuText(draftSel)) : '—') + '</div></div>' +
        '<button onclick="FOODMENU.saveSlot()" style="width:100%;height:46px;background:#059669;color:#fff;border:none;border-radius:999px;font-size:15px;font-weight:800;cursor:pointer;margin-top:14px">সেভ করুন</button>';
    return boxWrap(boxHead(s[1] + 'র মেনু', 'সেভ করা খাবার থেকে সিলেক্ট করুন'), body);
}
function requestTabHtml() {
    var row = function (inner) {
        return '<div style="display:flex;align-items:center;gap:8px;border:1.5px solid #E2E8F0;border-radius:14px;padding:11px 14px;margin-top:8px;background:#fff">' + inner + '</div>';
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
        '<div style="display:flex;gap:8px;margin-top:8px"><input id="fm-request-item" type="text" placeholder="নতুন খাবারের নাম লিখুন — যেমন: ইলিশ মাছ ভুনা" style="flex:1;min-width:0;border:1.5px solid #CBD5E1;border-radius:12px;padding:11px 12px;font-size:14px;outline:none">' +
        '<button onclick="FOODMENU.requestItem()" style="background:#059669;color:#fff;border:none;border-radius:12px;padding:0 16px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap">রিকোয়েস্ট পাঠান</button></div>' +
        '<div style="text-align:center;font-size:11.5px;color:#047857;margin-top:12px;line-height:1.7">রিকোয়েস্ট পাঠালেই খাবারটা অটোমেটিক অ্যাড হয়ে যাবে না।<br>কনফার্ম হলেই তালিকায় যোগ হবে।</div>';
    return boxWrap(boxHead('খাবার মেনু রিকোয়েস্ট', 'কি কি খাবার আছে দেখুন, নতুন খাবার রিকোয়েস্ট করুন'), body);
}
function addTabHtml() {
    var rows = store.items.map(function (name, idx) {
        if (editItemIdx === idx) {
            return '<div style="display:flex;gap:8px;border:1.5px solid #059669;border-radius:14px;padding:8px;margin-top:8px;background:#F0FDF4">' +
                '<input id="fm-edit-item" type="text" value="' + esc(name) + '" style="flex:1;min-width:0;border:1.5px solid #CBD5E1;border-radius:10px;padding:9px 10px;font-size:14px;outline:none">' +
                '<button onclick="FOODMENU.saveEditItemMain(' + idx + ')" style="background:#059669;color:#fff;border:none;border-radius:10px;padding:0 14px;font-size:12px;font-weight:800;cursor:pointer">সেভ</button>' +
                '<button onclick="FOODMENU.cancelEdit()" style="background:#E5E7EB;color:#334155;border:none;border-radius:10px;padding:0 12px;font-size:12px;font-weight:800;cursor:pointer">বাতিল</button></div>';
        }
        if (delItemIdx === idx) {
            return '<div style="display:flex;align-items:center;gap:8px;border:1.5px solid #FCA5A5;background:#FEF2F2;border-radius:14px;padding:11px 14px;margin-top:8px">' +
                '<span style="flex:1;font-size:13px;font-weight:700;color:#B91C1C">“' + esc(name) + '” ডিলিট করবেন?</span>' +
                '<button onclick="FOODMENU.confirmDelItemMain(' + idx + ')" style="background:#DC2626;color:#fff;border:none;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:800;cursor:pointer">হ্যাঁ, ডিলিট</button>' +
                '<button onclick="FOODMENU.cancelEdit()" style="background:#E5E7EB;color:#334155;border:none;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:800;cursor:pointer">বাতিল</button></div>';
        }
        return '<div style="display:flex;align-items:center;gap:8px;border:1.5px solid #E2E8F0;border-radius:14px;padding:11px 14px;margin-top:8px;background:#fff">' +
            '<span style="flex:1;font-size:14px;font-weight:600;color:#0F172A">' + esc(name) + '</span>' +
            '<button onclick="FOODMENU.editItemMain(' + idx + ')" style="background:#EFF6FF;color:#2563EB;border:1px solid #BFDBFE;border-radius:999px;padding:5px 14px;font-size:12px;font-weight:800;cursor:pointer">এডিট</button>' +
            '<button onclick="FOODMENU.delItemMain(' + idx + ')" style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:999px;padding:5px 14px;font-size:12px;font-weight:800;cursor:pointer">ডিলিট</button></div>';
    }).join('');
    var reqRows = (store.requests || []).map(function (r, idx) {
        if (delReqIdx === idx) {
            return '<div style="display:flex;align-items:center;gap:8px;border:1.5px solid #FCA5A5;background:#FEF2F2;border-radius:14px;padding:11px 14px;margin-top:8px">' +
                '<span style="flex:1;font-size:13px;font-weight:700;color:#B91C1C">“' + esc(r.name) + '” রিকোয়েস্ট ডিলিট করবেন?</span>' +
                '<button onclick="FOODMENU.confirmDelRequest(' + idx + ')" style="background:#DC2626;color:#fff;border:none;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:800;cursor:pointer">হ্যাঁ, ডিলিট</button>' +
                '<button onclick="FOODMENU.cancelEdit()" style="background:#E5E7EB;color:#334155;border:none;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:800;cursor:pointer">বাতিল</button></div>';
        }
        return '<div style="display:flex;align-items:center;gap:6px;border:1.5px solid #E2E8F0;border-radius:14px;padding:11px 10px;margin-top:8px;background:#fff">' +
            '<span style="flex:1;min-width:0;font-size:13.5px;font-weight:600;color:#0F172A">' + esc(r.name) + '</span>' +
            '<span style="background:#FFFBEB;color:#B45309;border:1px solid #FDE68A;border-radius:999px;padding:4px 8px;font-size:9.5px;font-weight:800;white-space:nowrap">মেম্বারের রিকোয়েস্ট</span>' +
            '<button onclick="FOODMENU.confirmRequest(' + idx + ')" style="background:#059669;color:#fff;border:none;border-radius:999px;padding:5px 10px;font-size:11.5px;font-weight:800;cursor:pointer;white-space:nowrap">কনফার্ম করুন</button>' +
            '<button onclick="FOODMENU.delRequest(' + idx + ')" style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:999px;padding:5px 10px;font-size:11.5px;font-weight:800;cursor:pointer">ডিলিট</button></div>';
    }).join('');
    var head = '<div style="background:#059669;color:#fff;text-align:center;padding:14px 12px;border-radius:24px 24px 0 0"><div style="font-size:17px;font-weight:800">খাবার অ্যাড / এডিট</div>' +
        '<span style="display:inline-block;background:#FACC15;color:#713F12;font-size:10px;font-weight:800;border-radius:999px;padding:2px 12px;margin-top:5px">শুধু মেইন এডমিন</span></div>';
    var body = '<div style="display:flex;gap:8px"><input id="fm-new-item" type="text" placeholder="নতুন খাবারের নাম লিখুন" style="flex:1;min-width:0;border:1.5px solid #CBD5E1;border-radius:12px;padding:11px 12px;font-size:14px;outline:none">' +
        '<button onclick="FOODMENU.addItemMain()" style="background:#059669;color:#fff;border:none;border-radius:12px;padding:0 18px;font-size:13px;font-weight:800;cursor:pointer">অ্যাড করুন</button></div>' + rows + reqRows +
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
        var inner;
        if (mealOffDay(ds)) {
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
        cards += '<div data-fm-day="' + ds + '"' + (role() === 'member' ? '' : ' onclick="FOODMENU.openHistoryDay(\'' + ds + '\')"') + ' style="' + (role() === 'member' ? '' : 'cursor:pointer;') + 'border:' + (isToday ? '2px solid #059669' : '1.5px solid #E2E8F0') + ';border-radius:18px;overflow:hidden;margin-top:8px;background:#fff">' +
            '<div style="background:#EEF2F7;display:flex;align-items:center;gap:7px;padding:5px 12px">' +
            '<span style="font-size:12.5px;font-weight:800;color:#0F172A">📅 ' + bn(d) + ' ' + MONTHS[fmMonth] + '</span>' +
            (isToday ? '<span style="background:#059669;color:#fff;font-size:9.5px;font-weight:800;border-radius:999px;padding:1px 9px">আজ</span>' : '') +
            '<span style="margin-left:auto;font-size:11px;color:#64748B;font-weight:700">' + weekday(ds) + ' ›</span></div>' + inner + '</div>';
    }
    /* fix618: নমুনা ২২ — পেছনে বড় পেজ/বক্স নেই, হেডিংয়ে বক্স নেই; হেডলাইন ও সাবলেখা ছোট */
    return '<div><div style="padding:2px 2px 0"><div style="font-size:20px;font-weight:800;color:#0F172A;line-height:1.3">খাবার মেনুর হিস্ট্রি</div>' +
        '<div style="font-size:12px;color:#64748B;margin-top:1px">কোন দিন কোন মেনু ছিল</div></div>' + cards + '</div>';
}
function renderPage() {
    syncRoleState(); initState(); ensureStore();
    /* fix616: হিস্ট্রিতে নিচের মাস স্ক্রল নেই — উপরের বছর/মাস সিলেক্টরই হিস্ট্রির মাস ঠিক করবে */
    if (tab === 'history' && B.state && typeof B.state.selectedYear === 'number' && typeof B.state.selectedMonth === 'number') {
        fmYear = B.state.selectedYear; fmMonth = B.state.selectedMonth;
    }
    var html = '<div style="display:flex;flex-direction:column;gap:12px">' + tabsHtml();
    if (tab === 'menu') html += monthScrollHtml();
    if (editSlot) html += slotEditorHtml();
    else if (tab === 'history') html += historyHtml();
    else if (tab === 'add' && isMain()) html += addTabHtml();
    else if (tab === 'request' && role() === 'member') html += requestTabHtml();
    else html += menuTabHtml();
    html += '</div>';
    setTimeout(function () { try {
        var key = fmYear + '-' + String(fmMonth + 1).padStart(2, '0');
        var sc = document.getElementById('fm-month-scroll');
        if (sc) {
            var btn = sc.querySelector('[data-fm-month="' + key + '"]');
            if (btn) sc.scrollLeft = Math.max(0, btn.offsetLeft - sc.clientWidth / 2 + btn.clientWidth / 2);
        }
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
    var menu = store.menus[dateStr] || {};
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
    openSlot: openSlot, toggleItem: toggleItem, addManual: addManual, saveSlot: saveSlot,
    backSlot: function () { editSlot = null; render(); },
    addItemMain: addItemMain, editItemMain: editItemMain, saveEditItemMain: saveEditItemMain,
    requestItem: requestItem, confirmRequest: confirmRequest, delRequest: delRequest, confirmDelRequest: confirmDelRequest,
    delItemMain: delItemMain, confirmDelItemMain: confirmDelItemMain,
    cancelEdit: function () { editItemIdx = -1; delItemIdx = -1; delReqIdx = -1; render(); },
    openHistoryDay: openHistoryDay,
    _test: { get store() { return store; }, setStore: function (s) { store = fixStore(s); loaded = true; }, menuText: menuText }
};
})();
