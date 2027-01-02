/* fix879: মাস সিলেক্ট দুই বক্সে — বামে মাস, ডানে সাল,
 * লেবেল বক্সের ভিতরে ছোট করে (২২৮ নমুনা খ)।
 * fix878: মূল হিসাবে হিসাবের মাস সিলেক্ট (২২৭ নমুনা খ) —
 * বাকি/পরিশোধ/জরিমানা/ব্যালেন্স/অন্যান্য/গ্যাসে আলাদা ২ নম্বর
 * বক্সে মাস বেছে নেওয়া যায়; ডিফল্ট চলতি মাস। মেম্বার বক্স,
 * কনফার্ম সর্বমোট আর অর্ডারের hisabMonth — সবই ওই মাসের।
 * বাজার/মিটিং/ফিক্সডে মাসের বক্স নেই। ম্যানুয়াল হিসাবেও
 * একই মাস সিলেক্ট (লেখা টাকার SMS/কলে মাসের নাম যাবে,
 * টাকা মূল হিসাবে যোগ-বিয়োগ হবে না)।
 * fix809: মূল হিসাবে ফিক্সড মিলের তারিখ অটোমেটিক বসবে —
 * একটা আসন্ন থাকলে সেটাই, একাধিক আসন্ন থাকলে সেগুলো থেকেই
 * সিলেক্ট করা যাবে; পার হয়ে যাওয়া তারিখ আসবে না, অন্য
 * তারিখও দেওয়া যাবে না। ম্যানুয়াল আগের মতোই।
 * fix793: লক কার্ডে অ্যাশ ছোট টাইমার, ৩ সেকেন্ডে হোমে back (৭৬ নমুনা)।
 * fix789: সাব-অ্যাডমিন এক্সেস বন্ধ থাকলে হোমের বাটনে তালা
 * থাকবে না; হিসাব/ম্যানুয়াল পেজ খুলবে, ভিতরে ঝাপসা নকল
 * বক্স ও লাল কার্ড আসবে (৭৩ নম্বর নমুনা)। আসল মেম্বারের
 * নাম/টাকা/হিসাব দেখা যাবে না, পাঠানোও যাবে না।
 * fix783: সাব-অ্যাডমিন SMS ও কল (৬২/৬৪ নম্বর নমুনা) — হোমের
 * সুইচ থেকে হিসাব/ম্যানুয়াল সরাসরি সেই পেজে, পেজের ভিতরে
 * সোর্স বদলানো যাবে না; এক্সেস বন্ধ থাকলে পাঠানো যাবে না
 * (সার্ভারও আটকায়)। হিসাব বদলায় না।
 * fix778: পরিশোধের কল তোলা — মূল হিসাব, ম্যানুয়াল হিসাব
 * আর অটো, তিন জায়গা থেকেই পরিশোধের কল যাবে না;
 * পরিশোধ SMS আগের মতোই আছে। কলে এখন ৫টা ধরন +
 * ৪টা ফাঁকা বক্স। হিসাব বদলায় না।
 * fix777: ম্যানুয়াল হিসাবের লেখা যায় এমন সব ধরনে উপরে
 * বাম দিকে সবার অ্যামাউন্ট বক্স (৫২ নম্বর নমুনা) — উপরের
 * বক্সের প্রস্থ ভিতরের লেখার বক্সের সমান, উচ্চতা একটু কম;
 * ফাঁকা থাকলে লিখুন। উপরে অ্যামাউন্ট লিখে নিচে মেম্বার
 * সিলেক্ট করলেই ওই অ্যামাউন্ট অটোমেটিক বসবে। পরিশোধ SMS-এ
 * বাকি ও ফেরতের জন্য আলাদা দুইটা সবার বক্স। হিসাব বদলায় না।
 * fix776: কনফার্ম পপআপের হেডিং পপআপের উপরে ও দুই পাশে
 * হুবহু মিলিয়ে (কর্নারসহ) বসানো, বাটন দুইটা আরো অনেক নিচে
 * (৪৯ নম্বর নমুনা)। হিসাব বদলায় না।
 * fix775: তারিখ ও সময় সিলেক্ট বক্স — প্রথমে তারিখ ফাঁকা ও
 * লাল, সময় সিলেক্ট না করা পর্যন্ত লাল; সিলেক্ট হলে অ্যাশ।
 * সিলেক্ট না হলে সামনে যাওয়া যাবে না, লাল শর্ট পপআপ উঠবে।
 * fix774: সব SMS/কলের কনফার্ম পপআপ (৪৬ ও ৪৭ নম্বর নমুনা) —
 * পিছনে ঘোলা, চারি সাইডে জায়গা, উপরে ধরন ও উৎসের হেডিং,
 * নিচে বাতিল করুন বামে ও SMS/কল পাঠান ডানে। পরিশোধ SMS-এ
 * বাকি পরিশোধ ও জমা ফেরতের সর্বমোট আলাদা আলাদা। হিসাব বদলায় না।
 * fix773: বাজার ডেটের SMS/কলে মাঝখানে ২ নম্বর বক্স (৪৩ নম্বর
 * নমুনা, মিটিংয়ের মতোই ডিজাইন) — ডেট সিলেক্ট, বার নিজে নিজে;
 * মূল হিসাবে ওই তারিখের বাজারকারীরা হিসাব থেকে নিজে নিজে
 * সিলেক্ট হয়ে আসে, ম্যানুয়ালে তারিখ ও মেম্বার নিজে সিলেক্ট
 * করতে হয় (মেম্বার বক্সে ক্লিক করলে তালিকা আসে, ঠিক আছে
 * চাপলে আগের পেজে ফিরে আসে)। পরে আর মেম্বার সিলেক্ট করতে
 * হয় না — নিচে সরাসরি SMS/কল পাঠান বাটন। সিলেক্ট করা না
 * থাকলে লাল শর্ট পপআপ উঠবে। হিসাব বদলায় না।
 * fix771: ফিক্সড মিলের SMS/কলে মাঝখানে ২ নম্বর বক্স (৩৮ নম্বর
 * নমুনা, মিটিংয়ের মতোই ডিজাইন) — ডেট সিলেক্ট, বার নিজে নিজে;
 * মূল হিসাবে বেলা সেট করা ফিক্সড মিল থেকে নিজে নিজে আসে,
 * ম্যানুয়ালে তারিখ ও বেলা নিজে সিলেক্ট করতে হয় — প্রথমে ফাঁকা
 * ও লাল, সিলেক্ট হয়ে গেলে অ্যাশ। সিলেক্ট করা না থাকলে নিচের
 * বাটন কাজ করবে না, উপরে লাল শর্ট পপআপ উঠবে। হিসাব বদলায় না।
 * fix770: ম্যানুয়াল মিটিং বক্স (৩৪ নম্বর নমুনা) — প্রথমে তারিখ
 * ফাঁকা; সিলেক্ট না করা/ফাঁকা থাকলে লাল, সিলেক্ট হয়ে গেলে
 * বারের বক্সের মতো অ্যাশ। হিসাব বদলায় না।
 * fix769: মিটিংয়ের SMS/কলে মাঝখানে ২ নম্বর বক্স (৩২ নম্বর
 * নমুনা) — ডেট সিলেক্ট করা যায়, বার নিজে নিজে আসে; মূল
 * হিসাবে সময়/স্থান সেট করা মিটিং থেকে নিজে নিজে আসে,
 * ম্যানুয়াল হিসাবে সময়/স্থান নিজে দেওয়া যায়। পার হয়ে
 * যাওয়া ডেট সিলেক্ট করা যাবে না। হিসাব বদলায় না।
 * fix768: কল থেকে জরিমানা/অন্যান্য/গ্যাস তোলা — মূল হিসাব,
 * ম্যানুয়াল হিসাব আর অটো, তিন জায়গা থেকেই কল যাবে না;
 * SMS-এ তিনটাই আগের মতোই আছে। কলে এখন ৬টা ধরন +
 * ৩টা ফাঁকা বক্স।
 * fix767: গ্যাস SMS ও গ্যাস কল — মূল হিসাব থেকেও, ম্যানুয়াল
 * হিসাব লিখেও; SMS/কল দুইটাতেই ৯টা ধরন, ফাঁকা বক্স আর নেই।
 * fix766: জমা ফেরতের কল তোলা — পরিশোধের কলে শুধু বাকি
 * পরিশোধের কল যাবে (মূল হিসাব ও ম্যানুয়াল হিসাব দুইটাতেই);
 * জমা ফেরতের SMS আগের মতোই আছে, অটো বদলায়নি।
 * fix765: অন্যান্য SMS ও অন্যান্য কল (৩১ নম্বর নমুনা) — মূল
 * হিসাব থেকেও, ম্যানুয়াল হিসাব লিখেও পাঠানো যায়। মূল হিসাবে
 * অন্যান্য না থাকলে যাবে না; লেখা টাকা হিসাব বদলায় না।
 * fix764: ADMIN SMS & CALL থেকে রেজিস্ট্রেশন SMS বাটন তোলা —
 * রেজিস্ট্রেশন SMS শুধু অটোমেটিক (অ্যাপ্রুভের সময়) যাবে,
 * ম্যানুয়ালি পাঠানোর বাটন আর নেই। অটোমেটিক পথ বদলায়নি।
 * fix763: ব্যালেন্স SMS ও ব্যালেন্স কল (৩০ নম্বর নমুনা) — মূল
 * হিসাব থেকেও, ম্যানুয়াল হিসাব লিখেও পাঠানো যায়। মূল হিসাবে
 * ব্যালেন্স না থাকলে যাবে না; লেখা টাকা হিসাব বদলায় না।
 * fix762: ফলাফল পপআপ সাথে সাথে — প্রথম fetch তৎক্ষণাৎ,
 * 700ms পরপর cache-bust সহ; pending ফলাফল localStorage-এ থাকে,
 * রিলোড/পেজ বদল হলেও resume হয়ে পপআপ আসে।
 * fix759: মূল হিসাব থেকেও (২০ নম্বর নমুনা) বাকি/জরিমানা/
 * পরিশোধে কনফার্ম করুন চাপলে কার কত টাকা + সর্বমোটের পেজ
 * আসে, তারপর SMS/কল পাঠান। হিসাব বদলায় না।
 * fix758: ম্যানুয়াল হিসাব (১৮ নম্বর নমুনা): মূল হিসাব থেকে /
 * ম্যানুয়াল হিসাব বাটন; ম্যানুয়ালে বাকি/জরিমানা/পরিশোধের টাকা
 * মেম্বারভিত্তিক লিখে কনফার্ম পেজ দেখে SMS/কল পাঠানো যায়।
 * লেখা টাকা মূল হিসাবের সাথে plus-minus হয় না। জরিমানার কল
 * ও পরিশোধের কল নতুন।
 * fix757: জরিমানার SMS-এর ON/OFF সুইচ Access-এ; বন্ধ থাকলে
 * ম্যানুয়াল জরিমানার SMS যাবে না (সার্ভার আটকায়, যায়নি থাকে)।
 * fix739: চারটা ভয়েসের শেষ নমুনা লাইভ (বাকির ৬, বাজারের ৭,
 * মিটিংয়ের ৬, ফিক্সড মিলের ১৬); ফিক্সড মিলের কলও ম্যানুয়াল
 * থেকে পাঠানো যায়। নামের উচ্চারণ সার্ভারে ঠিক হয়।
 * fix738: ফিক্সড মিল SMS ম্যানুয়াল থেকে পাঠানো যায় (সেট করা
 * তারিখ/বেলা অনুযায়ী)।
 * fix734: ফিক্সড মিল ধরনের বাটন (SMS/কল দুই ট্যাবে)।
 * fix729 (fix711): ADMIN SMS & CALL (শুধুমাত্র মেইন অ্যাডমিন)।
 * fix729: ধরন অনুযায়ী বক্স ও দ্বিতীয় বাটন (১৭/১৮ নমুনা):
 * বাকি/বাজার/পরিশোধ/জরিমানা/মিটিং বক্স, রেজিস্ট্রেশনে ফাঁকা।
 * fix728: বাকির বক্স শুধু বাকির ধরনে, বাজার ডেটের বক্স শুধু
 * বাজারের ধরনে (কারেন্ট মাস), অন্য ধরনে সকল বকেয়া অ্যাশ (১৫/১৬ নমুনা)।
 * fix727: পার হয়ে যাওয়া তারিখ/সময় সিলেক্ট করা যাবে না।
 * fix725: বাকির বক্স ছোট (১৩ নম্বর নমুনা)।
 * fix724: মেম্বার সিলেক্টে বাকির বক্স + সকল বকেয়া মেম্বার (১২ নম্বর নমুনা)।
 * fix723: ম্যানুয়াল পাঠানোর ফলাফল পপআপ (৯ নম্বর নমুনা)।
 * fix720: উপরে আলাপের মতো হেডিং (২৭ নম্বর নমুনা)।
 * fix719: refresh-এ ট্যাব/ধরন/তারিখ-সময়/মেম্বার সিলেকশনসহ
 * যেখানে ছিল সেখানেই ফিরে আসে (অবস্থা localStorage-এ সেভ)।
 * অটোমেটিক সিস্টেম থেকে সম্পূর্ণ আলাদা: Access বন্ধ থাকলেও
 * এখান থেকে ধরন ও তারিখ-সময় সিলেক্ট করে, আলাদা পেজে
 * মেম্বার সিলেক্ট করে এখনই বা তারিখ-সময় দিয়ে SMS/কল
 * পাঠানো যায়। পাঠানোর কাজ সার্ভার (poller) করে RTDB
 * chat/manualqueue থেকে; এই পেজ শুধু অর্ডারটা লিখে দেয়। */
