/* fix794: মাস/সব মাস ডিলিটে SMS/কল হিস্ট্রি, বাজার তালিকা ও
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
        ['foodmenu', docData('foodmenu').then(function (d) { return menuDates(d, y, m).length; })]
    ];
    var left = jobs.length, changed = false, failed = false;
    jobs.forEach(function (j) {
        j[1].then(function (v) { if (setC(j[0], y, m, v)) changed = true; })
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
        return n;
    }, false).then(function () {
        setC('foodmenu', y, m, 0); at[mk(y, m)] = 0;
        dropCache('foodMenuStore', p);
        if (window.FOODMENU && window.FOODMENU.dropMonth) window.FOODMENU.dropMonth(p);
    });
}
function del(kind, y, m) {
    var p;
    if (kind === 'sms' || kind === 'call') p = delHist(kind, y, m);
    else if (kind === 'bazarlist') p = delBazar(y, m);
    else if (kind === 'foodmenu') p = delMenu(y, m);
    else return Promise.reject(new Error('kind'));
    return p.catch(function (e) { at[mk(y, m)] = 0; throw e; });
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
        })]
    ];
    var left = jobs.length, changed = false, monthSet = {}, monthChanged = false;
    jobs.forEach(function (j) {
        j[1].then(function (v) {
            if (window.__DXC[j[0]] !== v.n) { window.__DXC[j[0]] = v.n; changed = true; }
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
        ? [histAll('sms'), histAll('call'), docData('bazarlist'), docData('foodmenu')]
        : [histCount('sms', y, m), histCount('call', y, m), docData('bazarlist'), docData('foodmenu')];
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
function delMonth(y, m) {
    return del('sms', y, m)
        .then(function () { return del('call', y, m); })
        .then(function () { return del('bazarlist', y, m); })
        .then(function () { return del('foodmenu', y, m); })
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
        });
}
window.DELEXTRA = { counts: counts, del: del, check: check, months: months, delMonth: delMonth, delAll: delAll, countsAll: countsAll, _test: { bazarCount: bazarCount, menuDates: menuDates, monthsOfDates: monthsOfDates } };
})();
