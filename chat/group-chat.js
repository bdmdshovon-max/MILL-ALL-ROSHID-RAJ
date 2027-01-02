/* আলাপ + ইনবক্স (fix831: আলাপের অনলাইন শুধু আলাপে থাকলে — আলাদা chatpresence সংকেত; মেইন অ্যাডমিনের অনলাইন পেজে অ্যাপের presence আগের মতোই; ডিজাইন বদলায়নি। fix811: মেসেজ ডিলিট/সব SMS ডিলিটে ডিলিট শব্দ; fix793: লক কার্ডে অ্যাশ ছোট টাইমার, ৩ সেকেন্ডে হোমে back; fix697) — lazy-loaded module; bridge: window.__GC
   ডাটা: আলাদা ক্লাউডে RTDB chat/<docId> {data: JSON {msgs, seen}} — হিসাব থেকে আলাদা।
   পুরনো Firestore ডক থেকে মেসেজ মার্জ হয় (legacyMerged চিহ্ন), আর সেতু/দ্বিমুখী
   লেখায় পুরনো ফোনও মিলে থাকে — পুরনো মেসেজ হারাবে না। শেষ ২০০ মেসেজ থাকে। */
(function () {
'use strict';
var B = window.__GC || {};
/* fix697: RTDB অ্যাডাপ্টার — Firestore ডক রেফের মতোই get/set/delete/onSnapshot */
var RTDB_CHAT = 'https://al-rashid-chhatrabas-default-rtdb.asia-southeast1.firebasedatabase.app/chat/';
function rtSnap(v) { return { exists: v !== null && v !== undefined, data: function () { return v || {}; } }; }
function rtFetch(id, init) {
  return fetch(RTDB_CHAT + encodeURIComponent(id) + '.json', init || {}).then(function (r) {
    if (!r.ok) throw new Error('rtdb ' + r.status);
    return r;
  });
}
function rtRef(id) {
  return {
    id: id,
    get: function () { return rtFetch(id).then(function (r) { return r.json(); }).then(rtSnap); },
    set: function (obj, opts) {
      var merge = opts && opts.merge;
      return rtFetch(id, { method: merge ? 'PATCH' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) })
        .then(function () { return null; });
    },
    delete: function () { return rtFetch(id, { method: 'DELETE' }).then(function () { return null; }); },
    onSnapshot: function (cb, errCb) {
      var cur = null, got = false, closed = false, es = null, poll = null;
      function emit() { got = true; if (poll) { clearInterval(poll); poll = null; } try { cb(rtSnap(cur)); } catch (e) {} }
      function apply(path, data, isPatch) {
        if (!path || path === '/') {
          if (isPatch) { cur = cur || {}; Object.keys(data || {}).forEach(function (k) { cur[k] = data[k]; }); }
          else cur = data;
        } else {
          var parts = path.split('/').filter(Boolean);
          cur = cur || {};
          var node = cur;
          for (var i = 0; i < parts.length - 1; i++) { node[parts[i]] = node[parts[i]] || {}; node = node[parts[i]]; }
          var last = parts[parts.length - 1];
          if (isPatch) { node[last] = node[last] || {}; Object.keys(data || {}).forEach(function (k) { node[last][k] = data[k]; }); }
          else if (data === null) delete node[last];
          else node[last] = data;
        }
        emit();
      }
      function startPoll() {
        if (poll || closed) return;
        poll = setInterval(function () {
          rtRef(id).get().then(function (snap) { cur = snap.exists ? snap.data() : null; emit(); }).catch(function () {});
        }, 4000);
      }
      try {
        es = new EventSource(RTDB_CHAT + encodeURIComponent(id) + '.json');
        es.addEventListener('put', function (ev) { try { var d = JSON.parse(ev.data); apply(d.path, d.data, false); } catch (e) {} });
        es.addEventListener('patch', function (ev) { try { var d = JSON.parse(ev.data); apply(d.path, d.data, true); } catch (e) {} });
        es.onerror = function () { if (!got) startPoll(); };
      } catch (e) { startPoll(); }
      setTimeout(function () { if (!got && !closed) startPoll(); }, 6000);
      return function () { closed = true; if (es) { try { es.close(); } catch (e) {} } if (poll) clearInterval(poll); };
    }
  };
}
function legacyRef(id) { try { return B.cloudRef ? B.cloudRef(id) : null; } catch (e) { return null; } }
function rtGetEtag(id) {
  return fetch(RTDB_CHAT + encodeURIComponent(id) + '.json', { headers: { 'X-Firebase-ETag': 'true' } })
    .then(function (r) {
      if (!r.ok) throw new Error('rtdb ' + r.status);
      var et = r.headers && r.headers.get ? r.headers.get('ETag') : null;
      return r.json().then(function (v) { return { value: v, etag: et }; });
    });
}
function rtPutCond(id, obj, etag) {
  var h = { 'Content-Type': 'application/json' };
  if (etag) h['If-Match'] = etag;
  return fetch(RTDB_CHAT + encodeURIComponent(id) + '.json', { method: 'PUT', headers: h, body: JSON.stringify(obj) })
    .then(function (r) {
      if (r.status === 412) return false;
      if (!r.ok) throw new Error('rtdb ' + r.status);
      return true;
    });
}
/* শর্তসাপেক্ষ বহু-ডক লেখা: সংঘর্ষে পুরোটা আবার (mut idempotent হতে হবে) */
function rtTransactDocs(docs, build, attempt) {
  attempt = attempt || 0;
  return Promise.all(docs.map(function (d) { return rtGetEtag(d.id); })).then(function (raws) {
    var payloads = {}, etags = {};
    docs.forEach(function (d, i) { etags[d.id] = raws[i].etag; payloads[d.id] = d.parse(rtSnap(raws[i].value)); });
    var out = build(payloads) || {};
    var writes = Object.keys(out.writes || {}).filter(function (id) { return out.writes[id] !== false; });
    var chain = Promise.resolve(true);
    writes.forEach(function (id) {
      chain = chain.then(function (ok) {
        if (!ok) return false;
        return rtPutCond(id, { data: JSON.stringify(out.writes[id]), updatedAt: Date.now() }, etags[id]);
      });
    });
    return chain.then(function (ok) {
      if (ok) return out.result;
      if (attempt >= 4) throw new Error('conflict');
      return rtTransactDocs(docs, build, attempt + 1);
    });
  });
}
function dedupeMsgs(d) {
  var seenIds = {}, out = [];
  (d.msgs || []).forEach(function (x) { if (x && x.id && !seenIds[x.id]) { seenIds[x.id] = 1; out.push(x); } });
  d.msgs = out;
}
/* fix697: পুরনো Firestore মেসেজ RTDB-তে মার্জ — একবারই (legacyMerged চিহ্ন);
   কোটা/নেট আটকালে ৫ মিনিট পর আবার, ততক্ষণ নতুন মেসেজ RTDB-তেই জমে,
   মার্জের সময় union হয় বলে কিছু হারায় না, ডবলও হয় না। */
var legacyMergeDone = {}, legacyMergeTimer = {};
function ensureLegacyMerge(id, kind) {
  if (legacyMergeDone[id]) return;
  var lr = legacyRef(id);
  if (!lr) return;
  legacyMergeDone[id] = 1;
  lr.get().then(function (snap) {
    var legacy = kind === 'inbox' ? parseIndex(snap) : parseDoc(snap);
    var parse = kind === 'inbox' ? parseIndex : parseDoc;
    return rtTransactDocs([{ id: id, parse: parse }], function (payloads) {
      var d = payloads[id];
      if (d.legacyMerged) return { writes: {}, result: d };
      if (kind === 'inbox') {
        d.threads = d.threads || {};
        Object.keys(legacy.threads || {}).forEach(function (k) {
          var lt = legacy.threads[k], dt = d.threads[k];
          if (!dt) { d.threads[k] = lt; return; }
          var win = (Number(lt.ts) || 0) > (Number(dt.ts) || 0) ? lt : dt;
          var merged = {};
          Object.keys(win).forEach(function (f) { merged[f] = win[f]; });
          merged.unread = Math.max(Number(dt.unread) || 0, Number(lt.unread) || 0);
          ['popKeys', 'popUnreadKeys'].forEach(function (f) {
            var set = {};
            (dt[f] || []).concat(lt[f] || []).forEach(function (x) { set[x] = 1; });
            merged[f] = Object.keys(set).slice(-100);
          });
          d.threads[k] = merged;
        });
      } else {
        var byId = {};
        (d.msgs || []).forEach(function (x) { if (x && x.id) byId[x.id] = x; });
        (legacy.msgs || []).forEach(function (x) { if (x && x.id && !byId[x.id]) byId[x.id] = x; });
        d.msgs = Object.keys(byId).map(function (k) { return byId[k]; })
          .sort(function (a, b) { return (Number(a.ts) || 0) - (Number(b.ts) || 0); }).slice(-MAX);
        d.seen = d.seen || {};
        Object.keys(legacy.seen || {}).forEach(function (uid) {
          if ((Number(d.seen[uid]) || 0) < Number(legacy.seen[uid])) d.seen[uid] = Number(legacy.seen[uid]);
        });
      }
      d.legacyMerged = 1;
      var w = {}; w[id] = d;
      return { writes: w, result: d };
    });
  }).catch(function () {
    legacyMergeDone[id] = 0;
    clearTimeout(legacyMergeTimer[id]);
    legacyMergeTimer[id] = setTimeout(function () { ensureLegacyMerge(id, kind); }, 5 * 60000);
  });
}
/* ভয়েস/ছবি ডাটা: RTDB-তে না থাকলে পুরনো জায়গা থেকে এনে RTDB-তে তুলে রাখা */
function rtGetWithLegacy(id) {
  return rtRef(id).get().then(function (snap) {
    var d = snap && snap.exists ? snap.data() : null;
    if (d && d.data) return snap;
    var lr = legacyRef(id);
    if (!lr) return snap;
    return lr.get().then(function (lsnap) {
      var ld = lsnap && lsnap.exists ? lsnap.data() : null;
      if (ld && ld.data) { rtRef(id).set(ld).catch(function () {}); return lsnap; }
      return snap;
    }).catch(function () { return snap; });
  });
}
function dualSetLegacy(id, obj) {
  var lr = legacyRef(id);
  if (lr) { try { var pr = lr.set(obj); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
}
function dualDeleteLegacy(id) {
  var lr = legacyRef(id);
  if (lr && lr.delete) { try { lr.delete().catch(function () {}); } catch (e) {} }
}
var MAX = 200;
var data = null;          // {msgs:[], seen:{}}
var loading = true, loadErr = false, listening = false;
var draft = '', sending = false;
var selectMode = false, selected = {}, showDelPopup = false, showConfirmPopup = false;
var showAdminMenu = false, showClearPopup = false;
var editId = null, editDraft = '';
/* fix652: মেসেজ রিঅ্যাকশন — পজিটিভ ইমোজি আগে, নেগেটিভ একদম শেষে (স্ক্রল করে যেতে হয়) */
var REACT_EMOJIS = ['👍','❤️','🥰','🎉','🤝','🌹','🙏','🔥','😂','😮','😢','😭','😡'];
var reactBarId = null, reactBarPos = null, longPressed = false;
var lastTapId = null, lastTapAt = 0; /* fix675: দুইবার ট্যাপে ইমোজি বার */
var photoTapTimer = null, photoTapId = null; /* fix675: ছবিতে এক ক্লিক = বড় ছবি (দ্বিতীয় ট্যাপের অপেক্ষায় সামান্য দেরি), দুই ট্যাপ = ইমোজি */
/* fix662: বড় ইমোজি পাঠানো — ২৪টা, ক্লিক দিলেই সরাসরি চলে যাবে */
var SEND_EMOJIS = ['👍','❤️','🥰','🎉','🤝','🌹','🙏','🔥','😂','😮','😢','😭','😡','😊','👏','💐','🌙','⭐','🍚','☕','⚽','📚','✅','💚'];
var showEmojiPanel = false;
/* fix672: ছবি পাঠানো — ছবির ডাটা আলাদা ডকুমেন্টে (gp-<id> বড়, gt-<id> ছোট),
   বাবলে শুধু ছোটটা লোড হয়, ক্লিকে বড়টা। ঠিক ২৪ ঘণ্টায় মুছে যায়। */
var photoCache = {}, photoLoading = {}, photoViewId = null, photoSending = false;
/* fix666: মেসেজ রিপ্লাই — সোয়াইপে ইনপুটের উপরে ছোট বক্স, পাঠালে বাবলের ভেতরে */
var replyTo = null, lastReplyBarHtml = '';
/* fix667: মেনশন — @ লিখলে তালিকা (সবার উপরে সবাই, প্রোফাইলে @ চিহ্ন),
   বাছলে মেসেজের কোণে ছোট নীল #নাম - রুম, জানান পোলার থেকে পুশে যাবে */
var mentionPicks = [], mentionQuery = null, mentionStart = -1, mentionSig = null;
/* fix668: ভোট (পোল) — প্লাস চিহ্নে ভোট তৈরি, একজন এক ভোট, বদলানো যাবে */
var showPollForm = false, pollQ = '', pollOpts = ['', '', ''], pollForcePaint = false;
/* fix669: ইনবক্স — আলাপের পাশাপাশি একজনের সঙ্গে আলাদা চ্যাট।
   ডাটা আলাদা ডকুমেন্টে: dm-<দুজনের id> (শুধু ওই কথোপকথন লোড হয়),
   inbox-<নিজের id> (তালিকার শেষ মেসেজ/না-পড়া), dmnotify (জানানের সারি)।
   view: 'group' | 'inbox' | 'dm'; dm-এ data ওই কথোপকথনেরটাই থাকে। */
var view = 'group', dmPeer = null, groupData = null, dmUnsub = null;
var inboxIndex = { threads: {} }, inboxListening = false, inboxForId = null;
var inboxQuery = ''; /* fix670: ইনবক্স সার্চ — খালি থাকলে শুধু কথা-হওয়া আইডি */
var swipeEl = null, swipeDx = 0, swipeActive = false, suppressClickUntil = 0, suppressId = null;
var EDIT_WINDOW = 10 * 60 * 1000; /* fix605/606: মেম্বার এডিট/সবার-জন্য ডিলিট পাঠানোর ১০ মিনিটের ভেতরে; মেইন এডমিনের সীমা নেই */
var unseenIds = null;     // এই ভিজিটে নতুন মেসেজের id সেট (দাগ/ডট)
var needCapture = true;
var onlineCount = null, presenceTimer = null, presenceMap = {}, presenceKey = '';
/* fix831: আলাপের নিজের উপস্থিতি — chat/chatpresence {uid: সময়};
   আলাপে থাকলে ধনাত্মক সময়, বের হলে ঋণাত্মক (সঙ্গে সঙ্গে অফলাইন,
   কিন্তু "কতক্ষণ আগে" হিসাবটা ঠিক থাকে)। অ্যাপের presence আলাদা। */
var chatOpen = false, chatPresenceTimer = null, chatPresenceUid = '', chatPresenceBound = false, chatPresenceChain = null, chatPresenceLastAt = 0, chatOpenedAt = 0;
/* fix664: অনলাইন তালিকা — পাশ থেকে পপআপ, সিরিয়াল অনুযায়ী সবাই এক তালিকায় */
var showOnlineList = false, onlineListTimer = null, onlineListSig = null;
/* fix609: স্ক্রল স্মুথ — পুরো তালিকা আবার আঁকা হয় না; শুধু বদলানো অংশ বদলায়।
   wantBottom: শুধু চ্যাট খোলার সময় আর নিজের পাঠানো মেসেজ এলে নিচে নামবে। */
var wantBottom = true;
var scrolling = false, scrollIdleTimer = null, pendingPaint = false, progScroll = false;
var shellMode = '', rendered = {}, headerSig = null, popupSig = null, popupKindSig = '', popupSoundSig = '', avatarVer = {}, pendingAction = null; /* fix676 */
var pushed = false;
/* fix645: স্ক্রল আটকানো ঠিক — ডেটা না বদলালে paint নয়, presence ৩০ সেকেন্ডে একবার,
   মেম্বার map ও seen তালিকা প্রতি paint-এ একবারই বানানো হয়। */
var paintDirty = true, lastAccess = null, lastPresenceAt = 0, paintCount = 0;
var usersMap = null, seenEntries = null, seenEntriesFor = null;
/* fix656: টাইপিং ডট — আলাদা হালকা ডকুমেন্ট messApp/grouptyping {uid: সময়};
   মূল চ্যাট ডাটা ছোঁয়া হয় না, পুরো চ্যাট আবার আঁকা হয় না। */
var typingMap = {}, typingListening = false, typingSig = null, typingTimer = null;
var lastTypingSentAt = 0, typingIdleTimer = null, iAmTyping = false;
function notifyChatOpen(open) {
  try { if (window.MessAppBridge && window.MessAppBridge.setChatOpen) window.MessAppBridge.setChatOpen(!!open); } catch (e) {}
  setChatPresence(!!open); /* fix831 */
}
function chatPresenceActive() {
  return chatOpen && !!me() && !(B.accessOn && !B.accessOn()) &&
    !(typeof document !== 'undefined' && document.hidden) &&
    /* আলাপ পেজ/পপ-আপ সত্যিই স্ক্রিনে আছে কিনা (ঢোকার মুহূর্তে root বসতে সামান্য সময় লাগে) */
    (typeof document === 'undefined' || !!document.getElementById('gc-root') || Date.now() - chatOpenedAt < 2000);
}
function sendChatPresence(on, keepalive) {
  var m = me();
  var uid = on ? (m && m.id) : (chatPresenceUid || (m && m.id));
  if (!uid) return;
  var val = on ? Date.now() : -Date.now();
  chatPresenceLastAt = on ? val : 0;
  if (on) chatPresenceUid = uid; else chatPresenceUid = '';
  presenceMap[uid] = val;
  var patch = {}; patch[uid] = val;
  var send = function () {
    try {
      var pr = fetch(RTDB_CHAT + 'chatpresence.json', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch), keepalive: !!keepalive });
      if (pr && pr.catch) pr.catch(function () {});
      return pr;
    } catch (e) { return null; }
  };
  if (keepalive) { send(); return; }
  /* পরপর পাঠালে ক্রম ঠিক থাকবে — বের হওয়ার সংকেত আগেরটার আগে পৌঁছাবে না */
  chatPresenceChain = (chatPresenceChain || Promise.resolve()).then(send, send);
}
function tickChatPresence() {
  if (chatPresenceActive()) { if (Date.now() - chatPresenceLastAt >= 25000) sendChatPresence(true); }
  else if (chatPresenceUid) sendChatPresence(false);
}
function setChatPresence(open) {
  chatOpen = !!open;
  try {
    if (!chatPresenceBound && typeof document !== 'undefined' && document.addEventListener) {
      chatPresenceBound = true;
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { if (chatPresenceUid) sendChatPresence(false); }
        else tickChatPresence();
      });
      window.addEventListener('pagehide', function () { if (chatPresenceUid) sendChatPresence(false, true); });
    }
  } catch (e) {}
  if (chatOpen) {
    chatOpenedAt = Date.now();
    tickChatPresence();
    if (!chatPresenceTimer) chatPresenceTimer = setInterval(tickChatPresence, 30000);
  } else {
    if (chatPresenceTimer) { clearInterval(chatPresenceTimer); chatPresenceTimer = null; }
    if (chatPresenceUid) sendChatPresence(false);
  }
}
/* fix688: আলাপ বাবল — হেডলাইনের আলাপ আইকনে ক্লিক করলে আলাপ ছোট গোল
   বাবল হয়ে পাশে থাকবে, অ্যাপের অন্য সব ব্যবহার করা যাবে। বাবলে চাপ
   দিলে আবার খুলবে, টেনে নিচের ×-এ ছাড়লে কেটে যাবে। হেডলাইন/সাইজ/
   লেখা কিছুই বদলায়নি — শুধু আইকনটা ক্লিক করা যায়। বাবল থাকা অবস্থায়
   মেসেজ "দেখা" হয় না, না-পড়া সংখ্যা বাবলের কোণে জমে। */
var minimized = false, bubbleEl = null, bubbleBadgeEl = null, bubbleXEl = null;
var bubbleSession = false; /* fix692: বাবল কেটে না দিলে ব্যাক/←-এ আবার বাবলেই ফিরবে */
var nativeBubble = false;
var popupMode = false, popupWrapEl = null; /* fix690: বাবলে চাপে আলাপ বর্তমান পেজের উপর পপ-আপ */
function shellStyle() {
  return popupMode
    ? 'position:fixed;inset:12px;z-index:99990;background:#F2F8F4;display:flex;flex-direction:column;overflow:hidden;border-radius:22px;box-shadow:0 18px 50px rgba(15,23,42,.35)'
    : 'position:fixed;inset:0;z-index:99990;background:#F2F8F4;display:flex;flex-direction:column;height:100dvh;overflow:hidden';
}
function closePopup() {
  if (popupWrapEl && popupWrapEl.parentNode) popupWrapEl.parentNode.removeChild(popupWrapEl);
  popupWrapEl = null; popupMode = false; shellMode = '';
}
function openPopupChat() {
  bubbleSession = true;
  /* fix692: অ্যাপ বন্ধ অবস্থা থেকে বাবলে খুললে আগের সেভ করা আলাপ পেজটাই
     পুরো স্ক্রিনে না এসে, আগের/হোম পেজের উপর পপ-আপ হিসেবে খুলবে। */
  if (document.getElementById('gc-root') && !popupMode && B.goBack) B.goBack();
  minimized = false;
  hideBubble();
  if (!popupWrapEl) {
    popupWrapEl = document.createElement('div');
    popupWrapEl.id = 'gc-popup-wrap';
    popupWrapEl.style.cssText = 'position:fixed;inset:0;z-index:99989;background:rgba(15,23,42,.45)';
    popupWrapEl.innerHTML = '<div id="gc-root"></div>';
    popupWrapEl.addEventListener('click', function (e) { if (e.target === popupWrapEl) minimizeChat(); });
    document.body.appendChild(popupWrapEl);
  }
  popupMode = true;
  notifyChatOpen(true);
  ensureListener(); ensureInboxListener(); ensureTyping();
  ensureHistory();
  paintDirty = true; needCapture = true; unseenIds = null; wantBottom = true;
  if (data) captureUnseen();
  paint();
  markSeen();
  if (view === 'dm' && dmPeer) markInboxRead(dmPeer.id);
} /* fix690: APK-তে নেটিভ ওভারলে বাবল (অ্যাপ কাটলেও থাকে) */
function nativeShowBubble() {
  try {
    if (window.MessAppBridge && window.MessAppBridge.showBubble) {
      return !!window.MessAppBridge.showBubble(bubbleUnread());
    }
  } catch (e) {}
  return false;
}
function nativeHideBubble() {
  if (!nativeBubble) return;
  nativeBubble = false;
  try { if (window.MessAppBridge && window.MessAppBridge.hideBubble) window.MessAppBridge.hideBubble(); } catch (e) {}
}
function startBubbleTimer() {
  if (!bubbleTimer) bubbleTimer = setInterval(function () {
    if (!minimized) return;
    if (!me()) { dismissBubble(); return; } /* লগআউট হলে বাবল থাকবে না */
    updateBubbleBadge();
  }, 2000);
}
var bubbleDrag = null, bubbleTimer = null, suppressPop = false, popBound = false;
function bubbleUnread() {
  if (B.accessOn && !B.accessOn()) return 0;
  var m = me(); if (!m) return 0;
  var n = inboxUnreadTotal();
  if (groupData) {
    var seenTs = Number(groupData.seen && groupData.seen[m.id]) || 0;
    n += (groupData.msgs || []).filter(function (x) {
      return x && x.uid !== m.id && x.ts > seenTs && !x.delAll && !cardExpired(x) &&
        !(x.delFor && x.delFor.indexOf(m.id) !== -1);
    }).length;
  }
  return n;
}
function updateBubbleBadge() {
  var n = bubbleUnread();
  if (nativeBubble) { try { if (window.MessAppBridge && window.MessAppBridge.setBubbleBadge) window.MessAppBridge.setBubbleBadge(n); } catch (e) {} }
  if (!bubbleBadgeEl) return;
  bubbleBadgeEl.style.display = n > 0 ? 'flex' : 'none';
  bubbleBadgeEl.textContent = bn(n > 99 ? '99+' : n);
}
function bubblePos() {
  var w = window.innerWidth || 412, h = window.innerHeight || 800, pos = null;
  try { pos = JSON.parse(localStorage.getItem('gcBubblePos') || 'null'); } catch (e) {}
  var x = pos && typeof pos.x === 'number' ? pos.x : w - 70;
  var y = pos && typeof pos.y === 'number' ? pos.y : Math.round(h * 0.6);
  x = Math.max(8, Math.min(x, w - 64));
  y = Math.max(76, Math.min(y, h - 150));
  return { x: x, y: y };
}
function placeBubble(x, y, animate) {
  if (!bubbleEl) return;
  bubbleEl.style.transition = animate ? 'left .2s ease,top .2s ease,transform .15s ease,opacity .15s ease' : 'transform .15s ease,opacity .15s ease';
  bubbleEl.style.left = x + 'px';
  bubbleEl.style.top = y + 'px';
}
function ensureBubble() {
  if (bubbleEl) return;
  bubbleEl = document.createElement('div');
  bubbleEl.id = 'gc-bubble';
  bubbleEl.setAttribute('role', 'button');
  bubbleEl.setAttribute('aria-label', 'আলাপ খুলুন');
  bubbleEl.style.cssText = 'position:fixed;z-index:99980;width:56px;height:56px;display:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;cursor:pointer';
  bubbleEl.innerHTML =
    '<div data-gc-bubble-circle="1" style="width:56px;height:56px;border-radius:50%;background:#059669;border:2.5px solid #fff;box-shadow:0 6px 18px rgba(15,23,42,.35);display:flex;align-items:center;justify-content:center;box-sizing:border-box">' +
    '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/><circle cx="8" cy="12" r="1.15" fill="#fff" stroke="none"/><circle cx="12" cy="12" r="1.15" fill="#fff" stroke="none"/><circle cx="16" cy="12" r="1.15" fill="#fff" stroke="none"/></svg></div>' +
    '<span data-gc-bubble-badge="1" style="position:absolute;top:-4px;right:-4px;background:#DC2626;color:#fff;font-size:11px;font-weight:800;min-width:21px;height:21px;padding:0 5px;border-radius:999px;display:none;align-items:center;justify-content:center;box-sizing:border-box;line-height:1;border:2px solid #fff"></span>';
  bubbleBadgeEl = bubbleEl.querySelector('[data-gc-bubble-badge]');
  bubbleXEl = document.createElement('div');
  bubbleXEl.id = 'gc-bubble-x';
  bubbleXEl.style.cssText = 'position:fixed;z-index:99979;left:50%;bottom:26px;transform:translateX(-50%);width:64px;height:64px;border-radius:50%;background:#DC2626;border:2.5px solid #fff;box-shadow:0 8px 22px rgba(15,23,42,.4);display:none;align-items:center;justify-content:center;color:#fff;font-size:30px;font-weight:800;line-height:1;pointer-events:none;transition:transform .15s ease;box-sizing:border-box';
  bubbleXEl.textContent = '✕';
  document.body.appendChild(bubbleXEl);
  document.body.appendChild(bubbleEl);
  bubbleEl.addEventListener('pointerdown', function (e) {
    if (!minimized) return;
    e.preventDefault();
    var r = bubbleEl.getBoundingClientRect();
    bubbleDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false, nearX: false, at: Date.now() };
    try { bubbleEl.setPointerCapture(e.pointerId); } catch (err) {}
  });
  bubbleEl.addEventListener('pointermove', function (e) {
    if (!bubbleDrag || e.pointerId !== bubbleDrag.id) return;
    var dx = e.clientX - bubbleDrag.sx, dy = e.clientY - bubbleDrag.sy;
    if (!bubbleDrag.moved && Math.abs(dx) + Math.abs(dy) < 7) return;
    bubbleDrag.moved = true;
    bubbleXEl.style.display = 'flex';
    var w = window.innerWidth || 412, h = window.innerHeight || 800;
    var x = Math.max(0, Math.min(bubbleDrag.ox + dx, w - 56));
    var y = Math.max(0, Math.min(bubbleDrag.oy + dy, h - 56));
    placeBubble(x, y, false);
    var xr = bubbleXEl.getBoundingClientRect();
    var dist = Math.hypot(x + 28 - (xr.left + 32), y + 28 - (xr.top + 32));
    bubbleDrag.nearX = dist < 72;
    bubbleXEl.style.transform = 'translateX(-50%) scale(' + (bubbleDrag.nearX ? '1.2' : '1') + ')';
    bubbleEl.style.transform = bubbleDrag.nearX ? 'scale(.82)' : '';
    bubbleEl.style.opacity = bubbleDrag.nearX ? '.85' : '';
  });
  var endDrag = function (e, cancelled) {
    if (!bubbleDrag || e.pointerId !== bubbleDrag.id) return;
    var d = bubbleDrag; bubbleDrag = null;
    bubbleXEl.style.display = 'none';
    bubbleXEl.style.transform = 'translateX(-50%)';
    bubbleEl.style.transform = ''; bubbleEl.style.opacity = '';
    if (!d.moved) { if (!cancelled && Date.now() - d.at < 700) reopenChat(); return; }
    if (d.nearX && !cancelled) { dismissBubble(); return; }
    var w = window.innerWidth || 412, h = window.innerHeight || 800;
    var r = bubbleEl.getBoundingClientRect();
    var x = (r.left + 28 < w / 2) ? 8 : w - 64;
    var y = Math.max(76, Math.min(r.top, h - 150));
    placeBubble(x, y, true);
    try { localStorage.setItem('gcBubblePos', JSON.stringify({ x: x, y: y })); } catch (err) {}
  };
  bubbleEl.addEventListener('pointerup', function (e) { endDrag(e, false); });
  bubbleEl.addEventListener('pointercancel', function (e) { endDrag(e, true); });
}
function showBubble() {
  ensureBubble();
  var pos = bubblePos();
  bubbleEl.style.display = 'block';
  bubbleEl.style.transform = ''; bubbleEl.style.opacity = '';
  placeBubble(pos.x, pos.y, false);
  updateBubbleBadge();
  startBubbleTimer();
}
function hideBubble() {
  nativeHideBubble();
  if (bubbleEl) bubbleEl.style.display = 'none';
  if (bubbleXEl) bubbleXEl.style.display = 'none';
  bubbleDrag = null;
}
function dismissBubble() {
  bubbleSession = false;
  minimized = false;
  buzz(30);
  if (bubbleEl) { bubbleEl.style.transform = 'scale(.6)'; bubbleEl.style.opacity = '0'; }
  setTimeout(hideBubble, 150);
}
function restoreBubble() { /* fix692: ব্যাক/কার্ডের কাজ শেষে বাবল আবার দেখাবে */
  bubbleSession = true;
  minimized = true;
  notifyChatOpen(false);
  /* fix690: APK হলে নেটিভ বাবল স্ক্রিনে পপ-আপ হয়ে থাকবে (অ্যাপ কাটলেও);
     অনুমতি না থাকলে/ব্রাউজারে আগের ওয়েব বাবলই দেখাবে। */
  nativeBubble = nativeShowBubble();
  if (nativeBubble) { startBubbleTimer(); updateBubbleBadge(); }
  else showBubble();
}
function minimizeChat() {
  stopLockTimer();
  if (minimized) return;
  buzz(30);
  if (showOnlineList) setOnlineList(false);
  showEmojiPanel = false; reactBarId = null; showDelPopup = false;
  showConfirmPopup = false; showAdminMenu = false; photoViewId = null;
  mentionQuery = null; mentionStart = -1;
  if (rec) cancelRec(true);
  if (playState.id) stopPlayback();
  clearTimeout(typingIdleTimer); if (iAmTyping) sendTyping(false);
  restoreBubble();
  if (pushed) { suppressPop = true; try { history.back(); } catch (e) { suppressPop = false; pushed = false; } }
  /* fix690: পেজ কাটবে না — পপ-আপ হলে শুধু পপ-আপ বন্ধ, নিচের পেজ যেমন ছিল;
     আলাপ পেজ থেকে হলে আগের পেজে ফিরবে। */
  if (popupMode) closePopup();
  else if (B.goBack) B.goBack();
  else if (B.goHome) B.goHome();
}
function reopenChat() {
  if (!minimized) return;
  buzz(30);
  openPopupChat(); /* fix690: ভিতরে নেবে না, বর্তমান পেজের উপর পপ-আপ খুলবে */
}
function openFromBubble() { /* fix690: নেটিভ বাবলে চাপ দিলে বর্তমান পেজের উপর পপ-আপ খুলবে */
  buzz(30);
  nativeBubble = true; /* fix692: নোটিফিকেশন/ঠান্ডা অবস্থা থেকে খুললেও নেটিভ বাবলটা পপ-আপের উপরে থাকবে না */
  openPopupChat();
}
var lastMarkTs = 0;
try { var _c = JSON.parse(localStorage.getItem('gcCache598') || 'null');
  if (_c && Array.isArray(_c.msgs)) { data = { msgs: _c.msgs, seen: _c.seen || {} }; groupData = data; loading = false; } } catch (e) {}
