// fix889: phone back button (food menu history page step).
// A snapshot of the current view (page + sub-tab/detail + overlay step)
// is polled; each change pushes a history step, phone back restores the
// previous snapshot. Popups/sheets/print/select/side-menu are layers:
// back closes the top layer first, page stays. In-app ফিরুন buttons keep
// working: returning to the previous view consumes its step instead of
// stacking a new one. Home has no step above it, so back there exits.
// Chat owns its own history entry (group/inbox/DM/select inside it);
// back-nav stands down while the chat page is open and chat returns to
// the previous page itself. Scan/sheet links keep exiting on back.
(function () {
    if (window.__bn) return;
    try { if (typeof isSheetEntry === 'function' && isSheetEntry()) return; } catch (e) {}
    try { if (/[?&]scan=1/.test(location.search)) return; } catch (e) {}
    var stack = [], idx = 0, fromPop = false, suppress = 0, lastSig = '', lastLayers = {}, tvOpen = false, started = false, pendingConsumeUntil = 0, pendingHome = false;
    function g(name) { try { return eval(name); } catch (e) { return undefined; } }
    function setG(name, v) { try { eval(name + ' = ' + JSON.stringify(v)); } catch (e) {} }
    function gate() {
        try {
            var u = getCurrentUser();
            return !u || isAccessBlocked(u) ||
                (isAdminEntry() && isOriginalMainAdmin(u) && !!state.adminPasswordHash && !isAdminPanelUnlocked());
        } catch (e) { return true; }
    }
    function el(id) { return document.getElementById(id); }
    function manualStep() {
        var m = el('manualSmsCallPage');
        if (!m || m.style.display === 'none') return '';
        if (el('manualConfirmPopup')) return 'confirm';
        if (el('manualMembersBack')) return 'members';
        return 'main';
    }
    function bazarStep() {
        if (window.BAZARLIST && BAZARLIST._catState && document.querySelector('[data-cat-row]'))
            return BAZARLIST._catState() === 'edit' ? 'catedit' : 'cat';
        if (el('bl-step2')) return 'step2';
        if (document.querySelector('[onclick="BAZARLIST.backList()"]')) return 'edit';
        if (document.querySelector('[onclick="BAZARLIST.memberBack()"]')) return 'member';
        return '';
    }
    function scheduleStep() {
        if (document.querySelector('[onclick^="SCHEDULE.cancelEdit"]')) return 'row';
        return '';
    }
    function snap() {
        var s = state, o = {
            t: s.activeTab || 'home', p: s.panelMode, k: s.adminViewKind,
            mm: s.memberMealTab, mb: s.memberBillsTab, ao: s.adminOtherSubTab,
            fk: s.fineDraft ? s.fineDraft.kind : '', ab: s.adminBazarSubTab,
            dt: s.deleteHistoryTab || 'single',
            blo: s.bazarListOpen ? 1 : 0, bld: s.bazarListDate, mbv: s.memberBazarViewDate || null,
            mpd: s.mealPdfDate, aco: s.adminCollectOpen ? 1 : 0, acd: s.adminCollectDate,
            acs: s.adminCollectSlot, mcd: s.memberCollectDate, med: s.memberMealEditingDate,
            hd: s.historyEditDraft ? [s.historyEditDraft.date, s.historyEditDraft.slot, s.historyEditDraft.isEditing ? 1 : 0, s.historyEditDraft.view || ''].join('|') : null,
            pt: g('prayerTab'), qs: g('quranSub'), qsur: g('quranSurah') || 0,
            nt: g('newspaperTab'), apt: g('accessPasswordTab'), lbt: g('linkBrandingTab'),
            ht: g('histTab'), hpo: g('histPageOpen') || null, shu: g('smsHistoryUserId') || null,
            hao: g('histAllOpen') ? 1 : 0, bam: g('balanceAddMinusMode'),
            idc: g('idCardDetailUserId') || null, adf: s.adminDrawerFilter,
            ahs: g('adminHomeSubShortcutsOpen') ? 1 : 0, ahm: g('adminHomeMainShortcutsOpen') ? 1 : 0,
            man: manualStep(), baz: bazarStep(), sch: scheduleStep(),
            schc: (function () { try { return localStorage.getItem('scheduleChannel') || 'sms'; } catch (e) { return 'sms'; } })(),
            fm: ((s.activeTab === 'foodmenu' || s.activeTab === 'foodmenuhistory') && window.FOODMENU && FOODMENU._state) ? (function (f) { return [f.tab, f.editSlot || '', f.viewOnly ? 1 : 0, f.edit ? 1 : 0].join('|'); })(FOODMENU._state()) : '',
            mu: (g('quranSub') === 'mushaf' && window.MUSHAF && MUSHAF._state) ? MUSHAF._state().mode : '',
            mh: (s.activeTab === 'memberhisabpdf' && window.HISABSHEET && HISABSHEET._state) ? HISABSHEET._state().mhMode : ''
        };
        o.sig = sigOf(o);
        return o;
    }
    function sigOf(o) {
        var t = o.t;
        return JSON.stringify([t, o.p, o.k,
            t === 'mealcollect' ? o.mm : '', t === 'memberbills' ? o.mb : '',
            (t === 'other' || t === 'bills') ? o.ao : '', (t === 'other' || t === 'bills') ? o.fk : '',
            t === 'bazar' ? o.ab : '', t === 'deletehistory' ? o.dt : '',
            (t === 'bazarlist' || t === 'bazarlistpdf') ? o.blo : 0, t === 'bazar_log' ? o.mbv : null,
            t === 'mealcollect' ? o.aco : 0, (t === 'mealcollect' || t === 'meals') ? o.med : null,
            t === 'historydetail' ? o.hd : null,
            t === 'prayer' ? o.pt : '', t === 'prayer' ? o.qs : '', t === 'prayer' ? o.qsur : 0,
            t === 'newspaper' ? o.nt : '', t === 'mealaccess' ? o.apt : '',
            t === 'linkbranding' ? o.lbt : '', t === 'smshistory' ? o.ht : '',
            t === 'bills' ? o.hpo : null, t === 'smshistory' ? o.shu : null, t === 'smshistory' ? o.hao : 0,
            t === 'balanceaddminus' ? o.bam : '', t === 'idcards' ? o.idc : null,
            o.ahs, o.ahm, o.man, o.baz, t === 'mealaccess' ? o.sch : '', t === 'mealaccess' ? o.schc : '',
            o.fm, o.mu, o.mh]);
    }
    var SELECTS = ['ledgerSelection'];
    var GSELECTS = ['bazarSelectedIds', 'dailySelectedIds', 'gasSelectedIds', 'otherExpSelectedIds', 'notifSelectedIds', 'smsSelectedIds', 'smsOuterSelectedUsers', 'billMemberSel', 'fineMemberSel'];
    function selectOpen() {
        if (state.ledgerSelection && state.ledgerSelection.length) return true;
        for (var i = 0; i < GSELECTS.length; i++) { var a = g(GSELECTS[i]); if (a && a.length) return true; }
        return false;
    }
    function clearSelects() {
        state.ledgerSelection = [];
        GSELECTS.forEach(function (n) { setG(n, []); });
        try { render(); } catch (e) {}
    }
    function modalOpen() { var r = el('modal-root'); return !!(r && !r.classList.contains('hidden') && r.innerHTML.trim()); }
    // Layers above the page: back closes the top one first.
    var LAYERS = [
        ['result', function () { return !!el('manualResultPopup'); }, function () { var b = el('manualResultOk'); if (b) b.click(); else el('manualResultPopup').remove(); return true; }],
        ['scanpop', function () { return !!el('pdf-scan-popup'); }, function () { return false; }],
        ['modal', modalOpen, function () {
            var r = el('modal-root');
            try {
                if (r && r.querySelector('[data-entry-popup]') && typeof dismissEntryPopup === 'function') dismissEntryPopup();
                else if (r && r.querySelector('[data-greet-popup]') && window.GREET && GREET.dismiss) GREET.dismiss();
                else closeModal();
            } catch (e) { try { closeModal(); } catch (x) {} }
            return true;
        }],
        ['foodpop', function () { return !!(window.FOODMENU && FOODMENU._state && FOODMENU._state().popup); }, function () { FOODMENU.cancelNewFood(); return true; }],
        ['hf', function () { return !!el('hfSheet'); }, function () { var b = document.querySelector('[data-hf="cancel"]'); if (b) b.click(); else el('hfSheet').remove(); return true; }],
        ['rate', function () { return !!el('mealDefRateOverlay'); }, function () { var b = el('mealDefRateCancel'); if (b) b.click(); else el('mealDefRateOverlay').remove(); return true; }],
        ['schsheet', function () { return !!document.querySelector('[onclick="SCHEDULE.closeSheet()"]'); }, function () { if (window.SCHEDULE) SCHEDULE.closeSheet(); return true; }],
        ['print', function () { return !!(el('bl-print-root') || el('hs-print-root') || el('mh-print-root') || el('idcard-print-overlay')); }, function () {
            try { if (el('bl-print-root')) { if (window.__closePrintOverlay) __closePrintOverlay(); if (window.BAZARLIST && BAZARLIST.closePrint) BAZARLIST.closePrint(); } } catch (e) {}
            try { if (el('hs-print-root') && window.HISABSHEET) HISABSHEET.closePrint(); } catch (e) {}
            try { if (el('mh-print-root') && window.HISABSHEET) HISABSHEET.mhClosePrint(); } catch (e) {}
            try { if (el('idcard-print-overlay') && typeof closeIdCardPrint === 'function') closeIdCardPrint(); } catch (e) {}
            return true;
        }],
        ['score', function () { return !!el('live-score-popup'); }, function () { try { closeLiveScore(); } catch (e) { el('live-score-popup').remove(); } return true; }],
        ['menu', function () { return !!g('sideMenuOpen'); }, function () { try { closeSideMenu(); } catch (e) {} return true; }],
        ['select', selectOpen, function () { clearSelects(); return true; }]
    ];
    var lastModalTxt = '', layerCloseTimers = {};
    function modalTxt() { var r = el('modal-root'); return r ? r.innerHTML.slice(0, 200) : ''; }
    function layersNow() {
        var o = {};
        LAYERS.forEach(function (L) { try { o[L[0]] = !!L[1](); } catch (e) { o[L[0]] = false; } });
        return o;
    }
    function topLayer() {
        var now = layersNow();
        for (var i = 0; i < LAYERS.length; i++) if (now[LAYERS[i][0]]) return LAYERS[i];
        return null;
    }
    function pushEntry(o) {
        stack = stack.slice(0, idx + 1);
        stack.push(o); idx++;
        try { history.pushState({ bn: 1, i: idx }, ''); } catch (e) {}
    }
    function consumeStep() { // in-app back: eat the current history step
        if (idx <= 0) return;
        if (history.state && history.state.bn === 1 && typeof history.state.i === 'number' && history.state.i !== idx) { idx = history.state.i; return; }
        idx--; suppress++;
        try { history.back(); } catch (e) { suppress--; }
    }
    function check(allowConsume) {
        if (fromPop) return;
        // Live TV closed with its ✕: its pushed state is stale, eat it.
        var tv = !!el('live-tv-fullscreen');
        if (tvOpen && !tv && history.state && history.state.liveTv) {
            suppress++;
            try { history.back(); } catch (e) { suppress--; }
        }
        tvOpen = tv;
        if (gate()) { lastLayers = layersNow(); return; }
        if (!started) {
            started = true;
            var s0 = snap(), entries = [];
            if (s0.man) {
                var base = Object.assign({}, s0, { man: '' }); base.sig = sigOf(base);
                entries.push(base);
                ['main', 'members', 'confirm'].forEach(function (st) {
                    if (entries.length === 1 || s0.man === 'members' || s0.man === 'confirm') {
                        var e = Object.assign({}, s0, { man: st }); e.sig = sigOf(e); entries.push(e);
                    }
                    if (st === s0.man) entries = entries.slice(0, entries.length);
                });
                entries = entries.filter(function (e, i) { return i === 0 || ['main', 'members', 'confirm'].indexOf(e.man) <= ['main', 'members', 'confirm'].indexOf(s0.man); });
            } else if (s0.t !== 'home' && s0.t !== 'groupchat') {
                var home = Object.assign({}, s0, { t: 'home', man: '', baz: '', sch: '' }); home.sig = sigOf(home);
                entries = [home, s0];
            } else entries = [s0];
            var lay = topLayer();
            if (lay) entries.push({ pop: lay[0], sig: s0.sig });
            stack = entries; idx = entries.length - 1;
            lastSig = s0.sig; lastLayers = layersNow();
            try {
                history.replaceState({ bn: 1, i: 0 }, '');
                for (var i = 1; i < entries.length; i++) history.pushState({ bn: 1, i: i }, '');
            } catch (e) {}
            return;
        }
        var now = layersNow();
        var o = snap();
        if (o.t === 'groupchat') { lastSig = o.sig; lastLayers = now; return; } // chat owns its steps
        var chatExit = false;
        try { chatExit = JSON.parse(lastSig || '[]')[0] === 'groupchat'; } catch (e) {}
        if (o.sig !== lastSig) {
            // Module-load-only change (food menu / mushaf / hisab mode
            // appearing when its lazy module arrives): fold, no step.
            var onlyModule = false;
            try {
                var a1 = JSON.parse(lastSig || '[]'), a2 = JSON.parse(o.sig);
                onlyModule = a1.length === a2.length && a1.every(function (v, i) { return v === a2[i] || (i >= 32 && !a1[i]); });
            } catch (e) {}
            var topPop = stack[idx] && stack[idx].pop;
            if (onlyModule && !topPop && !chatExit) {
                if (stack[idx]) stack[idx] = o;
                lastSig = o.sig;
            } else if (topPop && now[topPop] && lastLayers[topPop] && !chatExit) {
                lastSig = o.sig; // view changed under an open layer: fold
            } else if (chatExit) {
                if (!(stack[idx] && !stack[idx].pop && stack[idx].sig === o.sig)) pushEntry(o);
                lastSig = o.sig;
            } else if (pendingHome && o.t === 'home') {
                pendingHome = false;
                var homeIdx = -1;
                for (var hi = idx; hi >= 0; hi--) if (stack[hi] && !stack[hi].pop && stack[hi].t === 'home') { homeIdx = hi; break; }
                if (homeIdx >= 0 && homeIdx < idx) {
                    var steps = idx - homeIdx;
                    idx = homeIdx; stack[idx] = o; suppress++;
                    try { history.go(-steps); } catch (e) { suppress--; }
                } else if (stack[idx] && !stack[idx].pop && stack[idx].sig === o.sig) stack[idx] = o;
                else pushEntry(o);
                lastSig = o.sig;
            } else if ((allowConsume || Date.now() < pendingConsumeUntil || (function () { try { var pa = JSON.parse(lastSig || '[]'); return !!(pa[28] || pa[29] || pa[30] || pa[21] || pa[22] || pa[23] || pa[25] || pa[11] || pa[10] || pa[16]); } catch (e) { return false; } })()) && idx > 0 && stack.slice(0, idx).some(function (e) { return e && !e.pop && e.sig === o.sig; })) {
                pendingConsumeUntil = 0;
                var matchIdx = idx - 1;
                while (matchIdx > 0 && !(stack[matchIdx] && !stack[matchIdx].pop && stack[matchIdx].sig === o.sig)) matchIdx--;
                var cSteps = idx - matchIdx;
                idx = matchIdx; stack[idx] = o; suppress++;
                try { history.go(-cSteps); } catch (e) { suppress--; }
                lastSig = o.sig;
            } else if (stack[idx] && !stack[idx].pop && stack[idx].sig === o.sig) {
                stack[idx] = o; lastSig = o.sig;
            } else {
                pushEntry(o);
                lastSig = o.sig;
            }
        }
        // Layer open/close transitions.
        LAYERS.forEach(function (L) {
            var id = L[0];
            if (now[id] && !lastLayers[id]) {
                if (layerCloseTimers[id]) { clearTimeout(layerCloseTimers[id]); delete layerCloseTimers[id]; }
                if (!(stack[idx] && stack[idx].pop === id)) pushEntry({ pop: id, sig: lastSig });
            } else if (!now[id] && lastLayers[id]) {
                // Debounce: a re-render can drop and recreate the layer
                // element; only eat its step if it stays closed.
                if (!layerCloseTimers[id]) layerCloseTimers[id] = setTimeout(function () {
                    delete layerCloseTimers[id];
                    var still = layersNow();
                    if (!still[id] && stack[idx] && stack[idx].pop === id) consumeStep();
                }, 150);
            }
        });
        // Popup queue: modal stayed open but content changed -> new layer step.
        var mt = now.modal ? modalTxt() : '';
        if (now.modal && lastLayers.modal && mt !== lastModalTxt && !(stack[idx] && stack[idx].pop === 'modal' && stack[idx].mt === mt)) {
            pushEntry({ pop: 'modal', sig: lastSig, mt: mt });
        }
        if (stack[idx] && stack[idx].pop === 'modal' && !stack[idx].mt) stack[idx].mt = mt;
        lastModalTxt = mt;
        lastLayers = now;
    }
    function restore(o) {
        if (!o || o.pop) return;
        fromPop = true;
        try {
            var s = state;
            s.panelMode = o.p; s.adminViewKind = o.k;
            try { savePanelMode(); } catch (e) {}
            s.memberMealTab = o.mm; s.memberBillsTab = o.mb; s.adminOtherSubTab = o.ao;
            if (s.fineDraft) s.fineDraft.kind = o.fk;
            s.adminBazarSubTab = o.ab; s.deleteHistoryTab = o.dt;
            s.bazarListOpen = !!o.blo; if (o.bld) s.bazarListDate = o.bld;
            s.memberBazarViewDate = o.mbv; if (o.mpd) s.mealPdfDate = o.mpd;
            s.adminCollectOpen = !!o.aco; if (o.acd) s.adminCollectDate = o.acd;
            if (o.acs) s.adminCollectSlot = o.acs;
            s.memberCollectDate = o.mcd; s.memberMealEditingDate = o.med;
            s.adminDrawerFilter = o.adf;
            setG('prayerTab', o.pt); setG('quranSub', o.qs); setG('quranSurah', o.qsur);
            setG('newspaperTab', o.nt); setG('accessPasswordTab', o.apt); setG('linkBrandingTab', o.lbt);
            setG('histTab', o.ht); setG('histPageOpen', o.hpo); setG('smsHistoryUserId', o.shu);
            setG('histAllOpen', !!o.hao); setG('balanceAddMinusMode', o.bam);
            setG('idCardDetailUserId', o.idc);
            setG('adminHomeSubShortcutsOpen', !!o.ahs); setG('adminHomeMainShortcutsOpen', !!o.ahm);
            try {
                localStorage.setItem('prayerTab', o.pt); localStorage.setItem('quranSub', o.qs);
                localStorage.setItem('newspaperTab', o.nt); localStorage.setItem('accessPasswordTab', o.apt);
                localStorage.setItem('linkBrandingTab', o.lbt); localStorage.setItem('adminBazarSubTab', o.ab);
                localStorage.setItem('histTab', o.ht);
                if (o.shu) localStorage.setItem('histUser', o.shu); else localStorage.removeItem('histUser');
                if (o.hao) localStorage.setItem('histAll', '1'); else localStorage.removeItem('histAll');
                if (o.schc) localStorage.setItem('scheduleChannel', o.schc);
            } catch (e) {}
            if (g('sideMenuOpen')) { try { closeSideMenu(); } catch (e) {} }
            // Manual overlay steps.
            var manNow = manualStep();
            if (!o.man && manNow && window.MANUALSMS) MANUALSMS.close();
            else if (o.man === 'main' && manNow === 'members') { var b1 = el('manualMembersBack'); if (b1) b1.click(); }
            else if (o.man !== 'confirm' && manNow === 'confirm') { var b2 = el('manualConfirmCancel'); if (b2) b2.click(); }
            // Schedule channel + row.
            if (window.SCHEDULE) {
                var schNow = scheduleStep();
                var curCh = null; try { curCh = localStorage.getItem('scheduleChannel'); } catch (e) {}
                if (o.schc && curCh !== o.schc && o.apt === 'schedule') { SCHEDULE.setChannel(o.schc); schNow = scheduleStep(); }
                if (!o.sch && schNow) SCHEDULE.cancelEdit();
                else if (o.sch === 'row' && !schNow) {
                    try {
                        var ep = JSON.parse(localStorage.getItem('scheduleEditPage') || 'null');
                        if (ep && ep.kind) { if (ep.channel) SCHEDULE.setChannel(ep.channel); SCHEDULE.toggleRow(ep.kind); }
                    } catch (e) {}
                }
            }
            // Page itself (hooks: food menu load, collect load, draft sync).
            if (o.t !== s.activeTab) { try { setActiveTab(o.t); } catch (e) { s.activeTab = o.t; } }
            // History detail draft.
            if (o.hd && o.t === 'historydetail') {
                var hp = o.hd.split('|');
                try { openMealHistoryDetail(hp[0], hp[1] || 'lunch', hp[2] === '1'); if (hp[3] === 'members' && s.historyEditDraft) s.historyEditDraft.view = 'members'; } catch (e) {}
            } else if (!o.hd && s.historyEditDraft && o.t !== 'historydetail') s.historyEditDraft = null;
            // Bazar steps (after page render so markers exist).
            try { render(); } catch (e) {}
            var bazNow = bazarStep();
            if (window.BAZARLIST && bazNow !== o.baz) {
                if (bazNow === 'step2' && o.baz === 'edit') BAZARLIST.backStep();
                else if (bazNow === 'catedit' && o.baz === 'cat' && BAZARLIST.catCancel) BAZARLIST.catCancel();
                else if ((bazNow === 'edit' || bazNow === 'step2') && !o.baz) BAZARLIST.backList();
                else if (bazNow === 'member' && !o.baz) BAZARLIST.memberBack();
                else if (!bazNow && (o.baz === 'edit' || o.baz === 'step2') && o.bld) BAZARLIST.openDate(o.bld, o.baz === 'step2');
            }
            if (window.FOODMENU && FOODMENU._restore && o.fm) {
                var fp = o.fm.split('|');
                FOODMENU._restore({ tab: fp[0], editSlot: fp[1] || null, viewOnly: fp[2] === '1', edit: fp[3] === '1' });
            }
            if (window.MUSHAF && MUSHAF.setMode && o.mu && MUSHAF._state().mode !== o.mu) MUSHAF.setMode(o.mu);
            if (window.HISABSHEET && HISABSHEET._state && o.mh && HISABSHEET._state().mhMode !== o.mh) HISABSHEET.mhMode(o.mh);
            if (o.t === 'pdfscan' && window.HISABSHEET && HISABSHEET.scanStop) HISABSHEET.scanStop();
            try { render(); } catch (e) {}
            try { saveSavedTab(); } catch (e) {}
        } catch (e) {}
        fromPop = false;
        var now = snap();
        lastSig = now.sig; lastLayers = layersNow();
        if (stack[idx] && !stack[idx].pop) stack[idx] = now;
    }
    window.__bn = {
        nav: function (tab) {
            pendingHome = tab === 'home';
            if (fromPop || gate() || !started) return false;
            // Let the poll snapshot see the change; only consume when the
            // target is exactly the previous view (in-app ফিরুন).
            setTimeout(check, 0); setTimeout(check, 60);
            return false;
        },
        _stack: function () { return { stack: stack, idx: idx }; },
        _check: check
    };
    window.addEventListener('popstate', function (e) {
        var st = e.state;
        if (!st || st.bn !== 1 || typeof st.i !== 'number') return; // chat / live TV own theirs
        if (suppress > 0) { suppress--; return; }
        if (st.i === idx) return;
        var goingBack = st.i < idx;
        if (gate()) { idx = st.i; return; }
        if (goingBack) {
            var layer = topLayer();
            if (layer) {
                fromPop = true;
                try { layer[2](); } catch (x) {}
                fromPop = false;
                idx = st.i;
                stack = stack.slice(0, idx + 1);
                setTimeout(check, 30);
                return;
            }
            idx = st.i;
            var entry = stack[idx];
            if (!entry) return;
            if (entry.pop) { // stale layer step: skip it
                if (idx > 0) { suppress++; idx--; try { history.back(); } catch (x) { suppress--; } restore(stack[idx]); }
                return;
            }
            if (entry.sig === snap().sig && idx > 0) { // duplicate step: skip
                idx--; suppress++;
                try { history.back(); } catch (x) { suppress--; }
                restore(stack[idx]);
                return;
            }
            restore(entry);
            return;
        }
        // Forward.
        idx = st.i;
        var fe = stack[idx];
        if (fe && !fe.pop) restore(fe);
    });
    document.addEventListener('click', function (e) {
        try {
            var t = e.target && e.target.closest ? e.target.closest('button,a,[onclick]') : null;
            if (t) {
                var oc = t.getAttribute('onclick') || '';
                var tx = (t.textContent || '').trim();
                if (/ফিরুন|বন্ধ করুন/.test(tx) || /back|close|goHome|Back|Close/i.test(oc) || t.id === 'manualMembersBack' || t.id === 'manualConfirmCancel')
                    pendingConsumeUntil = Date.now() + 600;
            }
        } catch (x) {}
        check(); setTimeout(check, 0); setTimeout(check, 80); setTimeout(check, 350);
    }, true);
    // Wrap navigation setters so fast transitions are not coalesced by
    // the poll: check before (capture current view) and after (push new).
    var wrapped = {};
    var BACK_FNS = { 'MANUALSMS.close': 1, 'BAZARLIST.backStep': 1, 'BAZARLIST.backList': 1, 'BAZARLIST.memberBack': 1, 'BAZARLIST.goHome': 1, 'SCHEDULE.cancelEdit': 1, 'FOODMENU.backSlot': 1, 'FOODMENU.cancelEdit': 1, 'HISABSHEET.back': 1, 'HISABSHEET.mhBack': 1, 'HISABSHEET.scanBack': 1 };
    function wrapFn(obj, name, key) {
        if (!obj || typeof obj[name] !== 'function' || wrapped[key]) return;
        wrapped[key] = 1;
        var orig = obj[name];
        var isBack = !!BACK_FNS[key];
        obj[name] = function () {
            check();
            var r = orig.apply(this, arguments);
            check(isBack); setTimeout(function () { check(isBack); }, 0); setTimeout(function () { check(isBack); }, 120);
            return r;
        };
    }
    function wrapAll() {
        ['setActiveTab','setMemberMealTab','setMemberBillsTab','setPrayerTab','setQuranSub','openQuranSurah','closeQuranSurah',
         'setNewspaperTab','setAdminBazarSubTab','setAdminOtherSubTab','setAccessPasswordTab','setLinkBrandingTab',
         'setHistTab','setDeleteHistoryTab','setBalanceAddMinusMode','togglePanelMode','openSideMenu','closeSideMenu',
         'openHistPage','closeHistPage','openAdminCollectDate','closeAdminCollectDate','openAdminIdCard','closeAdminIdCard',
         'openSmsHistoryMember','closeSmsHistoryMember','openHistAll','closeHistAll','openMemberBazarList',
         'openMealPdfSheet','goBackFromMealPdf','openMealHistoryDetail','setHistoryView','menuGoGroupChat'
        ].forEach(function (n) {
            try {
                if (typeof eval(n) === 'function' && !wrapped[n]) {
                    wrapped[n] = 1;
                    var orig = eval(n);
                    var isBack = ['closeQuranSurah','closeHistPage','closeAdminCollectDate','closeAdminIdCard','closeSmsHistoryMember','closeHistAll','goBackFromMealPdf'].indexOf(n) >= 0;
                    eval(n + ' = function () { check(); var r = orig.apply(this, arguments); check(' + isBack + '); setTimeout(function(){check(' + isBack + ')}, 0); setTimeout(function(){check(' + isBack + ')}, 120); return r; }');
                }
            } catch (e) {}
        });
        [['MANUALSMS', ['open','close']], ['BAZARLIST', ['openDate','backStep','backList','memberBack','goHome','nextStep','catEditOn','catCancel']],
         ['SCHEDULE', ['setChannel','toggleRow','cancelEdit','saveRow','closeSheet']],
         ['FOODMENU', ['setTab','openSlot','backSlot','openHistoryDay','cancelEdit']],
         ['MUSHAF', ['setMode']], ['HISABSHEET', ['mhMode','mhSelect','back','mhBack','scanBack']]
        ].forEach(function (pair) {
            var obj = window[pair[0]];
            if (obj) pair[1].forEach(function (m) { wrapFn(obj, m, pair[0] + '.' + m); });
        });
    }
    setInterval(wrapAll, 100); wrapAll();
    setInterval(check, 300);
    check();
})();
