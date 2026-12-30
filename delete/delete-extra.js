/* fix831: আলাপের আলাদা অনলাইন সংকেত (chat/chatpresence) আলাপ চ্যাটের
 * গোনা/ডিলিটে ধরা হবে — "সব" থেকে বাদ পড়বে না।
 * fix809: ফিক্সড মিল একাধিক তারিখের তালিকা — গোনা ও মাসের
 * ডিলিটে ওই মাসের সব ফিক্সড তারিখই ধরা/মোছা হবে।
 * fix806: "একটি হিসাব ডিলিট"-এ মোটের বাকি ৬টা অপশনও অ্যাড —
 * মোট মাস, মোট রেকর্ড, জমা-খরচ, মোট জমা, কাটা/খরচ, মাইনাস।
 * মোট মাস/মোট রেকর্ডে ওই মাসের সব হিস্ট্রি মুছবে (মাসের হিস্ট্রি
 * ডিলিটের মতোই); জমা-খরচে সব লেনদেন, মোট জমায় শুধু জমার
 * লেনদেন, কাটা/খরচে কাটা লেনদেন ও তার ফেরত, মাইনাসে শুধু
 * মাইনাসের লেনদেন মুছবে — ব্যালেন্স সেই অনুযায়ী ঠিক হবে।
 * fix805: "একটি হিসাব ডিলিট"-এ সব অপশন — আগের ১৩টার সঙ্গে আরও
 * ১৫টা (মিল সংগ্রহ, মান ভোট, ON/OFF পছন্দ, অতিরিক্ত মিল, সংশোধনী,
 * রিকোয়েস্ট, আলাপ চ্যাট, পাঠানো মেসেজ, নোটিফিকেশন, অনলাইন,
 * পেন্ডিং অর্ডার, মিটিং ডেট, ফিক্সড ডেট, ঘোষণা, জরুরি) আলাদা
 * অপশন হিসেবে, চিপের নামের সঙ্গে হুবহু একই নামে। সবই শুধু
 * সিলেক্ট করা মাসের; ঘোষণা/জরুরির তারিখ নেই বলে বর্তমানটাই
 * মুছবে। কারো ব্যালেন্সে কোনো হাত পড়ে না।
 * fix803: চিপের কালার বক্স সবচেয়ে বড় লেখার মাপে (73px) সবগুলোতে
 * একই মাপ, সাদা অংশও সব চিপে সমান।
 * fix802: দুই বক্সেই একই চিপ, একই নাম, লাইনে ৩টা করে; সব মাসের
 * বাড়তি ৩টা (মোট মাস, ঘোষণা, জরুরি) এক মাসের বক্সেও অ্যাড —
 * মাসের ডিলিটেও ঘোষণা ও জরুরি ঘোষণা মুছবে।
 * fix801/sample92: ডিলিট বক্সের চিপ একই মাপে, মাসে লাইনে ৩টা,
 * সব মাসে লাইনে ৪টা, SMS ব্যালেন্স বক্সের ডিজাইনে।
 * fix800: ফ্যাক্টরি রিসেটে সবকিছু (SMS/কল হিস্ট্রি, আলাপ/ইনবক্স,
 * বাজার তালিকা+দাম, খাবার মেনু+নাম+রিকোয়েস্ট, presence, পেন্ডিং
 * অর্ডার, SMS ব্যালেন্স, legacy/media) মুছবে; দুই বক্সে ডিলিটের
 * সব আইটেম আলাদা চিপে সংখ্যাসহ শো করবে।
 * fix797: মাস/সব মাস ডিলিটে আলাপ/ইনবক্স/কার্ড, ঘোষণা, মিটিং/ফিক্সড,
 * owner message, খাবারের রিকোয়েস্ট, presence, পেন্ডিং SMS/কল অর্ডার ও
 * legacy কপিও মুছবে। অ্যাকাউন্ট/অ্যাক্সেস/পাসওয়ার্ড/নাম-লোগো/জরুরি
 * যোগাযোগ, খাবারের নাম ও বাজারের দামের তালিকা, tombstone এবং
 * SMS ব্যালেন্স থেকে যাবে।
 * fix794: মাস/সব মাস ডিলিটে SMS/কল হিস্ট্রি, বাজার তালিকা ও
 * খাবার মেনুও মুছবে (আগে বাদ থাকত); সব মাসে সব তারিখ/মাসের
 * রেকর্ড যাবে, দামের তালিকা ও খাবারের নাম থেকে যাবে।
 * fix791: সব হিস্ট্রি ডিলিট পেজে কল হিস্ট্রি, বাজার তালিকা ও
 * খাবার মেনুর ডিলিট অপশন — index-এ জায়গা প্রায় না থাকায়
 * সংখ্যা গোনা ও ডিলিটের কাজ এই lazy মডিউলে। SMS হিস্ট্রির
 * সংখ্যা/ডিলিটও এখন আসল জায়গা (RTDB smslogs) থেকে হয়,
 * আগে শুধু ফোনের মেমরি গুনত বলে "নেই" দেখাত আর ডিলিট
 * হলেও হিস্ট্রি ফিরে আসত। কল হিস্ট্রি RTDB calllogs-এ,
 * বাজার তালিকা Firestore messApp/bazarlist-এ (দামের তালিকা
 * থেকে যায়), খাবার মেনু messApp/foodmenu-তে (খাবারের নামের
 * তালিকা থেকে যায়)। সবই শুধু সিলেক্ট করা মাসের রেকর্ড;
 * হিসাব/ব্যালেন্সে কোনো হাত পড়ে না। */
