/* fix880: মিল এন্ট্রি পেজে মাস/সাল আলাদা বক্স (২৩০ নমুনা)
 * + মেইন অ্যাডমিনের ডিফল্ট মিল রেট পপআপ।
 * মাস/সাল বদলালে index-এর selectMonth/selectYear চলে —
 * ওই মাসের তারিখের কার্ড নিচে আসে, হিসাব বদলায় না।
 * ডিফল্ট রেট state.mealDefaultRates-এ সেভ হয়; নতুন
 * তারিখের এন্ট্রিতে ওই রেট আসে, পুরনো তারিখ অপরিবর্তিত। */
(function () {
  'use strict';
  function ctx() { return window.__ME || {}; }
  function st() { return ctx().state || {}; }
  var SLOTS = [['lunch', 'দুপুরের রেট', 50], ['dinner', 'রাতের রেট', 50], ['morning', 'সকালের রেট', 10]];

  function yearOptions() {
    var cur = new Date().getFullYear();
    var years = {};
    years[cur] = true;
    years[st().selectedYear] = true;
    (st().monthsIndex || []).forEach(function (k) {
      var y = Number(String(k).slice(0, 4));
      if (y && y <= cur) years[y] = true;
    });
    return Object.keys(years).map(Number).filter(function (y) { return y <= cur; })
      .sort(function (a, b) { return b - a; });
  }

  function selBox(id, label, padLeft, optionsHtml) {
    return '<span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:11px;font-weight:700;color:#059669;pointer-events:none">' + label + '</span>'
      + '<select id="' + id + '" style="width:100%;height:42px;box-sizing:border-box;border:1.5px solid #059669;border-radius:14px;background:#ECFDF5'
      + ';padding:0 30px 0 ' + padLeft + 'px;font-size:15px;font-weight:800;color:#065F46'
      + ';appearance:none;-webkit-appearance:none;outline:none;cursor:pointer">'
      + optionsHtml + '</select>'
      + '<span style="position:absolute;right:11px;top:50%;transform:translateY(-50%);font-size:12px;font-weight:800;color:#065F46;pointer-events:none">▾</span>';
  }

  function headerHtml() {
    /* fix881: সাব-অ্যাডমিনের পেজ fix880-এর আগের মতো —
     * মাস/সাল বক্স ও নোট শুধু মেইন অ্যাডমিনের। */
    if (!(ctx().main && ctx().main())) {
      return '<div class="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5">'
        + '<h2 class="font-extrabold text-slate-900 text-base">মিল ও গেস্ট মিল এন্ট্রি</h2>'
        + '<p class="text-xs text-slate-500">তারিখ অনুযায়ী মিল এন্ট্রি দিন বা এডিট করুন</p></div>';
    }
    var s = st();
    var months = ctx().months || [];
    var monthOpts = months.map(function (name, i) {
      return '<option value="' + i + '"' + (i === s.selectedMonth ? ' selected' : '') + '>' + name + '</option>';
    }).join('');
    var yearOpts = yearOptions().map(function (y) {
      return '<option value="' + y + '"' + (y === s.selectedYear ? ' selected' : '') + '>' + y + '</option>';
    }).join('');
    setTimeout(bindHeader, 0);
    return '<div class="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5">'
      + '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">'
      + '<div style="flex:1;min-width:0"><h2 class="font-extrabold text-slate-900 text-base">মিল ও গেস্ট মিল এন্ট্রি</h2>'
      + '<p class="text-xs text-slate-500">তারিখ অনুযায়ী মিল এন্ট্রি দিন বা এডিট করুন</p></div>'
      + (ctx().main && ctx().main()
        ? '<button type="button" id="mealDefRateBtn" style="flex:none;border:1.5px solid #059669;background:#FFFFFF;color:#047857;border-radius:9999px;padding:7px 16px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap">ডিফল্ট রেট</button>'
        : '')
      + '</div>'
      + '<div style="display:flex;gap:8px;margin-top:14px">'
      + '<div style="position:relative;flex:1.55;min-width:0">' + selBox('mealEntryMonth', 'মাস', 42, monthOpts) + '</div>'
      + '<div style="position:relative;flex:1;min-width:0">' + selBox('mealEntryYear', 'সাল', 38, yearOpts) + '</div>'
      + '</div>'
      + '<div style="font-size:11.5px;color:#475569;margin-top:8px;line-height:1.6">মাস/সাল বদলালে ওই মাসের তারিখগুলো নিচে আসবে। নতুন সাল এলে সালের বক্সে automatic চলে আসবে।</div>'
      + '</div>';
  }

  function bindHeader() {
    var m = document.getElementById('mealEntryMonth');
    var y = document.getElementById('mealEntryYear');
    var b = document.getElementById('mealDefRateBtn');
    if (m && !m.dataset.meBound) { m.dataset.meBound = '1'; m.onchange = function () { if (ctx().selM) ctx().selM(Number(m.value)); }; }
    if (y && !y.dataset.meBound) { y.dataset.meBound = '1'; y.onchange = function () { if (ctx().selY) ctx().selY(Number(y.value)); }; }
    if (b && !b.dataset.meBound) { b.dataset.meBound = '1'; b.onclick = openRatePopup; }
  }
  if (window.MutationObserver && document.body) {
    new MutationObserver(bindHeader).observe(document.body, { childList: true, subtree: true });
  }

  function defRate(sk, fallback) {
    var r = st().mealDefaultRates;
    return r && Number(r[sk]) > 0 ? Number(r[sk]) : fallback;
  }

  function closeRatePopup() {
    var el = document.getElementById('mealDefRateOverlay');
    if (el) el.remove();
  }

  function openRatePopup() {
    if (!(ctx().main && ctx().main())) {
      if (ctx().toast) ctx().toast('দুঃখিত, ডিফল্ট মিল রেট বদলানোর অনুমতি শুধুমাত্র মেইন অ্যাডমিনের আছে।', 'error');
      return;
    }
    closeRatePopup();
    var inputs = SLOTS.map(function (x) {
      return '<div><label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:6px">' + x[1] + '</label>'
        + '<div style="position:relative"><span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-weight:700;color:#64748B;font-size:14px">৳</span>'
        + '<input type="number" min="1" id="mealDefRate-' + x[0] + '" value="' + defRate(x[0], x[2]) + '"'
        + ' style="width:100%;box-sizing:border-box;padding:10px 8px 10px 28px;border-radius:16px;border:1px solid #CBD5E1;outline:none;font-size:14px;font-weight:800;color:#0F172A"></div></div>';
    }).join('');
    var overlay = document.createElement('div');
    overlay.id = 'mealDefRateOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box';
    overlay.innerHTML = '<div style="width:100%;max-width:440px;background:#FFFFFF;border-radius:24px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.25)">'
      + '<div style="background:#D1FAE5;padding:14px 20px"><h3 style="margin:0;font-size:16px;font-weight:800;color:#065F46">ডিফল্ট মিল রেট</h3></div>'
      + '<div style="padding:18px 20px 20px">'
      + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">' + inputs + '</div>'
      + '<div style="font-size:12.5px;color:#475569;line-height:1.7;margin-top:14px">নতুন তারিখের মিলে এই রেটই ডিফল্ট আসবে। পুরনো তারিখের রেট বদলাবে না।</div>'
      + '<div style="font-size:12.5px;font-weight:700;color:#DC2626;line-height:1.7;margin-top:4px">শুধু মেইন অ্যাডমিন বদলাতে পারবে — সাব-অ্যাডমিন/মেম্বার নয়।</div>'
      + '<div style="display:flex;gap:10px;margin-top:18px">'
      + '<button type="button" id="mealDefRateCancel" style="flex:1;padding:12px;border-radius:16px;border:1px solid #CBD5E1;background:#FFFFFF;color:#334155;font-size:14px;font-weight:800;cursor:pointer">বাতিল</button>'
      + '<button type="button" id="mealDefRateSave" style="flex:1;padding:12px;border-radius:16px;border:none;background:#059669;color:#FFFFFF;font-size:14px;font-weight:800;cursor:pointer">সেভ করুন</button>'
      + '</div></div></div>';
    document.body.appendChild(overlay);
    overlay.onclick = function (ev) { if (ev.target === overlay) closeRatePopup(); };
    document.getElementById('mealDefRateCancel').onclick = closeRatePopup;
    document.getElementById('mealDefRateSave').onclick = saveRates;
  }

  function saveRates() {
    if (!(ctx().main && ctx().main())) {
      if (ctx().toast) ctx().toast('দুঃখিত, ডিফল্ট মিল রেট বদলানোর অনুমতি শুধুমাত্র মেইন অ্যাডমিনের আছে।', 'error');
      closeRatePopup();
      return;
    }
    var rates = {};
    for (var i = 0; i < SLOTS.length; i++) {
      var el = document.getElementById('mealDefRate-' + SLOTS[i][0]);
      var v = el ? Number(el.value) : NaN;
      if (!(v > 0)) {
        if (ctx().toast) ctx().toast(SLOTS[i][1] + ' সঠিকভাবে লিখুন।', 'error');
        return;
      }
      rates[SLOTS[i][0]] = v;
    }
    st().mealDefaultRates = rates;
    if (ctx().save) ctx().save();
    closeRatePopup();
    if (ctx().toast) ctx().toast('ডিফল্ট মিল রেট সেভ হয়েছে।', 'success');
    if (ctx().render) ctx().render();
  }

  window.MEALENTRY = { headerHtml: headerHtml, openRatePopup: openRatePopup };
})();