(function () {
  'use strict';
  var RTDB = 'https://al-rashid-chhatrabas-default-rtdb.asia-southeast1.firebasedatabase.app';
  var SMS_KINDS = [
    ['due', 'বাকির SMS'], ['bazar', 'বাজার ডেট SMS'], ['settlement', 'পরিশোধ SMS'],
    ['meeting', 'মিটিংয়ের SMS'], ['fine', 'জরিমানার SMS'],
    ['fixed', 'ফিক্সড মিল SMS'], ['balance', 'ব্যালেন্স SMS'], ['other', 'অন্যান্য SMS'], ['gas', 'গ্যাস SMS']
  ];
  var CALL_KINDS = [['due', 'বাকির কল'], ['bazar', 'বাজারের কল'], ['meeting', 'মিটিংয়ের কল'], ['fixed', 'ফিক্সড মিলের কল'], ['balance', 'ব্যালেন্স কল']];
  var MONTHS = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
  var S = { channel: 'sms', kind: 'due', selected: {}, search: '', when: 'now', date: '', time: '16:00', dateSelected: false, timeSelected: false, busy: false, view: 'main', confirmOpen: false, source: 'main', amounts: {}, commonAmounts: {}, commonSub: 'due', commonApplied: {}, meetingDate: '', manualMeetingDate: '', manualMeetingTime: '20:00', manualMeetingTimeSelected: false, manualMeetingPlace: '', fixedDate: '', manualFixedDate: '', manualFixedSlots: [], bazarDate: '', bazarIds: [], bazarTouched: false, manualBazarDate: '', manualBazarIds: [], hisabMonth: '', lockSource: false, senderId: '', senderRole: '' };
  var root = null;
  var SAVE_KEY = 'manualSmsCallStateV1';
  var savedScroll = 0;
  function saveState() {
    try {
      if (!root || root.style.display === 'none') return;
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        open: 1, channel: S.channel, kind: S.kind, selected: selectedIds(),
        search: S.search, when: S.when, date: S.date, time: S.time,
        dateSelected: S.dateSelected, timeSelected: S.timeSelected,
        view: S.view, confirmOpen: S.confirmOpen, scroll: root.scrollTop || 0,
        source: S.source, amounts: S.amounts, commonAmounts: S.commonAmounts,
        commonSub: S.commonSub, commonApplied: S.commonApplied,
        meetingDate: S.meetingDate, manualMeetingDate: S.manualMeetingDate,
        manualMeetingTime: S.manualMeetingTime,
        manualMeetingTimeSelected: S.manualMeetingTimeSelected,
        manualMeetingPlace: S.manualMeetingPlace,
        fixedDate: S.fixedDate, manualFixedDate: S.manualFixedDate,
        manualFixedSlots: S.manualFixedSlots,
        bazarDate: S.bazarDate, bazarIds: S.bazarIds, bazarTouched: S.bazarTouched,
        manualBazarDate: S.manualBazarDate, manualBazarIds: S.manualBazarIds, hisabMonth: S.hisabMonth,
        lockSource: S.lockSource, senderId: S.senderId, senderRole: S.senderRole
      }));
    } catch (e) {}
  }
  function clearState() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  }
  function loadState() {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return false; }
    if (!saved || !saved.open) return false;
    if (saved.channel === 'sms' || saved.channel === 'call') S.channel = saved.channel;
    if (kinds().some(function (k) { return k[0] === saved.kind; })) S.kind = saved.kind;
    else S.kind = 'due';
    if (saved.when === 'now' || saved.when === 'schedule') S.when = saved.when;
    // fix775: পুরনো সেভের অটো-বসা তারিখ/সময় সিলেক্ট করা ধরা
    // হবে না — শুধু নতুন ফ্ল্যাগ থাকলেই ফিরবে, নইলে ফাঁকা-লাল।
    S.dateSelected = saved.dateSelected === true;
    S.timeSelected = saved.timeSelected === true;
    S.date = S.dateSelected && typeof saved.date === 'string' ? saved.date : '';
    if (!S.date) S.dateSelected = false;
    S.time = typeof saved.time === 'string' && /^\d{2}:\d{2}$/.test(saved.time) ? saved.time : '16:00';
    if (typeof saved.search === 'string') S.search = saved.search;
    S.view = saved.view === 'members' ? 'members' : 'main';
    // fix774: পুরনো সেভের পুরো-স্ক্রিন কনফার্ম পেজ এখন পপআপ;
    // নিচে মেম্বার পেজটা থাকবে, বাতিল চাপলে সেখানেই ফিরবে।
    S.confirmOpen = saved.confirmOpen === true || saved.view === 'confirm';
    if (saved.view === 'confirm') S.view = 'members';
    if (saved.source === 'manual' || saved.source === 'main') S.source = saved.source;
    S.lockSource = saved.lockSource === true;
    S.senderId = typeof saved.senderId === 'string' ? saved.senderId : '';
    S.senderRole = saved.senderRole === 'sub' ? 'sub' : '';
    if (saved.amounts && typeof saved.amounts === 'object') S.amounts = saved.amounts;
    if (saved.commonAmounts && typeof saved.commonAmounts === 'object') S.commonAmounts = saved.commonAmounts;
    if (saved.commonSub === 'return' || saved.commonSub === 'due') S.commonSub = saved.commonSub;
    if (saved.commonApplied && typeof saved.commonApplied === 'object') S.commonApplied = saved.commonApplied;
    if (typeof saved.meetingDate === 'string') S.meetingDate = saved.meetingDate;
    // fix770: পুরনো সেভের ম্যানুয়াল ড্রাফট ধরা হবে না — প্রথমে
    // তারিখ ফাঁকা ও লাল থাকবে; শুধু নতুন ফিল্ড থাকলেই ফিরবে।
    if (typeof saved.manualMeetingDate === 'string') S.manualMeetingDate = saved.manualMeetingDate;
    if (typeof saved.manualMeetingTime === 'string' && /^\d{2}:\d{2}$/.test(saved.manualMeetingTime)) S.manualMeetingTime = saved.manualMeetingTime;
    S.manualMeetingTimeSelected = saved.manualMeetingTimeSelected === true;
    if (typeof saved.manualMeetingPlace === 'string') S.manualMeetingPlace = saved.manualMeetingPlace;
    // fix771: পুরনো সেভে ফিক্সড মিলের ড্রাফট নেই — প্রথমে তারিখ
    // ফাঁকা ও লাল থাকবে; শুধু নতুন ফিল্ড থাকলেই ফিরবে।
    if (typeof saved.fixedDate === 'string') S.fixedDate = saved.fixedDate;
    if (typeof saved.manualFixedDate === 'string') S.manualFixedDate = saved.manualFixedDate;
    if (Array.isArray(saved.manualFixedSlots)) S.manualFixedSlots = saved.manualFixedSlots;
    // fix773: পুরনো সেভে বাজার ডেটের ড্রাফট নেই — ম্যানুয়ালে
    // প্রথমে তারিখ ও মেম্বার ফাঁকা ও লাল থাকবে।
    if (typeof saved.bazarDate === 'string') S.bazarDate = saved.bazarDate;
    if (Array.isArray(saved.bazarIds)) S.bazarIds = saved.bazarIds;
    S.bazarTouched = saved.bazarTouched === true;
    if (typeof saved.manualBazarDate === 'string') S.manualBazarDate = saved.manualBazarDate;
    if (Array.isArray(saved.manualBazarIds)) S.manualBazarIds = saved.manualBazarIds;
    if (typeof saved.hisabMonth === 'string') S.hisabMonth = saved.hisabMonth;
    savedScroll = Number(saved.scroll) || 0;
    S.selected = {};
    var valid = null;
    var users = state().users || [];
    if (users.length) {
      valid = {};
      users.forEach(function (u) { if (u && u.id) valid[u.id] = 1; });
    }
    (Array.isArray(saved.selected) ? saved.selected : []).forEach(function (id) {
      if (typeof id === 'string' && (!valid || valid[id])) S.selected[id] = true;
    });
    return true;
  }

  function ctx() { return window.__MANUAL || {}; }
  function esc(s) { return ctx().esc ? ctx().esc(String(s == null ? '' : s)) : String(s == null ? '' : s); }
  function bn(s) { return ctx().bn ? ctx().bn(String(s)) : String(s); }
  function toast(m, t) { if (ctx().toast) ctx().toast(m, t); }
  function state() { return ctx().state || {}; }
  function color() { return S.channel === 'call' ? '#2563EB' : '#059669'; }
  function kinds() { return S.channel === 'call' ? CALL_KINDS : SMS_KINDS; }
  function kindLabel() {
    var k = kinds().filter(function (x) { return x[0] === S.kind; })[0];
    return k ? k[1] : '';
  }
  function members() {
    var users = (state().users || []).filter(function (u) {
      return u && u.id && u.role !== 'admin' && u.status === 'approved';
    });
    var serialOf = ctx().serialOf;
    users.sort(function (a, b) {
      var sa = serialOf ? serialOf(a) : null, sb = serialOf ? serialOf(b) : null;
      return (sa == null ? 999 : sa) - (sb == null ? 999 : sb);
    });
    var q = S.search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(function (u) {
      var serial = serialOf ? serialOf(u) : null;
      return String(u.name || '').toLowerCase().indexOf(q) >= 0
        || String(u.room || '').toLowerCase().indexOf(q) >= 0
        || (serial != null && String(serial) === q);
    });
  }
  // fix878: হিসাবের মাস — মূল হিসাবে সিলেক্ট করা মাস, ডিফল্ট
  // চলতি মাস। ভবিষ্যৎ/ভুল মাস হলে চলতি মাসই ধরা হবে।
  function curYm() { return todayStr().slice(0, 7); }
  function effHisabMonth() {
    var ym = String(S.hisabMonth || '');
    return /^\d{4}-(0[1-9]|1[0-2])$/.test(ym) && ym <= curYm() ? ym : curYm();
  }
  function hisabMonthOptions() {
    var cur = curYm(), seen = {}, out = [];
    var add = function (ym) {
      if (/^\d{4}-(0[1-9]|1[0-2])$/.test(ym) && ym <= cur && !seen[ym]) { seen[ym] = 1; out.push(ym); }
    };
    add(cur);
    (Array.isArray(state().monthsIndex) ? state().monthsIndex : []).forEach(add);
    var p = cur.split('-').map(Number);
    for (var i = 1; i <= 12; i++) {
      var d = new Date(p[0], p[1] - 1 - i, 1);
      add(d.getFullYear() + '-' + pad2(d.getMonth() + 1));
    }
    return out.sort().reverse();
  }
  // fix879: সালের তালিকা — চলতি সালসহ হিসাব আছে এমন আগের
  // সালগুলো, ভবিষ্যৎ সাল নয়।
  function hisabYearOptions() {
    var seen = {}, out = [];
    hisabMonthOptions().forEach(function (ym) {
      var y = ym.slice(0, 4);
      if (!seen[y]) { seen[y] = 1; out.push(y); }
    });
    return out.sort().reverse();
  }
  var hisabTxCache = {}, hisabTxLoading = {}, hisabTxLoaded = {};
  function hisabTxs() {
    var ym = effHisabMonth();
    if (hisabTxCache[ym]) return hisabTxCache[ym];
    var txs = (state().transactions || []).filter(function (tx) {
      return tx && typeof tx.date === 'string' && tx.date.slice(0, 7) === ym;
    });
    if (typeof window.__MTX === 'function') {
      try {
        var r = window.__MTX(ym);
        if (r && Array.isArray(r.t)) txs = r.t;
        if (r && r.l && typeof r.l.then === 'function' && !hisabTxLoading[ym] && !hisabTxLoaded[ym]) {
          hisabTxLoading[ym] = 1;
          r.l.then(function () {
            hisabTxLoaded[ym] = 1;
            delete hisabTxCache[ym]; delete hisabTxLoading[ym];
            if (root && root.style.display !== 'none') render();
          }).catch(function () { delete hisabTxLoading[ym]; });
        }
      } catch (e) {}
    }
    hisabTxCache[ym] = txs;
    return txs;
  }
  function dueOf(u) {
    if (S.source !== 'main') {
      var bal0 = ctx().balanceOf ? Number(ctx().balanceOf(u.id)) || 0 : 0;
      return bal0 < 0 ? -bal0 : 0;
    }
    var p = effHisabMonth().split('-').map(Number);
    var bal = ctx().balanceOf ? Number(ctx().balanceOf(u.id, p[0], p[1] - 1)) || 0 : 0;
    return bal < 0 ? -bal : 0;
  }
  function balanceOf(u) {
    // fix878: সার্ভার সিলেক্ট করা মাসের ব্যালেন্স পাঠায়, তাই
    // মেম্বার বক্স আর কনফার্ম সর্বমোটও ওই মাসেরই পড়বে।
    var p = (S.source === 'main' ? effHisabMonth() : curYm()).split('-').map(Number);
    var bal = ctx().balanceOf
      ? Number(ctx().balanceOf(u.id, p[0], p[1] - 1)) || 0 : 0;
    return bal > 0 ? bal : 0;
  }
  // কারেন্ট মাসে মেম্বারের বাজার ডেটের দিন (আগের/পরের যাই হোক); না থাকলে 0।
  function bazarDayOf(u) {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth();
    var days = (state().bazarSchedule || []).filter(function (b) {
      if (!b || b.userId !== u.id) return false;
      if (typeof b.date === 'string' && b.date.indexOf('-') !== -1) {
        return b.date.slice(0, 7) === y + '-' + pad2(m + 1);
      }
      return Number(b.year) === y && Number(b.month) === m;
    }).map(function (b) {
      return (typeof b.date === 'string' && b.date.indexOf('-') !== -1)
        ? Number(b.date.slice(8, 10)) : Number(b.date);
    }).filter(function (d) { return d >= 1 && d <= 31; }).sort(function (a, b) { return a - b; });
    return days.length ? days[0] : 0;
  }
  // কারেন্ট মাসে আজ পর্যন্ত জরিমানার মোট (পোলারের হিসাবের মতো)।
  function fineOf(u) {
    var today = todayStr(), ym = S.source === 'main' ? effHisabMonth() : today.slice(0, 7), total = 0;
    (S.source === 'main' ? hisabTxs() : (state().transactions || [])).forEach(function (tx) {
      if (!tx || tx.userId !== u.id || tx.type !== 'fine') return;
      if (typeof tx.date !== 'string' || tx.date.slice(0, 7) !== ym || tx.date > today) return;
      var a = Number(tx.amount) || 0;
      if (a < 0) total += -a;
    });
    return total;
  }
  // কারেন্ট মাসে আজ পর্যন্ত অন্যান্য বিলের মোট (পোলারের হিসাবের মতো)।
  function otherOf(u) {
    var today = todayStr(), ym = S.source === 'main' ? effHisabMonth() : today.slice(0, 7), total = 0;
    (S.source === 'main' ? hisabTxs() : (state().transactions || [])).forEach(function (tx) {
      if (!tx || tx.userId !== u.id || tx.type !== 'other_bill') return;
      if (tx.description !== 'অন্যান্য বিল') return;
      if (typeof tx.date !== 'string' || tx.date.slice(0, 7) !== ym || tx.date > today) return;
      var a = Number(tx.amount) || 0;
      if (a < 0) total += -a;
    });
    return total;
  }
  // কারেন্ট মাসে আজ পর্যন্ত গ্যাস বিলের মোট (পোলারের হিসাবের মতো):
  // গ্যাস লেখা other_bill কাটা, মুছে ফেলা/ডাবল গ্যাস ফেরত বাদ।
  function gasOf(u) {
    var today = todayStr(), ym = S.source === 'main' ? effHisabMonth() : today.slice(0, 7), total = 0;
    (S.source === 'main' ? hisabTxs() : (state().transactions || [])).forEach(function (tx) {
      if (!tx || tx.userId !== u.id) return;
      if (typeof tx.date !== 'string' || tx.date.slice(0, 7) !== ym || tx.date > today) return;
      var a = Number(tx.amount) || 0;
      var desc = String(tx.description || '');
      if (tx.type === 'other_bill' && a < 0 && desc.indexOf('গ্যাস') !== -1) total += -a;
      else if (tx.type === 'refund' && a > 0 && desc.indexOf('গ্যাস') !== -1
        && (desc.indexOf('মুছে ফেলা অন্যান্য বিল ফেরত') === 0
          || desc.indexOf('গ্যাস বিল ডাবল') === 0)) total -= a;
    });
    return Math.max(0, total);
  }
  // সবশেষ পরিশোধের রেকর্ড (পোলার যেই হিসাব পাঠায়); না থাকলে null।
  function settlementTxOf(u) {
    var found = null;
    var ym = S.source === 'main' ? effHisabMonth() : '';
    (S.source === 'main' ? hisabTxs() : (state().transactions || [])).forEach(function (tx) {
      if (!tx || tx.userId !== u.id) return;
      if (ym && (typeof tx.date !== 'string' || tx.date.slice(0, 7) !== ym)) return;
      if (!(tx.settle === true || tx.description === 'বকেয়া পরিশোধ')) return;
      if (!Number(tx.amount)) return;
      if (!found || String(tx.date) > String(found.date)) found = tx;
    });
    return found;
  }
  function settlementOf(u) {
    var found = settlementTxOf(u);
    return found ? Math.abs(Number(found.amount) || 0) : 0;
  }
  // fix766: জমা ফেরতের কল নেই — পরিশোধের কলে শুধু বাকি
  // পরিশোধ (ধনাত্মক অঙ্ক) ধরা হবে; জমা ফেরত হলে 0।
  function settlementCallOf(u) {
    var found = settlementTxOf(u);
    var a = found ? Number(found.amount) || 0 : 0;
    return a > 0 ? a : 0;
  }
  // fix774 (৪৭ নম্বর নমুনা): মূল হিসাবে পরিশোধের ধরন — ধনাত্মক
  // অঙ্ক বাকি পরিশোধ, ঋণাত্মক অঙ্ক জমা ফেরত; সর্বমোট আলাদা।
  function settlementSubOf(u) {
    var found = settlementTxOf(u);
    var a = found ? Number(found.amount) || 0 : 0;
    return a < 0 ? 'return' : 'due';
  }
  function meetingInfo() {
    var m = state().meeting;
    if (!m || typeof m !== 'object') return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(m.date || ''))) return null;
    if (!/^\d{2}:\d{2}$/.test(String(m.time || ''))) return null;
    return m;
  }
  var WEEKDAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  function validDateStr(d) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d || ''))) return false;
    var p = d.split('-').map(Number);
    var dt = new Date(p[0], p[1] - 1, p[2]);
    return dt.getFullYear() === p[0] && dt.getMonth() === p[1] - 1 && dt.getDate() === p[2];
  }
  function weekdayOf(d) {
    if (!validDateStr(d)) return '';
    var p = d.split('-').map(Number);
    return WEEKDAYS[new Date(p[0], p[1] - 1, p[2]).getDay()];
  }
  // fix769: ২ নম্বর বক্সের ডেট/সময়/স্থান। ডেট দুই জায়গাতেই
  // সিলেক্ট করা যায় (পার হয়ে যাওয়া ডেট নয়); মূল হিসাবে
  // সময়/স্থান সেট করা মিটিং থেকে নিজে নিজে আসে, ম্যানুয়াল
  // হিসাবে নিজে দেওয়া যায়। লেখা তথ্য হিসাব বদলায় না।
  function ensureMeetingDraft() {
    var saved = meetingInfo(), today = todayStr();
    if (!validDateStr(S.meetingDate) || S.meetingDate < today) {
      S.meetingDate = saved && saved.date >= today ? saved.date : today;
    }
    // fix770: ম্যানুয়াল ড্রাফট হিসাব থেকে ভরা হবে না — তারিখ ও
    // স্থান প্রথমে ফাঁকা, সময় দেখালেও সিলেক্ট করা ধরা হবে না।
    if (S.manualMeetingDate && (!validDateStr(S.manualMeetingDate) || S.manualMeetingDate < today)) {
      S.manualMeetingDate = '';
    }
    if (!/^\d{2}:\d{2}$/.test(String(S.manualMeetingTime || ''))) {
      S.manualMeetingTime = '20:00';
      S.manualMeetingTimeSelected = false;
    }
    if (typeof S.manualMeetingPlace !== 'string') S.manualMeetingPlace = '';
  }
  function manualMeetingComplete() {
    ensureMeetingDraft();
    return validDateStr(S.manualMeetingDate) && S.manualMeetingTimeSelected
      && !!String(S.manualMeetingPlace || '').trim();
  }
  function effectiveMeeting() {
    if (S.kind !== 'meeting') return null;
    ensureMeetingDraft();
    if (S.source === 'manual') {
      if (!manualMeetingComplete()) return null;
      return {
        date: S.manualMeetingDate, time: S.manualMeetingTime,
        place: String(S.manualMeetingPlace || '').trim().slice(0, 120)
      };
    }
    var saved = meetingInfo();
    if (!saved) return null;
    return { date: S.meetingDate, time: saved.time, place: String(saved.place || '') };
  }
  function meetingDraftError() {
    if (S.kind !== 'meeting') return '';
    ensureMeetingDraft();
    if (S.source === 'manual') {
      if (!validDateStr(S.manualMeetingDate)) return 'মিটিংয়ের তারিখ সিলেক্ট করুন।';
      if (!S.manualMeetingTimeSelected) return 'মিটিংয়ের সময় সিলেক্ট করুন।';
      if (!String(S.manualMeetingPlace || '').trim()) return 'মিটিংয়ের স্থান লিখুন।';
    }
    var m = effectiveMeeting();
    if (!m) return 'মিটিং সেট করা নেই। আগে মিটিং ডেট সেট করুন।';
    if (!validDateStr(m.date) || m.date < todayStr()) {
      return 'পার হয়ে যাওয়া তারিখ সিলেক্ট করা যাবে না।';
    }
    if (!/^\d{2}:\d{2}$/.test(String(m.time || ''))) {
      return 'মিটিংয়ের সময় সিলেক্ট করুন।';
    }
    var p = m.date.split('-').map(Number), t = m.time.split(':').map(Number);
    if (new Date(p[0], p[1] - 1, p[2], t[0], t[1], 0, 0).getTime() <= Date.now()) {
      return 'পার হয়ে যাওয়া তারিখ/সময়ে মিটিংয়ের ' + (S.channel === 'call' ? 'কল' : 'SMS') + ' পাঠানো যাবে না।';
    }
    return '';
  }
  // fix771 (৩৮ নম্বর নমুনা): ফিক্সড মিলের ২ নম্বর বক্স — ডেট
  // দুই জায়গাতেই সিলেক্ট করা যায় (পার হয়ে যাওয়া ডেট নয়);
  // মূল হিসাবে বেলা সেট করা ফিক্সড মিল থেকে নিজে নিজে আসে,
  // ম্যানুয়ালে তারিখ ও বেলা নিজে সিলেক্ট করতে হয়। লেখা তথ্য
  // মূল হিসাবের সাথে যোগ-বিয়োগ হয় না।
  var FIXED_SLOTS = [['lunch', 'দুপুর'], ['dinner', 'রাত'], ['morning', 'সকাল']];
  function fixedList() {
    var f = state().fixedMeal, out = [], seen = {};
    var raw = f && Array.isArray(f.list) && f.list.length ? f.list : (f ? [f] : []);
    raw.forEach(function (x) {
      if (!x || !validDateStr(x.date) || seen[x.date]) return;
      var slots = cleanSlots(x.slots);
      if (!slots.length) return;
      seen[x.date] = 1;
      out.push({ date: x.date, slots: slots });
    });
    return out.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  }
  function upcomingFixed() {
    var today = todayStr();
    return fixedList().filter(function (x) { return x.date >= today; });
  }
  function fixedInfo() {
    var up = upcomingFixed();
    return up.length ? up[0] : null;
  }
  function cleanSlots(raw) {
    return FIXED_SLOTS.map(function (x) { return x[0]; })
      .filter(function (k) { return Array.isArray(raw) && raw.indexOf(k) !== -1; });
  }
  function ensureFixedDraft() {
    var today = todayStr(), up = upcomingFixed();
    // মূল হিসাবে শুধু আসন্ন সেট করা তারিখই থাকবে; একটা থাকলে
    // সেটাই অটোমেটিক, না থাকলে ফাঁকা (আজকের তারিখ বসবে না)।
    if (!up.some(function (x) { return x.date === S.fixedDate; })) {
      S.fixedDate = up.length ? up[0].date : '';
    }
    // ম্যানুয়াল ড্রাফট হিসাব থেকে ভরা হবে না — তারিখ প্রথমে ফাঁকা।
    if (S.manualFixedDate && (!validDateStr(S.manualFixedDate) || S.manualFixedDate < today)) {
      S.manualFixedDate = '';
    }
    S.manualFixedSlots = cleanSlots(S.manualFixedSlots);
  }
  function effectiveFixed() {
    if (S.kind !== 'fixed') return null;
    ensureFixedDraft();
    if (S.source === 'manual') {
      if (!validDateStr(S.manualFixedDate) || !S.manualFixedSlots.length) return null;
      return { date: S.manualFixedDate, slots: S.manualFixedSlots.slice() };
    }
    var sel = upcomingFixed().filter(function (x) { return x.date === S.fixedDate; })[0];
    return sel ? { date: sel.date, slots: sel.slots.slice() } : null;
  }
  function fixedDraftError() {
    if (S.kind !== 'fixed') return '';
    ensureFixedDraft();
    if (S.source === 'manual') {
      var noDate = !validDateStr(S.manualFixedDate);
      var noSlot = !S.manualFixedSlots.length;
      if (noDate && noSlot) return 'তারিখ ও বেলা সিলেক্ট করা নাই';
      if (noDate) return 'তারিখ সিলেক্ট করা নাই';
      if (noSlot) return 'বেলা সিলেক্ট করা নাই';
    }
    var f = effectiveFixed();
    if (!f) return 'আসন্ন ফিক্সড মিল ডেট সেট করা নেই। আগে ফিক্সড মিল ডেট সেট করুন।';
    if (f.date < todayStr()) return 'পার হয়ে যাওয়া তারিখ সিলেক্ট করা যাবে না।';
    return '';
  }
  // fix773 (৪৩ নম্বর নমুনা): বাজার ডেটের ২ নম্বর বক্স — ডেট
  // দুই জায়গাতেই সিলেক্ট করা যায় (পার হয়ে যাওয়া ডেট নয়);
  // মূল হিসাবে ওই তারিখের বাজারকারীরা হিসাব থেকে নিজে নিজে
  // সিলেক্ট হয়ে আসে, ম্যানুয়ালে তারিখ ও মেম্বার নিজে সিলেক্ট
  // করতে হয়। পরে আর মেম্বার সিলেক্ট করতে হয় না। লেখা তথ্য
  // মূল হিসাবের সাথে যোগ-বিয়োগ হয় না।
  function bazarAssignedIds(dateStr) {
    if (!validDateStr(dateStr)) return [];
    var y = Number(dateStr.slice(0, 4)), m = Number(dateStr.slice(5, 7)) - 1, d = Number(dateStr.slice(8, 10));
    var ids = {};
    (state().bazarSchedule || []).forEach(function (b) {
      if (!b || !b.userId) return;
      var hit = (typeof b.date === 'string' && b.date.indexOf('-') !== -1)
        ? b.date === dateStr
        : (Number(b.year) === y && Number(b.month) === m && Number(b.date) === d);
      if (hit) ids[b.userId] = 1;
    });
    return membersAll().filter(function (u) { return ids[u.id]; }).map(function (u) { return u.id; });
  }
  function cleanIds(raw) {
    var valid = {};
    membersAll().forEach(function (u) { valid[u.id] = 1; });
    var seen = {}, out = [];
    (Array.isArray(raw) ? raw : []).forEach(function (id) {
      if (typeof id === 'string' && valid[id] && !seen[id]) { seen[id] = 1; out.push(id); }
    });
    return out;
  }
  function ensureBazarDraft() {
    var today = todayStr();
    if (!validDateStr(S.bazarDate) || S.bazarDate < today) {
      var t = new Date(); t.setDate(t.getDate() + 1);
      S.bazarDate = dateStrOf(t);
      S.bazarTouched = false;
    }
    if (S.manualBazarDate && (!validDateStr(S.manualBazarDate) || S.manualBazarDate < today)) {
      S.manualBazarDate = '';
    }
    S.manualBazarIds = cleanIds(S.manualBazarIds);
    if (!S.bazarTouched) S.bazarIds = bazarAssignedIds(S.bazarDate);
    else S.bazarIds = cleanIds(S.bazarIds);
  }
  function bazarShownDate() {
    return S.source === 'manual' ? S.manualBazarDate : S.bazarDate;
  }
  function bazarShownIds() {
    ensureBazarDraft();
    return (S.source === 'manual' ? S.manualBazarIds : S.bazarIds).slice();
  }
  function effectiveBazar() {
    if (S.kind !== 'bazar') return null;
    ensureBazarDraft();
    var d = bazarShownDate();
    return validDateStr(d) ? { date: d } : null;
  }
  function bazarDraftError() {
    if (S.kind !== 'bazar') return '';
    ensureBazarDraft();
    var noDate = !validDateStr(bazarShownDate());
    var noMember = !bazarShownIds().length;
    if (noDate && noMember) return 'তারিখ ও মেম্বার সিলেক্ট করা নাই';
    if (noDate) return 'তারিখ সিলেক্ট করা নাই';
    if (noMember) return 'মেম্বার সিলেক্ট করা নাই';
    if (bazarShownDate() < todayStr()) return 'পার হয়ে যাওয়া তারিখ সিলেক্ট করা যাবে না।';
    return '';
  }
  // ধরন অনুযায়ী মেম্বার ওই ধরনের আওতায় পড়ে কিনা।
  function kindMatch(u) {
    if (S.kind === 'due') return dueOf(u) > 0;
    if (S.kind === 'balance') return balanceOf(u) > 0;
    if (S.kind === 'bazar') return bazarDayOf(u) > 0;
    if (S.kind === 'settlement') return (S.channel === 'call' ? settlementCallOf(u) : settlementOf(u)) > 0;
    if (S.kind === 'fine') return fineOf(u) > 0;
    if (S.kind === 'other') return otherOf(u) > 0;
    if (S.kind === 'gas') return gasOf(u) > 0;
    return false;
  }
  function roomText(u) {
    return String(u.room || '').replace(/^\s*রুমঃ\s*/, '');
  }
  function selectedIds() {
    return Object.keys(S.selected).filter(function (id) { return S.selected[id]; });
  }
  function isHisabKind() { return S.kind === 'due' || S.kind === 'balance' || S.kind === 'fine' || S.kind === 'other' || S.kind === 'gas' || S.kind === 'settlement'; }
  function manualMode() { return S.source === 'manual' && isHisabKind(); }
  function mainConfirmMode() { return !manualMode() && isHisabKind(); }
  function mainAmountOf(u) {
    if (S.kind === 'due') return dueOf(u);
    if (S.kind === 'balance') return balanceOf(u);
    if (S.kind === 'fine') return fineOf(u);
    if (S.kind === 'other') return otherOf(u);
    if (S.kind === 'gas') return gasOf(u);
    if (S.kind === 'settlement') return S.channel === 'call' ? settlementCallOf(u) : settlementOf(u);
    return 0;
  }
  function writtenOf(id) {
    var a = S.amounts[id];
    if (!a) return null;
    var amt = Math.round(Number(a.amount) || 0);
    if (!(amt > 0)) return null;
    // fix766: কলে ফেরত লেখা থাকলেও ধরা হবে না (জমা ফেরতের কল নেই)।
    if (S.channel === 'call' && S.kind === 'settlement' && a.sub === 'return') return null;
    return { amount: amt, sub: a.sub === 'return' ? 'return' : 'due' };
  }
  function writtenIds() {
    return membersAll().filter(function (u) { return writtenOf(u.id); }).map(function (u) { return u.id; });
  }
  // fix777 (৫২ নম্বর নমুনা): লেখা যায় এমন সব ধরনেই উপরে
  // সবার অ্যামাউন্ট বক্স। পরিশোধ SMS-এ বাকি/ফেরত আলাদা বক্স,
  // বাকি সব ধরনে একটা বক্স; রং ওই ধরনের লেখার বক্সের মতোই।
  function commonSpecs() {
    if (S.kind === 'settlement' && S.channel === 'sms') {
      return [
        { sub: 'due', label: 'সবার বাকি', compact: true, bg: '#FEF2F2', border: '#FECACA', fg: '#DC2626', width: 102 },
        { sub: 'return', label: 'সবার ফেরত', compact: true, bg: '#ECFDF5', border: '#A7F3D0', fg: '#059669', width: 102 }
      ];
    }
    var spec = S.kind === 'balance'
      ? { bg: '#ECFDF5', border: '#A7F3D0', fg: '#059669', width: 114 }
      : S.kind === 'other'
        ? { bg: '#EFF6FF', border: '#BFDBFE', fg: '#2563EB', width: 114 }
        : S.kind === 'gas'
          ? { bg: '#FFF7ED', border: '#FED7AA', fg: '#EA580C', width: 97 }
          : S.kind === 'fine'
            ? { bg: '#FEF2F2', border: '#FECACA', fg: '#DC2626', width: 110 }
            : { bg: '#FEF2F2', border: '#FECACA', fg: '#DC2626', width: 94 };
    spec.sub = 'due'; spec.label = 'সবার';
    return [spec];
  }
  function commonKey(sub) { return S.channel + ':' + S.kind + ':' + sub; }
  function commonAmountOf(sub) {
    var amt = Math.round(Number(S.commonAmounts[commonKey(sub)]) || 0);
    return amt > 0 ? amt : 0;
  }
  function activeCommonSpec() {
    var specs = commonSpecs();
    var active = specs.filter(function (x) { return x.sub === S.commonSub && commonAmountOf(x.sub) > 0; })[0];
    return active || specs.filter(function (x) { return commonAmountOf(x.sub) > 0; })[0] || null;
  }
  function membersAll() {
    var keep = S.search; S.search = '';
    var list = members(); S.search = keep;
    return list;
  }
  function fmtDate(d) {
    if (!d) return '';
    var p = d.split('-').map(Number);
    return bn(p[2]) + ' ' + MONTHS[p[1] - 1] + ' ' + bn(p[0]);
  }
  function fmtDateShort(d) {
    if (!validDateStr(d)) return '';
    var p = d.split('-').map(Number);
    return bn(p[2]) + ' ' + MONTHS[p[1] - 1];
  }
  function fmtTime(t) {
    if (!t) return '';
    var p = t.split(':').map(Number), h = p[0];
    var part = h < 5 ? 'রাত' : h < 12 ? 'সকাল' : h < 16 ? 'দুপুর' : h < 19 ? 'বিকেল' : 'রাত';
    var h12 = h % 12 || 12;
    return part + ' ' + bn(h12) + ':' + bn(String(p[1]).padStart(2, '0'));
  }
  function sendAtMs() {
    if (S.when === 'now') return Date.now();
    if (!S.date || !S.time) return 0;
    var d = S.date.split('-').map(Number), t = S.time.split(':').map(Number);
    return new Date(d[0], d[1] - 1, d[2], t[0], t[1], 0, 0).getTime();
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function dateStrOf(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayStr() { return dateStrOf(new Date()); }
  // আজকের তারিখে সবচেয়ে আগের সিলেক্ট করা যাবে এমন সময়: পরের মিনিট।
  function minTimeToday() {
    var d = new Date(Date.now() + 60000);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  // fix775: পার হয়ে যাওয়া তারিখ থাকলে ফাঁকা-লাল হয়ে যাবে;
  // নিজে নিজে সামনের তারিখ-সময় বসবে না।
  function normalizeSchedule() {
    if (S.date && S.date < todayStr()) { S.date = ''; S.dateSelected = false; }
  }
  // fix775: তারিখ-সময় সিলেক্ট না হলে সামনে যাওয়া যাবে না।
  function scheduleDraftError() {
    if (S.when !== 'schedule') return '';
    normalizeSchedule();
    var noDate = !S.dateSelected || !validDateStr(S.date);
    var noTime = !S.timeSelected;
    if (noDate && noTime) return 'তারিখ ও সময় সিলেক্ট করা নাই';
    if (noDate) return 'তারিখ সিলেক্ট করা নাই';
    if (noTime) return 'সময় সিলেক্ট করা নাই';
    if (sendAtMs() <= Date.now()) return 'সামনের তারিখ ও সময় সিলেক্ট করুন।';
    return '';
  }
  function avatar(u, borderColor) {
    var src = typeof u.avatar === 'string' ? u.avatar.trim() : '';
    var initial = esc(Array.from(String(u.name || '?'))[0] || '?');
    var box = 'width:36px;height:36px;border-radius:9999px;background:#FEF3C7;color:#92400E;border:2px solid ' + (borderColor || '#059669') + ';box-sizing:border-box;flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;overflow:hidden';
    if (src) return '<span style="' + box + '"><img src="' + esc(src) + '" alt="" style="width:100%;height:100%;object-fit:cover"></span>';
    return '<span style="' + box + '">' + initial + '</span>';
  }
  function previewText() {
    var n = manualMode() ? writtenIds().length : S.kind === 'bazar' ? bazarShownIds().length : selectedIds().length;
    var what = S.channel === 'call' ? 'কল' : 'SMS';
    var whenTxt = S.when === 'now' ? 'এখনই' : scheduleDraftError() ? 'তারিখ ও সময় সিলেক্ট করুন' : (fmtDate(S.date) + ', ' + fmtTime(S.time) + '-এ');
    var extra = '';
    if (S.kind === 'due' && !manualMode()) extra = ' যার বাকি নেই, তার কাছে বাকির ' + what + ' যাবে না।';
    if (S.kind === 'balance' && !manualMode()) extra = ' যার ব্যালেন্স নেই, তার কাছে ব্যালেন্স ' + what + ' যাবে না।';
    if (S.kind === 'fine' && S.channel === 'sms') extra = (state().smsKinds && state().smsKinds.fine === false)
      ? ' জরিমানার SMS বন্ধ আছে, তাই যাবে না।'
      : ' যার জরিমানা নেই, তার কাছে জরিমানার SMS যাবে না।';
    if (S.kind === 'other' && !manualMode()) extra = ' যার অন্যান্য নেই, তার কাছে অন্যান্য ' + what + ' যাবে না।';
    if (S.kind === 'gas' && !manualMode()) extra = ' যার গ্যাস বিল নেই, তার কাছে গ্যাস ' + what + ' যাবে না।';
    if (manualMode()) extra = ' লেখা টাকা মূল হিসাবের সাথে যোগ-বিয়োগ হবে না, শুধু এই ' + what + '-এর জন্যই যাবে।';
    if (S.kind === 'meeting') {
      var em = effectiveMeeting();
      extra = em
        ? ' মিটিং: ' + fmtDate(em.date) + ' (' + weekdayOf(em.date) + '), ' + fmtTime(em.time)
          + (em.place ? ', স্থান: ' + em.place : '') + '।'
        : S.source === 'manual'
          ? ' মিটিংয়ের তারিখ, সময় ও স্থান সিলেক্ট করুন।'
          : ' মিটিং সেট করা না থাকলে যাবে না।';
    }
    if (S.kind === 'bazar') {
      var eb = effectiveBazar();
      extra = eb
        ? ' বাজার ডেট: ' + fmtDate(eb.date) + ' (' + weekdayOf(eb.date) + ')।'
        : ' বাজার ডেটের তারিখ ও মেম্বার সিলেক্ট করুন।';
    }
    if (S.kind === 'settlement' && !manualMode()) extra = S.channel === 'call'
      ? ' যার বাকি পরিশোধের হিসাব নেই, তার কাছে পরিশোধের কল যাবে না।'
      : ' যার পরিশোধের হিসাব নেই, তার কাছে যাবে না।';
    if (S.kind === 'fixed') {
      var ef = effectiveFixed();
      extra = ef
        ? ' ফিক্সড মিল: ' + fmtDate(ef.date) + ' (' + weekdayOf(ef.date) + '), বেলা: '
          + ef.slots.map(function (k) {
              return FIXED_SLOTS.filter(function (x) { return x[0] === k; })[0][1];
            }).join(', ') + '।'
        : S.source === 'manual'
          ? ' ফিক্সড মিলের তারিখ ও বেলা সিলেক্ট করুন।'
          : ' ফিক্সড মিল ডেট সেট করা না থাকলে যাবে না।';
    }
    var cost = S.channel === 'call'
      ? ' খরচ: কল ধরলে প্রতি মিনিট ৳0.55 + ভয়েস তৈরির খরচ; না ধরলে/কাটছেন হলে মিনিটের খরচ নেই।'
      : ' খরচ: প্রতি SMS ৳0.35';
    return bn(n) + ' জন মেম্বারকে ' + kindLabel() + ' যাবে ' + whenTxt + '।' + extra + cost;
  }
  var lockTimer = null, lockLeft = 0; /* fix793 */
  function stopLockTimer() { if (lockTimer) { clearInterval(lockTimer); lockTimer = null; } }
  function startLockTimer() {
    if (lockTimer) return;
    lockLeft = 3;
    var el0 = root ? root.querySelector('#manualLockTimer') : null;
    if (el0) el0.textContent = bn(3) + ' সেকেন্ড পর হোমে ফিরবে';
    lockTimer = setInterval(function () {
      var el = root ? root.querySelector('#manualLockTimer') : null;
      if (!el || !root || root.style.display === 'none' || !(S.senderRole === 'sub' && state().subAdminSmsCallAccess !== true)) { stopLockTimer(); return; }
      lockLeft--;
      if (lockLeft <= 0) { stopLockTimer(); close(); return; }
      el.textContent = bn(lockLeft) + ' সেকেন্ড পর হোমে ফিরবে';
    }, 1000);
  }
  function renderLocked() {
    var C = color();
    var sourceFake = S.source === 'manual'
      ? '<div style="flex:1;border-radius:999px"></div><div style="flex:1;border-radius:999px;background:#DC2626"></div>'
      : '<div style="flex:1;border-radius:999px;background:#EAB308"></div><div style="flex:1;border-radius:999px"></div>';
    var channelFake = S.channel === 'call'
      ? '<div style="flex:1;border-radius:999px"></div><div style="flex:1;border-radius:999px;background:#2563EB"></div>'
      : '<div style="flex:1;border-radius:999px;background:#059669"></div><div style="flex:1;border-radius:999px"></div>';
    var fakeBox = function (inner, mt) {
      return '<div style="background:#fff;border:1.5px solid #CBD5E1;border-radius:20px;overflow:hidden;margin-top:' + mt + 'px;box-shadow:0 1px 3px rgba(15,23,42,.06)">'
        + '<div style="background:#E5E7EB;display:flex;align-items:center;gap:8px;padding:12px 14px">'
        + '<span style="width:20px;height:20px;border-radius:9999px;background:' + (S.channel === 'call' ? '#DBEAFE' : '#D1FAE5') + ';flex:none"></span>'
        + '<span style="width:46%;height:10px;border-radius:999px;background:#CBD5E1"></span></div>'
        + '<div style="padding:14px">' + inner + '</div></div>';
    };
    var chips = '';
    for (var i = 0; i < 9; i++) {
      chips += '<div style="height:30px;box-sizing:border-box;border-radius:999px;border:1.5px solid ' + (i === 0 ? C : '#E2E8F0')
        + ';background:' + (i === 0 ? C : '#fff') + '"></div>';
    }
    var fake = '<div aria-hidden="true" style="filter:blur(6px);opacity:.92;pointer-events:none;user-select:none;padding:0 14px 30px;box-sizing:border-box;display:flex;flex-direction:column;min-height:min(620px,calc(100dvh - 190px))">'
      + '<div style="max-width:340px;margin:14px auto 0;background:#fff;border:1px solid #CBD5E1;border-radius:999px;padding:3px;display:flex;box-sizing:border-box;height:38px">' + channelFake + '</div>'
      + fakeBox('<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">' + chips + '</div>', 14)
      + fakeBox('<div style="display:flex;gap:8px">'
        + '<div style="flex:1;height:30px;box-sizing:border-box;border-radius:999px;border:1.5px solid ' + C + ';background:' + C + '"></div>'
        + '<div style="flex:1;height:30px;box-sizing:border-box;border-radius:999px;border:1.5px solid #E2E8F0;background:#fff"></div></div>', 28)
      + '<div style="width:260px;max-width:100%;height:48px;border-radius:999px;background:' + C + ';margin:auto auto 0"></div>'
      + '</div>';
    var lockSvg = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="10" width="16" height="10" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
    var card = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box">'
      + '<div data-sub-sms-lock-card="1" style="background:#fff;border:1.5px solid #FCA5A5;border-radius:18px;padding:28px 24px;width:100%;max-width:330px;box-sizing:border-box;text-align:center;box-shadow:0 14px 38px rgba(15,23,42,.14)">'
      + '<div style="width:64px;height:64px;margin:0 auto 16px;border-radius:50%;background:#FEF2F2;border:1.5px solid #FECACA;display:flex;align-items:center;justify-content:center">' + lockSvg + '</div>'
      + '<div style="font-size:19px;font-weight:800;color:#DC2626;line-height:1.45">আপনি SMS ও কল<br>পাঠাতে পারবেন না</div>'
      + '<div style="font-size:11.5px;color:#475569;line-height:1.65;margin-top:12px">মেইন অ্যাডমিন চালু করলে<br>আবার SMS ও কল পাঠাতে পারবেন।</div>'
      + '<div id="manualLockTimer" style="font-size:11px;color:#94A3B8;margin-top:16px">৩ সেকেন্ড পর হোমে ফিরবে</div>'
      + '</div></div>';
    root.innerHTML =
      '<div style="max-width:440px;margin:0 auto;padding:14px 14px 0;box-sizing:border-box">'
      + '<div style="background:#fff;margin:-14px -14px 0;overflow:hidden;border-bottom:1px solid #E2E8F0">'
      + '<div style="background:#059669;color:#fff;padding:13px 16px">'
      + '<div style="display:flex;align-items:center;gap:10px">'
      + '<button id="manualBack" type="button" aria-label="হোমে ফিরুন" style="background:none;border:none;color:#fff;font-size:19px;font-weight:800;cursor:pointer;padding:0 2px">←</button>'
      + '<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:8px">'
      + '<svg width="20" height="20" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" style="display:block;flex:none"><path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>'
      + '<span style="font-weight:800;font-size:19px;line-height:1.25;white-space:nowrap">ADMIN SMS &amp; CALL</span></div>'
      + '<div style="font-size:11.5px;color:#fff;opacity:.85;padding-left:28px">সাব-অ্যাডমিন</div></div>'
      + '<span style="background:#fff;color:#111827;border-radius:999px;padding:4px 10px;font-size:10px;white-space:nowrap;flex:none">'
      + (S.channel === 'call' ? 'কল' : 'SMS') + '-' + (S.source === 'manual' ? 'ম্যানুয়াল হিসাব' : 'মূল হিসাব থেকে') + '</span>'
      + '</div></div>'
      + '<div aria-hidden="true" style="padding:14px;filter:blur(6px);opacity:.92;pointer-events:none;user-select:none">'
      + '<div style="max-width:340px;margin:0 auto;background:#fff;border:1px solid #CBD5E1;border-radius:999px;padding:3px;display:flex;box-sizing:border-box;height:38px">' + sourceFake + '</div>'
      + '</div></div></div>'
      + '<div style="position:relative;max-width:440px;margin:0 auto;min-height:calc(100dvh - 131px);overflow:hidden;box-sizing:border-box">'
      + fake + card + '</div>';
    var back = root.querySelector('#manualBack');
    if (back) back.onclick = close;
    root.scrollTop = 0;
    saveState();
    startLockTimer();
  }
  function render(keepScroll) {
    if (!root) return;
    if (S.senderRole === 'sub' && state().subAdminSmsCallAccess !== true) { renderLocked(); return; }
    stopLockTimer(); /* fix793 */
    normalizeSchedule();
    ensureMeetingDraft();
    ensureFixedDraft();
    ensureBazarDraft();
    var prevScroll = root.scrollTop;
    var C = color();
    var list = members();
    var selCount = S.kind === 'bazar' ? bazarShownIds().length : selectedIds().length;
    var bazarIdsNow = S.kind === 'bazar' ? bazarShownIds() : [];
    var bazarAssignedNow = S.kind === 'bazar' ? bazarAssignedIds(bazarShownDate()) : [];
    var rows = list.map(function (u) {
      var on = S.kind === 'bazar' ? bazarIdsNow.indexOf(u.id) !== -1 : !!S.selected[u.id];
      var dueBox = '';
      var infoBox = function (attr, w, bg, fg, text) {
        return '<span data-' + attr + '="1" style="width:' + w + 'px;height:16px;flex:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:' + bg + ';border-radius:999px;font-size:10px;color:' + fg + ';white-space:nowrap;overflow:hidden;margin-right:16px">' + text + '</span>';
      };
      var amt = function (n) { return esc(Math.round(n).toLocaleString('en-US')); };
      if (S.kind === 'due') {
        // fix883 (২৩২ নমুনা): বাকির বক্স সবসময় — বাকি থাকলে লাল
        // টাকা, না থাকলে ‘বাকি নেই’ আশ (ব্যালেন্স/অন্যান্য/গ্যাসের মতো)।
        dueBox = dueOf(u) > 0
          ? infoBox('due', 63, '#FEE2E2', '#DC2626', 'বাকি ৳' + amt(dueOf(u)))
          : infoBox('due', 63, '#F3F4F6', '#9CA3AF', 'বাকি নেই');
      } else if (S.kind === 'balance') {
        dueBox = balanceOf(u) > 0
          ? infoBox('balance', 82, '#D1FAE5', '#059669', 'ব্যালেন্স ৳' + amt(balanceOf(u)))
          : infoBox('balance', 82, '#F3F4F6', '#9CA3AF', 'ব্যালেন্স নেই');
      } else if (S.kind === 'other') {
        dueBox = otherOf(u) > 0
          ? infoBox('other', 82, '#DBEAFE', '#2563EB', 'অন্যান্য ৳' + amt(otherOf(u)))
          : infoBox('other', 82, '#F3F4F6', '#9CA3AF', 'অন্যান্য নেই');
      } else if (S.kind === 'gas') {
        dueBox = gasOf(u) > 0
          ? infoBox('gas', 82, '#FFEDD5', '#EA580C', 'গ্যাস ৳' + amt(gasOf(u)))
          : infoBox('gas', 82, '#F3F4F6', '#9CA3AF', 'গ্যাস নেই');
      } else if (S.kind === 'bazar' && bazarAssignedNow.indexOf(u.id) !== -1) {
        var bp = bazarShownDate().split('-').map(Number);
        dueBox = infoBox('bazar', 88, '#FFEDD5', '#EA580C', 'বাজারঃ ' + bn(bp[2]) + ' ' + MONTHS[bp[1] - 1]);
      } else if (S.kind === 'bazar' && !validDateStr(bazarShownDate()) && bazarDayOf(u)) {
        dueBox = infoBox('bazar', 88, '#FFEDD5', '#EA580C', 'বাজারঃ ' + bn(bazarDayOf(u)) + ' ' + MONTHS[new Date().getMonth()]);
      } else if (S.kind === 'settlement') {
        // fix882 (২৩১ নমুনা ক): মূল হিসাবে পরিশোধের বক্স সবসময় —
        // বাকি পরিশোধ লাল, জমা ফেরত সবুজ, না থাকলে ‘পরিশোধ নেই’ আশ।
        // কলে mainAmountOf শুধু বাকি পরিশোধ ধরে, ফেরত হলে নেই বক্স।
        dueBox = mainAmountOf(u) > 0
          ? (settlementSubOf(u) === 'return'
            ? infoBox('settlement', 104, '#D1FAE5', '#059669', 'জমা ফেরত ৳' + amt(mainAmountOf(u)))
            : infoBox('settlement', 104, '#FEE2E2', '#DC2626', 'বাকি পরিশোধ ৳' + amt(mainAmountOf(u))))
          : infoBox('settlement', 104, '#F3F4F6', '#9CA3AF', 'পরিশোধ নেই');
      } else if (S.kind === 'fine') {
        // fix883 (২৩২ নমুনা): জরিমানার বক্স সবসময় — জরিমানা থাকলে
        // লাল টাকা, না থাকলে ‘জরিমানা নেই’ আশ।
        dueBox = fineOf(u) > 0
          ? infoBox('fine', 78, '#FEE2E2', '#DC2626', 'জরিমানা ৳' + amt(fineOf(u)))
          : infoBox('fine', 78, '#F3F4F6', '#9CA3AF', 'জরিমানা নেই');
      } else if (S.kind === 'meeting' && effectiveMeeting()) {
        var mt = effectiveMeeting(), mp = mt.date.split('-').map(Number);
        var mTime = fmtTime(mt.time); if (mt.time.slice(3) === '00') mTime = mTime.slice(0, -3);
        dueBox = infoBox('meeting', 118, '#DBEAFE', '#2563EB',
          'মিটিংঃ ' + bn(mp[2]) + ' ' + MONTHS[mp[1] - 1] + ', ' + mTime + 'টা');
      }
      if (manualMode()) {
        var w = writtenOf(u.id);
        var amtBox = function (sub, label, bg, border, fg) {
          var val = (w && (S.kind !== 'settlement' || w.sub === sub)) ? String(w.amount) : '';
          var locked = S.kind === 'settlement' && w && w.sub !== sub;
          return '<label data-amt-box="' + sub + '" data-bg="' + bg + '" style="display:flex;align-items:center;gap:3px;height:30px;box-sizing:border-box;padding:0 7px;border-radius:9px;flex:none;background:'
            + (locked ? '#F3F4F6' : val ? bg : '#fff') + ';border:1.5px ' + (val ? 'solid ' + border : 'dashed ' + border) + '">'
            + '<span style="font-size:10px;color:' + (locked ? '#9CA3AF' : fg) + ';white-space:nowrap">' + label + ' ৳</span>'
            + (locked
              ? '<span style="font-size:11px;color:#9CA3AF">— 🔒</span>'
              : '<input data-amt="' + esc(u.id) + '" data-sub="' + sub + '" type="text" inputmode="numeric" placeholder="লিখুন" value="' + val + '" style="width:52px;border:0;background:transparent;outline:none;padding:0;font-size:13px;font-weight:800;color:' + fg + '">')
            + '</label>';
        };
        var boxes = S.kind === 'settlement' && S.channel === 'sms'
          ? amtBox('due', 'বাকি', '#FEF2F2', '#FECACA', '#DC2626') + amtBox('return', 'ফেরত', '#ECFDF5', '#A7F3D0', '#059669')
          : S.kind === 'settlement'
            ? amtBox('due', 'বাকি', '#FEF2F2', '#FECACA', '#DC2626')
          : S.kind === 'balance'
            ? amtBox('due', 'ব্যালেন্স', '#ECFDF5', '#A7F3D0', '#059669')
            : S.kind === 'other'
              ? amtBox('due', 'অন্যান্য', '#EFF6FF', '#BFDBFE', '#2563EB')
            : S.kind === 'gas'
              ? amtBox('due', 'গ্যাস', '#FFF7ED', '#FED7AA', '#EA580C')
              : amtBox('due', S.kind === 'fine' ? 'জরিমানা' : 'বাকি', '#FEF2F2', '#FECACA', '#DC2626');
        return '<div data-row="' + esc(u.id) + '" style="width:100%;display:flex;align-items:center;gap:8px;background:'
          + (w ? (S.channel === 'call' ? '#EFF6FF' : '#ECFDF5') : '#fff') + ';border:1.5px solid ' + (w ? C : '#E2E8F0')
          + ';border-radius:16px;padding:6px 10px;box-sizing:border-box;cursor:pointer">'
          + avatar(u)
          + '<span style="flex:1;min-width:0"><span style="display:block;font-weight:800;font-size:13px;color:#111827;line-height:1.35">' + esc(u.name || '') + '</span>'
          + '<span style="display:block;font-size:10px;color:#64748B;margin-top:-2px">রুমঃ ' + esc(roomText(u)) + '</span></span>'
          + boxes
          + '<span data-tick="' + esc(u.id) + '" style="width:22px;height:22px;border-radius:7px;flex:none;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#fff;'
          + (w ? 'background:' + C + ';border:2px solid ' + C : 'background:#fff;border:2px solid #CBD5E1') + '">' + (w ? '✓' : '') + '</span></div>';
      }
      return '<button data-mid="' + esc(u.id) + '" style="width:100%;display:flex;align-items:center;gap:10px;text-align:left;background:'
        + (on ? '#ECFDF5' : '#fff') + ';border:1.5px solid ' + (on ? '#059669' : '#E2E8F0')
        + ';border-radius:16px;padding:6px 10px;box-sizing:border-box;cursor:pointer">'
        + avatar(u)
        + '<span style="flex:1;min-width:0"><span style="display:block;font-weight:800;font-size:13px;color:#111827;line-height:1.35">' + esc(u.name || '') + '</span>'
        + '<span style="display:block;font-size:10px;color:#64748B;margin-top:-2px">রুমঃ ' + esc(roomText(u)) + '</span></span>'
        + dueBox
        + '<span style="width:22px;height:22px;border-radius:7px;flex:none;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#fff;'
        + (on ? 'background:#059669;border:2px solid #059669' : 'background:#fff;border:2px solid #CBD5E1') + '">' + (on ? '✓' : '') + '</span></button>';
    }).join('');
    var chipStyle = 'height:30px;box-sizing:border-box;border-radius:999px;padding:0 4px;font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden';
    var chips = kinds().map(function (k) {
      var on = S.kind === k[0];
      return '<button data-kind="' + k[0] + '" style="' + chipStyle + ';border:1.5px solid ' + (on ? C : '#E2E8F0')
        + ';background:' + (on ? C : '#fff') + ';color:' + (on ? '#fff' : '#334155')
        + ';cursor:pointer">' + k[1] + '</button>';
    }).join('');
    for (var ei = kinds().length; ei < 9; ei++) {
      chips += '<button data-empty="1" style="' + chipStyle + ';border:1.5px solid #E5E7EB;background:#E5E7EB;color:#64748B;cursor:default">ফাঁকা বক্স</button>';
    }
    var whenBtn = function (v, label) {
      var on = S.when === v;
      return '<button data-when="' + v + '" style="flex:1;height:30px;box-sizing:border-box;border:1.5px solid ' + (on ? C : '#E2E8F0')
        + ';background:' + (on ? C : '#fff') + ';color:' + (on ? '#fff' : '#334155')
        + ';border-radius:999px;padding:0 6px;font-size:13px;font-weight:800;cursor:pointer">' + label + '</button>';
    };
    // fix775: মিটিংয়ের বক্সের মতোই — সিলেক্ট না করা/ফাঁকা বক্স
    // লাল, সিলেক্ট হয়ে গেলে অ্যাশ। প্রথমে তারিখ ফাঁকা থাকবে।
    var dtRed = '#FCA5A5', dtAsh = '#D1D5DB';
    var dtDateDone = S.dateSelected && validDateStr(S.date);
    var dtTimeDone = S.timeSelected;
    var dtField = function (flex, label, value, done, icon, input) {
      return '<label style="position:relative;flex:' + flex + ';min-width:0;display:flex;align-items:center;gap:6px;height:42px;background:#fff;border:1.5px solid ' + (done ? dtAsh : dtRed) + ';border-radius:12px;padding:0 10px;box-sizing:border-box">'
        + '<span style="font-size:11px;color:#64748B;flex:none">' + label + '</span>'
        + '<span style="flex:1;min-width:0;text-align:center;font-size:13px;font-weight:800;color:' + (done ? '#111827' : '#94A3B8') + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + value + '</span>'
        + icon + input + '</label>';
    };
    var dtCalIcon = '<svg width="15" height="15" fill="none" stroke="#DC2626" stroke-width="2" viewBox="0 0 24 24" style="flex:none"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
    var dtClockIcon = '<svg width="15" height="15" fill="none" stroke="' + (dtTimeDone ? '#64748B' : '#DC2626') + '" stroke-width="2" viewBox="0 0 24 24" style="flex:none"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
    var dtOverlay = function (id, type, value, min) {
      return '<input id="' + id + '" type="' + type + '" value="' + esc(value) + '"'
        + (min ? ' min="' + min + '"' : '')
        + ' style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0;margin:0">';
    };
    var dateTime = S.when === 'schedule'
      ? '<div style="display:flex;gap:8px;margin-top:10px">'
        + dtField('1.25', 'তারিখ', dtDateDone ? esc(fmtDate(S.date)) : 'তারিখ সিলেক্ট করুন', dtDateDone, dtCalIcon,
            dtOverlay('manualDate', 'date', dtDateDone ? S.date : '', todayStr()))
        + dtField('.85', 'সময়', esc(fmtTime(S.time)), dtTimeDone, dtClockIcon,
            dtOverlay('manualTime', 'time', dtTimeDone ? S.time : '', S.date === todayStr() ? minTimeToday() : ''))
        + '</div>'
        + '<div style="font-size:12px;color:#475569;margin-top:8px;line-height:1.6">তারিখে ক্লিক করলে ক্যালেন্ডার আসবে, সময়ে ক্লিক করলে ঘড়ি আসবে। ওই তারিখ-সময়ে '
        + (S.channel === 'call' ? 'কল' : 'SMS') + ' নিজে থেকে যাবে।</div>'
      : '';
    var sourcePill =
      '<div style="max-width:340px;margin:0 auto;background:#fff;border:1px solid #CBD5E1;border-radius:999px;padding:3px;display:flex;box-sizing:border-box">'
      + [['main', 'মূল হিসাব থেকে', '#EAB308', '#111827'], ['manual', 'ম্যানুয়াল হিসাব', '#DC2626', '#fff']].map(function (t) {
          var on = S.source === t[0];
          return '<button data-source="' + t[0] + '" style="flex:1;height:30px;border:none;border-radius:999px;font-size:11px;cursor:' + (S.lockSource ? 'default' : 'pointer') + ';'
            + (on ? 'background:' + t[2] + ';color:' + t[3] : 'background:transparent;color:#111827')
            + '">' + t[1] + '</button>';
        }).join('')
      + '</div>';
    var headingBox =
      '<div style="background:#fff;margin:-14px -14px 0;overflow:hidden;border-bottom:1px solid #E2E8F0">'
      + '<div style="background:' + C + ';color:#fff;padding:13px 16px">'
      + '<div style="display:flex;align-items:center;gap:10px">'
      + '<button id="manualBack" type="button" aria-label="হোমে ফিরুন" style="background:none;border:none;color:#fff;font-size:19px;font-weight:800;cursor:pointer;padding:0 2px">←</button>'
      + '<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:8px">'
      + '<svg width="20" height="20" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" style="display:block;flex:none"><path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>'
      + '<span style="font-weight:800;font-size:19px;line-height:1.25">ADMIN SMS &amp; CALL</span></div>'
      + '<div style="font-size:11.5px;color:#fff;opacity:.85;padding-left:28px">' + (S.senderRole === 'sub' ? 'সাব-অ্যাডমিন' : 'শুধুমাত্র মেইন অ্যাডমিন') + '</div></div>'
      + '<span style="background:#fff;color:#111827;border-radius:999px;padding:4px 10px;font-size:10px;white-space:nowrap;flex:none">'
      + (S.channel === 'call' ? 'কল' : 'SMS') + '-' + (S.source === 'manual' ? 'ম্যানুয়াল হিসাব' : 'মূল হিসাব থেকে') + '</span>'
      + '</div></div>'
      + '<div style="padding:14px">' + sourcePill + '</div>'
      + '</div>';
    var channelPill =
      '<div style="max-width:340px;margin:14px auto 0;background:#fff;border:1px solid #CBD5E1;border-radius:999px;padding:3px;display:flex;box-sizing:border-box">'
      + ['sms', 'call'].map(function (t) {
          var on = S.channel === t;
          return '<button data-channel="' + t + '" style="flex:1;height:30px;border:none;border-radius:999px;font-size:13px;font-weight:800;cursor:pointer;'
            + (on ? 'background:' + (t === 'sms' ? '#059669' : '#2563EB') + ';color:#fff' : 'background:transparent;color:#64748B')
            + '">' + (t === 'sms' ? 'SMS' : 'কল') + '</button>';
        }).join('')
      + '</div>';
    var circleBg = S.channel === 'call' ? '#DBEAFE' : '#D1FAE5';
    var circleFg = S.channel === 'call' ? '#1D4ED8' : '#047857';
    var sectionBox = function (num, title, inner, mt, borderColor) {
      return '<div style="background:#fff;border:' + (borderColor ? '1.5px solid ' + borderColor : '1px solid #E2E8F0') + ';border-radius:20px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06);margin-top:' + mt + 'px">'
        + '<div style="background:#E5E7EB;display:flex;align-items:center;gap:8px;padding:12px 14px">'
        + '<span style="width:20px;height:20px;border-radius:9999px;background:' + circleBg + ';color:' + circleFg + ';display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;flex:none">' + num + '</span>'
        + '<span style="font-weight:800;font-size:15px;color:#111827">' + title + '</span></div>'
        + '<div style="padding:14px">' + inner + '</div></div>';
    };
    var allOn = list.length > 0 && list.every(function (u) {
      return S.kind === 'bazar' ? bazarIdsNow.indexOf(u.id) !== -1 : S.selected[u.id];
    });
    var selRow = function (id, label, bg, border, fg, on, disabled, noCheck) {
      return '<button id="' + id + '"' + (disabled ? ' data-disabled="1"' : '') + ' style="width:100%;height:30px;display:flex;align-items:center;gap:10px;text-align:left;background:' + bg
        + ';border:1px solid ' + border + ';border-radius:12px;padding:0 10px;box-sizing:border-box;cursor:' + (disabled ? 'default' : 'pointer') + ';margin-top:8px">'
        + '<span style="flex:1;min-width:0;font-size:13px;color:' + fg + '">✓ ' + label + '</span>'
        + '<span style="width:18px;height:18px;border-radius:6px;flex:none;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#fff;'
        + (disabled ? 'background:#E5E7EB;border:2px solid #D1D5DB'
          : on ? 'background:#059669;border:2px solid #059669' : 'background:#fff;border:2px solid #CBD5E1') + '">' + (on && !disabled ? '✓' : '') + '</span></button>';
    };
    var dueList = S.kind === 'bazar' && validDateStr(bazarShownDate())
      ? list.filter(function (u) { return bazarAssignedNow.indexOf(u.id) !== -1; })
      : list.filter(kindMatch);
    var dueOn = dueList.length > 0 && dueList.every(function (u) {
      return S.kind === 'bazar' ? bazarIdsNow.indexOf(u.id) !== -1 : S.selected[u.id];
    });
    var kindBtn = {
      due: ['সকল বকেয়া মেম্বার', '#FEF2F2', '#FECACA', '#F87878'],
      bazar: ['সকল বাজার মেম্বার', '#FFF7ED', '#FED7AA', '#F59E0B'],
      settlement: ['সকল পরিশোধ মেম্বার', '#ECFDF5', '#A7F3D0', '#3ED59E'],
      fine: ['সকল জরিমানা মেম্বার', '#FEF2F2', '#FECACA', '#F87878'],
      balance: ['সকল ব্যালেন্স মেম্বার', '#ECFDF5', '#A7F3D0', '#3ED59E'],
      other: ['সকল অন্যান্য মেম্বার', '#EFF6FF', '#BFDBFE', '#60A5FA'],
      gas: ['সকল গ্যাস মেম্বার', '#FFF7ED', '#FED7AA', '#FB923C']
    }[S.kind];
    var secondRow = kindBtn
      ? selRow('manualAllDue', kindBtn[0], kindBtn[1], kindBtn[2], kindBtn[3], dueOn)
      : selRow('manualAllDue', S.kind === 'meeting' ? 'সকল মিটিং মেম্বার' : S.kind === 'fixed' ? 'সকল ফিক্সড মিল মেম্বার' : 'বর্তমান বক্স ফাঁকা',
          '#F3F4F6', '#D1D5DB', '#9CA3AF', false, true, true);
    // fix769 (৩২ নম্বর নমুনা): মিটিংয়ের SMS/কলে মাঝখানে
    // ২ নম্বর বক্স — ডেট সিলেক্ট, বার অটোমেটিক; মূল হিসাবে
    // সময়/স্থান অটোমেটিক, ম্যানুয়ালে নিজে দেওয়া যায়।
    var meetingBox = '';
    if (S.kind === 'meeting') {
      var emBox = effectiveMeeting();
      var manualMeeting = S.source === 'manual';
      // fix770 (৩৪ নম্বর নমুনা): ম্যানুয়ালে সিলেক্ট না করা/ফাঁকা
      // বক্স লাল, সিলেক্ট হয়ে গেলে বারের মতো অ্যাশ। মূল হিসাবে
      // হিসাব থেকে আসা মান সিলেক্ট করা ধরে অ্যাশই থাকবে।
      var redBorder = '#FCA5A5', ashBorder = '#D1D5DB';
      var shownDate = manualMeeting ? S.manualMeetingDate : S.meetingDate;
      var dateDone = validDateStr(shownDate);
      var timeDone = manualMeeting ? S.manualMeetingTimeSelected : !!emBox;
      var placeDone = manualMeeting ? !!String(S.manualMeetingPlace || '').trim() : !!(emBox && emBox.place);
      var field = function (flex, label, value, border, extra, muted) {
        return '<label style="position:relative;flex:' + flex + ';min-width:0;display:flex;align-items:center;gap:6px;height:42px;background:#fff;border:1.5px solid ' + border + ';border-radius:12px;padding:0 10px;box-sizing:border-box">'
          + '<span style="font-size:11px;color:#64748B;flex:none">' + label + '</span>'
          + '<span style="flex:1;min-width:0;text-align:center;font-size:13px;font-weight:800;color:' + (muted ? '#94A3B8' : '#111827') + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + value + '</span>'
          + (extra || '') + '</label>';
      };
      var calIcon = '<svg width="15" height="15" fill="none" stroke="#DC2626" stroke-width="2" viewBox="0 0 24 24" style="flex:none"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
      var clockIcon = '<svg width="15" height="15" fill="none" stroke="#64748B" stroke-width="2" viewBox="0 0 24 24" style="flex:none"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
      var pinIcon = '<svg width="15" height="15" fill="#DC2626" viewBox="0 0 24 24" style="flex:none"><path d="M12 22s7-6.1 7-12a7 7 0 10-14 0c0 5.9 7 12 7 12z"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg>';
      var pencilIcon = function (done) {
        return '<svg width="13" height="13" fill="none" stroke="' + (done ? '#94A3B8' : '#DC2626') + '" stroke-width="2" viewBox="0 0 24 24" style="flex:none"><path d="M17 3a2.8 2.8 0 114 4L8 20l-5 1 1-5L17 3z"/></svg>';
      };
      var overlayInput = function (id, type, value, min) {
        return '<input id="' + id + '" type="' + type + '" value="' + esc(value) + '"'
          + (min ? ' min="' + min + '"' : '')
          + ' style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0;margin:0">';
      };
      var dateField = field('1.25', 'তারিখ',
        dateDone ? esc(fmtDate(shownDate)) : 'তারিখ সিলেক্ট করুন',
        dateDone ? ashBorder : redBorder,
        calIcon + overlayInput('manualMeetingDate', 'date', shownDate, todayStr()), !dateDone);
      var weekdayField = field('.85', 'বার', dateDone ? esc(weekdayOf(shownDate)) : '—', ashBorder, '', !dateDone);
      var timeValue = emBox ? fmtTime(emBox.time) : 'সেট করা নেই';
      var timeField = manualMeeting
        ? field('.9', 'সময়', esc(fmtTime(S.manualMeetingTime)), timeDone ? ashBorder : redBorder,
            pencilIcon(timeDone) + overlayInput('manualMeetingTime', 'time', timeDone ? S.manualMeetingTime : '', ''))
        : field('.9', 'সময়', esc(timeValue), ashBorder, clockIcon);
      var placeField = manualMeeting
        ? '<label id="manualMeetingPlaceBox" style="position:relative;flex:1.1;min-width:0;display:flex;align-items:center;gap:6px;height:42px;background:#fff;border:1.5px solid ' + (placeDone ? ashBorder : redBorder) + ';border-radius:12px;padding:0 10px;box-sizing:border-box">'
          + '<span style="font-size:11px;color:#64748B;flex:none">স্থান</span>'
          + '<input id="manualMeetingPlace" type="text" maxlength="120" placeholder="স্থান লিখুন" value="' + esc(S.manualMeetingPlace || '') + '" style="flex:1;min-width:0;border:0;background:transparent;outline:none;padding:0;text-align:center;font-size:13px;font-weight:800;color:#111827">'
          + '<span id="manualMeetingPlaceIcon" style="display:flex;flex:none">' + pencilIcon(placeDone) + '</span></label>'
        : field('1.1', 'স্থান', esc(emBox && emBox.place ? emBox.place : 'সেট করা নেই'), ashBorder, pinIcon);
      meetingBox = sectionBox('২', 'ডেট, বার, সময় ও স্থান',
        '<div style="display:flex;gap:8px">' + dateField + weekdayField + '</div>'
        + '<div style="display:flex;gap:8px;margin-top:8px">' + timeField + placeField + '</div>'
        + '<div style="font-size:12px;color:#475569;margin-top:10px;line-height:1.6">তারিখ সিলেক্ট করলেই পাশে বার নিজে নিজে চলে আসবে। '
        + (manualMeeting
          ? 'মিটিংয়ের সময় ও স্থান নিজে সিলেক্ট/লিখে দিতে পারবেন।'
          : 'মিটিংয়ের সময় ও স্থান হিসাব থেকে নিজে নিজে চলে আসবে।')
        + '</div>', 28, C);
    }
    // fix771 (৩৮ নম্বর নমুনা): ফিক্সড মিলের SMS/কলে মাঝখানে
    // ২ নম্বর বক্স, মিটিংয়ের বক্সের মতোই ডিজাইন ও কালার।
    var fixedBox = '';
    if (S.kind === 'fixed') {
      var efBox = effectiveFixed();
      var manualFixed = S.source === 'manual';
      var fRed = '#FCA5A5', fAsh = '#D1D5DB';
      var fShownDate = manualFixed ? S.manualFixedDate : S.fixedDate;
      var fUp = manualFixed ? [] : upcomingFixed();
      var fDateDone = validDateStr(fShownDate);
      var fSlots = manualFixed ? S.manualFixedSlots : (efBox ? efBox.slots : []);
      var fField = function (flex, label, value, border, extra, muted) {
        return '<label style="position:relative;flex:' + flex + ';min-width:0;display:flex;align-items:center;gap:6px;height:42px;background:#fff;border:1.5px solid ' + border + ';border-radius:12px;padding:0 10px;box-sizing:border-box">'
          + '<span style="font-size:11px;color:#64748B;flex:none">' + label + '</span>'
          + '<span style="flex:1;min-width:0;text-align:center;font-size:13px;font-weight:800;color:' + (muted ? '#94A3B8' : '#111827') + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + value + '</span>'
          + (extra || '') + '</label>';
      };
      var fCalIcon = '<svg width="15" height="15" fill="none" stroke="#DC2626" stroke-width="2" viewBox="0 0 24 24" style="flex:none"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
      var fDateExtra = fCalIcon;
      if (manualFixed) {
        fDateExtra += '<input id="manualFixedDate" type="date" value="' + esc(fShownDate) + '" min="' + todayStr()
          + '" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0;margin:0">';
      } else if (fUp.length > 1) {
        // একাধিক আসন্ন তারিখ: শুধু সেগুলো থেকেই সিলেক্ট করা যাবে।
        fDateExtra += '<select id="manualFixedDate" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0;margin:0">'
          + fUp.map(function (x) {
              return '<option value="' + x.date + '"' + (x.date === fShownDate ? ' selected' : '') + '>'
                + esc(fmtDate(x.date)) + ' (' + esc(weekdayOf(x.date)) + ')</option>';
            }).join('')
          + '</select>';
      }
      var fDateField = fField('1.25', 'তারিখ',
        fDateDone ? esc(fmtDate(fShownDate)) : (manualFixed ? 'তারিখ সিলেক্ট করুন' : 'সেট করা নেই'),
        fDateDone ? fAsh : fRed,
        fDateExtra,
        !fDateDone);
      var fWeekdayField = fField('.85', 'বার', fDateDone ? esc(weekdayOf(fShownDate)) : '—', fAsh, '', !fDateDone);
      var slotBtns = FIXED_SLOTS.map(function (x) {
        var on = fSlots.indexOf(x[0]) !== -1;
        // ম্যানুয়ালে কোনো বেলাই সিলেক্ট না থাকলে তিনটাই লাল;
        // একটা সিলেক্ট হয়ে গেলে বাকিগুলো অ্যাশ (৩৮ নমুনা)।
        var border = !fSlots.length ? fRed : fAsh;
        return '<button data-fixed-slot="' + x[0] + '" style="flex:1;height:42px;box-sizing:border-box;background:#fff;border:1.5px solid ' + border
          + ';border-radius:12px;padding:0;font-size:13px;font-weight:800;color:#111827;cursor:' + (manualFixed ? 'pointer' : 'default') + '">'
          + (on ? '<span style="color:#059669">✓ </span>' : '') + x[1] + '</button>';
      }).join('');
      fixedBox = sectionBox('২', 'ডেট, বার ও বেলা',
        '<div style="display:flex;gap:8px">' + fDateField + fWeekdayField + '</div>'
        + '<div style="display:flex;gap:8px;margin-top:8px">' + slotBtns + '</div>'
        + '<div style="font-size:12px;color:#475569;margin-top:10px;line-height:1.6">'
        + (manualFixed
          ? 'তারিখ সিলেক্ট করলেই পাশে বার নিজে নিজে চলে আসবে। ফিক্সড মিলের বেলা নিজে সিলেক্ট করে দিতে পারবেন।'
          : fUp.length > 1
            ? 'আসন্ন ফিক্সড মিলের তারিখগুলো থেকে সিলেক্ট করুন। পার হয়ে যাওয়া তারিখ এখানে আসবে না।'
            : fUp.length === 1
              ? 'ফিক্সড মিলের তারিখ ও বেলা হিসাব থেকে নিজে নিজে চলে এসেছে।'
              : 'আসন্ন ফিক্সড মিল ডেট সেট করা নেই। আগে মিটিং ও ফিক্সড ডেট থেকে সেট করুন।')
        + '</div>', 28, C);
    }
    // fix773 (৪৩ নম্বর নমুনা): বাজার ডেটের SMS/কলে মাঝখানে
    // ২ নম্বর বক্স, মিটিংয়ের বক্সের মতোই ডিজাইন ও কালার।
    // মেম্বার বক্স একটাই লম্বা বক্স — ১-২ জনের নাম পাশাপাশি
    // এক লাইনে, ৩-৪ জনে বক্স অটোমেটিক বড় হবে (৪২ নমুনা)।
    var bazarBox = '';
    if (S.kind === 'bazar') {
      var manualBazar = S.source === 'manual';
      var bRed = '#FCA5A5', bAsh = '#D1D5DB';
      var bShownDate = bazarShownDate();
      var bDateDone = validDateStr(bShownDate);
      var bIds = bazarShownIds();
      var bMembers = membersAll().filter(function (u) { return bIds.indexOf(u.id) !== -1; });
      var bField = function (flex, label, value, border, extra, muted) {
        return '<label style="position:relative;flex:' + flex + ';min-width:0;display:flex;align-items:center;gap:6px;height:42px;background:#fff;border:1.5px solid ' + border + ';border-radius:12px;padding:0 10px;box-sizing:border-box">'
          + '<span style="font-size:11px;color:#64748B;flex:none">' + label + '</span>'
          + '<span style="flex:1;min-width:0;text-align:center;font-size:13px;font-weight:800;color:' + (muted ? '#94A3B8' : '#111827') + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + value + '</span>'
          + (extra || '') + '</label>';
      };
      var bCalIcon = '<svg width="15" height="15" fill="none" stroke="#DC2626" stroke-width="2" viewBox="0 0 24 24" style="flex:none"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
      var bPencil = '<svg width="13" height="13" fill="none" stroke="' + (bMembers.length ? '#94A3B8' : '#DC2626') + '" stroke-width="2" viewBox="0 0 24 24" style="flex:none"><path d="M17 3a2.8 2.8 0 114 4L8 20l-5 1 1-5L17 3z"/></svg>';
      var bDateField = bField('1.25', 'তারিখ',
        bDateDone ? esc(fmtDate(bShownDate)) : 'তারিখ সিলেক্ট করুন',
        bDateDone ? bAsh : bRed,
        bCalIcon + '<input id="manualBazarDate" type="date" value="' + esc(bShownDate) + '" min="' + todayStr()
          + '" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0;margin:0">',
        !bDateDone);
      var bWeekdayField = bField('.85', 'বার', bDateDone ? esc(weekdayOf(bShownDate)) : '—', bAsh, '', !bDateDone);
      var bNames = bMembers.map(function (u) {
        return '<span style="flex:0 0 calc(50% - 4px);min-width:0;font-size:13px;font-weight:800;color:#111827;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'
          + '<span style="color:#059669">✓ </span>' + esc(u.name || '') + ' • রুম ' + esc(roomText(u)) + '</span>';
      }).join('');
      var bMemberBox = '<button id="manualBazarMembers" style="width:100%;min-height:42px;box-sizing:border-box;background:#fff;border:1.5px solid '
        + (bMembers.length ? bAsh : bRed) + ';border-radius:12px;padding:9px 10px;cursor:pointer;text-align:left">'
        + (bMembers.length
          ? '<span style="display:flex;flex-wrap:wrap;gap:6px 8px">' + bNames + '</span>'
          : '<span style="display:flex;align-items:center;gap:6px"><span style="flex:1;min-width:0;font-size:13px;font-weight:800;color:#94A3B8">মেম্বার সিলেক্ট করুন</span>' + bPencil + '</span>')
        + '</button>';
      bazarBox = sectionBox('২', 'ডেট, বার ও মেম্বার',
        '<div style="display:flex;gap:8px">' + bDateField + bWeekdayField + '</div>'
        + '<div style="font-size:11px;color:#64748B;margin:10px 0 6px">মেম্বার সিলেক্ট'
        + (bMembers.length ? ' (' + bn(bMembers.length) + ' জন)' : '') + '</div>'
        + bMemberBox
        + '<div style="font-size:12px;color:#475569;margin-top:10px;line-height:1.6">তারিখ সিলেক্ট করলেই পাশে বার নিজে নিজে আসবে। '
        + (manualBazar
          ? 'মেম্বার বক্সে ক্লিক করলে মেম্বারের তালিকা আসবে — একজন বা একাধিক সিলেক্ট করা যাবে।'
          : 'ওই তারিখের বাজারকারীরা হিসাব থেকে নিজে নিজে সিলেক্ট হয়ে আসবে।')
        + '</div>', 28, C);
    }
    // fix879 (২২৮ নমুনা খ): হিসাবের ৬ ধরনে আলাদা ২ নম্বর
    // বক্সে পাশাপাশি দুই বক্স — বামে বড় বক্সে মাস, ডানে
    // ছোট বক্সে সাল, লেবেল বক্সের ভিতরে ছোট করে। তারিখের
    // বক্স তখন ৩ নম্বর। ভবিষ্যৎ মাস সিলেক্ট করা যাবে না।
    var hisabMonthBox = '';
    if (isHisabKind()) {
      var hm = effHisabMonth();
      var hmYear = hm.slice(0, 4), hmMon = hm.slice(5, 7);
      var hmName = MONTHS[Number(hmMon) - 1];
      var curY = curYm().slice(0, 4), curM = curYm().slice(5, 7);
      var selBg = S.channel === 'call' ? '#EFF6FF' : '#ECFDF5';
      var selFg = S.channel === 'call' ? '#1E40AF' : '#065F46';
      var hmSelect = function (id, label, padLeft, optionsHtml) {
        return '<span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:11px;font-weight:700;color:' + C + ';pointer-events:none">' + label + '</span>'
          + '<select id="' + id + '" style="width:100%;height:38px;box-sizing:border-box;border:1.5px solid ' + C + ';border-radius:12px;background:' + selBg
          + ';padding:0 30px 0 ' + padLeft + 'px;font-size:13.5px;font-weight:800;color:' + selFg
          + ';appearance:none;-webkit-appearance:none;outline:none;cursor:pointer">'
          + optionsHtml + '</select>'
          + '<span style="position:absolute;right:11px;top:50%;transform:translateY(-50%);font-size:12px;font-weight:800;color:' + selFg + ';pointer-events:none">▾</span>';
      };
      var monthOpts = MONTHS.map(function (name, i) {
        var mm = pad2(i + 1);
        var future = hmYear === curY && mm > curM;
        return '<option value="' + mm + '"' + (mm === hmMon ? ' selected' : '') + (future ? ' disabled' : '') + '>'
          + esc(name) + '</option>';
      }).join('');
      var yearOpts = hisabYearOptions().map(function (y) {
        return '<option value="' + y + '"' + (y === hmYear ? ' selected' : '') + '>' + y + '</option>';
      }).join('');
      hisabMonthBox = sectionBox('২', 'হিসাবের মাস সিলেক্ট করুন',
        '<div style="display:flex;gap:8px">'
        + '<div style="position:relative;flex:1.55;min-width:0">' + hmSelect('manualHisabMonthOnly', 'মাস', 42, monthOpts) + '</div>'
        + '<div style="position:relative;flex:1;min-width:0">' + hmSelect('manualHisabYear', 'সাল', 38, yearOpts) + '</div>'
        + '</div>'
        + '<div style="font-size:11.5px;color:#475569;margin-top:8px;line-height:1.6">'
        + hmName + ' সিলেক্ট করলে ' + hmName + ' মাসের হিসাবই '
        + (S.channel === 'call' ? 'কলে' : 'SMS-এ') + ' যাবে।</div>', 28);
    }
    var mainHtml =
      '<div style="max-width:440px;margin:0 auto;padding:14px 14px 30px;box-sizing:border-box">'
      + headingBox
      + channelPill
      + sectionBox('১', (S.channel === 'call' ? 'কলের' : 'SMS-এর') + ' ধরন সিলেক্ট করুন',
          '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">' + chips + '</div>', 14)
      + hisabMonthBox
      + meetingBox
      + fixedBox
      + bazarBox
      + sectionBox((S.kind === 'meeting' || S.kind === 'fixed' || S.kind === 'bazar' || hisabMonthBox) ? '৩' : '২', 'তারিখ ও সময় সিলেক্ট করুন',
          '<div style="display:flex;gap:8px">' + whenBtn('now', 'এখনই পাঠান') + whenBtn('schedule', 'তারিখ-সময় সিলেক্ট করুন') + '</div>'
          + dateTime
          + (S.channel === 'call' ? '<div style="font-size:12px;color:#475569;margin-top:10px;line-height:1.6">কল না ধরলে বা কাটছেন হলে ১০ মিনিট পরে আবার একবার কল যাবে।</div>' : ''), 28)
      + (S.kind === 'bazar'
        ? '<button id="manualSend" style="display:block;width:260px;max-width:100%;height:48px;box-sizing:border-box;margin:28px auto 0;background:' + C + ';color:#fff;border:0;border-radius:999px;padding:0;font-size:13px;font-weight:800;cursor:pointer;opacity:' + (S.busy ? '.6' : '1') + '">'
          + (S.channel === 'call' ? 'কল' : 'SMS') + (S.when === 'schedule' ? ' সিডিউল করুন' : ' পাঠান')
          + (selCount ? ' (' + bn(selCount) + ' জন)' : '') + '</button>'
        : '<button id="manualPickMembers" style="display:block;width:260px;max-width:100%;height:48px;box-sizing:border-box;margin:28px auto 0;background:' + C + ';color:#fff;border:0;border-radius:999px;padding:0;font-size:13px;font-weight:800;cursor:pointer">মেম্বার সিলেক্ট করো</button>')
      + '<div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:14px;padding:10px 12px;font-size:12px;color:#92400E;line-height:1.7;margin-top:16px">⚠ '
      + (S.kind === 'bazar'
        ? (S.source === 'manual' && !selCount
          ? 'ম্যানুয়াল হিসাবে তারিখ ও মেম্বার নিজে সিলেক্ট করে দিতে পারবেন। লেখা তথ্য মূল হিসাবের সাথে যোগ-বিয়োগ হবে না।'
          : 'পরে আর মেম্বার সিলেক্ট করতে হবে না। উপরে যাদের সিলেক্ট করা হয়েছে, শুধু তাদের কাছেই ' + (S.channel === 'call' ? 'কল' : 'SMS') + ' যাবে।')
        : S.kind === 'fixed'
        ? (S.source === 'manual'
          ? 'ম্যানুয়াল হিসাবে তারিখ ও বেলা নিজে দিতে পারবেন। লেখা তথ্য মূল হিসাবের সাথে যোগ-বিয়োগ হবে না।'
          : 'মূল হিসাব থেকে সিলেক্ট করলে বার, তারিখ ও বেলা হিসাব থেকে নিজে নিজে আসবে, লিখতে হবে না।')
        : S.kind === 'meeting'
        ? (S.source === 'manual'
          ? 'ম্যানুয়াল হিসাবে তারিখ, সময় ও স্থান নিজে দিতে পারবেন। লেখা তথ্য মূল হিসাবের সাথে যোগ-বিয়োগ হবে না।'
          : 'মূল হিসাব থেকে সিলেক্ট করলে বার, সময় ও স্থান হিসাব থেকে নিজে নিজে আসবে, লিখতে হবে না।')
        : S.source === 'manual'
        ? 'ম্যানুয়াল হিসাব সিলেক্ট করলে মেম্বারদের বক্সে নিজে টাকা লিখে ' + (S.channel === 'call' ? 'কল পাঠানো' : 'SMS পাঠানো') + ' যাবে। লেখা টাকা মূল হিসাবের সাথে যোগ-বিয়োগ হবে না, শুধু এই ' + (S.channel === 'call' ? 'কলের' : 'SMS-এর') + ' জন্যই যাবে।'
        : 'মূল হিসাব থেকে সিলেক্ট করলে এখনকার মতোই চলবে — বাকি / ব্যালেন্স / জরিমানা / অন্যান্য / গ্যাস / পরিশোধের টাকা মূল হিসাব থেকে নিজে নিজে যাবে, টাকা লিখতে হবে না।')
      + '</div>'
      + '</div>';
    var membersHtml =
      '<div style="max-width:440px;margin:0 auto;padding:14px 14px 30px;box-sizing:border-box">'
      + '<button id="manualMembersBack" style="background:#1E293B;color:#fff;border:0;border-radius:999px;padding:8px 16px;font-size:12px;font-weight:800;cursor:pointer">← ফিরুন</button>'
      + '<div style="background:#fff;border:1px solid #E2E8F0;border-radius:20px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06);margin-top:14px">'
      + '<div style="background:#CCFBF1;display:flex;align-items:center;gap:8px;font-size:20px;font-weight:800;color:#111827;padding:12px 14px"><span style="color:#2563EB">➤</span>মেম্বার সিলেক্ট করুন</div>'
      + '<div style="padding:14px">'
      + '<input id="manualSearch" type="text" placeholder="নাম / রুম / সিরিয়াল দিয়ে খুঁজুন" value="' + esc(S.search) + '" style="width:100%;height:30px;box-sizing:border-box;border:1.5px solid #E2E8F0;border-radius:999px;padding:0 14px;font-size:13px;outline:none">'
      + '<div style="display:flex;justify-content:flex-end;align-items:center;margin-top:10px">'
      + '<span style="color:#047857;font-size:13px;font-weight:800">সিলেক্ট হয়েছে ' + bn(selCount) + ' জন</span></div>'
      + selRow('manualAll', 'সকল মেম্বার সিলেক্ট', '#ECFDF5', '#A7F3D0', '#3ED59E', allOn)
      + secondRow
      + '<div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">' + (rows || '<div style="text-align:center;font-size:13px;color:#64748B;padding:14px">কোনো মেম্বার পাওয়া যায়নি।</div>') + '</div>'
      + (S.kind === 'bazar' ? ''
        : '<div style="font-weight:800;font-size:15px;color:#111827;margin:18px 0 8px">৪. পাঠানোর আগে দেখুন</div>'
          + '<div style="border:1.5px dashed #CBD5E1;border-radius:14px;padding:12px;font-size:13px;color:#1E293B;line-height:1.7">' + esc(previewText()) + '</div>')
      + '</div></div>'
      + (S.kind === 'bazar'
        ? '<button id="manualBazarDone" style="display:block;width:260px;max-width:100%;height:48px;box-sizing:border-box;margin:28px auto 0;background:' + C + ';color:#fff;border:0;border-radius:999px;padding:0;font-size:13px;font-weight:800;cursor:pointer">ঠিক আছে (' + bn(selCount) + ' জন)</button>'
        : '<button id="manualConfirmPage" style="display:block;width:260px;max-width:100%;height:48px;box-sizing:border-box;margin:28px auto 0;background:' + C + ';color:#fff;border:0;border-radius:999px;padding:0;font-size:13px;font-weight:800;cursor:pointer">কনফার্ম করুন (' + bn(selCount) + ' জন)</button>')
      + '</div>';
    var writtenCount = writtenIds().length;
    // fix777: উপরের সবার বক্স — প্রস্থ ভিতরের বক্সের সমান
    // (render-এর পর মেপে বসানো হয়), উচ্চতা ২৪ (ভিতরে ৩০)।
    var commonBoxes = commonSpecs().map(function (spec) {
      var val = commonAmountOf(spec.sub);
      return '<label data-common-box="' + spec.sub + '" data-bg="' + spec.bg + '" style="display:flex;align-items:center;gap:' + (spec.compact ? 2 : 3) + 'px;width:' + spec.width + 'px;height:24px;box-sizing:border-box;padding:0 ' + (spec.compact ? 5 : 7) + 'px;border-radius:9px;flex:none;background:'
        + (val ? spec.bg : '#fff') + ';border:1.5px ' + (val ? 'solid ' + spec.border : 'dashed ' + spec.border) + '">'
        + '<span style="font-size:' + (spec.compact ? 9 : 10) + 'px;color:' + spec.fg + ';white-space:nowrap">' + spec.label + (spec.compact ? '' : ' ৳') + '</span>'
        + '<input data-common-amt="' + spec.sub + '" type="text" inputmode="numeric" placeholder="লিখুন" value="' + (val || '') + '" style="flex:1;min-width:0;width:0;border:0;background:transparent;outline:none;padding:0;font-size:' + (spec.compact ? 12 : 13) + 'px;font-weight:800;color:' + spec.fg + '">'
        + '</label>';
    }).join('');
    var manualMembersHtml =
      '<div style="max-width:440px;margin:0 auto;padding:14px 14px 30px;box-sizing:border-box">'
      + headingBox
      + '<button id="manualMembersBack" style="background:#1E293B;color:#fff;border:0;border-radius:999px;padding:8px 16px;font-size:12px;font-weight:800;cursor:pointer;margin-top:14px">← ফিরুন</button>'
      + '<div style="background:#fff;border:1px solid #E2E8F0;border-radius:20px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06);margin-top:14px">'
      + '<div style="background:#E5E7EB;display:flex;align-items:center;gap:8px;padding:12px 14px">'
      + '<span style="font-weight:800;font-size:15px;color:#111827">মেম্বারদের বক্সে টাকা লিখুন</span></div>'
      + '<div style="padding:14px">'
      + '<input id="manualSearch" type="text" placeholder="নাম / রুম / সিরিয়াল দিয়ে খুঁজুন" value="' + esc(S.search) + '" style="width:100%;height:30px;box-sizing:border-box;border:1.5px solid #E2E8F0;border-radius:999px;padding:0 14px;font-size:13px;outline:none">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px">'
      + '<span style="display:flex;gap:8px;flex:none">' + commonBoxes + '</span>'
      + '<span id="manualWrittenCount" style="color:' + C + ';font-size:12px;font-weight:800;text-align:right">টাকা লেখা হয়েছে ' + bn(writtenCount) + ' জনের</span></div>'
      + '<div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">' + (rows || '<div style="text-align:center;font-size:13px;color:#64748B;padding:14px">কোনো মেম্বার পাওয়া যায়নি।</div>') + '</div>'
      + '<div style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:14px;padding:10px 12px;font-size:12px;color:#92400E;line-height:1.7;margin-top:14px">⚠ '
      + (S.kind === 'settlement' && S.channel === 'sms'
        ? 'একজন মেম্বারের যেকোনো একটা বক্সেই টাকা লেখা যাবে, একটাতে লিখলে অন্যটাতে লেখা যাবে না। যার বক্সে টাকা লেখা হবে, শুধু তার কাছেই ওই টাকার ' + (S.channel === 'call' ? 'কল' : 'SMS') + ' যাবে। যার বক্স ফাঁকা থাকবে, তার কাছে যাবে না। লেখা টাকা মূল হিসাবের সাথে যোগ-বিয়োগ হবে না।'
        : 'যার বক্সে টাকা লেখা হবে, শুধু তার কাছেই ওই টাকার ' + (S.channel === 'call' ? 'কল' : 'SMS') + ' যাবে। যার বক্স ফাঁকা থাকবে, তার কাছে যাবে না। লেখা টাকা মূল হিসাবের সাথে যোগ-বিয়োগ হবে না, শুধু এই ' + (S.channel === 'call' ? 'কলের' : 'SMS-এর') + ' জন্যই যাবে।')
      + '</div></div></div>'
      + '<button id="manualConfirmPage" style="display:block;width:260px;max-width:100%;height:48px;box-sizing:border-box;margin:28px auto 0;background:' + C + ';color:#fff;border:0;border-radius:999px;padding:0;font-size:13px;font-weight:800;cursor:pointer">কনফার্ম করুন (' + bn(writtenCount) + ' জন)</button>'
      + '</div>';
    // fix774 (৪৬ ও ৪৭ নম্বর নমুনা): সব SMS/কলের কনফার্ম পপআপ।
    // হেডিং, মেম্বার বক্স, সর্বমোট আর বাটনের বাম-ডান প্রান্ত একই
    // লাইনে থাকবে; হেডিংয়ের উপরের কর্নার গোল, নিচের কর্নার সোজা।
    var amountKind = isHisabKind();
    var confirmIds = manualMode() ? writtenIds()
      : S.kind === 'bazar' ? bazarShownIds() : selectedIds();
    var confirmList = manualMode()
      ? membersAll().filter(function (u) { return writtenOf(u.id); })
      : amountKind
        ? membersAll().filter(function (u) { return S.selected[u.id] && mainAmountOf(u) > 0; })
        : membersAll().filter(function (u) { return confirmIds.indexOf(u.id) !== -1; });
    var confirmCount = confirmList.length;
    var confirmRows = confirmList.map(function (u) {
      var badge = '';
      if (amountKind) {
        var w = manualMode() ? writtenOf(u.id)
          : { amount: Math.round(mainAmountOf(u)), sub: S.kind === 'settlement' ? settlementSubOf(u) : 'due' };
        var isReturn = S.kind === 'settlement' && w.sub === 'return';
        var label = S.kind === 'fine' ? 'জরিমানা'
          : S.kind === 'other' ? 'অন্যান্য'
          : S.kind === 'gas' ? 'গ্যাস'
          : S.kind === 'balance' ? 'ব্যালেন্স'
          : S.kind === 'settlement' ? (isReturn ? 'জমা ফেরত' : 'বাকি পরিশোধ')
          : 'বাকি';
        var greenAmt = isReturn || S.kind === 'balance';
        var fg = S.kind === 'other' ? '#2563EB' : S.kind === 'gas' ? '#EA580C' : greenAmt ? '#059669' : '#DC2626';
        badge = '<span style="display:flex;align-items:center;gap:3px;min-height:30px;box-sizing:border-box;padding:4px 7px;border-radius:9px;flex:none;background:'
          + (S.kind === 'other' ? '#EFF6FF' : S.kind === 'gas' ? '#FFF7ED' : greenAmt ? '#ECFDF5' : '#FEF2F2')
          + ';border:1.5px solid ' + (S.kind === 'other' ? '#BFDBFE' : S.kind === 'gas' ? '#FED7AA' : greenAmt ? '#A7F3D0' : '#FECACA') + '">'
          + '<span style="font-size:10px;color:' + fg + ';white-space:nowrap">' + label + ' ৳</span>'
          + '<span style="font-size:13px;font-weight:800;color:' + fg + '">' + esc(w.amount.toLocaleString('en-US')) + '</span></span>';
      } else {
        var info = S.kind === 'bazar'
          ? ['বাজারকারী', '#FFF7ED', '#FED7AA', '#EA580C']
          : S.kind === 'meeting'
            ? ['মিটিং', '#EFF6FF', '#BFDBFE', '#2563EB']
            : ['ফিক্সড মিল', '#FFF7ED', '#FED7AA', '#EA580C'];
        badge = '<span style="display:flex;align-items:center;min-height:30px;box-sizing:border-box;padding:4px 8px;border-radius:9px;flex:none;background:'
          + info[1] + ';border:1.5px solid ' + info[2] + ';font-size:10px;color:' + info[3] + ';white-space:nowrap">' + info[0] + '</span>';
      }
      return '<div data-confirm-row="1" style="width:100%;display:flex;align-items:center;gap:8px;background:' + (S.channel === 'call' ? '#EFF6FF' : '#ECFDF5')
        + ';border:1.5px solid ' + C + ';border-radius:16px;padding:6px 10px;box-sizing:border-box">'
        + avatar(u, C)
        + '<span style="flex:1;min-width:0"><span style="display:block;font-weight:800;font-size:13px;color:#111827;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(u.name || '') + '</span>'
        + '<span style="display:block;font-size:10px;color:#64748B;margin-top:-2px">রুমঃ ' + esc(roomText(u)) + '</span></span>'
        + badge + '</div>';
    }).join('');
    var totalDue = 0, totalReturn = 0;
    if (amountKind) {
      confirmList.forEach(function (u) {
        var w = manualMode() ? writtenOf(u.id)
          : { amount: Math.round(mainAmountOf(u)), sub: S.kind === 'settlement' ? settlementSubOf(u) : 'due' };
        if (S.kind === 'settlement' && w.sub === 'return') totalReturn += w.amount;
        else totalDue += w.amount;
      });
    }
    var totalRow = function (label, amount, fg, mt) {
      return '<div data-confirm-total="1" style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:12px 14px;margin-top:' + mt + 'px">'
        + '<span style="font-weight:800;font-size:14px;color:#111827">' + label + '</span>'
        + '<span style="font-size:15px;font-weight:800;color:' + fg + ';white-space:nowrap">৳ ' + esc(amount.toLocaleString('en-US')) + '</span></div>';
    };
    var confirmSummary = '';
    if (amountKind) {
      if (S.kind === 'settlement') {
        confirmSummary = totalRow('সর্বমোট বাকি পরিশোধ', totalDue, '#DC2626', 14)
          + (S.channel === 'sms' ? totalRow('সর্বমোট জমা ফেরত', totalReturn, '#059669', 8) : '');
      } else {
        var totalLabel = S.kind === 'fine' ? 'সর্বমোট জরিমানা'
          : S.kind === 'other' ? 'সর্বমোট অন্যান্য'
          : S.kind === 'gas' ? 'সর্বমোট গ্যাস'
          : S.kind === 'balance' ? 'সর্বমোট ব্যালেন্স' : 'সর্বমোট বাকি';
        var totalFg = S.kind === 'other' ? '#2563EB'
          : S.kind === 'gas' ? '#EA580C'
          : S.kind === 'balance' ? '#059669' : '#DC2626';
        confirmSummary = totalRow(totalLabel, totalDue, totalFg, 14);
      }
    } else if (S.kind === 'bazar') {
      var cb = effectiveBazar();
      confirmSummary = cb
        ? '<div data-confirm-total="1" style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:12px 14px;margin-top:14px">'
          + '<span style="font-weight:800;font-size:14px;color:#111827">বাজার ডেট</span>'
          + '<span style="font-size:13px;font-weight:800;color:#EA580C;text-align:right">' + esc(fmtDateShort(cb.date)) + ' • ' + esc(weekdayOf(cb.date)) + '</span></div>'
        : '';
    } else if (S.kind === 'meeting') {
      var cm = effectiveMeeting();
      confirmSummary = cm
        ? '<div data-confirm-total="1" style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:12px 14px;margin-top:14px">'
          + '<span style="font-weight:800;font-size:14px;color:#111827;flex:none">মিটিং</span>'
          + '<span style="font-size:13px;font-weight:800;color:#2563EB;text-align:right">' + esc(fmtDateShort(cm.date)) + ' • ' + esc(fmtTime(cm.time))
          + (cm.place ? ' • ' + esc(cm.place) : '') + '</span></div>'
        : '';
    } else if (S.kind === 'fixed') {
      var cf = effectiveFixed();
      var slotNames = cf ? cf.slots.map(function (k) {
        return FIXED_SLOTS.filter(function (x) { return x[0] === k; })[0][1];
      }) : [];
      var slotText = slotNames.length <= 1 ? (slotNames[0] || '')
        : slotNames.slice(0, -1).join(', ') + ' ও ' + slotNames[slotNames.length - 1];
      confirmSummary = cf
        ? '<div data-confirm-total="1" style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:12px 14px;margin-top:14px">'
          + '<span style="font-weight:800;font-size:14px;color:#111827;flex:none">ফিক্সড মিল</span>'
          + '<span style="font-size:13px;font-weight:800;color:#EA580C;text-align:right">' + esc(fmtDateShort(cf.date)) + ' • ' + esc(slotText) + '</span></div>'
        : '';
    }
    var confirmNote = S.kind === 'settlement' && S.channel === 'sms'
      ? 'দুইটা সর্বমোট আলাদা আলাদা, একসাথে যোগ হবে না'
      : S.kind === 'settlement' && S.channel === 'call'
        ? 'জমা ফেরতের কল নেই, শুধু বাকি পরিশোধের কল যাবে'
        : amountKind && manualMode()
          ? 'লেখা টাকা মূল হিসাবের সাথে যোগ-বিয়োগ হবে না'
          : amountKind
            ? 'টাকা মূল হিসাব থেকে নিজে নিজে আসবে, লিখতে হবে না'
            : '';
    var confirmSendCount = manualMode() ? writtenCount : confirmIds.length;
    var confirmHtml = !S.confirmOpen ? '' :
      '<div id="manualConfirmPopup" style="position:fixed;inset:0;z-index:9400;background:rgba(15,23,42,.48);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box">'
      + '<div data-confirm-card="1" style="width:100%;max-width:380px;max-height:calc(100dvh - 36px);background:#F8FAFC;border-radius:24px;padding:0;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 18px 45px rgba(15,23,42,.28)">'
      + '<div data-confirm-heading="1" style="flex:none;width:100%;box-sizing:border-box;background:' + C + ';color:#fff;border-radius:24px 24px 0 0;padding:12px 14px;text-align:center">'
      + '<div style="font-weight:800;font-size:16px;line-height:1.35">' + esc(kindLabel()) + ' পাঠানো হচ্ছে</div>'
      + '<div style="font-size:11px;line-height:1.5;opacity:.92;margin-top:2px">' + (S.source === 'manual' ? 'ম্যানুয়াল হিসাব থেকে' : 'মূল হিসাব থেকে') + '</div></div>'
      + '<div style="flex:1;min-height:0;overflow-y:auto;padding:14px 14px 0;box-sizing:border-box">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px">'
      + '<span style="font-weight:800;font-size:15px;color:#111827">' + (amountKind ? 'কার কত টাকা যাবে' : 'কার কাছে যাবে') + '</span>'
      + '<span style="color:' + C + ';font-size:12px;font-weight:800;white-space:nowrap">' + bn(confirmCount) + ' জন</span></div>'
      + '<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">'
      + (confirmRows || '<div style="text-align:center;font-size:13px;color:#64748B;padding:14px;background:#fff;border:1px solid #E2E8F0;border-radius:16px">কেউ সিলেক্ট করা নেই।</div>')
      + '</div>'
      + confirmSummary
      + (confirmNote ? '<div style="text-align:center;font-size:11px;color:#64748B;line-height:1.6;margin-top:10px">' + confirmNote + '</div>' : '')
      + '</div>'
      + '<div style="flex:none;padding:44px 14px 14px;box-sizing:border-box">'
      + '<div data-confirm-buttons="1" style="display:flex;gap:8px;width:100%;box-sizing:border-box">'
      + '<button id="manualConfirmCancel" style="flex:.82;min-width:0;height:48px;box-sizing:border-box;background:#fff;color:#111827;border:1.5px solid #CBD5E1;border-radius:999px;padding:0 8px;font-size:13px;font-weight:800;cursor:pointer">বাতিল করুন</button>'
      + '<button id="manualConfirmSend" style="flex:1.18;min-width:0;height:48px;box-sizing:border-box;background:' + C + ';color:#fff;border:0;border-radius:999px;padding:0 8px;font-size:13px;font-weight:800;cursor:pointer;opacity:' + (S.busy ? '.6' : '1') + '">'
      + (S.channel === 'call' ? 'কল' : 'SMS') + (S.when === 'schedule' ? ' সিডিউল করুন (' : ' পাঠান (') + bn(confirmSendCount) + ' জন)</button>'
      + '</div>'
      + '<div style="text-align:center;font-size:11px;color:#64748B;margin-top:8px">'
      + (S.when === 'schedule'
        ? 'এই বাটনে চাপ দিলেই ' + (S.channel === 'call' ? 'কল' : 'SMS') + ' সিডিউল হবে'
        : 'এই বাটনে চাপ দিলেই ' + (S.channel === 'call' ? 'কল' : 'SMS') + ' যাবে')
      + '</div></div></div></div>';
    root.innerHTML = (S.view === 'members' ? (manualMode() ? manualMembersHtml : membersHtml) : mainHtml) + confirmHtml;
    // fix777: সবার বক্সের প্রস্থ ভিতরের লেখার বক্সের হুবহু সমান।
    root.querySelectorAll('[data-common-box]').forEach(function (box) {
      var inner = root.querySelector('[data-amt-box="' + box.getAttribute('data-common-box') + '"]');
      if (inner) box.style.width = inner.getBoundingClientRect().width + 'px';
    });
    bind();
    root.scrollTop = keepScroll === false ? 0 : prevScroll;
    saveState();
  }
  // fix777: সবার অ্যামাউন্ট বদলালে সিলেক্ট করা মেম্বারদের বক্সও
  // সাথে সাথে বদলাবে; নিজে আলাদা টাকা লিখলে সে আর বদলাবে না।
  function refreshWrittenCount() {
    var n = writtenIds().length;
    var countEl = root.querySelector('#manualWrittenCount');
    if (countEl) countEl.textContent = 'টাকা লেখা হয়েছে ' + bn(n) + ' জনের';
    var btn = root.querySelector('#manualConfirmPage');
    if (btn) btn.textContent = 'কনফার্ম করুন (' + bn(n) + ' জন)';
  }
  function refreshWrittenDom(id) {
    var w = writtenOf(id);
    root.querySelectorAll('[data-amt]').forEach(function (input) {
      if (input.getAttribute('data-amt') !== id) return;
      var val = w && (S.kind !== 'settlement' || w.sub === input.getAttribute('data-sub')) ? String(w.amount) : '';
      if (input.value !== val) input.value = val;
      var lbl = input.parentNode;
      if (lbl) {
        lbl.style.borderStyle = val ? 'solid' : 'dashed';
        lbl.style.background = val ? (lbl.getAttribute('data-bg') || '#fff') : '#fff';
      }
    });
    root.querySelectorAll('[data-tick]').forEach(function (tick) {
      if (tick.getAttribute('data-tick') !== id) return;
      tick.textContent = w ? '✓' : '';
      tick.style.background = w ? color() : '#fff';
      tick.style.border = '2px solid ' + (w ? color() : '#CBD5E1');
    });
    root.querySelectorAll('[data-row]').forEach(function (row) {
      if (row.getAttribute('data-row') !== id) return;
      row.style.background = w ? (S.channel === 'call' ? '#EFF6FF' : '#ECFDF5') : '#fff';
      row.style.borderColor = w ? color() : '#E2E8F0';
    });
  }
  function applyCommon(id, spec) {
    S.amounts[id] = { amount: commonAmountOf(spec.sub), sub: spec.sub };
    S.commonApplied[id] = commonKey(spec.sub);
    S.commonSub = spec.sub;
  }
  function bind() {
    var back = root.querySelector('#manualBack');
    if (back) back.onclick = close;
    var pick = root.querySelector('#manualPickMembers');
    if (pick) pick.onclick = function () {
      var meetingErr = meetingDraftError() || fixedDraftError() || bazarDraftError() || scheduleDraftError();
      if (meetingErr) { toast(meetingErr, 'error'); return; }
      S.view = 'members'; render(false);
    };
    var meetingDateInput = root.querySelector('#manualMeetingDate');
    if (meetingDateInput) {
      meetingDateInput.onfocus = function () { meetingDateInput.min = todayStr(); };
      meetingDateInput.onchange = function () {
        if (!validDateStr(meetingDateInput.value) || meetingDateInput.value < todayStr()) {
          toast('পার হয়ে যাওয়া তারিখ সিলেক্ট করা যাবে না।', 'error');
          render(); return;
        }
        if (S.source === 'manual') S.manualMeetingDate = meetingDateInput.value;
        else S.meetingDate = meetingDateInput.value;
        render();
      };
    }
    var meetingTimeInput = root.querySelector('#manualMeetingTime');
    if (meetingTimeInput) {
      meetingTimeInput.onchange = function () {
        if (!/^\d{2}:\d{2}$/.test(meetingTimeInput.value)) { render(); return; }
        var oldTime = S.manualMeetingTime, oldSelected = S.manualMeetingTimeSelected;
        S.manualMeetingTime = meetingTimeInput.value;
        S.manualMeetingTimeSelected = true;
        // তারিখ/স্থান এখনো বাকি থাকলে সময় সিলেক্ট করাটা আটকাবে
        // না; শুধু পার হয়ে যাওয়া তারিখ-সময় হলেই ফিরিয়ে দেবে।
        if (validDateStr(S.manualMeetingDate)) {
          var p = S.manualMeetingDate.split('-').map(Number);
          var t = S.manualMeetingTime.split(':').map(Number);
          if (new Date(p[0], p[1] - 1, p[2], t[0], t[1], 0, 0).getTime() <= Date.now()) {
            S.manualMeetingTime = oldTime;
            S.manualMeetingTimeSelected = oldSelected;
            toast('পার হয়ে যাওয়া তারিখ/সময়ে মিটিংয়ের ' + (S.channel === 'call' ? 'কল' : 'SMS') + ' পাঠানো যাবে না।', 'error');
            render(); return;
          }
        }
        render();
      };
    }
    var meetingPlaceInput = root.querySelector('#manualMeetingPlace');
    if (meetingPlaceInput) {
      meetingPlaceInput.oninput = function () {
        S.manualMeetingPlace = meetingPlaceInput.value.slice(0, 120);
        var done = !!S.manualMeetingPlace.trim();
        var box = root.querySelector('#manualMeetingPlaceBox');
        if (box) box.style.borderColor = done ? '#D1D5DB' : '#FCA5A5';
        var icon = root.querySelector('#manualMeetingPlaceIcon svg');
        if (icon) icon.setAttribute('stroke', done ? '#94A3B8' : '#DC2626');
        saveState();
      };
    }
    var fixedDateInput = root.querySelector('#manualFixedDate');
    if (fixedDateInput) {
      fixedDateInput.onfocus = function () { fixedDateInput.min = todayStr(); };
      fixedDateInput.onchange = function () {
        if (!validDateStr(fixedDateInput.value) || fixedDateInput.value < todayStr()) {
          toast('পার হয়ে যাওয়া তারিখ সিলেক্ট করা যাবে না।', 'error');
          render(); return;
        }
        if (S.source === 'manual') S.manualFixedDate = fixedDateInput.value;
        else if (upcomingFixed().some(function (x) { return x.date === fixedDateInput.value; })) {
          S.fixedDate = fixedDateInput.value;
        } else {
          toast('শুধু আসন্ন ফিক্সড মিলের তারিখ সিলেক্ট করা যাবে।', 'error');
          render(); return;
        }
        render();
      };
    }
    root.querySelectorAll('[data-fixed-slot]').forEach(function (b) {
      b.onclick = function () {
        if (S.source !== 'manual') return;
        var k = b.getAttribute('data-fixed-slot');
        var i = S.manualFixedSlots.indexOf(k);
        if (i === -1) S.manualFixedSlots.push(k); else S.manualFixedSlots.splice(i, 1);
        S.manualFixedSlots = cleanSlots(S.manualFixedSlots);
        render();
      };
    });
    var bazarDateInput = root.querySelector('#manualBazarDate');
    if (bazarDateInput) {
      bazarDateInput.onfocus = function () { bazarDateInput.min = todayStr(); };
      bazarDateInput.onchange = function () {
        if (!validDateStr(bazarDateInput.value) || bazarDateInput.value < todayStr()) {
          toast('পার হয়ে যাওয়া তারিখ সিলেক্ট করা যাবে না।', 'error');
          render(); return;
        }
        if (S.source === 'manual') S.manualBazarDate = bazarDateInput.value;
        else { S.bazarDate = bazarDateInput.value; S.bazarTouched = false; }
        render();
      };
    }
    // fix879: মাস/সাল আলাদা বক্স — একটা বদলালে আরেকটা
    // একই থাকে; ভবিষ্যৎ মাস-সাল হলে চলতি মাসে ফিরে আসে।
    var hisabMonthOnlyInput = root.querySelector('#manualHisabMonthOnly');
    var hisabYearInput = root.querySelector('#manualHisabYear');
    var onHisabMonthYearChange = function () {
      var ym = effHisabMonth();
      var y = hisabYearInput ? hisabYearInput.value : ym.slice(0, 4);
      var m = hisabMonthOnlyInput ? hisabMonthOnlyInput.value : ym.slice(5, 7);
      var next = y + '-' + m;
      S.hisabMonth = next <= curYm() ? next : curYm();
      S.selected = {}; S.confirmOpen = false;
      render();
    };
    if (hisabMonthOnlyInput) hisabMonthOnlyInput.onchange = onHisabMonthYearChange;
    if (hisabYearInput) hisabYearInput.onchange = onHisabMonthYearChange;
    var bazarMembersBtn = root.querySelector('#manualBazarMembers');
    if (bazarMembersBtn) bazarMembersBtn.onclick = function () { S.view = 'members'; render(false); };
    var bazarDoneBtn = root.querySelector('#manualBazarDone');
    if (bazarDoneBtn) bazarDoneBtn.onclick = function () { S.view = 'main'; render(false); };
    var membersBack = root.querySelector('#manualMembersBack');
    if (membersBack) membersBack.onclick = function () { S.view = 'main'; render(false); };
    root.querySelectorAll('[data-source]').forEach(function (b) {
      b.onclick = function () { if (S.lockSource) return; S.source = b.getAttribute('data-source'); S.confirmOpen = false; render(); };
    });
    var confirmPage = root.querySelector('#manualConfirmPage');
    if (confirmPage) confirmPage.onclick = function () {
      var draftErr = meetingDraftError() || fixedDraftError() || bazarDraftError() || scheduleDraftError();
      if (draftErr) { toast(draftErr, 'error'); return; }
      if (manualMode() && !writtenIds().length) { toast('আগে কারো বক্সে টাকা লিখুন।', 'error'); return; }
      if (!manualMode() && !selectedIds().length) { toast('আগে মেম্বার সিলেক্ট করুন।', 'error'); return; }
      S.confirmOpen = true; try { PS(); } catch (e) {} render();
    };
    var confirmCancel = root.querySelector('#manualConfirmCancel');
    if (confirmCancel) confirmCancel.onclick = function () {
      if (S.busy) return;
      S.confirmOpen = false; render();
    };
    var confirmPopup = root.querySelector('#manualConfirmPopup');
    if (confirmPopup) confirmPopup.onclick = function (e) {
      if (!S.busy && e.target === confirmPopup) { S.confirmOpen = false; render(); }
    };
    var confirmSendBtn = root.querySelector('#manualConfirmSend');
    if (confirmSendBtn) confirmSendBtn.onclick = confirmSend;
    root.querySelectorAll('[data-common-amt]').forEach(function (input) {
      input.onfocus = function () { S.commonSub = input.getAttribute('data-common-amt'); saveState(); };
      input.oninput = function () {
        var sub = input.getAttribute('data-common-amt');
        var digits = input.value.replace(/[^0-9]/g, '').slice(0, 6);
        if (input.value !== digits) input.value = digits;
        var amt = Number(digits) || 0;
        var key = commonKey(sub);
        if (amt > 0) S.commonAmounts[key] = amt; else delete S.commonAmounts[key];
        S.commonSub = sub;
        var lbl = input.parentNode;
        if (lbl) {
          lbl.style.borderStyle = amt > 0 ? 'solid' : 'dashed';
          lbl.style.background = amt > 0 ? (lbl.getAttribute('data-bg') || '#fff') : '#fff';
        }
        Object.keys(S.commonApplied).forEach(function (id) {
          if (S.commonApplied[id] !== key) return;
          if (amt > 0) S.amounts[id] = { amount: amt, sub: sub };
          else { delete S.amounts[id]; delete S.commonApplied[id]; }
          refreshWrittenDom(id);
        });
        refreshWrittenCount();
        saveState();
      };
    });
    if (manualMode()) root.querySelectorAll('[data-row]').forEach(function (row) {
      row.onclick = function (e) {
        var id = row.getAttribute('data-row');
        var box = e.target && e.target.closest ? e.target.closest('[data-amt-box]') : null;
        if (box) {
          var sub = box.getAttribute('data-amt-box');
          var spec = commonSpecs().filter(function (x) { return x.sub === sub; })[0];
          var amt = spec ? commonAmountOf(sub) : 0;
          var cur = writtenOf(id);
          if (amt > 0 && !(cur && cur.amount === amt && cur.sub === sub)) {
            e.preventDefault();
            applyCommon(id, spec);
            render();
          }
          return;
        }
        var active = activeCommonSpec();
        var current = writtenOf(id);
        if (active) {
          if (current && current.amount === commonAmountOf(active.sub) && current.sub === active.sub) {
            delete S.amounts[id]; delete S.commonApplied[id];
          } else applyCommon(id, active);
          render();
          return;
        }
        if (current) { delete S.amounts[id]; delete S.commonApplied[id]; render(); return; }
        var commonInput = root.querySelector('[data-common-amt]');
        if (commonInput) commonInput.focus();
      };
    });
    root.querySelectorAll('[data-amt]').forEach(function (input) {
      input.oninput = function () {
        var id = input.getAttribute('data-amt');
        var digits = input.value.replace(/[^0-9]/g, '').slice(0, 6);
        if (input.value !== digits) input.value = digits;
        var amt = Number(digits) || 0;
        if (amt > 0) S.amounts[id] = { amount: amt, sub: input.getAttribute('data-sub') };
        else delete S.amounts[id];
        delete S.commonApplied[id];
        var n = writtenIds().length;
        var countEl = root.querySelector('#manualWrittenCount');
        if (countEl) countEl.textContent = 'টাকা লেখা হয়েছে ' + bn(n) + ' জনের';
        var btn = root.querySelector('#manualConfirmPage');
        if (btn) btn.textContent = 'কনফার্ম করুন (' + bn(n) + ' জন)';
        var tick = root.querySelector('[data-tick="' + id + '"]');
        if (tick) {
          tick.textContent = amt > 0 ? '✓' : '';
          tick.style.background = amt > 0 ? color() : '#fff';
          tick.style.border = '2px solid ' + (amt > 0 ? color() : '#CBD5E1');
        }
        var lbl = input.parentNode;
        if (lbl) {
          lbl.style.borderStyle = amt > 0 ? 'solid' : 'dashed';
          lbl.style.background = amt > 0 ? (lbl.getAttribute('data-bg') || '#fff') : '#fff';
        }
        var row = root.querySelector('[data-row="' + id + '"]');
        if (row) {
          row.style.background = amt > 0 ? (S.channel === 'call' ? '#EFF6FF' : '#ECFDF5') : '#fff';
          row.style.borderColor = amt > 0 ? color() : '#E2E8F0';
        }
        saveState();
      };
      // Only settlement needs a rerender (to lock the other box);
      // rerendering the one-box kinds on blur eats the tap/fill on
      // the next member's box, losing that member's written amount.
      input.onchange = function () { if (S.kind === 'settlement') render(); };
    });
    root.querySelectorAll('[data-channel]').forEach(function (b) {
      b.onclick = function () {
        S.channel = b.getAttribute('data-channel');
        S.confirmOpen = false;
        if (!kinds().some(function (k) { return k[0] === S.kind; })) S.kind = 'due';
        render();
      };
    });
    root.querySelectorAll('[data-mid]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-mid');
        if (S.kind === 'bazar') {
          var arr = S.source === 'manual' ? S.manualBazarIds : S.bazarIds;
          var i = arr.indexOf(id);
          if (i === -1) arr.push(id); else arr.splice(i, 1);
          if (S.source !== 'manual') S.bazarTouched = true;
        } else {
          S.selected[id] = !S.selected[id];
        }
        render();
      };
    });
    root.querySelectorAll('[data-kind]').forEach(function (b) {
      b.onclick = function () { S.kind = b.getAttribute('data-kind'); S.confirmOpen = false; render(); };
    });
    root.querySelectorAll('[data-when]').forEach(function (b) {
      b.onclick = function () {
        S.when = b.getAttribute('data-when');
        render();
      };
    });
    var search = root.querySelector('#manualSearch');
    if (search) search.oninput = function () {
      S.search = search.value;
      var pos = search.selectionStart;
      render();
      var again = root.querySelector('#manualSearch');
      if (again) {
        again.focus();
        try { again.setSelectionRange(pos, pos); } catch (e) {}
      }
    };
    var all = root.querySelector('#manualAll');
    if (all) all.onclick = function () {
      var list = members();
      if (S.kind === 'bazar') {
        var cur = bazarShownIds();
        var allOnB = list.length && list.every(function (u) { return cur.indexOf(u.id) !== -1; });
        var next = allOnB
          ? cur.filter(function (id) { return !list.some(function (u) { return u.id === id; }); })
          : cur.concat(list.map(function (u) { return u.id; }).filter(function (id) { return cur.indexOf(id) === -1; }));
        if (S.source === 'manual') S.manualBazarIds = next;
        else { S.bazarIds = next; S.bazarTouched = true; }
        render(); return;
      }
      var allOn = list.length && list.every(function (u) { return S.selected[u.id]; });
      list.forEach(function (u) { S.selected[u.id] = !allOn; });
      render();
    };
    var allDue = root.querySelector('#manualAllDue');
    if (allDue) allDue.onclick = function () {
      if (S.kind === 'meeting' || S.kind === 'registration' || S.kind === 'fixed') return;
      if (S.kind === 'bazar') {
        var assigned = bazarAssignedIds(bazarShownDate());
        var listB = members().filter(function (u) {
          return validDateStr(bazarShownDate()) ? assigned.indexOf(u.id) !== -1 : kindMatch(u);
        });
        var curB = bazarShownIds();
        var onB = listB.length && listB.every(function (u) { return curB.indexOf(u.id) !== -1; });
        var nextB = onB
          ? curB.filter(function (id) { return !listB.some(function (u) { return u.id === id; }); })
          : curB.concat(listB.map(function (u) { return u.id; }).filter(function (id) { return curB.indexOf(id) === -1; }));
        if (S.source === 'manual') S.manualBazarIds = nextB;
        else { S.bazarIds = nextB; S.bazarTouched = true; }
        render(); return;
      }
      var list = members().filter(kindMatch);
      var on = list.length && list.every(function (u) { return S.selected[u.id]; });
      list.forEach(function (u) { S.selected[u.id] = !on; });
      render();
    };
    var dateInput = root.querySelector('#manualDate');
    if (dateInput) {
      dateInput.onfocus = function () { dateInput.min = todayStr(); };
      dateInput.onchange = function () {
        if (!dateInput.value || dateInput.value < todayStr()) {
          toast('পার হয়ে যাওয়া তারিখ সিলেক্ট করা যাবে না।', 'error');
          render(); return;
        }
        S.date = dateInput.value;
        S.dateSelected = true;
        // আজকের তারিখে আগে সিলেক্ট করা সময় পার হয়ে গেলে সময়
        // আবার লাল হয়ে যাবে, নতুন করে সিলেক্ট করতে হবে।
        if (S.date === todayStr() && S.timeSelected && S.time < minTimeToday()) S.timeSelected = false;
        render();
      };
    }
    var timeInput = root.querySelector('#manualTime');
    if (timeInput) {
      timeInput.onfocus = function () {
        timeInput.min = S.date === todayStr() ? minTimeToday() : '';
      };
      timeInput.onchange = function () {
        if (!timeInput.value) { render(); return; }
        if (S.dateSelected && S.date === todayStr() && timeInput.value < minTimeToday()) {
          toast('পার হয়ে যাওয়া সময় সিলেক্ট করা যাবে না।', 'error');
          render(); return;
        }
        S.time = timeInput.value;
        S.timeSelected = true;
        render();
      };
    }
    var send = root.querySelector('#manualSend');
    if (send) send.onclick = confirmSend;
  }
  function confirmSend() {
    if (S.busy) return;
    var draftErr = meetingDraftError() || fixedDraftError() || bazarDraftError() || scheduleDraftError();
    if (draftErr) { toast(draftErr, 'error'); return; }
    var ids = manualMode() ? writtenIds() : S.kind === 'bazar' ? bazarShownIds() : selectedIds();
    if (!ids.length) { toast(manualMode() ? 'আগে কারো বক্সে টাকা লিখুন।' : 'আগে মেম্বার সিলেক্ট করুন।', 'error'); return; }
    var at = sendAtMs();
    if (S.when === 'schedule' && (!at || at <= Date.now())) {
      toast('সামনের তারিখ ও সময় সিলেক্ট করুন।', 'error'); return;
    }
    // fix774: বাজার ডেটে সরাসরি পাঠান বাটন চাপলেও আগে একই
    // কনফার্ম পপআপ উঠবে; পপআপের পাঠান বাটনেই আসল পাঠানো।
    if (!S.confirmOpen) { S.confirmOpen = true; try { PS(); } catch (e) {} render(); return; }
    if (manualMode()) {
      var amounts = {};
      ids.forEach(function (id) { amounts[id] = writtenOf(id); });
      doSend(ids, at, amounts);
      return;
    }
    doSend(ids, at);
  }
  // Pure-JS SHA-256 fallback (older WebViews without crypto.subtle).
  function sha256Fallback(ascii) {
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var bytes = unescape(encodeURIComponent(ascii));
    var l = bytes.length;
    var words = [];
    for (var i = 0; i < l; i++) words[i >> 2] = (words[i >> 2] || 0) | (bytes.charCodeAt(i) << (24 - (i % 4) * 8));
    words[l >> 2] = (words[l >> 2] || 0) | (0x80 << (24 - (l % 4) * 8));
    var totalWords = ((l + 9 + 63) >> 6) << 4;
    words[totalWords - 1] = l * 8;
    function rr(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (var block = 0; block < totalWords; block += 16) {
      var w = []; for (var wi = 0; wi < 16; wi++) w[wi] = words[block + wi] | 0;
      for (var t = 16; t < 64; t++) {
        var s0 = rr(w[t - 15], 7) ^ rr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rr(w[t - 2], 17) ^ rr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (var t2 = 0; t2 < 64; t2++) {
        var S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var temp1 = (h + S1 + ch + K[t2] + (w[t2] | 0)) | 0;
        var S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0;
        d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      H = [(H[0] + a) | 0, (H[1] + b) | 0, (H[2] + c) | 0, (H[3] + d) | 0,
           (H[4] + e) | 0, (H[5] + f) | 0, (H[6] + g) | 0, (H[7] + h) | 0];
    }
    return H.map(function (x) { return (x >>> 0).toString(16).padStart(8, '0'); }).join('');
  }
  function sha256Hex(text) {
    if (!window.crypto || !crypto.subtle) return Promise.resolve(sha256Fallback(text));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
      return Array.from(new Uint8Array(buf)).map(function (b) {
        return b.toString(16).padStart(2, '0');
      }).join('');
    }).catch(function () { return sha256Fallback(text); });
  }
  /* fix723: result popup (sample 9). Three boxes: kind (black,
   * centred), sent count, total cost; small ash reason below, then
   * a thin ash 5-second countdown; closes by itself or on ঠিক আছে. */
  function resultKindLabel(res) {
    var list = res.channel === 'call' ? CALL_KINDS : SMS_KINDS;
    var k = list.filter(function (x) { return x[0] === res.kind; })[0];
    return k ? k[1] : (res.channel === 'call' ? 'কল' : 'SMS');
  }
  function resultReason(res) {
    var what = res.channel === 'call' ? 'কল' : 'SMS';
    if (res.status === 'waiting') {
      return 'সার্ভার আটকে আছে (কোটা শেষ হতে পারে)। অর্ডার জমা আছে, ঠিক হলেই নিজে থেকে যাবে।';
    }
    if (!res.notSent) {
      return res.unanswered
        ? 'যে কল ধরেননি, ১০ মিনিট পরে আবার একবার কল যাবে।'
        : 'সবার কাছে গেছে।';
    }
    var ineligible = '';
    if (res.kind === 'due') ineligible = 'যাদের বাকি নেই, তাদের কাছে ' + what + ' যায়নি';
    else if (res.kind === 'balance') ineligible = 'যাদের ব্যালেন্স নেই, তাদের কাছে ' + what + ' যায়নি';
    else if (res.kind === 'bazar') ineligible = 'যাদের বাজার নেই, তাদের কাছে ' + what + ' যায়নি';
    else if (res.kind === 'fine') ineligible = 'যাদের জরিমানা নেই, তাদের কাছে ' + what + ' যায়নি';
    else if (res.kind === 'other') ineligible = 'যাদের অন্যান্য নেই, তাদের কাছে ' + what + ' যায়নি';
    else if (res.kind === 'gas') ineligible = 'যাদের গ্যাস বিল নেই, তাদের কাছে ' + what + ' যায়নি';
    else if (res.kind === 'meeting') ineligible = 'মিটিং সেট করা না থাকলে ' + what + ' যায়নি';
    else if (res.kind === 'settlement') ineligible = 'যাদের পরিশোধের হিসাব নেই, তাদের কাছে ' + what + ' যায়নি';
    else if (res.kind === 'fixed') ineligible = 'ফিক্সড মিল ডেট সেট করা না থাকলে ' + what + ' যায়নি';
    if (res.reason === 'kindoff') return 'জরিমানার SMS বন্ধ আছে, তাই যায়নি।';
    if (res.reason === 'suboff') return 'সাব-অ্যাডমিন SMS ও কল এক্সেস বন্ধ আছে, তাই যায়নি।';
    if (res.reason === 'cap') return 'আজকের পাঠানোর সীমা শেষ, তাই যায়নি।';
    if (res.reason === 'ineligible' && ineligible) return ineligible;
    if (res.reason === 'mixed' && ineligible) return ineligible + '। বাকিগুলো পাঠাতে সমস্যা হয়েছে।';
    return 'পাঠাতে সমস্যা হয়েছে, তাই যায়নি।';
  }
  function showResultPopup(res) {
    try { PS(); } catch (e) {}
    var C = res.channel === 'call' ? '#2563EB' : '#059669';
    var what = res.channel === 'call' ? 'কল' : 'SMS';
    var waiting = res.status === 'waiting';
    var box = 'background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:13px 16px;margin-top:10px';
    var row = function (label, value, valueColor) {
      return '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;' + box + '">'
        + '<span style="font-size:14px;color:#334155">' + label + '</span>'
        + '<span style="font-size:15px;font-weight:800;color:' + valueColor + '">' + value + '</span></div>';
    };
    var oldPopup = document.getElementById('manualResultPopup');
    if (oldPopup) oldPopup.remove();
    var overlay = document.createElement('div');
    overlay.id = 'manualResultPopup';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:10000;display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box';
    overlay.innerHTML = '<div style="background:#fff;border-radius:24px;padding:24px 20px 20px;max-width:340px;width:100%;box-sizing:border-box;text-align:center">'
      + '<div style="width:56px;height:56px;border-radius:9999px;background:' + (waiting ? '#D97706' : C) + ';color:#fff;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:800;margin:0 auto">'
      + (waiting ? '!' : '✓') + '</div>'
      + '<div style="font-weight:800;font-size:17px;color:#111827;margin-top:14px">'
      + (waiting ? what + ' পাঠানো আটকে আছে' : what + ' পাঠানো শেষ হয়েছে') + '</div>'
      + '<div style="' + box + ';margin-top:18px;text-align:center;font-size:17px;font-weight:800;color:#000">'
      + esc(resultKindLabel(res)) + '</div>'
      + row('✓ গেছে', bn(res.sent) + ' জন', C)
      + row('মোট খরচ', '৳' + (Number(res.cost) || 0).toFixed(2), '#111827')
      + '<div style="font-size:12.5px;color:#64748B;line-height:1.6;margin-top:14px">' + esc(resultReason(res)) + '</div>'
      + '<div id="manualResultTimer" style="font-size:11px;color:#94A3B8;margin-top:8px">◷ ' + bn(5) + ' সেকেন্ড</div>'
      + '<button id="manualResultOk" style="width:100%;background:' + C + ';color:#fff;border:0;border-radius:999px;padding:14px;font-size:15px;font-weight:800;cursor:pointer;margin-top:18px">ঠিক আছে</button>'
      + '</div>';
    document.body.appendChild(overlay);
    var left = 5;
    var timerEl = overlay.querySelector('#manualResultTimer');
    var tick = setInterval(function () {
      left -= 1;
      if (left <= 0) { clearInterval(tick); overlay.remove(); return; }
      if (timerEl) timerEl.textContent = '◷ ' + bn(left) + ' সেকেন্ড';
    }, 1000);
    overlay.querySelector('#manualResultOk').onclick = function () {
      clearInterval(tick);
      overlay.remove();
    };
  }
  /* fix762: pending result survives reload / page change / the
   * fix663 self-update reload — it is kept in localStorage and
   * resumed on module load and on open(), so the popup cannot be
   * lost just because the page moved. First fetch is immediate,
   * then every 700ms with a cache-busting query + no-store, so
   * the popup appears as soon as the server writes the result. */
  var RESULT_KEY = 'manualResultPendingV1';
  var activeResults = {};
  function savePendingResult(id, channel, kind, total, at) {
    try {
      var cur = JSON.parse(localStorage.getItem(RESULT_KEY) || 'null');
      var startedAt = (cur && cur.id === id && cur.at) ? cur.at : (at || Date.now());
      localStorage.setItem(RESULT_KEY, JSON.stringify({
        id: id, channel: channel, kind: kind, total: total, at: startedAt
      }));
      return startedAt;
    } catch (e) { return at || Date.now(); }
  }
  function clearPendingResult(id) {
    try {
      var cur = JSON.parse(localStorage.getItem(RESULT_KEY) || 'null');
      if (!cur || cur.id === id) localStorage.removeItem(RESULT_KEY);
    } catch (e) {}
  }
  function pollResult(id, channel, kind, total, at) {
    if (activeResults[id]) return;
    activeResults[id] = 1;
    var started = savePendingResult(id, channel, kind, total, at);
    var limit = channel === 'call' ? 900000 : 90000; // fix827: bulk calls go staggered, result can take minutes
    var finish = function (res) {
      delete activeResults[id];
      clearPendingResult(id);
      showResultPopup(res);
    };
    var waitingPopup = function () {
      finish({
        status: 'waiting', channel: channel, kind: kind,
        total: total, sent: 0, notSent: total, cost: 0, reason: 'quota'
      });
    };
    var tick = function () {
      fetch(RTDB + '/chat/manualresult/' + id + '.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (res) {
          if (res && (res.status === 'done' || res.status === 'waiting')) {
            fetch(RTDB + '/chat/manualresult/' + id + '.json', { method: 'DELETE' }).catch(function () {});
            finish(res);
            return;
          }
          if (Date.now() - started > limit) { waitingPopup(); return; }
          setTimeout(tick, 700);
        })
        .catch(function () {
          if (Date.now() - started > limit) { waitingPopup(); return; }
          setTimeout(tick, 700);
        });
    };
    tick();
  }
  function resumeResult() {
    var cur = null;
    try { cur = JSON.parse(localStorage.getItem(RESULT_KEY) || 'null'); } catch (e) {}
    if (!cur || !cur.id) return;
    if (!cur.at || Date.now() - cur.at > 20 * 60 * 1000) { clearPendingResult(cur.id); return; }
    pollResult(cur.id, cur.channel === 'call' ? 'call' : 'sms',
      String(cur.kind || ''), Number(cur.total) || 0, cur.at);
  }
  function doSend(ids, at, amounts) {
    if (S.senderRole === 'sub' && state().subAdminSmsCallAccess !== true) {
      toast('সাব-অ্যাডমিন SMS ও কল এক্সেস বন্ধ আছে, তাই পাঠানো যাবে না।', 'error');
      return;
    }
    S.busy = true; render();
    var id = 'mq' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    if (S.when === 'now') savePendingResult(id, S.channel, S.kind, ids.length);
    var hash = state().adminPasswordHash || '';
    // fix769: মিটিংয়ের ডেট/সময়/স্থান অর্ডারের সাথে যাবে;
    // proof-এও থাকবে, যাতে মাঝপথে বদলানো না যায়।
    var meeting = S.kind === 'meeting' ? effectiveMeeting() : null;
    var manualMeeting = !!(meeting && S.source === 'manual');
    // fix771: ফিক্সড মিলের তারিখ/বেলাও অর্ডারের সাথে যাবে;
    // proof-এও থাকবে, যাতে মাঝপথে বদলানো না যায়।
    var fixed = S.kind === 'fixed' ? effectiveFixed() : null;
    var manualFixed = !!(fixed && S.source === 'manual');
    // fix773: বাজার ডেটের তারিখও অর্ডারের সাথে যাবে;
    // proof-এও থাকবে, যাতে মাঝপথে বদলানো না যায়।
    var bazar = S.kind === 'bazar' ? effectiveBazar() : null;
    var manualBazar = !!(bazar && S.source === 'manual');
    // fix878: সিলেক্ট করা হিসাবের মাস অর্ডারের সাথে যাবে;
    // proof-এও থাকবে। তারিখের ধরনে (বাজার/মিটিং/ফিক্সড) যাবে না।
    var hisabMonth = isHisabKind() ? effHisabMonth() : '';
    var proofText = hash + '|' + id + '|' + at + (amounts ? '|' + JSON.stringify(amounts) : '')
      + (meeting ? '|meeting:' + meeting.date + '|' + meeting.time + '|' + meeting.place
        + '|manualMeeting:' + (manualMeeting ? '1' : '0') : '')
      + (fixed ? '|fixed:' + fixed.date + '|' + fixed.slots.join(',')
        + '|manualFixed:' + (manualFixed ? '1' : '0') : '')
      + (bazar ? '|bazar:' + bazar.date
        + '|manualBazar:' + (manualBazar ? '1' : '0') : '')
      + (hisabMonth ? '|hisabMonth:' + hisabMonth : '')
      + (S.senderRole ? '|sender:' + S.senderRole + ':' + S.senderId : '');
    sha256Hex(proofText).then(function (proof) {
      var entry = {
        id: id, channel: S.channel, kind: S.kind, userIds: ids,
        sendAt: at, createdAt: Date.now(), proof: proof,
        immediate: S.when === 'now'
      };
      if (amounts) { entry.manualHisab = true; entry.amounts = amounts; }
      if (meeting) { entry.meeting = meeting; entry.manualMeeting = manualMeeting; }
      if (fixed) { entry.fixed = fixed; entry.manualFixed = manualFixed; }
      if (bazar) { entry.bazar = bazar; entry.manualBazar = manualBazar; }
      if (hisabMonth) entry.hisabMonth = hisabMonth;
      if (S.senderRole) { entry.senderRole = S.senderRole; entry.senderId = S.senderId; }
      return fetch(RTDB + '/chat/manualqueue/' + id + '.json', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
      });
    }).then(function (r) {
      S.busy = false;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var what = S.channel === 'call' ? 'কল' : 'SMS';
      if (S.when === 'schedule') {
        toast(what + ' সিডিউল করা হয়েছে — ' + fmtDate(S.date) + ', ' + fmtTime(S.time) + '।', 'success');
      } else {
        toast(what + ' পাঠানো হচ্ছে…', 'success');
        pollResult(id, S.channel, S.kind, ids.length);
      }
      S.selected = {};
      if (bazar) {
        if (manualBazar) S.manualBazarIds = [];
        else S.bazarTouched = false;
      }
      if (amounts) { S.amounts = {}; S.commonAmounts = {}; S.commonApplied = {}; S.commonSub = 'due'; }
      S.confirmOpen = false;
      S.view = 'main';
      render();
    }).catch(function () {
      clearPendingResult(id);
      S.busy = false; render();
      toast('পাঠানো যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।', 'error');
    });
  }
  var prevBodyOverflow = null;
  var scrollSaveTimer = null;
  function setNativeRefreshOff(off) {
    try {
      if (window.MessAppBridge && window.MessAppBridge.setChatOpen) window.MessAppBridge.setChatOpen(!!off);
    } catch (e) {}
  }
  function open(opts) {
    resumeResult();
    var restored = loadState();
    if (opts && opts.lockSource) {
      S.source = opts.source === 'manual' ? 'manual' : 'main';
      S.lockSource = true;
      S.senderId = String(opts.senderId || '');
      S.senderRole = opts.senderRole === 'sub' ? 'sub' : '';
    } else if (opts === null) {
      S.lockSource = false; S.senderId = ''; S.senderRole = '';
    }
    if (prevBodyOverflow === null) prevBodyOverflow = document.body.style.overflow || '';
    document.body.style.overflow = 'hidden';
    setNativeRefreshOff(true);
    if (!restored) S.view = 'main';
    var cover = document.getElementById('manualRestoreCover');
    if (cover) cover.remove();
    if (root) {
      root.style.display = 'block';
      render(false);
      if (restored && savedScroll) root.scrollTop = savedScroll;
      saveState();
      return;
    }
    root = document.createElement('div');
    root.id = 'manualSmsCallPage';
    root.style.cssText = 'position:fixed;inset:0;z-index:9000;overflow-y:auto;background:#F2F8F4;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y';
    root.onscroll = function () {
      if (scrollSaveTimer) return;
      scrollSaveTimer = setTimeout(function () { scrollSaveTimer = null; saveState(); }, 200);
    };
    window.addEventListener('pagehide', saveState);
    document.body.appendChild(root);
    render(false);
    if (restored && savedScroll) root.scrollTop = savedScroll;
    saveState();
  }
  function close() {
    stopLockTimer();
    clearState();
    S.lockSource = false; S.senderId = ''; S.senderRole = '';
    S.confirmOpen = false;
    S.manualMeetingDate = '';
    S.manualMeetingTime = '20:00';
    S.manualMeetingTimeSelected = false;
    S.manualMeetingPlace = '';
    S.manualFixedDate = '';
    S.manualFixedSlots = [];
    S.manualBazarDate = '';
    S.manualBazarIds = [];
    S.hisabMonth = '';
    S.date = '';
    S.time = '16:00';
    S.dateSelected = false;
    S.timeSelected = false;
    S.bazarTouched = false;
    setNativeRefreshOff(false);
    if (prevBodyOverflow !== null) { document.body.style.overflow = prevBodyOverflow; prevBodyOverflow = null; }
    var cover = document.getElementById('manualRestoreCover');
    if (cover) cover.remove();
    if (root) root.style.display = 'none';
  }
  window.MANUALSMS = { open: open, close: close, resumeResult: resumeResult };
  resumeResult();
})();
