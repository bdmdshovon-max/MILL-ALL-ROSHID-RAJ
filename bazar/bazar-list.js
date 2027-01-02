/* বাজার তালিকা (fix826: দর অ্যাশ রঙ index-এর #app input !important নিয়মের উপরেও জেতে (শক্ত সিলেক্টর+inline !important)। fix825: সেভ/আগে থেকে বসানো দর সবসময় অ্যাশ (দর লেখার মতোই), নিজে বদলালে গাঢ়, সেভ করলে আবার অ্যাশ; তালিকায় ঢোকার সময় ক্লাউড থেকে নতুন দর আনা হয়। fix824: নমুনা ১১৩ — সেভ করা দর অ্যাশ (দর লেখার মতোই), বদলালে গাঢ়; সার্চে নং/সিরিয়াল দিয়েও খোঁজা যাবে। fix823: নমুনা ১১২ — মেইন অ্যাডমিনের বাজার এডিট পেজ (নাম/একক KG-GM/দর এডিট, সেভ করা আছে বক্স+এডিট বাটন, এডিটে সেভ+সিলেক্ট ডিলিট); সাব-অ্যাডমিনের তালিকায় দর অ্যাশ, বদলালে গাঢ় ও সেভে মেইন পেজেও বদলায়; একক মেইনের সেভ করা অনুযায়ী আসে, দিনের বদল মেইনেরটা বদলায় না। fix821: মোট প্রদান ক্যালকুলেশনে নেই — অবশিষ্ট/বাড়তি শুধু মোট বাজেট − মোট খরচ; প্রদান শুধু PDF-এ দেখানোর জন্য সেভ থাকে। fix820: ২য় পেজে লেবেল ও ছোট লেখার ফাঁক কম; বাড়তি হলে লেখা+বক্স লাল, অবশিষ্ট হলে সবুজ, খরচ না লিখলে অ্যাশ। fix819: নমুনা ১০৩ — তালিকার পরে সর্বমোট+পরের ধাপ, ২য় পেজে বাজেট/আনুমানিক/প্রদান/খরচ/অবশিষ্ট/মিল সংখ্যা/ছোট খাবার মেনু/কনফার্ম; হিসাব সেভ আগের মতোই। fix635: হিসাব শিট প্রিভিউও একই জুমে; fix634: PDF প্রিভিউ ফুল-পেজ ফিট, হালকা বর্ডার+ফাঁকে দুই পেজ আলাদা, শুধু পেজে পিঞ্চ/ডাবল-ট্যাপ জুম — অ্যাপ+লিংক, মিলশিট+বাজার; প্রিন্ট/PDF অপরিবর্তিত। fix630: PDF হাব থেকে এলে ← ফিরুন, প্রিন্ট/সেভ আলাদা বাটন; fix629: নমুনা ৯ — মাছ/মাংস থেকে ২টা ও অন্যান্য থেকে ১টা কম (মোট ১১০), সর্বমোট মূল্য টেবিলের নিচে লাগানো, মোট বাজেট/প্রদান/খরচ/অবশিষ্ট পাশাপাশি দুইটা দুইটা বড় বক্স, মিল সংখ্যার পাশে দৈনিক খাবার মেনু (শুধু কনফার্ম করা মেনু); fix612 — lazy-loaded module; bridge: window.__BL */
(function(){
'use strict';
var B=window.__BL||{};
var ITEMS=["চাল (দুপুর)", "চাল (রাত)", "চাল (সকাল)", "চাল (তামরি)", "চাল (আতব)", "তেল", "সরিষা তেল", "জিরা", "গরম মসলা", "হলুদ গুঁড়া", "মরিচ গুঁড়া", "লবণ", "শুকনা মরিচ", "ডাল (মসুর)", "ডাল (মুগ)", "(মসুর + মুগ) ডাল", "বুটের ডাল", "ছোলা", "মাংসের মসলা", "পাঁচ ফোড়ন", "ধুনিয়া গুঁড়া", "জিরা গুঁড়া", "তেজপাতা", "হুইল / সাবান", "রোস্ট মসলা", "বিরিয়ানির মসলা", "কুমড়ো বড়ি", "", "", "", "", "", "", "", "আলু", "দেশি আলু", "ছোট আলু", "পেঁয়াজ", "আদা", "রসুন", "কাঁচা মরিচ", "বেগুন", "পটল", "ঢেঁড়স", "করলা", "কাঁকরোল", "মিষ্টি কুমড়া", "চাল কুমড়া", "লাউ", "ওল", "পেঁপে", "শাক (লাল)", "শাক (সবুজ)", "শাক (কলমি)", "শাক (পুঁই)", "শাক (পালং)", "মূলা (শাক)", "বরবটি", "সিম", "ডুমুর", "কাঁচা কলা", "কচু", "কচু (শাক)", "কচু (লতি)", "মূলা", "সাজনা", "সজনে ডাঁটা", "ডাঁটা", "কপি (ফুল)", "কপি (বাঁধা)", "ব্রকলি", "ধুন্দুল", "ঝিঙা", "চিচিঙ্গা", "ধনিয়া পাতা", "কলার (মোচা)", "কলার (থোর)", "কাঁচা কাঁঠাল", "মটরশুঁটি", "পেঁয়াজের পাতা", "পুঁই শাকের ফুল", "শসা / ফিরা", "গাজর", "টমেটো", "লেবু", "", "", "", "", "", "", "", "", "মাংস - (মুরগি)", "মাংস - (হাঁস)", "মাংস - (খাসি)", "মাংস - (গরু)", "মাছ - (বড়)", "মাছ - (ছোট)", "ডিম - (সাদা)", "ডিম - (লাল)", "", "", "", "কুলি", "", "", "", "", ""];
var SEC={1:'মুদি বাজার',35:'কাঁচা বাজার',94:'মাছ / মাংস / ডিম বাজার',105:'অন্যান্য'};
var store=null,loading=false,loaded=false,storeAt=0,draft=null,searchQ='',view='list',pdfReturn='list',scrollTotals=false,step=1,stepDate='';
var catEdit=false,catDraft=null,catSel={},catDelArm=false; /* fix823 বাজার এডিট */
function setStep(n,date){step=n===2?2:1;stepDate=date||stepDate||'';try{sessionStorage.setItem('bazarListStep',JSON.stringify({s:step,d:stepDate}))}catch(e){}}
function getStep(date){if(stepDate===date)return step;try{var v=JSON.parse(sessionStorage.getItem('bazarListStep')||'null');if(v&&v.d===date){step=v.s===2?2:1;stepDate=date;return step}}catch(e){}step=1;stepDate=date;return step}
function esc(s){return B.esc?B.esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function bn(v){return B.bn?B.bn(String(v)):String(v)}
function num(v){var n=parseFloat(String(v==null?'':v).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)}));return isNaN(n)?0:n}
function fmt(n){n=Math.round((Number(n)||0)*100)/100;return bn(n%1?n.toFixed(2).replace(/0$/,''):String(n))}
function today(){return B.today?B.today():new Date().toISOString().slice(0,10)}
function weekday(d){var p=String(d).split('-').map(Number);return ['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'][new Date(p[0],p[1]-1,p[2]).getDay()]||''}
function monthLabel(d){var p=String(d).split('-').map(Number);return ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'][p[1]-1]+' - '+bn(p[0])}
function dateBn(d){var p=String(d).split('-');return bn(p[2]+'/'+p[1]+'/'+p[0])}
function cacheRead(){try{return JSON.parse(localStorage.getItem('bazarListStore')||'null')}catch(e){return null}}
function cacheWrite(){try{localStorage.setItem('bazarListStore',JSON.stringify(store))}catch(e){}}

function mapOld(i){i=+i;if(i<=29)return i;if(i<=83)return i+5;if(i===84)return 94;if(i===85)return 95;if(i===86)return 96;if(i===87)return 98;if(i===88)return 99;if(i===89)return 100;if(i<=91)return i+12;if(i===92)return 107;return i+15}
function remap110(rows){
 var out={},extra=[];
 Object.keys(rows||{}).forEach(function(k){var i=+k,r=rows[k];
  if(i<=104)out[i]=r;
  else if(i===107)out[105]=r;
  else if(r&&(r.name||r.qty!==''&&r.qty!=null||r.ps!==''&&r.ps!=null||r.hl||r.ov))extra.push(r);});
 [102,103,104,106,107,108,109,110].forEach(function(i){if(extra.length&&!out[i])out[i]=extra.shift()});
 return out;
}
function migrateStore(st){
 if(st&&st.v2&&!st.v3){
  Object.keys(st.lists||{}).forEach(function(d){var rec=st.lists[d];if(rec&&rec.rows)rec.rows=remap110(rec.rows);if(rec)rec.v3=1});
  var pr={};Object.keys(st.prices||{}).forEach(function(k){var i=+k;if(i<=104)pr[i]=st.prices[k];else if(i===107)pr[105]=st.prices[k]});
  st.prices=pr;st.v3=1;return st;
 }
 if(!st||st.v2)return st;
 var lists={};
 Object.keys(st.lists||{}).forEach(function(d){var rec=st.lists[d];if(!rec||rec.v2){lists[d]=rec;return}
  var rows={};Object.keys(rec.rows||{}).forEach(function(k){var r=rec.rows[k],nk=mapOld(k);
   if(+k===86&&r&&!r.name)r.name='মাংস - (গরু / খাসি)';
   if(+k===89&&r&&!r.name)r.name='ডিম - (সাদা / লাল)';
   rows[nk]=r});
  rec.rows=rows;rec.v2=1;lists[d]=rec});
 st.lists=lists;
 var prices={};Object.keys(st.prices||{}).forEach(function(k){prices[mapOld(k)]=st.prices[k]});
 st.prices=prices;st.v2=1;return migrateStore(st);
}
function ensureStore(cb,force){
 if(loaded&&!force){cb&&cb();return}
 if(force===true&&loaded&&Date.now()-storeAt<3000){cb&&cb();return}
 if(!store)store=catFix(migrateStore(cacheRead())||{lists:{},prices:{},v2:1,v3:1});
 if(loading)return; loading=true;
 var done=function(){loading=false;loaded=true;storeAt=Date.now();if(draft&&!draft.dirty)draft=null;if(catDraft&&!catEdit)catDraft=null;cacheWrite();if(B.render)B.render();cb&&cb()};
 if(!B.cloudRef){setTimeout(function(){if(B.cloudRef){loading=false;ensureStore(cb,force)}else done()},2500);return}
 try{B.cloudRef('bazarlist').get().then(function(snap){
   var raw=snap&&snap.exists?snap.data():null;
   var parsed=raw&&typeof raw.data==='string'?JSON.parse(raw.data):null;
   if(parsed&&parsed.lists){var prev=store,prevAt=storeAt;store=catFix(migrateStore(parsed));
     if(prev&&prev.lists&&prevAt)Object.keys(prev.lists).forEach(function(d){var lr=prev.lists[d],cr=store.lists[d];
       if(lr&&num(lr.updatedAt)>prevAt&&(!cr||num(lr.updatedAt)>num(cr.updatedAt)))store.lists[d]=lr});}
   done();
 }).catch(done)}catch(e){done()}
}
function catFix(st){if(!st.names)st.names={};if(!st.units)st.units={};if(!st.catDel)st.catDel={};if(!st.prices)st.prices={};return st}
function catName(i){if(store&&store.catDel&&store.catDel[i])return '';return (store&&store.names&&store.names[i])||ITEMS[i-1]||''}
function catUnit(i){return store&&store.units&&store.units[i]==='GM'?'GM':'KG'}
function rowName(i,r){return r.name||catName(i)||(((r.qty!==''&&r.qty!=null)||(r.ps!==''&&r.ps!=null)||r.hl||r.ov)?ITEMS[i-1]||'':'')}
function rateAsh(r,i){return !!r&&r.rate!==''&&r.rate!=null&&((r.rate0!==''&&r.rate0!=null&&num(r.rate0)===num(r.rate))||(store&&store.prices&&store.prices[i]!=null&&num(store.prices[i])===num(r.rate)))}
function rowTotal(r){
 if(!r)return 0;
 if(r.total!==''&&r.total!=null&&r.ov)return num(r.total);
 var q=num(r.qty),rate=num(r.rate),ps=num(r.ps);
 if(q>0&&rate>0)return (r.unit==='GM'?q/1000:q)*rate;
 if(ps>0&&rate>0)return ps*rate;
 return 0;
}
function grandTotal(d){var t=0;Object.keys(d.rows||{}).forEach(function(k){t+=rowTotal(d.rows[k])});return t}
function newDraft(date){
 var saved=store&&store.lists?store.lists[date]:null;
 var rows={};
 for(var i=1;i<=110;i++){
   var s=saved&&saved.rows?saved.rows[i]:null;
   rows[i]=s?{name:s.name||'',qty:s.qty==null?'':s.qty,unit:((s.qty!==''&&s.qty!=null)||(s.ps!==''&&s.ps!=null)||s.hl||s.ov||s.name)?s.unit||catUnit(i):catUnit(i),ps:s.ps==null?'':s.ps,rate:s.rate==null?'':s.rate,rate0:s.rate==null?'':s.rate,total:s.total==null?'':s.total,ov:!!s.ov,hl:!!s.hl}
     :{name:'',qty:'',unit:catUnit(i),ps:'',rate:(store&&store.prices&&store.prices[i]!=null?store.prices[i]:''),rate0:(store&&store.prices&&store.prices[i]!=null?store.prices[i]:''),total:'',ov:false,hl:false};
 }
 var sw=saved&&saved.who?saved.who:'',bw=B.who?B.who(date):'';if(sw&&bw&&bw.indexOf(sw+' (')===0)sw=bw;
 var ci=B.cardInfo?B.cardInfo(date):null;
 return {date:date,who:sw||bw,budget:saved&&saved.budget!=null&&saved.budget!==''?saved.budget:(ci?ci.budget:''),budgetAuto:saved?!!saved.budgetAuto:!(ci&&ci.budget!==''&&ci.budget!=null),paid:saved&&saved.paid!=null?saved.paid:'',spent:saved&&saved.spent!=null&&saved.spent!==''?saved.spent:(ci?ci.spent:''),rows:rows,dirty:false};
}
function getDraft(date){
 ensureStore();
 if(!draft||draft.date!==date){draft=newDraft(date);if(B.ensureMonth)B.ensureMonth(date)}
 else if(!draft.who&&B.who){var w=B.who(date);if(w)draft.who=w}
 return draft;
}
function persistLocal(){if(!store)store={lists:{},prices:{}};store.lists[draft.date]=serialize();cacheWrite()}
function serialize(){
 var rows={};
 Object.keys(draft.rows).forEach(function(k){var r=draft.rows[k];
   if(r.name||r.qty!==''||r.ps!==''||r.hl||r.ov)rows[k]={name:r.name,qty:r.qty,unit:r.unit,ps:r.ps,rate:r.rate,total:r.ov?r.total:'',ov:!!r.ov,hl:!!r.hl};
   else if(r.rate!==''&&store&&store.prices&&String(store.prices[k])!==String(r.rate))rows[k]={name:'',qty:'',unit:r.unit,ps:'',rate:r.rate,total:'',ov:false,hl:false};
 });
 return {v2:1,v3:1,date:draft.date,who:draft.who,budget:effBudget(draft,draft.date),budgetAuto:!!draft.budgetAuto,paid:draft.paid,spent:draft.spent,rows:rows,total:Math.round(grandTotal(draft)*100)/100,updatedAt:Date.now()};
}
function save(){
 if(B.canDate&&draft&&!B.canDate(draft.date)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');return}
 persistLocal();
 var rec=serialize(),date=draft.date;
 var prices={};Object.keys(draft.rows).forEach(function(k){if(draft.rows[k].rate!=='')prices[k]=draft.rows[k].rate});
 var ok=function(){Object.keys(draft.rows).forEach(function(k){draft.rows[k].rate0=draft.rows[k].rate});draft.dirty=false;if(B.onSave)B.onSave(rec);if(B.toast)B.toast('বাজার তালিকা সেভ হয়েছে।','success');if(B.render)B.render()};
 var fail=function(){if(B.toast)B.toast('ইন্টারনেটে সেভ করা গেল না — এই ফোনে সেভ আছে, আবার সেভ করুন।','error')};
 if(!B.cloudRef||!B.cloudDb){fail();return}
 try{
  B.cloudDb().runTransaction(function(tx){
   var ref=B.cloudRef('bazarlist');
   return tx.get(ref).then(function(snap){
     var raw=snap&&snap.exists?snap.data():null;
     var parsed=raw&&typeof raw.data==='string'?catFix(migrateStore(JSON.parse(raw.data))):{lists:{},prices:{},v2:1,v3:1};
     if(!parsed.lists)parsed.lists={}; catFix(parsed);
     parsed.lists[date]=rec;
     Object.keys(prices).forEach(function(k){parsed.prices[k]=prices[k]});
     store=parsed;loaded=true;storeAt=Date.now();cacheWrite();
     tx.set(ref,{data:JSON.stringify(parsed),updatedAt:Date.now()});
   });
  }).then(ok).catch(fail);
 }catch(e){fail()}
}

var CSS='.bl-in{height:32px;border:1px solid #CBD5E1;border-radius:10px;padding:0 4px;font-size:13px;font-weight:700;text-align:center;width:100%;box-sizing:border-box;background:#fff;color:#0F172A;outline:none}'
+'.bl-in:focus{border-color:#059669}input[id^="bl-rate-"]::placeholder{color:#94A3B8;opacity:1}#app div.bl-row input.bl-in.bl-rate-ash{color:#94A3B8!important;font-weight:600!important}.bl-row{display:grid;grid-template-columns:30px 1fr 74px 52px 52px 56px;gap:5px;align-items:center;padding:5px 6px;border-bottom:1px solid #E2E8F0}'
+'.bl-row.hl{background:#D1D5DB}.bl-no{background:#E2E8F0;border-radius:8px;text-align:center;font-size:12px;font-weight:800;color:#475569;padding:5px 0}'
+'.bl-name{font-size:13.5px;font-weight:700;color:#0F172A;cursor:pointer;line-height:1.25}.bl-tot{background:#E6F2ED;border-radius:10px;height:32px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#065F46}'
+'.bl-unit{font-size:9px;font-weight:800;color:#fff;border:none;border-radius:6px;padding:2px 4px;cursor:pointer}'
+'.bl-sec{text-align:center;font-weight:800;font-size:15px;padding:7px}'
+'.bl-sheet{font-family:"AdorshoDigits","Noto Sans Bengali","Hind Siliguri",sans-serif;background:#fff;color:#000;width:794px;min-width:794px;margin:0 auto;box-sizing:border-box}'
+'.bl-page{width:794px;height:1123px;padding:15px 11.34px 0;box-sizing:border-box;position:relative;overflow:hidden;background:#fff;page-break-after:always}'
+'.bl-sheet *{box-sizing:border-box}.bl-h1{text-align:center;font-size:24px;font-weight:800;line-height:30px}'
+'.bl-addr{text-align:center;font-size:13px;line-height:17px}'
+'.bl-sub{text-align:center;font-size:15px;font-weight:700;line-height:20px;margin-top:3px}'
+'.bl-bc{position:absolute;top:19px;right:25px;width:128px;text-align:center}.bl-bc .code{font-size:10px;line-height:12px;letter-spacing:1px}'
+'.bl-hrow{display:flex;gap:14px;margin-top:7px}.bl-hbox{display:flex;border:1.2px solid #333;border-radius:9px;overflow:hidden;height:24px;font-size:13px;background:#fff}'
+'.bl-hbox .lb{background:#E5E7EB;flex:none;display:flex;align-items:center;justify-content:center;line-height:1.2;padding-top:5px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-hbox .vl{flex:1;display:flex;align-items:center;justify-content:center;line-height:1.2;padding-top:5px;font-weight:700;white-space:nowrap;overflow:hidden}'
+'.bl-hbox span{display:block;transform:translateY(-0.75px)}'
+'.bl-pageno{text-align:right;font-size:11px;margin-top:5px}.bl-pageno b{font-weight:800}'
+'.bl-tables{display:flex;gap:10px;margin-top:4px;align-items:flex-start}'
+'.bl-sheet table{border-collapse:collapse;table-layout:fixed;width:380.67px}'
+'.bl-sheet td{border:1px solid #333;height:26px;font-size:14.5px;line-height:22px;text-align:center;vertical-align:middle;padding:2px 2px 0;white-space:nowrap;overflow:hidden}'
+'.bl-p2l td{height:26.2px;line-height:22px}.bl-p2r td{height:27.9px;line-height:23px}'
+'.bl-sheet td.bl-nm{text-align:left;padding-left:6px}'
+'.bl-sheet td.bl-sno{background:#E5E7EB;font-weight:700;font-size:13px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-sheet tr.bl-hd td{background:#E5E7EB;font-weight:700;font-size:13.5px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-sheet td.bl-head2{background:#E5E7EB;font-weight:800;font-size:13px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-sheet tr.bl-hl td{background:#D1D5DB!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-sheet small{font-size:9px}.bl-next{text-align:right;color:#64748B;font-size:12px;margin-top:10px}'
+'.bl-p2head{text-align:center;font-size:15px;font-weight:700;line-height:20px}.bl-p2sub{text-align:center;font-size:12px;line-height:16px}'
+'.bl-p2no{position:absolute;top:15px;right:11.34px;font-size:11px}.bl-p2no b{font-weight:800}'
+'.bl-total{display:flex;border:1.2px solid #333;border-top:none;border-radius:0 0 9px 9px;overflow:hidden;height:38px;width:380.67px;margin:0;font-size:14px;background:#fff}'
+'.bl-total .lb{background:#E5E7EB;width:200px;flex:none;font-weight:700;display:flex;align-items:center;justify-content:center;padding-top:4px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-total .vl{flex:1;display:flex;align-items:center;justify-content:center;font-weight:800;padding-top:4px}'
+'.bl-mid{display:flex;gap:13px;margin-top:44px;align-items:flex-start}'
+'.bl-meal{width:380.67px;border:1.2px solid #333;border-radius:10px;overflow:hidden}.bl-meal table{width:100%}.bl-meal td{border-color:#555;height:32.75px;line-height:28px;font-size:13.5px}'
+'.bl-meal .ash{background:#E5E7EB;print-color-adjust:exact;-webkit-print-color-adjust:exact}.bl-meal .big{font-weight:800;font-size:15px}'
+'.bl-buds{width:380.67px;display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:17px}'
+'.bl-bud{display:flex;border:1.2px solid #333;border-radius:9px;overflow:hidden;height:37px;font-size:13px;background:#fff}'
+'.bl-bud .lb{background:#E5E7EB;width:95px;flex:none;font-weight:700;display:flex;align-items:center;justify-content:center;line-height:1.2;padding-top:4px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-bud .vl{flex:1;display:flex;align-items:center;justify-content:center;line-height:1.2;padding-top:4px}'
+'.bl-menu{width:377.66px;margin-top:-11px;border:1.2px solid #333;border-radius:10px;overflow:hidden;background:#fff}'
+'.bl-menu .hd{background:#E5E7EB;height:19px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;padding-top:3px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-menu .rw{display:flex;border-top:1px solid #333;height:41.33px}'
+'.bl-menu .lb{background:#E5E7EB;width:42.5px;flex:none;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center;padding-top:3px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-menu .vl{flex:1;display:flex;align-items:center;padding:2px 8px 0;font-size:13px;line-height:1.35;overflow:hidden}'
+'.bl-note-line{text-align:center;font-size:14.5px;margin-top:18px}'
+'.bl-end{display:flex;gap:10px;margin-top:8px;align-items:stretch}'
+'.bl-notebox{width:529.34px;height:115px;border:1.2px solid #CBD5E1;border-radius:10px;overflow:hidden;display:flex;background:#fff}'
+'.bl-notebox .lb{background:#F1F5F9;width:114px;flex:none;color:#94A3B8;font-size:13px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-sigs{width:232px;display:flex;flex-direction:column;gap:5px}'
+'.bl-sig{border:1.2px solid #333;border-radius:10px;overflow:hidden;height:55px;display:flex;background:#fff}'
+'.bl-sig .lb{background:#E5E7EB;width:94px;flex:none;font-weight:700;font-size:12.5px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-sig .sp{flex:1}'
+'@media(max-width:430px){.bl-row{grid-template-columns:28px 1fr 68px 46px 46px 50px;gap:4px;padding:5px 4px}.bl-name{font-size:12.5px}}';
function injectCss(){if(document.getElementById('bl-css'))return;var s=document.createElement('style');s.id='bl-css';s.textContent=CSS;document.head.appendChild(s)}

/* fix634: PDF preview — full-page fit, white bg, light border+gap between pages, page-only zoom.
   Applies to meal + bazar previews in app and ?sheet=1 link. Print/save output unchanged (print CSS resets). */
function pdfPreviewCss(){
 if(document.getElementById('pdfz-css'))return;
 var s=document.createElement('style');s.id='pdfz-css';
 s.textContent='.pdfz{background:#fff!important;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none}'
 +'.pdfz::-webkit-scrollbar{display:none}'
 +'.pdfz-stage{touch-action:none}'
 +'.pdfz-page{border:1px solid #D1D5DB!important;box-shadow:0 2px 10px rgba(15,23,42,.08)!important;margin:0 auto 18px!important;background:#fff!important;box-sizing:border-box!important}'
 +'@media print{.pdfz{overflow:visible!important}.pdfz-stage{zoom:1!important}.pdfz-page{border:none!important;box-shadow:none!important;margin:0!important}}';
 document.head.appendChild(s);
}
function enhancePdfPreview(wrap){
 if(!wrap||wrap.getAttribute('data-pdfz'))return;
 var bazar=!!wrap.querySelector('.bl-sheet');
 var hisab=!!wrap.querySelector('.hs-sheet');
 var member=!!wrap.querySelector('.mh-sheet');
 var sel=member?'.mh-page':hisab?'.hs-page':bazar?'.bl-page':'.meal-pdf-sheet,.fm-pdf-sheet';
 if(!wrap.querySelector(sel))return;
 pdfPreviewCss();injectCss();
 wrap.setAttribute('data-pdfz','1');wrap.classList.add('pdfz');
 var natural=(hisab||member)?1123:bazar?794:900;
 var stage=document.createElement('div');stage.className='pdfz-stage';stage.style.width=natural+'px';
 while(wrap.firstChild)stage.appendChild(wrap.firstChild);
 wrap.appendChild(stage);
 stage.querySelectorAll(sel).forEach(function(p){p.classList.add('pdfz-page');p.style.width=natural+'px';p.style.minWidth=natural+'px'});
 if(bazar||hisab||member){var sh=stage.querySelector(bazar?'.bl-sheet':member?'.mh-sheet':'.hs-sheet');if(sh){sh.style.width=natural+'px';sh.style.minWidth=natural+'px';sh.style.margin='0'}}
 var zoom=1,fit=1,pointers={},pinch=null,drag=null,moved=false,lastTap=0;
 function apply(){
  fit=wrap.clientWidth?wrap.clientWidth/natural:1;
  stage.style.zoom=String(fit*zoom);
  wrap.setAttribute('data-pdfz-fit',fit.toFixed(4));
  wrap.setAttribute('data-pdfz-zoom',zoom.toFixed(3));
 }
 function setZoom(nz,cx,cy){
  nz=Math.max(1,Math.min(4,nz));
  if(Math.abs(nz-zoom)<0.001){apply();return}
  var r0=stage.getBoundingClientRect(),oldScale=fit*zoom;
  var px=(cx==null?wrap.getBoundingClientRect().left+wrap.clientWidth/2:cx);
  var py=(cy==null?Math.min(window.innerHeight/2,r0.bottom):cy);
  var contentX=(px-r0.left)/oldScale,contentY=(py-r0.top)/oldScale;
  zoom=nz;apply();
  var r1=stage.getBoundingClientRect(),newScale=fit*zoom;
  wrap.scrollLeft+=(r1.left+contentX*newScale)-px;
  window.scrollBy(0,(r1.top+contentY*newScale)-py);
 }
 function pts(){return Object.keys(pointers).map(function(k){return pointers[k]})}
 stage.addEventListener('pointerdown',function(e){
  pointers[e.pointerId]={x:e.clientX,y:e.clientY};moved=false;
  try{stage.setPointerCapture(e.pointerId)}catch(err){}
  var p=pts();
  if(p.length===2){pinch={d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)||1,zoom:zoom};drag=null}
  else drag={x:e.clientX,y:e.clientY};
 });
 stage.addEventListener('pointermove',function(e){
  if(!pointers[e.pointerId])return;
  pointers[e.pointerId]={x:e.clientX,y:e.clientY};
  var p=pts();
  if(p.length>=2&&pinch){
   e.preventDefault();moved=true;
   var d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)||1;
   setZoom(pinch.zoom*d/pinch.d,(p[0].x+p[1].x)/2,(p[0].y+p[1].y)/2);
  }else if(p.length===1&&drag){
   var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.abs(dx)+Math.abs(dy)>2)moved=true;
   if(moved){e.preventDefault();if(zoom>1)wrap.scrollLeft-=dx;window.scrollBy(0,-dy);drag={x:e.clientX,y:e.clientY}}
  }
 },{passive:false});
 function endPointer(e){
  var wasPinch=!!pinch;
  delete pointers[e.pointerId];
  if(pts().length<2)pinch=null;
  if(pts().length===0){
   drag=null;
   if(!moved&&!wasPinch){
    var now=Date.now();
    if(now-lastTap<350){lastTap=0;setZoom(zoom>1?1:2.2,e.clientX,e.clientY)}
    else lastTap=now;
   }
  }else{
   var p=pts()[0];drag={x:p.x,y:p.y};
  }
 }
 stage.addEventListener('pointerup',endPointer);
 stage.addEventListener('pointercancel',endPointer);
 stage.addEventListener('wheel',function(e){
  if(!e.ctrlKey)return;
  e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*0.0015),e.clientX,e.clientY);
 },{passive:false});
 window.addEventListener('resize',function(){if(document.contains(wrap))apply()});
 apply();
 if(window.requestAnimationFrame)requestAnimationFrame(apply);
}
function scanPdfPreviews(){
 document.querySelectorAll('.meal-pdf-screen-wrap:not([data-pdfz])').forEach(enhancePdfPreview);
}
if(window.MutationObserver){
 var pdfzTimer=0;
 new MutationObserver(function(muts){
  var hit=muts.some(function(m){
   return Array.prototype.some.call(m.addedNodes,function(n){
    return n.nodeType===1&&((n.classList&&n.classList.contains('meal-pdf-screen-wrap'))||(n.querySelector&&n.querySelector('.meal-pdf-screen-wrap')));
   });
  });
  if(!hit||pdfzTimer)return;
  pdfzTimer=setTimeout(function(){pdfzTimer=0;scanPdfPreviews()},30);
 }).observe(document.documentElement,{childList:true,subtree:true});
}
scanPdfPreviews();

