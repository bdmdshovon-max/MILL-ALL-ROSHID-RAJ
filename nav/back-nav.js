// fix886: phone back button, step 1 (main pages + popups).
// Page changes push a history step; phone back returns to the previous
// page. A popup open on top closes first, page stays. Home has no step
// above it, so back there exits as before. In-app ফিরুন buttons keep
// working: navigating to the previous page consumes the step instead
// of stacking a new one. Step 2 (manual SMS/call, chat, bazar list,
// schedule, delete, mushaf overlays) is a later update; while the
// manual page overlay is open, back does not navigate behind it.
(function () {
    if (window.__bn) return;
    try { if (typeof isSheetEntry === 'function' && isSheetEntry()) return; } catch (e) {}
    var stack = [{ t: 'home' }], idx = 0, modalOpen = false, backClosing = false, fromPop = false, restore = null;
    function gate() {
        try {
            var u = getCurrentUser();
            return !u || isAccessBlocked(u) ||
                (isAdminEntry() && isOriginalMainAdmin(u) && !!state.adminPasswordHash && !isAdminPanelUnlocked());
        } catch (e) { return true; }
    }
    function cur() { try { return state.activeTab || 'home'; } catch (e) { return 'home'; } }
    function push(e) {
        stack = stack.slice(0, idx + 1);
        stack.push(e); idx++;
        try { history.pushState({ bn: 1, i: idx }, ''); } catch (x) {}
    }
    // Tab restored on load / panel switch changes activeTab directly,
    // without the nav hook; insert it so back lands there first.
    function syncCur() {
        var c = cur(), top = stack[idx];
        if (!top) return;
        if (!top.m && top.t !== c) push({ t: c });
        else if (top.m && top.t !== c) top.t = c;
    }
    try { history.replaceState({ bn: 1, i: 0 }, ''); } catch (e) {}
    window.__bn = {
        nav: function (tab) {
            if (fromPop || gate()) return false;
            if (tab === cur()) return false;
            syncCur();
            var prev = stack[idx - 1];
            if (prev && !prev.m && prev.t === tab && !modalOpen) { history.back(); return true; }
            push({ t: tab });
            return false;
        },
        _stack: function () { return { stack: stack, idx: idx, modalOpen: modalOpen }; }
    };
    var root = document.getElementById('modal-root');
    function isOpen() { return !!(root && !root.classList.contains('hidden') && root.innerHTML.trim()); }
    modalOpen = isOpen();
    if (root && window.MutationObserver) {
        new MutationObserver(function () {
            var o = isOpen();
            if (o === modalOpen) return;
            modalOpen = o;
            if (!o && backClosing) { backClosing = false; return; }
            if (gate()) return;
            if (o) { syncCur(); if (!(stack[idx] && stack[idx].m)) push({ m: 1, t: cur() }); }
            else { var top = stack[idx]; if (top && top.m) top.stale = 1; }
        }).observe(root, { attributes: true, attributeFilter: ['class'], childList: true });
    }
    function closePopup() {
        backClosing = true;
        try {
            if (root && root.querySelector('[data-entry-popup]') && typeof dismissEntryPopup === 'function') dismissEntryPopup();
            else if (root && root.querySelector('[data-greet-popup]') && window.GREET && GREET.dismiss) GREET.dismiss();
            else if (typeof closeModal === 'function') closeModal();
        } catch (e) { try { closeModal(); } catch (x) {} }
        modalOpen = isOpen();
        // Queue opened the next popup in place: no net close transition.
        if (modalOpen) backClosing = false;
    }
    window.addEventListener('popstate', function (e) {
        var st = e.state;
        if (!st || st.bn !== 1 || typeof st.i !== 'number') return; // live TV etc. handle their own
        if (st.i === idx) return; // popped back onto our own entry (e.g. live TV closed)
        if (gate()) { idx = st.i; return; }
        var goingBack = st.i < idx;
        idx = st.i;
        if (!goingBack) {
            if (restore) { // back closed a popup/menu: reclaim its step as a page step
                stack[idx] = restore; restore = null;
                try { history.replaceState({ bn: 1, i: idx }, ''); } catch (x) {}
                return;
            }
            var fe = stack[idx];
            if (fe && !fe.m && fe.t !== cur()) { fromPop = true; try { setActiveTab(fe.t); } finally { fromPop = false; } }
            return;
        }
        if (modalOpen || isOpen()) {
            var pageTab = cur();
            closePopup();
            restore = modalOpen ? { m: 1, t: pageTab } : { t: pageTab };
            history.forward();
            return;
        }
        var man = document.getElementById('manualSmsCallPage');
        if (man && man.style.display !== 'none') { restore = { t: cur() }; history.forward(); return; }
        if (typeof sideMenuOpen !== 'undefined' && sideMenuOpen) {
            try { closeSideMenu(); } catch (x) {}
            restore = { t: cur() }; history.forward();
            return;
        }
        var entry = stack[idx];
        if (!entry) return;
        if (entry.m) { // stale popup step: skip it
            if (idx > 0) history.back(); else push({ t: cur() });
            return;
        }
        if (entry.t === cur()) { if (idx > 0) history.back(); return; } // duplicate/stale step
        fromPop = true; try { setActiveTab(entry.t); } finally { fromPop = false; }
    });
})();