function saveCache() { try { if (groupData) localStorage.setItem('gcCache598', JSON.stringify({ msgs: groupData.msgs.slice(-MAX), seen: groupData.seen })); } catch (e) {} }

function esc(s) { return B.esc ? B.esc(s) : String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function bn(v) { return B.bn ? B.bn(String(v)) : String(v); }
function me() { return B.me ? B.me() : null; }
function users() { return B.users ? B.users() : []; }
function refreshUsersMap() {
  usersMap = {};
  users().forEach(function (u) { usersMap[u.id] = u; });
}
function userById(id) {
  if (!usersMap) refreshUsersMap();
  return usersMap[id] || null;
}
function toast(m, t) { if (B.toast) B.toast(m, t); }
/* fix655: হালকা ভাইব্রেশন + ইমোজি শব্দ (ছোট উঠতি পপ)
   fix657: রিফ্রেশে ১৯ নম্বর নমুনার ধাঁচে শব্দ — একই ওয়েব অডিও পপ
   fix659: পাঠানোতে কোনো শব্দ নয়; ইমোজিতে ২৬ নম্বর নমুনার ধাঁচে শব্দ */
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
var reactCtx = null;
function chatPop(f1, f2, dur, vol) {
  try {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!reactCtx) reactCtx = new AC();
    var play = function () {
      var t = reactCtx.currentTime, o = reactCtx.createOscillator(), g = reactCtx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f1, t);
      o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.01);
      o.connect(g); g.connect(reactCtx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    };
    if (reactCtx.state === 'suspended') reactCtx.resume().then(play).catch(function () {}); else play();
  } catch (e) {}
}
function reactSound() { chatPop(520, 800, 0.09, 0.27); } /* fix659: ২৬ নম্বর নমুনার ধাঁচে */
function refreshSound() { chatPop(930, 550, 0.14, 0.30); }
function groupRef() { return rtRef('groupchat'); }
function dmDocId(a, b) { return 'dm-' + [a, b].sort().join('__'); }
function ref() {
  if (view === 'dm' && dmPeer && me()) return rtRef(dmDocId(me().id, dmPeer.id));
  return groupRef();
}
function inboxRef(uid) { return uid ? rtRef('inbox-' + uid) : null; }
function parseIndex(snap) {
  if (!snap || !snap.exists) return { threads: {} };
  var d = snap.data() || {};
  try { var p = JSON.parse(d.data || '{}'); return { threads: (p.threads && typeof p.threads === 'object') ? p.threads : {}, legacyMerged: p.legacyMerged || 0 }; }
  catch (e) { return { threads: {} }; }
}
function threadSnippet(x) {
  if (!x) return '';
  if (x.pop) return String((x.pop.title || '') + (x.pop.body ? ' — ' + x.pop.body : '')).slice(0, 80); /* fix674 */
  if (x.voice) return '🎤 ভয়েস মেসেজ';
  if (x.photo) return '🖼️ ছবি';
  if (x.emoji && SEND_EMOJIS.indexOf(x.emoji) !== -1) return x.emoji + ' বড় ইমোজি';
  if (x.poll) return '📊 ভোট: ' + String(x.poll.q || '').slice(0, 60);
  return String(x.text || '').slice(0, 80);
}
function inboxUnreadTotal() {
  var n = 0, th = inboxIndex.threads || {};
  Object.keys(th).forEach(function (k) { n += Number(th[k] && th[k].unread) || 0; });
  return n;
}
/* fix670: আলাপ বাটনের সংখ্যা — গ্রুপে থাকলে দেখা হচ্ছে, তাই ০ */
function groupUnreadTotal() {
  var m = me(); if (!m || !groupData || view === 'group') return 0;
  var seenTs = Number(groupData.seen && groupData.seen[m.id]) || 0;
  return (groupData.msgs || []).filter(function (x) {
    return x && x.uid !== m.id && x.ts > seenTs && !x.delAll && !cardExpired(x) &&
      !(x.delFor && x.delFor.indexOf(m.id) !== -1);
  }).length;
}
function ensureInboxListener() {
  var m = me(); if (!m) return;
  if (inboxListening && inboxForId === m.id) return;
  var r = null; try { r = inboxRef(m.id); } catch (e) {}
  if (!r) { setTimeout(ensureInboxListener, 250); return; }
  inboxListening = true; inboxForId = m.id;
  ensureLegacyMerge('inbox-' + m.id, 'inbox');
  r.onSnapshot(function (snap) {
    inboxIndex = parseIndex(snap);
    if (view === 'dm' && dmPeer && !minimized) {
      var th = inboxIndex.threads[dmPeer.id];
      if (th && Number(th.unread) > 0) markInboxRead(dmPeer.id);
    }
    if (minimized) updateBubbleBadge(); /* fix688 */
    if (document.getElementById('gc-root')) { paintDirty = true; schedulePaint(); }
  }, function () {});
}
function markInboxRead(peerId) {
  var m = me();
  if (!m) return;
  if (inboxIndex.threads[peerId]) inboxIndex.threads[peerId].unread = 0;
  var id = 'inbox-' + m.id;
  rtTransactDocs([{ id: id, parse: parseIndex }], function (payloads) {
    var idx = payloads[id];
    if (idx.threads[peerId]) { idx.threads[peerId].unread = 0; idx.threads[peerId].popUnreadKeys = []; }
    var w = {}; w[id] = idx;
    return { writes: w, result: idx };
  }).catch(function () {});
  var db = B.cloudDb ? B.cloudDb() : null, lr = legacyRef(id);
  if (db && lr) {
    db.runTransaction(function (tx) {
      return tx.get(lr).then(function (snap) {
        var idx = parseIndex(snap);
        if (idx.threads[peerId]) { idx.threads[peerId].unread = 0; idx.threads[peerId].popUnreadKeys = []; }
        tx.set(lr, { data: JSON.stringify(idx), updatedAt: Date.now() });
      });
    }).catch(function () {});
  }
}
function resetTransient() {
  showEmojiPanel = false; showPollForm = false; photoViewId = null; reactBarId = null; replyTo = null;
  mentionQuery = null; mentionStart = -1; mentionPicks = [];
  selectMode = false; selected = {}; showDelPopup = false; showConfirmPopup = false;
  editId = null; showAdminMenu = false;
  if (rec) cancelRec(true); if (playState.id) stopPlayback();
  clearTimeout(typingIdleTimer); if (iAmTyping) sendTyping(false);
}
function switchView(v, peer) {
  if (B.accessOn && !B.accessOn()) return;
  resetTransient();
  if (showOnlineList) setOnlineList(false);
  if (dmUnsub) { try { dmUnsub(); } catch (e) {} dmUnsub = null; }
  view = v; dmPeer = peer || null; inboxQuery = '';
  draft = ''; lastMarkTs = 0; needCapture = true; unseenIds = null; wantBottom = true;
  if (v === 'dm' && dmPeer) {
    data = { msgs: [], seen: {} }; loading = true; loadErr = false;
    ensureInboxListener(); fetchPresence(true);
    markInboxRead(dmPeer.id);
    var peerId = dmPeer.id, r = ref();
    ensureLegacyMerge(dmDocId(me().id, peerId), 'chat');
    if (r) dmUnsub = r.onSnapshot(function (snap) {
      if (view !== 'dm' || !dmPeer || dmPeer.id !== peerId) return;
      var oldIds = {};
      if (data) data.msgs.forEach(function (x) { oldIds[x.id] = 1; });
      data = parseDoc(snap); loading = false; loadErr = false;
      var mSelf = me();
      if (mSelf && data.msgs.some(function (x) { return x.uid === mSelf.id && !oldIds[x.id]; })) wantBottom = true;
      if (needCapture) captureUnseen();
      paintDirty = true; schedulePaint(); markSeen();
    }, function () { if (view === 'dm') { loading = false; loadErr = true; paintDirty = true; schedulePaint(); } });
  } else {
    data = groupData; loading = !groupData; loadErr = false;
    if (v === 'inbox') { ensureInboxListener(); fetchPresence(true); }
    if (v === 'group' && data) captureUnseen();
  }
  shellMode = ''; paintDirty = true; paint(); paintInputBar();
}
function openInbox() { buzz(30); switchView('inbox'); }
function openGroup() { buzz(30); switchView('group'); }
function openDm(peerId, fromInbox) {
  var u = userById(peerId); if (!u || (me() && u.id === me().id && !fromInbox)) return; /* fix674: নিজের নোটিশ শুধু ইনবক্স তালিকা থেকে */
  buzz(30); switchView('dm', u);
}
function backToInbox() { buzz(30); switchView('inbox'); }
function parseDoc(snap) {
  if (!snap || !snap.exists) return { msgs: [], seen: {} };
  var d = snap.data() || {};
  try { var p = JSON.parse(d.data || '{}'); return { msgs: Array.isArray(p.msgs) ? p.msgs : [], seen: (p.seen && typeof p.seen === 'object') ? p.seen : {}, legacyMerged: p.legacyMerged || 0 }; }
  catch (e) { return { msgs: [], seen: {} }; }
}
function cardExpired(x) {
  /* fix647: পপআপ কার্ডের মেয়াদ — সাধারণ ৪৮ ঘণ্টা, মিটিং কার্ড মিটিং+১ ঘণ্টা।
     সার্ভার মুছে ফেলে; ফোনেও ঠিক সময়ে লুকিয়ে যায়। মানুষের মেসেজ নয়। */
  if (!x || !x.ts) return false;
  if (x.voice || x.photo || x.poll) return Date.now() >= x.ts + 24 * 3600 * 1000; /* fix660/672/677: ভয়েস/ছবি/ভোট ২৪ ঘণ্টা */
  if (!x.pop) return Date.now() >= x.ts + 60 * 24 * 3600 * 1000; /* fix673: লেখা মেসেজ ৬০ দিন (গ্রুপ+ইনবক্স) */
  if (x.pop.personal) return Date.now() >= x.ts + 12 * 3600 * 1000; /* fix674: ইনবক্সের ব্যক্তিগত কার্ড ১২ ঘণ্টা */
  var exp = x.ts + 48 * 3600 * 1000; /* fix650 */
  if (x.pop.k === 'meeting') {
    if (x.pop.meetingAt) exp = Number(x.pop.meetingAt) + 3600 * 1000;
    else if (B.state && B.state.meeting && B.state.meeting.date && B.state.meeting.time) {
      var q = (B.state.meeting.date + ' ' + B.state.meeting.time).split(/[- :]/).map(Number);
      var dt = Date.UTC(q[0], q[1] - 1, q[2], q[3] - 6, q[4]);
      if (dt > x.ts) exp = dt + 3600 * 1000;
    }
  }
  return Date.now() >= exp;
}
function cardExpiry(x) {
  if (!x || !x.ts) return 0;
  if (x.voice || x.photo || x.poll) return x.ts + 24 * 3600 * 1000; /* fix660/672/677 */
  if (!x.pop) return x.ts + 60 * 24 * 3600 * 1000; /* fix673 */
  if (x.pop.personal) return x.ts + 12 * 3600 * 1000; /* fix674 */
  var exp = x.ts + 48 * 3600 * 1000;
  if (x.pop.k === 'meeting') {
    if (x.pop.meetingAt) exp = Number(x.pop.meetingAt) + 3600 * 1000;
    else if (B.state && B.state.meeting && B.state.meeting.date && B.state.meeting.time) {
      var q = (B.state.meeting.date + ' ' + B.state.meeting.time).split(/[- :]/).map(Number);
      var dt = Date.UTC(q[0], q[1] - 1, q[2], q[3] - 6, q[4]);
      if (dt > x.ts) exp = dt + 3600 * 1000;
    }
  }
  return exp;
}
function countdownText(exp) {
  var sec = Math.max(0, Math.floor((exp - Date.now()) / 1000));
  var h = Math.floor(sec / 3600), mn = Math.floor((sec % 3600) / 60), ss = sec % 60;
  return '◷ আর ' + bn(h) + ':' + bn(String(mn).padStart(2, '0')) + ':' + bn(String(ss).padStart(2, '0'));
}
/* fix654: কাউন্টডাউন প্রতি সেকেন্ডে শুধু লেখাটুকু বদলায় — পুরো চ্যাট আঁকা নয়,
   স্ক্রল আটকায় না। চ্যাট বন্ধ থাকলে টাইমার বন্ধ। মেয়াদ শেষে কার্ড আগের নিয়মে মুছবে। */
var countdownTimer = null;
function tickCountdown() {
  if (!document.getElementById('gc-root')) { clearInterval(countdownTimer); countdownTimer = null; return; }
  var els = document.querySelectorAll('[data-gc-countdown]');
  var expired = false;
  for (var i = 0; i < els.length; i++) {
    var exp = Number(els[i].getAttribute('data-gc-countdown'));
    if (Date.now() >= exp) expired = true;
    var t = countdownText(exp);
    if (els[i].textContent !== t) els[i].textContent = t;
  }
  if (expired) { paintDirty = true; schedulePaint(); }
}
function ensureCountdownTimer() {
  if (!countdownTimer) countdownTimer = setInterval(tickCountdown, 1000);
}
function visibleMsgs() {
  var m = me(); if (!data || !m) return [];
  return data.msgs.filter(function (x) { return x && !x.delAll && !cardExpired(x) && !(x.delFor && x.delFor.indexOf(m.id) !== -1); });
}
function unseenList() {
  var m = me(); if (!data || !m) return [];
  var seenTs = Number(data.seen[m.id]) || 0;
  return visibleMsgs().filter(function (x) { return x.uid !== m.id && x.ts > seenTs; });
}

/* ---------- ডাটা লোড / রিয়েলটাইম ---------- */
/* fix609: স্ক্রল চলার সময় repaint থামিয়ে রাখা হয় — স্ক্রল থামলেই আঁকা হয়,
   তাই আঙুলের গতি (momentum) মরে না, স্ক্রল আটকায় না। */
function schedulePaint() {
  var acc = !(B.accessOn && !B.accessOn());
  if (acc !== lastAccess) paintDirty = true;
  if (scrolling) { pendingPaint = true; return; }
  /* fix645: কিছু না বদলালে আবার আঁকা নয় — মূল render/seen প্রতিধ্বনিতে
     স্ক্রলের মাঝে ভারী paint ঢুকবে না। খোলস না থাকলে অবশ্যই আঁকতে হবে। */
  if (!paintDirty && (document.getElementById('gc-msgs') || shellMode === 'off')) return;
  paint();
}
function ensureListener() {
  if (listening) return;
  var r = null;
  try { r = groupRef(); } catch (e) { r = null; }
  if (!r) { setTimeout(ensureListener, 250); return; }
  listening = true;
  ensureLegacyMerge('groupchat', 'chat');
  r.onSnapshot(function (snap) {
    var oldIds = {};
    if (groupData) groupData.msgs.forEach(function (x) { oldIds[x.id] = 1; });
    groupData = parseDoc(snap); saveCache();
    if (minimized) updateBubbleBadge(); /* fix688 */
    if (view !== 'group') { if (document.getElementById('gc-root')) { paintDirty = true; schedulePaint(); } return; } /* ইনবক্সে থাকলেও গ্রুপ বাটনের সংখ্যা হালনাগাদ */
    data = groupData; loading = false; loadErr = false;
    /* নিজের পাঠানো নতুন মেসেজ এলেই শুধু নিচে নামবে */
    var mSelf = me();
    if (mSelf && data.msgs.some(function (x) { return x.uid === mSelf.id && !oldIds[x.id]; })) wantBottom = true;
    if (needCapture) { captureUnseen(); }
    paintDirty = true;
    schedulePaint();
    markSeen();
  }, function () { if (view === 'group') { loading = false; if (!data) loadErr = true; paintDirty = true; schedulePaint(); } });
}
function captureUnseen() {
  needCapture = false;
  unseenIds = {};
  unseenList().forEach(function (x) { unseenIds[x.id] = 1; });
}
function markSeen() {
  if (minimized) return; /* fix688: বাবল থাকা অবস্থায় দেখা হবে না */
  if (B.accessOn && !B.accessOn()) return;
  var m = me(); if (!m || !data) return;
  var un = unseenList(); if (!un.length) return;
  var maxTs = un[un.length - 1].ts;
  if (maxTs <= lastMarkTs) return;
  lastMarkTs = maxTs;
  transact(function (d) { if ((Number(d.seen[m.id]) || 0) < maxTs) d.seen[m.id] = maxTs; }, false, true);
}
/* fix697: লেখা আগে RTDB-তে (শর্তসাপেক্ষ), তারপর পুরনো Firestore-এও একই
   বদল (পুরনো ফোনের জন্য)। seen-এর মতো হালকা লেখায় noDual। */
function transact(mut, forceGroup, noDual) {
  var m = me();
  var isDm = !forceGroup && view === 'dm' && dmPeer && m;
  var ctx = {
    isDm: !!isDm, me: m, peer: isDm ? dmPeer : null,
    docId: isDm ? dmDocId(m.id, dmPeer.id) : 'groupchat'
  };
  var docs = [{ id: ctx.docId, parse: parseDoc }];
  if (isDm) {
    docs.push({ id: 'inbox-' + m.id, parse: parseIndex });
    if (ctx.peer.id !== m.id) docs.push({ id: 'inbox-' + ctx.peer.id, parse: parseIndex });
    docs.push({ id: 'dmnotify', parse: function (snap) {
      var d = snap && snap.exists ? snap.data() : {};
      try { var q = JSON.parse(d.data || '{}'); return { items: Array.isArray(q.items) ? q.items : [] }; }
      catch (e) { return { items: [] }; }
    } });
  }
  var build = function (payloads) {
    var d = payloads[ctx.docId];
    var before = {};
    d.msgs.forEach(function (x) { before[x.id] = 1; });
    mut(d); dedupeMsgs(d);
    if (d.msgs.length > MAX) d.msgs = d.msgs.slice(-MAX);
    var writes = {};
    writes[ctx.docId] = d;
    if (!isDm) return { writes: writes, result: d };
    var peer = ctx.peer;
    var fresh = d.msgs.filter(function (x) { return x && !before[x.id] && x.uid === m.id; });
    var last = null;
    for (var i = d.msgs.length - 1; i >= 0; i--) {
      var x = d.msgs[i];
      if (x && !x.delAll && !cardExpired(x)) { last = x; break; }
    }
    var myIdx = payloads['inbox-' + m.id];
    var peerIdx = peer.id === m.id ? myIdx : payloads['inbox-' + peer.id];
    var summary = last ? { ts: last.ts, text: threadSnippet(last), from: last.uid } : null;
    var changed = false;
    (peer.id === m.id ? [[myIdx, peer.id, true]] : [[myIdx, peer.id, true], [peerIdx, m.id, false]]).forEach(function (cfg) {
      var idx = cfg[0], key = cfg[1], mine = cfg[2];
      var prev = idx.threads[key] || {};
      var next = summary ? { ts: summary.ts, text: summary.text, from: summary.from, unread: Number(prev.unread) || 0, popKeys: Array.isArray(prev.popKeys) ? prev.popKeys.slice(-50) : [], popUnreadKeys: Array.isArray(prev.popUnreadKeys) ? prev.popUnreadKeys.slice(-50) : [] } : null;
      if (next && fresh.length) next.unread = mine ? 0 : (Number(prev.unread) || 0) + fresh.length;
      if (JSON.stringify(prev) !== JSON.stringify(next || {})) changed = true;
      if (next) idx.threads[key] = next; else delete idx.threads[key];
    });
    if (changed) {
      writes['inbox-' + m.id] = myIdx;
      if (peer.id !== m.id) writes['inbox-' + peer.id] = peerIdx;
    }
    if (fresh.length && peer.id !== m.id) {
      var nq = payloads['dmnotify'];
      fresh.forEach(function (x) {
        if (!nq.items.some(function (it) { return it && it.id === x.id; })) {
          nq.items.push({ id: x.id, from: m.id, to: peer.id, ts: x.ts, text: threadSnippet(x) });
        }
      });
      nq.items = nq.items.slice(-200);
      writes['dmnotify'] = nq;
    }
    return { writes: writes, result: d };
  };
  return rtTransactDocs(docs, build).then(function (d) {
    if (!noDual) legacyTransact(ctx, mut).catch(function () {});
    return d;
  });
}
function legacyTransact(ctx, mut) {
  var db = B.cloudDb ? B.cloudDb() : null;
  var r = legacyRef(ctx.docId);
  if (!db || !r) return Promise.reject(new Error('offline'));
  var isDm = ctx.isDm;
  if (!isDm) {
    return db.runTransaction(function (tx) {
      return tx.get(r).then(function (snap) {
        var d = parseDoc(snap);
        mut(d); dedupeMsgs(d);
        if (d.msgs.length > MAX) d.msgs = d.msgs.slice(-MAX);
        tx.set(r, { data: JSON.stringify(d), updatedAt: Date.now() });
        return d;
      });
    });
  }
  /* fix669: dm লেখার সঙ্গে দুজনের ইনবক্স তালিকা আর জানানের সারি একই
     লেনদেনে হালনাগাদ — তালিকা/জানান কখনো মেসেজের সঙ্গে মিল ছাড়া নয়। */
  var m = ctx.me, peer = ctx.peer;
  var myIdxRef = legacyRef('inbox-' + m.id), peerIdxRef = legacyRef('inbox-' + peer.id);
  var notifyRef = legacyRef('dmnotify');
  return db.runTransaction(function (tx) {
    return Promise.all([tx.get(r), tx.get(myIdxRef), tx.get(peerIdxRef), notifyRef ? tx.get(notifyRef) : Promise.resolve(null)])
      .then(function (snaps) {
        var d = parseDoc(snaps[0]);
        var before = {};
        d.msgs.forEach(function (x) { before[x.id] = 1; });
        mut(d); dedupeMsgs(d);
        if (d.msgs.length > MAX) d.msgs = d.msgs.slice(-MAX);
        tx.set(r, { data: JSON.stringify(d), updatedAt: Date.now() });
        var fresh = d.msgs.filter(function (x) { return x && !before[x.id] && x.uid === m.id; });
        var last = null;
        for (var i = d.msgs.length - 1; i >= 0; i--) {
          var x = d.msgs[i];
          if (x && !x.delAll && !cardExpired(x)) { last = x; break; }
        }
        var myIdx = parseIndex(snaps[1]), peerIdx = (peer.id === m.id ? myIdx : parseIndex(snaps[2])); /* fix674: নিজের নোটিশে একটাই সূচি */
        var summary = last ? { ts: last.ts, text: threadSnippet(last), from: last.uid } : null;
        var changed = false;
        (peer.id === m.id ? [[myIdx, peer.id, true]] : [[myIdx, peer.id, true], [peerIdx, m.id, false]]).forEach(function (cfg) { /* fix674 */
          var idx = cfg[0], key = cfg[1], mine = cfg[2];
          var prev = idx.threads[key] || {};
          var next = summary ? { ts: summary.ts, text: summary.text, from: summary.from, unread: Number(prev.unread) || 0, popKeys: Array.isArray(prev.popKeys) ? prev.popKeys.slice(-50) : [], popUnreadKeys: Array.isArray(prev.popUnreadKeys) ? prev.popUnreadKeys.slice(-50) : [] } : null; /* fix674: কার্ডের ডবল-রোধের চিহ্ন থাকে */
          if (next && fresh.length) next.unread = mine ? 0 : (Number(prev.unread) || 0) + fresh.length;
          if (JSON.stringify(prev) !== JSON.stringify(next || {})) changed = true;
          if (next) idx.threads[key] = next; else delete idx.threads[key];
        });
        if (changed) {
          tx.set(myIdxRef, { data: JSON.stringify(myIdx), updatedAt: Date.now() });
          if (peer.id !== m.id) tx.set(peerIdxRef, { data: JSON.stringify(peerIdx), updatedAt: Date.now() });
        }
        if (fresh.length && notifyRef && peer.id !== m.id) { /* fix674: নিজের নোটিশে জানান নয় */
          var nq = { items: [] };
          try { nq = JSON.parse(((snaps[3] && snaps[3].exists && snaps[3].data()) || {}).data || '{}'); } catch (e) {}
          if (!Array.isArray(nq.items)) nq.items = [];
          fresh.forEach(function (x) {
            nq.items.push({ id: x.id, from: m.id, to: peer.id, ts: x.ts, text: threadSnippet(x) });
          });
          nq.items = nq.items.slice(-200);
          tx.set(notifyRef, { data: JSON.stringify(nq), updatedAt: Date.now() });
        }
        return d;
      });
  });
}
function fetchPresence(force) {
  var nowMs = Date.now();
  if (!force && nowMs - lastPresenceAt < 30000) return; /* fix645: ৩০ সেকেন্ডের আগে আবার নয় */
  lastPresenceAt = nowMs;
  try {
    fetch(RTDB_CHAT + 'chatpresence.json') /* fix831: আলাপের অনলাইন শুধু আলাপে থাকলে */.then(function(r){if(!r.ok)throw 0;return r.json()}).then(function (d) {
      presenceMap = d || {};
      var now = Date.now();
      onlineCount = onlineListData().filter(function (e) { return e.online; }).length; /* fix664: বাটন আর তালিকার সংখ্যা একই */
      paintHeader();
      if (view !== 'group' && document.getElementById('gc-root')) { paintDirty = true; schedulePaint(); }
      if (showOnlineList) paintOnlineList();
      var key = Object.keys(presenceMap).filter(function (id) { var t = Number(presenceMap[id]); return t > 0 && now - t < 150000; }).sort().join(',');
      if (key !== presenceKey) { presenceKey = key; paintDirty = true; if (document.getElementById('gc-root')) schedulePaint(); }
    }).catch(function () {});
  } catch (e) {}
}