function mealCounts(date){return B.mealTotals?B.mealTotals(date):{total:{lunch:0,dinner:0,morning:0},extra:{lunch:0,dinner:0,morning:0},grand:{lunch:0,dinner:0,morning:0}}}
var menuStore=null,menuLoaded=false,menuLoading=false,menuCbs=[],menuAt=0;
function ensureMenu(cb){
 /* fix795: বাজার PDF শুধু মেনু পড়বে, খাবারের ক্যাশে লিখবে না — দেরিতে আসা
    পুরনো কপি যাতে ডিলিট/এডিট করা খাবারের তালিকা ঢেকে না দেয়। */
 if(menuLoaded&&Date.now()-menuAt<15000){cb&&cb();return}
 if(cb)menuCbs.push(cb);
 if(!menuStore){try{menuStore=JSON.parse(localStorage.getItem('foodMenuStore')||'null')}catch(e){menuStore=null}}
 if(menuLoading)return;menuLoading=true;
 var done=function(ok){menuLoading=false;if(ok){menuLoaded=true;menuAt=Date.now()}var c=menuCbs;menuCbs=[];c.forEach(function(f){f()});
  var mb=document.getElementById('bl-menu-box');
  if(B.render&&(document.getElementById('bl-sheet')||(ok&&mb&&mb.getAttribute('data-loaded')!=='1')))B.render()};
 if(!B.cloudRef||(B.cloudDb&&!B.cloudDb())){setTimeout(function(){done(false)},300);return}
 try{B.cloudRef('foodmenu').get().then(function(snap){
   var raw=snap&&snap.exists?snap.data():null;
   var parsed=raw&&typeof raw.data==='string'?JSON.parse(raw.data):null;
   if(parsed)menuStore=parsed;
   done(true);
 }).catch(function(){done(false)})}catch(e){done(false)}
}
function menuFor(date){
 var st=menuStore||{};
 var entry=(st.menus||{})[date]||{};
 var menu=(st.confirmedMenus||{})[date]||(entry.confirmed===false?{}:entry);
 var mc=mealCounts(date),out={};
 [['lunch','দুপুর'],['dinner','রাত'],['morning','সকাল']].forEach(function(sl){
  var list=(menu[sl[0]]||[]).filter(Boolean);
  out[sl[0]]=(mc.hasEntry&&!(mc.grand&&mc.grand[sl[0]]))?'মিল OFF':(list.length?list.map(function(x){return '('+x+')'}).join(' + '):'মেনু সিলেক্ট করা হয়নি');
 });
 return out;
}
function menuPlain(date){var mn=menuFor(date),out={};Object.keys(mn).forEach(function(k){out[k]=String(mn[k]||'').replace(/\(([^()]*)\)/g,'$1').replace(/ \+ /g,', ')});return out}
function effBudget(d,date){var mc=mealCounts(date);if(d.budgetAuto&&mc.budgetAuto!=null)return mc.budgetAuto;if(d.budget!==''&&d.budget!=null)return num(d.budget);return mc.budgetAuto||0}
function isMealOff(date){var mc=mealCounts(date);return !!mc.mealOff}