(function () {
'use strict';
var B = window.__DX || {};
window.__DXC = window.__DXC || {};
var at = {}, busy = {}, errAt = 0;
function mk(y, m) { return y + '-' + String(m + 1).padStart(2, '0'); }
function pref(y, m) { return mk(y, m) + '-'; }
function tsMk(ts) { var d = new Date((Number(ts) || 0) + 6 * 3600000); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); }
function inMk(ts, y, m) { return y == null || (!!Number(ts) && tsMk(ts) === mk(y, m)); }
function getJson(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error('rtdb'); return r.json(); }); }
function delJson(url) { return fetch(url, { method: 'DELETE' }).then(function (r) { if (!r.ok) throw new Error('rtdb'); }); }
function putJson(url, v) { return fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) }).then(function (r) { if (!r.ok) throw new Error('rtdb'); }); }
function parseData(raw) { try { return raw && typeof raw.data === 'string' ? JSON.parse(raw.data) : (raw && typeof raw === 'object' ? raw : null); } catch (e) { return null; } }
function chatUrl(id) { return B.rtdb + '/chat/' + encodeURIComponent(id) + '.json'; }
function sharedState() { return B.state ? B.state() : null; }
function fixedListOf(st) {
    var f = st && st.fixedMeal;
    if (!f) return [];
    var raw = Array.isArray(f.list) && f.list.length ? f.list : [f], seen = {}, out = [];
    raw.forEach(function (x) {
        if (x && /^\d{4}-\d{2}-\d{2}$/.test(String(x.date || '')) && Array.isArray(x.slots) && x.slots.length && !seen[x.date]) {
            seen[x.date] = 1; out.push({ date: x.date, slots: x.slots.slice() });
        }
    });
    return out.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
}
function fixedDel(st, y, m) {
    var list = fixedListOf(st);
    if (!list.length) return;
    if (y == null) { st.fixedMeal = null; st.fixedMealDraft = null; return; }
    var key = mk(y, m);
    list = list.filter(function (x) { return x.date.indexOf(key) !== 0; });
    if (!list.length) { st.fixedMeal = null; st.fixedMealDraft = null; return; }
    var today = new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10);
    var primary = list.filter(function (x) { return x.date >= today; })[0] || list[list.length - 1];
    st.fixedMeal = { date: primary.date, slots: primary.slots.slice(), list: list, updatedAt: Date.now() };
    st.fixedMealDraft = null;
}
function sharedParts(y, m) {
    var st = sharedState(), key = y == null ? '' : mk(y, m);
    var p = { owner: 0, dismissed: 0, meeting: 0, fixed: 0, announcement: 0, urgent: 0 };
    if (!st) return p;
    p.owner = (st.ownerMessages || []).filter(function (x) { return x && inMk(x.sentAt, y, m); }).length;
    p.dismissed = (st.dismissedNotifications || []).filter(function (x) { return y == null || String(x || '').indexOf(key) !== -1; }).length;
    if (st.meeting && (y == null || String(st.meeting.date || '').indexOf(key) === 0)) p.meeting = 1;
    p.fixed = fixedListOf(st).filter(function (x) { return y == null || x.date.indexOf(key) === 0; }).length;
    if (String(st.announcement || '').trim()) p.announcement = 1;
    if (String(st.urgentAnnouncement || '').trim()) p.urgent = 1;
    return p;
}
function sharedCount(y, m) {
    var p = sharedParts(y, m);
    return p.owner + p.dismissed + p.meeting + p.fixed + p.announcement + p.urgent;
}
function sharedMonths() {
    var st = sharedState(), set = {}; if (!st) return [];
    (st.ownerMessages || []).forEach(function (x) { if (x && x.sentAt) set[tsMk(x.sentAt)] = 1; });
    if (st.meeting && st.meeting.date) set[String(st.meeting.date).slice(0, 7)] = 1;
    fixedListOf(st).forEach(function (x) { set[x.date.slice(0, 7)] = 1; });
    return Object.keys(set);
}
function sharedDel(y, m) {
    var st = sharedState(); if (!st) return;
    var key = y == null ? '' : mk(y, m);
    st.ownerMessages = (st.ownerMessages || []).filter(function (x) { return !(x && inMk(x.sentAt, y, m)); });
    st.dismissedNotifications = (st.dismissedNotifications || []).filter(function (x) { return !(y == null || String(x || '').indexOf(key) !== -1); });
    if (st.meeting && (y == null || String(st.meeting.date || '').indexOf(key) === 0)) { st.meeting = null; st.meetingDraft = null; }
    fixedDel(st, y, m);
    st.announcement = ''; st.announcementDraft = ''; st.urgentAnnouncement = ''; st.urgentAnnouncementDraft = '';
}
function reqCount(d, y, m) { return ((d && d.requests) || []).filter(function (r) { return r && inMk(r.at, y, m); }).length; }
function presenceCount(y, m) {
    return getJson(B.rtdb + '/presence.json').then(function (d) {
        var months = {};
        var n = Object.keys(d || {}).filter(function (k) { var t = typeof d[k] === 'number' ? d[k] : (d[k] && (d[k].ts || d[k].lastSeen)); if (t) months[tsMk(t)] = 1; return inMk(t, y, m); }).length;
        return { n: n, months: Object.keys(months) };
    });
}
function queueCount(y, m) {
    return Promise.all([getJson(B.rtdb + '/chat/manualqueue.json'), getJson(B.rtdb + '/chat/manualresult.json')]).then(function (ds) {
        var months = {}, n = 0;
        Object.keys(ds[0] || {}).forEach(function (k) { var e = ds[0][k] || {}, t = e.sendAt || e.createdAt; if (t) months[tsMk(t)] = 1; if (inMk(t, y, m)) n++; });
        Object.keys(ds[1] || {}).forEach(function (k) { var e = ds[1][k] || {}; if (e.ts) months[tsMk(e.ts)] = 1; if (inMk(e.ts, y, m)) n++; });
        return { n: n, months: Object.keys(months) };
    });
}
function chatDocCount(id, raw, y, m, months) {
    var d = parseData(raw); if (!d) return 0;
    var n = 0;
    (d.msgs || []).forEach(function (x) { if (x && x.ts) months[tsMk(x.ts)] = 1; if (x && inMk(x.ts, y, m)) n++; });
    Object.keys(d.threads || {}).forEach(function (k) { var t = d.threads[k] && d.threads[k].ts; if (t) months[tsMk(t)] = 1; if (inMk(t, y, m)) n++; });
    (d.items || []).forEach(function (x) { if (x && x.ts) months[tsMk(x.ts)] = 1; if (x && inMk(x.ts, y, m)) n++; });
    if (id === 'grouptyping' || id === 'chatpresence') Object.keys(d).forEach(function (k) { var t = Math.abs(typeof d[k] === 'number' ? d[k] : (d[k] && d[k].ts) || 0); if (t) months[tsMk(t)] = 1; if (inMk(t, y, m)) n++; });
    return n;
}
function chatKeys() { return shallow(B.rtdb + '/chat.json').then(function (d) { return Object.keys(d || {}); }); }
function isChatDoc(id) { return id === 'groupchat' || id === 'dmnotify' || id === 'grouptyping' || id === 'chatpresence' || id.indexOf('dm-') === 0 || id.indexOf('inbox-') === 0; }
var chatCacheAt = 0, chatCacheP = null;
function chatDocs() {
    if (chatCacheP && Date.now() - chatCacheAt < 10000) return chatCacheP;
    chatCacheAt = Date.now();
    chatCacheP = chatKeys().then(function (keys) {
        return Promise.all(keys.filter(isChatDoc).map(function (id) {
            return getJson(chatUrl(id)).then(function (raw) { return { id: id, raw: raw }; });
        }));
    }).catch(function (e) { chatCacheP = null; chatCacheAt = 0; throw e; });
    return chatCacheP;
}
function chatCount(y, m) {
    return chatDocs().then(function (docs) {
        var months = {}, n = 0;
        docs.forEach(function (d) { n += chatDocCount(d.id, d.raw, y, m, months); });
        return { n: n, months: Object.keys(months) };
    });
}
function otherCount(y, m) {
    return Promise.all([chatCount(y, m), presenceCount(y, m), queueCount(y, m),
        docData('foodmenu').then(function (d) { return { n: reqCount(d, y, m), months: ((d && d.requests) || []).filter(function (r) { return r && r.at; }).map(function (r) { return tsMk(r.at); }) }; })])
        .then(function (rs) {
            var months = {};
            rs.forEach(function (r) { (r.months || []).forEach(function (k) { months[k] = 1; }); });
            sharedMonths().forEach(function (k) { months[k] = 1; });
            var parts = sharedParts(y, m);
            parts.chat = rs[0].n; parts.presence = rs[1].n; parts.queue = rs[2].n; parts.foodreq = rs[3].n;
            return { n: rs.reduce(function (a, r) { return a + r.n; }, 0) + sharedCount(y, m), months: Object.keys(months), parts: parts };
        });
}
function setC(k, y, m, v) { var key = k + mk(y, m), old = window.__DXC[key]; window.__DXC[key] = v; return old !== v; }
function histCount(kind, y, m) {
    return fetch(B.rtdb + '/' + (kind === 'call' ? 'calllogs' : 'smslogs') + '/' + mk(y, m) + '.json')
        .then(function (r) { if (!r.ok) throw new Error('rtdb'); return r.json(); })
        .then(function (d) { return d ? Object.keys(d).length : 0; });
}
function docData(name) {
    if (!B.cloudRef) return Promise.reject(new Error('cloud'));
    return B.cloudRef(name).get().then(function (s) {
        var raw = s && s.exists ? s.data() : null;
        return raw && typeof raw.data === 'string' ? JSON.parse(raw.data) : null;
    });
}
function bazarCount(d, y, m) {
    if (!d || !d.lists) return 0;
    var p = y == null ? '' : pref(y, m);
    return Object.keys(d.lists).filter(function (x) { return x.indexOf(p) === 0; }).length;
}
function menuDates(d, y, m) {
    var p = y == null ? '' : pref(y, m), set = {};
    if (!d) return [];
    ['menus', 'confirmedMenus'].forEach(function (k) {
        Object.keys(d[k] || {}).forEach(function (x) {
            if (x.indexOf(p) !== 0) return;
            var e = d[k][x];
            if (e && ['lunch', 'dinner', 'morning'].some(function (s) { return (e[s] || []).length; })) set[x] = 1;
        });
    });
    Object.keys(d.memberMenus || {}).forEach(function (x) {
        if (x.indexOf(p) === 0 && (d.memberMenus[x] || []).length) set[x] = 1;
    });
    return Object.keys(set);
}
function counts(y, m) {
    countsAll();
    var key = mk(y, m);
    if (busy[key]) return;
    if (at[key] && Date.now() - at[key] < 15000) return;
    busy[key] = 1; at[key] = Date.now();
    var jobs = [
        ['sms', histCount('sms', y, m)],
        ['call', histCount('call', y, m)],
        ['bazarlist', docData('bazarlist').then(function (d) { return bazarCount(d, y, m); })],
        ['foodmenu', docData('foodmenu').then(function (d) { return menuDates(d, y, m).length; })],
        ['other', otherCount(y, m)]
    ];
    var left = jobs.length, changed = false, failed = false;
    jobs.forEach(function (j) {
        j[1].then(function (v) {
            if (j[0] === 'other' && v && typeof v === 'object') {
                if (setC('other', y, m, v.n)) changed = true;
                Object.keys(v.parts || {}).forEach(function (k) { if (setC(k, y, m, v.parts[k])) changed = true; });
            } else if (setC(j[0], y, m, v)) changed = true;
        })
            .catch(function () { failed = true; })
            .then(function () {
                if (--left) return;
                busy[key] = 0;
                if (failed && Date.now() - errAt > 60000) {
                    errAt = Date.now();
                    if (B.toast) B.toast('SMS/কল হিস্ট্রি, বাজার তালিকা ও খাবার মেনুর সংখ্যা লোড করা যায়নি। ইন্টারনেট সংযোগ দেখুন।', 'error');
                }
                if (changed && B.tab && B.tab() === 'deletehistory' && B.render) B.render();
            });
    });
}
function delHist(kind, y, m) {
    var url = B.rtdb + '/' + (kind === 'call' ? 'calllogs' : 'smslogs') + '/' + mk(y, m) + '.json';
    return fetch(url, { method: 'DELETE' })
        .then(function (r) {
            if (!r.ok) throw new Error('rtdb');
            setC(kind, y, m, 0); at[mk(y, m)] = 0;
            if (kind === 'call' && B.clear) B.clear(y, m);
            return fetch(url);
        })
        .then(function (r) { return r.json(); })
        .then(function (d) {
            if (d && Object.keys(d).length) { setC(kind, y, m, Object.keys(d).length); throw new Error('rtdb not empty'); }
        });
}
function delDoc(name, mut, withUpdatedAt) {
    var db = B.cloudDb && B.cloudDb();
    if (!db || !B.cloudRef) return Promise.reject(new Error('cloud'));
    return db.runTransaction(function (tx) {
        var ref = B.cloudRef(name);
        return tx.get(ref).then(function (s) {
            var raw = s && s.exists ? s.data() : null;
            var d = raw && typeof raw.data === 'string' ? JSON.parse(raw.data) : null;
            if (!d) return 0;
            var n = mut(d);
            var out = { data: JSON.stringify(d) };
            if (withUpdatedAt) out.updatedAt = Date.now();
            tx.set(ref, out);
            return n;
        });
    });
}
function dropCache(cacheKey, p) {
    try {
        var c = JSON.parse(localStorage.getItem(cacheKey) || 'null');
        if (!c) return;
        if (c.lists) Object.keys(c.lists).forEach(function (x) { if (x.indexOf(p) === 0) delete c.lists[x]; });
        ['menus', 'confirmedMenus', 'memberMenus'].forEach(function (k) {
            if (c[k]) Object.keys(c[k]).forEach(function (x) { if (x.indexOf(p) === 0) delete c[k][x]; });
        });
        if (Array.isArray(c.requests)) c.requests = p ? c.requests.filter(function (r) { return !(r && r.at && tsMk(r.at) + '-' === p); }) : [];
        localStorage.setItem(cacheKey, JSON.stringify(c));
    } catch (e) {}
}
function delBazar(y, m) {
    var p = pref(y, m);
    return delDoc('bazarlist', function (d) {
        var n = 0;
        Object.keys(d.lists || {}).forEach(function (x) { if (x.indexOf(p) === 0) { delete d.lists[x]; n++; } });
        return n;
    }, true).then(function () {
        setC('bazarlist', y, m, 0); at[mk(y, m)] = 0;
        dropCache('bazarListStore', p);
        if (window.BAZARLIST && window.BAZARLIST.dropMonth) window.BAZARLIST.dropMonth(p);
    });
}
function delMenu(y, m) {
    var p = pref(y, m);
    return delDoc('foodmenu', function (d) {
        var n = 0;
        ['menus', 'confirmedMenus', 'memberMenus'].forEach(function (k) {
            Object.keys(d[k] || {}).forEach(function (x) { if (x.indexOf(p) === 0) { delete d[k][x]; n++; } });
        });
        d.requests = (d.requests || []).filter(function (r) { return !(r && inMk(r.at, y, m)); });
        return n;
    }, false).then(function () {
        setC('foodmenu', y, m, 0); at[mk(y, m)] = 0;
        dropCache('foodMenuStore', p);
        if (window.FOODMENU && window.FOODMENU.dropMonth) window.FOODMENU.dropMonth(p);
    });
}
function delFoodReq(y, m) {
    return delDoc('foodmenu', function (d) {
        var n = 0;
        d.requests = (d.requests || []).filter(function (r) { var drop = r && inMk(r.at, y, m); if (drop) n++; return !drop; });
        return n;
    }, false).then(function () {
        setC('foodreq', y, m, 0); at[mk(y, m)] = 0;
        try {
            var c = JSON.parse(localStorage.getItem('foodMenuStore') || 'null');
            if (c && Array.isArray(c.requests)) {
                c.requests = c.requests.filter(function (r) { return !(r && inMk(r.at, y, m)); });
                localStorage.setItem('foodMenuStore', JSON.stringify(c));
            }
        } catch (e) {}
        if (window.FOODMENU && window.FOODMENU.dropRequests) window.FOODMENU.dropRequests(y, m);
    });
}
function del(kind, y, m) {
    var p;
    if (kind === 'sms' || kind === 'call') p = delHist(kind, y, m);
    else if (kind === 'bazarlist') p = delBazar(y, m);
    else if (kind === 'foodmenu') p = delMenu(y, m);
    else if (kind === 'foodreq') p = delFoodReq(y, m);
    else if (kind === 'chat') p = flagDel(y, m).then(function () { return chatDelMonth(y, m); })
        .then(function () { clearLocal(y, m); setC('chat', y, m, 0); at[mk(y, m)] = 0; chatCacheP = null; chatCacheAt = 0; });
    else if (kind === 'presence') p = presenceDel(y, m)
        .then(function () { setC('presence', y, m, 0); at[mk(y, m)] = 0; });
    else if (kind === 'queue') p = flagDel(y, m).then(function () { return queueDel(y, m); })
        .then(function () { setC('queue', y, m, 0); at[mk(y, m)] = 0; });
    else if (kind === 'tm' || kind === 'tr') p = delMonth(y, m)
        .then(function () { delete totalFlag[mk(y, m)]; })
        .catch(function (e) { delete totalFlag[mk(y, m)]; throw e; });
    else return Promise.reject(new Error('kind'));
    return p.then(function () { try { counts(y, m); } catch (e) {} })
        .catch(function (e) { at[mk(y, m)] = 0; throw e; });
}
/* fix805: "একটি হিসাব ডিলিট"-এর বাকি সব অপশন। নাম চিপের নামের
 * সঙ্গে হুবহু একই। main-array ও shared অপশন preCat-এ সেভের
 * আগেই state থেকে সরানো হয় (index-এর পথেই ক্লাউডে যাবে),
 * বাইরের (chat/presence/queue/foodreq) del()-এ মোছে। */