/* ---------- fix656: টাইপিং ডট ডট ---------- */
function typingRef() { return rtRef('grouptyping'); }
function sendTyping(on) {
  var m = me(); if (!m) return;
  if (B.accessOn && !B.accessOn()) return;
  var now = Date.now();
  if (on && now - lastTypingSentAt < 2500) return; /* হালকা: ২.৫ সেকেন্ডে একবারের বেশি নয় */
  lastTypingSentAt = on ? now : 0;
  iAmTyping = !!on;
  try {
    var r = typingRef(); if (!r) return;
    var patch = {}; patch[m.id] = on ? now : 0;
    var pr = r.set(patch, { merge: true });
    if (pr && pr.catch) pr.catch(function () {});
  } catch (e) {}
}
function noteTyping(v) {
  clearTimeout(typingIdleTimer);
  if (v && String(v).trim()) {
    sendTyping(true);
    typingIdleTimer = setTimeout(function () { sendTyping(false); }, 4000); /* লেখা থামালে মিলিয়ে যাবে */
  } else if (iAmTyping) sendTyping(false);
}
function typingUsers() {
  var m = me(); if (!m) return [];
  if (B.accessOn && !B.accessOn()) return [];
  var now = Date.now(), out = [];
  if (view === 'inbox') return [];
  Object.keys(typingMap).forEach(function (uid) {
    if (uid === m.id) return; /* নিজেরটা নিজে দেখবে না */
    if (view === 'dm' && (!dmPeer || uid !== dmPeer.id)) return; /* ইনবক্সে শুধু ওইজনেরটা */
    var ts = Number(typingMap[uid]) || 0;
    if (!ts || now - ts >= 6000) return; /* ৬ সেকেন্ডের পুরনো = থেমে গেছে */
    var u = userById(uid); if (!u) return;
    out.push({ uid: uid, ts: ts, name: u.role === 'admin' ? 'মেইন এডমিন' : String(u.name || '').trim(), role: u.role === 'admin' ? 'main' : (u.role || 'member') });
  });
  out.sort(function (a, b) { return a.ts - b.ts; });
  return out.filter(function (x) { return x.name; });
}
function typingHtml() {
  var list = typingUsers();
  if (!list.length) return '';
  var avatars = list.slice(0, 3).map(function (x, i) {
    return '<span style="display:inline-block;' + (i ? 'margin-left:-13px;' : '') + 'position:relative;z-index:' + (3 - i) + '">' +
      avatarHtml({ uid: x.uid, name: x.name, role: x.role }, 34) + '</span>';
  }).join('');
  var label;
  if (list.length === 1) label = list[0].name + ' লিখছেন...';
  else if (list.length === 2) label = list[0].name + ' ও ' + list[1].name + ' লিখছেন...';
  else label = list[0].name + ', ' + list[1].name + ' ও আরও ' + bn(list.length - 2) + ' জন লিখছেন...';
  var dots = [0, 1, 2].map(function (i) {
    return '<span style="width:8px;height:8px;border-radius:50%;background:#64748B;display:inline-block;animation:gcTypingDot 1.2s infinite;animation-delay:' + (i * 0.18) + 's"></span>';
  }).join('');
  return '<div style="padding:4px 13px 8px;background-color:#F2F8F4">' +
    '<div style="display:flex;align-items:center;gap:8px">' + avatars +
    '<div style="background:#fff;border:1px solid #E2E8F0;border-radius:6px 18px 18px 18px;padding:11px 15px;display:flex;gap:5px;align-items:center;box-shadow:0 1px 2px rgba(0,0,0,.06)">' + dots + '</div></div>' +
    '<div style="font-size:11.5px;color:#64748B;margin-top:3px;margin-left:2px">' + esc(label) + '</div></div>';
}
function paintTyping() {
  var el = document.getElementById('gc-typing');
  if (!el) return;
  var html = typingHtml();
  if (html === typingSig) return; /* বদল না হলে ছোঁয়া নয় — স্ক্রল/ল্যাগ ঠিক থাকে */
  typingSig = html;
  el.innerHTML = html;
}
function ensureTyping() {
  if (!typingTimer) typingTimer = setInterval(function () {
    if (!document.getElementById('gc-root')) return;
    paintTyping(); /* মেয়াদ শেষ হলে নিজে মিলিয়ে যাবে */
  }, 1000);
  if (typingListening) return;
  var r = null;
  try { r = typingRef(); } catch (e) { r = null; }
  if (!r) { setTimeout(ensureTyping, 250); return; }
  typingListening = true;
  r.onSnapshot(function (snap) {
    typingMap = (snap && snap.exists && snap.data()) || {};
    if (document.getElementById('gc-root')) paintTyping();
  }, function () {});
}