function dateLong(d){var p=String(d).split('-').map(Number);return bn(p[2]+' '+['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'][p[1]-1]+', '+p[0])}
function savedInfo(date){
 var rec=store&&store.lists?store.lists[date]:null;
 if(draft&&draft.date===date&&draft.dirty)rec=serialize();
 var has=!!(rec&&((rec.rows&&Object.keys(rec.rows).length)||rec.who||rec.budget!==''&&rec.budget!=null||rec.paid!==''&&rec.paid!=null||rec.spent!==''&&rec.spent!=null||num(rec.total)>0));
 var total=0;
 if(rec){if(rec.total!=null&&rec.total!=='')total=num(rec.total);else if(rec.rows)Object.keys(rec.rows).forEach(function(k){total+=rowTotal(rec.rows[k])})}
 var who=(rec&&rec.who)||(B.who?B.who(date):'');
 var done=has&&rec.spent!==''&&rec.spent!=null;
 return {has:has,done:done,who:who||'',total:Math.round(total)};
}
function renderDateList(){
 injectCss();if(view!=='datelist'){view='datelist';ensureStore(null,true)}else ensureStore();
 var now=today().split('-').map(Number);
 var y=(B.state&&B.state.selectedYear)||now[0];
 var m=(B.state&&B.state.selectedMonth!=null)?B.state.selectedMonth:now[1]-1;
 var days=new Date(y,m+1,0).getDate(),td=today(),cards='';
 for(var d=1;d<=days;d++){
  var date=y+'-'+('0'+(m+1)).slice(-2)+'-'+('0'+d).slice(-2);
  var info=savedInfo(date),isToday=date===td,off=isMealOff(date);
  var dp=date.split('-').map(Number),locked=new Date()<new Date(dp[0],dp[1]-1,dp[2]-1,20,0,0);
  var btnStyle='width:118px;height:26px;flex:none;padding:0;border-radius:9999px;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;cursor:pointer;';
  var btn=locked?'<button type="button" disabled style="'+btnStyle+'border:1px solid #E5E7EB;background:#E5E7EB;color:#64748B;cursor:not-allowed"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>এখনো সময় আসেনি</button>'
    :info.done?'<button type="button" style="'+btnStyle+'border:1px solid #059669;background:#059669;color:#FFFFFF">দেখুন ✓</button>'
    :info.has?'<button type="button" style="'+btnStyle+'border:1px solid #2563EB;background:#2563EB;color:#FFFFFF">এডিট করুন</button>'
    :'<button type="button" style="'+btnStyle+'border:1px solid #334155;background:#334155;color:#FFFFFF">তৈরি করুন</button>';
  var th='border:1px solid #E5E7EB;padding:2px 6px;background:#F8FAFC;font-weight:400';
  var tdStyle='border:1px solid #E5E7EB;padding:2px 6px;font-size:11px';
  cards+='<div '+(locked?'':'onclick="BAZARLIST.openDate(\''+date+'\')" ')+'style="border:2px solid '+(isToday?'#059669':'#E5E7EB')+';border-radius:16px;overflow:hidden;background:#FFFFFF;cursor:'+(locked?'default':'pointer')+'">'
   +'<div style="background:#F1F5F9;padding:5px 12px;font-size:12px;display:flex;justify-content:space-between;align-items:center">'
   +'<span style="color:'+(isToday?'#DC2626':(info.done||off)?'#059669':'#000000')+';font-weight:700">📅 '+dateLong(date)
   +(isToday?' <span data-today="1" style="background:#059669;color:#FFFFFF;border-radius:9999px;padding:1px 8px;font-size:10px;font-weight:700;vertical-align:1px">আজ</span>':'')+'</span>'
   +'<span style="color:#64748B;font-weight:400">'+weekday(date)+'</span></div>'
   +(off?'<div style="padding:8px 12px;background:#FFFFFF"><div style="border:1px solid #FECACA;background:#FEF2F2;border-radius:14px;padding:14px 12px;text-align:center"><div style="color:#E11D48;font-size:17px;font-weight:800;line-height:1.3">মিল OFF</div><div style="font-size:12px;color:#64748B;margin-top:4px">এই তারিখে সারাদিনের মিল অফ ছিল</div></div></div></div>'
   :'<div style="padding:8px 12px;background:#FFFFFF;display:flex;justify-content:space-between;align-items:center;gap:8px">'
   +'<span style="width:200px;flex:none;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;display:inline-block">'
   +'<table style="width:100%;border-collapse:collapse;font-size:9px;text-align:center;line-height:1.1;font-weight:400;table-layout:fixed"><colgroup><col style="width:128px"><col style="width:72px"></colgroup>'
   +'<tr><th style="'+th+'">বাজারকারী</th><th style="border:1px solid #E5E7EB;padding:2px 6px;background:#FEE2E2;font-weight:400">সর্বমোট মূল্য</th></tr>'
   +'<tr><td style="'+tdStyle+';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(info.who||'—')+'</td>'
   +'<td style="'+tdStyle+'"><b style="color:#DC2626">৳'+info.total+'</b></td></tr></table></span>'
   +btn+'</div></div>');
 }
 return '<div class="space-y-5 animate-fade-up"><button type="button" onclick="BAZARLIST.goHome()" class="member-back-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-800 border border-slate-600 text-white text-xs font-extrabold shadow-sm">← হোমে ফিরুন</button><div class="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5"><h2 class="font-extrabold text-slate-900 text-base">বাজার তালিকা</h2><p class="text-xs text-slate-500">তারিখ অনুযায়ী বাজার তালিকা তৈরি বা এডিট করুন</p></div>'
  +'<div style="display:flex;flex-direction:column;gap:12px">'+cards+'</div>'
  +'<p style="text-align:center;font-size:12px;color:#64748B;margin:0">আগের দিন রাত ৮টা থেকে ওই তারিখের তালিকা লেখা যাবে</p></div>';
}
function scheduleTotalsScroll(){
 if(B.state&&B.state.bazarScrollTotals){B.state.bazarScrollTotals=false;scrollTotals=true}
 if(!scrollTotals)return;scrollTotals=false;
 [60,400].forEach(function(ms){setTimeout(function(){var e=document.getElementById('bl-totals');if(e)e.scrollIntoView({behavior:'auto',block:'start'})},ms)});
}
function renderPage(){
 if(B.state&&B.state.bazarListOpen)view='edit';
 if(view!=='edit')return renderDateList();
 injectCss();
 var date=(B.state&&B.state.bazarListDate)||today();
 if(B.safeDate)date=B.safeDate(date);
 var d=getDraft(date),mc=mealCounts(date),gt=grandTotal(d);
 var budget=effBudget(d,date);if(d.budgetAuto)d.budget=budget;
 var spent=num(d.spent),hasSpent=d.spent!==''&&d.spent!=null;
 var base=budget;
 var remLabel=hasSpent&&spent>base?'বাড়তি':'অবশিষ্ট';
 var remVal=hasSpent?Math.abs(base-spent):null;
 var remCol=!hasSpent?'#0F172A':(spent>base?'#DC2626':'#059669');
 var remBox=!hasSpent?'background:#F1F5F9;border:1px solid #E2E8F0;color:#64748B':(spent>base?'background:#FEE2E2;border:1px solid #FECACA;color:#DC2626':'background:#D1FAE5;border:1px solid #A7F3D0;color:#065F46');
 if(B.state&&B.state.bazarScrollTotals){B.state.bazarScrollTotals=false;setStep(2,date)}
 if(getStep(date)===2){
  ensureMenu();
  var mn=menuPlain(date);
  var rowLab=function(t,sub,col){return '<span style="min-width:0;display:block;line-height:1.15"><span style="font-size:15px;font-weight:800;line-height:1.15;color:'+(col||'#0F172A')+'">'+t+'</span><small style="display:block;margin-top:1px;font-size:11px;line-height:1.15;color:#64748B;font-weight:600">'+sub+'</small></span>'};
  var h2='<div class="space-y-3" style="max-width:560px;margin:0 auto">';
  h2+='<div id="bl-step2" style="background:#fff;border:1px solid #E2E8F0;border-radius:20px;padding:14px;margin-top:14px">';
  h2+='<button type="button" onclick="BAZARLIST.backStep()" style="height:34px;padding:0 16px;border:none;border-radius:999px;background:#0F172A;color:#fff;font-size:13px;font-weight:800;cursor:pointer">← আগের ধাপ</button>';
  h2+='<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:16px">'+rowLab('মোট বাজেট','অটোমেটিক • গেস্ট বাদে')
    +(mc.mealOff?'<span style="width:130px;height:38px;flex:none;display:flex;align-items:center;justify-content:center;border:1px solid #FECACA;background:#FEF2F2;border-radius:10px;color:#DC2626;font-weight:800">মিল OFF</span>'
    :'<input class="bl-in" style="width:130px;height:38px;flex:none" inputmode="decimal" value="'+esc(budget)+'" oninput="BAZARLIST.field(\'budget\',this.value)">')+'</div>';
  h2+='<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px"><span style="min-width:0;display:block;line-height:1.15"><span style="font-size:15px;font-weight:800;line-height:1.15;color:#0F172A">সর্বমোট মূল্য</span> <small style="font-size:11.5px;color:#64748B;font-weight:600">(আনুমানিক)</small></span>'
    +'<span id="bl-grand-est" style="width:130px;height:38px;flex:none;display:flex;align-items:center;justify-content:center;background:#F1F5F9;border:1px solid #CBD5E1;border-radius:10px;color:#64748B;font-size:14px;font-weight:800">'+fmt(gt)+' টাকা</span></div>';
  h2+='<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px">'+rowLab('মোট প্রদান','লিখতে পারবেন')
    +'<input class="bl-in" style="width:130px;height:38px;flex:none" inputmode="decimal" value="'+esc(d.paid)+'" oninput="BAZARLIST.field(\'paid\',this.value)"></div>';
  h2+='<div style="border:1.5px dashed #F59E0B;background:#FFFBEB;border-radius:14px;padding:12px;margin-top:14px">'
    +'<div style="text-align:center;font-weight:800;color:#C2410C;margin-bottom:8px">বাজার করে আসার পর লিখুন</div>'
    +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span style="min-width:0;display:block;line-height:1.15"><span style="font-size:14px;font-weight:800;line-height:1.15;color:#0F172A">সর্বমোট বাজার</span> <small style="font-size:11.5px;color:#64748B;font-weight:600">(মোট খরচ)</small><small style="display:block;margin-top:1px;font-size:11px;line-height:1.15;color:#64748B;font-weight:600">লিখতে পারবেন</small></span>'
    +'<input class="bl-in" style="width:130px;height:38px;flex:none" inputmode="decimal" value="'+esc(d.spent)+'" oninput="BAZARLIST.field(\'spent\',this.value)"></div>'
    +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:8px">'+rowLab('<span id="bl-rem-label">'+remLabel+'</span>','অটোমেটিক',remCol)
    +'<span class="bl-tot" id="bl-rem" style="width:130px;height:38px;flex:none;box-sizing:border-box;'+remBox+'">'+(remVal==null?'':fmt(remVal))+'</span></div></div>';
  h2+='<div style="text-align:center;font-size:11.5px;color:#64748B;margin-top:8px">কনফার্ম করলে অবশিষ্ট বাজার হিস্ট্রিতে যাবে</div>';
  h2+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:12px">'
    +[['দুপুর','lunch'],['রাত','dinner'],['সকাল','morning']].map(function(s){
      return '<div style="background:#E6F2ED;border:1px solid #A7F3D0;border-radius:12px;padding:7px;text-align:center"><div style="font-size:11.5px;font-weight:700;color:#065F46">মিল সংখ্যা · '+s[0]+'</div><div style="font-size:17px;font-weight:800;color:#0F172A">'+bn(mc.grand[s[1]]||0)+'</div></div>'}).join('')
    +'</div>';
  h2+='<div id="bl-menu-box" data-loaded="'+(menuLoaded?'1':'0')+'" style="border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px;margin-top:10px;background:#fff">'
    +'<div style="font-size:11.5px;font-weight:800;color:#0F172A;margin-bottom:5px">খাবার মেনু</div>'
    +[['দুপুর',mn.lunch],['রাত',mn.dinner],['সকাল',mn.morning]].map(function(s){
      return '<div style="display:grid;grid-template-columns:44px 1fr;gap:8px;font-size:11.5px;line-height:1.45"><span style="font-weight:800;color:#065F46">'+s[0]+'</span><span style="color:#0F172A">'+esc(s[1])+'</span></div>'}).join('')
    +'</div>';
  h2+='<button type="button" onclick="BAZARLIST.save()" style="width:100%;height:48px;border:none;border-radius:14px;background:#15803D;color:#fff;font-size:16px;font-weight:800;cursor:pointer;margin-top:12px">কনফার্ম করুন</button>';
  h2+='<button type="button" onclick="BAZARLIST.goPdf()" style="width:100%;height:48px;border:none;border-radius:14px;background:#0F172A;color:#fff;font-size:16px;font-weight:800;cursor:pointer;margin-top:10px">🖨 PDF ডাউনলোড</button>';
  h2+='</div><div style="text-align:center;font-size:12px;color:#64748B">PDF আসবে A4 সাইজে দুই পেজে</div></div>';
  return h2;
 }
 var h='<div class="space-y-3" style="max-width:560px;margin:0 auto">';
 h+='<button type="button" onclick="BAZARLIST.backList()" class="member-back-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-800 border border-slate-600 text-white text-xs font-extrabold shadow-sm" style="margin-top:14px">← ফিরুন</button>';
 h+='<div style="background:#065F46;border-radius:20px;padding:16px;text-align:center;color:#fff"><div style="font-size:26px;font-weight:800">বাজার তালিকা</div>'
   +'<div style="font-size:13px;opacity:.92">আল-রশিদ ছাত্রাবাস — মালোপাড়া, রাজশাহী</div>'
   +'<div style="display:inline-block;margin-top:8px;border:1px solid rgba(255,255,255,.6);border-radius:99px;padding:2px 14px;font-size:12px;font-weight:700">অ্যাডমিন · '+monthLabel(date)+'</div></div>';
 h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
   +'<div style="display:flex;align-items:center;gap:8px;height:38px;box-sizing:border-box;background:#F1F5F9;border:1.5px solid #CBD5E1;border-radius:14px;padding:0 10px"><span style="font-size:11px;color:#64748B;font-weight:700;white-space:nowrap">তারিখ</span>'
   +'<span style="flex:1;text-align:center;font-size:14px;font-weight:400;color:#475569">'+date.slice(5,7)+'/'+date.slice(8,10)+'/'+date.slice(0,4)+'</span>'
   +'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>'
   +'<div style="display:flex;align-items:center;gap:8px;height:38px;box-sizing:border-box;background:#fff;border:1.5px solid #CBD5E1;border-radius:14px;padding:0 10px"><span style="font-size:11px;color:#64748B;font-weight:700;white-space:nowrap">বার</span><span style="flex:1;text-align:center;font-size:14px;font-weight:400">'+weekday(date)+'</span></div></div>';
 h+='<label style="display:flex;align-items:center;gap:8px;height:38px;box-sizing:border-box;background:#fff;border:1.5px solid #CBD5E1;border-radius:14px;padding:0 10px"><span style="font-size:11px;color:#64748B;font-weight:700;white-space:nowrap">বাজারকারী</span>'
   +'<input value="'+esc(d.who)+'" placeholder="বাজারকারীর নাম" oninput="BAZARLIST.field(\'who\',this.value)" style="flex:1;min-width:0;border:none;outline:none;font-size:14px;font-weight:400;text-align:center;background:transparent"></label>';
 h+='<input value="'+esc(searchQ)+'" placeholder="জিনিসের নাম দিয়ে খুঁজুন" oninput="BAZARLIST.search(this.value)" style="width:100%;height:40px;border:1px solid #CBD5E1;border-radius:99px;padding:0 16px;font-size:13px;box-sizing:border-box;background:#fff;outline:none">';
 h+='<div style="background:#fff;border-radius:18px;overflow:hidden;border:1px solid #E2E8F0">';
 h+='<div class="bl-row" style="background:#064E3B;color:#fff;font-size:12px;font-weight:800;text-align:center"><span>নং</span><span style="text-align:left">দ্রব্যের নাম</span><span>পরিমাণ</span><span>পিস</span><span>দ.মূল্য</span><span>মূল্য</span></div>';
 for(var i=1;i<=110;i++){
  if(SEC[i]){var bg=i===1?'#E6F2ED':i===30?'#DCFCE7':i===92?'#E2E8F0':'#FFEDD5',fg=i===84?'#C2410C':'#065F46';
    h+='<div class="bl-sec" data-bl-sec="'+i+'" style="background:'+bg+';color:'+fg+'">'+SEC[i]+'</div>';}
  var r=d.rows[i],name=rowName(i,r);
  h+='<div class="bl-row'+(r.hl?' hl':'')+'" data-bl-row="'+i+'" data-bl-name="'+esc(name)+'">'
    +'<span class="bl-no">'+bn(('00'+i).slice(-3).replace(/^0(?=\d\d$)/,''))+'</span>';
  if(name)h+='<span class="bl-name" onclick="BAZARLIST.toggleHl('+i+')">'+esc(name)+'</span>';
  else h+='<input class="bl-in" style="text-align:left;border-style:dashed" placeholder="নাম লিখুন" value="'+esc(r.name)+'" oninput="BAZARLIST.row('+i+',\'name\',this.value)">';
  h+='<span style="display:flex;align-items:center;gap:2px"><input class="bl-in" inputmode="decimal" placeholder="—" value="'+esc(r.qty)+'" oninput="BAZARLIST.row('+i+',\'qty\',this.value)">'
    +'<button type="button" class="bl-unit" id="bl-unit-'+i+'" style="background:'+(r.unit==='GM'?'#EA580C':'#065F46')+'" onclick="BAZARLIST.unit('+i+')">'+r.unit+'▾</button></span>'
    +'<input class="bl-in" inputmode="decimal" placeholder="পিস" value="'+esc(r.ps)+'" oninput="BAZARLIST.row('+i+',\'ps\',this.value)">'
    +'<input class="bl-in'+(rateAsh(r,i)?' bl-rate-ash':'')+'" id="bl-rate-'+i+'" inputmode="decimal" placeholder="দর" value="'+esc(r.rate)+'" style="color:'+(rateAsh(r,i)?'#94A3B8!important;font-weight:600!important':'#0F172A;font-weight:700')+'" oninput="BAZARLIST.row('+i+',\'rate\',this.value)">'
    +'<input class="bl-in" id="bl-tot-'+i+'" inputmode="decimal" placeholder="—" style="background:#E6F2ED;color:#065F46" value="'+(rowTotal(r)?fmt(rowTotal(r)):'')+'" onchange="BAZARLIST.rowTotalEdit('+i+',this.value)">';
  h+='</div>';
 }
 h+='</div>';
 h+='<div id="bl-totals" style="background:#fff;border:1.5px solid #065F46;border-radius:18px;padding:14px;scroll-margin-top:84px">';
 h+='<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:17px;font-weight:800;color:#0F172A">সর্বমোট মূল্য</span><span id="bl-grand" style="font-size:19px;font-weight:800;color:#0F172A">'+fmt(gt)+' টাকা</span></div></div>';
 h+='<button type="button" onclick="BAZARLIST.nextStep()" style="width:100%;height:48px;border:none;border-radius:14px;background:#15803D;color:#fff;font-size:16px;font-weight:800;cursor:pointer">পরের ধাপ →</button>';
 h+='</div>';
 scheduleTotalsScroll();
 return h;
}