var MAINCAT = { mealcollect: 'mealCollections', vote: 'foodQualityVotes', choice: 'memberMealChoices', extra: 'extraMeals', correction: 'correctionNotices' };
function catMeta(nb) {
    return [
        { key: 'mealcollect', label: 'মিল সংগ্রহ', icon: 'utensils', color: '#059669', balanceNote: nb },
        { key: 'vote', label: 'মান ভোট', icon: 'percent', color: '#2563EB', balanceNote: nb },
        { key: 'choice', label: 'ON/OFF পছন্দ', icon: 'check', color: '#059669', balanceNote: nb },
        { key: 'extra', label: 'অতিরিক্ত মিল', icon: 'plus', color: '#D97706', balanceNote: nb },
        { key: 'correction', label: 'সংশোধনী', icon: 'edit', color: '#7C3AED', balanceNote: nb },
        { key: 'foodreq', label: 'রিকোয়েস্ট', icon: 'utensils', color: '#EA580C', balanceNote: nb + ' খাবারের নাম ও মেনু থেকে যাবে।' },
        { key: 'chat', label: 'আলাপ চ্যাট', icon: 'sms', color: '#0891B2', balanceNote: nb + ' ওই মাসের আলাপ ও ইনবক্সের মেসেজ মুছবে।' },
        { key: 'owner', label: 'পাঠানো মেসেজ', icon: 'sms', color: '#2563EB', balanceNote: nb },
        { key: 'dismissed', label: 'নোটিফিকেশন', icon: 'bell', color: '#D97706', balanceNote: nb },
        { key: 'presence', label: 'অনলাইন', icon: 'eye', color: '#059669', balanceNote: nb },
        { key: 'queue', label: 'পেন্ডিং অর্ডার', icon: 'clock', color: '#EA580C', balanceNote: nb + ' পেন্ডিং SMS/কল আর যাবে না।' },
        { key: 'meeting', label: 'মিটিং ডেট', icon: 'meetingPeople', color: '#2563EB', balanceNote: nb },
        { key: 'fixed', label: 'ফিক্সড ডেট', icon: 'calendar', color: '#7C3AED', balanceNote: nb },
        { key: 'announcement', label: 'ঘোষণা', icon: 'bell', color: '#059669', balanceNote: nb + ' ঘোষণার তারিখ থাকে না — বর্তমান ঘোষণাটাই মুছে যাবে।' },
        { key: 'urgent', label: 'জরুরি', icon: 'fine', color: '#DC2626', balanceNote: nb + ' জরুরি ঘোষণার তারিখ থাকে না — বর্তমান জরুরি ঘোষণাটাই মুছে যাবে।' },
        { key: 'tm', label: 'মোট মাস', icon: 'calendarX', color: '#EA580C', scopeNote: 'ওই মাসের সব হিস্ট্রি (হিসাব, SMS/কল হিস্ট্রি, বাজার তালিকা, খাবার মেনু, আলাপ চ্যাটসহ সব) মুছবে, অন্য মাসের হিসাবেও কোনো হাত পড়বে না।', finalNote: 'ওই মাসের সব হিস্ট্রিই মুছে যাবে।', balanceNote: 'এটি মোটের অপশন — নিচের “মাসের হিস্ট্রি ডিলিট”-এর মতোই কাজ করবে। ওই মাসের জমা-খরচ অনুযায়ী সবার ব্যালেন্স ঠিক করা হবে।' },
        { key: 'tr', label: 'মোট রেকর্ড', icon: 'history', color: '#DC2626', scopeNote: 'ওই মাসের সব হিস্ট্রি (হিসাব, SMS/কল হিস্ট্রি, বাজার তালিকা, খাবার মেনু, আলাপ চ্যাটসহ সব) মুছবে, অন্য মাসের হিসাবেও কোনো হাত পড়বে না।', finalNote: 'ওই মাসের সব হিস্ট্রিই মুছে যাবে।', balanceNote: 'এটি মোটের অপশন — মোট রেকর্ডের সবগুলোই মুছবে, নিচের “মাসের হিস্ট্রি ডিলিট”-এর মতোই কাজ করবে। ওই মাসের জমা-খরচ অনুযায়ী সবার ব্যালেন্স ঠিক করা হবে।' },
        { key: 'lg', label: 'জমা-খরচ', icon: 'wallet', color: '#0891B2', scopeNote: 'ওই মাসের সব জমা-খরচের লেনদেন মুছবে, অন্য মাসের হিসাবেও কোনো হাত পড়বে না।', balanceNote: 'ওই মাসের সব লেনদেনের হিসাব অনুযায়ী সবার ব্যালেন্স ঠিক করা হবে। মিল, বিল ও অন্যান্য রেকর্ড থেকে যাবে, শুধু টাকার লেনদেনগুলো যাবে। পরিশোধের লেনদেনও এর মধ্যে থাকলে মুছবে।' },
        { key: 'td', label: 'মোট জমা', icon: 'cash', color: '#059669', amount: 1, balanceNote: 'শুধু জমার লেনদেনগুলো মুছবে (পরিশোধের জমা অংশও থাকলে যাবে), সবার ব্যালেন্স থেকে ওই জমা বাদ যাবে। মাইনাস ও খরচের লেনদেন থেকে যাবে।' },
        { key: 'tc', label: 'কাটা/খরচ', icon: 'expense', color: '#DC2626', amount: 1, balanceNote: 'শুধু কাটা/খরচের লেনদেন ও তার ফেরতগুলো মুছবে, সবার ব্যালেন্সে ওই কাটা টাকা ফিরে আসবে। জমা ও মাইনাসের লেনদেন থেকে যাবে। মিল, বিল ও জরিমানার রেকর্ড থেকে যাবে।' },
        { key: 'mn', label: 'মাইনাস', icon: 'minus', color: '#7C3AED', amount: 1, balanceNote: 'শুধু মাইনাসের লেনদেনগুলো মুছবে (পরিশোধের মাইনাস অংশও থাকলে যাবে), সবার ব্যালেন্সে ওই মাইনাস টাকা ফিরে আসবে। জমা ও খরচের লেনদেন থেকে যাবে।' }
    ];
}
var totalFlag = {};
var MONTHF = ['meals', 'bazarSchedule', 'dailyBazarLogs', 'otherExpenses', 'otherBills', 'fines', 'gasPurchases', 'transactions', 'foodQualityVotes', 'memberMealChoices', 'extraMeals', 'correctionNotices', 'mealCollections'];
function inYM(x, y, m) { return x && x.year === y && x.month === m; }
function txMatch(kind, tx) {
    if (kind === 'lg') return true;
    if (kind === 'td') return tx.type === 'deposit';
    if (kind === 'mn') return tx.type === 'deduct';
    if (kind === 'tc') return tx.type === 'refund' || ((Number(tx.amount) || 0) < 0 && tx.type !== 'deduct');
    return false;
}
function reverseTxDel(st, kind, y, m) {
    var ids = [];
    (st.users || []).forEach(function (u) {
        if (u.role !== 'member') return;
        var net = 0;
        (st.transactions || []).forEach(function (tx) {
            if (tx && tx.userId === u.id && inYM(tx, y, m) && txMatch(kind, tx)) net += Number(tx.amount) || 0;
        });
        if (net) u.balance = (Number(u.balance) || 0) - net;
    });
    st.transactions = (st.transactions || []).filter(function (tx) {
        var drop = tx && inYM(tx, y, m) && txMatch(kind, tx);
        if (drop && tx.id) ids.push(tx.id);
        return !drop;
    });
    if (B.mark && ids.length) B.mark(ids, y, m);
}
function catCounts(slice, y, m) {
    var inM = function (x) { return x && x.year === y && x.month === m; };
    var dxc = function (k) { return (window.__DXC || {})[k + mk(y, m)] || 0; };
    var out = {};
    Object.keys(MAINCAT).forEach(function (k) { out[k] = ((slice && slice[MAINCAT[k]]) || []).filter(inM).length; });
    ['foodreq', 'chat', 'owner', 'dismissed', 'presence', 'queue', 'meeting', 'fixed', 'announcement', 'urgent']
        .forEach(function (k) { out[k] = dxc(k); });
    var txs = ((slice && slice.transactions) || []).filter(function (x) { return inYM(x, y, m); });
    out.lg = txs.length;
    out.td = txs.filter(function (t) { return t.type === 'deposit'; }).length;
    out.tdAmt = txs.filter(function (t) { return t.type === 'deposit'; }).reduce(function (a, t) { return a + (Number(t.amount) || 0); }, 0);
    out.mn = txs.filter(function (t) { return t.type === 'deduct'; }).length;
    out.mnAmt = txs.filter(function (t) { return t.type === 'deduct'; }).reduce(function (a, t) { return a + Math.abs(Number(t.amount) || 0); }, 0);
    out.tc = txs.filter(function (t) { return txMatch('tc', t); }).length;
    out.tcAmt = Math.max(0, txs.filter(function (t) { return (Number(t.amount) || 0) < 0 && t.type !== 'deduct'; })
        .reduce(function (a, t) { return a + Math.abs(Number(t.amount) || 0); }, 0)
        - txs.filter(function (t) { return t.type === 'refund'; }).reduce(function (a, t) { return a + (Number(t.amount) || 0); }, 0));
    var main = 0;
    MONTHF.forEach(function (f) { main += ((slice && slice[f]) || []).filter(function (x) { return inYM(x, y, m); }).length; });
    var st0 = sharedState();
    var smsN = Math.max(dxc('sms'), ((st0 && st0.smsLogs) || []).filter(function (x) { return inYM(x, y, m); }).length);
    out.tr = totalFlag[mk(y, m)] ? 0 : main + smsN + dxc('call') + dxc('bazarlist') + dxc('foodmenu') + dxc('other');
    out.tm = out.tr > 0 ? 1 : 0;
    return out;
}
function preCat(kind, y, m) {
    var st = sharedState(); if (!st) return false;
    if (kind === 'lg' || kind === 'td' || kind === 'tc' || kind === 'mn') {
        reverseTxDel(st, kind, y, m);
        return true;
    }
    if (kind === 'tm' || kind === 'tr') {
        var ids = [];
        reverseTxDel(st, 'lg', y, m);
        MONTHF.forEach(function (f) {
            (st[f] || []).forEach(function (x) { if (x && x.id && inYM(x, y, m)) ids.push(x.id); });
            st[f] = (st[f] || []).filter(function (x) { return !inYM(x, y, m); });
        });
        (st.smsLogs || []).forEach(function (x) { if (x && x.id && inYM(x, y, m)) ids.push(x.id); });
        st.smsLogs = (st.smsLogs || []).filter(function (x) { return !inYM(x, y, m); });
        if (B.mark && ids.length) B.mark(ids, y, m);
        sharedDel(y, m);
        var dk = mk(y, m);
        if (st.ledgerHiddenAllByMonth) delete st.ledgerHiddenAllByMonth[dk];
        if (st.hiddenLedgerTxIdsByUserByMonth) delete st.hiddenLedgerTxIdsByUserByMonth[dk];
        if (st.purgedTotalsByMonth) delete st.purgedTotalsByMonth[dk];
        if (st.purgedMealCountsByMonth) delete st.purgedMealCountsByMonth[dk];
        totalFlag[dk] = 1;
        return false;
    }
    if (MAINCAT[kind]) {
        var f = MAINCAT[kind], ids = [];
        st[f] = (st[f] || []).filter(function (x) {
            var drop = x && x.year === y && x.month === m;
            if (drop && x.id) ids.push(x.id);
            return !drop;
        });
        if (B.mark && ids.length) B.mark(ids, y, m);
        return true;
    }
    var key = mk(y, m);
    if (kind === 'owner') st.ownerMessages = (st.ownerMessages || []).filter(function (x) { return !(x && inMk(x.sentAt, y, m)); });
    else if (kind === 'dismissed') st.dismissedNotifications = (st.dismissedNotifications || []).filter(function (x) { return String(x || '').indexOf(key) === -1; });
    else if (kind === 'meeting') { if (st.meeting && String(st.meeting.date || '').indexOf(key) === 0) { st.meeting = null; st.meetingDraft = null; } }
    else if (kind === 'fixed') fixedDel(st, y, m);
    else if (kind === 'announcement') { st.announcement = ''; st.announcementDraft = ''; }
    else if (kind === 'urgent') { st.urgentAnnouncement = ''; st.urgentAnnouncementDraft = ''; }
    else return false;
    setC(kind, y, m, 0); at[mk(y, m)] = 0;
    return true;
}
var atAll = 0, busyAll = 0;
function shallow(url) {
    return fetch(url + '?shallow=true').then(function (r) {
        if (!r.ok) throw new Error('rtdb');
        return r.json();
    });
}
function histAll(kind) {
    var node = kind === 'call' ? 'calllogs' : 'smslogs';
    return shallow(B.rtdb + '/' + node + '.json').then(function (d) {
        var months = Object.keys(d || {}).filter(function (k) { return /^\d{4}-\d{2}$/.test(k); });
        return Promise.all(months.map(function (k) {
            return shallow(B.rtdb + '/' + node + '/' + k + '.json')
                .then(function (x) { return Object.keys(x || {}).length; });
        })).then(function (ns) {
            return { n: ns.reduce(function (a, b) { return a + b; }, 0), months: months };
        });
    });
}
function monthsOfDates(dates) {
    var set = {};
    (dates || []).forEach(function (x) { if (/^\d{4}-\d{2}-\d{2}/.test(x)) set[x.slice(0, 7)] = 1; });
    return Object.keys(set);
}
function countsAll() {
    if (busyAll || (atAll && Date.now() - atAll < 15000)) return;
    busyAll = 1; atAll = Date.now();
    var jobs = [
        ['smsAll', histAll('sms')],
        ['callAll', histAll('call')],
        ['bazarlistAll', docData('bazarlist').then(function (d) {
            return { n: bazarCount(d, null), months: monthsOfDates(Object.keys((d && d.lists) || {})) };
        })],
        ['foodmenuAll', docData('foodmenu').then(function (d) {
            var dates = menuDates(d, null);
            return { n: dates.length, months: monthsOfDates(dates) };
        })],
        ['otherAll', otherCount(null)]
    ];
    var left = jobs.length, changed = false, monthSet = {}, monthChanged = false;
    jobs.forEach(function (j) {
        j[1].then(function (v) {
            if (window.__DXC[j[0]] !== v.n) { window.__DXC[j[0]] = v.n; changed = true; }
            if (v.parts) Object.keys(v.parts).forEach(function (k) {
                if (window.__DXC[k + 'All'] !== v.parts[k]) { window.__DXC[k + 'All'] = v.parts[k]; changed = true; }
            });
            (v.months || []).forEach(function (k) { monthSet[k] = 1; });
        }).catch(function () {}).then(function () {
            if (--left) return;
            busyAll = 0;
            var months = Object.keys(monthSet).sort();
            if (JSON.stringify(window.__DXC.extraMonths || []) !== JSON.stringify(months)) {
                window.__DXC.extraMonths = months; monthChanged = true;
            }
            if ((changed || monthChanged) && B.tab && B.tab() === 'deletehistory' && B.render) B.render();
        });
    });
}
function check(y, m) {
    var jobs = y == null
        ? [histAll('sms'), histAll('call'), docData('bazarlist'), docData('foodmenu'), chatKeys(), getJson(B.rtdb + '/presence.json')]
        : [histCount('sms', y, m), histCount('call', y, m), docData('bazarlist'), docData('foodmenu'), chatKeys(), getJson(B.rtdb + '/presence.json')];
    return Promise.all(jobs).then(function () { return true; });
}
function months() {
    var db = B.cloudDb && B.cloudDb();
    if (!db) return Promise.resolve({ keys: [], ids: {} });
    return db.collection('messApp').get().then(function (snap) {
        var out = [], ids = {};
        snap.forEach(function (doc) {
            if (!/^\d{4}-\d{2}$/.test(doc.id)) return;
            out.push(doc.id);
            try {
                var raw = doc.data(), d = raw && typeof raw.data === 'string' ? JSON.parse(raw.data) : null, list = [];
                if (d) Object.keys(d).forEach(function (k) {
                    if (Array.isArray(d[k])) d[k].forEach(function (it) { if (it && it.id) list.push(String(it.id)); });
                });
                if (list.length) ids[doc.id] = list;
            } catch (e) {}
        });
        return { keys: out, ids: ids };
    }).catch(function () { return { keys: [], ids: {} }; });
}

