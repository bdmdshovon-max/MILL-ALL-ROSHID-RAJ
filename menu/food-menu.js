/* খাবার মেনু (fix823: নমুনা ১১২ — মেইন অ্যাডমিনে তিন বাটন অ্যাড / এডিট | বাজার এডিট | মেনু হিস্ট্রি, উপরে বাজার তালিকার মাপের হেডিংয়ে ক্লিক করা বাটনের নাম; বাজার এডিটে বাজার মডিউলের পেজ। fix811: খাবার/রিকোয়েস্ট ডিলিট ও নতুন খাবার বাতিলে ডিলিট শব্দ; fix795: খাবার অ্যাড/এডিট/ডিলিট স্থায়ী — ডিফল্ট একবার আসল তালিকা, ডিলিটে tombstone, লোড/সেভ সিরিয়াল, সেভ ব্যর্থ হলে রোলব্যাক; fix628: পেন্ডিং কার্ডে মেম্বারের প্রোফাইল ছবি (ছবি না থাকলে নামের প্রথম অক্ষর); fix627: পেন্ডিং কার্ড ও নতুন খাবারের পপআপে রুম ডাবল লেখা ঠিক (রুম রুমঃ 110 → রুম 110); fix626: নমুনা ৪৮-৫১ — পেন্ডিং মেনু খালি বক্স (কোনো রিকোয়েস্ট আসেনি), ছোট খুলুন/বন্ধ করুন বাটনে বন্ধ অবস্থায় আসবে, দুই বক্সের মাঝে স্পেস বাড়িয়ে পেন্ডিং একটু নিচে, শুধু হেডিংয়ে হলুদ রঙ ব্যাকগ্রাউন্ড সাদা; fix625: নমুনা ৪৪-৪৭ — পেন্ডিং ব্যাজে শুধু ✓ কনফার্ম/✕ বাতিল (ক্যানসেল নয়), মেম্বারের আপনার মেনু কনফার্ম হয়েছে/বাতিল হয়ে গেছে + আজকে আর মেনু পাঠানো যাবে না, কনফার্ম হয়ে গেলে মেম্বার আর পাঠাতে পারবে না, মেম্বার হাতে লিখতে পারবে (হাতে লেখা ব্যাজ, তালিকায় তখনই নয়), পেন্ডিং সিলেক্টে নতুন খাবার থাকলে পপআপ — কনফার্মে মেনু+তালিকায় অ্যাড, বাতিলে দুটোতেই নয়, হিস্ট্রি অপরিবর্তিত; fix624: মেম্বার মেনু পেন্ডিং সিস্টেম নমুনা ৩৫-৩৯ (মেম্বার মেনু করে পাঠাবে, সাব-এডমিন পেন্ডিং বক্স থেকে সেট করে কনফার্ম, বাকিরা ক্যানসেল) + মেনু সেট না হলে হালকা কনফার্ম বাটন + চিকন হলুদ লেখা; fix623: কনফার্ম বাটন (সেভে মিলশীট নয়, কনফার্মে আপডেট) + আগের দিন রাত ৮টার নিয়ম + হিস্ট্রি নমুনা ৩৪; fix622: নমুনা ২৬ — মেনু করার জায়গায় ফিরুন হেডলাইনের ভিতরে বামে ছোট; fix621) — lazy-loaded module; bridge: window.__FM
   সাব-এডমিন: খাবার মেনু সিলেক্ট + খাবার মেনুর হিস্ট্রি (শুধু নিজের মাস)
   মেইন এডমিন: খাবার অ্যাড / এডিট + খাবার মেনুর হিস্ট্রি (মেম্বারের রিকোয়েস্ট কনফার্ম/ডিলিট)
   মেম্বার: খাবার মেনুর হিস্ট্রি + মেনু করুন (মেনু পাঠালে পেন্ডিং, সাব-এডমিন কনফার্ম করলেই মিলশীটে; কে কে পাঠিয়েছে মেম্বার দেখবে না) + খাবার রিকোয়েস্ট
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
var store = null, loaded = false, loading = false, loadFailed = false, lastLoadTry = 0, loadPromise = null, loadQueued = null, pendingMigration = false;
var opQueue = Promise.resolve(); /* fix795: লোড/সেভ একটার পর একটা — দেরিতে আসা পুরনো কপি ডিলিট/এডিট ঢাকতে পারবে না */
var tab = null, date = null, fmYear = null, fmMonth = null, editSlot = null, draftSel = [], viewOnly = false;
var editItemIdx = -1, delItemIdx = -1, delReqIdx = -1, lastRole = null, newFoodPopup = null, pendOpen = false; /* নমুনা ৪৯: পেন্ডিং মেনু বন্ধ অবস্থায় আসবে, ছোট বাটনে খুলবে */ /* নমুনা ৪৭: নতুন খাবারের পপআপ */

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
function roomText(r) { var c = String(r == null ? '' : r).trim().replace(/^রুম[\s:ঃ：.\-○•●]*/, '').replace(/^[\s:ঃ：.\-○•●]+/, '').trim(); return c ? 'রুম ' + c : ''; } /* রুম ফিল্ডে 'রুমঃ 110' থাকলেও ডাবল হবে না */
function menuText(list) { return (list || []).filter(Boolean).map(function (x) { return '(' + x + ')'; }).join(' + '); }
function canDate(d) { return !B.canDate || B.canDate(d); }
function allowedMonths() { return B.allowedMonths ? B.allowedMonths() : null; } /* null = সব মাস; নইলে ['2026-12',...] */
/* রাত ৮টার নিয়ম: কোনো দিনের মেনু আগের দিন রাত ৮টা থেকে করা যাবে; তার আগে লক (আজ/আগের দিন সবসময় খোলা) */
function timeLocked(d) { var p = String(d).split('-').map(Number); return new Date() < new Date(p[0], p[1] - 1, p[2] - 1, 20, 0, 0); }
function unlockText(d) { var p = String(d).split('-').map(Number); var prev = new Date(p[0], p[1] - 1, p[2] - 1); return bn(prev.getDate()) + ' ' + MONTHS[prev.getMonth()] + ' রাত ৮টা থেকে এই দিনের মেনু করা যাবে।'; }
function cloneMenu(m) { var o = {}; SLOTS.forEach(function (x) { o[x[0]] = ((m || {})[x[0]] || []).slice(); }); return o; }
function hasMenu(m) { return !!m && SLOTS.some(function (x) { return ((m[x[0]]) || []).length; }); }
function isConfirmedEntry(m) { return hasMenu(m) && m.confirmed !== false; } /* পুরনো সেভ করা মেনু কনফার্ম ধরেই ছিল */
function me() { return B.user ? B.user() : null; }
function myEntry(st, d) { var u = me(); if (!u) return null; return ((st || store).memberMenus[d] || []).filter(function (e) { return e.uid === u.id; })[0] || null; }
function dayConfirmed(d) { return isConfirmedEntry((store || {}).menus ? store.menus[d] : null); }
function newItemsIn(menu) { var out = []; SLOTS.forEach(function (x) { ((menu || {})[x[0]] || []).forEach(function (n) { n = norm(n); if (n && store.items.indexOf(n) === -1 && (store.deletedItems || []).indexOf(n) === -1 && out.indexOf(n) === -1) out.push(n); }); }); return out; }
function menuTextHtml(list) { return (list || []).filter(Boolean).map(function (x) { return store.items.indexOf(x) === -1 ? '<span style="color:#2563EB;font-weight:800">(' + esc(x) + ')</span>' : '(' + esc(x) + ')'; }).join(' + '); }
function timeBn(at) { var dt = new Date(at || Date.now()); var h = dt.getHours(); var per = h < 4 ? 'রাত' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকাল' : h < 20 ? 'সন্ধ্যা' : 'রাত'; var h12 = h % 12 || 12; return per + ' ' + bn(h12) + ':' + bn(String(dt.getMinutes()).padStart(2, '0')); }

function cleanNames(list) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function (x) { var n = norm(x); if (n && !seen[n]) { seen[n] = 1; out.push(n); } });
    return out;
}
function blankStore() { return { items: SEED.slice(), deletedItems: [], itemsInitialized: true, requests: [], menus: {}, confirmedMenus: {}, memberMenus: {} }; }
function fixStore(st) {
    if (!st || typeof st !== 'object') return blankStore();
    /* fix795: ডিফল্ট তালিকা শুধু পুরনো/খালি ডাটায় একবার আসল তালিকা হবে।
       একবার সেভ হলে itemsInitialized থাকবে; সব ডিলিট করলেও খালি তালিকাই থাকবে,
       ডিফল্ট আর ফিরবে না। পুরনো তালিকায় ডিফল্টের যে খাবার নেই, সেটা ডিলিট
       করা ধরে tombstone-এ যাবে, যাতে পুরনো মেনু থেকে আবার যোগ না হয়। */
    var legacy = st.itemsInitialized !== true && !Array.isArray(st.deletedItems);
    var hadItems = Array.isArray(st.items) && st.items.length > 0;
    if (!Array.isArray(st.items) || (legacy && !st.items.length)) st.items = SEED.slice();
    st.deletedItems = cleanNames(st.deletedItems);
    if (legacy && hadItems) {
        var present = cleanNames(st.items);
        SEED.forEach(function (n) { if (present.indexOf(n) === -1 && st.deletedItems.indexOf(n) === -1) st.deletedItems.push(n); });
    }
    st.items = cleanNames(st.items).filter(function (n) { return st.deletedItems.indexOf(n) === -1; });
    st.itemsInitialized = true;
    if (!Array.isArray(st.requests)) st.requests = [];
    var seenReq = {};
    st.requests = st.requests.filter(function (r) {
        if (!r || !norm(r.name)) return false;
        var n = norm(r.name);
        if (seenReq[n] || st.items.indexOf(n) !== -1) return false;
        seenReq[n] = 1; r.name = n; return true;
    });
    if (!st.menus || typeof st.menus !== 'object') st.menus = {};
    if (!st.confirmedMenus || typeof st.confirmedMenus !== 'object') st.confirmedMenus = {};
    if (!st.memberMenus || typeof st.memberMenus !== 'object') st.memberMenus = {};
    Object.keys(st.memberMenus).forEach(function (d) { if (!Array.isArray(st.memberMenus[d])) st.memberMenus[d] = []; });
    return st;
}
function serializeStore(st) {
    var out = fixStore(JSON.parse(JSON.stringify(st || {})));
    if (!out.items.length) {
        /* সব ডিলিট হলে পুরনো ভার্সনের ফোন যাতে ডিফল্ট তালিকা আবার না বসায়,
           ডিলিট করা একটা নাম tombstoneসহ রাখা হয়; নতুন ভার্সনে তা দেখা যাবে না। */
        var sentinel = out.deletedItems[0] || SEED[0];
        if (out.deletedItems.indexOf(sentinel) === -1) out.deletedItems.push(sentinel);
        out.items = [sentinel];
    }
    return out;
}
function cloneStore(st) { return fixStore(JSON.parse(JSON.stringify(serializeStore(st)))); }
function cacheRead() { try { return JSON.parse(localStorage.getItem('foodMenuStore') || 'null'); } catch (e) { return null; } }
function cacheWrite() { try { if (store) localStorage.setItem('foodMenuStore', JSON.stringify(serializeStore(store))); } catch (e) {} }
store = fixStore(cacheRead()); /* পেজ রেন্ডারের আগেই অ্যাকশন এলেও store খালি থাকবে না */
function enqueue(fn) {
    var p = opQueue.then(fn, fn);
    opQueue = p.then(function () {}, function () {});
    return p;
}
function cloudDbReady() { try { return B.cloudDb ? B.cloudDb() : null; } catch (e) { return null; } }
function waitCloud() {
    return new Promise(function (resolve, reject) {
        var start = Date.now();
        (function check() {
            var db = cloudDbReady();
            if (db && B.cloudRef) { resolve(db); return; }
            if (Date.now() - start >= 10000) { reject(new Error('cloud')); return; }
            setTimeout(check, 250);
        })();
    });
}
function parseSnap(snap) {
    var raw = snap && snap.exists ? snap.data() : null;
    return raw && typeof raw.data === 'string' ? JSON.parse(raw.data) : null;
}
function loadInternal(force) {
    if (loaded && !force) return Promise.resolve(store);
    if (loading && loadPromise) return loadPromise;
    loading = true; lastLoadTry = Date.now();
    var p = waitCloud().then(function () { return B.cloudRef('foodmenu').get(); }).then(function (snap) {
        var parsed = parseSnap(snap);
        pendingMigration = !parsed || parsed.itemsInitialized !== true || !Array.isArray(parsed.deletedItems);
        store = fixStore(parsed || cacheRead());
        loaded = true; loadFailed = false; cacheWrite(); render();
        return store;
    }).catch(function (e) { loadFailed = true; render(); throw e; });
    loadPromise = p;
    var clear = function () { if (loadPromise === p) loadPromise = null; loading = false; };
    p.then(clear, clear);
    return p;
}
function maybeMigrate() {
    if (!pendingMigration || !isMain()) return;
    pendingMigration = false;
    saveChange(function () { return true; });
}
function ensureStore(cb, force) {
    if (!store) store = fixStore(cacheRead());
    if (loaded && !force) { if (cb) cb(); return Promise.resolve(store); }
    if (loadQueued) {
        var q = loadQueued.then(function (s) { if (cb) cb(); return s; }, function (e) { if (cb) cb(); throw e; });
        q.catch(function () {});
        return q;
    }
    if (!force && loadFailed && Date.now() - lastLoadTry < 5000) {
        if (cb) cb();
        return Promise.resolve(store);
    }
    var p = enqueue(function () { return loadInternal(force); });
    loadQueued = p;
    var clear = function () { if (loadQueued === p) loadQueued = null; };
    p.then(function () { clear(); maybeMigrate(); }, clear);
    if (cb) p.then(function () { cb(); }, function () { cb(); });
    return p;
}
/* পরিবর্তন transaction-এ: সার্ভারের সর্বশেষ কপির উপর প্রয়োগ, যাতে কারো সেভ হারিয়ে/ডাবল না হয়।
   fix795: ক্লাউডে সেভ না হলে লোকাল বদল ফিরিয়ে নেওয়া হয় এবং সফল লেখা দেখানো হয় না। */