function sheetRows(from,to,d){
 var h='';
 for(var i=from;i<=to;i++){
  if(SEC[i]||i===69)h+='<tr><td colspan="6" class="bl-head2">'+(i===69?'কাঁচা বাজার (পরবর্তী অংশ)':SEC[i])+'</td></tr>';
  var r=d.rows[i],t=rowTotal(r);
  h+='<tr'+(r.hl?' class="bl-hl"':'')+'><td class="bl-sno">'+bn(('00'+i).slice(-3).replace(/^0(?=\d\d$)/,''))+'.'+'</td>'
    +'<td class="bl-nm">'+esc(rowName(i,r))+'</td>'
    +'<td>'+(r.qty!==''&&r.qty!=null?fmt(num(r.qty))+' <small>'+r.unit+'</small>':'')+'</td>'
    +'<td>'+(r.ps!==''&&r.ps!=null&&num(r.ps)>0?fmt(num(r.ps))+' <small>PS</small>':'')+'</td>'
    +'<td>'+(r.rate!==''&&r.rate!=null&&num(r.rate)>0?fmt(num(r.rate)):'')+'</td>'
    +'<td>'+(t?fmt(t):'')+'</td></tr>';
 }
 return h;
}
function sheetTable(from,to,d){
 return '<table><colgroup><col style="width:33.68px"><col style="width:121.45px"><col style="width:59.19px"><col style="width:58.17px"><col style="width:54.09px"><col style="width:54.09px"></colgroup>'
 +'<tr class="bl-hd"><td>নং</td><td>দ্রব্যের নাম</td><td>পরিমাণ</td><td>পিস</td><td>দ.মূল্য</td><td>মূল্য</td></tr>'
 +sheetRows(from,to,d)+'</table>';
}