/* ---------- পাঠানো / ডিলিট ---------- */
function newMsg(text, who) {
  return { id: 'gc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    uid: who.id, name: who.name || '', room: who.room || '', role: who.role || 'member',
    text: text, ts: Date.now(), delFor: [] };
}
function replySnippet(x) {
  if (!x) return '';
  if (x.voice) return '🎤 ভয়েস মেসেজ (' + durText(x.voice.dur) + ')';
  if (x.photo) return '🖼️ ছবি';
  if (x.emoji && SEND_EMOJIS.indexOf(x.emoji) !== -1) return x.emoji + ' বড় ইমোজি';
  if (x.poll) return '📊 ভোট: ' + String(x.poll.q || '').slice(0, 120);
  if (x.pop) return String((x.pop.title || '') + (x.pop.body ? ' — ' + x.pop.body : '')).slice(0, 140);
  return String(x.text || '').slice(0, 140);
}
function replyWho(x) {
  if (!x) return '';
  if (x.role === 'main') return 'মেইন এডমিন';
  var nm = String(x.name || '').trim() || 'মেম্বার';
  var room = String(x.room || '').replace(/^রুম[ঃ:]?\s*/, '');
  return nm + (room ? ' • রুম ' + room : '');
}
function makeReply(x) {
  return { id: x.id, uid: x.uid, name: x.name || '', room: x.room || '', role: x.role || 'member', text: replySnippet(x) };
}
function replyOriginal(r) {
  if (!r || !r.id || !data) return null;
  var x = msgById(r.id), m = me();
  if (!x || x.delAll || cardExpired(x)) return null;
  if (m && x.delFor && x.delFor.indexOf(m.id) !== -1) return null;
  return x;
}
function setReply(id) {
  if (B.accessOn && !B.accessOn()) return;
  if (selectMode) return;
  var x = replyOriginal({ id: id });
  if (!x) return;
  replyTo = makeReply(x); reactBarId = null; buzz(30);
  paintInputBar();
  setTimeout(function () { var i = document.getElementById('gc-input'); if (i) i.focus(); }, 30);
}
function cancelReply() { replyTo = null; paintInputBar(); }
function goReply(id, ev) {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  if (Date.now() < suppressClickUntil && id === suppressId) return; /* শুধু সোয়াইপ করা মেসেজের নিজের ক্লিক দমন */
  var el = document.querySelector('[data-gc-id="' + id + '"]');
  if (!el || !replyOriginal({ id: id })) { toast('আসল মেসেজটি আর নেই।', 'error'); return; }
  progScroll = true;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(function () { progScroll = false; }, 500);
  el.style.transition = 'background .25s';
  el.style.background = 'rgba(5,150,105,.16)';
  el.style.borderRadius = '16px';
  setTimeout(function () { el.style.background = ''; }, 1300);
}
function quoteHtml(msg, own) {
  var r = msg.reply;
  if (!r || !r.id) return '';
  var orig = replyOriginal(r);
  var title, snip;
  if (orig) { title = replyWho(orig); snip = replySnippet(orig); }
  else { title = 'মেসেজটি মুছে গেছে'; snip = 'আসল মেসেজটি আর নেই'; }
  var bg = own ? 'rgba(255,255,255,.20)' : '#F1F5F9';
  var bar = own ? '#A7F3D0' : '#059669';
  var tc = own ? '#fff' : '#047857';
  var sc = own ? 'rgba(255,255,255,.92)' : '#64748B';
  return '<div data-gc-quote="1"' + (orig ? '' : ' data-gc-quote-deleted="1"') + ' onclick="GROUPCHAT.goReply(\'' + r.id + '\',event)" style="position:relative;background:' + bg + ';border-radius:8px;padding:6px 9px 6px 13px;margin:2px 0 6px;cursor:pointer;overflow:hidden">' +
    '<span style="position:absolute;left:0;top:0;bottom:0;width:4px;background:' + bar + '"></span>' +
    '<div style="font-size:12px;font-weight:800;color:' + tc + ';line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(title) + '</div>' +
    '<div style="font-size:12.5px;color:' + sc + ';line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(snip) + '</div></div>';
}
function replyBarHtml() {
  if (!replyTo) return '';
  var orig = replyOriginal(replyTo);
  var title = orig ? replyWho(orig) + '-কে রিপ্লাই' : 'মেসেজটি মুছে গেছে';
  var snip = orig ? replySnippet(orig) : 'আসল মেসেজটি আর নেই';
  return '<div data-gc-replybar="1" style="padding:8px 12px 0;background:#F2F8F4">' +
    '<div style="position:relative;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:8px 46px 8px 15px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.05)">' +
    '<span style="position:absolute;left:0;top:0;bottom:0;width:5px;background:#059669"></span>' +
    '<div style="font-size:13.5px;font-weight:800;color:#047857;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(title) + '</div>' +
    '<div style="font-size:12.5px;color:#64748B;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(snip) + '</div>' +
    '<button type="button" data-gc-reply-cancel="1" aria-label="রিপ্লাই বাতিল" onclick="GROUPCHAT.cancelReply()" style="position:absolute;right:9px;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:50%;border:none;background:#F1F5F9;color:#334155;font-size:13px;font-weight:800;cursor:pointer;padding:0;line-height:1">✕</button>' +
    '</div></div>';
}
function mentionRoom(u) { var r = String((u && u.room) || '').replace(/^রুম[ঃ:]?\s*/, ''); return r === 'ADMIN' ? '' : r; }
function mentionName(u) { return String((u && u.name) || '').trim() || 'মেম্বার'; }
function mentionListData() {
  if (mentionQuery === null) return [];
  var q = mentionQuery.trim().toLowerCase(), out = [];
  if (!q || 'সবাই'.indexOf(q) === 0 || 'sobai'.indexOf(q) === 0 || 'all'.indexOf(q) === 0)
    out.push({ id: 'all', name: 'সবাই', room: '', all: true });
  var list = users().slice();
  list.sort(function (a, b) {
    var sa = serialOf(a), sb = serialOf(b);
    if (sa === null && sb === null) return 0;
    if (sa === null) return 1;
    if (sb === null) return -1;
    return sa - sb;
  });
  list.forEach(function (u) {
    if (!u || !u.id) return;
    var nm = mentionName(u), room = mentionRoom(u);
    if (q && nm.toLowerCase().indexOf(q) === -1 && room.toLowerCase().indexOf(q) === -1) return;
    out.push({ id: u.id, name: nm, room: room, role: u.role || 'member', avatar: u.avatar });
  });
  return out.slice(0, 30);
}
function mentionAvatarHtml(e) {
  var size = 38;
  var st = 'width:' + size + 'px;height:' + size + 'px;border-radius:50%;flex-shrink:0;box-sizing:border-box';
  if (e.all)
    return '<span data-gc-mention-all-avatar="1" style="' + st + ';background:#059669;color:#fff;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:800;line-height:1">@</span>';
  var src = typeof e.avatar === 'string' ? e.avatar.trim() : '';
  if (src) return '<img src="' + esc(src) + '" alt="" style="' + st + ';object-fit:cover;border:1.5px solid #A7F3D0;display:block" onerror="this.style.display=\'none\'">';
  var h = 0; for (var i = 0; i < e.id.length; i++) h = (h * 31 + e.id.charCodeAt(i)) >>> 0;
  return '<span style="' + st + ';background:' + AVATAR_PASTEL[h % AVATAR_PASTEL.length] + ';color:' + nameColor(e.id) + ';display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800">' + esc(e.name.slice(0, 2)) + '</span>';
}
function mentionListHtml() {
  if (mentionQuery === null || (B.accessOn && !B.accessOn())) return '';
  var entries = mentionListData();
  if (!entries.length) return '';
  var rows = entries.map(function (e, i) {
    var sub = e.all ? 'সকল মেম্বার' : (e.room ? 'রুমঃ ' + esc(e.room) : (e.role === 'admin' ? 'মেইন এডমিন' : 'মেম্বার'));
    var at = '@' + esc(e.name.split(/\s+/).slice(-1)[0] || e.name);
    return '<button type="button" data-gc-mention-row="' + esc(e.id) + '" onclick="GROUPCHAT.pickMention(\'' + esc(e.id) + '\')" style="width:100%;display:flex;align-items:center;gap:10px;padding:7px 12px;border:none;border-bottom:1px solid #F1F5F9;background:' + (i === 0 ? '#ECFDF5' : '#fff') + ';cursor:pointer;font-family:inherit;text-align:left;box-sizing:border-box">' +
      mentionAvatarHtml(e) +
      '<span style="flex:1;min-width:0"><span style="display:block;font-size:14px;font-weight:800;color:#0F172A;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(e.name) + '</span>' +
      '<span style="display:block;font-size:11.5px;color:#64748B;line-height:1.3">' + sub + '</span></span>' +
      '<span style="flex-shrink:0;font-size:13px;font-weight:800;color:#059669">' + at + '</span></button>';
  }).join('');
  return '<div data-gc-mention-list="1" style="padding:8px 12px 0;background:#F2F8F4">' +
    '<div style="background:#fff;border:1px solid #E2E8F0;border-radius:18px;overflow:hidden;box-shadow:0 6px 20px rgba(15,23,42,.10);max-height:264px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain">' + rows + '</div></div>';
}
function paintMention() {
  var el = document.getElementById('gc-mention');
  if (!el) return;
  var html = mentionListHtml();
  if (html === mentionSig) return;
  mentionSig = html;
  el.innerHTML = html;
}
function updateMention(v) {
  if (view === 'dm') { mentionQuery = null; mentionStart = -1; return; } /* ইনবক্সে মেনশন নয় */
  mentionQuery = null; mentionStart = -1;
  if (!(B.accessOn && !B.accessOn())) {
    var inp = document.getElementById('gc-input');
    var caret = inp && typeof inp.selectionStart === 'number' ? inp.selectionStart : v.length;
    var before = v.slice(0, caret);
    var at = before.lastIndexOf('@');
    if (at !== -1 && (at === 0 || /\s/.test(before.charAt(at - 1)))) {
      var q = before.slice(at + 1);
      if (!/\s/.test(q) && q.length <= 30) { mentionQuery = q; mentionStart = at; }
    }
  }
  mentionPicks = mentionPicks.filter(function (pk) { return v.indexOf('@' + pk.name) !== -1; });
  paintMention();
}
function pickMention(id) {
  if (B.accessOn && !B.accessOn()) return;
  var e = mentionListData().filter(function (x) { return x.id === id; })[0];
  if (!e || mentionStart < 0) return;
  var inp = document.getElementById('gc-input');
  var v = (inp && inp.value) || draft || '';
  var caret = inp && typeof inp.selectionStart === 'number' ? inp.selectionStart : v.length;
  var insert = '@' + e.name + ' ';
  draft = v.slice(0, mentionStart) + insert + v.slice(caret);
  if (e.all) mentionPicks = [{ id: 'all', name: 'সবাই', room: '' }];
  else {
    mentionPicks = mentionPicks.filter(function (pk) { return pk.id !== 'all' && pk.id !== e.id; });
    mentionPicks.push({ id: e.id, name: e.name, room: e.room || '' });
  }
  var pos = mentionStart + insert.length;
  mentionQuery = null; mentionStart = -1;
  buzz(30); paintMention();
  if (inp) {
    inp.value = draft;
    inp.focus();
    try { inp.setSelectionRange(pos, pos); } catch (err) {}
  }
  noteTyping(draft);
}
function mentionsForSend(text) {
  var out = mentionPicks.filter(function (pk) { return text.indexOf('@' + pk.name) !== -1; });
  return out.length ? out.map(function (pk) { return { id: pk.id, name: pk.name, room: pk.room || '' }; }) : null;
}
function mentionLineHtml(msg, own) {
  if (!msg.mentions || !msg.mentions.length) return '';
  var parts = msg.mentions.map(function (pk) {
    if (!pk || !pk.name) return '';
    var label = '#' + pk.name + (pk.id !== 'all' && pk.room ? ' - রুমঃ ' + String(pk.room).replace(/^রুম[ঃ:]?\s*/, '') : '');
    return '<span data-gc-mention-tag="' + esc(pk.id || '') + '">' + esc(label) + '</span>';
  }).filter(Boolean);
  if (!parts.length) return '';
  return '<div data-gc-mention-line="1" style="font-size:11.5px;font-weight:800;line-height:1.3;margin-bottom:1px;color:' + (own ? '#BFDBFE' : '#2563EB') + ';word-break:break-word">' + parts.join('&nbsp;&nbsp;') + '</div>';
}
function send() {
  var m = me(); if (!m || sending) return;
  var inp = document.getElementById('gc-input');
  var text = ((inp && inp.value) || draft || '').trim().slice(0, 1000);
  if (!text) return;
  if (B.accessOn && !B.accessOn()) { toast('আলাপ এক্সেস বন্ধ আছে।', 'error'); return; }
  buzz(30); /* fix659: পাঠানোতে শব্দ নয়, ভাইব্রেশন আগের মতো */
  clearTimeout(typingIdleTimer); if (iAmTyping) sendTyping(false);
  sending = true; draft = ''; if (inp) inp.value = '';
  var rpl = replyTo; replyTo = null; paintInputBar();
  var mts = mentionsForSend(text), picksKeep = mentionPicks;
  mentionPicks = []; mentionQuery = null; mentionStart = -1; paintMention();
  wantBottom = true;
  var msg = newMsg(text, m); if (rpl) msg.reply = rpl; if (mts) msg.mentions = mts;
  transact(function (d) { d.msgs.push(msg); d.seen[m.id] = msg.ts; })
    .then(function () { sending = false; })
    .catch(function () { sending = false; draft = text; if (!replyTo) replyTo = rpl; if (!mentionPicks.length) mentionPicks = picksKeep; toast('মেসেজ পাঠানো যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); paint(); paintInputBar(); });
}
/* fix662: বড় ইমোজি — লেখার বক্সে আসবে না, ক্লিকেই সরাসরি পাঠিয়ে যাবে */
function sendEmoji(emoji) {
  var m = me(); if (!m || sending) return;
  if (SEND_EMOJIS.indexOf(emoji) === -1) return;
  if (B.accessOn && !B.accessOn()) { toast('আলাপ এক্সেস বন্ধ আছে।', 'error'); return; }
  buzz(30); /* পাঠানোতে শব্দ নয়, ভাইব্রেশন আগের মতো */
  clearTimeout(typingIdleTimer); if (iAmTyping) sendTyping(false);
  sending = true; wantBottom = true; showEmojiPanel = false; /* fix677: ইমোজি দেওয়ার পর বক্স সরে যাবে */
  var rpl = replyTo; replyTo = null; paintInputBar();
  var msg = newMsg(emoji, m); msg.emoji = emoji; if (rpl) msg.reply = rpl;
  transact(function (d) { d.msgs.push(msg); d.seen[m.id] = msg.ts; })
    .then(function () { sending = false; })
    .catch(function () { sending = false; if (!replyTo) replyTo = rpl; toast('ইমোজি পাঠানো যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); paint(); paintInputBar(); });
}

/* fix668: ভোট (পোল) */
function plusSvg() {
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
}
function openPoll() {
  if (view === 'dm') return; /* fix673: ইনবক্সে ভোট নয়, শুধু আলাপে */
  if (B.accessOn && !B.accessOn()) return;
  showEmojiPanel = false; showPollForm = true; popupSig = null; pollForcePaint = true; buzz(30); paint(); paintInputBar();
  setTimeout(function () { var i = document.getElementById('gc-poll-q'); if (i) i.focus(); }, 60);
}
function closePoll() { showPollForm = false; popupSig = null; pollForcePaint = true; paint(); }
function setPollQ(v) { pollQ = v; }
function setPollOpt(i, v) { pollOpts[i] = v; }
function addPollOpt() { if (pollOpts.length < 6) { pollOpts.push(''); popupSig = null; pollForcePaint = true; paint(); } }
function removePollOpt(i) { if (pollOpts.length > 2) { pollOpts.splice(i, 1); popupSig = null; pollForcePaint = true; paint(); } }
function sendPoll() {
  if (view === 'dm') return; /* fix673 */
  var m = me(); if (!m || sending) return;
  if (B.accessOn && !B.accessOn()) return;
  var q = String(pollQ || '').trim().slice(0, 200);
  var opts = pollOpts.map(function (o) { return String(o || '').trim().slice(0, 80); }).filter(function (o) { return o; });
  if (!q) { toast('ভোটের প্রশ্ন লিখুন।', 'error'); return; }
  if (opts.length < 2) { toast('কমপক্ষে দুইটা অপশন লিখুন।', 'error'); return; }
  sending = true; buzz(30);
  var rpl = replyTo; replyTo = null; showPollForm = false; popupSig = null; pollForcePaint = true;
  paint(); paintInputBar();
  var msg = newMsg(q, m); msg.poll = { q: q, opts: opts, votes: {} }; if (rpl) msg.reply = rpl;
  transact(function (d) { d.msgs.push(msg); d.seen[m.id] = msg.ts; })
    .then(function () { sending = false; pollQ = ''; pollOpts = ['', '', '']; })
    .catch(function () { sending = false; if (!replyTo) replyTo = rpl; showPollForm = true; popupSig = null; pollForcePaint = true; toast('ভোট পাঠানো যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); paint(); paintInputBar(); });
}
function pollVotes(msg) { return (msg && msg.poll && msg.poll.votes) || {}; }
function myVote(msg) { var m = me(), v = pollVotes(msg); return (m && typeof v[m.id] === 'number') ? v[m.id] : -1; }
function votePoll(id, idx, ev) {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  if (view === 'dm') return; /* fix673: ইনবক্সে ভোট নয় */
  var m = me(); if (!m) return;
  if (B.accessOn && !B.accessOn()) return;
  if (selectMode) return;
  var x = msgById(id);
  if (!x || !x.poll || idx < 0 || idx >= x.poll.opts.length) return;
  if (myVote(x) === idx) return;
  buzz(30);
  x.poll.votes = x.poll.votes || {}; x.poll.votes[m.id] = idx; /* সঙ্গে সঙ্গে দেখা যাবে */
  paintDirty = true; paint();
  transact(function (d) {
    d.msgs.forEach(function (y) { if (y.id === id && y.poll) { y.poll.votes = y.poll.votes || {}; y.poll.votes[m.id] = idx; } });
    d.seen[m.id] = Math.max(Number(d.seen[m.id]) || 0, x.ts);
  }).catch(function () { toast('ভোট দেওয়া যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); refreshChat(); });
}
function pollInnerHtml(msg, own) {
  var opts = msg.poll.opts || [], votes = pollVotes(msg), mine = myVote(msg);
  var counts = opts.map(function () { return 0; }), total = 0;
  Object.keys(votes).forEach(function (uid) { var i = votes[uid]; if (typeof i === 'number' && counts[i] !== undefined) { counts[i]++; total++; } });
  var head = '<div style="font-size:12.5px;font-weight:800;color:' + (own ? '#D1FAE5' : '#059669') + ';line-height:1.3">📊 ভোট</div>' +
    '<div style="font-size:15.5px;font-weight:800;line-height:1.45;margin:2px 0 8px;word-break:break-word">' + esc(msg.poll.q || '') + '</div>';
  var body;
  if (mine < 0) {
    body = opts.map(function (o, i) {
      return '<button type="button" data-gc-poll-opt="' + i + '" onclick="GROUPCHAT.votePoll(\'' + msg.id + '\',' + i + ',event)" style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;box-sizing:border-box;background:' + (own ? 'rgba(255,255,255,.14)' : '#fff') + ';border:1.5px solid ' + (own ? 'rgba(255,255,255,.55)' : '#CBD5E1') + ';border-radius:12px;padding:9px 12px;margin-bottom:7px;font-size:14px;font-weight:700;color:' + (own ? '#fff' : '#1E293B') + ';cursor:pointer;font-family:inherit;text-align:left">' +
        '<span style="word-break:break-word">' + esc(o) + '</span>' +
        '<span style="flex:none;width:17px;height:17px;border-radius:50%;border:2px solid ' + (own ? 'rgba(255,255,255,.8)' : '#94A3B8') + ';box-sizing:border-box"></span></button>';
    }).join('') +
    '<div style="font-size:10.5px;color:' + (own ? 'rgba(255,255,255,.8)' : '#64748B') + '"><span>একটা অপশনে ক্লিক করলেই ভোট হবে</span></div>';
  } else {
    body = opts.map(function (o, i) {
      var pct = total ? Math.round(counts[i] * 100 / total) : 0;
      return '<button type="button" data-gc-poll-opt="' + i + '" onclick="GROUPCHAT.votePoll(\'' + msg.id + '\',' + i + ',event)" style="width:100%;display:block;box-sizing:border-box;background:none;border:none;padding:0;margin-bottom:8px;cursor:pointer;font-family:inherit;text-align:left">' +
        '<span style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px;font-weight:700;color:' + (own ? '#fff' : '#1E293B') + '">' +
        '<span style="display:flex;align-items:center;gap:6px;word-break:break-word">' + (mine === i ? '<span data-gc-poll-mine="1" style="flex:none;width:18px;height:18px;border-radius:50%;background:' + (own ? '#fff' : '#059669') + ';color:' + (own ? '#059669' : '#fff') + ';font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center">✓</span>' : '') + esc(o) + '</span>' +
        '<span data-gc-poll-pct="' + i + '">' + bn(pct) + '%</span></span>' +
        '<span style="display:block;height:9px;border-radius:999px;background:' + (own ? 'rgba(255,255,255,.35)' : '#E2E8F0') + ';margin-top:4px;overflow:hidden"><span data-gc-poll-bar="' + i + '" style="display:block;height:100%;width:' + pct + '%;border-radius:999px;background:' + (own ? '#fff' : '#059669') + '"></span></span></button>';
    }).join('') +
    '<div style="font-size:11px;color:' + (own ? 'rgba(255,255,255,.85)' : '#64748B') + '"><span data-gc-poll-total="1">মোট ' + bn(total) + ' জন ভোট দিয়েছেন</span></div>';
  }
  /* fix677: ভোট ২৪ ঘণ্টায় মুছবে — নিচে বামে কাউন্টডাউন, ডানে সময় (আগের সারির সময় এখানে) */
  return head + body + '<div style="display:flex;justify-content:space-between;align-items:center;font-size:8px;line-height:1.2;margin-top:3px;color:' + (own ? 'rgba(255,255,255,.75)' : '#9CA3AF') + '"><span data-gc-countdown="' + cardExpiry(msg) + '">' + countdownText(cardExpiry(msg)) + '</span><span>' + timeBn(msg.ts) + '</span></div>';
}
function pollFormHtml() {
  if (view === 'dm') return ''; /* fix673 */
  if (!showPollForm) return '';
  var rows = pollOpts.map(function (o, i) {
    return '<div style="display:flex;align-items:center;gap:9px;border:1.5px solid #CBD5E1;border-radius:12px;padding:0 12px;margin-bottom:9px;background:#fff">' +
      '<span style="flex:none;width:17px;height:17px;border-radius:50%;border:2px solid #94A3B8;box-sizing:border-box"></span>' +
      '<input type="text" data-gc-poll-input="1" maxlength="80" placeholder="অপশন ' + bn(i + 1) + '" value="' + esc(o) + '" oninput="GROUPCHAT.setPollOpt(' + i + ',this.value)" style="flex:1;min-width:0;border:none;outline:none;padding:11px 0;font-size:14px;font-family:inherit;background:none">' +
      (pollOpts.length > 2 ? '<button type="button" aria-label="অপশন মুছুন" onclick="GROUPCHAT.removePollOpt(' + i + ')" style="flex:none;background:none;border:none;color:#94A3B8;font-size:15px;font-weight:800;cursor:pointer;padding:4px;line-height:1">✕</button>' : '') +
      '</div>';
  }).join('');
  return '<div data-gc-pollform="1" style="position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:100000;display:flex;align-items:center;justify-content:center;padding:18px" onclick="if(event.target===this)GROUPCHAT.closePoll()">' +
    '<div style="background:#fff;border-radius:22px;padding:18px 18px 16px;width:100%;max-width:400px;max-height:92dvh;overflow-y:auto;box-shadow:0 20px 50px rgba(0,0,0,.3);box-sizing:border-box">' +
    '<div style="font-weight:800;font-size:17px;color:#047857;text-align:center">ভোট তৈরি করুন</div>' +
    '<div style="height:1px;background:#E2E8F0;margin:12px 0"></div>' +
    '<div style="font-size:13.5px;font-weight:800;color:#0F172A;margin-bottom:6px">প্রশ্ন লিখুন</div>' +
    '<input id="gc-poll-q" type="text" data-gc-poll-input="1" maxlength="200" placeholder="ভোটের প্রশ্ন লিখুন…" value="' + esc(pollQ) + '" oninput="GROUPCHAT.setPollQ(this.value)" style="width:100%;box-sizing:border-box;border:1.5px solid #CBD5E1;border-radius:12px;padding:11px 13px;font-size:14px;outline:none;font-family:inherit;background:#F8FAFC;margin-bottom:13px">' +
    '<div style="font-size:13.5px;font-weight:800;color:#0F172A;margin-bottom:6px">অপশন লিখুন</div>' + rows +
    (pollOpts.length < 6 ? '<button type="button" onclick="GROUPCHAT.addPollOpt()" style="width:100%;background:#ECFDF5;color:#047857;border:1.5px solid #059669;border-radius:12px;padding:11px;font-size:14px;font-weight:800;cursor:pointer;font-family:inherit;margin-bottom:12px">+ অপশন বাড়ান</button>' : '') +
    '<div style="display:flex;gap:10px">' +
    '<button type="button" onclick="GROUPCHAT.sendPoll()" style="flex:1.6;background:#059669;color:#fff;border:none;border-radius:999px;padding:12px 6px;font-size:14.5px;font-weight:800;cursor:pointer;font-family:inherit">ভোট পাঠান</button>' +
    '<button type="button" onclick="GROUPCHAT.closePoll()" style="flex:1;background:#F1F5F9;color:#334155;border:1.5px solid #CBD5E1;border-radius:999px;padding:12px 6px;font-size:14.5px;font-weight:800;cursor:pointer;font-family:inherit">বাতিল</button>' +
    '</div></div></div>';
}
function toggleEmojiPanel() {
  if (B.accessOn && !B.accessOn()) return;
  showEmojiPanel = !showEmojiPanel; buzz(30); paintInputBar();
}
function closeEmojiPanel() { /* fix683: কোণার ক্রসে বক্স কেটে যাবে; ইমোজি দিলে অটোমেটিক কাটা আগের মতোই */
  if (!showEmojiPanel) return;
  showEmojiPanel = false; buzz(30); paintInputBar();
}
/* জরুরি/মিটিং নোটিশ — মেইন এডমিনের পক্ষ থেকে অটো পোস্ট */
function postAsMain(text, pop) {
  var admin = null;
  users().forEach(function (u) { if (u.role === 'admin') admin = u; });
  var who = { id: admin ? admin.id : 'main-admin', name: '', room: '', role: 'main' };
  ensureLegacyMerge('groupchat', 'chat');
  var msg = newMsg(text, who); if (pop) msg.pop = pop;
  return transact(function (d) {
    if (pop && pop.key && d.msgs.some(function (x) { return x.pop && x.pop.key === pop.key; })) return;
    var last = d.msgs[d.msgs.length - 1];
    if (last && last.role === 'main' && last.text === text && Date.now() - last.ts < 120000 && last.id !== msg.id) return;
    d.msgs.push(msg);
  }, true).catch(function () {});
}
function msgById(id) { return data ? data.msgs.filter(function (y) { return y.id === id; })[0] : null; }
function withinWindow(m, x) { return m.role === 'main' || (Date.now() - x.ts <= EDIT_WINDOW); }
function canDeleteForAll(m, ids) {
  if (!m || !ids.length || !data) return false;
  if (m.role === 'main') return true;
  return ids.every(function (id) {
    var x = msgById(id);
    return x && x.uid === m.id && withinWindow(m, x);
  });
}
function canEdit(m, x) { return !!(m && x && !x.pop && !x.poll && !x.voice && !x.photo && !x.emoji && x.uid === m.id && withinWindow(m, x)); }
function startEdit() {
  var m = me(), ids = Object.keys(selected);
  if (ids.length !== 1) return;
  var x = msgById(ids[0]);
  if (!x || x.pop || x.poll || x.voice || x.photo || x.emoji || x.uid !== m.id) return;
  if (!withinWindow(m, x)) { toast('১০ মিনিট পার হয়ে গেছে — এখন আর এডিট করা যাবে না।', 'error'); return; }
  editId = x.id; editDraft = x.text || ''; showDelPopup = false; paint();
  setTimeout(function () { var i = document.getElementById('gc-edit-input'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30);
}
function saveEdit() {
  var m = me(); if (!m || !editId) return;
  var inp = document.getElementById('gc-edit-input');
  var text = ((inp && inp.value) || editDraft || '').trim().slice(0, 1000);
  if (!text) { toast('মেসেজ খালি রাখা যাবে না।', 'error'); return; }
  var x = msgById(editId);
  if (!x || x.uid !== m.id) { editId = null; paint(); return; }
  if (!withinWindow(m, x)) { toast('১০ মিনিট পার হয়ে গেছে — এখন আর এডিট করা যাবে না।', 'error'); editId = null; selectMode = false; selected = {}; paint(); return; }
  buzz(30);
  var id = editId; editId = null; selectMode = false; selected = {};
  transact(function (d) {
    d.msgs.forEach(function (y) {
      if (y.id === id && y.uid === m.id && !y.pop && !y.photo && !y.voice && !y.poll && !y.emoji && (m.role === 'main' || Date.now() - y.ts <= EDIT_WINDOW)) {
        y.text = text; y.editedTs = Date.now();
        if (y.mentions) { y.mentions = y.mentions.filter(function (pk) { return pk && text.indexOf('@' + pk.name) !== -1; }); if (!y.mentions.length) delete y.mentions; }
      }
    });
  }).then(function () { toast('মেসেজ এডিট হয়েছে।', 'success'); })
    .catch(function () { toast('এডিট করা যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); });
  paint();
}
function doDelete(forAll) {
  var m = me(); if (!m) return;
  var ids = Object.keys(selected);
  if (!ids.length) return;
  if (forAll && !canDeleteForAll(m, ids)) { var ownExpired = ids.some(function (id) { var x = msgById(id); return x && x.uid === m.id && !withinWindow(m, x); }); toast(ownExpired ? '১০ মিনিট পার হয়ে গেছে — এখন আর সবার জন্য ডিলিট করা যাবে না।' : 'অন্যের মেসেজ সবার জন্য ডিলিট শুধু মেইন এডমিন পারবেন।', 'error'); return; }
  try { appSound('delete'); } catch (e) { buzz(60); }
  if (forAll) deleteVoiceDocs(ids); /* fix660: অডিও ডকুমেন্টও মুছবে */
  showDelPopup = false; showConfirmPopup = false; selectMode = false; selected = {};
  transact(function (d) {
    if (forAll) { d.msgs = d.msgs.filter(function (x) { return ids.indexOf(x.id) === -1 || (m.role !== 'main' && (x.uid !== m.id || Date.now() - x.ts > EDIT_WINDOW)); }); }
    else d.msgs.forEach(function (x) {
      if (ids.indexOf(x.id) !== -1) { x.delFor = x.delFor || []; if (x.delFor.indexOf(m.id) === -1) x.delFor.push(m.id); }
    });
  }).then(function () { toast(forAll ? 'সবার কাছ থেকে মুছে গেছে।' : 'শুধু আপনার জন্য মুছে গেছে।', 'success'); })
    .catch(function () { toast('ডিলিট করা যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); });
  paint();
}

function canClearAll(m) { return !!(m && m.role === 'main' && view === 'group'); } /* ইনবক্সের ব্যক্তিগত চ্যাট সব মোছা নয় */
function doClearAll() {
  var m = me(); if (!canClearAll(m)) { toast('সব SMS ডিলিট শুধু মেইন এডমিন পারবেন।', 'error'); return; }
  try { appSound('delete'); } catch (e) { buzz(60); }
  showClearPopup = false; showAdminMenu = false; selectMode = false; selected = {};
  if (data) deleteVoiceDocs(data.msgs.map(function (x) { return x.id; }));
  transact(function (d) { d.msgs = []; d.legacyMerged = 1; })
    .then(function () { toast('সব SMS ডিলিট হয়েছে।', 'success'); })
    .catch(function () { toast('ডিলিট করা যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); });
  paint();
}
/* fix652: রিঅ্যাকশন — msg.reacts {uid: emoji}, একজন এক মেসেজে একটাই */
function myReact(msg) { var m = me(); return (m && msg && msg.reacts && msg.reacts[m.id]) || ''; }
function reactCounts(msg) {
  var c = {};
  if (msg && msg.reacts) Object.keys(msg.reacts).forEach(function (uid) { var e = msg.reacts[uid]; if (REACT_EMOJIS.indexOf(e) !== -1) c[e] = (c[e] || 0) + 1; });
  return c;
}
function setReact(id, emoji) {
  var m = me(); if (!m) return;
  if (B.accessOn && !B.accessOn()) return;
  var x = msgById(id); if (!x) return; /* fix653: পপআপ কার্ডেও রিঅ্যাকশন */
  if (emoji && REACT_EMOJIS.indexOf(emoji) === -1) return;
  reactBarId = null;
  buzz(30); if (emoji) reactSound();
  /* সঙ্গে সঙ্গে দেখানোর জন্য লোকাল আপডেট; স্ন্যাপশটই শেষ কথা */
  x.reacts = x.reacts || {};
  if (emoji) x.reacts[m.id] = emoji; else delete x.reacts[m.id];
  paintDirty = true; paint();
  transact(function (d) {
    d.msgs.forEach(function (y) {
      if (y.id === id) { y.reacts = y.reacts || {}; if (emoji) y.reacts[m.id] = emoji; else delete y.reacts[m.id]; }
    });
  }).catch(function () { toast('রিঅ্যাকশন দেওয়া যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); refreshChat(); });
}
function reactBadgeHtml(msg, own) {
  var c = reactCounts(msg), parts = [];
  REACT_EMOJIS.forEach(function (e) { if (c[e]) parts.push('<span style="white-space:nowrap">' + e + ' <span style="font-size:10.5px;font-weight:700;color:#475569">' + bn(c[e]) + '</span></span>'); });
  if (!parts.length) return '';
  return '<span data-gc-reacts="1" style="position:absolute;bottom:-11px;' + (own ? 'left:10px' : 'right:10px') + ';z-index:3;background:#fff;border:1px solid #E2E8F0;border-radius:999px;padding:1px 8px 2px;font-size:12.5px;line-height:1.35;box-shadow:0 1px 3px rgba(0,0,0,.12);display:inline-flex;gap:7px;pointer-events:none">' + parts.join('') + '</span>';
}
function noneSvg(color) {
  return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="8.6"/><path d="M6.2 6.2l11.6 11.6"/></svg>';
}
function reactBarHtml() {
  if (!reactBarId || !reactBarPos) return '';
  var x = msgById(reactBarId); if (!x) return '';
  var mine = myReact(x);
  var btns = REACT_EMOJIS.map(function (e) {
    var sel = mine === e;
    return '<button type="button" data-gc-emoji="' + e + '" onclick="GROUPCHAT.setReact(\'' + x.id + '\',\'' + e + '\')" style="flex:none;width:38px;height:38px;border:none;border-radius:50%;background:' + (sel ? '#E2E8F0' : 'transparent') + ';font-size:22px;line-height:1;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center">' + e + '</button>';
  }).join('');
  return '<div data-gc-bar="1" style="position:fixed;z-index:100001;top:' + reactBarPos.top + 'px;left:' + reactBarPos.left + 'px;background:#fff;border:1px solid #E2E8F0;border-radius:999px;box-shadow:0 8px 26px rgba(15,23,42,.22);padding:4px 6px;display:flex;align-items:center;max-width:calc(100vw - 16px)">' +
    '<button type="button" data-gc-none="1" aria-label="রিঅ্যাকশন তুলুন" onclick="GROUPCHAT.setReact(\'' + x.id + '\',\'\')" style="flex:none;width:38px;height:38px;border:none;border-radius:50%;background:transparent;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center">' + noneSvg(mine ? '#DC2626' : '#9CA3AF') + '</button>' +
    '<span style="flex:none;width:1px;height:24px;background:#E2E8F0;margin:0 3px"></span>' +
    '<div data-gc-emoji-scroll="1" style="display:flex;overflow-x:auto;overflow-y:hidden;width:228px;max-width:calc(100vw - 84px);scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x">' + btns + '</div></div>';
}
/* fix651: চ্যাটের নিজস্ব pull-to-refresh — একদম উপরে টানলেই শুধু চ্যাট
   রিফ্রেশ (মেসেজ/seen/online), মূল অ্যাপ/পেজ রিলোড নয়। */
var ptrStartY = null, ptrPull = 0, ptrRefreshing = false, ptrRefreshCount = 0;
function ptrIndicator(pull, spinning) {
  var el = document.getElementById('gc-ptr'); if (!el) return;
  el.style.height = (spinning ? 44 : pull) + 'px';
  var sp = el.firstChild;
  if (sp) {
    sp.style.opacity = pull > 4 || spinning ? '1' : '0';
    sp.style.transform = spinning ? '' : 'rotate(' + Math.round(pull * 4) + 'deg)';
    sp.style.animation = spinning ? 'gcPtrSpin .7s linear infinite' : 'none';
  }
}
function ptrStart(y, scrollTop) { ptrStartY = scrollTop <= 0 ? y : null; ptrPull = 0; }
function ptrMove(y, scrollTop) {
  if (ptrStartY === null || ptrRefreshing) return 0;
  var dy = y - ptrStartY;
  if (dy <= 0 || scrollTop > 0) { ptrPull = 0; ptrIndicator(0, false); return 0; }
  ptrPull = Math.min(dy * 0.5, 90);
  ptrIndicator(ptrPull, false);
  return ptrPull;
}
function ptrEnd() {
  var go = ptrPull >= 56 && !ptrRefreshing;
  ptrStartY = null;
  if (go) { buzz(30); refreshSound(); refreshChat(); } else { ptrPull = 0; ptrIndicator(0, false); }
  return go;
}
function refreshChat() {
  if (ptrRefreshing) return Promise.resolve(false);
  ptrRefreshing = true; ptrRefreshCount++;
  ptrIndicator(44, true);
  var box = document.getElementById('gc-msgs');
  var keepTop = box ? box.scrollTop : 0;
  var started = Date.now();
  var done = function () {
    var wait = Math.max(0, 500 - (Date.now() - started));
    setTimeout(function () {
      ptrRefreshing = false; ptrPull = 0; ptrIndicator(0, false);
      var b2 = document.getElementById('gc-msgs');
      if (b2) b2.scrollTop = keepTop;
    }, wait);
  };
  lastPresenceAt = 0; fetchPresence(true);
  if (view === 'inbox') {
    var ir = inboxRef(me() && me().id);
    if (!ir || !ir.get) { done(); return Promise.resolve(true); }
    return ir.get().then(function (snap) {
      inboxIndex = parseIndex(snap); paintDirty = true; paint(); done(); return true;
    }).catch(function () { done(); return false; });
  }
  var r = null; try { r = ref(); } catch (e) {}
  if (!r || !r.get) { done(); return Promise.resolve(true); }
  return r.get().then(function (snap) {
    data = parseDoc(snap); if (view === 'group') { groupData = data; saveCache(); }
    loading = false; loadErr = false;
    wantBottom = false; paintDirty = true; paint();
    var b2 = document.getElementById('gc-msgs');
    if (b2) b2.scrollTop = keepTop;
    markSeen(); done(); return true;
  }).catch(function () { done(); return false; });
}
/* ---------- সিলেক্ট মোড (লং-প্রেস) ---------- */
var pressTimer = null, pressId = null, pressMoved = false, pressX = 0, pressY = 0, pressOnPhoto = false; /* fix675 */
function bindPress() {
  var root = document.getElementById('gc-msgs'); if (!root || root.__gcBound) return;
  root.__gcBound = 1;
  root.addEventListener('pointerdown', function (e) {
    longPressed = false;
    var el = e.target.closest ? e.target.closest('[data-gc-id]') : null;
    if (reactBarId && !(e.target.closest && e.target.closest('[data-gc-bar]')) && (!el || el.getAttribute('data-gc-id') !== reactBarId)) { reactBarId = null; paint(); }
    if (!el) return;
    if (photoTapTimer) { clearTimeout(photoTapTimer); photoTapTimer = null; photoTapId = null; } /* fix675: নতুন চাপ এলে আগের ছবি-খোলা বাতিল (দ্বিতীয় ট্যাপ/লম্বা চাপ নিজে ঠিক করবে) */
    pressId = el.getAttribute('data-gc-id'); pressMoved = false; pressX = e.clientX; pressY = e.clientY;
    pressOnPhoto = !!(e.target.closest && e.target.closest('[data-gc-photo]')); /* fix675 */
    swipeEl = el; swipeDx = 0; swipeActive = false;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(function () {
      if (!pressMoved && pressId) { longPressed = true; reactBarId = null; if (selectMode) { selected[pressId] = 1; } else { selected = {}; selected[pressId] = 1; showDelPopup = true; } paint(); if (navigator.vibrate) navigator.vibrate(30); }
    }, 500);
  });
  function swipeReset() {
    if (!swipeEl) return;
    var row = swipeEl.querySelector('[data-gc-row]');
    var icon = swipeEl.querySelector('[data-gc-reply-icon]');
    if (row) { row.style.transition = 'transform .18s'; row.style.transform = ''; }
    if (icon) icon.style.opacity = '0';
    swipeEl = null; swipeDx = 0; swipeActive = false;
  }
  root.addEventListener('pointermove', function (e) {
    var dx = e.clientX - pressX, dy = e.clientY - pressY;
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { pressMoved = true; clearTimeout(pressTimer); }
    /* fix666: যেকোনো দিকে টান দিলেই রিপ্লাই; উল্লম্ব টানে স্ক্রল আগের মতোই */
    if (!swipeEl || selectMode || (B.accessOn && !B.accessOn())) return;
    if (!swipeActive && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4) swipeActive = true;
    if (!swipeActive) return;
    swipeDx = Math.max(-76, Math.min(76, dx));
    var row = swipeEl.querySelector('[data-gc-row]');
    var icon = swipeEl.querySelector('[data-gc-reply-icon]');
    if (row) { row.style.transition = 'none'; row.style.transform = 'translateX(' + swipeDx + 'px)'; }
    if (icon) {
      icon.style.opacity = String(Math.min(1, Math.abs(swipeDx) / 52));
      if (swipeDx >= 0) { icon.style.left = '2px'; icon.style.right = 'auto'; }
      else { icon.style.right = '2px'; icon.style.left = 'auto'; }
    }
  });
  root.addEventListener('pointerup', function () {
    clearTimeout(pressTimer);
    if (swipeActive && Math.abs(swipeDx) >= 52 && pressId) {
      suppressClickUntil = Date.now() + 150; suppressId = pressId;
      var id = pressId; swipeReset(); setReply(id);
    } else swipeReset();
  });
  root.addEventListener('pointercancel', function () { if (!(pressOnPhoto && !pressMoved && pressId)) clearTimeout(pressTimer); swipeReset(); }); /* fix675: ছবিতে স্থির লম্বা চাপে ফোন pointercancel পাঠালেও বার খুলবে; স্ক্রল শুরু হলে নিচের scroll-এ বাতিল হবে */
  root.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('[data-gc-photo]')) e.preventDefault(); }); /* fix675: ছবি টেনে নেওয়া বন্ধ */
  root.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('[data-gc-id]')) e.preventDefault(); });
  /* fix609: স্ক্রল চলছে বুঝলে repaint জমিয়ে রাখা হয়; থামার ১৬০ms পর আঁকা হয় */
  function markScrolling() {
    if (progScroll) return;
    scrolling = true;
    clearTimeout(scrollIdleTimer);
    scrollIdleTimer = setTimeout(function () {
      scrolling = false;
      if (pendingPaint) { pendingPaint = false; paint(); }
    }, 160);
  }
  root.addEventListener('scroll', function () { if (!progScroll) clearTimeout(pressTimer); markScrolling(); }, { passive: true }); /* fix675 */
  root.addEventListener('touchmove', markScrolling, { passive: true });
  root.addEventListener('touchstart', function (e) {
    if (e.touches && e.touches[0]) ptrStart(e.touches[0].clientY, root.scrollTop);
  }, { passive: true });
  root.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches[0] && ptrMove(e.touches[0].clientY, root.scrollTop) > 4) e.preventDefault();
  }, { passive: false });
  ['touchend', 'touchcancel'].forEach(function (ev) {
    root.addEventListener(ev, function () { ptrEnd(); }, { passive: true });
  });
}
function tapMsg(id, ev) {
  if (Date.now() < suppressClickUntil) return; /* fix666: সোয়াইপের পর ক্লিক নয় */
  if (ev && ev.target && ev.target.closest && ev.target.closest('[data-gc-play]')) return; /* fix660: প্লে বাটনে ইমোজি বার নয় */
  if (!selectMode && ev && ev.target && ev.target.closest && ev.target.closest('[data-gc-photo]')) return; /* fix672: ছবিতে ক্লিক = বড় ছবি, ইমোজি বার নয় */
  if (longPressed) { longPressed = false; return; }
  if (pressMoved) return; /* স্ক্রল টানলে বার খুলবে না */
  if (selectMode) {
    if (selected[id]) delete selected[id]; else selected[id] = 1;
    if (!Object.keys(selected).length) selectMode = false;
    paint(); return;
  }
  var x = msgById(id);
  if (!x) { if (reactBarId) { reactBarId = null; paint(); } return; }
  if (reactBarId === id) { reactBarId = null; lastTapId = id; lastTapAt = Date.now(); paint(); return; } /* fix675: বার খোলা থাকলে এক ট্যাপে বন্ধ */
  var now = Date.now();
  if (lastTapId !== id || now - lastTapAt > 350) { lastTapId = id; lastTapAt = now; return; } /* fix675: প্রথম ট্যাপে কিছু নয়, দ্বিতীয় ট্যাপে ইমোজি বার */
  lastTapId = null;
  openReactBar(id, ev);
}
function openReactBar(id, ev) { /* fix675 */
  var x = msgById(id); if (!x) return;
  var el = ev && ev.currentTarget ? ev.currentTarget : document.querySelector('[data-gc-id="' + id + '"]');
  if (el && el.getAttribute && el.getAttribute('data-gc-id') !== id) el = document.querySelector('[data-gc-id="' + id + '"]') || el;
  var r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { top: 120, bottom: 180, left: 13 };
  var top = r.top - 56; if (top < 66) top = r.bottom + 8;
  var mSelf = me(), ownMsg = mSelf && x.uid === mSelf.id;
  var left = ownMsg ? Math.max(8, window.innerWidth - 300) : Math.max(8, Math.min(r.left + 34, window.innerWidth - 292));
  reactBarId = id; reactBarPos = { top: Math.round(top), left: Math.round(left) };
  paint();
}
function selectAll() {
  var all = visibleMsgs(), every = all.every(function (x) { return selected[x.id]; });
  selected = {};
  if (!every) all.forEach(function (x) { selected[x.id] = 1; });
  else selectMode = false;
  paint();
}


/* ---------- fix660: ভয়েস মেসেজ ----------
   অডিও মূল চ্যাট ডাটায় নয় — আলাদা ডকুমেন্টে (messApp/gv-<id>), ছোট বিটরেটে।
   চ্যাট খুললে ভয়েস লোড হয় না; প্লে চাপলেই শুধু ওইটা আসে।
   ২৪ ঘণ্টা পরে নিজে মুছে যায় (ফোনে লুকায় + পোলার সার্ভার থেকে মোছে)।
   একবার শোনার (১) চালু থাকলে অন্য কেউ একবার শুনলেই মুছে যায়। */
var VOICE_MAX_MS = 120000; /* সর্বোচ্চ ২ মিনিট — ডাটা ছোট থাকে */
var rec = null; /* {mr, stream, chunks, t0, pausedMs, pauseAt, locked, once, peaks, analyser, timer, startY, startX, cancelled} */
var playState = { id: null, audio: null, url: null, cache: {} };
function voiceExp(x) { return x.ts + 24 * 3600 * 1000; }
function micSvg(sz, color) {
  return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>';
}
function durText(sec) {
  sec = Math.max(0, Math.round(sec || 0));
  return bn(Math.floor(sec / 60)) + ':' + bn(String(sec % 60).padStart(2, '0'));
}
function waveBars(peaks, color, dimColor, frac) {
  var p = (peaks && peaks.length) ? peaks : [3,5,4,6,5,7,4,5,6,4,5,3,5,6,4,5,7,5,4,6,5,4,3,5,4,6,5,3];
  var n = p.length, lit = Math.round((frac || 0) * n);
  return p.map(function (v, i) {
    var h = 5 + Math.min(9, Math.max(0, v)) * 2.2; /* fix681: বড় বাবল/বারে ওয়েভও বড় (নমুনা ১৮) */
    return '<span style="display:inline-block;width:3px;height:' + h.toFixed(1) + 'px;border-radius:2px;background:' + (i < lit ? color : dimColor) + ';vertical-align:middle"></span>';
  }).join('<span style="display:inline-block;width:2.4px"></span>');
}
function voiceInnerHtml(msg, own) {
  var v = msg.voice || {};
  var playing = playState.id === msg.id && playState.audio && !playState.audio.paused;
  var playColor = '#fff'; /* fix681: প্লে গোল সবুজ/গাঢ় — চিহ্ন সাদা */
  var waveColor = own ? '#fff' : '#059669';
  var dim = own ? 'rgba(255,255,255,.45)' : '#B7C9BE';
  var onceBadge = v.once ? '<span title="একবার শোনা যাবে" style="flex:none;width:17px;height:17px;border-radius:50%;border:1.6px dotted ' + (own ? '#fff' : '#059669') + ';color:' + (own ? '#fff' : '#059669') + ';font-size:10px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;line-height:1">১</span>' : '';
  /* fix681: বাবল আরেকটু বড় (নমুনা ১৮) — বড় প্লে গোল, নিচে কাউন্টডাউন + পাঠানোর সময় */
  return '<div style="display:flex;align-items:center;gap:10px;width:258px;max-width:100%">' +
    '<button type="button" data-gc-play="' + msg.id + '" aria-label="ভয়েস শুনুন" onclick="GROUPCHAT.togglePlay(\'' + msg.id + '\',event)" style="flex:none;width:42px;height:42px;border-radius:50%;border:none;background:' + (own ? 'rgba(0,0,0,.20)' : '#059669') + ';color:' + playColor + ';cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center">' +
    (playing
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="' + playColor + '"><rect x="5" y="4" width="5" height="16" rx="1.4"/><rect x="14" y="4" width="5" height="16" rx="1.4"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="' + playColor + '"><path d="M7 4.5v15l13-7.5z"/></svg>') +
    '</button>' +
    '<span data-gc-wave="' + msg.id + '" style="flex:1;line-height:1;white-space:nowrap;overflow:hidden">' + waveBars(v.peaks, waveColor, dim, 0) + '</span>' +
    onceBadge +
    '<span style="flex:none;font-size:13.5px;font-weight:700;color:' + (own ? '#fff' : '#334155') + '">' + durText(v.dur) + '</span></div>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:9.5px;line-height:1.2;margin-top:5px;color:' + (own ? 'rgba(255,255,255,.80)' : '#9CA3AF') + '">' +
    '<span data-gc-countdown="' + voiceExp(msg) + '">' + countdownText(voiceExp(msg)) + '</span><span>' + timeBn(msg.ts) + ' - পাঠানো হয়েছে</span></div>';
}
function voiceDocRef(id) { return rtRef('gv-' + id); }
function deleteVoiceDocs(ids) {
  ids.forEach(function (id) {
    var x = msgById(id);
    if (x && x.voice) { try { voiceDocRef(id).delete().catch(function () {}); } catch (e) {} dualDeleteLegacy('gv-' + id); }
    if (x && x.photo) { /* fix672: ছবির বড়+ছোট ডাটাও মুছবে */
      ['gp-', 'gt-'].forEach(function (pre) {
        try { rtRef(pre + id).delete().catch(function () {}); } catch (e) {}
        dualDeleteLegacy(pre + id);
      });
      delete photoCache[id]; delete photoCache['t' + id];
      if (photoViewId === id) photoViewId = null;
    }
    if (playState.cache[id]) { try { URL.revokeObjectURL(playState.cache[id]); } catch (e) {} delete playState.cache[id]; }
  });
}
function stopPlayback() {
  if (playState.audio) { try { playState.audio.pause(); } catch (e) {} }
  var old = playState.id;
  playState.id = null; playState.audio = null;
  if (old) { paintDirty = true; paint(); }
}
function togglePlay(id, ev) {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  if (Date.now() < suppressClickUntil) return; /* fix666 */
  if (B.accessOn && !B.accessOn()) return;
  var x = msgById(id); if (!x || !x.voice) return;
  if (playState.id === id && playState.audio) {
    if (playState.audio.paused) playState.audio.play().catch(function () {});
    else playState.audio.pause();
    paintDirty = true; paint(); return;
  }
  stopPlayback();
  var start = function (url) {
    var a = new Audio(url);
    playState.id = id; playState.audio = a;
    a.ontimeupdate = function () {
      var w = document.querySelector('[data-gc-wave="' + id + '"]');
      if (w && a.duration) {
        var own = me() && x.uid === me().id;
        w.innerHTML = waveBars(x.voice.peaks, own ? '#fff' : '#059669', own ? 'rgba(255,255,255,.45)' : '#B7C9BE', a.currentTime / a.duration);
      }
    };
    a.onended = function () {
      var wasOnce = x.voice && x.voice.once;
      var m = me();
      stopPlayback();
      /* একবার শোনা: পাঠানো ব্যক্তি ছাড়া অন্য কেউ শুনলেই মুছে যাবে */
      if (wasOnce && m && x.uid !== m.id) {
        deleteVoiceDocs([id]);
        transact(function (d) { d.msgs = d.msgs.filter(function (y) { return y.id !== id; }); }).catch(function () {});
      }
    };
    a.onerror = function () { toast('ভয়েস শোনা যায়নি।', 'error'); stopPlayback(); };
    a.play().then(function () { paintDirty = true; paint(); })
      .catch(function () { toast('ভয়েস শোনা যায়নি।', 'error'); stopPlayback(); });
  };
  if (playState.cache[id]) { start(playState.cache[id]); return; }
  rtGetWithLegacy('gv-' + id).then(function (snap) {
    var d = snap && snap.exists ? snap.data() : null;
    if (!d || !d.data) { toast('ভয়েসটা আর নেই — মুছে গেছে।', 'error'); return; }
    var bin = atob(d.data), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([bytes], { type: d.mime || 'audio/webm' }));
    playState.cache[id] = url;
    start(url);
  }).catch(function () { toast('ভয়েস শোনা যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); });
}
/* ----- রেকর্ড ----- */
function recElapsed() {
  if (!rec) return 0;
  var now = rec.pauseAt || Date.now();
  return Math.max(0, now - rec.t0 - rec.pausedMs);
}
/* fix662: ইমোজি আইকন — ৬ নম্বর নমুনা: মাইকের মতো ছাই রঙে সম্পূর্ণ ভরা, চোখ-মুখ সাদা */
function emojiIconSvg() {
  return '<svg width="26" height="26" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#64748B"/>' +
    '<circle cx="8.6" cy="10" r="1.35" fill="#fff"/><circle cx="15.4" cy="10" r="1.35" fill="#fff"/>' +
    '<path d="M7.6 14.2a5.6 5.6 0 0 0 8.8 0" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>';
}
/* fix685: পাঠানোর আইকন — অফিসিয়াল Material send আকৃতি, তিনটা বাটনেই হুবহু একই SVG */
function sendIconSvg() {
  return '<svg width="24" height="24" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>';
}
function emojiPanelHtml() {
  if (!showEmojiPanel || rec) return '';
  var btns = SEND_EMOJIS.map(function (e) {
    return '<button type="button" data-gc-send-emoji="' + e + '" aria-label="ইমোজি পাঠান" onclick="GROUPCHAT.sendEmoji(\'' + e + '\')" style="height:30px;border:none;background:none;font-size:20px;line-height:1;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent">' + e + '</button>';
  }).join('');
  return '<div data-gc-emoji-panel="1" style="padding:8px 12px 2px;background:#F2F8F4">' +
    '<div style="position:relative;background:#fff;border:1px solid #E2E8F0;border-radius:18px;padding:11px 14px 9px;box-shadow:0 1px 3px rgba(0,0,0,.06)">' +
    '<button type="button" data-gc-emoji-close="1" aria-label="বন্ধ করুন" onclick="GROUPCHAT.closeEmojiPanel()" style="position:absolute;top:5px;right:7px;width:28px;height:28px;border:none;background:none;color:#64748B;font-size:16px;font-weight:800;line-height:1;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent">✕</button>' +
    '<div style="font-size:14px;font-weight:800;color:#0F172A;margin-bottom:5px">ইমোজি বেছে নিন</div>' +
    '<div style="display:grid;grid-template-columns:repeat(8,1fr)">' + btns + '</div></div></div>';
}
function inputBarHtml() {
  var rbar = '<div id="gc-replybar">' + replyBarHtml() + '</div>';
  if (rec) { /* fix683: ভয়েস বার ২২ নম্বর নমুনা — রেকর্ডে বামে মাইক, পজ/বন্ধে লাল গোল ডিলিট;
     বাটন ছোট ও বক্সের ঠিক মাঝখানে (লেবেল নিচে absolute, বাটনের কেন্দ্র = বারের কেন্দ্র);
     বার সাদা, চারদিকে সবুজ বর্ডার, উচ্চতা কম, প্রস্থ অল্প বেশি; সময়/বাটন সবুজ, ওয়েভ অ্যাশ */
    var preview = rec.phase === 'preview';
    var prevPlaying = preview && rec.audio && !rec.audio.paused;
    var recSec = preview ? (rec.finalDur || 0) : Math.floor(recElapsed() / 1000);
    var recTime = Math.floor(recSec / 60) + ':' + String(recSec % 60).padStart(2, '0');
    var dimBtn = preview ? '' : ';pointer-events:none'; /* চেপে ধরা অবস্থায় পাঠান দেখা যাবে, ছাড়লেই কাজ করবে */
    var sideLbl = function (txt, color) { return '<span style="position:absolute;left:0;right:0;top:calc(100% + 2px);text-align:center;font-size:11px;font-weight:800;color:' + color + ';line-height:1">' + txt + '</span>'; };
    var leftBtn = preview
      ? '<button type="button" aria-label="ডিলিট" onclick="GROUPCHAT.cancelRec()" style="width:42px;height:42px;border-radius:50%;border:none;background:#DC2626;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent"><svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M9 3h6l1 2h4v2.2H4V5h4zM6.2 9h11.6l-1 12H7.2z"/><path d="M10 11.5v6M14 11.5v6" stroke="#DC2626" stroke-width="1.6" stroke-linecap="round"/></svg></button>' + sideLbl('ডিলিট', '#DC2626')
      : '<span aria-label="মাইক্রোফোন" style="width:42px;height:42px;border-radius:50%;background:#059669;display:flex;align-items:center;justify-content:center">' + micSvg(20, '#fff') + '</span>' + sideLbl('মাইক', '#059669');
    return rbar + '<div style="background:#fff;border-top:1px solid #E2E8F0;padding:8px 12px calc(6px + env(safe-area-inset-bottom))">' +
      '<div style="display:flex;align-items:center;gap:8px">' +
      '<span style="position:relative;flex:none;width:42px;display:flex;justify-content:center' + dimBtn + '">' + leftBtn + '</span>' +
      '<div style="flex:1;min-width:0;height:44px;box-sizing:border-box;border:2px solid #059669;border-radius:999px;background:#fff;display:flex;align-items:center;gap:8px;padding:0 12px 0 4px">' +
      '<button type="button" aria-label="' + (prevPlaying ? 'Pause' : 'শুনুন') + '" onclick="GROUPCHAT.togglePauseRec()" style="flex:none;width:36px;height:36px;border-radius:50%;border:none;background:#059669;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent' + (preview ? '' : ';pointer-events:none') + '">' +
      (preview && !prevPlaying
        ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><path d="M7 4.5v15l13-7.5z"/></svg>'
        : '<svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><rect x="5" y="4" width="5" height="16" rx="1.4"/><rect x="14" y="4" width="5" height="16" rx="1.4"/></svg>') +
      '</button>' +
      '<span id="gc-rec-wave" style="flex:1;line-height:1;white-space:nowrap;overflow:hidden">' + waveBars(rec.peaks, '#94A3B8', '#D7DEE6', (preview && rec.audio && rec.audio.duration && !rec.audio.paused) ? rec.audio.currentTime / rec.audio.duration : 1) + '</span>' +
      '<span id="gc-rec-time" style="flex:none;font-size:13px;font-weight:800;color:#059669">' + recTime + '</span></div>' +
      '<span style="position:relative;flex:none;width:42px;display:flex;justify-content:center' + dimBtn + '">' +
      '<button type="button" aria-label="পাঠান" onclick="GROUPCHAT.sendRec()" style="width:42px;height:42px;border-radius:50%;border:none;background:#059669;color:#fff;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(5,150,105,.4);-webkit-tap-highlight-color:transparent">' + sendIconSvg() + '</button>' +
      sideLbl('পাঠান', '#059669') + '</span>' +
      '</div>' +
      (preview
        ? '<div style="text-align:center;margin-top:5px"><button type="button" aria-label="একবার শোনা" onclick="GROUPCHAT.toggleOnce()" style="height:24px;border-radius:999px;cursor:pointer;padding:0 11px;font-size:11px;font-weight:800;line-height:1;font-family:inherit;' +
          (rec.once ? 'background:#059669;color:#fff;border:1.6px solid #059669' : 'background:#fff;color:#64748B;border:1.6px dotted #94A3B8') + '">১ একবার শোনা</button></div>'
        : '<div style="text-align:center;margin-top:5px;font-size:11.5px;font-weight:800;color:#334155;line-height:1.2"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#DC2626;vertical-align:1px;margin-right:5px"></span>রেকর্ড চলছে</div>') +
      '</div>';
  }
  return rbar + emojiPanelHtml() + '<div style="display:flex;align-items:center;gap:9px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #E2E8F0">' +
    (view === 'dm' ? '' : '<button type="button" id="gc-plus" aria-label="ভোট তৈরি করুন" onclick="GROUPCHAT.openPoll()" style="flex:none;width:36px;height:46px;border:none;background:none;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent">' + plusSvg() + '</button>') + /* fix673: ইনবক্সে প্লাস/ভোট নেই, ইনপুট বক্স সেই জায়গাটা পায় */
    '<button type="button" id="gc-mic" aria-label="ভয়েস পাঠান — চেপে ধরে বলুন" style="flex:none;width:36px;height:46px;border:none;background:none;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none">' + micSvg(22, '#64748B') + '</button>' +
    '<button type="button" id="gc-photo-btn" aria-label="ছবি পাঠান" onclick="GROUPCHAT.pickPhoto()" style="flex:none;width:36px;height:46px;border:none;background:none;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent">' + photoSvg(22, '#64748B') + '</button>' +
    '<input type="file" id="gc-photo-file" accept="image/*" style="display:none" onchange="GROUPCHAT.onPhotoFile(this)">' +
    '<span style="position:relative;flex:1;min-width:0;display:flex">' +
    '<input id="gc-input" type="text" maxlength="1000" placeholder="মেসেজ লিখুন…" value="' + esc(draft) + '" ' +
    'oninput="GROUPCHAT.setDraft(this.value)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();GROUPCHAT.send();}" ' +
    'style="flex:1;min-width:0;width:100%;box-sizing:border-box;border:1.5px solid #CBD5E1;border-radius:999px;padding:11px 42px 11px 17px;font-size:14px;outline:none;font-family:inherit">' +
    '<button type="button" id="gc-emoji-btn" aria-label="ইমোজি পাঠান" onclick="GROUPCHAT.toggleEmojiPanel()" style="position:absolute;right:5px;top:50%;transform:translateY(-50%);width:32px;height:32px;border:none;background:none;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent">' + emojiIconSvg() + '</button></span>' +
    '<button type="button" onclick="GROUPCHAT.send()" aria-label="পাঠান" style="width:42px;height:42px;border-radius:50%;background:#059669;color:#fff;border:none;cursor:pointer;flex-shrink:0;padding:0;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(5,150,105,.4);-webkit-tap-highlight-color:transparent">' + sendIconSvg() + '</button>' +
    '</div>';
}
function lockOverlayHtml() { return ''; } /* fix681: লক নেই */
function paintInputBar() {
  lastReplyBarHtml = replyBarHtml();
  var el = document.getElementById('gc-inputbar');
  if (el) el.innerHTML = view === 'inbox' ? '' : inputBarHtml();
  var lk = document.getElementById('gc-lock');
  if (lk) lk.innerHTML = lockOverlayHtml();
  bindMic();
}
var suppressRecClickUntil = 0; /* fix681: ছাড়ার ক্লিকটা ডিলিট/পাঠান বাটনে লাগবে না */
function bindMic() {
  var btn = document.getElementById('gc-mic');
  if (!btn || btn.__gcMic) return;
  btn.__gcMic = 1;
  btn.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    startRec(e.clientX, e.clientY, e.pointerId);
  });
  btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  /* fix681: ছাড়ার সংকেত window-এ ধরা হয় — রেকর্ড বার আঁকতে গিয়ে মাইক বাটনটা
     বদলে গেলেও pointerup/pointercancel হারাবে না (ফোনে রেকর্ড আটকানোর কারণ ছিল এটাই) */
  if (!window.__gcMicUp) {
    window.__gcMicUp = 1;
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      window.addEventListener(ev, function (e) { releaseRec(e); });
    });
  }
}
function releaseRec(e) { /* fix681: ছেড়ে দিলে পাঠানো নয় — ডিলিট/পাঠান অপশন আসবে */
  if (!rec || rec.phase !== 'holding') return;
  if (rec.pointerId != null && e && e.pointerId != null && e.pointerId !== rec.pointerId) return;
  rec.released = true;
  suppressRecClickUntil = Date.now() + 450;
  if (!rec.started) return; /* মাইক চালু হওয়ার আগেই ছাড়া — চালু হলেই startRec সামলাবে */
  if (recElapsed() < 600) { cancelRec(); toast('ভয়েস পাঠাতে মাইক চেপে ধরে বলুন।', 'error'); return; }
  stopRecToPreview();
}
function startRec(x, y, pointerId) {
  if (rec) return;
  if (B.accessOn && !B.accessOn()) { toast('আলাপ এক্সেস বন্ধ আছে।', 'error'); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
    toast('এই ফোনে ভয়েস রেকর্ড করা যাচ্ছে না। নতুন অ্যাপ আপডেট করে দেখুন।', 'error'); return;
  }
  stopPlayback(); showEmojiPanel = false;
  rec = { mr: null, stream: null, chunks: [], t0: Date.now(), downAt: Date.now(), pausedMs: 0, pauseAt: 0,
    phase: 'holding', started: false, released: false, pointerId: (pointerId != null ? pointerId : null),
    once: false, peaks: [], analyser: null, timer: null, blob: null, url: null, audio: null, finalDur: 0,
    startX: x || 0, startY: y || 0, cancelled: false, mime: '' }; /* fix681: লক নেই, ছাড়লেই অপশন */
  paintInputBar();
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
    .then(function (stream) {
      if (!rec || rec.cancelled) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      if (rec.released) { /* মাইক চালু হওয়ার আগেই ছেড়ে দিয়েছেন (অনুমতির পপ-আপসহ) */
        var heldMs = Date.now() - rec.downAt;
        stream.getTracks().forEach(function (t) { t.stop(); });
        rec = null; paintInputBar();
        toast(heldMs < 600 ? 'ভয়েস পাঠাতে মাইক চেপে ধরে বলুন।' : 'মাইক চালু হতে দেরি হয়েছে — আবার চেপে ধরে বলুন।', 'error');
        return;
      }
      rec.stream = stream;
      var mime = '';
      ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].forEach(function (c) {
        if (!mime && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c)) mime = c;
      });
      rec.mime = mime || 'audio/webm';
      var mr;
      try { mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 16000 } : { audioBitsPerSecond: 16000 }); }
      catch (e) { mr = new MediaRecorder(stream); }
      rec.mr = mr;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) rec.chunks.push(e.data); };
      mr.onstop = function () { onRecStopped(); };
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          var ctx = new AC(), src = ctx.createMediaStreamSource(stream);
          rec.analyser = ctx.createAnalyser(); rec.analyser.fftSize = 256;
          src.connect(rec.analyser); rec.audioCtx = ctx;
        }
      } catch (e) {}
      rec.t0 = Date.now();
      mr.start(250);
      rec.started = true;
      buzz(30);
      rec.timer = setInterval(tickRec, 120);
    })
    .catch(function () {
      rec = null; paintInputBar();
      toast('মাইকের অনুমতি পাওয়া যায়নি। ফোনের সেটিংসে মাইক চালু করুন।', 'error');
    });
}
function tickRec() {
  if (!rec) return;
  var el = recElapsed();
  var t = document.getElementById('gc-rec-time');
  if (t) t.textContent = Math.floor(el / 60000) + ':' + String(Math.floor(el / 1000) % 60).padStart(2, '0');
  if (rec.analyser && !rec.pauseAt) {
    var buf = new Uint8Array(rec.analyser.frequencyBinCount);
    rec.analyser.getByteTimeDomainData(buf);
    var peak = 0;
    for (var i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i] - 128));
    rec.peaks.push(Math.min(9, Math.round(peak / 14)));
    if (rec.peaks.length > 28) rec.peaks.shift();
    var w = document.getElementById('gc-rec-wave');
    if (w) w.innerHTML = waveBars(rec.peaks, '#94A3B8', '#D7DEE6', 1); /* fix683: ওয়েভ অ্যাশ */
  }
  if (el >= VOICE_MAX_MS) { toast('ভয়েস সর্বোচ্চ ২ মিনিট।', 'success'); stopRecToPreview(); }
}
function cleanupRec() {
  if (!rec) return;
  clearInterval(rec.timer);
  if (rec.stream) rec.stream.getTracks().forEach(function (t) { t.stop(); });
  if (rec.audioCtx) { try { rec.audioCtx.close(); } catch (e) {} }
  if (rec.audio) { try { rec.audio.pause(); } catch (e) {} rec.audio = null; }
  if (rec.url) { try { URL.revokeObjectURL(rec.url); } catch (e) {} rec.url = null; }
}
function cancelRec(force) {
  if (!rec) return;
  if (!force && rec.phase === 'preview' && Date.now() < suppressRecClickUntil) return; /* fix681 */
  rec.cancelled = true;
  var mr = rec.mr;
  cleanupRec(); rec = null; paintInputBar();
  if (mr && mr.state !== 'inactive') { try { mr.stop(); } catch (e) {} }
}
function togglePauseRec() { /* fix681: ছাড়ার পর বারেই শুনে দেখা (Pause/Play) */
  if (!rec || rec.phase !== 'preview' || Date.now() < suppressRecClickUntil) return;
  buzz(30);
  if (!rec.audio) {
    rec.audio = new Audio(rec.url);
    rec.audio.ontimeupdate = function () {
      if (!rec || !rec.audio) return;
      var t = document.getElementById('gc-rec-time');
      var cur = Math.floor(rec.audio.currentTime || 0);
      if (t) t.textContent = Math.floor(cur / 60) + ':' + String(cur % 60).padStart(2, '0');
      var w = document.getElementById('gc-rec-wave');
      if (w && rec.audio.duration) w.innerHTML = waveBars(rec.peaks, '#94A3B8', '#D7DEE6', rec.audio.currentTime / rec.audio.duration); /* fix683 */
    };
    rec.audio.onended = function () { paintInputBar(); };
  }
  if (rec.audio.paused) rec.audio.play().catch(function () {});
  else rec.audio.pause();
  paintInputBar();
}
function toggleOnce() {
  if (!rec || rec.phase !== 'preview') return;
  rec.once = !rec.once; buzz(30); paintInputBar();
  toast(rec.once ? 'একবার শোনা চালু — একবার শুনলেই মুছে যাবে।' : 'একবার শোনা বন্ধ।', 'success');
}
function sendRec() { /* fix681: পাঠান বাটনেই যাবে */
  if (!rec || rec.phase !== 'preview' || Date.now() < suppressRecClickUntil) return;
  var blob = rec.blob, dur = rec.finalDur || 1, peaks = rec.peaks.slice(-28), once = !!rec.once;
  cleanupRec(); rec = null; paintInputBar();
  if (!blob || !blob.size) { toast('ভয়েস পাঠানো যায়নি। আবার চেষ্টা করুন।', 'error'); return; }
  sendVoice(blob, dur, peaks, once);
}
function stopRecToPreview() { /* fix681: রেকর্ড থামবে, বারেই ডিলিট/পাঠান অপশন থাকবে */
  if (!rec || rec.phase !== 'holding') return;
  rec.phase = 'stopping';
  rec.finalDur = Math.max(1, Math.round(recElapsed() / 1000));
  clearInterval(rec.timer);
  var mr = rec.mr;
  if (mr && mr.state !== 'inactive') { try { mr.stop(); } catch (e) { onRecStopped(); } }
  else onRecStopped();
}
function finishRec(sendIt) { /* আগের নাম — এখন ছাড়লেই অপশন, পাঠানো sendRec-এ */
  if (!rec) return;
  if (rec.phase === 'preview') { if (sendIt) sendRec(); else cancelRec(true); return; }
  stopRecToPreview();
}
function onRecStopped() {
  var r = rec; if (!r || r.cancelled) return;
  var blob = new Blob(r.chunks, { type: r.mime || 'audio/webm' });
  cleanupRec();
  if (!blob.size) { rec = null; paintInputBar(); toast('ভয়েস পাঠানো যায়নি। আবার চেষ্টা করুন।', 'error'); return; }
  r.blob = blob;
  r.phase = 'preview';
  try { r.url = URL.createObjectURL(blob); } catch (e) { r.url = null; }
  buzz(30);
  paintInputBar();
}
function sendVoice(blob, dur, peaks, once) {
  var m = me(); if (!m) return;
  if (B.accessOn && !B.accessOn()) { toast('আলাপ এক্সেস বন্ধ আছে।', 'error'); return; }
  var msg = newMsg('ভয়েস মেসেজ', m);
  msg.voice = { dur: dur, once: !!once, peaks: peaks };
  var rpl = replyTo; if (rpl) msg.reply = rpl; /* fix666 */
  var reader = new FileReader();
  reader.onload = function () {
    var b64 = String(reader.result || '').split(',')[1] || '';
    var vr = voiceDocRef(msg.id);
    if (!vr) { toast('ভয়েস পাঠানো যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); return; }
    wantBottom = true;
    var voiceObj = { data: b64, mime: blob.type || 'audio/webm', ts: msg.ts, uid: m.id, once: !!once, dur: dur, scope: view === 'dm' ? 'dm' : 'group' };
    vr.set(voiceObj).then(function () { dualSetLegacy('gv-' + msg.id, voiceObj); })
      .then(function () {
        return transact(function (d) { d.msgs.push(msg); d.seen[m.id] = msg.ts; });
      })
      .then(function () { buzz(30); if (rpl && replyTo === rpl) { replyTo = null; paintInputBar(); } })
      .catch(function () {
        try { vr.delete().catch(function () {}); } catch (e) {}
        toast('ভয়েস পাঠানো যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error');
      });
  };
  reader.onerror = function () { toast('ভয়েস পাঠানো যায়নি।', 'error'); };
  reader.readAsDataURL(blob);
}


/* ---------- fix672: ছবি পাঠানো ----------
   ৩ নম্বর নমুনা: ইনপুট সারিতে ছবির আলাদা বাটন (মাইকের পাশে, একই মাপ),
   বাবলে ছবি + বামে ছোট কাউন্টডাউন + ডানে সময়, ক্লিকে পুরো পর্দায় বড় ছবি।
   পাঠানোর আগে ছোট করে সংকুচিত; বড় ছবি gp-<id>, ছোট ছবি gt-<id> ডকুমেন্টে —
   চ্যাট খুললে শুধু দেখা-যাওয়া বাবলের ছোট ছবিটাই লোড হয়, বড়টা ক্লিকেই আসে।
   ঠিক ২৪ ঘণ্টায় ফোনে লুকায় + পোলার সার্ভার থেকে মেসেজ ও ছবির ডাটা মোছে। */
function photoSvg(sz, color) {
  return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.6" cy="9.6" r="1.7"/><path d="M4 17.5l4.6-4.6 3.2 3.2 2.8-2.8L20 18.7"/></svg>';
}
function photoExp(x) { return x.ts + 24 * 3600 * 1000; }
function photoDocRef(id, thumb) { return rtRef((thumb ? 'gt-' : 'gp-') + id); }
function photoDispSize(msg) {
  var w = Number(msg.photo && msg.photo.w) || 4, h = Number(msg.photo && msg.photo.h) || 3;
  var sc = Math.min(250 / w, 300 / h, 1);
  if (sc >= 1) { sc = Math.min(250 / w, 300 / h); }
  return { w: Math.max(120, Math.round(w * sc)), h: Math.max(80, Math.round(h * sc)) };
}
function photoInnerHtml(msg, own) {
  var sz = photoDispSize(msg);
  var src = photoCache['t' + msg.id] || '';
  var media = src
    ? '<img data-gc-photo-img="' + msg.id + '" src="' + src + '" alt="ছবি" draggable="false" style="display:block;width:100%;height:100%;object-fit:cover;-webkit-user-drag:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none">' /* fix675: ফোন ছবি ধরে লম্বা চাপ আটকাবে না */
    : '<span data-gc-photo-loading="' + msg.id + '" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;width:100%;height:100%;color:#94A3B8;font-size:11px;font-weight:700">' + photoSvg(30, '#94A3B8') + 'ছবি আসছে…</span>';
  return '<div data-gc-photo="' + msg.id + '" onclick="GROUPCHAT.openPhoto(\'' + msg.id + '\',event)" style="width:' + sz.w + 'px;max-width:100%;cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none">' + /* fix675 */
    '<div style="width:100%;height:' + sz.h + 'px;border-radius:12px;overflow:hidden;background:' + (own ? 'rgba(255,255,255,.18)' : '#E8EEF2') + '">' + media + '</div>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;font-size:8px;line-height:1.2;margin-top:3px;color:' + (own ? 'rgba(255,255,255,.75)' : '#9CA3AF') + '">' +
    '<span data-gc-countdown="' + photoExp(msg) + '">' + countdownText(photoExp(msg)) + '</span><span>' + timeBn(msg.ts) + '</span></div></div>';
}
function loadPhotoData(id, thumb) {
  var key = (thumb ? 't' : '') + id;
  if (photoCache[key]) return Promise.resolve(photoCache[key]);
  if (photoLoading[key]) return photoLoading[key];
  photoLoading[key] = rtGetWithLegacy((thumb ? 'gt-' : 'gp-') + id).then(function (snap) {
    delete photoLoading[key];
    var d = snap && snap.exists ? snap.data() : null;
    if (!d || !d.data) throw new Error('gone');
    var url = 'data:' + (d.mime || 'image/jpeg') + ';base64,' + d.data;
    photoCache[key] = url;
    return url;
  }).catch(function (e) { delete photoLoading[key]; throw e; });
  return photoLoading[key];
}
/* বাবল পর্দায় এলেই শুধু ওই ছোট ছবিটা লোড হবে */
var photoObserver = null;
function ensurePhotoObserver() {
  if (photoObserver || typeof IntersectionObserver === 'undefined') return;
  photoObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var id = en.target.getAttribute('data-gc-photo');
      photoObserver.unobserve(en.target);
      if (!id || photoCache['t' + id]) return;
      if (B.accessOn && !B.accessOn()) return;
      loadPhotoData(id, true).then(function () { paintDirty = true; paint(); }).catch(function () {
        var el = document.querySelector('[data-gc-photo-loading="' + id + '"]');
        if (el) el.innerHTML = photoSvg(30, '#94A3B8') + 'ছবিটা আর নেই';
      });
    });
  }, { rootMargin: '240px' });
}
function observePhotos() {
  ensurePhotoObserver();
  var els = document.querySelectorAll('[data-gc-photo]');
  for (var i = 0; i < els.length; i++) {
    var id = els[i].getAttribute('data-gc-photo');
    if (photoCache['t' + id]) continue;
    if (photoObserver) photoObserver.observe(els[i]);
    else loadPhotoData(id, true).then(function () { paintDirty = true; paint(); }).catch(function () {});
  }
}
function openPhoto(id, ev) {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  if (Date.now() < suppressClickUntil && id === suppressId) return; /* সোয়াইপ রিপ্লাইয়ের ক্লিক নয় */
  if (longPressed) { longPressed = false; lastTapId = null; return; }
  if (pressMoved || selectMode) return;
  if (B.accessOn && !B.accessOn()) return;
  /* fix675: ছবিতে দুইবার ট্যাপ = ইমোজি বার; একবার ক্লিক = বড় ছবি (দ্বিতীয় ট্যাপ আসে কিনা দেখতে সামান্য অপেক্ষা) */
  var now = Date.now();
  if (reactBarId === id && !(lastTapId === id && now - lastTapAt <= 350)) { reactBarId = null; lastTapId = id; lastTapAt = now; paint(); return; } /* fix675: বার খোলা থাকলে ছবিতে এক ট্যাপে বার বন্ধ, বড় ছবি নয় */
  if (lastTapId === id && now - lastTapAt <= 350) {
    lastTapId = null;
    if (photoTapTimer) { clearTimeout(photoTapTimer); photoTapTimer = null; photoTapId = null; }
    if (reactBarId === id) { reactBarId = null; paint(); return; }
    openReactBar(id, ev); return;
  }
  lastTapId = id; lastTapAt = now;
  if (photoTapTimer) clearTimeout(photoTapTimer);
  photoTapId = id;
  photoTapTimer = setTimeout(function () { photoTapTimer = null; if (photoTapId === id) { photoTapId = null; lastTapId = null; doOpenPhoto(id); } }, 360);
}
function doOpenPhoto(id) { /* fix675 */
  var x = msgById(id); if (!x || !x.photo || cardExpired(x)) { toast('ছবিটা আর নেই — মুছে গেছে।', 'error'); return; }
  photoViewId = id; reactBarId = null; buzz(30); paint();
  if (!photoCache[id]) loadPhotoData(id, false).then(function () { if (photoViewId === id) paint(); })
    .catch(function () { if (photoViewId === id) { photoViewId = null; paint(); toast('ছবিটা আর নেই — মুছে গেছে।', 'error'); } });
}
function closePhoto() { photoViewId = null; paint(); }
function photoViewerHtml() {
  if (!photoViewId) return '';
  var x = msgById(photoViewId);
  if (!x || !x.photo) return '';
  var who = x.role === 'main' ? 'মেইন এডমিন' : (String(x.name || 'মেম্বার') + (x.room ? ' - রুম ' + String(x.room).replace(/^রুম[ঃ:]?\s*/, '') : ''));
  var src = photoCache[x.id] || photoCache['t' + x.id] || '';
  var media = src
    ? '<img data-gc-photo-full="1" src="' + src + '" alt="ছবি" style="max-width:100%;max-height:100%;object-fit:contain;display:block">'
    : '<div style="color:#CBD5E1;font-size:13px;font-weight:700;text-align:center">' + photoSvg(44, '#64748B') + '<div style="margin-top:8px">ছবি আসছে…</div></div>';
  return '<div data-gc-photo-viewer="1" style="position:fixed;inset:0;z-index:100002;background:#000;display:flex;flex-direction:column">' +
    '<div style="padding:14px 16px 8px;color:#fff">' +
    '<button type="button" aria-label="ফিরুন" onclick="GROUPCHAT.closePhoto()" style="background:none;border:none;color:#fff;font-size:17px;font-weight:800;cursor:pointer;padding:0;font-family:inherit;display:flex;align-items:center;gap:10px"><span style="font-size:21px;line-height:1">‹</span>' + esc(who) + '</button>' +
    '<div style="font-size:11.5px;color:#CBD5E1;margin-top:3px;margin-left:24px">' + timeBn(x.ts) + ' · <span data-gc-countdown="' + photoExp(x) + '">' + countdownText(photoExp(x)) + '</span></div></div>' +
    '<div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:8px 0 calc(14px + env(safe-area-inset-bottom))">' + media + '</div></div>';
}
function pickPhoto() {
  if (B.accessOn && !B.accessOn()) { toast('আলাপ এক্সেস বন্ধ আছে।', 'error'); return; }
  if (photoSending) { toast('ছবি পাঠানো হচ্ছে…', 'success'); return; }
  var f = document.getElementById('gc-photo-file');
  if (f) f.click();
}
function onPhotoFile(inp) {
  var file = inp && inp.files && inp.files[0];
  if (inp) inp.value = '';
  if (!file) return;
  if (B.accessOn && !B.accessOn()) { toast('আলাপ এক্সেস বন্ধ আছে।', 'error'); return; }
  if (!/^image\//.test(file.type || '')) { toast('শুধু ছবি পাঠানো যাবে।', 'error'); return; }
  photoSending = true;
  toast('ছবি পাঠানো হচ্ছে…', 'success');
  compressPhoto(file).then(function (out) {
    return sendPhotoData(out);
  }).then(function () {
    photoSending = false;
  }).catch(function () {
    photoSending = false;
    toast('ছবি পাঠানো যায়নি — আবার চেষ্টা করুন।', 'error');
  });
}
/* ছোট করে সংকুচিত: বড়টা সর্বোচ্চ ১২৮০px, ছোটটা ৩৬০px, JPEG।
   ডাটা বেশি হলে মান/মাপ ধাপে ধাপে কমিয়ে হালকা রাখা হয়। */
function compressPhoto(file) {
  return new Promise(function (resolve, reject) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      try {
        var ow = img.naturalWidth || img.width, oh = img.naturalHeight || img.height;
        if (!ow || !oh) throw new Error('bad');
        var make = function (maxDim, quality) {
          var sc = Math.min(1, maxDim / Math.max(ow, oh));
          var w = Math.max(1, Math.round(ow * sc)), h = Math.max(1, Math.round(oh * sc));
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          var ctx = c.getContext('2d');
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          return { dataUrl: c.toDataURL('image/jpeg', quality), w: w, h: h };
        };
        var full = make(1280, 0.72);
        var tries = [[1280, 0.6], [1024, 0.62], [900, 0.58], [760, 0.55]];
        for (var i = 0; full.dataUrl.length > 680000 && i < tries.length; i++) full = make(tries[i][0], tries[i][1]);
        var thumb = make(360, 0.62);
        if (thumb.dataUrl.length > 120000) thumb = make(280, 0.55);
        URL.revokeObjectURL(url);
        resolve({ full: full.dataUrl.split(',')[1], thumb: thumb.dataUrl.split(',')[1],
          w: full.w, h: full.h, fullUrl: full.dataUrl, thumbUrl: thumb.dataUrl });
      } catch (e) { URL.revokeObjectURL(url); reject(e); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('bad')); };
    img.src = url;
  });
}
function sendPhotoData(out) {
  var m = me(); if (!m) return Promise.reject(new Error('no-me'));
  if (B.accessOn && !B.accessOn()) { toast('আলাপ এক্সেস বন্ধ আছে।', 'error'); return Promise.reject(new Error('off')); }
  var msg = newMsg('ছবি', m);
  msg.photo = { w: out.w, h: out.h };
  var rpl = replyTo; if (rpl) msg.reply = rpl; /* fix666: ছবিও রিপ্লাই হিসেবে যাবে */
  var scope = view === 'dm' ? 'dm' : 'group';
  var fr = photoDocRef(msg.id, false), tr = photoDocRef(msg.id, true);
  if (!fr || !tr) { toast('ছবি পাঠানো যায়নি — ইন্টারনেট সংযোগ দেখুন।', 'error'); return Promise.reject(new Error('offline')); }
  wantBottom = true;
  photoCache[msg.id] = out.fullUrl; photoCache['t' + msg.id] = out.thumbUrl;
  var base = { mime: 'image/jpeg', ts: msg.ts, uid: m.id, scope: scope, w: out.w, h: out.h };
  var fullObj = Object.assign({ data: out.full }, base), thumbObj = Object.assign({ data: out.thumb }, base);
  return fr.set(fullObj)
    .then(function () { dualSetLegacy('gp-' + msg.id, fullObj); return tr.set(thumbObj); })
    .then(function () { dualSetLegacy('gt-' + msg.id, thumbObj); })
    .then(function () { return transact(function (d) { d.msgs.push(msg); d.seen[m.id] = msg.ts; }); })
    .then(function () {
      buzz(30);
      if (rpl && replyTo === rpl) { replyTo = null; paintInputBar(); }
      toast('ছবি পাঠানো হয়েছে।', 'success');
    })
    .catch(function (e) {
      [fr, tr].forEach(function (r) { try { r.delete().catch(function () {}); } catch (err) {} });
      delete photoCache[msg.id]; delete photoCache['t' + msg.id];
      throw e;
    });
}

/* ---------- রেন্ডার ---------- */
var NAME_COLORS = ['#2563EB', '#EA580C', '#DB2777', '#059669', '#7C3AED', '#D97706', '#0891B2', '#DC2626'];
function nameColor(uid) { var h = 0; for (var i = 0; i < uid.length; i++) h = (h * 31 + uid.charCodeAt(i)) >>> 0; return NAME_COLORS[h % NAME_COLORS.length]; }
function isOnline(uid) {
  var m = me();
  if (m && uid === m.id) return true;
  var t = Number(presenceMap[uid]); return t > 0 && Date.now() - t < 150000; /* fix831: ঋণাত্মক = আলাপ থেকে বের হয়ে গেছে */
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
    ? '<span data-gc-dot="1" style="position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;background:#22C55E;border:2px solid #fff;z-index:2"></span>' : '';
  return '<span data-gc-avatar="1" style="position:relative;display:inline-block;flex-shrink:0;line-height:0">' + inner + dot + '</span>';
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
function buildSeenEntries() {
  if (!data) { seenEntries = []; seenEntriesFor = null; return; }
  if (seenEntriesFor === data.seen && seenEntries) return;
  seenEntriesFor = data.seen;
  seenEntries = Object.keys(data.seen).map(function (uid) {
    var u = userById(uid);
    var nm = (uid === 'main-admin' || (u && (u.role === 'admin' || u.role === 'main'))) ? 'মেইন এডমিন'
      : (u && String(u.name || '').trim() ? String(u.name).trim() : '');
    return { uid: uid, ts: Number(data.seen[uid]) || 0, name: nm };
  });
}
function seenNames(msg) {
  buildSeenEntries();
  var names = [];
  seenEntries.forEach(function (e) {
    if (e.uid === msg.uid || e.ts < msg.ts || !e.name) return;
    if (names.indexOf(e.name) === -1) names.push(e.name);
  });
  return names;
}
function seenLine(msg) {
  var names = seenNames(msg);
  if (!names.length) return '<div style="text-align:right;font-size:10px;color:#94A3B8;margin-top:2px">✓ কেউ দেখেনি</div>';
  var show = names.slice(0, 3).join(', ') + (names.length > 3 ? ' +' + bn(names.length - 3) : '');
  return '<div style="text-align:right;font-size:10px;color:#64748B;margin-top:2px"><span style="color:#2563EB;font-weight:800">✓✓</span> ' + esc(show) + '</div>';
}

/* fix601: সবার জন্য একই পপ-আপ কার্ড (নমুনা common-popup-icon-sample1-11) */
var POP_CFG = {
  'urgent': ['#DC2626', '#FEF2F2', '<path d="M3 11v3l4 1 2 5h2l-2-5 9 4V5L7 9H3z"/><path d="M18 9a4 4 0 0 1 0 6"/>'],
  'meeting': ['#7C3AED', '#F5F3FF', '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5S13.9 16 14.5 19"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.6c2.3.2 4 1.6 4.5 4.4"/>'],
  'collect-lunch-start': ['#D97706', '#FFFBEB', '<path d="M4 17h16"/><path d="M5 17a7 7 0 0 1 14 0"/><circle cx="12" cy="8" r="1.4"/><path d="M3 20h18"/>'],
  'collect-dinner-start': ['#4F46E5', '#EEF2FF', '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/><path d="M18.5 3.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z"/>'],
  'collect-morning-start': ['#EA580C', '#FFF7ED', '<path d="M5 18a7 7 0 0 1 14 0"/><path d="M12 5V2.5M4.5 9L2.8 7.3M19.5 9l1.7-1.7M3 21h18M7 21h10"/>'],
  'collect-lunch-end': null, 'collect-dinner-end': null, 'collect-morning-end': null,
  'meal-onoff-start': ['#059669', '#ECFDF5', '<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="16.5" cy="12" r="2.6" fill="currentColor" stroke="none"/>'],
  'meal-onoff-end': ['#DC2626', '#FEF2F2', '<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="7.5" cy="12" r="2.6" fill="currentColor" stroke="none"/>'],
  'allday-off': ['#DC2626', '#FEF2F2', '<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="7.5" cy="12" r="2.6" fill="currentColor" stroke="none"/>'],
  'vote': ['#D97706', '#FFFBEB', '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>'],
  /* fix674: ব্যক্তিগত পপ-আপ কার্ড — গ্রুপ কার্ডের হুবহু মাপ/ডিজাইন, শুধু রঙ/চিহ্ন ধরন অনুযায়ী */
  'deposit': ['#059669', '#ECFDF5', '<path d="M4 7h16v10H4z"/><path d="M4 10h16M8 15h4"/>'],
  'due': ['#DC2626', '#FEF2F2', '<path d="M4 7h16v10H4z"/><path d="M4 10h16M8 15h4"/>'],
  'fine': ['#7C3AED', '#F5F3FF', '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'],
  'gasbill': ['#EA580C', '#FFF7ED', '<path d="M12 3c1 4-4 5-4 9a4.5 4.5 0 0 0 9 0c0-2-1-3-2-5-.3 1.5-1 2.5-2 3 .5-2.5 0-5-1-7z"/>'],
  'otherbill': ['#2563EB', '#EFF6FF', '<path d="M4 7h16v10H4z"/><path d="M4 10h16M8 15h4"/>'],
  'deduct': ['#0891B2', '#ECFEFF', '<path d="M4 7h16v10H4z"/><path d="M4 10h16M8 15h4"/>'],
  'correction': ['#15803D', '#F0FDF4', '<path d="M4 7h16v10H4z"/><path d="M4 10h16M8 15h4"/>'],
  'settlement': ['#059669', '#ECFDF5', '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>'],
  'meal': ['#E11D48', '#FFF1F2', '<path d="M6 3v7M3.5 3v4a2.5 2.5 0 0 0 5 0V3M6 12v9M17 3c-2 2-2 6 0 8v10M17 3v18"/>'],
  'mealcollect': ['#D97706', '#FFFBEB', '<path d="M4 17h16"/><path d="M5 17a7 7 0 0 1 14 0"/><circle cx="12" cy="8" r="1.4"/><path d="M3 20h18"/>'],
  'bazar': ['#2563EB', '#EFF6FF', '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'],
  'votereminder': ['#EA580C', '#FFF7ED', '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>'],
  'collectstart': ['#0F766E', '#F0FDF9', '<path d="M4 17h16"/><path d="M5 17a7 7 0 0 1 14 0"/><circle cx="12" cy="8" r="1.4"/><path d="M3 20h18"/>'],
  'collectend': ['#DC2626', '#FEF2F2', '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 2M16.5 4.5L19 2M17.5 7l2.5-1"/>'],
  'mealwindow_start': ['#059669', '#ECFDF5', '<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="16.5" cy="12" r="2.6" fill="currentColor" stroke="none"/>'],
  'mealwindow_remind': ['#DB2777', '#FDF2F8', '<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="16.5" cy="12" r="2.6" fill="currentColor" stroke="none"/>'],
  'mealwindow_closed': ['#DC2626', '#FEF2F2', '<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="7.5" cy="12" r="2.6" fill="currentColor" stroke="none"/>'],
  'admin_registration': ['#7C3AED', '#F5F3FF', '<circle cx="10" cy="8" r="3.5"/><path d="M4 20c.7-3.5 3-5 6-5s5.3 1.5 6 5M18 5v6M15 8h6"/>'],
  'admin_bazar': ['#2563EB', '#EFF6FF', '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'],
  'admin_mealchoice': ['#E11D48', '#FFF1F2', '<path d="M6 3v7M3.5 3v4a2.5 2.5 0 0 0 5 0V3M6 12v9M17 3c-2 2-2 6 0 8v10M17 3v18"/>']
};
POP_CFG['collect-lunch-end'] = POP_CFG['collect-dinner-end'] = POP_CFG['collect-morning-end'] =
  ['#DC2626', '#FEF2F2', '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 2M16.5 4.5L19 2M17.5 7l2.5-1"/>'];
function fullDateBn(ts) {
  var d = new Date(ts);
  var months = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  return bn(d.getDate()) + ' ' + months[d.getMonth()] + ' ' + bn(d.getFullYear());
}
/* fix676: শুধু যেগুলো করতে হবে সেগুলোতে কাজের বাটন — ক্লিকে সরাসরি ওই পেজে */
var POP_ACTION = {
  'collect-lunch-start': ['collect', 'মিল সংগ্রহ করুন'], 'collect-dinner-start': ['collect', 'মিল সংগ্রহ করুন'],
  'collect-morning-start': ['collect', 'মিল সংগ্রহ করুন'], 'collectstart': ['collect', 'মিল সংগ্রহ করুন'],
  'vote': ['vote', 'ভোট দিন'], 'votereminder': ['vote', 'ভোট দিন'],
  'meal-onoff-start': ['onoff', 'মিল ON/OFF করুন'], 'mealwindow_start': ['onoff', 'মিল ON/OFF করুন'],
  'mealwindow_remind': ['onoff', 'মিল ON/OFF করুন'],
  'bazar': ['bazar', 'বাজার ডেট দেখুন'], 'admin_bazar': ['bazar', 'বাজার ডেট দেখুন'],
  'admin_registration': ['pending', 'আবেদন দেখুন'], 'admin_mealchoice': ['mealchoice', 'মিল দেখুন']
};
function popActionFor(k) { return POP_ACTION[k] || null; }
function popActionHtml(msg, c) { /* fix676: গোল বাটন, চওড়া কম, উপরে-নিচে ফাঁকা কম (নমুনা ৩) */
  var a = popActionFor(msg.pop.k); if (!a) return '';
  return '<div style="text-align:center;margin-top:8px"><button type="button" data-gc-card-action="' + a[0] + '" onclick="GROUPCHAT.cardAction(\'' + a[0] + '\',event)" style="width:124px;max-width:100%;height:30px;border:none;border-radius:999px;background:' + c + ';color:#fff;font-size:12.5px;font-weight:800;line-height:1;cursor:pointer;padding:0">' + a[1] + '</button></div>';
}
function popCardHtml(msg, isNew, sel) {
  var cfg = POP_CFG[msg.pop.k] || POP_CFG.urgent;
  var c = cfg[0];
  var dot = isNew ? '<span style="position:absolute;top:-5px;right:-5px;width:12px;height:12px;border-radius:50%;background:#DC2626;border:2px solid #F2F8F4;z-index:2"></span>' : '';
  var check = (sel && selectMode) ? '<span style="position:absolute;top:-8px;right:-8px;width:20px;height:20px;border-radius:50%;background:#DC2626;color:#fff;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;z-index:2">✓</span>' : '';
  return '<div style="position:relative;flex:none;box-sizing:border-box;width:186px;max-width:calc(100% - 48px);background:#fff;border:' + (sel ? (selectMode ? '2px solid #DC2626' : '2px solid #059669') : '1.5px solid ' + c) + ';border-radius:4px 14px 14px 14px;padding:8px 11px 7px;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.07)">' + dot + check +
    '<span style="position:absolute;top:8px;right:10px;background:#FEF3C7;color:#B45309;font-family:Arial,sans-serif;font-size:8px;font-weight:800;letter-spacing:.3px;line-height:1.25;padding:2px 6px;border-radius:999px">ADMIN</span>' +
    '<div style="display:flex;justify-content:center;margin-top:5px"><span style="width:32px;height:32px;border-radius:50%;background:' + cfg[1] + ';border:1.5px solid ' + c + ';color:' + c + ';display:flex;align-items:center;justify-content:center">' +
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + cfg[2] + '</svg></span></div>' +
    '<div style="text-align:center;font-size:17px;font-weight:800;color:' + c + ';margin-top:5px;line-height:1.25">' + esc(msg.pop.title || '') + '</div>' +
    '<div style="text-align:center;margin-top:6px"><span style="display:inline-block;background:' + cfg[1] + ';border:1.2px solid ' + c + ';color:' + c + ';font-size:11.5px;font-weight:700;padding:2px 12px;border-radius:999px">' + fullDateBn(msg.ts) + '</span></div>' +
    '<div style="text-align:center;font-size:12.5px;font-weight:800;color:#1E293B;line-height:1.45;margin-top:7px;white-space:pre-wrap;word-break:break-word">' + esc(msg.pop.body || '') + '</div>' +
    popActionHtml(msg, c) +
    '<div style="display:flex;justify-content:space-between;align-items:center;font-size:8px;line-height:1.2;color:#94A3B8;margin-top:4px"><span data-gc-countdown="' + cardExpiry(msg) + '">' + countdownText(cardExpiry(msg)) + '</span><span>' + timeBn(msg.ts) + '</span></div>' + reactBadgeHtml(msg, false) + '</div>';
}
function replyIconHtml() {
  return '<span data-gc-reply-icon="1" style="position:absolute;left:2px;top:50%;transform:translateY(-50%);width:30px;height:30px;border-radius:50%;background:#D1FAE5;color:#047857;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;z-index:1">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#047857" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h9a7 7 0 0 1 7 7v3"/></svg></span>';
}
function msgHtml(msg) {
  var m = me(), own = msg.uid === m.id;
  var isNew = unseenIds && unseenIds[msg.id] && !own;
  var sel = !!selected[msg.id];
  if (msg.pop) {
    var prow = '<div data-gc-row="1" style="display:flex;justify-content:flex-start;align-items:flex-start;gap:7px;position:relative;z-index:2">' + avatarHtml(msg, 34) + popCardHtml(msg, isNew, sel) + '</div>';
    if (own && !(view === 'dm' && dmPeer && dmPeer.id === m.id)) prow += '<div data-gc-seen="1" style="margin-right:4px">' + seenLine(msg) + '</div>'; /* fix674: নিজের নোটিশে সিন লাইন নয় */
    return '<div data-gc-id="' + msg.id + '" onclick="GROUPCHAT.tapMsg(\'' + msg.id + '\',event)" style="position:relative;touch-action:pan-y;margin:10px 0' + (Object.keys(reactCounts(msg)).length ? ';margin-bottom:20px' : '') + '">' + replyIconHtml() + prow + '</div>';
  }
  var bubbleStyle, inner = '';
  /* সবুজ বক্সের চোখা কর্নার ডান দিকে (আগের ডিজাইন), সাদা বক্সের চোখা কর্নার বাম দিকে — দুটোই একই ডিজাইন */
  if (own) bubbleStyle = 'background:#059669;color:#fff;border-radius:18px 6px 18px 18px';
  else bubbleStyle = 'background:#fff;color:#1E293B;border:1px solid #E2E8F0;border-radius:6px 18px 18px 18px';
  if (sel) bubbleStyle += selectMode ? ';border:2px solid #DC2626' : ';border:2px solid #059669';
  if (msg.role === 'main') {
    inner += '<div style="display:flex;justify-content:flex-end;margin-bottom:3px"><span style="background:#FEF3C7;color:#B45309;font-family:Arial,sans-serif;font-size:8px;font-weight:800;letter-spacing:.3px;line-height:1.25;padding:2px 6px;border-radius:999px">ADMIN</span></div>';
  } else if (!own) {
    inner += '<div style="font-size:12.5px;font-weight:800;color:' + nameColor(msg.uid) + ';line-height:1.15;margin-top:-2px' + (msg.emoji ? ';white-space:nowrap' : '') + '">' + esc(msg.name) +
      (msg.room ? ' <span style="color:#9CA3AF;font-weight:600;font-size:10.5px"><span style="position:relative;top:2px">•</span> রুম ' + esc(String(msg.room).replace(/^রুম[ঃ:]?\s*/, '')) + '</span>' : '') + '</div>';
  }
  inner += mentionLineHtml(msg, own); /* fix667 */
  inner += quoteHtml(msg, own && !(msg.emoji && SEND_EMOJIS.indexOf(msg.emoji) !== -1)); /* fix666/686: নিজের বড় ইমোজিতে সবুজ বাবল থাকে না, রিপ্লাই বাক্স গাঢ় লেখায় */
  if (msg.poll) inner += pollInnerHtml(msg, own); /* fix668 */
  else if (msg.photo) inner += photoInnerHtml(msg, own); /* fix672 */
  else if (msg.voice) inner += voiceInnerHtml(msg, own); /* fix660 */
  else if (msg.emoji && SEND_EMOJIS.indexOf(msg.emoji) !== -1) { /* fix662/683: বড় ইমোজি বাবল ছাড়া; ইনবক্সে ৩৫, গ্রুপে ৪০ */
    inner += '<div data-gc-big-emoji="1" style="font-size:' + (view === 'dm' ? 35 : 40) + 'px;line-height:1.15;text-align:' + (own ? 'right' : 'left') + '">' + msg.emoji + '</div>';
    inner += '<div style="text-align:right;font-size:8px;line-height:1.2;margin-top:2px;color:#9CA3AF">' + timeBn(msg.ts) + '</div>';
  }
  else {
    inner += '<div style="font-size:14.5px;line-height:1.55;white-space:pre-wrap;word-break:break-word">' + esc(msg.text) + '</div>';
    inner += '<div style="text-align:right;font-size:8px;line-height:1.2;margin-top:3px;color:' + (own ? 'rgba(255,255,255,.75)' : '#9CA3AF') + '">' + (msg.editedTs ? 'এডিট করা - ' + timeBn(msg.editedTs) : timeBn(msg.ts)) + '</div>';
  }
  var corner = '';
  if (msg.role === 'sub') {
    var bw = sel ? 2 : (own ? 0 : 1);
    /* এডমিন কর্নার চোখা দিকেই: সবুজ বক্সে ডান দিকে (আগের মতো), সাদা বক্সে বাম দিকে */
    var side = own ? 'right' : 'left';
    corner = '<span style="position:absolute;top:-' + bw + 'px;' + side + ':-' + bw + 'px;width:22px;height:22px;background:linear-gradient(to top ' + side + ',transparent 49.5%,#7C3AED 50%);border-top-' + side + '-radius:6px;pointer-events:none"></span>' +
      '<span style="position:absolute;top:' + (2 - bw) + 'px;' + side + ':' + (2 - bw) + 'px;line-height:0;pointer-events:none">' + shieldSvg(9, '#fff') + '</span>';
  }
  var dot = isNew ? '<span style="position:absolute;top:-4px;right:-4px;width:11px;height:11px;border-radius:50%;background:#DC2626;border:2px solid #F2F8F4;z-index:2"></span>' : '';
  var check = (sel && selectMode) ? '<span style="position:absolute;top:-8px;' + (own ? 'left:-8px' : 'right:-8px') + ';width:20px;height:20px;border-radius:50%;background:#DC2626;color:#fff;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;z-index:2">✓</span>' : '';
  var isEmoji = !!(msg.emoji && SEND_EMOJIS.indexOf(msg.emoji) !== -1);
  var bubble = msg.poll
    ? '<div style="position:relative;width:78%;max-width:78%;box-sizing:border-box;padding:8px 12px 7px;' + bubbleStyle + ';box-shadow:0 1px 2px rgba(0,0,0,.06)">' + corner + dot + check + inner + reactBadgeHtml(msg, own) + '</div>'
    : isEmoji
    ? '<div style="position:relative;max-width:78%;padding:2px 4px;' + (own ? '' : 'min-width:118px;box-sizing:border-box;') + (sel ? 'border:2px solid ' + (selectMode ? '#DC2626' : '#059669') + ';border-radius:18px' : '') + '">' + dot + check + inner + reactBadgeHtml(msg, own) + '</div>'
    : '<div style="position:relative;max-width:78%;padding:8px 12px 6px;' + bubbleStyle + ';box-shadow:0 1px 2px rgba(0,0,0,.06)">' + corner + dot + check + inner + reactBadgeHtml(msg, own) + '</div>';
  var row;
  if (own) row = '<div data-gc-row="1" style="display:flex;justify-content:flex-end;align-items:flex-start;gap:7px;position:relative;z-index:2">' + bubble + avatarHtml(msg, 34) + '</div>' +
    '<div data-gc-seen="1" style="margin-right:41px">' + seenLine(msg) + '</div>';
  else row = '<div data-gc-row="1" style="display:flex;justify-content:flex-start;align-items:flex-start;gap:7px;position:relative;z-index:2">' + avatarHtml(msg, 34) + bubble + '</div>';
  var hasReacts = Object.keys(reactCounts(msg)).length > 0;
  return '<div data-gc-id="' + msg.id + '" onclick="GROUPCHAT.tapMsg(\'' + msg.id + '\',event)" style="position:relative;touch-action:pan-y;margin:10px 0' + (hasReacts ? ';margin-bottom:20px' : '') + '">' + replyIconHtml() + row + '</div>';
}
/* fix664: অনলাইন তালিকা (নমুনা ১৩) — সিরিয়াল অনুযায়ী, রুম নামের নিচে,
   ডান কোণে ছোট গোল পিল বক্স, নিচে বর্তমান অনলাইন/কতক্ষণ আগে। */
function serialOf(u) {
  var n = parseInt(String(u && u.serialNo != null ? u.serialNo : '').replace(/[^0-9]/g, ''), 10);
  return isNaN(n) ? null : n;
}
function onlineListData() {
  var list = users().slice();
  var m = me();
  if (m && !list.some(function (u) { return u.id === m.id; }))
    list.push({ id: m.id, name: m.name, room: m.room, role: m.role });
  list.sort(function (a, b) {
    var sa = serialOf(a), sb = serialOf(b);
    if (sa === null && sb === null) return 0;
    if (sa === null) return 1;
    if (sb === null) return -1;
    return sa - sb;
  });
  return list.map(function (u) {
    var ts = Math.abs(Number(presenceMap[u.id]) || 0);
    return { u: u, online: isOnline(u.id), ts: ts };
  });
}
function lastSeenText(ts) {
  if (!ts) return 'তথ্য নেই'; /* presence ডাটা না থাকলে */
  var diff = Date.now() - ts;
  if (diff < 60000) return 'এইমাত্র';
  var min = Math.floor(diff / 60000);
  if (min < 60) return bn(min) + ' মিনিট আগে';
  var hr = Math.floor(min / 60);
  if (dateKey(ts) === dateKey(Date.now() - 86400000)) {
    var h = new Date(ts).getHours();
    return 'গতকাল ' + (h < 4 ? 'রাতে' : h < 12 ? 'সকালে' : h < 16 ? 'দুপুরে' : h < 19 ? 'বিকালে' : 'রাতে');
  }
  if (hr < 24) return bn(hr) + ' ঘণ্টা আগে';
  var day = Math.floor(hr / 24);
  if (day < 30) return bn(day) + ' দিন আগে';
  return bn(Math.floor(day / 30)) + ' মাস আগে';
}
var AVATAR_PASTEL = ['#FEF3C7', '#DBEAFE', '#D1FAE5', '#FCE7F3', '#EDE9FE', '#FFEDD5', '#CFFAFE', '#FEE2E2'];
function onlineAvatarHtml(u, online, size) {
  size = size || 30;
  var src = typeof u.avatar === 'string' ? u.avatar.trim() : '';
  var st = 'width:' + size + 'px;height:' + size + 'px;border-radius:50%;flex-shrink:0;object-fit:cover;border:1.5px solid #CBD5E1;box-sizing:border-box';
  var inner;
  if (src) inner = '<img src="' + esc(src) + '" alt="" style="' + st + ';display:block" onerror="this.style.display=\'none\'">';
  else {
    var h = 0; for (var i = 0; i < u.id.length; i++) h = (h * 31 + u.id.charCodeAt(i)) >>> 0;
    var isAdmin = u.role === 'admin' || u.role === 'main';
    var ch = isAdmin ? 'মে' : esc(String(u.name || '?').trim().slice(0, 2));
    inner = '<div style="' + st + ';background:' + (isAdmin ? '#B45309' : AVATAR_PASTEL[h % AVATAR_PASTEL.length]) + ';color:' + (isAdmin ? '#fff' : nameColor(u.id)) + ';display:flex;align-items:center;justify-content:center;font-size:' + Math.round(size * 0.4) + 'px;font-weight:800">' + ch + '</div>';
  }
  /* fix665: ডট ছোট (মোট 6px), রিংয়ের একদম মাঝখানে: কেন্দ্রের দূরত্ব = ব্যাসার্ধ (15px) */
  var dotSize = size > 30 ? 8 : 6;
  var dotPos = (size / 2 - size / 2 / Math.SQRT2 - dotSize / 2).toFixed(3);
  var dot = '<span data-gc-odot="1" style="position:absolute;right:' + dotPos + 'px;bottom:' + dotPos + 'px;width:' + dotSize + 'px;height:' + dotSize + 'px;border-radius:50%;background:' + (online ? '#22C55E' : '#CBD5E1') + ';border:1px solid #CBD5E1;box-sizing:border-box;z-index:2"></span>';
  return '<span data-gc-oavatar="1" style="position:relative;display:inline-block;flex-shrink:0;line-height:0">' + inner + dot + '</span>';
}
function onlineListHtml() {
  if (!showOnlineList) return '';
  var entries = onlineListData();
  var n = entries.filter(function (e) { return e.online; }).length;
  var myId = me() && me().id;
  var rows = entries.map(function (e) {
    var u = e.u;
    var pill = '<span data-gc-opill="1" style="display:inline-block;background:' + (e.online ? '#059669' : '#94A3B8') + ';color:#fff;font-size:8px;font-weight:800;line-height:1;padding:3px 7px;border-radius:999px;white-space:nowrap">' + (e.online ? 'অনলাইন' : 'অফলাইন') + '</span>';
    var sub = '<div data-gc-osub="1" style="font-size:8.5px;color:#94A3B8;line-height:1.3;margin-top:2px;white-space:nowrap">' + (e.online ? 'বর্তমান অনলাইন' : lastSeenText(e.ts)) + '</div>';
    /* fix671: কারো আইডিতে ক্লিক করলেই তার সঙ্গে ইনবক্স চ্যাট খুলবে;
       নিজের আইডিতে ক্লিক করলে কিছু হবে না। ডিজাইন আগের মতোই। */
    var click = u.id === myId ? '' : ' onclick="GROUPCHAT.openDm(\'' + esc(u.id) + '\')"';
    return '<div data-gc-orow="1" data-gc-orow-id="' + esc(u.id) + '"' + click + ' style="display:flex;align-items:center;gap:8px;padding:7px 10px;border-bottom:1px solid #F1F5F9' + (u.id === myId ? '' : ';cursor:pointer;-webkit-tap-highlight-color:transparent') + '">' +
      onlineAvatarHtml(u, e.online) +
      '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:800;color:#0F172A;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(String(u.name || '').trim() || 'মেম্বার') + '</div>' +
      '<div style="font-size:10px;color:#64748B;line-height:1.3">রুমঃ ' + esc(String(u.room || '').replace(/^রুম[ঃ:]?\s*/, '')) + '</div></div>' +
      '<div style="text-align:right;flex-shrink:0">' + pill + sub + '</div></div>';
  }).join('');
  return '<div data-gc-onlinelist="1" style="position:fixed;left:0;right:0;top:66px;bottom:0;z-index:100000;background:rgba(15,23,42,.35)" onclick="if(event.target===this)GROUPCHAT.toggleOnlineList(false)">' +
    '<div data-gc-opanel="1" style="position:absolute;right:0;top:8px;bottom:10px;width:50%;background:#fff;border-radius:18px 0 0 18px;box-shadow:-8px 10px 30px rgba(15,23,42,.25);display:flex;flex-direction:column;overflow:hidden">' +
    '<div style="background:#E5E7EB;padding:9px 12px 8px;display:flex;align-items:flex-start;justify-content:space-between;border-radius:18px 0 0 0">' +
    '<div style="display:inline-block;text-align:center"><div style="font-size:14px;font-weight:800;color:#0F172A;line-height:1.3">অনলাইন</div>' +
    '<div data-gc-ototal="1" style="font-size:10px;color:#475569;line-height:1.4;white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:4px"><span data-gc-ototal-dot="1" style="width:7px;height:7px;border-radius:50%;background:#22C55E;flex-shrink:0"></span><span>মোট ' + bn(n) + ' জন</span></div></div>' +
    '<button type="button" aria-label="বন্ধ করুন" onclick="GROUPCHAT.toggleOnlineList(false)" style="width:26px;height:26px;border-radius:50%;background:#1E3A5F;color:#fff;border:none;font-size:13px;font-weight:800;cursor:pointer;line-height:1;padding:0;flex-shrink:0">✕</button>' +
    '</div>' +
    '<div data-gc-oscroll="1" style="flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain">' + rows + '</div>' +
    '</div></div>';
}
function paintOnlineList() {
  var host = document.getElementById('gc-onlinelist');
  if (!host) return;
  var html = onlineListHtml();
  if (html === onlineListSig) return;
  var sc = host.querySelector('[data-gc-oscroll]');
  var top = sc ? sc.scrollTop : 0;
  onlineListSig = html;
  host.innerHTML = html;
  var sc2 = host.querySelector('[data-gc-oscroll]');
  if (sc2 && top) sc2.scrollTop = top;
}
function setOnlineList(open) {
  if (open && B.accessOn && !B.accessOn()) return; /* অ্যাক্সেস OFF: আগের মতোই, তালিকা নয় */
  var wasOnlineList = showOnlineList;
  showOnlineList = !!open;
  if (showOnlineList) {
    fetchPresence(true);
    if (!onlineListTimer) onlineListTimer = setInterval(function () {
      if (!showOnlineList || !document.getElementById('gc-root')) return;
      fetchPresence(true); paintOnlineList();
    }, 20000);
  } else if (onlineListTimer) { clearInterval(onlineListTimer); onlineListTimer = null; }
  paintOnlineList();
}
/* fix665: উপরের বাটনের ডট লেখার মাঝ বরাবর + লাগাতার হালকা বলয় অ্যানিমেশন */
function onlineBtnDotHtml() {
  return '<span data-gc-obtn-dot="1" style="width:7px;height:7px;border-radius:50%;background:#22C55E;flex-shrink:0;position:relative;top:-0.5px;animation:gcOnlinePulse 1.8s ease-out infinite"></span>';
}
/* fix669: উপরের জোড়া বাটন — ১ নম্বর নমুনার সিস্টেম, চওড়া কম,
   উচ্চতা সামান্য কম, লেখা ছোট। আলাপ বাছাই হলে সবুজ,
   ইনবক্স বাছাই হলে নীল; না-বাছাইটা আগের মতোই হালকা।
   fix670 (২০ নম্বর নমুনা): সংখ্যা গ্রুপের বাম শেষে, ইনবক্সের ডান শেষে,
   একটু বড়; মেসেজ না এলে ছাই গোলে ০, এলে লাল। */
function tabBadgeHtml(kind, n) {
  var red = n > 0;
  return '<span data-gc-tab-badge="' + kind + '" style="position:absolute;top:50%;transform:translateY(-50%);' +
    (kind === 'group' ? 'left:6px' : 'right:6px') +
    ';background:' + (red ? '#DC2626' : '#CBD5E1') +
    ';color:#fff;font-size:10.5px;font-weight:800;min-width:20px;height:20px;padding:0 5px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;line-height:1">' +
    bn(red ? (n > 99 ? '99+' : n) : 0) + '</span>';
}
function tabsHtml() {
  var btn = function (v, label, color, badge) {
    var on = view === v;
    return '<button type="button" data-gc-tab="' + v + '" onclick="GROUPCHAT.' + (v === 'group' ? 'openGroup' : 'openInbox') + '()" style="position:relative;flex:1;height:30px;border:none;border-radius:999px;cursor:pointer;font-family:inherit;font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;' +
      (on ? 'background:' + color + ';color:#fff' : 'background:transparent;color:#64748B') + '">' + badge + '<span>' + label + '</span></button>';
  };
  return '<div data-gc-tabs="1" style="background:#F2F8F4;padding:8px 12px 2px">' +
    '<div style="max-width:340px;margin:0 auto;background:#fff;border:1px solid #CBD5E1;border-radius:999px;padding:3px;display:flex;box-sizing:border-box">' +
    btn('group', 'গ্রুপ', '#059669', tabBadgeHtml('group', groupUnreadTotal())) +
    btn('inbox', 'ইনবক্স', '#2563EB', tabBadgeHtml('inbox', inboxUnreadTotal())) +
    '</div></div>';
}
/* fix670: ইনবক্স সার্চ বক্স — বাটনের নিচে, উচ্চতা কম */
function inboxSearchHtml() {
  return '<div data-gc-inbox-search-wrap="1" style="background:#F2F8F4;padding:6px 12px 4px">' +
    '<div style="position:relative;max-width:340px;margin:0 auto">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round" style="position:absolute;left:13px;top:50%;transform:translateY(-50%);pointer-events:none"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>' +
    '<input data-gc-inbox-search="1" type="text" placeholder="নাম বা রুম দিয়ে খুঁজুন" autocomplete="off" oninput="GROUPCHAT.setInboxQuery(this.value)" ' +
    'style="width:100%;height:36px;border:1px solid #CBD5E1;border-radius:999px;background:#fff;padding:0 14px 0 37px;font-family:inherit;font-size:13px;color:#0F172A;outline:none;box-sizing:border-box">' +
    '</div></div>';
}
function setInboxQuery(v) {
  inboxQuery = String(v == null ? '' : v);
  paintDirty = true; paint();
}
function peerDisplayName(u) {
  if (u && me() && u.id === me().id) return 'আমার নোটিশ'; /* fix674 */
  var nm = String((u && u.name) || '').trim();
  if (u && u.role === 'admin') return nm || 'মেইন এডমিন';
  return nm || 'মেম্বার';
}
function peerSubText(u) {
  if (u && me() && u.id === me().id) return 'ব্যক্তিগত নোটিশ'; /* fix674 */
  if (u && u.role === 'admin') return 'মেইন এডমিন';
  var room = String((u && u.room) || '').replace(/^রুম[ঃ:]?\s*/, '');
  return room ? 'রুমঃ ' + room : '';
}
function inboxNorm(v) {
  return String(v == null ? '' : v).replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); })
    .toLowerCase().replace(/রুম[ঃ:]?/g, ' ').replace(/\s+/g, ' ').trim();
}
function inboxMatches(u, q) {
  if (!q) return true;
  var ser = serialOf(u);
  var fields = [peerDisplayName(u), u && u.name, u && u.room,
    String((u && u.room) || '').replace(/^রুম[ঃ:]?\s*/, ''),
    u && u.serialNo, ser === null ? '' : String(ser),
    ser === null ? '' : String(ser).padStart(2, '0'),
    u && u.role === 'admin' ? 'মেইন এডমিন admin' : '', u && me() && u.id === me().id ? 'আমার নোটিশ ব্যক্তিগত নোটিশ' : '']; /* fix674 */
  return fields.some(function (f) { return inboxNorm(f).indexOf(q) !== -1; });
}
function inboxListData() {
  var m = me(); if (!m) return [];
  var th = inboxIndex.threads || {};
  var q = inboxNorm(inboxQuery);
  /* fix670: সবার আইডি নয় — সার্চ খালি থাকলে শুধু যাদের সঙ্গে কথা হয়েছে;
     সার্চ করলে নাম/রুম/সিরিয়াল মিলিয়ে যাকে পাঠাবে তাকে পাওয়া যাবে */
  var list = users().filter(function (u) {
    return u && u.id && (u.id !== m.id ? (q ? inboxMatches(u, q) : !!th[u.id]) : (!!th[u.id] && (!q || inboxMatches(u, q)))); /* fix674: নিজের নোটিশ থাকলেই তালিকায় */
  });
  list.sort(function (a, b) {
    var ta = Number(th[a.id] && th[a.id].ts) || 0, tb = Number(th[b.id] && th[b.id].ts) || 0;
    if (ta !== tb) return tb - ta;
    var sa = serialOf(a), sb = serialOf(b);
    if (sa === null && sb === null) return 0;
    if (sa === null) return 1;
    if (sb === null) return -1;
    return sa - sb;
  });
  return list.map(function (u) {
    return { u: u, th: th[u.id] || null, online: isOnline(u.id), ts: Math.abs(Number(presenceMap[u.id]) || 0) };
  });
}
function inboxTimeText(ts) {
  if (!ts) return '';
  if (dateKey(ts) === dateKey(Date.now())) return timeBn(ts).replace(/^[^ ]+ /, '');
  if (dateKey(ts) === dateKey(Date.now() - 86400000)) return 'গতকাল';
  var d = new Date(ts);
  var months = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  return bn(d.getDate()) + ' ' + months[d.getMonth()];
}
function inboxListHtml() {
  var m = me();
  var rows = inboxListData().map(function (e) {
    var u = e.u, th = e.th;
    var unread = Number(th && th.unread) || 0;
    var last = th && th.text ? (((th.from === (m && m.id) && u.id !== (m && m.id)) ? 'আপনি: ' : '') + th.text) : ''; /* fix674 */
    /* অনলাইন তালিকার পিলের একই মাপের বক্স; ভিতরে ছোট অ্যানিমেশন ডট,
       লেখা ছোট — বক্স আলাদা/বড় হবে না */
    var pill = '<span data-gc-inbox-pill="1" style="display:inline-flex;align-items:center;justify-content:center;gap:3px;background:' +
      (e.online ? '#059669' : '#94A3B8') +
      ';color:#fff;font-size:7.5px;font-weight:800;line-height:1;padding:3px 6px;border-radius:999px;white-space:nowrap;box-sizing:border-box;height:14px;min-width:48px">' +
      (e.online ? '<span data-gc-inbox-pill-dot="1" style="width:5px;height:5px;border-radius:50%;background:#BBF7D0;flex-shrink:0;animation:gcOnlinePulse 1.8s ease-out infinite"></span>' : '') +
      (e.online ? 'অনলাইন' : 'অফলাইন') + '</span>';
    var sub = '<div data-gc-inbox-sub="1" style="font-size:8.5px;color:#94A3B8;line-height:1.3;margin-top:2px;white-space:nowrap">' +
      (e.online ? 'বর্তমান অনলাইন' : lastSeenText(e.ts)) + '</div>';
    var count = '<span data-gc-inbox-count="1" style="display:inline-flex;align-items:center;justify-content:center;background:' +
      (unread ? '#DC2626' : '#CBD5E1') +
      ';color:#fff;font-size:10px;font-weight:800;min-width:18px;height:18px;padding:0 5px;border-radius:999px;box-sizing:border-box;flex-shrink:0;line-height:1">' +
      bn(unread ? (unread > 99 ? '99+' : unread) : 0) + '</span>';
    return '<button type="button" data-gc-inbox-row="' + esc(u.id) + '" onclick="GROUPCHAT.openDm(\'' + esc(u.id) + '\',1)" style="width:100%;display:flex;align-items:flex-start;gap:10px;padding:8px 12px 7px;border:none;border-radius:18px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.06);cursor:pointer;font-family:inherit;text-align:left;box-sizing:border-box;margin:0 0 8px;-webkit-tap-highlight-color:transparent">' +
      onlineAvatarHtml(u, e.online, 42) +
      '<span style="flex:1;min-width:0;display:block">' +
      '<span style="display:flex;align-items:flex-start;gap:8px">' +
      '<span style="flex:1;min-width:0;display:block">' +
      '<span style="display:block;font-size:14px;font-weight:800;color:#0F172A;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(peerDisplayName(u)) + '</span>' +
      '<span style="display:block;font-size:10.5px;color:#94A3B8;line-height:1.3">' + esc(peerSubText(u)) + '</span></span>' +
      '<span style="flex-shrink:0;text-align:right;display:block">' + pill + sub + '</span></span>' +
      /* হালকা দাগ বক্সের ডান শেষ থেকে মেসেজের লেখার একটু আগ পর্যন্ত */
      '<span data-gc-inbox-divider="1" style="display:flex;align-items:center;gap:8px;margin:3px -12px 0 -2px;border-top:1px solid #E2E8F0;padding:4px 12px 0 2px;box-sizing:border-box">' +
      '<span data-gc-inbox-last="1" style="min-width:0;flex:0 1 auto;font-size:12px;color:' + (unread ? '#0F172A' : '#64748B') +
      ';font-weight:' + (unread ? '800' : '400') +
      ';line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(last) + '</span>' +
      count +
      '<span data-gc-inbox-time="1" style="margin-left:auto;flex-shrink:0;font-size:10px;color:#94A3B8;line-height:1.3;white-space:nowrap">' +
      esc(inboxTimeText(th && th.ts)) + '</span></span></span></button>';
  }).join('');
  var empty = inboxNorm(inboxQuery)
    ? 'কাউকে পাওয়া যায়নি।'
    : 'এখনো কারো সঙ্গে কথা হয়নি।<br>উপরে সার্চ করে মেসেজ পাঠান।';
  return '<div data-gc-inbox-list="1" style="margin:4px 0">' +
    (rows || '<div style="text-align:center;color:#64748B;font-size:13px;font-weight:700;line-height:1.7;padding:36px 16px;background:#fff;border-radius:18px;box-shadow:0 1px 3px rgba(0,0,0,.06)">' + empty + '</div>') + '</div>';
}
function headerHtml() {
  var mm = me(), isMain = canClearAll(mm) && !(B.accessOn && !B.accessOn());
  if (view === 'dm' && dmPeer) {
    var on = isOnline(dmPeer.id);
    /* অনলাইন বাটন আলাপেরটার হুবহু মাপে — একই padding/ফন্ট/ডট */
    var pill = '<span data-gc-dm-online="1" style="background:#fff;color:' + (on ? '#059669' : '#64748B') + ';border:none;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:800;white-space:nowrap;font-family:inherit;display:inline-flex;align-items:center;gap:5px">' +
      (on ? onlineBtnDotHtml() : '<span data-gc-obtn-dot="1" style="width:7px;height:7px;border-radius:50%;background:#CBD5E1;flex-shrink:0;position:relative;top:-0.5px"></span>') +
      (on ? 'অনলাইন' : 'অফলাইন') + '</span>';
    return '<div style="background:#059669;color:#fff;padding:13px 16px;border-radius:0;position:relative">' +
      '<div style="display:flex;align-items:center;gap:10px">' +
      '<button type="button" onclick="GROUPCHAT.backToInbox()" style="background:none;border:none;color:#fff;font-size:19px;font-weight:800;cursor:pointer;padding:0 2px">←</button>' +
      avatarHtml({ uid: dmPeer.id, name: peerDisplayName(dmPeer), role: dmPeer.role === 'admin' ? 'main' : (dmPeer.role || 'member') }, 38) +
      '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:16px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(peerDisplayName(dmPeer)) + '</div>' +
      '<div style="font-size:11.5px;color:#D1FAE5">' + esc(peerSubText(dmPeer)) + '</div></div>' +
      pill +
      '</div></div>';
  }
  return '<div style="background:#059669;color:#fff;padding:13px 16px;border-radius:0;position:relative">' +
    '<div style="display:flex;align-items:center;gap:10px">' +
    '<button type="button" onclick="GROUPCHAT.goHome()" style="background:none;border:none;color:#fff;font-size:19px;font-weight:800;cursor:pointer;padding:0 2px">←</button>' +
    '<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:8px"><span data-gc-minimize-icon="1" role="button" aria-label="আলাপ ছোট করুন" onclick="GROUPCHAT.minimizeChat()" style="flex-shrink:0;display:block;width:20px;height:20px;box-sizing:content-box;padding:10px;margin:-10px;cursor:pointer;-webkit-tap-highlight-color:transparent"><svg width="20" height="20" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" style="display:block"><path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg></span><span style="font-weight:800;font-size:19px;line-height:1.25">আলাপ</span></div>' +
    '<div style="font-size:11.5px;color:#D1FAE5;padding-left:28px">আল-রশিদ ছাত্রাবাস - সকল মেম্বার</div></div>' +
    '<button type="button" id="gc-online" onclick="GROUPCHAT.toggleOnlineList(true)" style="background:#fff;color:#059669;border:none;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:800;white-space:nowrap;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px">' + onlineBtnDotHtml() + (onlineCount === null ? 'অনলাইন (…)' : 'অনলাইন (' + bn(onlineCount) + ')') + '</button>' +
    (isMain ? '<button type="button" onclick="GROUPCHAT.toggleAdminMenu()" aria-label="আরও" style="background:none;border:none;color:#fff;font-size:20px;font-weight:800;cursor:pointer;padding:0 2px;line-height:1">⋮</button>' : '') +
    '</div>' +
    (isMain && showAdminMenu ? '<div style="position:absolute;top:calc(100% + 6px);right:12px;z-index:5;background:#fff;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:6px;min-width:210px">' +
      '<button type="button" onclick="GROUPCHAT.askClearAll()" style="width:100%;text-align:left;background:none;border:none;border-radius:10px;padding:11px 13px;font-size:14px;font-weight:800;color:#DC2626;cursor:pointer;font-family:inherit">🗑 সব SMS ডিলিট করুন</button></div>' : '') +
    '</div>' + ((B.accessOn && !B.accessOn()) ? '' : tabsHtml() + (view === 'inbox' ? inboxSearchHtml() : ''));
}
function paintHeader() {
  var el = document.getElementById('gc-online');
  if (el && onlineCount !== null)
    el.innerHTML = onlineBtnDotHtml() + 'অনলাইন (' + bn(onlineCount) + ')';
}
/* fix658: লং-প্রেসে নিচের বার (নমুনা ৩) — আগের মাঝখানের মেনু পপআপের বদলে।
   নিয়ম আগের মতোই: এডিট শুধু নিজের (পপআপ কার্ডে নয়), মেম্বার ১০ মিনিট,
   সবার জন্য ডিলিট মেইন এডমিন যেকোনো সময়/কারো। */
function barBtn(onclick, disabled, bg, icon, label) {
  return '<button type="button" ' + (disabled ? 'disabled' : 'onclick="' + onclick + '"') +
    ' style="flex:1;background:none;border:none;padding:2px 2px 0;cursor:' + (disabled ? 'not-allowed' : 'pointer') +
    ';opacity:' + (disabled ? '.45' : '1') + ';font-family:inherit;display:flex;flex-direction:column;align-items:center;gap:5px">' +
    '<span style="width:44px;height:44px;border-radius:50%;background:' + bg + ';display:flex;align-items:center;justify-content:center;position:relative">' + icon + '</span>' +
    '<span style="font-size:11px;font-weight:700;color:#1E293B;line-height:1.3;text-align:center">' + label + '</span></button>';
}
function trashSvg(color, sz) {
  sz = sz || 20;
  return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/></svg>';
}
function delPopupHtml() {
  if (!showDelPopup) return '';
  var m = me(), ids = Object.keys(selected), n = ids.length, canAll = canDeleteForAll(m, ids);
  var single = n === 1 ? msgById(ids[0]) : null;
  var showEdit = !!(single && !single.pop && !single.poll && !single.voice && !single.photo && !single.emoji && single.uid === m.id);
  var editOk = showEdit && withinWindow(m, single);
  var editIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 4.5l3 3L9 18H6v-3z"/><path d="M14.5 6.5l3 3M4 21h16"/></svg>';
  var checkIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M8.4 12.4l2.5 2.5 4.7-5.2"/></svg>';
  var allIcon = trashSvg('#DC2626') + '<span style="position:absolute;top:-1px;right:-1px;width:15px;height:15px;border-radius:50%;background:#DC2626;color:#fff;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;line-height:1">!</span>';
  return '<div data-gc-delbar="1" style="position:fixed;inset:0;z-index:100000" onclick="if(event.target===this)GROUPCHAT.closeDel()">' +
    '<div style="position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:20px 20px 0 0;box-shadow:0 -8px 30px rgba(15,23,42,.22);padding:8px 10px calc(14px + env(safe-area-inset-bottom))">' +
    '<div style="width:42px;height:4px;border-radius:999px;background:#CBD5E1;margin:0 auto 12px"></div>' +
    '<div style="display:flex;align-items:flex-start">' +
    (showEdit ? barBtn('GROUPCHAT.startEdit()', !editOk, '#EFF6FF', editIcon, 'এডিট করুন') : '') +
    barBtn('GROUPCHAT.doDelete(false)', false, '#FFF7ED', trashSvg('#EA580C'), 'শুধু আমার জন্য<br>ডিলিট') +
    barBtn('GROUPCHAT.doDelete(true)', !canAll, '#FEF2F2', allIcon, 'সবার জন্য<br>ডিলিট') +
    barBtn('GROUPCHAT.enterSelect()', false, '#ECFDF5', checkIcon, 'একাধিক<br>সিলেক্ট') +
    '</div></div></div>';
}
/* fix658: একাধিক সিলেক্টে নিচের বার (নমুনা ৪) — ডিলিট (N) আর বাতিল */
function selectBarHtml() {
  if (!selectMode || showDelPopup || showConfirmPopup) return '';
  var n = Object.keys(selected).length;
  if (!n) return '';
  return '<div data-gc-selbar="1" style="position:fixed;left:0;right:0;bottom:0;z-index:100000;background:#fff;border-radius:20px 20px 0 0;box-shadow:0 -8px 30px rgba(15,23,42,.22);padding:8px 14px calc(14px + env(safe-area-inset-bottom))">' +
    '<div style="width:42px;height:4px;border-radius:999px;background:#CBD5E1;margin:0 auto 10px"></div>' +
    '<div style="display:flex;justify-content:flex-end;margin-bottom:8px"><button type="button" onclick="GROUPCHAT.selectAll()" style="background:#F1F5F9;color:#334155;border:1px solid #E2E8F0;border-radius:999px;padding:4px 12px;font-size:11px;font-weight:700;cursor:pointer;font-family:inherit">সব সিলেক্ট</button></div>' +
    '<div style="display:flex;gap:12px">' +
    '<button type="button" onclick="GROUPCHAT.askDelete()" style="flex:1;background:#DC2626;color:#fff;border:none;border-radius:12px;padding:11px 6px;font-size:14px;font-weight:800;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:7px">' + trashSvg('#fff') + 'ডিলিট (' + bn(n) + ')</button>' +
    '<button type="button" onclick="GROUPCHAT.exitSelect()" style="flex:1;background:#fff;color:#0F172A;border:1.5px solid #CBD5E1;border-radius:12px;padding:11px 6px;font-size:14px;font-weight:800;cursor:pointer;font-family:inherit">বাতিল</button>' +
    '</div></div>';
}
/* fix691: সিলেক্ট করে ডিলিটের নিশ্চিত বাক্সে "সবার জন্য ডিলিট"ও থাকবে —
   মেইন এডমিন যেকোনো সময়/কারো, মেম্বার শুধু নিজের ১০ মিনিটের ভেতরেরগুলো
   (canDeleteForAll আগের নিয়মেই; না পারলে বাটন নিষ্ক্রিয়)। */
function confirmPopupHtml() {
  if (!showConfirmPopup) return '';
  var ids = Object.keys(selected), n = ids.length, canAll = canDeleteForAll(me(), ids);
  return '<div style="position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:100000;display:flex;align-items:center;justify-content:center;padding:22px" onclick="if(event.target===this)GROUPCHAT.closeDel()">' +
    '<div style="background:#fff;border-radius:22px;padding:20px;width:100%;max-width:340px;box-shadow:0 20px 50px rgba(0,0,0,.3)">' +
    '<div style="font-weight:800;font-size:16.5px;color:#0F172A;text-align:center">মেসেজ ডিলিট করুন</div>' +
    '<div style="font-size:12px;color:#64748B;text-align:center;margin:4px 0 14px">' + bn(n) + 'টা মেসেজ ডিলিট হবে।</div>' +
    '<button type="button" onclick="GROUPCHAT.doDelete(false)" style="width:100%;background:#DC2626;color:#fff;border:none;border-radius:14px;padding:12px;font-size:14px;font-weight:800;cursor:pointer;margin-bottom:9px">শুধু আমার জন্য ডিলিট</button>' +
    '<button type="button" ' + (canAll ? 'onclick="GROUPCHAT.doDelete(true)"' : 'disabled') + ' style="width:100%;background:#DC2626;color:#fff;border:none;border-radius:14px;padding:12px;font-size:14px;font-weight:800;cursor:' + (canAll ? 'pointer' : 'not-allowed') + ';opacity:' + (canAll ? '1' : '.45') + ';margin-bottom:9px">সবার জন্য ডিলিট</button>' +
    '<button type="button" onclick="GROUPCHAT.closeDel()" style="width:100%;background:#0F172A;color:#fff;border:none;border-radius:14px;padding:12px;font-size:14px;font-weight:800;cursor:pointer">বাতিল করুন</button>' +
    '</div></div>';
}
function clearPopupHtml() {
  if (!showClearPopup || !canClearAll(me())) return '';
  return '<div style="position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:100000;display:flex;align-items:center;justify-content:center;padding:22px" onclick="if(event.target===this)GROUPCHAT.closeClear()">' +
    '<div style="background:#fff;border-radius:26px;padding:26px 22px 22px;width:100%;max-width:360px;box-shadow:0 20px 50px rgba(0,0,0,.3);text-align:center">' +
    '<div style="width:64px;height:64px;margin:0 auto;border-radius:50%;background:#FEF2F2;border:2px solid #FECACA;color:#DC2626;font-size:30px;font-weight:800;display:flex;align-items:center;justify-content:center">!</div>' +
    '<div style="font-weight:800;font-size:19px;color:#0F172A;margin-top:14px">সব SMS ডিলিট করবেন?</div>' +
    '<div style="font-size:13.5px;color:#334155;line-height:1.65;margin-top:9px">আলাপের <span style="color:#DC2626;font-weight:800">সব মেসেজ</span> সবার কাছ থেকে মুছে যাবে।<br>এই কাজ আর ফেরত আনা যাবে না।</div>' +
    '<div style="display:flex;gap:11px;margin-top:20px">' +
    '<button type="button" onclick="GROUPCHAT.closeClear()" style="flex:1;background:#fff;color:#334155;border:1.5px solid #CBD5E1;border-radius:999px;padding:12px 6px;font-size:13.5px;font-weight:800;cursor:pointer;font-family:inherit">বাতিল করুন</button>' +
    '<button type="button" onclick="GROUPCHAT.doClearAll()" style="flex:1.25;background:#DC2626;color:#fff;border:none;border-radius:999px;padding:12px 6px;font-size:13.5px;font-weight:800;cursor:pointer;font-family:inherit">হ্যাঁ, সব ডিলিট করুন</button>' +
    '</div></div></div>';
}
function editPopupHtml() {
  if (!editId) return '';
  return '<div style="position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:100000;display:flex;align-items:center;justify-content:center;padding:22px" onclick="if(event.target===this)GROUPCHAT.cancelEdit()">' +
    '<div style="background:#fff;border:2px solid #059669;border-radius:22px;padding:18px;width:100%;max-width:360px;box-shadow:0 20px 50px rgba(0,0,0,.3)">' +
    '<div style="font-weight:800;font-size:13px;color:#047857;margin-bottom:10px">মেসেজ এডিট করুন</div>' +
    '<input id="gc-edit-input" type="text" maxlength="1000" value="' + esc(editDraft) + '" oninput="GROUPCHAT.setEditDraft(this.value)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();GROUPCHAT.saveEdit();}" style="width:100%;box-sizing:border-box;border:1.5px solid #CBD5E1;border-radius:14px;padding:12px 14px;font-size:14.5px;outline:none;font-family:inherit;background:#F8FAFC">' +
    '<div style="display:flex;justify-content:flex-end;gap:9px;margin-top:14px">' +
    '<button type="button" onclick="GROUPCHAT.cancelEdit()" style="background:#fff;color:#334155;border:1.5px solid #CBD5E1;border-radius:999px;padding:9px 22px;font-size:13.5px;font-weight:800;cursor:pointer">বাতিল</button>' +
    '<button type="button" onclick="GROUPCHAT.saveEdit()" style="background:#059669;color:#fff;border:none;border-radius:999px;padding:9px 22px;font-size:13.5px;font-weight:800;cursor:pointer">সেভ করুন</button>' +
    '</div></div></div>';
}
/* fix609: মেসেজের সিগনেচার — যা বদলালে শুধু ওই মেসেজটাই আবার আঁকা হয়।
   seen লাইন, অনলাইন ডট আর সিলেক্ট-অস্বচ্ছতা আলাদাভাবে শুধু ওই অংশেই বদলায়। */
function sigHash(s) {
  var h = 5381;
  for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return s.length + ':' + h.toString(36);
}
function avatarVersion(uid) {
  var u = userById(uid);
  var src = u && typeof u.avatar === 'string' ? u.avatar.trim() : '';
  var cur = avatarVer[uid];
  if (!cur) { avatarVer[uid] = { src: src, ver: 1 }; return 1; }
  if (cur.src !== src) { cur.src = src; cur.ver++; }
  return cur.ver;
}
function msgSig(msg) {
  var m = me(), own = msg.uid === m.id;
  var isNew = unseenIds && unseenIds[msg.id] && !own;
  var pop = msg.pop ? msg.pop.k + '|' + (msg.pop.title || '') + '|' + (msg.pop.body || '') : '';
  return sigHash([own ? 1 : 0, selected[msg.id] ? (selectMode ? 2 : 1) : 0, isNew ? 1 : 0, msg.role, msg.uid, msg.name, msg.room,
    msg.text, msg.ts, msg.editedTs || 0, pop, avatarVersion(msg.uid), msg.reacts ? JSON.stringify(msg.reacts) : '', msg.voice ? 'v' + msg.voice.dur + (msg.voice.once ? '1' : '') : '', msg.photo ? 'p' + (msg.photo.w || 0) + 'x' + (msg.photo.h || 0) + (photoCache['t' + msg.id] ? 'L' : '') : '', msg.emoji || '', msg.poll ? JSON.stringify(msg.poll) : '', msg.mentions ? JSON.stringify(msg.mentions) : '', msg.reply ? JSON.stringify(msg.reply) + '|' + (replyOriginal(msg.reply) ? replySnippet(replyOriginal(msg.reply)) : 'del') : '', playState.id === msg.id && playState.audio && !playState.audio.paused ? 'playing' : ''].join('|'));
}
function elFromHtml(html) {
  var t = document.createElement('div');
  t.innerHTML = html;
  var el = t.firstChild;
  var imgs = el.querySelectorAll ? el.querySelectorAll('img') : [];
  for (var i = 0; i < imgs.length; i++) imgs[i].decoding = 'async';
  return el;
}
var lockTimer = null, lockLeft = 0; /* fix793 */
function stopLockTimer() { if (lockTimer) { clearInterval(lockTimer); lockTimer = null; } }
function startLockTimer() {
  if (lockTimer || minimized) return;
  lockLeft = 3;
  var el0 = document.getElementById('gc-lock-timer');
  if (el0) el0.textContent = bn(3) + ' সেকেন্ড পর হোমে ফিরবে';
  lockTimer = setInterval(function () {
    var el = document.getElementById('gc-lock-timer');
    if (!el || minimized || !(B.accessOn && !B.accessOn())) { stopLockTimer(); return; }
    lockLeft--;
    if (lockLeft <= 0) { stopLockTimer(); exitChat(); return; }
    el.textContent = bn(lockLeft) + ' সেকেন্ড পর হোমে ফিরবে';
  }, 1000);
}
function paint() {
  var root = document.getElementById('gc-root');
  if (!root) return;
  paintCount++;
  refreshUsersMap();
  lastAccess = !(B.accessOn && !B.accessOn());
  var inp = document.getElementById('gc-input');
  if (inp) draft = inp.value;
  if (B.accessOn && !B.accessOn()) {
    if (rec) cancelRec(true); if (playState.id) stopPlayback(); showEmojiPanel = false; showPollForm = false; photoViewId = null; replyTo = null; mentionQuery = null; mentionStart = -1; if (showOnlineList) setOnlineList(false); if (view !== 'group') { view = 'group'; dmPeer = null; data = groupData; if (dmUnsub) { try { dmUnsub(); } catch (e) {} dmUnsub = null; } } /* অ্যাক্সেস বন্ধে ইনবক্সও বন্ধ */
    var fake = '<div aria-hidden="true" style="filter:blur(6px);opacity:.75;pointer-events:none;padding:18px 13px">' +
      '<div style="text-align:center;margin-bottom:16px"><span style="background:#E2E8F0;color:transparent;font-size:11px;padding:3px 26px;border-radius:999px">আজ</span></div>' +
      '<div style="display:flex;gap:8px;margin-bottom:18px"><div style="width:38px;height:38px;border-radius:50%;background:#FDBA74;flex-shrink:0"></div><div style="background:#fff;border-radius:6px 18px 18px 18px;padding:14px;width:62%"><div style="height:11px;background:#CBD5E1;border-radius:6px;margin-bottom:8px"></div><div style="height:11px;background:#E2E8F0;border-radius:6px;width:70%"></div></div></div>' +
      '<div style="display:flex;justify-content:flex-end;margin-bottom:18px"><div style="background:#059669;border-radius:18px 6px 18px 18px;padding:16px;width:52%"><div style="height:11px;background:rgba(255,255,255,.75);border-radius:6px"></div></div></div>' +
      '<div style="display:flex;gap:8px;margin-bottom:18px"><div style="width:38px;height:38px;border-radius:50%;background:#FDBA74;flex-shrink:0"></div><div style="background:#fff;border-radius:6px 18px 18px 18px;padding:14px;width:56%"><div style="height:11px;background:#CBD5E1;border-radius:6px;margin-bottom:8px"></div><div style="height:11px;background:#E2E8F0;border-radius:6px;width:60%"></div></div></div>' +
      '<div style="display:flex;justify-content:flex-end"><div style="background:#059669;border-radius:18px 6px 18px 18px;padding:16px;width:64%"><div style="height:11px;background:rgba(255,255,255,.75);border-radius:6px;margin-bottom:8px"></div><div style="height:11px;background:rgba(255,255,255,.55);border-radius:6px;width:65%"></div></div></div></div>';
    var lockSvg = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="10" width="16" height="10" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
    var card = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px">' +
      '<div style="background:#fff;border:1.5px solid #FCA5A5;border-radius:18px;padding:28px 24px;width:100%;max-width:330px;text-align:center;box-shadow:0 14px 38px rgba(15,23,42,.14)">' +
      '<div style="width:64px;height:64px;margin:0 auto 16px;border-radius:50%;background:#FEF2F2;border:1.5px solid #FECACA;display:flex;align-items:center;justify-content:center">' + lockSvg + '</div>' +
      '<div style="font-size:21px;font-weight:800;color:#DC2626;line-height:1.45">বর্তমান চ্যাট বক্স<br>বন্ধ আছে</div>' +
      '<div style="font-size:13.5px;color:#475569;line-height:1.7;margin-top:12px">এডমিন চ্যাট চালু করলে<br>আবার SMS দেখা ও করা যাবে।</div>' +
      '<div id="gc-lock-timer" style="font-size:11px;color:#94A3B8;margin-top:16px">৩ সেকেন্ড পর হোমে ফিরবে</div>' +
      '</div></div>';
    var offHtml = '<div style="' + shellStyle() + '">' +
      headerHtml() +
      '<div style="flex:1;min-height:0;position:relative;overflow:hidden;background-color:#F2F8F4">' + fake + card + '</div>' +
      '<div aria-hidden="true" style="display:flex;align-items:center;gap:9px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #E2E8F0;filter:blur(4px);opacity:.8;pointer-events:none">' +
      '<div style="flex:1;border:1.5px solid #CBD5E1;border-radius:999px;padding:11px 17px;font-size:14px;color:#94A3B8">মেসেজ লিখুন…</div>' +
      '<div style="width:42px;height:42px;border-radius:50%;background:#059669;color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0">' + sendIconSvg() + '</div>' +
      '</div></div>';
    if (shellMode === 'off:' + popupMode && root.__gcHtml === offHtml) { paintDirty = false; startLockTimer(); return; }
    shellMode = 'off:' + popupMode; rendered = {}; headerSig = null; popupSig = null; typingSig = null;
    root.__gcHtml = offHtml;
    root.innerHTML = offHtml;
    paintDirty = false;
    startLockTimer();
    return;
  }
  stopLockTimer(); /* fix793: এক্সেস চালু হলে টাইমার বন্ধ */
  /* fix609: খোলস (হেডার/মেসেজ জায়গা/ইনপুট) একবারই বানানো হয়; পরে শুধু
     বদলানো অংশ বদলায় — স্ক্রলের জায়গা আর গতি কখনো নষ্ট হয় না। */
  if (shellMode !== 'on:' + view + ':' + popupMode || !document.getElementById('gc-msgs')) {
    shellMode = 'on:' + view + ':' + popupMode; rendered = {}; headerSig = null; popupSig = null; typingSig = null; mentionSig = null;
    root.innerHTML =
      '<div style="' + shellStyle() + '">' +
      '<div id="gc-header"></div>' +
      '<style>@keyframes gcPtrSpin{to{transform:rotate(360deg)}}@keyframes gcTypingDot{0%,60%,100%{transform:translateY(0);opacity:.35}30%{transform:translateY(-4px);opacity:1}}@keyframes gcOnlinePulse{0%{box-shadow:0 0 0 0 rgba(34,197,94,.45)}70%{box-shadow:0 0 0 6px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}[data-gc-emoji-scroll]::-webkit-scrollbar{display:none}</style>' +
      '<div id="gc-ptr" style="height:0;overflow:hidden;display:flex;align-items:center;justify-content:center;background-color:#F2F8F4;transition:height .15s"><div style="width:26px;height:26px;border-radius:50%;border:3px solid #A7F3D0;border-top-color:#059669;opacity:0;box-sizing:border-box"></div></div>' +
      '<div id="gc-msgs" style="flex:1;min-height:0;overflow-y:auto;padding:6px 13px 12px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;overflow-anchor:auto;background-color:#F2F8F4"></div>' +
      '<div id="gc-typing"></div>' +
      '<div id="gc-mention"></div>' +
      '<div style="position:relative"><div id="gc-lock"></div><div id="gc-inputbar"></div></div>' +
      '</div><div id="gc-popups"></div><div id="gc-onlinelist"></div>';
    onlineListSig = null;
    bindPress();
    paintInputBar(); /* fix660 */
  }
  var hHtml = headerHtml();
  if (hHtml !== headerSig) {
    headerSig = hHtml;
    var oldSearch = document.querySelector('[data-gc-inbox-search]');
    var searchFocus = oldSearch && document.activeElement === oldSearch
      ? { value: oldSearch.value, start: oldSearch.selectionStart, end: oldSearch.selectionEnd } : null;
    document.getElementById('gc-header').innerHTML = hHtml;
    if (searchFocus) {
      var newSearch = document.querySelector('[data-gc-inbox-search]');
      if (newSearch) {
        newSearch.value = searchFocus.value; newSearch.focus();
        try { newSearch.setSelectionRange(searchFocus.start, searchFocus.end); } catch (e) {}
      }
    }
  }
  var pHtml = delPopupHtml() + selectBarHtml() + confirmPopupHtml() + clearPopupHtml() + editPopupHtml() + reactBarHtml() + pollFormHtml() + photoViewerHtml();
  var pKind = (showDelPopup ? 'd' : '') + (selectMode && !showDelPopup && !showConfirmPopup ? 's' : '') + (showConfirmPopup ? 'c' : '') + (showClearPopup ? 'x' : '') + (editId ? 'e' : '') + (reactBarId ? 'r' : '') + (showPollForm ? 'p' : '') + (photoViewId ? 'v' : '');
  var sKind = (showDelPopup ? 'd' : '') + (showConfirmPopup ? 'c' : '') + (showClearPopup ? 'x' : '') + (editId ? 'e' : '') + (showPollForm ? 'p' : '') + (photoViewId ? 'v' : '');
  if (sKind && sKind !== popupSoundSig) { try { PS(); } catch (e) {} }
  popupSoundSig = sKind;
  popupKindSig = pKind;
  var editFocused = (editId && document.activeElement && document.activeElement.id === 'gc-edit-input') || (showPollForm && document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-gc-poll-input'));
  if (pHtml !== popupSig && (!editFocused || pollForcePaint)) { pollForcePaint = false; popupSig = pHtml; document.getElementById('gc-popups').innerHTML = pHtml; }
  paintOnlineList(); /* fix664 */
  var rbHtml = replyBarHtml(); /* fix666: আসল মেসেজ মুছলে/এডিট হলে শুধু রিপ্লাই বার বদলাবে, ফোকাস নষ্ট নয় */
  if (rbHtml !== lastReplyBarHtml) { lastReplyBarHtml = rbHtml; var rbEl = document.getElementById('gc-replybar'); if (rbEl) rbEl.innerHTML = rbHtml; }
  var box = document.getElementById('gc-msgs');
  var items = [];
  if (view === 'inbox') {
    var iHtml = inboxListHtml();
    items.push({ key: '__inbox', sig: sigHash(iHtml), html: iHtml });
  }
  else if (loading) items.push({ key: '__state', sig: 'loading', html: '<div style="text-align:center;color:#64748B;font-size:13px;font-weight:700;padding:42px 0">মেসেজ লোড হচ্ছে…</div>' });
  else if (loadErr) items.push({ key: '__state', sig: 'err', html: '<div style="text-align:center;color:#DC2626;font-size:13px;font-weight:700;padding:42px 16px">মেসেজ আনা যায়নি — ইন্টারনেট সংযোগ দেখুন।</div>' });
  else {
    var msgs = visibleMsgs();
    if (!msgs.length) items.push({ key: '__state', sig: 'empty', html: '<div style="text-align:center;color:#64748B;font-size:13.5px;font-weight:700;padding:42px 16px">এখনো কোনো মেসেজ নেই।<br>প্রথম মেসেজটি পাঠান।</div>' });
    else {
      var lastDate = '', dividerDone = false;
      var newCount = unseenIds ? Object.keys(unseenIds).filter(function (id) { return msgs.some(function (x) { return x.id === id; }); }).length : 0;
      msgs.forEach(function (msg) {
        var dk = dateKey(msg.ts);
        if (dk !== lastDate) {
          lastDate = dk;
          items.push({ key: 'date:' + dk, sig: dateLabel(msg.ts), html: '<div style="text-align:center;margin:14px 0 4px"><span style="background:#E2E8F0;color:#475569;font-size:11px;font-weight:800;padding:3px 13px;border-radius:999px">' + dateLabel(msg.ts) + '</span></div>' });
        }
        if (!dividerDone && newCount && unseenIds[msg.id]) {
          dividerDone = true;
          items.push({ key: '__divider', sig: 'new' + newCount, html: '<div style="display:flex;align-items:center;gap:10px;margin:16px 2px 6px"><div style="flex:1;height:1.5px;background:#FECACA"></div>' +
            '<span style="background:#DC2626;color:#fff;font-size:11px;font-weight:800;padding:4px 14px;border-radius:999px">নতুন মেসেজ ' + bn(newCount) + 'টা</span>' +
            '<div style="flex:1;height:1.5px;background:#FECACA"></div></div>' });
        }
        items.push({ key: msg.id, sig: msgSig(msg), msg: msg });
      });
    }
  }
  /* diff: একই মেসেজের নোড ছোঁয়া হয় না; নতুন মেসেজ শুধু জায়গামতো যোগ হয়,
     বদলানো মেসেজ শুধু সেটাই বদলায়, মুছে যাওয়া শুধু সেটাই সরে। */
  var seenKeys = {}, cursor = box.firstChild, mMe = me();
  items.forEach(function (it) {
    seenKeys[it.key] = 1;
    var cur = rendered[it.key];
    if (cur && cur.sig === it.sig && cur.el.parentNode === box) {
      if (cursor === cur.el) cursor = cur.el.nextSibling;
      else box.insertBefore(cur.el, cursor);
    } else {
      var el = elFromHtml(it.msg ? msgHtml(it.msg) : it.html);
      if (cur && cur.el.parentNode === box) box.replaceChild(el, cur.el);
      else box.insertBefore(el, cursor);
      cur = { el: el, sig: it.sig, seenKey: null, dot: null, op: null };
      rendered[it.key] = cur;
      cursor = el.nextSibling;
    }
    if (it.msg) {
      var msg = it.msg, own = mMe && msg.uid === mMe.id;
      var wantOp = selectMode && !selected[msg.id] ? '.55' : '';
      if (cur.op !== wantOp) { cur.op = wantOp; cur.el.style.opacity = wantOp; }
      var wantDot = isOnline(msg.uid);
      if (cur.dot !== wantDot) {
        cur.dot = wantDot;
        var av = cur.el.querySelector('[data-gc-avatar]');
        if (av) {
          var oldDot = av.querySelector('[data-gc-dot]');
          if (wantDot && !oldDot) {
            var d = document.createElement('span');
            d.setAttribute('data-gc-dot', '1');
            d.style.cssText = 'position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;background:#22C55E;border:2px solid #fff;z-index:2';
            av.appendChild(d);
          } else if (!wantDot && oldDot) oldDot.parentNode.removeChild(oldDot);
        }
      }
      if (own) {
        var sKey = seenNames(msg).join('|');
        if (cur.seenKey !== sKey) {
          cur.seenKey = sKey;
          var sEl = cur.el.querySelector('[data-gc-seen]');
          if (sEl) sEl.innerHTML = seenLine(msg);
        }
      }
    }
  });
  Object.keys(rendered).forEach(function (k) {
    if (!seenKeys[k]) {
      if (rendered[k].el.parentNode === box) box.removeChild(rendered[k].el);
      delete rendered[k];
    }
  });
  var ni = document.getElementById('gc-input');
  if (ni && document.activeElement !== ni && ni.value !== draft) ni.value = draft;
  if (wantBottom && !loading && view !== 'inbox') {
    wantBottom = false;
    progScroll = true;
    box.scrollTop = box.scrollHeight;
    setTimeout(function () { progScroll = false; }, 60);
  }
  paintDirty = false;
  paintTyping();
  observePhotos(); /* fix672 */
}

function exitChat() { stopLockTimer(); /* fix676: কার্ডের বাটনেও একই পথে বেরিয়ে সরাসরি ওই পেজে */
  if (bubbleSession && !pendingAction) { minimizeChat(); return; } /* fix692: ← দিলেও বাবলে ফিরবে */
  if (view !== 'group') { view = 'group'; dmPeer = null; data = groupData; if (dmUnsub) { try { dmUnsub(); } catch (e) {} dmUnsub = null; } shellMode = ''; }
  showEmojiPanel = false; showPollForm = false; photoViewId = null; replyTo = null; mentionQuery = null; mentionStart = -1;
  if (showOnlineList) setOnlineList(false); if (rec) cancelRec(true); if (playState.id) stopPlayback();
  clearTimeout(typingIdleTimer); if (iAmTyping) sendTyping(false); notifyChatOpen(false);
  reactBarId = null; showDelPopup = false; showConfirmPopup = false; selectMode = false; selected = {};
  if (popupMode) { /* fix690: পপ-আপ বন্ধ, নিচের পেজেই থাকবে */
    var pa2 = pendingAction; pendingAction = null;
    if (pushed) { suppressPop = true; try { history.back(); } catch (e) { suppressPop = false; pushed = false; } }
    closePopup();
    if (pa2 && B.goAction) B.goAction(pa2);
    if (bubbleSession) restoreBubble(); /* fix692 */
    return;
  }
  if (pushed) { try { history.back(); return; } catch (e) { pushed = false; } }
  var pa = pendingAction; pendingAction = null;
  if (pa && B.goAction) { B.goAction(pa); if (bubbleSession) restoreBubble(); } /* fix692 */
  else if (B.goBack) B.goBack(); else if (B.goHome) B.goHome();
}
function ensureHistory() {
  if (!pushed) { pushed = true; try { history.pushState({ gc: 1 }, ''); } catch (e) {} }
  if (popBound) return;
  popBound = true;
  window.addEventListener('popstate', function () {
    if (suppressPop) { suppressPop = false; pushed = false; return; } /* fix688: বাবল করার ব্যাক */
    if (!pushed) return;
    if (photoViewId) { photoViewId = null; try { history.pushState({ gc: 1 }, ''); } catch (e) {} paint(); return; }
    if (showPollForm) { showPollForm = false; try { history.pushState({ gc: 1 }, ''); } catch (e) {} paint(); return; }
    if (showOnlineList) { setOnlineList(false); try { history.pushState({ gc: 1 }, ''); } catch (e) {} return; }
    if (mentionQuery !== null) { mentionQuery = null; mentionStart = -1; try { history.pushState({ gc: 1 }, ''); } catch (e) {} paintMention(); return; }
    if (replyTo) { replyTo = null; try { history.pushState({ gc: 1 }, ''); } catch (e) {} paintInputBar(); return; }
    if (showEmojiPanel) { showEmojiPanel = false; try { history.pushState({ gc: 1 }, ''); } catch (e) {} paintInputBar(); return; }
    if (showClearPopup || showAdminMenu || reactBarId) { showClearPopup = false; showAdminMenu = false; reactBarId = null; try { history.pushState({ gc: 1 }, ''); } catch (e) {} paint(); return; }
    if (showDelPopup || showConfirmPopup || selectMode || editId) { showDelPopup = false; showConfirmPopup = false; selectMode = false; selected = {}; editId = null; try { history.pushState({ gc: 1 }, ''); } catch (e) {} paint(); return; }
    if (view === 'dm') { try { history.pushState({ gc: 1 }, ''); } catch (e) {} switchView('inbox'); return; }
    if (view === 'inbox') { try { history.pushState({ gc: 1 }, ''); } catch (e) {} switchView('group'); return; }
    pushed = false; notifyChatOpen(false); selectMode = false; selected = {}; var pa = pendingAction; pendingAction = null;
    /* fix692: বাবল দিয়ে ঢুকে ব্যাক করলে বাবল কাটবে না, আবার বাবলেই ফিরবে */
    if (popupMode) { closePopup(); if (pa && B.goAction) B.goAction(pa); if (bubbleSession) restoreBubble(); }
    else if (pa && B.goAction) { B.goAction(pa); if (bubbleSession) restoreBubble(); }
    else if (bubbleSession) minimizeChat();
    else if (B.goBack) B.goBack(); else if (B.goHome) B.goHome();
  });
}
window.GROUPCHAT = {
  renderPage: function () {
    if (popupMode) closePopup();
    if (minimized) { minimized = false; hideBubble(); } /* fix688: আলাপ পেজ দেখা মানেই বাবল নয় */
    notifyChatOpen(true); ensureHistory();
    ensureListener(); ensureInboxListener(); fetchPresence(); ensureCountdownTimer(); ensureTyping();
    if (!presenceTimer) presenceTimer = setInterval(function () { if (document.getElementById('gc-root')) fetchPresence(); }, 30000);
    setTimeout(schedulePaint, 0); /* fix645: মূল render-ও schedulePaint পথে — স্ক্রল চললে জমে থাকবে */
    return '<div id="gc-root"></div>';
  },
  open: function () { if (popupMode) closePopup(); minimized = false; hideBubble(); notifyChatOpen(true); ensureTyping(); ensureInboxListener(); if (showOnlineList) setOnlineList(false); showPollForm = false; photoViewId = null; reactBarId = null; replyTo = null; mentionQuery = null; mentionStart = -1; if (view !== 'group') { view = 'group'; dmPeer = null; data = groupData; if (dmUnsub) { try { dmUnsub(); } catch (e) {} dmUnsub = null; } shellMode = ''; } paintDirty = true; needCapture = true; unseenIds = null; selectMode = false; selected = {}; wantBottom = true; ensureListener(); if (data) captureUnseen();
    ensureHistory(); },
  toggleOnlineList: setOnlineList, setInboxQuery: setInboxQuery, openInbox: openInbox, openGroup: openGroup, openDm: openDm, backToInbox: backToInbox, pickMention: pickMention, setReply: setReply, cancelReply: cancelReply, goReply: goReply,
  send: send, sendEmoji: sendEmoji, pickPhoto: pickPhoto, onPhotoFile: onPhotoFile, openPhoto: openPhoto, closePhoto: closePhoto, openPoll: openPoll, closePoll: closePoll, setPollQ: setPollQ, setPollOpt: setPollOpt, addPollOpt: addPollOpt, removePollOpt: removePollOpt, sendPoll: sendPoll, votePoll: votePoll, toggleEmojiPanel: toggleEmojiPanel, closeEmojiPanel: closeEmojiPanel, tapMsg: tapMsg, togglePlay: togglePlay, cancelRec: cancelRec, togglePauseRec: togglePauseRec, toggleOnce: toggleOnce, sendRec: sendRec, setReact: setReact, selectAll: selectAll, doDelete: doDelete, postAsMain: postAsMain, startEdit: startEdit, saveEdit: saveEdit,
  cancelEdit: function () { editId = null; paint(); }, setEditDraft: function (v) { editDraft = v; },
  askDelete: function () { if (Object.keys(selected).length) { showConfirmPopup = true; paint(); } },
  enterSelect: function () { showDelPopup = false; selectMode = true; paint(); },
  toggleAdminMenu: function () { if (canClearAll(me())) { showAdminMenu = !showAdminMenu; paint(); } },
  askClearAll: function () { if (canClearAll(me())) { showAdminMenu = false; showClearPopup = true; paint(); } },
  closeClear: function () { showClearPopup = false; paint(); }, doClearAll: doClearAll,
  closeDel: function () { longPressed = false; showDelPopup = false; showConfirmPopup = false; if (!selectMode) selected = {}; paint(); },
  exitSelect: function () { selectMode = false; selected = {}; paint(); },
  goHome: function () { exitChat(); }, minimizeChat: minimizeChat, reopenChat: reopenChat, dismissBubble: dismissBubble, openFromBubble: openFromBubble,
  cardAction: function (a, ev) { if (ev) { ev.stopPropagation(); } if (selectMode) return; buzz(30); pendingAction = a; exitChat(); },
  setDraft: function (v) { draft = v; noteTyping(v); updateMention(v); },
  _test: { visibleMsgs: visibleMsgs, unseenList: unseenList, parseDoc: parseDoc, canDeleteForAll: canDeleteForAll, canEdit: canEdit, delPopupHtml: delPopupHtml, selectBarHtml: selectBarHtml, barState: function () { return { del: showDelPopup, sel: selectMode, n: Object.keys(selected).length }; }, confirmPopupHtml: confirmPopupHtml, clearPopupHtml: clearPopupHtml, headerHtml: headerHtml, canClearAll: canClearAll, setClear: function () { showClearPopup = true; }, setAdminMenu: function () { showAdminMenu = true; }, editPopupHtml: editPopupHtml, setConfirm: function (o) { selected = o; selectMode = true; showConfirmPopup = true; }, msgHtml: msgHtml, setSelected: function (o) { selected = o; selectMode = true; showDelPopup = true; }, setEdit: function (id, t) { editId = id; editDraft = t; }, setData: function (d) { data = d; loading = false; }, getData: function () { return data; }, paint: paint, schedulePaint: schedulePaint, setPresence: function (p) { presenceMap = p; }, isOnline: isOnline, setChatPresence: setChatPresence, chatPresenceState: function () { return { open: chatOpen, uid: chatPresenceUid, timer: !!chatPresenceTimer }; }, setWantBottom: function (v) { wantBottom = v; }, paintCount: function () { return paintCount; }, isDirty: function () { return paintDirty; }, markDirty: function () { paintDirty = true; }, cardExpired: cardExpired, cardExpiry: cardExpiry, countdownText: countdownText, tickCountdown: tickCountdown, ptrStart: ptrStart, ptrMove: ptrMove, ptrEnd: ptrEnd, refreshChat: refreshChat, ptrCount: function () { return ptrRefreshCount; }, reactBarHtml: reactBarHtml, reactCounts: reactCounts, myReact: myReact, emojis: REACT_EMOJIS, barId: function () { return reactBarId; }, setPressMoved: function (v) { pressMoved = v; }, setLongPressed: function (v) { longPressed = v; }, setTyping: function (o) { typingMap = o; }, typingHtml: typingHtml, typingUsers: typingUsers, paintTyping: paintTyping, noteTyping: noteTyping, typingState: function () { return { iAmTyping: iAmTyping, lastTypingSentAt: lastTypingSentAt }; }, voiceInnerHtml: voiceInnerHtml, inputBarHtml: inputBarHtml, lockOverlayHtml: lockOverlayHtml, waveBars: waveBars, durText: durText, recState: function () { return rec ? { locked: false, phase: rec.phase, started: !!rec.started, released: !!rec.released, once: rec.once, paused: !!rec.pauseAt, hasBlob: !!(rec.blob && rec.blob.size) } : null; }, setRec: function (r) { rec = r; }, playState: function () { return { id: playState.id }; }, onlineListHtml: onlineListHtml, onlineListData: onlineListData, lastSeenText: lastSeenText, setOnlineList: setOnlineList, onlineListState: function () { return showOnlineList; }, sendVoice: sendVoice, sendEmoji: sendEmoji, toggleEmojiPanel: toggleEmojiPanel, closeEmojiPanel: closeEmojiPanel, sendEmojis: SEND_EMOJIS, emojiPanelHtml: emojiPanelHtml, emojiIconSvg: emojiIconSvg, panelState: function () { return showEmojiPanel; }, setPanel: function (v) { showEmojiPanel = !!v; }, togglePlay: togglePlay, cancelRec: cancelRec, finishRec: finishRec, startRec: startRec, releaseRec: releaseRec, stopRecToPreview: stopRecToPreview, sendRec: sendRec, setReply: setReply, cancelReply: cancelReply, goReply: goReply, quoteHtml: quoteHtml, replyBarHtml: replyBarHtml, makeReply: makeReply, replyState: function () { return replyTo; }, mentionListHtml: mentionListHtml, mentionListData: mentionListData, mentionLineHtml: mentionLineHtml, mentionsForSend: mentionsForSend, updateMention: updateMention, pickMention: pickMention, paintMention: paintMention, mentionState: function () { return { q: mentionQuery, start: mentionStart, picks: mentionPicks.slice(), draft: draft }; }, pollInnerHtml: pollInnerHtml, pollFormHtml: pollFormHtml, plusSvg: plusSvg, myVote: myVote, pollState: function () { return { show: showPollForm, q: pollQ, opts: pollOpts.slice() }; }, setPoll: function (show, q, opts) { showPollForm = !!show; if (q !== undefined) pollQ = q; if (opts) pollOpts = opts.slice(); }, setMention: function (q, picks) { mentionQuery = q; mentionStart = 0; if (picks) mentionPicks = picks; }, viewState: function () { return { view: view, peer: dmPeer && dmPeer.id, unread: inboxUnreadTotal() }; }, tabsHtml: tabsHtml, inboxSearchHtml: inboxSearchHtml, inboxListHtml: inboxListHtml, inboxListData: inboxListData, setInboxQuery: setInboxQuery, inboxQuery: function () { return inboxQuery; }, groupUnreadTotal: groupUnreadTotal, inboxUnreadTotal: inboxUnreadTotal, setGroupData: function (d) { groupData = d; if (view === 'group') data = d; }, setInboxIndex: function (o) { inboxIndex = o; }, switchView: switchView, dmDocId: dmDocId, photoInnerHtml: photoInnerHtml, photoViewerHtml: photoViewerHtml, photoSvg: photoSvg, compressPhoto: compressPhoto, sendPhotoData: sendPhotoData, photoState: function () { return { view: photoViewId, cached: Object.keys(photoCache) }; }, popCardHtml: popCardHtml, popActionFor: popActionFor, pendingAction: function () { return pendingAction; }, threadSnippet: threadSnippet, setPhotoCache: function (k, v) { if (v) photoCache[k] = v; else delete photoCache[k]; }, setPhotoView: function (id) { photoViewId = id; }, setView: function (v) { view = v; }, bubbleState: function () { return { minimized: minimized, session: bubbleSession, native: nativeBubble, popup: popupMode, shown: !!(bubbleEl && bubbleEl.style.display !== 'none'), badge: bubbleBadgeEl ? bubbleBadgeEl.textContent : null, badgeShown: !!(bubbleBadgeEl && bubbleBadgeEl.style.display !== 'none'), xShown: !!(bubbleXEl && bubbleXEl.style.display !== 'none') }; }, bubbleUnread: bubbleUnread, updateBubbleBadge: updateBubbleBadge, markSeen: markSeen, minimizeChat: minimizeChat, reopenChat: reopenChat, dismissBubble: dismissBubble, setGroupSeen: function (o) { if (groupData) groupData.seen = o; } }
};
})();