function filterChatDoc(id, d, y, m, removedIds) {
    if (!d || typeof d !== 'object') return d;
    if (Array.isArray(d.msgs)) {
        d.msgs = d.msgs.filter(function (x) {
            var drop = x && inMk(x.ts, y, m);
            if (drop && x.id && (x.voice || x.photo)) removedIds.push(x.id);
            return !drop;
        });
        if (!d.msgs.length) d.seen = {};
        d.legacyMerged = 1;
    }
    if (d.threads) Object.keys(d.threads).forEach(function (k) { if (inMk(d.threads[k] && d.threads[k].ts, y, m)) delete d.threads[k]; });
    if (Array.isArray(d.items)) d.items = d.items.filter(function (x) { return !(x && inMk(x.ts, y, m)); });
    if (id === 'grouptyping' || id === 'chatpresence') Object.keys(d).forEach(function (k) { var t = Math.abs(typeof d[k] === 'number' ? d[k] : (d[k] && d[k].ts) || 0); if (inMk(t, y, m)) delete d[k]; });
    return d;
}
function legacyDocs() {
    var db = B.cloudDb && B.cloudDb();
    if (!db) return Promise.reject(new Error('cloud'));
    return db.collection('messApp').get().then(function (snap) {
        var out = [];
        snap.forEach(function (doc) { out.push(doc.id); });
        return out;
    });
}
function legacyDelMonth(y, m, removedIds) {
    var db = B.cloudDb && B.cloudDb();
    return legacyDocs().then(function (ids) {
        var jobs = ids.filter(isChatDoc).map(function (id) {
            return db.runTransaction(function (tx) {
                var ref = B.cloudRef(id);
                return tx.get(ref).then(function (snap) {
                    var raw = snap && snap.exists ? snap.data() : null;
                    var d = parseData(raw);
                    if (!d) return;
                    filterChatDoc(id, d, y, m, removedIds);
                    tx.set(ref, { data: JSON.stringify(d), updatedAt: Date.now() });
                });
            });
        });
        return Promise.all(jobs);
    });
}
function mediaDel(ids) {
    var jobs = [];
    (ids || []).forEach(function (id) {
        ['gv-', 'gp-', 'gt-'].forEach(function (pre) {
            jobs.push(delJson(chatUrl(pre + id)).catch(function () {}));
            if (B.cloudRef) jobs.push(B.cloudRef(pre + id).delete().catch(function () {}));
        });
    });
    return Promise.all(jobs);
}
function chatDelMonth(y, m) {
    var removedIds = [];
    return chatKeys().then(function (keys) {
        var ids = keys.filter(isChatDoc);
        return Promise.all(ids.map(function (id) {
            return getJson(chatUrl(id)).then(function (raw) {
                var d = parseData(raw);
                if (!d) return;
                filterChatDoc(id, d, y, m, removedIds);
                return putJson(chatUrl(id), { data: JSON.stringify(d), updatedAt: Date.now() });
            });
        }));
    }).then(function () { return legacyDelMonth(y, m, removedIds); })
      .then(function () { return mediaDel(removedIds); });
}
function queueDel(y, m) {
    return Promise.all([getJson(B.rtdb + '/chat/manualqueue.json'), getJson(B.rtdb + '/chat/manualresult.json')]).then(function (ds) {
        var jobs = [];
        Object.keys(ds[0] || {}).forEach(function (k) { var e = ds[0][k] || {}; if (inMk(e.sendAt || e.createdAt, y, m)) jobs.push(delJson(B.rtdb + '/chat/manualqueue/' + encodeURIComponent(k) + '.json')); });
        Object.keys(ds[1] || {}).forEach(function (k) { var e = ds[1][k] || {}; if (inMk(e.ts, y, m)) jobs.push(delJson(B.rtdb + '/chat/manualresult/' + encodeURIComponent(k) + '.json')); });
        return Promise.all(jobs);
    });
}
function presenceDel(y, m) {
    if (y == null) return delJson(B.rtdb + '/presence.json');
    return getJson(B.rtdb + '/presence.json').then(function (d) {
        var jobs = Object.keys(d || {}).filter(function (k) { var t = typeof d[k] === 'number' ? d[k] : (d[k] && (d[k].ts || d[k].lastSeen)); return inMk(t, y, m); })
            .map(function (k) { return delJson(B.rtdb + '/presence/' + encodeURIComponent(k) + '.json'); });
        return Promise.all(jobs);
    });
}
function clearLocal(y, m) {
    try {
        if (y == null) { localStorage.removeItem('gcCache598'); localStorage.removeItem('manualResultPendingV1'); }
        else {
            var c = JSON.parse(localStorage.getItem('gcCache598') || 'null');
            if (c && Array.isArray(c.msgs)) { c.msgs = c.msgs.filter(function (x) { return !(x && inMk(x.ts, y, m)); }); localStorage.setItem('gcCache598', JSON.stringify(c)); }
        }
    } catch (e) {}
}
function flagDel(y, m) {
    return putJson(B.rtdb + '/chat/historydelete.json', { at: Date.now(), month: y == null ? null : mk(y, m) });
}
function extraDelMonth(y, m) {
    return flagDel(y, m)
        .then(function () { return queueDel(y, m); })
        .then(function () { return chatDelMonth(y, m); })
        .then(function () { return presenceDel(y, m); })
        .then(function () { clearLocal(y, m); setC('other', y, m, 0); });
}
function extraDelAll() {
    return flagDel(null)
        .then(function () { return chatKeys(); })
        .then(function (keys) {
            var keep = { smsbalance: 1, historydelete: 1 };
            return Promise.all(keys.filter(function (k) { return !keep[k]; }).map(function (k) { return delJson(chatUrl(k)); }));
        })
        .then(function () { return presenceDel(null); })
        .then(function () {
            return legacyDocs().then(function (ids) {
                var jobs = ids.filter(function (id) {
                    return isChatDoc(id) || id === 'main-backup-2026-12-10' || /^(gv|gp|gt)-/.test(id);
                }).map(function (id) { return B.cloudRef(id).delete(); });
                return Promise.all(jobs);
            });
        })
        .then(function () {
            clearLocal(null);
            window.__DXC.otherAll = 0;
            Object.keys(window.__DXC).forEach(function (k) { if (k.indexOf('other20') === 0) window.__DXC[k] = 0; });
        });
}
function delMonth(y, m) {
    return del('sms', y, m)
        .then(function () { return del('call', y, m); })
        .then(function () { return del('bazarlist', y, m); })
        .then(function () { return del('foodmenu', y, m); })
        .then(function () { return extraDelMonth(y, m); })
        .then(function () { atAll = 0; countsAll(); });
}
function delHistAll(kind) {
    var url = B.rtdb + '/' + (kind === 'call' ? 'calllogs' : 'smslogs') + '.json';
    return fetch(url, { method: 'DELETE' }).then(function (r) {
        if (!r.ok) throw new Error('rtdb');
        return fetch(url);
    }).then(function (r) { return r.json(); }).then(function (d) {
        if (d && Object.keys(d).length) throw new Error('rtdb not empty');
        window.__DXC[kind + 'All'] = 0;
        Object.keys(window.__DXC).forEach(function (k) {
            if (k.indexOf(kind + '20') === 0) window.__DXC[k] = 0;
        });
    });
}
function delAll() {
    return delHistAll('sms')
        .then(function () { return delHistAll('call'); })
        .then(function () {
            return delDoc('bazarlist', function (d) {
                var n = Object.keys(d.lists || {}).length;
                d.lists = {};
                return n;
            }, true);
        })
        .then(function () {
            window.__DXC.bazarlistAll = 0;
            dropCache('bazarListStore', '');
            if (window.BAZARLIST && window.BAZARLIST.dropMonth) window.BAZARLIST.dropMonth('');
            return delDoc('foodmenu', function (d) {
                var n = 0;
                ['menus', 'confirmedMenus', 'memberMenus'].forEach(function (k) {
                    n += Object.keys(d[k] || {}).length;
                    d[k] = {};
                });
                d.requests = [];
                return n;
            }, false);
        })
        .then(function () {
            window.__DXC.foodmenuAll = 0;
            window.__DXC.extraMonths = [];
            Object.keys(window.__DXC).forEach(function (k) {
                if (/^(bazarlist|foodmenu)20/.test(k)) window.__DXC[k] = 0;
            });
            at = {}; atAll = 0;
            dropCache('foodMenuStore', '');
            if (window.FOODMENU && window.FOODMENU.dropMonth) window.FOODMENU.dropMonth('');
            if (B.clearAll) B.clearAll();
        })
        .then(function () { return extraDelAll(); });
}