function renderMemberView(date){
 injectCss();ensureStore();
 var d=newDraft(date),gt=grandTotal(d);
 var budget=effBudget(d,date),spent=num(d.spent),hasSpent=d.spent!==''&&d.spent!=null;
 var base=budget;
 var remLabel=hasSpent&&spent>base?'সর্বমোট বাড়তি':'সর্বমোট অবশিষ্ট';
 var remVal=hasSpent?Math.abs(base-spent):null;
 var who=d.who||'',bw=B.who?B.who(date):'';
 if(bw&&(!who||bw.indexOf(who+' (')===0))who=bw;
 var h='<div class="space-y-3" style="max-width:560px;margin:0 auto">';
 h+='<button type="button" onclick="BAZARLIST.memberBack()" class="member-back-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-800 border border-slate-600 text-white text-xs font-extrabold shadow-sm" style="margin-top:14px">← ফিরুন</button>';
 h+='<div style="background:#065F46;border-radius:20px;padding:16px;text-align:center;color:#fff"><div style="font-size:26px;font-weight:800">বাজার তালিকা</div>'
   +'<div style="font-size:13px;opacity:.92">আল-রশিদ ছাত্রাবাস — মালোপাড়া, রাজশাহী</div>'
   +'<div style="display:inline-block;margin-top:8px;border:1px solid rgba(255,255,255,.6);border-radius:99px;padding:2px 14px;font-size:12px;font-weight:700">মেম্বার · শুধু দেখুন · '+monthLabel(date)+'</div></div>';
 h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
   +'<div style="display:flex;align-items:center;gap:8px;height:38px;box-sizing:border-box;background:#F1F5F9;border:1.5px solid #CBD5E1;border-radius:14px;padding:0 10px"><span style="font-size:11px;color:#64748B;font-weight:700;white-space:nowrap">তারিখ</span>'
   +'<span style="flex:1;text-align:center;font-size:14px;font-weight:400;color:#475569">'+date.slice(5,7)+'/'+date.slice(8,10)+'/'+date.slice(0,4)+'</span></div>'
   +'<div style="display:flex;align-items:center;gap:8px;height:38px;box-sizing:border-box;background:#fff;border:1.5px solid #CBD5E1;border-radius:14px;padding:0 10px"><span style="font-size:11px;color:#64748B;font-weight:700;white-space:nowrap">বার</span><span style="flex:1;text-align:center;font-size:14px;font-weight:400">'+weekday(date)+'</span></div></div>';
 h+='<div style="display:flex;align-items:center;gap:8px;height:38px;box-sizing:border-box;background:#fff;border:1.5px solid #CBD5E1;border-radius:14px;padding:0 10px"><span style="font-size:11px;color:#64748B;font-weight:700;white-space:nowrap">বাজারকারী</span>'
   +'<span style="flex:1;text-align:center;font-size:14px;font-weight:400">'+esc(who||'—')+'</span></div>';
 var ci=B.cardInfo?B.cardInfo(date):null;
 if(isMealOff(date)||(ci&&num(ci.budget)===0&&num(ci.spent)===0)||(hasSpent&&spent===0)){
  h+='<div style="border:1px solid #FECACA;background:#FEF2F2;border-radius:18px;padding:34px 16px;text-align:center">'
   +'<div style="color:#DC2626;font-size:26px;font-weight:800">মিল OFF</div>'
   +'<div style="font-size:13px;color:#991B1B;margin-top:6px">এই দিন বাজার হয়নি</div></div>';
  h+='<div style="text-align:center;font-size:12px;color:#64748B">মিল OFF দিনে বাজার তালিকার ছক দেখানো হবে না</div></div>';
  return h;
 }
 h+='<div style="background:#fff;border-radius:18px;overflow:hidden;border:1px solid #E2E8F0">';
 h+='<div class="bl-row" style="background:#064E3B;color:#fff;font-size:12px;font-weight:800;text-align:center"><span>নং</span><span style="text-align:left">দ্রব্যের নাম</span><span>পরিমাণ</span><span>পিস</span><span>দ.মূল্য</span><span>মূল্য</span></div>';
 for(var i=1;i<=110;i++){
  if(SEC[i]){var bg=i===1?'#E6F2ED':i===30?'#DCFCE7':i===92?'#E2E8F0':'#FFEDD5',fg=i===84?'#C2410C':'#065F46';
    h+='<div class="bl-sec" style="background:'+bg+';color:'+fg+'">'+SEC[i]+'</div>';}
  var r=d.rows[i],t=rowTotal(r);
  var qty=(r.qty!==''&&r.qty!=null&&num(r.qty)>0)?fmt(num(r.qty))+' '+r.unit:'—';
  var ps=(r.ps!==''&&r.ps!=null&&num(r.ps)>0)?fmt(num(r.ps)):'—';
  var rate=(r.rate!==''&&r.rate!=null&&num(r.rate)>0)?fmt(num(r.rate)):'—';
  h+='<div class="bl-row'+(r.hl?' hl':'')+'" style="font-size:13px;text-align:center">'
    +'<span class="bl-no">'+bn(('00'+i).slice(-3).replace(/^0(?=\d\d$)/,''))+'</span>'
    +'<span class="bl-name" style="cursor:default;text-align:left">'+esc(rowName(i,r)||'—')+'</span>'
    +'<span>'+qty+'</span><span>'+ps+'</span><span>'+rate+'</span>'
    +'<span style="font-weight:800;color:#065F46">'+(t?fmt(t):'—')+'</span></div>';
 }
 h+='</div>';
 function trow(label,val,color,last){
  return '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;'+(last?'':'border-bottom:1px solid #E2E8F0')+'">'
   +'<span style="font-size:15px">'+label+'</span><span style="font-size:17px;font-weight:800;color:'+color+'">৳'+val+'</span></div>';
 }
 h+='<div style="background:#fff;border:1px solid #CBD5E1;border-radius:18px;overflow:hidden">'
   +trow('সর্বমোট মূল্য',fmt(gt),'#065F46')
   +trow('সর্বমোট বাজেট',fmt(budget),'#2563EB')
   +trow('সর্বমোট খরচ',hasSpent?fmt(spent):'—','#EA580C')
   +trow(remLabel,remVal==null?'—':fmt(remVal),remLabel==='সর্বমোট বাড়তি'?'#DC2626':'#059669',true)
   +'</div>';
 h+='<div style="text-align:center;font-size:12px;color:#64748B">মেম্বাররা শুধু দেখতে পারবেন — এডিট বা সেভের কোনো অপশন থাকবে না</div>';
 h+='</div>';
 return h;
}
function renderSheet(date){
 injectCss();ensureStore();ensureMenu();
 var d=(draft&&draft.date===date)?draft:newDraft(date);
 var mc=mealCounts(date),gt=grandTotal(d);
 var budget=effBudget(d,date),spent=num(d.spent),hasSpent=d.spent!==''&&d.spent!=null;
 var paid=(d.paid!==''&&d.paid!=null)?num(d.paid):budget;
 var remLabel=hasSpent&&spent>budget?'মোট বাড়তি':'মোট অবশিষ্ট';
 var remVal=hasSpent?Math.abs(budget-spent):null;
 var mess=(B.state&&B.state.messName)||'আল-রশিদ ছাত্রাবাস';
 var whoPdf=d.who||'',bwPdf=B.who?B.who(date):'';
 if(bwPdf&&(!whoPdf||bwPdf.indexOf(whoPdf+' (')===0))whoPdf=bwPdf;
 var code='BZ-'+String(date).replace(/-/g,'');
 var bc=B.barcode?B.barcode(code,'26px'):'';
 var title='দৈনিক বাজার তালিকা ('+monthLabel(date).replace(' - ',' ')+')';
 function hbox(label,val,w,lw){
  return '<div class="bl-hbox" style="width:'+w+'px"><div class="lb" style="width:'+lw+'px"><span>'+label+'</span></div><div class="vl"><span>'+val+'</span></div></div>';
 }
 function bud(label,val){
  return '<div class="bl-bud"><div class="lb">'+label+'</div><div class="vl">'+val+'</div></div>';
 }
 var h='<div class="bl-sheet" id="bl-sheet" data-date="'+date+'">'
  +'<div class="bl-page">'
  +'<div class="bl-bc">'+bc+'<div class="code">'+code+'</div></div>'
  +'<div class="bl-h1">'+esc(mess)+'</div>'
  +'<div class="bl-addr">মালোপাড়া, রাজশাহী</div>'
  +'<div class="bl-sub">'+title+'</div>'
  +'<div class="bl-hrow">'+hbox('তারিখ:',dateBn(date),250,66)+hbox('বার:',weekday(date),188,56)+hbox('বাজারকারী:',esc(whoPdf),304,94)+'</div>'
  +'<div class="bl-pageno">PAGE NO : <b>01</b></div>'
  +'<div class="bl-tables"><div>'+sheetTable(1,34,d)+'</div><div>'+sheetTable(35,68,d)+'</div></div>'
  +'<div class="bl-next">বাকি অংশ পরবর্তী পেজে →</div>'
  +'</div>'
  +'<div class="bl-page">'
  +'<div class="bl-p2no">PAGE NO : <b>02</b></div>'
  +'<div class="bl-p2head">'+title+'</div>'
  +'<div class="bl-p2sub">পরবর্তী অংশ</div>'
  +'<div class="bl-tables"><div class="bl-p2l">'+sheetTable(69,93,d)+'</div>'
  +'<div class="bl-p2r">'+sheetTable(94,110,d)
  +'<div class="bl-total"><div class="lb">সর্বমোট মূল্য</div><div class="vl">'+fmt(gt)+'</div></div>'
  +'<div class="bl-buds">'
  +bud('মোট বাজেট:',mc.mealOff?'মিল OFF':fmt(budget))
  +bud('মোট প্রদান:',mc.mealOff?'মিল OFF':fmt(paid))
  +bud('মোট খরচ:',hasSpent?fmt(spent):'')
  +bud(remLabel+':',remVal==null?'':fmt(remVal))
  +'</div></div></div>'
  +'<div class="bl-mid"><div class="bl-meal"><table>'
  +'<colgroup><col style="width:110.22px"><col style="width:83.69px"><col><col><col></colgroup>'
  +'<tr><td rowspan="4" class="big">মিল সংখ্যা</td><td class="ash" style="font-weight:700">বেলা</td><td class="ash" style="font-weight:700">দুপুর</td><td class="ash" style="font-weight:700">রাত</td><td class="ash" style="font-weight:700">সকাল</td></tr>'
  +'<tr><td class="ash">সদস্য মিল</td><td>'+bn(mc.total.lunch||0)+'</td><td>'+bn(mc.total.dinner||0)+'</td><td>'+bn(mc.total.morning||0)+'</td></tr>'
  +'<tr><td class="ash">অতিরিক্ত</td><td>'+bn(mc.extra.lunch||0)+'</td><td>'+bn(mc.extra.dinner||0)+'</td><td>'+bn(mc.extra.morning||0)+'</td></tr>'
  +'<tr><td class="ash" style="font-weight:700">সর্বমোট মিল</td><td style="font-weight:700">'+bn(mc.grand.lunch||0)+'</td><td style="font-weight:700">'+bn(mc.grand.dinner||0)+'</td><td style="font-weight:700">'+bn(mc.grand.morning||0)+'</td></tr>'
  +'</table></div>'
  +(function(){var mn=menuFor(date);function mr(label,val){var fs=val.length>110?10:val.length>70?11:13;
     return '<div class="bl-menu-rw rw"><div class="lb">'+label+'</div><div class="vl" style="font-size:'+fs+'px">'+esc(val)+'</div></div>'}
    return '<div class="bl-menu"><div class="hd">দৈনিক খাবার মেনু</div>'+mr('দুপুর',mn.lunch)+mr('রাত',mn.dinner)+mr('সকাল',mn.morning)+'</div>'})()
  +'</div>'
  +'<div class="bl-note-line">নির্দেশনা: দৈনিক বাজার করার পরে বাজারকারীকে অনুমোদনকারীর নিকট হইতে স্বাক্ষর গ্রহণ করিতে হইবে।</div>'
  +'<div class="bl-end">'
  +'<div class="bl-notebox"><div class="lb"><span>অনুমোদনকারীর</span><span>নোট</span></div><div style="flex:1"></div></div>'
  +'<div class="bl-sigs">'
  +'<div class="bl-sig"><div class="lb"><span>বাজারকারী</span><span>স্বাক্ষর</span></div><div class="sp"></div></div>'
  +'<div class="bl-sig"><div class="lb"><span>অনুমোদনকারী</span><span>স্বাক্ষর</span></div><div class="sp"></div></div>'
  +'</div></div>'
  +'</div></div>';
 return h;
}
function renderPdfPage(){
 injectCss();
 var date=(B.state&&B.state.bazarListDate)||today();
 if(B.safeDate)date=B.safeDate(date);
 getDraft(date);
 var hub=B.state&&B.state.bazarPdfReturn==='hub';
 var psBtn=function(bg,fn,d,t){return '<button onclick="BAZARLIST.'+fn+'()" style="width:118px;height:34px;border:none;border-radius:999px;background:'+bg+';color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px"><svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="'+d+'"/></svg>'+t+'</button>'};
 return '<div class="space-y-4"><div class="meal-pdf-screen-only">'
  +'<button onclick="BAZARLIST.back()" class="member-back-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-800 border border-slate-600 text-white text-xs font-extrabold shadow-sm">'+(hub?'← ফিরুন':'← বাজার তালিকায় ফিরুন')+'</button></div>'
  +'<div class="meal-pdf-screen-only" style="font-size:19px;font-weight:800;color:#0F172A">বাজার তালিকা PDF</div>'
  +'<div class="meal-pdf-screen-only flex items-center gap-2.5 flex-wrap"><span class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-extrabold shadow-sm" style="width:178px;height:34px;box-sizing:border-box">তারিখঃ <input type="date" value="'+date+'" onchange="BAZARLIST.setDate(this.value)" class="outline-none bg-transparent text-xs font-extrabold text-slate-800" style="width:118px"></span><span class="inline-flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-extrabold shadow-sm" style="width:115px;height:34px;box-sizing:border-box">'+weekday(date)+'</span></div>'
  +'<div class="meal-pdf-screen-only flex items-center gap-2.5 flex-wrap">'
  +psBtn('#0F172A','printFallback','M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4H7v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z','প্রিন্ট করুন')
  +psBtn('#059669','savePdf','M12 3v11m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2','সেভ করুন')
  +'</div>'
  +'<div class="meal-pdf-screen-wrap">'+renderSheet(date)+'</div></div>';
}
function updateTotalsDom(){
 var g=document.getElementById('bl-grand');if(g)g.textContent=fmt(grandTotal(draft))+' টাকা';
 var ge=document.getElementById('bl-grand-est');if(ge)ge.textContent=fmt(grandTotal(draft))+' টাকা';
 var budget=num(draft.budget),spent=num(draft.spent),has=draft.spent!==''&&draft.spent!=null;
 var base=budget;
 var r=document.getElementById('bl-rem'),l=document.getElementById('bl-rem-label');
 var over=has&&spent>base;
 if(r){r.textContent=has?fmt(Math.abs(base-spent)):'';r.style.background=!has?'#F1F5F9':over?'#FEE2E2':'#D1FAE5';r.style.border='1px solid '+(!has?'#E2E8F0':over?'#FECACA':'#A7F3D0');r.style.color=!has?'#64748B':over?'#DC2626':'#065F46'}
 if(l){l.textContent=over?'বাড়তি':'অবশিষ্ট';l.style.color=!has?'#0F172A':over?'#DC2626':'#059669'}
}
// fix612: সরাসরি A4 PDF (canvas) — প্রিন্ট ডায়ালগের স্কেলে লিংকে নিচে কাটা / অ্যাপে অর্ধেক পেজ এড়াতে।
function blPdfBytes(jpegs){
 var enc=new TextEncoder(),parts=[],length=0,offsets=[];
 function push(d){var b=typeof d==='string'?enc.encode(d):d;parts.push(b);length+=b.length}
 function obj(n,body){offsets[n]=length;push(n+' 0 obj\n');if(typeof body==='function')body();else push(body);push('\nendobj\n')}
 // 1 catalog,2 pages, per page: page,content,image
 push('%PDF-1.4\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Kids [3 0 R 6 0 R] /Count 2 >>');
 jpegs.forEach(function(j,i){
  var pg=3+i*3,ct=pg+1,im=pg+2;
  obj(pg,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+ct+' 0 R >>');
  var c='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
  obj(ct,'<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream');
  obj(im,function(){push('<< /Type /XObject /Subtype /Image /Width '+j.width+' /Height '+j.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+j.bytes.length+' >>\nstream\n');push(j.bytes);push('\nendstream')});
 });
 var xref=length;push('xref\n0 9\n0000000000 65535 f \n');
 for(var n=1;n<=8;n++)push(String(offsets[n]).padStart(10,'0')+' 00000 n \n');
 push('trailer\n<< /Size 9 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF');
 var out=new Uint8Array(length),at=0;parts.forEach(function(b){out.set(b,at);at+=b.length});return out;
}
function blDrawPage(date,pageNo,bcImg){
 var d=(draft&&draft.date===date)?draft:newDraft(date);
 var mc=mealCounts(date),gt=grandTotal(d);
 var budget=effBudget(d,date),spent=num(d.spent),hasSpent=d.spent!==''&&d.spent!=null;
 var paid=(d.paid!==''&&d.paid!=null)?num(d.paid):budget;
 var remLabel=hasSpent&&spent>budget?'মোট বাড়তি':'মোট অবশিষ্ট';
 var remVal=hasSpent?Math.abs(budget-spent):null;
 var mess=(B.state&&B.state.messName)||'আল-রশিদ ছাত্রাবাস';
 var who=d.who||'',bw=B.who?B.who(date):'';
 if(bw&&(!who||bw.indexOf(who+' (')===0))who=bw;
 var title='দৈনিক বাজার তালিকা ('+monthLabel(date).replace(' - ',' ')+')';
 var S=2,c=document.createElement('canvas');c.width=794*S;c.height=1123*S;
 var x=c.getContext('2d');x.scale(S,S);x.fillStyle='#fff';x.fillRect(0,0,794,1123);
 x.fillStyle='#000';x.textBaseline='middle';
 var X=11.34,W=771.32,TW=380.66;
 var F=function(w,s){return w+' '+s+'px "AdorshoDigits","Hind Siliguri","Noto Sans Bengali",sans-serif'};
 function txt(t,cx,cy,w,s,align,color){x.font=F(w,s);x.fillStyle=color||'#000';x.textAlign=align||'center';x.fillText(String(t),cx,cy+1)}
 function rr(rx,ry,rw,rh,r){x.beginPath();x.moveTo(rx+r,ry);x.arcTo(rx+rw,ry,rx+rw,ry+rh,r);x.arcTo(rx+rw,ry+rh,rx,ry+rh,r);x.arcTo(rx,ry+rh,rx,ry,r);x.arcTo(rx,ry,rx+rw,ry,r);x.closePath()}
 function box(rx,ry,rw,rh,r,lw,fill,stroke){rr(rx,ry,rw,rh,r);if(fill){x.fillStyle=fill;x.fill()}x.lineWidth=lw||1.2;x.strokeStyle=stroke||'#333';x.stroke()}
 function labelBox(rx,ry,rw,rh,r,label,lw,val,fs,boldVal){
  box(rx,ry,rw,rh,r,1.2,'#fff');x.save();rr(rx,ry,rw,rh,r);x.clip();x.fillStyle='#E5E7EB';x.fillRect(rx,ry,lw,rh);x.restore();box(rx,ry,rw,rh,r,1.2,null);
  txt(label,rx+lw/2,ry+rh/2,700,fs);txt(val,rx+lw+(rw-lw)/2,ry+rh/2,boldVal?800:700,fs);
 }
 var COL=[33.68,121.45,59.19,58.17,54.09,54.09];
 function table(from,to,tx,ty,rh){
  var y=ty,heads=['নং','দ্রব্যের নাম','পরিমাণ','পিস','দ.মূল্য','মূল্য'];
  function row(cells,fill){
   var cx=tx;
   cells.forEach(function(cell,i){
    if(fill){x.fillStyle=fill;x.fillRect(cx,y,COL[i],rh)}
    x.lineWidth=1;x.strokeStyle='#333';x.strokeRect(cx+.5,y+.5,COL[i]-1,rh-1);
    if(cell!=null&&cell!==''){
     x.save();x.beginPath();x.rect(cx+1,y+1,COL[i]-2,rh-2);x.clip();
     if(i===1&&cell.left)txt(cell.t,cx+6,y+rh/2,cell.w||400,cell.s||14.5,'left');
     else if(cell.small){
       x.font=F(400,14.5);var w1=x.measureText(cell.t+' ').width;x.font=F(400,9);var w2=x.measureText(cell.small).width;
       var sx=cx+(COL[i]-w1-w2)/2;txt(cell.t,sx,y+rh/2,400,14.5,'left');txt(cell.small,sx+w1,y+rh/2+2,400,9,'left');
     } else txt(cell.t,cx+COL[i]/2,y+rh/2,cell.w||400,cell.s||14.5);
     x.restore();
    }
    cx+=COL[i];
   });y+=rh;
  }
  row(heads.map(function(h){return{t:h,w:700,s:13.5}}),'#E5E7EB');
  for(var i=from;i<=to;i++){
   if(SEC[i]||i===69){
    x.fillStyle='#E5E7EB';x.fillRect(tx,y,TW,rh);x.lineWidth=1;x.strokeStyle='#333';x.strokeRect(tx+.5,y+.5,TW-1,rh-1);
    txt(i===69?'কাঁচা বাজার (পরবর্তী অংশ)':SEC[i],tx+TW/2,y+rh/2,800,13);y+=rh;
   }
   var r=d.rows[i],t=rowTotal(r);
   row([
    {t:bn(('00'+i).slice(-3).replace(/^0(?=\d\d$)/,''))+'.',w:700,s:13},
    {t:rowName(i,r),left:1},
    (r.qty!==''&&r.qty!=null)?{t:fmt(num(r.qty)),small:r.unit}:null,
    (r.ps!==''&&r.ps!=null&&num(r.ps)>0)?{t:fmt(num(r.ps)),small:'PS'}:null,
    (r.rate!==''&&r.rate!=null&&num(r.rate)>0)?{t:fmt(num(r.rate))}:null,
    t?{t:fmt(t)}:null
   ],r.hl?'#D1D5DB':'#fff');
  }
  return y;
 }
 if(pageNo===1){
  if(bcImg)x.drawImage(bcImg,794-25-128,19,128,26);
  txt('BZ-'+String(date).replace(/-/g,''),794-25-64,19+26+6,400,10);
  txt(mess,397,15+15,800,24);
  txt('মালোপাড়া, রাজশাহী',397,45+8.5,400,13);
  txt(title,397,62+3+10,700,15);
  var hx=X+0.66,hy=92;
  labelBox(hx,hy,250,24,9,'তারিখ:',66,dateBn(date),13,true);
  labelBox(hx+264,hy,188,24,9,'বার:',56,weekday(date),13,true);
  labelBox(hx+466,hy,304,24,9,'বাজারকারী:',94,who,13,true);
  txt('PAGE NO : 01',X+W,116+5+6.5,400,11,'right');
  var by=table(1,34,X,138,26);
  table(35,68,X+TW+10,138,26);
  txt('বাকি অংশ পরবর্তী পেজে →',X+W,by+10+6,400,12,'right','#64748B');
 } else {
  txt('PAGE NO : 02',X+W,15+5.5,400,11,'right');
  txt(title,397,15+10,700,15);
  txt('পরবর্তী অংশ',397,35+8,400,12);
  var ly=table(69,93,X,55,26.2);
  var ry=table(94,110,X+TW+10,55,27.9);
  labelBox(X+TW+10,ry,TW,38,9,'সর্বমোট মূল্য',200,fmt(gt),14,true);
  x.fillStyle='#fff';x.fillRect(X+TW+10,ry-2,TW,4);
  x.lineWidth=1.2;x.strokeStyle='#333';x.beginPath();x.moveTo(X+TW+10,ry);x.lineTo(X+TW+10,ry+9);x.moveTo(X+TW+10+TW,ry);x.lineTo(X+TW+10+TW,ry+9);x.stroke();
  var buds=[
   ['মোট বাজেট:',mc.mealOff?'মিল OFF':fmt(budget)],
   ['মোট প্রদান:',mc.mealOff?'মিল OFF':fmt(paid)],
   ['মোট খরচ:',hasSpent?fmt(spent):''],
   [remLabel+':',remVal==null?'':fmt(remVal)]
  ];
  buds.forEach(function(b,i){labelBox(X+TW+10+(i%2)*(182.33+16),ry+38+17+Math.floor(i/2)*(37+16),182.33,37,9,b[0],95,b[1],13,false)});
  var my=ly+44;
  // মিল সংখ্যা
  box(X,my,TW,131,10,1.2,'#fff');
  var MC=[110.22,83.69,62.25,62.25,62.25],mx=X;
  var mealRows=[
   [null,'বেলা','দুপুর','রাত','সকাল'],
   [null,'সদস্য মিল',bn(mc.total.lunch||0),bn(mc.total.dinner||0),bn(mc.total.morning||0)],
   [null,'অতিরিক্ত',bn(mc.extra.lunch||0),bn(mc.extra.dinner||0),bn(mc.extra.morning||0)],
   [null,'সর্বমোট মিল',bn(mc.grand.lunch||0),bn(mc.grand.dinner||0),bn(mc.grand.morning||0)]
  ];
  x.save();rr(X,my,TW,131,10);x.clip();
  mealRows.forEach(function(rw,ri){
   var cx=X+MC[0];
   for(var ci=1;ci<5;ci++){
    if(ci===1||ri===0){x.fillStyle='#E5E7EB';x.fillRect(cx,my+ri*32.75,MC[ci],32.75)}
    x.lineWidth=1;x.strokeStyle='#555';x.strokeRect(cx+.5,my+ri*32.75+.5,MC[ci]-1,31.75);
    txt(rw[ci],cx+MC[ci]/2,my+ri*32.75+16.4,(ri===0||ri===3&&ci>1)?700:400,13.5);
    cx+=MC[ci];
   }
  });
  x.lineWidth=1;x.strokeStyle='#555';x.beginPath();x.moveTo(X+MC[0],my);x.lineTo(X+MC[0],my+131);x.stroke();
  x.restore();box(X,my,TW,131,10,1.2,null);
  txt('মিল সংখ্যা',X+MC[0]/2,my+65.5,800,15);
  // দৈনিক খাবার মেনু (মিল সংখ্যার পাশে, নমুনা ৯)
  var mn=menuFor(date),menuX=X+TW+13,menuY=my-11,menuW=377.66;
  box(menuX,menuY,menuW,145,10,1.2,'#fff');
  x.save();rr(menuX,menuY,menuW,145,10);x.clip();
  x.fillStyle='#E5E7EB';x.fillRect(menuX,menuY,menuW,20);
  [['দুপুর',mn.lunch],['রাত',mn.dinner],['সকাল',mn.morning]].forEach(function(rw,ri){
   var ry2=menuY+20+ri*41.67;
   x.fillStyle='#E5E7EB';x.fillRect(menuX,ry2,42.5,41.67);
   x.lineWidth=1;x.strokeStyle='#333';
   x.beginPath();x.moveTo(menuX,ry2);x.lineTo(menuX+menuW,ry2);x.stroke();
   x.beginPath();x.moveTo(menuX+42.5,ry2);x.lineTo(menuX+42.5,ry2+41.67);x.stroke();
   txt(rw[0],menuX+21.25,ry2+20.8,800,13);
   var fs=rw[1].length>110?10:rw[1].length>70?11:13;
   x.font=F(400,fs);x.fillStyle='#000';x.textAlign='left';
   var words=String(rw[1]).split(' '),lines=[],cur='';
   words.forEach(function(w){var t=cur?cur+' '+w:w;if(x.measureText(t).width>menuW-42.5-16&&cur){lines.push(cur);cur=w}else cur=t});
   if(cur)lines.push(cur);
   var lh=fs*1.35,sy=ry2+41.67/2-(lines.length-1)*lh/2;
   lines.slice(0,3).forEach(function(ln,li){x.fillText(ln,menuX+42.5+8,sy+li*lh+1)});
  });
  x.restore();box(menuX,menuY,menuW,145,10,1.2,null);
  txt('দৈনিক খাবার মেনু',menuX+menuW/2,menuY+10,800,13);
  var ny=menuY+145+18;
  txt('নির্দেশনা: দৈনিক বাজার করার পরে বাজারকারীকে অনুমোদনকারীর নিকট হইতে স্বাক্ষর গ্রহণ করিতে হইবে।',397,ny+7,400,14.5);
  var ey=ny+18+8;
  box(X,ey,529.34,115,10,1.2,'#fff','#CBD5E1');
  x.save();rr(X,ey,529.34,115,10);x.clip();x.fillStyle='#F1F5F9';x.fillRect(X,ey,114,115);x.restore();
  box(X,ey,529.34,115,10,1.2,null,'#CBD5E1');
  txt('অনুমোদনকারীর',X+57,ey+50,400,13,'center','#94A3B8');
  txt('নোট',X+57,ey+68,400,13,'center','#94A3B8');
  [['বাজারকারী','স্বাক্ষর'],['অনুমোদনকারী','স্বাক্ষর']].forEach(function(sg,i){
   var sy=ey+i*(55+5),sx=X+529.34+10;
   box(sx,sy,232,55,10,1.2,'#fff');
   x.save();rr(sx,sy,232,55,10);x.clip();x.fillStyle='#E5E7EB';x.fillRect(sx,sy,94,55);x.restore();
   box(sx,sy,232,55,10,1.2,null);
   txt(sg[0],sx+47,sy+21,700,12.5);txt(sg[1],sx+47,sy+37,700,12.5);
  });
 }
 return c;
}
function downloadPdf(){
 var sheet=document.getElementById('bl-sheet');
 var date=(sheet&&sheet.getAttribute('data-date'))||(B.state&&B.state.bazarListDate)||today();
 var start=function(){
  try{
   var code='BZ-'+String(date).replace(/-/g,'');
   var svg=B.barcode?B.barcode(code,'26px'):'';
   var done=function(bcImg){
    try{
     var jpegs=[1,2].map(function(p){
      var cv=blDrawPage(date,p,bcImg);
      var b64=cv.toDataURL('image/jpeg',0.92).split(',')[1],bin=atob(b64),bytes=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      return{width:cv.width,height:cv.height,bytes:bytes};
     });
     var pdf=blPdfBytes(jpegs);
     var a=document.createElement('a');
     a.href=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));
     a.download='Bazar-'+date+'.pdf';
     document.body.appendChild(a);a.click();a.remove();
     setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
     if(B.toast)B.toast('বাজার তালিকা PDF ডাউনলোড হয়েছে।','success');
    }catch(e){window.BAZARLIST.printFallback()}
   };
   if(svg){
    var img=new Image();
    img.onload=function(){done(img)};img.onerror=function(){done(null)};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
   } else done(null);
  }catch(e){window.BAZARLIST.printFallback()}
 };
 var go=function(){if(document.fonts&&document.fonts.ready)document.fonts.ready.then(start).catch(start);else start()};
 ensureMenu(go);
}

