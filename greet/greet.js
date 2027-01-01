// fix875: special-day greeting popup (sample225). Once per day per member on
// first app entry; all days from the approved list. Loaded lazily from index;
// bridge window.__GR supplies user/today/hijri/modal helpers from the app.
(function () {
    var B = window.__GR;
    if (!B) return;
    // [emoji, greeting, wish] — Gregorian + Bengali fixed dates (MM-DD)
    var FIXED = {
        '01-01': ['🎉', 'Happy New Year {Y}', 'নতুন বছরের শুভেচ্ছা'],
        '02-14': [['❤️', 'ভালোবাসা দিবস', 'ভালোবাসা দিবসের শুভেচ্ছা'],
                  ['🌼', 'পহেলা ফাল্গুন', 'বসন্তের প্রথম দিনের শুভেচ্ছা']],
        '02-21': ['🌺', 'আন্তর্জাতিক মাতৃভাষা দিবস', 'ভাষা শহিদদের প্রতি গভীর শ্রদ্ধা'],
        '03-08': ['🌷', 'আন্তর্জাতিক নারী দিবস', 'নারী দিবসের শুভেচ্ছা'],
        '03-17': ['🎂', 'বঙ্গবন্ধুর জন্মদিন ও জাতীয় শিশু দিবস', 'শ্রদ্ধা ও শুভেচ্ছা'],
        '03-26': ['🇧🇩', 'স্বাধীনতা দিবস', 'স্বাধীনতা দিবসের শুভেচ্ছা'],
        '04-14': ['🌸', 'শুভ নববর্ষ', 'পহেলা বৈশাখের শুভেচ্ছা'],
        '05-01': ['⚒️', 'মে দিবস', 'শ্রমিক দিবসের শুভেচ্ছা'],
        '06-15': ['🌧️', 'বর্ষার প্রথম দিন', 'পহেলা আষাঢ়ের শুভেচ্ছা'],
        '08-15': ['🕯️', 'জাতীয় শোক দিবস', 'শ্রদ্ধার সঙ্গে স্মরণ করছি'],
        '12-16': ['🇧🇩', 'বিজয় দিবস', 'বিজয় দিবসের শুভেচ্ছা'],
        '12-25': ['🎄', 'বড়দিন', 'বড়দিনের শুভেচ্ছা'],
        '12-31': ['🌅', 'বছরের শেষ দিন', 'আগামী বছর হোক সুন্দর ও সফল']
    };
    // Hijri dates (month-day) via the app's existing hijriDate()
    var HIJRI = {
        '9-1': ['🌙', 'পবিত্র রমজান শুরু', 'রমজানের শুভেচ্ছা'],
        '9-27': ['✨', 'লাইলাতুল কদর', 'পবিত্র লাইলাতুল কদরের শুভেচ্ছা'],
        '10-1': ['🌙', 'ঈদ মোবারক', 'আপনাকে ও আপনার পরিবারকে ঈদের শুভেচ্ছা'],
        '12-9': ['🤲', 'আরাফার দিন', 'পবিত্র আরাফার দিনের শুভেচ্ছা'],
        '12-10': ['🌙', 'ঈদ মোবারক', 'আপনাকে ও আপনার পরিবারকে ঈদুল আজহার শুভেচ্ছা'],
        '1-1': ['🌙', 'হিজরি নববর্ষ', 'হিজরি নববর্ষের শুভেচ্ছা'],
        '1-10': ['🤲', 'আশুরা', 'পবিত্র আশুরার শুভেচ্ছা'],
        '3-12': ['🌙', 'ঈদে মিলাদুন্নবী', 'ঈদে মিলাদুন্নবীর শুভেচ্ছা'],
        '7-27': ['✨', 'শবে মেরাজ', 'পবিত্র শবে মেরাজের শুভেচ্ছা'],
        '8-15': ['🌙', 'শবে বরাত', 'পবিত্র শবে বরাতের শুভেচ্ছা']
    };
    function forDate(date) {
        var out = [];
        var mm = String(date.getMonth() + 1).padStart(2, '0');
        var dd = String(date.getDate()).padStart(2, '0');
        var f = FIXED[mm + '-' + dd];
        if (f) {
            if (Array.isArray(f[0])) out = out.concat(f);
            else out.push(f);
        }
        try {
            var h = B.h(date);
            var hg = HIJRI[h.m + '-' + h.d];
            if (hg) out.push(hg);
        } catch (e) {}
        return out.map(function (g) {
            return [g[0], g[1].replace('{Y}', B.b(date.getFullYear())), g[2]];
        });
    }
    var KEY = 'mess_greet_v1';
    function seenHas(full) {
        try {
            var arr = JSON.parse(localStorage.getItem(KEY) || '[]');
            return Array.isArray(arr) && arr.indexOf(full) > -1;
        } catch (e) { return false; }
    }
    function markSeen(full) {
        try {
            var arr = [];
            try { arr = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { arr = []; }
            if (!Array.isArray(arr)) arr = [];
            if (arr.indexOf(full) < 0) arr.push(full);
            localStorage.setItem(KEY, JSON.stringify(arr.slice(-60)));
        } catch (e) {}
    }
    var showing = false;
    function html(list) {
        var multi = list.length > 1;
        var blocks = list.map(function (g, i) {
            return (i ? '<div style="height:1px;background:#E5E7EB;margin:18px 6px"></div>' : '') +
                '<div style="font-size:' + (multi ? 42 : 54) + 'px;line-height:1.15">' + g[0] + '</div>' +
                '<h3 style="font-size:' + (multi ? 23 : 27) + 'px;font-weight:800;color:#0F172A;line-height:1.3;margin:8px 0 0">' + B.e(g[1]) + '</h3>' +
                '<p style="font-size:14px;font-weight:700;color:#64748B;margin:8px 0 0">' + B.e(g[2]) + '</p>';
        }).join('');
        return '<div data-greet-popup="1" style="padding:28px 22px;text-align:center">' +
            '<div style="font-size:13px;font-weight:800;color:#059669;margin-bottom:12px">আল-রশিদ ছাত্রাবাস</div>' +
            blocks +
            '<button type="button" onclick="GREET.dismiss()" style="width:100%;height:46px;margin-top:22px;border:none;border-radius:14px;background:#0F172A;color:#fff;font-size:16px;font-weight:800;cursor:pointer">ঠিক আছে</button>' +
            '</div>';
    }
    function check() {
        try {
            if (showing || window.__spl || document.hidden) return;
            if (B.sheet() || B.gate() || B.busy()) return;
            var user = B.u();
            if (!user || !user.id) return;
            var root = document.getElementById('modal-root');
            if (!root || !root.classList.contains('hidden')) return;
            var ae = document.activeElement;
            if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT')) return;
            var today = B.t();
            var full = user.id + '|' + today;
            if (seenHas(full)) return;
            var list = forDate(new Date());
            if (!list.length) return;
            showing = true;
            markSeen(full);
            B.o(html(list)); // openModal plays the popup sound on real arrival
            root.onclick = null; // dismiss only via ঠিক আছে, like entry popups
        } catch (e) { showing = false; }
    }
    window.GREET = {
        dismiss: function () { showing = false; B.c(); },
        check: check,
        forDate: forDate,
        html: html
    };
    setTimeout(check, 900);
    setInterval(check, 4000);
    document.addEventListener('visibilitychange', function () {
        if (!document.hidden) setTimeout(check, 600);
    });
})();