function chips(stats, key) {
    var all = key == null;
    /* fix803: দুই বক্সেই হুবহু একই চিপ ও একই নাম, এক লাইনে ৩টা করে;
       SMS ব্যালেন্স বক্সের মতো বামে হালকা রঙে নাম, ডানে সাদায় সংখ্যা।
       শুধু রঙ আলাদা: মাসেরটা কমলা, সব মাসেরটা লাল।
       কালার বক্স সবগুলোতে একই মাপ: সবচেয়ে বড় লেখা 'ON/OFF পছন্দ'
       9.5px bold-এ 61.3px, বামে 8px ফাঁক + লেখার শেষে একটু ফাঁক = 73px
       নির্দিষ্ট; বাকি সাদা অংশও তাই সব চিপে একই মাপের থাকে। */
    var c = all ? ['#FEE2E2', '#FECACA', '#DC2626'] : ['#FFEDD5', '#FED7AA', '#EA580C'];
    function pc(name) { return (window.__DXC || {})[name + (all ? 'All' : key)] || 0; }
    var items = [
        ['মোট মাস', all ? stats.monthCount : 1],
        ['মোট রেকর্ড', stats.totalEntries],
        ['মিল', stats.mealCount], ['বাজারের ডেট', stats.bazarScheduleCount],
        ['দৈনিক বাজার', stats.dailyBazarCount], ['জমা-খরচ', stats.txCount],
        ['মোট জমা', '৳' + stats.totalDeposits], ['কাটা/খরচ', '৳' + stats.totalCharges],
        ['মাইনাস', '৳' + (stats.deductTotal || 0)],
        ['অন্যান্য বিল', stats.otherBillCount], ['জরিমানা', stats.fineCount],
        ['গ্যাস ক্রয়', stats.gasCount], ['অন্যান্য খরচ', stats.otherExpenseCount],
        ['মিল সংগ্রহ', stats.mealCollectionCount || 0], ['মান ভোট', stats.voteCount || 0],
        ['ON/OFF পছন্দ', stats.choiceCount || 0], ['অতিরিক্ত মিল', stats.extraMealCount || 0],
        ['সংশোধনী', stats.correctionCount || 0],
        ['SMS হিস্ট্রি', stats.smsCount || 0], ['কল হিস্ট্রি', stats.callCount || 0],
        ['বাজার তালিকা', stats.bazarListCount || 0], ['খাবার মেনু', stats.foodMenuCount || 0],
        ['রিকোয়েস্ট', pc('foodreq')], ['আলাপ চ্যাট', pc('chat')],
        ['পাঠানো মেসেজ', pc('owner')], ['নোটিফিকেশন', pc('dismissed')],
        ['অনলাইন', pc('presence')], ['পেন্ডিং অর্ডার', pc('queue')],
        ['মিটিং ডেট', pc('meeting')], ['ফিক্সড ডেট', pc('fixed')],
        ['ঘোষণা', pc('announcement')], ['জরুরি', pc('urgent')]
    ];
    var h = 24, nf = '9.5px', vf = '10px';
    return '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:100%">' + items.map(function (it) {
        return '<span style="display:flex;align-items:stretch;height:' + h + 'px;border:1px solid ' + c[1] + ';border-radius:999px;overflow:hidden;background:#FFFFFF;white-space:nowrap">'
            + '<span style="flex:none;width:73px;box-sizing:border-box;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;padding:0 2px 0 8px;background:' + c[0] + ';color:#334155;font-size:' + nf + ';font-weight:700">' + it[0] + '</span>'
            + '<span style="flex:1;min-width:0;display:flex;align-items:center;justify-content:center;padding:0 1px;color:' + c[2] + ';font-size:' + vf + ';font-weight:800">' + (it[1] == null ? 0 : it[1]) + '</span></span>';
    }).join('') + '</div>';
}
function factoryExtra() {
    return flagDel(null)
        .then(function () { return delHistAll('sms'); })
        .then(function () { return delHistAll('call'); })
        .then(function () { return chatKeys(); })
        .then(function (keys) {
            return Promise.all(keys.filter(function (k) { return k !== 'historydelete'; })
                .map(function (k) { return delJson(chatUrl(k)); }));
        })
        .then(function () { return presenceDel(null); })
        .then(function () {
            return legacyDocs().then(function (ids) {
                var jobs = ids.filter(function (id) {
                    return isChatDoc(id) || id === 'main-backup-2026-12-10' || /^(gv|gp|gt)-/.test(id)
                        || id === 'bazarlist' || id === 'foodmenu';
                }).map(function (id) { return B.cloudRef(id).delete(); });
                return Promise.all(jobs);
            });
        })
        .then(function () {
            clearLocal(null);
            try { localStorage.removeItem('bazarListStore'); localStorage.removeItem('foodMenuStore'); } catch (e) {}
            if (window.BAZARLIST && window.BAZARLIST.dropMonth) window.BAZARLIST.dropMonth('');
            if (window.FOODMENU && window.FOODMENU.dropMonth) window.FOODMENU.dropMonth('');
            if (B.clearAll) B.clearAll();
            Object.keys(window.__DXC).forEach(function (k) {
                window.__DXC[k] = k === 'extraMonths' ? [] : 0;
            });
            at = {}; atAll = 0;
        });
}
window.DELEXTRA = { counts: counts, del: del, check: check, months: months, delMonth: delMonth, delAll: delAll, countsAll: countsAll, sharedDel: sharedDel, chips: chips, factoryExtra: factoryExtra, catMeta: catMeta, catCounts: catCounts, preCat: preCat, _test: { bazarCount: bazarCount, menuDates: menuDates, monthsOfDates: monthsOfDates, tsMk: tsMk, inMk: inMk, filterChatDoc: filterChatDoc, sharedCount: sharedCount, sharedParts: sharedParts, reqCount: reqCount, catMeta: catMeta, catCounts: catCounts, preCat: preCat, txMatch: txMatch, totalFlag: totalFlag } };
})();