/* fix823: মেইন অ্যাডমিনের বাজার এডিট — নাম/একক/দর সেভ করা থাকে; সাব-অ্যাডমিনের তালিকায় ওই দর অ্যাশ ও একক সিলেক্ট হয়ে আসে */
function catDraftInit(){
 catDraft={names:{},units:{},prices:{},catDel:{}};
 for(var i=1;i<=110;i++){
  catDraft.names[i]=catName(i);
  catDraft.units[i]=catUnit(i);
  catDraft.prices[i]=store&&store.prices&&store.prices[i]!=null?store.prices[i]:'';
  if(store&&store.catDel&&store.catDel[i])catDraft.catDel[i]=1;
 }
 catSel={};catDelArm=false;
}
function renderEditPage(){
 injectCss();ensureStore(null,true);
 if(!catDraft)catDraftInit();
 var h='<div style="display:flex;flex-direction:column;gap:12px">';
 h+='<input value="" placeholder="জিনিসের নাম দিয়ে খুঁজুন" oninput="BAZARLIST.catSearch(this.value)" style="width:100%;height:40px;border:1px solid #CBD5E1;border-radius:99px;padding:0 16px;font-size:13px;box-sizing:border-box;background:#fff;outline:none">';
 h+='<div style="background:#fff;border-radius:18px;overflow:hidden;border:1px solid #E2E8F0">';
 var cols=catEdit?'26px 30px 1fr 86px':'30px 1fr 86px';
 h+='<div style="display:grid;grid-template-columns:'+cols+';gap:5px;align-items:center;padding:5px 6px;background:#064E3B;color:#fff;font-size:12px;font-weight:800;text-align:center">'
   +(catEdit?'<span></span>':'')+'<span>নং</span><span style="text-align:left">দ্রব্যের নাম</span><span>একক&nbsp;&nbsp;দর</span></div>';
 for(var i=1;i<=110;i++){
  if(SEC[i])h+='<div class="bl-sec" data-cat-sec="'+i+'" style="background:#E6F2ED;color:#065F46">'+SEC[i]+'</div>';
  var nm=catEdit?catDraft.names[i]:catName(i);
  var un=catEdit?catDraft.units[i]:catUnit(i);
  var pr=catEdit?catDraft.prices[i]:(store&&store.prices&&store.prices[i]!=null?store.prices[i]:'');
  var del=catEdit?!!catDraft.catDel[i]:(store&&store.catDel&&store.catDel[i]);
  h+='<div data-cat-row="'+i+'" data-cat-name="'+esc(nm)+'" style="display:grid;grid-template-columns:'+cols+';gap:5px;align-items:center;padding:5px 6px;border-bottom:1px solid #E2E8F0'+(catSel[i]?'background:#FEF2F2':'')+'">';
  if(catEdit)h+='<input type="checkbox" '+(catSel[i]?'checked ':'')+'onchange="BAZARLIST.catSel('+i+',this.checked)" style="width:18px;height:18px;accent-color:#DC2626;cursor:pointer">';
  h+='<span class="bl-no">'+bn(('00'+i).slice(-3).replace(/^0(?=\d\d$)/,''))+'</span>';
  if(catEdit){
   h+='<span style="display:flex;align-items:center;gap:4px;min-width:0"><input class="bl-in" style="text-align:left" placeholder="নাম লিখুন" value="'+esc(nm)+'" oninput="BAZARLIST.catField('+i+',\'name\',this.value)"><span style="color:#059669;font-size:12px;flex:none">✎</span></span>';
   h+='<span style="display:flex;align-items:stretch"><button type="button" id="bl-catunit-'+i+'" onclick="BAZARLIST.catUnit('+i+')" style="background:'+(un==='GM'?'#EA580C':'#065F46')+';color:#fff;border:none;border-radius:8px 0 0 8px;font-size:10px;font-weight:800;padding:0 7px;cursor:pointer">'+un+'</button>'
     +'<input class="bl-in" inputmode="decimal" placeholder="দর" value="'+esc(pr)+'" style="border-radius:0 10px 10px 0" oninput="BAZARLIST.catField('+i+',\'price\',this.value)"></span>';
  }else{
   h+='<span class="bl-name" style="cursor:default">'+esc(nm||'—')+'</span>';
   h+='<span style="display:flex;align-items:stretch;height:32px"><span style="background:'+(un==='GM'?'#EA580C':'#065F46')+';color:#fff;border-radius:8px 0 0 8px;font-size:10px;font-weight:800;padding:0 7px;display:flex;align-items:center">'+un+'</span>'
     +'<span style="flex:1;border:1px solid #CBD5E1;border-left:none;border-radius:0 10px 10px 0;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#0F172A;background:#fff">'+(pr!==''&&pr!=null?esc(pr):'—')+'</span></span>';
  }
  h+='</div>';
 }
 h+='</div>';
 if(catEdit){
  var nSel=Object.keys(catSel).length;
  h+='<div style="display:flex;gap:10px">'
    +'<button type="button" onclick="BAZARLIST.catSave()" style="flex:1;height:48px;border:none;border-radius:14px;background:#15803D;color:#fff;font-size:16px;font-weight:800;cursor:pointer">সেভ করুন</button>'
    +'<button type="button" onclick="BAZARLIST.catDelete()" style="flex:1;height:48px;border:none;border-radius:14px;background:#DC2626;color:#fff;font-size:16px;font-weight:800;cursor:pointer">'+(catDelArm?'হ্যাঁ, ডিলিট করুন':'ডিলিট করুন'+(nSel?' ('+bn(nSel)+')':''))+'</button></div>';
 }else{
  h+='<div style="display:flex;gap:10px">'
    +'<div style="flex:1;height:48px;box-sizing:border-box;background:#fff;border:2px solid #059669;border-radius:14px;color:#059669;font-size:16px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px"><span>✓</span><span>সেভ করা আছে</span></div>'
    +'<button type="button" onclick="BAZARLIST.catEditOn()" style="flex:1;height:48px;border:none;border-radius:14px;background:#0F172A;color:#fff;font-size:16px;font-weight:800;cursor:pointer">✎ এডিট করুন</button></div>';
 }
 h+='</div>';
 return h;
}
function catSave(){
 if(!catDraft)return;
 var names={},units={},prices={},catDel={};
 for(var i=1;i<=110;i++){
  var nm=String(catDraft.names[i]||'').trim();
  if(catDraft.catDel[i]&&!nm){catDel[i]=1;continue}
  if(nm&&nm!==ITEMS[i-1])names[i]=nm;
  if(catDraft.units[i]==='GM')units[i]='GM';
  if(catDraft.prices[i]!==''&&catDraft.prices[i]!=null)prices[i]=catDraft.prices[i];
 }
 var ok=function(){catEdit=false;catDraft=null;catSel={};catDelArm=false;draft=null;if(B.toast)B.toast('বাজার এডিট সেভ হয়েছে।','success');if(B.render)B.render()};
 var fail=function(){if(B.toast)B.toast('ইন্টারনেটে সেভ করা গেল না — আবার সেভ করুন।','error')};
 if(!B.cloudRef||!B.cloudDb){fail();return}
 try{
  B.cloudDb().runTransaction(function(tx){
   var ref=B.cloudRef('bazarlist');
   return tx.get(ref).then(function(snap){
     var raw=snap&&snap.exists?snap.data():null;
     var parsed=raw&&typeof raw.data==='string'?catFix(migrateStore(JSON.parse(raw.data))):{lists:{},prices:{},v2:1,v3:1};
     if(!parsed.lists)parsed.lists={};catFix(parsed);
     parsed.names=names;parsed.units=units;parsed.prices=prices;parsed.catDel=catDel;
     store=parsed;loaded=true;storeAt=Date.now();cacheWrite();
     tx.set(ref,{data:JSON.stringify(parsed),updatedAt:Date.now()});
   });
  }).then(ok).catch(fail);
 }catch(e){fail()}
}