function saveChange(mutator, okMsg, failMsg) {
    var run = function () {
        return loadInternal(false).then(function () {
            var before = cloneStore(store), localResult;
            try { localResult = mutator(store); store = fixStore(store); }
            catch (e) { store = before; cacheWrite(); render(); throw e; }
            if (localResult === false) {
                store = before; cacheWrite(); render();
                toast(failMsg || 'সেভ করা যায়নি। আবার চেষ্টা করুন।', 'error');
                maybeMigrate();
                return false;
            }
            cacheWrite(); render();
            return waitCloud().then(function (db) {
                return db.runTransaction(function (tx) {
                    var ref = B.cloudRef('foodmenu');
                    return tx.get(ref).then(function (snap) {
                        var cur = fixStore(parseSnap(snap));
                        var result = mutator(cur);
                        cur = fixStore(cur);
                        if (result === false) { var err = new Error('validation'); err.fmValidation = true; throw err; }
                        tx.set(ref, { data: JSON.stringify(serializeStore(cur)) });
                        return cur;
                    });
                });
            }).then(function (cur) {
                store = cur; loaded = true; loadFailed = false; pendingMigration = false;
                cacheWrite(); render();
                if (okMsg) toast(okMsg, 'success');
                return true;
            }).catch(function (e) {
                return loadInternal(true).catch(function () { store = before; cacheWrite(); render(); }).then(function () {
                    toast(e && e.fmValidation ? (failMsg || 'সেভ করা যায়নি। আবার চেষ্টা করুন।') : 'ইন্টারনেটে সেভ করা গেল না — আবার চেষ্টা করুন।', 'error');
                    maybeMigrate();
                    return false;
                });
            });
        }).catch(function () {
            toast('ইন্টারনেটে সেভ করা গেল না — আবার চেষ্টা করুন।', 'error');
            return false;
        });
    };
    return enqueue(run);
}
function addItemTo(st, name, explicit) {
    name = norm(name); if (!name) return false;
    st.deletedItems = cleanNames(st.deletedItems);
    if (st.deletedItems.indexOf(name) !== -1) {
        if (!explicit) return false; /* ডিলিট করা খাবার পুরনো মেনু থেকে নিজে নিজে ফিরবে না */
        st.deletedItems = st.deletedItems.filter(function (x) { return x !== name; });
    }
    var exists = st.items.some(function (x) { return norm(x) === name; });
    if (!exists) st.items.push(name);
    st.requests = (st.requests || []).filter(function (r) { return norm(r.name) !== name; });
    return true;
}
function requestItem() {
    if (role() !== 'member') return;
    var el = document.getElementById('fm-request-item');
    var name = norm(el ? el.value : '');
    if (!name) { toast('খাবারের নাম লিখুন।', 'error'); return; }
    if (store.items.some(function (x) { return norm(x) === name; })) { toast('এই খাবার আগেই তালিকায় আছে।', 'error'); return; }
    if ((store.requests || []).some(function (r) { return norm(r.name) === name; })) { toast('এই খাবারের রিকোয়েস্ট আগেই পেন্ডিং আছে।', 'error'); return; }
    saveChange(function (st) {
        if (st.items.some(function (x) { return norm(x) === name; })) return false;
        if (st.requests.some(function (r) { return norm(r.name) === name; })) return false;
        st.requests.push({ name: name, at: Date.now() });
        return true;
    }, 'রিকোয়েস্ট পাঠানো হয়েছে।', 'এই খাবার আগেই তালিকায় বা রিকোয়েস্টে আছে।').then(function (ok) {
        if (!ok) { var e2 = document.getElementById('fm-request-item'); if (e2) e2.value = name; }
    });
}
function confirmRequest(idx) {
    if (!isMain()) return;
    var req = (store.requests || [])[idx]; if (!req) return;
    var name = norm(req.name); delReqIdx = -1;
    saveChange(function (st) {
        if (!st.requests.some(function (r) { return norm(r.name) === name; }) && !st.items.some(function (x) { return norm(x) === name; })) return false;
        return addItemTo(st, name, true);
    }, 'খাবার কনফার্ম হয়ে তালিকায় যোগ হয়েছে।', 'রিকোয়েস্টটা আর নেই। আবার চেক করুন।');
}
function delRequest(idx) { delReqIdx = idx; editItemIdx = -1; delItemIdx = -1; render(); }
function confirmDelRequest(idx) {
    if (!isMain()) return;
    var req = (store.requests || [])[idx]; if (!req) return;
    var name = norm(req.name); delReqIdx = -1; try { appSound('delete'); } catch (e) {}
    saveChange(function (st) {
        if (!st.requests.some(function (r) { return norm(r.name) === name; })) return false;
        st.requests = st.requests.filter(function (r) { return norm(r.name) !== name; });
        return true;
    }, 'রিকোয়েস্ট ডিলিট হয়েছে।', 'রিকোয়েস্টটা আর নেই। আবার চেক করুন।');
}