window.BAZARLIST={
 renderPage:renderPage,renderPdfPage:renderPdfPage,renderSheet:renderSheet,renderDateList:renderDateList,renderMemberView:renderMemberView,renderEditPage:renderEditPage,
 catEditOn:function(){catDraftInit();catEdit=true;if(B.render)B.render()},catCancel:function(){catEdit=false;catDraft=null;catSel={};catDelArm=false;if(B.render)B.render()},_catState:function(){return catEdit?'edit':'list'},
 catField:function(i,k,v){if(!catDraft)catDraftInit();if(k==='name'){catDraft.names[i]=v;if(String(v).trim())delete catDraft.catDel[i]}else catDraft.prices[i]=v;catDelArm=false},
 catUnit:function(i){if(!catDraft)catDraftInit();catDraft.units[i]=catDraft.units[i]==='GM'?'KG':'GM';var b=document.getElementById('bl-catunit-'+i);if(b){b.textContent=catDraft.units[i];b.style.background=catDraft.units[i]==='GM'?'#EA580C':'#065F46'}},
 catSel:function(i,on){if(on)catSel[i]=1;else delete catSel[i];catDelArm=false;if(B.render)B.render()},
 catDelete:function(){var ks=Object.keys(catSel);if(!ks.length){if(B.toast)B.toast('আগে জিনিস সিলেক্ট করুন','error');return}
   if(!catDelArm){catDelArm=true;if(B.render)B.render();return}
   if(!catDraft)catDraftInit();
   ks.forEach(function(k){catDraft.catDel[k]=1;catDraft.names[k]='';catDraft.prices[k]='';catDraft.units[k]='KG'});
   catSel={};catDelArm=false;if(B.toast)B.toast('সিলেক্ট করা জিনিস মুছে গেছে — সেভ করলে স্থায়ী হবে।','success');if(B.render)B.render()},
 catSave:catSave,
 catSearch:function(v){var q=String(v||'').trim();
   var qn=q.replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)});
   document.querySelectorAll('[data-cat-row]').forEach(function(el){
     el.style.display=(!q||(el.getAttribute('data-cat-name')||'').indexOf(q)>-1||(/^\d+$/.test(qn)&&+el.getAttribute('data-cat-row')===parseInt(qn,10)))?'':'none'});
   document.querySelectorAll('[data-cat-sec]').forEach(function(el){el.style.display=q?'none':''})},
 memberBack:function(){if(B.memberBack)B.memberBack()},
 openDate:function(v,totals){if(!v)return;if(B.canDate&&!B.canDate(v)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');return}if(draft&&draft.dirty)persistLocal();ensureStore(null,2);draft=null;searchQ='';view='edit';scrollTotals=false;setStep(totals?2:1,v);if(B.state){B.state.bazarListDate=v;B.state.mealPdfDate=v;B.state.bazarListOpen=true;B.state.bazarScrollTotals=false}if(B.ensureMonth)B.ensureMonth(v);if(B.render)B.render();window.scrollTo(0,0)},
 nextStep:function(){if(draft)setStep(2,draft.date);if(B.render)B.render();window.scrollTo(0,0)},
 backStep:function(){if(draft)setStep(1,draft.date);if(B.render)B.render();window.scrollTo(0,0)},
 backList:function(){if(draft&&draft.dirty)persistLocal();setStep(1,draft?draft.date:stepDate);view='list';if(B.editorBack&&B.editorBack())return;if(B.state)B.state.bazarListOpen=false;if(B.render)B.render()},
 goHome:function(){setStep(1,stepDate);view='list';if(B.state)B.state.bazarListOpen=false;if(B.goTab)B.goTab('home')},
 calc:{rowTotal:rowTotal,grandTotal:grandTotal,items:ITEMS},
 setDate:function(v){if(!v)return;if(B.canDate&&!B.canDate(v)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');if(B.render)B.render();return}if(draft&&draft.dirty)persistLocal();draft=null;searchQ='';setStep(step,v);
   view='edit';if(B.state){B.state.bazarListDate=v;B.state.mealPdfDate=v;B.state.bazarListOpen=true}if(B.ensureMonth)B.ensureMonth(v);if(B.render)B.render()},
 field:function(k,v){draft[k]=v;if(k==='budget')draft.budgetAuto=false;draft.dirty=true;updateTotalsDom()},
 row:function(i,k,v){var r=draft.rows[i];r[k]=v;draft.dirty=true;
   if(k==='rate'){var re=document.getElementById('bl-rate-'+i);if(re){var ash=rateAsh(r,i);re.classList.toggle('bl-rate-ash',ash);if(ash){re.style.setProperty('color','#94A3B8','important');re.style.setProperty('font-weight','600','important')}else{re.style.color='#0F172A';re.style.fontWeight='700'}}}
   if(k==='qty'||k==='ps'||k==='rate'){r.ov=false;r.total='';
     var t=document.getElementById('bl-tot-'+i);if(t)t.value=rowTotal(r)?fmt(rowTotal(r)):'';}
   updateTotalsDom()},
 rowTotalEdit:function(i,v){var r=draft.rows[i];
   if(v===''||v==null){r.ov=false;r.total=''}else{r.ov=true;r.total=num(v)}
   draft.dirty=true;var t=document.getElementById('bl-tot-'+i);if(t)t.value=rowTotal(r)?fmt(rowTotal(r)):'';
   updateTotalsDom()},
 unit:function(i){var r=draft.rows[i];r.unit=r.unit==='KG'?'GM':'KG';r.ov=false;r.total='';draft.dirty=true;
   var b=document.getElementById('bl-unit-'+i);if(b){b.textContent=r.unit+'▾';b.style.background=r.unit==='GM'?'#EA580C':'#065F46'}
   var t=document.getElementById('bl-tot-'+i);if(t)t.value=rowTotal(r)?fmt(rowTotal(r)):'';
   updateTotalsDom()},
 toggleHl:function(i){var r=draft.rows[i];r.hl=!r.hl;draft.dirty=true;
   var el=document.querySelector('[data-bl-row="'+i+'"]');if(el)el.classList.toggle('hl',r.hl)},
 search:function(v){searchQ=v;var q=String(v||'').trim();
   var qn=q.replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)});
   document.querySelectorAll('[data-bl-row]').forEach(function(el){
     el.style.display=(!q||(el.getAttribute('data-bl-name')||'').indexOf(q)>-1||(/^\d+$/.test(qn)&&+el.getAttribute('data-bl-row')===parseInt(qn,10)))?'':'none'});
   document.querySelectorAll('[data-bl-sec]').forEach(function(el){el.style.display=q?'none':''})},
 save:save,
 /* fix791: ডিলিট পেজ থেকে মাসের বাজার তালিকা মুছলে মেমরির কপিও সরবে */
 dropMonth:function(p){if(store&&store.lists)Object.keys(store.lists).forEach(function(d){if(d.indexOf(p)===0)delete store.lists[d]});if(draft&&draft.date.indexOf(p)===0)draft=newDraft(draft.date);cacheWrite()},
 goPdf:function(){pdfReturn='edit';if(B.state)B.state.bazarPdfReturn=null;if(B.goTab)B.goTab('bazarlistpdf')},
 back:function(){if(pdfReturn!=='edit'&&B.state&&B.state.bazarPdfReturn==='hub'){B.state.bazarPdfReturn=null;view='list';B.state.bazarListOpen=false;pdfReturn='list';if(B.goTab)B.goTab('pdfhub');return}if(pdfReturn!=='edit'){view='list';if(B.state)B.state.bazarListOpen=false}pdfReturn='list';if(B.goTab)B.goTab('bazarlist')},
 closePrint:function(){
   var e=document.getElementById('bl-print-style');if(e)e.remove();
   var r=document.getElementById('bl-print-root');if(r)r.remove();
   var app=document.getElementById('app');if(app)app.style.removeProperty('display');
   window.removeEventListener('afterprint',window.BAZARLIST.closePrint);
   if(window.__blOldTitle!=null){document.title=window.__blOldTitle;window.__blOldTitle=null}
 },
 print:function(){downloadPdf();},
 savePdf:function(){downloadPdf();},
 printFallback:function(){
   window.BAZARLIST.closePrint();
   var sheet=document.getElementById('bl-sheet');if(!sheet)return;
   var st=document.createElement('style');st.id='bl-print-style';
   var __blAndroidBrowser=(/Android/i.test(navigator.userAgent)&&!(window.MessAppBridge&&window.MessAppBridge.printPagePaperName));
   var __blFit=__blAndroidBrowser?'#bl-print-root .bl-sheet{zoom:.87;margin:0 auto!important}':'';
   st.textContent='#bl-print-root{position:fixed;inset:0;z-index:9999;background:#fff;overflow:auto}#bl-print-bar{position:fixed;top:10px;left:10px;z-index:2}@page{size:A4 portrait;margin:0}@media print{html,body{margin:0!important;overflow:visible!important;background:#fff!important}body>*{display:none!important}#app{display:none!important}#bl-print-root{display:block!important;position:static!important;margin:0!important;width:794px;overflow:visible;visibility:visible!important}#bl-print-bar{display:none!important}#bl-print-root .bl-sheet{position:static!important;width:794px;min-width:794px;margin:0;visibility:visible!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}#bl-print-root .bl-page{page-break-after:always;break-after:page}#bl-print-root .bl-sheet *{visibility:visible!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}'+__blFit+'}';
   document.head.appendChild(st);
   var root=document.createElement('div');root.id='bl-print-root';
   root.innerHTML='<div id="bl-print-bar"><button onclick="BAZARLIST.closePrint()" style="background:#0F172A;color:#fff;border:none;border-radius:999px;padding:9px 18px;font-size:13px;font-weight:800;cursor:pointer">← ফিরুন</button></div>';
   root.appendChild(sheet.cloneNode(true));document.body.appendChild(root);
   var app=document.getElementById('app');if(app)app.style.setProperty('display','none','important');
   if(!__blAndroidBrowser)window.addEventListener('afterprint',window.BAZARLIST.closePrint);
   void root.offsetHeight;
   requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(function(){
     if(!document.getElementById('bl-print-root'))return;
     window.__printPaper='a4-portrait';window.__printName='Bazar-'+(sheet.getAttribute('data-date')||'');window.__blOldTitle=document.title;document.title=window.__printName;
     window.print();
   },300)})});
 }
};
ensureStore();
})();