function initState() {
    if (date) return;
    date = today();
    var p = date.split('-').map(Number); fmYear = p[0]; fmMonth = p[1] - 1;
    if (!canDate(date)) {
        var am = allowedMonths();
        if (am && am.length) { var k = am.indexOf(date.slice(0, 7)) !== -1 ? date.slice(0, 7) : am[am.length - 1]; fmYear = +k.slice(0, 4); fmMonth = +k.slice(5, 7) - 1; date = k + '-01'; }
    }
    tab = isMain() ? 'add' : (role() === 'member' ? 'makemenu' : 'menu'); /* fix890: মেম্বার ঢুকলে প্রথমে খাবার মেনু করুন */
}
function syncRoleState() {
    var r = role();
    var valid = r === 'main' ? ['add', 'bazaredit', 'history', 'menu'] : r === 'member' ? ['history', 'makemenu', 'request'] : ['menu', 'history'];
    if (lastRole !== r) {
        lastRole = r; editSlot = null; viewOnly = false; editItemIdx = -1; delItemIdx = -1; delReqIdx = -1;
        if (valid.indexOf(tab) === -1 || (r === 'main' && tab === 'menu')) tab = r === 'main' ? 'add' : r === 'member' ? 'makemenu' : 'menu';
        if (r === 'sub' && date && !canDate(date)) {
            var am = allowedMonths();
            if (am && am.length) { var k = am[am.length - 1]; date = k + '-01'; fmYear = +k.slice(0, 4); fmMonth = +k.slice(5, 7) - 1; if (B.ensureMonth) B.ensureMonth(date); }
        }
    } else if (valid.indexOf(tab) === -1 || (r === 'main' && tab === 'menu' && !viewOnly)) {
        editSlot = null; viewOnly = false;
        tab = r === 'main' ? 'add' : r === 'member' ? 'makemenu' : 'menu';
    }
}
function open(mode) { /* হোম বাটন থেকে ঢুকলে আজকের তারিখ অটোমেটিক; fix889: mode='history' হলে হিস্ট্রি পেজ */
    date = null; editSlot = null; viewOnly = false; newFoodPopup = null; pendOpen = false; editItemIdx = -1; delItemIdx = -1; delReqIdx = -1; initState(); if (mode) tab = mode;
    if (B.ensureMonth) B.ensureMonth(date);
    ensureStore(null, true); /* fix795: প্রতিবার ঢুকলে ক্লাউডের সর্বশেষ তালিকা আসবে */
}
function setTab(t) { tab = t; editSlot = null; viewOnly = false; newFoodPopup = null; render(); }
function setMonth(y, m) {
    var key = y + '-' + String(m + 1).padStart(2, '0');
    var am = allowedMonths();
    if (am && am.indexOf(key) === -1) { toast('এই মাসে আপনার অ্যাক্সেস নেই', 'error'); return; }
    fmYear = y; fmMonth = m;
    if (tab === 'menu' || tab === 'makemenu') { /* মাস বদলালে ওই মাসের ১ তারিখ (চলতি মাস হলে আজ) */
        var t = today();
        date = t.slice(0, 7) === key ? t : key + '-01';
        if (B.ensureMonth) B.ensureMonth(date);
    }
    render();
}
function setDate(d) {
    if (!d) { render(); return; }
    if (!canDate(d)) { toast('এই মাসে আপনার অ্যাক্সেস নেই', 'error'); render(); return; }
    date = d; pendOpen = false; var p = d.split('-').map(Number); fmYear = p[0]; fmMonth = p[1] - 1;
    if (B.state) { B.state.selectedYear = fmYear; B.state.selectedMonth = fmMonth; }
    if (B.ensureMonth) B.ensureMonth(d);
    render();
}
function openSlot(slot) {
    if (viewOnly) return;
    if (role() === 'member') {
        if (tab !== 'makemenu') return;
        if (timeLocked(date)) { toast('এখনো সময় আসেনি', 'error'); return; }
        if (dayConfirmed(date)) { toast('আজকে আর মেনু পাঠানো যাবে না', 'error'); return; }
        var mine = myEntry(store, date);
        if (mine && mine.status !== 'draft') return; /* পাঠানোর পর এডিট বাটন দিয়েই খুলবে */
        editSlot = slot;
        draftSel = ((mine && mine.menu[slot]) || []).slice();
        render();
        return;
    }
    if (role() !== 'sub') return;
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
    if (role() === 'member') {
        if (tab !== 'makemenu') return;
        if (timeLocked(date)) { toast('এখনো সময় আসেনি', 'error'); return; }
        if (dayConfirmed(date)) { toast('আজকে আর মেনু পাঠানো যাবে না', 'error'); return; }
        var u = me(); if (!u) return;
        var md = date, mslot = editSlot, msel = draftSel.slice();
        editSlot = null;
        saveChange(function (st) {
            if (!st.memberMenus[md]) st.memberMenus[md] = [];
            var e = st.memberMenus[md].filter(function (x) { return x.uid === u.id; })[0];
            if (!e) { e = { uid: u.id, name: u.name || '', room: u.room || '', at: 0, menu: {}, status: 'draft' }; st.memberMenus[md].push(e); }
            if (e.status !== 'draft' || isConfirmedEntry(st.menus[md])) return;
            e.name = u.name || e.name; e.room = u.room || e.room;
            e.menu[mslot] = msel; /* নিজে লেখা নতুন খাবার এখনই তালিকায় যাবে না — কনফার্ম হলে যাবে */
        }, 'মেনু সেভ হয়েছে।');
        return;
    }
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
    if (!store.menus[d] || store.menus[d].confirmed !== false || !hasMenu(store.menus[d])) return;
    saveChange(function (st) {
        if (!st.menus[d]) st.menus[d] = {};
        st.confirmedMenus[d] = cloneMenu(st.menus[d]); /* এখনই মিলশীটে আপডেট হবে */
        st.menus[d].confirmed = true;
        SLOTS.forEach(function (s) { (st.menus[d][s[0]] || []).forEach(function (n) { addItemTo(st, n); }); });
        /* নমুনা ৩৫: যার মেনু সেট করে কনফার্ম হলো তারটা কনফার্ম, বাকি পেন্ডিংগুলো ক্যানসেল */
        (st.memberMenus[d] || []).forEach(function (e) {
            if (e.status === 'pending') e.status = (st.menus[d].fromUid && e.uid === st.menus[d].fromUid) ? 'confirmed' : 'cancelled';
        });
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
function sendMemberMenu() {
    if (role() !== 'member' || tab !== 'makemenu') return;
    if (timeLocked(date)) { toast('এখনো সময় আসেনি', 'error'); return; }
    var u = me(); if (!u) return;
    if (dayConfirmed(date)) { toast('আজকে আর মেনু পাঠানো যাবে না', 'error'); return; }
    var mine = myEntry(store, date);
    if (!mine || mine.status !== 'draft' || !hasMenu(mine.menu)) { toast('আগে মেনু সিলেক্ট করুন।', 'error'); return; }
    var d = date;
    saveChange(function (st) {
        var e = (st.memberMenus[d] || []).filter(function (x) { return x.uid === u.id; })[0];
        if (!e || e.status !== 'draft' || isConfirmedEntry(st.menus[d])) return;
        e.status = 'pending'; e.at = Date.now(); e.name = u.name || e.name; e.room = u.room || e.room;
    }, 'মেনু পাঠানো হয়েছে।');
}
function editMemberMenu() {
    if (role() !== 'member' || tab !== 'makemenu') return;
    if (timeLocked(date)) { toast('এখনো সময় আসেনি', 'error'); return; }
    if (dayConfirmed(date)) { toast('আজকে আর মেনু পাঠানো যাবে না', 'error'); return; }
    var u = me(); if (!u) return;
    var d = date;
    saveChange(function (st) {
        var e = (st.memberMenus[d] || []).filter(function (x) { return x.uid === u.id; })[0];
        if (e && e.status === 'pending' && !isConfirmedEntry(st.menus[d])) e.status = 'draft'; /* আবার পাঠানো পর্যন্ত সাব-এডমিনের পেন্ডিং বক্সে থাকবে না */
    });
}
function pickMemberMenu(uid) {
    if (role() !== 'sub' || viewOnly) return;
    if (!canDate(date)) { toast('এই মাসে আপনার অ্যাক্সেস নেই', 'error'); return; }
    if (timeLocked(date)) { toast('এখনো সময় আসেনি', 'error'); return; }
    if (isConfirmedEntry(store.menus[date])) { toast('আগে এডিট করুন চাপুন।', 'error'); return; }
    var d = date;
    var picked = (store.memberMenus[d] || []).filter(function (x) { return x.uid === uid; })[0];
    saveChange(function (st) {
        var e = (st.memberMenus[d] || []).filter(function (x) { return x.uid === uid; })[0];
        if (!e || e.status !== 'pending') return false;
        if (!st.menus[d]) st.menus[d] = {};
        SLOTS.forEach(function (s) { st.menus[d][s[0]] = ((e.menu || {})[s[0]] || []).slice(); });
        st.menus[d].confirmed = false;
        st.menus[d].fromUid = uid; /* কনফার্ম হলে এই মেম্বারেরটাই কনফার্ম দেখাবে */
        return true;
    }, 'মেনুটা উপরে সেট হয়েছে।', 'পেন্ডিং মেনুটা আর নেই। আবার চেক করুন।').then(function (ok) {
        if (!ok) return;
        /* নমুনা ৪৭: হাতে লেখা নতুন খাবার থাকলে পপআপ; ডিলিট করা খাবারে পপআপ আসবে না */
        var fresh = picked ? newItemsIn(picked.menu) : [];
        newFoodPopup = fresh.length ? { uid: uid, name: picked.name || '', room: picked.room || '', items: fresh, date: d } : null;
        if (newFoodPopup) { try { PS(); } catch (e) {} }
        render();
    });
}
function confirmNewFood() {
    /* নমুনা ৪৭: কনফার্ম করলে মেনুতেও থাকবে, খাবারের তালিকাতেও অ্যাড হয়ে যাবে */
    if (role() !== 'sub' || !newFoodPopup) return;
    var popup = newFoodPopup, items = popup.items.slice(); newFoodPopup = null;
    saveChange(function (st) {
        var added = items.map(function (n) { return addItemTo(st, n); });
        return added.some(Boolean);
    }, 'নতুন খাবার তালিকায় অ্যাড হয়েছে।', 'মেইন অ্যাডমিন এই খাবার ডিলিট করেছেন, তাই তালিকায় যোগ হয়নি।').then(function (ok) {
        if (!ok && role() === 'sub') { newFoodPopup = popup; render(); }
    });
}
function cancelNewFood() {
    /* নমুনা ৪৭: বাতিল করলে মেনুতেও অ্যাড হবে না, তালিকাতেও না — শুধু নতুন খাবারটাই বাদ, বাকি মেনু উপরে সেট থাকবে */
    if (role() !== 'sub' || !newFoodPopup) return;
    var popup = newFoodPopup, items = popup.items.slice(), d = popup.date; newFoodPopup = null; try { appSound('delete'); } catch (e) {}
    saveChange(function (st) {
        if (!st.menus[d]) return false;
        SLOTS.forEach(function (s) { st.menus[d][s[0]] = (st.menus[d][s[0]] || []).filter(function (n) { return items.indexOf(norm(n)) === -1; }); });
        return true;
    }, 'নতুন খাবার বাতিল হয়েছে।', 'মেনুটা আর নেই। আবার চেক করুন।').then(function (ok) {
        if (!ok && role() === 'sub') { newFoodPopup = popup; render(); }
    });
}
function newFoodPopupHtml() {
    if (!newFoodPopup || role() !== 'sub') return '';
    var names = newFoodPopup.items.map(function (n) {
        return '<span style="display:inline-block;background:#EFF6FF;color:#2563EB;border:1.5px solid #93C5FD;border-radius:12px;padding:5px 20px;font-size:17px;font-weight:800;margin:3px">' + esc(n) + '</span>';
    }).join('');
    return '<div style="position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box">' +
        '<div style="background:#fff;border-radius:24px;padding:26px 22px 22px;max-width:340px;width:100%;text-align:center;box-sizing:border-box">' +
        '<div style="width:62px;height:62px;border-radius:50%;background:#FEF3C7;border:2px solid #F59E0B;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:26px">✨</div>' +
        '<div style="font-size:19px;font-weight:800;color:#0F172A;margin-top:14px">নতুন খাবার অ্যাড হয়েছে</div>' +
        '<div style="margin-top:12px">' + names + '</div>' +
        '<div style="font-size:12.5px;color:#475569;line-height:1.7;margin-top:12px">' + esc(newFoodPopup.name) + ' • ' + esc(roomText(newFoodPopup.room)) + ' হাতে লিখে এই নতুন খাবারটা দিয়েছেন।<br>এই খাবারটা এখনো খাবারের তালিকায় নেই।</div>' +
        '<div style="display:flex;gap:10px;margin-top:20px">' +
        '<button onclick="FOODMENU.cancelNewFood()" style="flex:1;height:46px;background:#fff;color:#DC2626;border:2px solid #FCA5A5;border-radius:14px;font-size:15px;font-weight:800;cursor:pointer">বাতিল করুন</button>' +
        '<button onclick="FOODMENU.confirmNewFood()" style="flex:1;height:46px;background:#059669;color:#fff;border:none;border-radius:14px;font-size:15px;font-weight:800;cursor:pointer">কনফার্ম করুন</button></div></div></div>';
}
function addItemMain() {
    if (!isMain()) return;
    var el = document.getElementById('fm-new-item');
    var name = norm(el ? el.value : '');
    if (!name) { toast('খাবারের নাম লিখুন।', 'error'); return; }
    if (store.items.some(function (x) { return norm(x) === name; })) { toast('এই খাবার আগেই তালিকায় আছে।', 'error'); return; }
    saveChange(function (st) {
        if (st.items.some(function (x) { return norm(x) === name; })) return false;
        return addItemTo(st, name, true); /* মেইন অ্যাডমিন নিজে অ্যাড করলে ডিলিট করা নামও ফিরতে পারবে */
    }, 'খাবার অ্যাড হয়েছে।', 'এই খাবার আগেই তালিকায় আছে।').then(function (ok) {
        if (!ok) { var e2 = document.getElementById('fm-new-item'); if (e2) e2.value = name; }
    });
}
function editItemMain(idx) { editItemIdx = idx; delItemIdx = -1; render(); var el = document.getElementById('fm-edit-item'); if (el) { el.focus(); el.select(); } }
function saveEditItemMain(idx) {
    if (!isMain()) return;
    var el = document.getElementById('fm-edit-item');
    var name = norm(el ? el.value : '');
    if (!name) { toast('খাবারের নাম লিখুন।', 'error'); return; }
    var old = store.items[idx];
    if (!old) { toast('খাবারটা আর তালিকায় নেই। আবার চেক করুন।', 'error'); editItemIdx = -1; render(); return; }
    if (norm(old) === name) { editItemIdx = -1; render(); return; }
    if (store.items.some(function (x, i) { return i !== idx && norm(x) === name; })) { toast('এই খাবার আগেই তালিকায় আছে।', 'error'); return; }
    editItemIdx = -1;
    saveChange(function (st) {
        var i = -1;
        st.items.forEach(function (x, j) { if (norm(x) === norm(old)) i = j; });
        if (i === -1) return false;
        if (st.items.some(function (x, j) { return j !== i && norm(x) === name; })) return false;
        st.items[i] = name;
        st.deletedItems = cleanNames(st.deletedItems).filter(function (x) { return x !== name; });
        if (st.deletedItems.indexOf(norm(old)) === -1) st.deletedItems.push(norm(old)); /* পুরনো নাম মেনু থেকে ফিরবে না */
        st.requests = st.requests.filter(function (r) { return norm(r.name) !== name && norm(r.name) !== norm(old); });
        [st.menus, st.confirmedMenus].forEach(function (all) { Object.keys(all).forEach(function (d) { SLOTS.forEach(function (s) { var a = all[d][s[0]]; if (Array.isArray(a)) all[d][s[0]] = a.map(function (x) { return norm(x) === norm(old) ? name : x; }); }); }); });
        Object.keys(st.memberMenus || {}).forEach(function (d) { (st.memberMenus[d] || []).forEach(function (e) { SLOTS.forEach(function (s) { var a = e.menu && e.menu[s[0]]; if (Array.isArray(a)) e.menu[s[0]] = a.map(function (x) { return norm(x) === norm(old) ? name : x; }); }); }); });
        return true;
    }, 'খাবার এডিট হয়েছে।', 'খাবারটা বদলে গেছে বা এই নাম আগেই আছে। আবার চেক করুন।').then(function (ok) {
        if (ok) { draftSel = draftSel.map(function (x) { return norm(x) === norm(old) ? name : x; }); return; }
        var i2 = store.items.indexOf(old);
        if (i2 !== -1) { editItemIdx = i2; render(); var e2 = document.getElementById('fm-edit-item'); if (e2) e2.value = name; }
    });
}
function delItemMain(idx) { delItemIdx = idx; editItemIdx = -1; render(); }
function confirmDelItemMain(idx) {
    if (!isMain()) return;
    var old = store.items[idx];
    if (!old) { toast('খাবারটা আর তালিকায় নেই। আবার চেক করুন।', 'error'); delItemIdx = -1; render(); return; }
    delItemIdx = -1; try { appSound('delete'); } catch (e) {}
    saveChange(function (st) {
        if (!st.items.some(function (x) { return norm(x) === norm(old); })) return false;
        st.items = st.items.filter(function (x) { return norm(x) !== norm(old); });
        st.deletedItems = cleanNames(st.deletedItems);
        if (st.deletedItems.indexOf(norm(old)) === -1) st.deletedItems.push(norm(old));
        st.requests = st.requests.filter(function (r) { return norm(r.name) !== norm(old); });
        return true;
    }, 'খাবার ডিলিট হয়েছে।', 'খাবারটা আর তালিকায় নেই। আবার চেক করুন।').then(function (ok) {
        if (ok) draftSel = draftSel.filter(function (x) { return norm(x) !== norm(old); });
    });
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

function mainHeadingHtml() {
    /* নমুনা ১১২: হেডিং বাজার তালিকার হেডিংয়ের মাপেই; যে বাটনে ক্লিক, হেডিংয়ে সেই নাম */
    if (!isMain()) return '';
    var title = tab === 'bazaredit' ? 'বাজার এডিট' : tab === 'history' || (tab === 'menu' && viewOnly) ? 'খাবার মেনুর হিস্ট্রি' : 'খাবার অ্যাড / এডিট';
    return '<div style="background:#065F46;border-radius:20px;padding:16px;text-align:center;color:#fff"><div style="font-size:26px;font-weight:800">' + title + '</div>' +
        '<div style="font-size:13px;opacity:.92">আল-রশিদ ছাত্রাবাস — মালোপাড়া, রাজশাহী</div>' +
        '<div style="display:inline-block;margin-top:8px;border:1px solid rgba(255,255,255,.6);border-radius:99px;padding:2px 14px;font-size:12px;font-weight:700">শুধুমাত্র মেইন অ্যাডমিন</div></div>';
}
function tabsHtml() {
    if (role() === 'member' && B.state && B.state.activeTab === 'foodmenuhistory') return '';
    var pair = isMain() ? [['add', 'অ্যাড / এডিট'], ['bazaredit', 'বাজার এডিট'], ['history', 'মেনু হিস্ট্রি']]
        : role() === 'member' ? [['makemenu', 'খাবার মেনু করুন'], ['request', 'খাবার মেনু রিকোয়েস্ট']]
        : [['menu', 'খাবার মেনু'], ['history', 'খাবার মেনুর হিস্ট্রি']];
    var btn = function (t, label) {
        var on = tab === t || (t === 'add' && tab === 'menu' && viewOnly);
        return '<button onclick="FOODMENU.setTab(\'' + t + '\')" style="flex:1;height:38px;border-radius:12px;font-size:' + (pair.length === 3 ? '12.5px' : '15px') + ';font-weight:800;cursor:pointer;box-sizing:border-box;white-space:nowrap;border:1.5px solid ' + (on ? '#0F766E' : '#D1D5DB') + ';' +
            (on ? 'background:#0F766E;color:#fff' : 'background:#fff;color:#0F766E') + '">' + label + '</button>';
    };
    return '<div style="display:flex;gap:8px">' + pair.map(function (x) { return btn(x[0], x[1]); }).join('') + '</div>';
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

function togglePending() { pendOpen = !pendOpen; render(); }
/* পেন্ডিং কার্ডের গোল জায়গায় মেম্বারের প্রোফাইল ছবি; ছবি না থাকলে/লোড না হলে নামের প্রথম অক্ষর */
function pendingAvatarHtml(e) {
    var letter = esc(String(e.name || '?').trim().charAt(0) || '?');
    var us = (B.state && B.state.users) || [];
    var u = null;
    for (var i = 0; i < us.length; i++) { if (us[i] && us[i].id === e.uid) { u = us[i]; break; } }
    var src = u && typeof u.avatar === 'string' ? u.avatar.trim() : '';
    var img = src ? '<img src="' + esc(src) + '" alt="" style="position:absolute;inset:0;width:34px;height:34px;border-radius:50%;object-fit:cover;display:block" onerror="this.style.display=\'none\'">' : '';
    return '<span style="position:relative;overflow:hidden;width:34px;height:34px;border-radius:50%;background:#CCFBF1;color:#0F766E;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;flex-shrink:0">' + letter + img + '</span>';
}
function pendingBoxHtml() {
    /* নমুনা ৩৫/৪৮-৫১: সাব-এডমিনের খাবার মেনু বক্সের নিচে স্পেস রেখে পেন্ডিং মেনু — রিকোয়েস্ট না এলে ফাঁকা বক্স, এলে বন্ধ অবস্থায় ছোট খুলুন বাটন; শুধু হেডিংয়ে হলুদ রঙ, ব্যাকগ্রাউন্ড সাদা */
    if (role() !== 'sub' || viewOnly || !canDate(date)) return '';
    var list = (store.memberMenus[date] || []).filter(function (e) { return e.status && e.status !== 'draft'; });
    if (!list.length) {
        return '<div class="bg-white shadow-sm" style="border:2px solid #F59E0B !important;border-radius:24px;overflow:hidden;margin-top:8px">' +
            '<div style="background:#FEF3C7;text-align:center;min-height:60px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px 12px;border-radius:22px 22px 0 0">' +
            '<div style="font-size:16px;font-weight:800;line-height:1.35;color:#92400E">পেন্ডিং মেনু</div>' +
            '<div style="font-size:11px;color:#B45309;margin-top:1px;line-height:1.4">এখনো কোনো মেম্বার মেনু পাঠাননি</div></div>' +
            '<div style="background:#fff;text-align:center;padding:26px 16px 28px">' +
            '<div style="width:64px;height:64px;border-radius:50%;border:2px dashed #F59E0B;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:28px">📬</div>' +
            '<div style="font-size:16px;font-weight:800;color:#92400E;margin-top:14px">কোনো রিকোয়েস্ট আসেনি</div>' +
            '<div style="font-size:12px;color:#94A3B8;margin-top:4px">মেম্বার মেনু পাঠালে এখানে দেখাবে</div></div></div>';
    }
    var top = store.menus[date] || {};
    var rows = list.map(function (e) {
        var badge = e.status === 'confirmed'
            ? '<span style="background:#fff;color:#059669;border:1.5px solid #059669;border-radius:999px;padding:3px 12px;font-size:11px;font-weight:800;white-space:nowrap">✓ কনফার্ম</span>'
            : e.status === 'cancelled'
            ? '<span style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:999px;padding:3px 12px;font-size:11px;font-weight:800;white-space:nowrap">✕ বাতিল</span>'
            : '<span style="background:#FFFBEB;color:#B45309;border:1px solid #FDE68A;border-radius:999px;padding:3px 12px;font-size:11px;font-weight:800;white-space:nowrap">অপেক্ষমাণ</span>';
        var sel = e.status === 'pending' && top.fromUid === e.uid && top.confirmed === false;
        var lines = SLOTS.map(function (x) {
            var l = (e.menu || {})[x[0]] || [];
            return '<div style="font-size:11.5px;color:#334155;line-height:1.6"><b style="color:#047857">' + x[1] + ':</b> ' + (l.length ? menuTextHtml(l) : 'মেনু সিলেক্ট করা হয়নি') + '</div>';
        }).join('');
        return '<div' + (e.status === 'pending' ? ' onclick="FOODMENU.pickMemberMenu(\'' + esc(e.uid).replace(/'/g, "\\'") + '\')" style="cursor:pointer;' : ' style="') +
            'border:1.5px solid ' + (sel ? '#059669' : '#E2E8F0') + ';background:' + (sel ? '#F0FDF4' : '#fff') + ';border-radius:14px;padding:11px 14px;margin-top:8px">' +
            '<div style="display:flex;align-items:center;gap:9px">' + pendingAvatarHtml(e) + '<span style="flex:1;min-width:0"><span style="display:block;font-size:14px;font-weight:800;color:#0F172A">' + esc(e.name || '') + ' <span style="font-size:11px;font-weight:600;color:#94A3B8">• ' + esc(roomText(e.room)) + '</span></span>' +
            '<span style="display:block;font-size:11px;color:#94A3B8;margin-top:1px">' + (e.status === 'confirmed' ? 'তার মেনুটা কনফার্ম হয়েছে' : e.status === 'cancelled' ? 'তার মেনুটা নেওয়া হয়নি' : timeBn(e.at) + '-তে পাঠিয়েছেন') + '</span></span>' + badge + '</div>' +
            '<div style="margin-top:5px">' + lines + '</div>' +
            (sel ? '<div style="font-size:11px;font-weight:800;color:#059669;margin-top:5px">✓ এই মেনুটাই এখন উপরে সেট করা আছে</div>' : '') + '</div>';
    }).join('');
    var cnt = list.filter(function (e) { return e.status === 'pending'; }).length || list.length;
    var head = '<div style="background:#FEF3C7;min-height:60px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:8px 12px 8px 16px;border-radius:' + (pendOpen ? '22px 22px 0 0' : '22px') + '">' +
        '<div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:800;line-height:1.35;color:#92400E">পেন্ডিং মেনু</div>' +
        '<div style="font-size:11px;color:#B45309;margin-top:1px;line-height:1.4">' + bn(cnt) + ' জন মেম্বার মেনু পাঠিয়েছেন' + (pendOpen ? ' — যারটায় ক্লিক করবেন, সেটাই উপরে সেট হবে' : '') + '</div></div>' +
        '<span style="width:26px;height:26px;border-radius:50%;background:#F59E0B;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;flex-shrink:0">' + bn(cnt) + '</span>' +
        '<button onclick="FOODMENU.togglePending()" style="height:32px;border-radius:999px;padding:0 16px;font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap;flex-shrink:0;' + (pendOpen ? 'background:#fff;color:#92400E;border:1.5px solid #92400E' : 'background:#78350F;color:#fff;border:none') + '">' + (pendOpen ? 'বন্ধ করুন ▲' : 'খুলুন ▼') + '</button></div>';
    return '<div class="bg-white shadow-sm" style="border:2px solid #F59E0B !important;border-radius:24px;overflow:hidden;margin-top:8px">' + head +
        (pendOpen ? '<div style="background:#fff;padding:16px;padding-top:8px">' + rows + '</div>' : '') + '</div>';
}
function menuTabHtml() {
    var off = mealOffDay(date);
    var memberMake = role() === 'member' && tab === 'makemenu';
    var mine = memberMake ? myEntry(store, date) : null;
    var dayConf = memberMake && dayConfirmed(date);
    var menu = memberMake ? ((mine && mine.status === 'confirmed') ? (mine.menu || {}) : (dayConf || (mine && mine.status === 'cancelled')) ? (store.confirmedMenus[date] || store.menus[date] || {}) : ((mine && mine.menu) || {})) : (store.menus[date] || {});
    var dateBox = '<div style="display:flex;gap:8px">' +
        '<label style="flex:1;min-width:0;height:42px;box-sizing:border-box;background:#fff;border:1px solid #D1D5DB;border-radius:16px;padding:0 12px;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative">' +
        '<span style="font-size:14px;font-weight:700;color:#DC2626;white-space:nowrap">📅 ' + dateBn(date) + ' ▾</span>' +
        '<input type="date" value="' + date + '" onchange="FOODMENU.setDate(this.value)" style="position:absolute;inset:0;opacity:0;cursor:pointer;width:100%"></label>' +
        '<div style="width:128px;flex-shrink:0;height:42px;box-sizing:border-box;background:#fff;border:1px solid #D1D5DB;border-radius:16px;display:flex;align-items:center;justify-content:center">' +
        '<span style="font-size:14px;font-weight:800;color:#1F2937">' + weekday(date) + '</span></div></div>';
    var body;
    var locked = !viewOnly && (role() === 'sub' || memberMake) && timeLocked(date);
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
            '<button disabled style="width:100%;height:38px;background:#E2E8F0;color:#94A3B8;border:none;border-radius:12px;font-size:15px;font-weight:800;margin-top:12px;cursor:not-allowed">' + (memberMake ? 'মেনু পাঠান' : 'কনফার্ম করুন') + '</button>';
    } else if (off) {
        body = '<div style="background:#FEE2E2;border:1.5px solid #FCA5A5;border-radius:16px;text-align:center;padding:12px 10px;min-height:71px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;margin-top:12px">' +
            '<div style="font-size:15px;font-weight:800;color:#DC2626">মিল OFF</div>' +
            '<div style="font-size:10.5px;color:#B91C1C;margin-top:2px">এই দিন সারাদিনের মিল অফ ছিল</div></div>';
    } else {
        body = '<div style="margin-top:4px"></div>' + SLOTS.map(function (s) {
            var list = menu[s[0]] || [];
            var txt = slotOff(date, s[0]) ? '<span style="color:#DC2626;font-weight:800">মিল OFF</span>' : (list.length ? esc(menuText(list)) : '<span style="color:#94A3B8">মেনু সিলেক্ট করুন</span>');
            var canEditSlot = memberMake ? (!dayConf && (!mine || mine.status === 'draft')) : (!viewOnly && !isMain() && !confirmed);
            var click = canEditSlot ? ' onclick="FOODMENU.openSlot(\'' + s[0] + '\')" style="cursor:pointer;' : ' style="';
            return '<div' + click + 'display:flex;align-items:center;gap:12px;border:1.5px solid #E2E8F0;border-radius:14px;padding:11px 14px;min-height:46px;box-sizing:border-box;margin-top:8px;background:#fff">' +
                '<span style="width:34px;height:34px;border-radius:50%;background:' + s[2] + ';display:flex;align-items:center;justify-content:center;flex-shrink:0">' + SLOT_ICON[s[0]] + '</span>' +
                '<span style="flex:1;min-width:0"><span style="display:block;font-size:14px;font-weight:800;color:#0F172A">' + s[1] + '</span>' +
                '<span style="display:block;font-size:12.5px;color:#475569;margin-top:1px">' + txt + '</span></span>' +
                (memberMake && dayConf ? '<span style="font-size:13px;flex-shrink:0">🔒</span>' : '') + '</div>';
        }).join('');
        if (memberMake) {
            /* নমুনা ৩৮/৩৯: মেম্বারের দিক — কে কে পাঠিয়েছে দেখা যাবে না, শুধু নিজেরটা */
            var dots = '<span style="font-size:9px;letter-spacing:1px"><span class="fm-dot">●</span><span class="fm-dot" style="animation-delay:.2s">●</span><span class="fm-dot" style="animation-delay:.4s">●</span></span>';
            if (mine && mine.status === 'pending') {
                body += '<style>@keyframes fmDotPulse{0%,100%{opacity:.15}50%{opacity:1}}.fm-dot{animation:fmDotPulse 1.2s infinite}</style>' +
                    '<div style="display:flex;gap:8px;margin-top:12px">' +
                    '<div style="flex:1.5;height:38px;box-sizing:border-box;background:#FFFBEB;border:2px solid #F59E0B;border-radius:12px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px;font-weight:800;color:#B45309;white-space:nowrap">পাঠানো হয়েছে • অপেক্ষমাণ ' + dots + '</div>' +
                    '<button onclick="FOODMENU.editMemberMenu()" style="flex:1;height:38px;background:#1E40AF;color:#fff;border:none;border-radius:12px;font-size:14px;font-weight:800;cursor:pointer;white-space:nowrap">✎ এডিট করুন</button></div>';
            } else if (mine && mine.status === 'confirmed') {
                /* নমুনা ৪৪: আপনার মেনু কনফার্ম হয়েছে + আজকে আর মেনু পাঠানো যাবে না */
                body += '<div style="height:38px;box-sizing:border-box;background:#fff;border:2px solid #059669;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#059669;margin-top:12px">✓ আপনার মেনু কনফার্ম হয়েছে</div>' +
                    '<button disabled style="width:100%;height:38px;background:#E5E7EB;color:#6B7280;border:none;border-radius:12px;font-size:14px;font-weight:800;margin-top:8px;cursor:not-allowed">🔒 আজকে আর মেনু পাঠানো যাবে না</button>';
            } else if (mine && mine.status === 'cancelled') {
                /* নমুনা ৪৪: ক্যানসেল নয় — আপনার মেনু বাতিল হয়ে গেছে */
                body += '<div style="height:38px;box-sizing:border-box;background:#fff;border:2px solid #FCA5A5;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#DC2626;margin-top:12px">✕ আপনার মেনু বাতিল হয়ে গেছে</div>' +
                    '<button disabled style="width:100%;height:38px;background:#E5E7EB;color:#6B7280;border:none;border-radius:12px;font-size:14px;font-weight:800;margin-top:8px;cursor:not-allowed">🔒 আজকে আর মেনু পাঠানো যাবে না</button>';
            } else if (dayConf) {
                /* কনফার্ম হয়ে গেলে পরে ঢুকলেও আর মেনু পাঠানো যাবে না */
                body += '<div style="height:38px;box-sizing:border-box;background:#fff;border:2px solid #059669;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#059669;margin-top:12px">✓ আজকের মেনু কনফার্ম করা হয়েছে</div>' +
                    '<button disabled style="width:100%;height:38px;background:#E5E7EB;color:#6B7280;border:none;border-radius:12px;font-size:14px;font-weight:800;margin-top:8px;cursor:not-allowed">🔒 আজকে আর মেনু পাঠানো যাবে না</button>';
            } else if (hasMenu(menu)) {
                body += '<button onclick="FOODMENU.sendMemberMenu()" style="width:100%;height:38px;background:#059669;color:#fff;border:none;border-radius:12px;font-size:15px;font-weight:800;cursor:pointer;margin-top:12px">মেনু পাঠান</button>';
            } else {
                /* নমুনা ৩৬/৩৮: মেনু সেট না করলে বাটন হালকা, চাপলেও পাঠানো যাবে না */
                body += '<button onclick="FOODMENU.sendMemberMenu()" style="width:100%;height:38px;background:#A7F3D0;color:#fff;border:none;border-radius:12px;font-size:15px;font-weight:800;cursor:pointer;margin-top:12px">মেনু পাঠান</button>';
            }
        } else if (role() === 'sub' && !viewOnly) {
            if (confirmed) {
                /* নমুনা ৩০: কনফার্ম করা হয়েছে শুধু বর্ডার (বাটন নয়) + গাঢ় নীল এডিট; উচ্চতা উপরের মেনু বাটনের সমান 38px */
                body += '<div style="display:flex;gap:8px;margin-top:12px">' +
                    '<div style="flex:1.25;height:38px;box-sizing:border-box;background:#fff;border:2px solid #059669;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#059669;white-space:nowrap">✓ কনফার্ম করা হয়েছে</div>' +
                    '<button onclick="FOODMENU.editMenu()" style="flex:1;height:38px;background:#1E40AF;color:#fff;border:none;border-radius:12px;font-size:14px;font-weight:800;cursor:pointer;white-space:nowrap">✎ এডিট করুন</button></div>';
            } else if (hasMenu(menu) && menu.confirmed === false) {
                /* নমুনা ৩৭: লেখা হলুদ, চিকন, বোল্ড নয়, কোনো বক্স নেই */
                body += '<div style="text-align:center;margin-top:12px;font-size:12px;font-weight:400;color:#D97706">এখনো কনফার্ম করা হয়নি</div>' +
                    '<button onclick="FOODMENU.confirmMenu()" style="width:100%;height:38px;background:#059669;color:#fff;border:none;border-radius:12px;font-size:15px;font-weight:800;cursor:pointer;margin-top:8px">কনফার্ম করুন</button>';
            } else {
                /* নমুনা ৩৬: মেনু সেট না করলেও কনফার্ম বাটন থাকবে, রঙ হালকা; চাপলেও কনফার্ম হবে না */
                body += '<button onclick="FOODMENU.confirmMenu()" style="width:100%;height:38px;background:#A7F3D0;color:#fff;border:none;border-radius:12px;font-size:15px;font-weight:800;cursor:pointer;margin-top:12px">কনফার্ম করুন</button>';
            }
        }
    }
    var card = boxWrap(boxHead('খাবার মেনু', memberMake ? (dayConf ? 'দুপুর, রাত ও সকালের মেনু' : 'দুপুর, রাত ও সকালের মেনু করে পাঠান') : 'দুপুর, রাত ও সকালের মেনু সিলেক্ট করুন'), dateBox + body);
    var pend = pendingBoxHtml();
    return pend ? card + pend : card;
}
function slotEditorHtml() {
    var s = SLOTS.filter(function (x) { return x[0] === editSlot; })[0];
    var all = store.items.slice();
    draftSel.forEach(function (n) { if (all.indexOf(n) === -1) all.push(n); });
    var dayMenu = role() === 'member' ? ((myEntry(store, date) || {}).menu || {}) : (store.menus[date] || {});
    var badgeStyle = { lunch: 'background:#FEF3C7;color:#B45309;border:1px solid #FDE68A', dinner: 'background:#DBEAFE;color:#1D4ED8;border:1px solid #BFDBFE', morning: 'background:#FFEDD5;color:#C2410C;border:1px solid #FED7AA' };
    var rows = all.map(function (name) {
        var on = draftSel.indexOf(name) !== -1;
        /* নমুনা ২৩: ওই দিনের অন্য বেলায় সেভ করা থাকলে ডান কর্নারে সেই বেলার ব্যাজ (দুই বেলায় থাকলে দুটোই); পরের দিন থাকবে না */
        var badges = SLOTS.filter(function (x) { return x[0] !== editSlot && (dayMenu[x[0]] || []).indexOf(name) !== -1; }).map(function (x) {
            return '<span style="' + badgeStyle[x[0]] + ';border-radius:999px;padding:3px 10px;font-size:10.5px;font-weight:800;white-space:nowrap;flex-shrink:0">' + x[1] + '</span>';
        }).join('');
        return '<button onclick="FOODMENU.toggleItem(\'' + esc(name).replace(/'/g, "\\'") + '\')" style="width:100%;display:flex;align-items:center;gap:10px;text-align:left;border:1.5px solid ' + (on ? '#059669' : '#E2E8F0') + ';background:' + (on ? '#ECFDF5' : '#fff') + ';border-radius:14px;padding:11px 14px;min-height:46px;box-sizing:border-box;margin-top:8px;cursor:pointer">' +
            '<span style="width:22px;height:22px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;' + (on ? 'background:#059669;color:#fff' : 'border:2px solid #CBD5E1;color:transparent') + '">✓</span>' +
            '<span style="flex:1;min-width:0;font-size:14px;font-weight:' + (on ? '800' : '600') + ';color:#0F172A">' + esc(name) + '</span>' + badges +
            (role() === 'member' && store.items.indexOf(name) === -1 ? '<span style="background:#EFF6FF;color:#2563EB;border:1px solid #BFDBFE;border-radius:999px;padding:3px 10px;font-size:10.5px;font-weight:800;white-space:nowrap;flex-shrink:0">হাতে লেখা</span>' : '') + '</button>';
    }).join('');
    var body = '<div style="font-size:12px;color:#64748B;font-weight:700">' + dateBn(date) + ' · ' + weekday(date) + '</div>' + rows +
        '<div style="display:flex;align-items:center;gap:10px;margin:16px 0 4px"><span style="flex:1;border-top:1px solid #E2E8F0"></span><span style="font-size:11px;color:#94A3B8;font-weight:700">অথবা নিজে লিখুন</span><span style="flex:1;border-top:1px solid #E2E8F0"></span></div>' +
        '<div style="display:flex;gap:8px"><input id="fm-manual" type="text" placeholder="নতুন খাবারের নাম লিখুন" style="flex:1;min-width:0;height:46px;box-sizing:border-box;border:1.5px solid #CBD5E1;border-radius:14px;padding:0 12px;font-size:14px;outline:none">' +
        '<button onclick="FOODMENU.addManual()" style="height:46px;background:#059669;color:#fff;border:none;border-radius:14px;padding:0 16px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap">যোগ করুন</button></div>' +
        (role() === 'member' ? '<div style="text-align:center;font-size:11.5px;color:#047857;margin-top:10px;line-height:1.7">হাতে লেখা খাবার এখনই খাবারের তালিকায় অ্যাড হবে না।<br>অ্যাডমিন মেনু কনফার্ম করলেই অ্যাড হবে।</div>' : '') +
        '<div style="border:1.5px dashed #6EE7B7;background:#F0FDF4;border-radius:14px;text-align:center;padding:12px;margin-top:14px">' +
        '<div style="font-size:10px;color:#94A3B8;font-weight:700">PDF-এ এভাবে আসবে</div>' +
        '<div style="font-size:15px;font-weight:800;color:#0F172A;margin-top:3px">' + (draftSel.length ? esc(menuText(draftSel)) : '—') + '</div></div>' +
        '<button onclick="FOODMENU.saveSlot()" style="width:100%;height:46px;background:#059669;color:#fff;border:none;border-radius:14px;font-size:15px;font-weight:800;cursor:pointer;margin-top:14px">সেভ করুন</button>';
    return boxWrap(boxHead(s[1] + 'র মেনু', role() === 'member' ? 'সেভ করা খাবার থেকে সিলেক্ট করুন, অথবা নিজে লিখুন' : 'সেভ করা খাবার থেকে সিলেক্ট করুন', true), body);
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
    var body = '<div style="display:flex;gap:8px"><input id="fm-new-item" type="text" placeholder="নতুন খাবারের নাম লিখুন" style="flex:1;min-width:0;height:46px;box-sizing:border-box;border:1.5px solid #CBD5E1;border-radius:14px;padding:0 12px;font-size:14px;outline:none">' +
        '<button onclick="FOODMENU.addItemMain()" style="height:46px;background:#059669;color:#fff;border:none;border-radius:14px;padding:0 16px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap">অ্যাড করুন</button></div>' + rows + reqRows +
        ((store.requests || []).length ? '<div style="text-align:center;font-size:11px;color:#047857;margin-top:12px;line-height:1.7">রিকোয়েস্টের খাবারের পাশে এডিটের বদলে কনফার্ম করুন অপশন থাকবে।<br>কনফার্মে ক্লিক করলেই খাবারটা অ্যাড হয়ে যাবে।</div>' : '') +
        '<div style="text-align:center;font-size:11px;color:#64748B;margin-top:12px;line-height:1.7">মেইন এডমিন যেকোনো সময় খাবার অ্যাড / এডিট / ডিলিট করতে পারবেন।<br>সাব-এডমিন নতুন খাবার লিখে সেভ করলে সেটাও এই তালিকায় অটোমেটিক যোগ হয়ে যাবে।</div>';
    return '<div class="bg-white shadow-sm" style="border:2px solid #059669 !important;border-radius:24px;overflow:hidden"><div style="padding:16px">' + body + '</div></div>';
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
    return '<div>' + (isMain() ? '' : '<div style="padding:2px 2px 0"><div style="font-size:16px;font-weight:800;color:#0F172A;line-height:1.35">খাবার মেনুর হিস্ট্রি</div>' +
        '<div style="font-size:12px;color:#64748B;margin-top:1px">কোন দিন কোন মেনু ছিল</div></div>') + cards + '</div>';
}
function renderPage() {
    syncRoleState(); initState(); ensureStore();
    if (role() === 'member' && B.state) { if (B.state.activeTab === 'foodmenuhistory') tab = 'history'; else if (B.state.activeTab === 'foodmenu' && tab === 'history') tab = 'makemenu'; }
    /* fix619: নিচে আলাদা মাস বক্স নেই — উপরের বছর/মাস সিলেক্টরই মেনু ও হিস্ট্রির মাস ঠিক করবে */
    if (B.state && typeof B.state.selectedYear === 'number' && typeof B.state.selectedMonth === 'number' && (tab === 'history' || tab === 'menu' || tab === 'makemenu')) {
        if (fmYear !== B.state.selectedYear || fmMonth !== B.state.selectedMonth) {
            fmYear = B.state.selectedYear; fmMonth = B.state.selectedMonth;
            if ((tab === 'menu' || tab === 'makemenu') && !viewOnly) {
                var key0 = fmYear + '-' + String(fmMonth + 1).padStart(2, '0');
                var t0 = today();
                date = t0.slice(0, 7) === key0 ? t0 : key0 + '-01';
                if (B.ensureMonth) B.ensureMonth(date);
            }
        }
    }
    var html = '<div style="display:flex;flex-direction:column;gap:12px">' + mainHeadingHtml() + tabsHtml();
    if (editSlot) html += slotEditorHtml();
    else if (tab === 'history') html += historyHtml();
    else if (tab === 'bazaredit' && isMain()) html += window.BAZARLIST ? window.BAZARLIST.renderEditPage() : '<div class="bg-white rounded-3xl border p-8 text-center text-sm font-bold text-slate-600">বাজার এডিট লোড হচ্ছে…</div>';
    else if (tab === 'add' && isMain()) html += addTabHtml();
    else if (tab === 'request' && role() === 'member') html += requestTabHtml();
    else html += menuTabHtml();
    html += '</div>' + newFoodPopupHtml();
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
    sendMemberMenu: sendMemberMenu, editMemberMenu: editMemberMenu, pickMemberMenu: pickMemberMenu, togglePending: togglePending, confirmNewFood: confirmNewFood, cancelNewFood: cancelNewFood,
    backSlot: function () { editSlot = null; render(); },
    addItemMain: addItemMain, editItemMain: editItemMain, saveEditItemMain: saveEditItemMain,
    requestItem: requestItem, confirmRequest: confirmRequest, delRequest: delRequest, confirmDelRequest: confirmDelRequest,
    delItemMain: delItemMain, confirmDelItemMain: confirmDelItemMain,
    cancelEdit: function () { editItemIdx = -1; delItemIdx = -1; delReqIdx = -1; render(); },
    openHistoryDay: openHistoryDay,
    _state: function () { return { tab: tab, editSlot: editSlot, viewOnly: viewOnly, popup: !!newFoodPopup, edit: editItemIdx >= 0 || delItemIdx >= 0 || delReqIdx >= 0, pendOpen: pendOpen }; },
    _restore: function (o) { if (!o) return; if (o.tab) tab = o.tab; viewOnly = !!o.viewOnly; if (o.editSlot) { editSlot = o.editSlot; var mine = role() === 'member' ? myEntry(store, date) : null; draftSel = ((mine && mine.menu[o.editSlot]) || (store && store.menus[date] && store.menus[date][o.editSlot]) || []).slice(); } else editSlot = null; if (!o.edit) { editItemIdx = -1; delItemIdx = -1; delReqIdx = -1; } render(); },
    /* fix791: ডিলিট পেজ থেকে মাসের খাবার মেনু মুছলে মেমরির কপিও সরবে */
    dropMonth: function (p) { if (!store) return; ['menus', 'confirmedMenus', 'memberMenus'].forEach(function (k) { Object.keys(store[k] || {}).forEach(function (d) { if (d.indexOf(p) === 0) delete store[k][d]; }); }); cacheWrite(); },
    _test: { get store() { return store; }, get loaded() { return loaded; }, setStore: function (s) { store = fixStore(s); loaded = true; }, ensureStore: ensureStore, saveChange: saveChange, fixStore: fixStore, serializeStore: serializeStore, addItemTo: addItemTo, menuText: menuText, timeLocked: timeLocked, unlockText: unlockText, setDateTab: function (d, t) { date = d; tab = t; editSlot = null; viewOnly = false; var pp = d.split('-').map(Number); fmYear = pp[0]; fmMonth = pp[1] - 1; } }
};
})();
