/* বাজার তালিকা (fix575) — lazy-loaded module; bridge: window.__BL */
(function(){
'use strict';
var B=window.__BL||{};
var ITEMS=["চাল (দুপুর)", "চাল (রাত)", "চাল (সকাল)", "চাল (তামরি)", "চাল (আতব)", "তেল", "সরিষা তেল", "জিরা", "গরম মসলা", "হলুদ গুঁড়া", "মরিচ গুঁড়া", "লবণ", "শুকনা মরিচ", "ডাল (মসুর)", "ডাল (মুগ)", "(মসুর + মুগ) ডাল", "বুটের ডাল", "ছোলা", "মাংসের মসলা", "পাঁচ ফোড়ন", "ধুনিয়া গুঁড়া", "জিরা গুঁড়া", "তেজপাতা", "হুইল / সাবান", "রোস্ট মসলা", "বিরিয়ানির মসলা", "কুমড়ো বড়ি", "", "", "আলু", "দেশি আলু", "ছোট আলু", "পেঁয়াজ", "আদা", "রসুন", "কাঁচা মরিচ", "বেগুন", "পটল", "ঢেঁড়স", "করলা", "কাঁকরোল", "মিষ্টি কুমড়া", "চাল কুমড়া", "লাউ", "ওল", "পেঁপে", "শাক (লাল)", "শাক (সবুজ)", "শাক (কলমি)", "শাক (পুঁই)", "শাক (পালং)", "মূলা (শাক)", "বরবটি", "সিম", "ডুমুর", "কাঁচা কলা", "কচু", "কচু (শাক)", "কচু (লতি)", "মূলা", "সাজনা", "সজনে ডাঁটা", "ডাঁটা", "কপি (ফুল)", "কপি (বাঁধা)", "ব্রকলি", "ধুন্দুল", "ঝিঙা", "চিচিঙ্গা", "ধনিয়া পাতা", "কলার (মোচা)", "কলার (থোর)", "কাঁচা কাঁঠাল", "মটরশুঁটি", "পেঁয়াজের পাতা", "পুঁই শাকের ফুল", "শসা / ফিরা", "গাজর", "টমেটো", "লেবু", "", "", "", "মাংস - (মুরগি)", "মাংস - (হাঁস)", "মাংস - (গরু / খাসি)", "মাছ - (বড়)", "মাছ - (ছোট)", "ডিম - (সাদা / লাল)", "", "", "কুলি", "", ""];
var SEC={1:'মুদি বাজার',30:'কাঁচা বাজার',84:'মাছ / মাংস / ডিম বাজার',92:'অন্যান্য'};
var store=null,loading=false,loaded=false,draft=null,searchQ='',view='list',pdfReturn='list',scrollTotals=false;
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
function ensureStore(cb){
 if(loaded){cb&&cb();return}
 if(!store)store=cacheRead()||{lists:{},prices:{}};
 if(loading)return; loading=true;
 var done=function(){loading=false;loaded=true;cacheWrite();if(B.render)B.render();cb&&cb()};
 if(!B.cloudRef){setTimeout(function(){if(B.cloudRef){loading=false;ensureStore(cb)}else done()},2500);return}
 try{B.cloudRef('bazarlist').get().then(function(snap){
   var raw=snap&&snap.exists?snap.data():null;
   var parsed=raw&&typeof raw.data==='string'?JSON.parse(raw.data):null;
   if(parsed&&parsed.lists){store=parsed;if(!store.prices)store.prices={}}
   done();
 }).catch(done)}catch(e){done()}
}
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
 for(var i=1;i<=94;i++){
   var s=saved&&saved.rows?saved.rows[i]:null;
   rows[i]=s?{name:s.name||'',qty:s.qty==null?'':s.qty,unit:s.unit||'KG',ps:s.ps==null?'':s.ps,rate:s.rate==null?'':s.rate,total:s.total==null?'':s.total,ov:!!s.ov,hl:!!s.hl}
     :{name:'',qty:'',unit:'KG',ps:'',rate:(store&&store.prices&&store.prices[i]!=null?store.prices[i]:''),total:'',ov:false,hl:false};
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
 return {date:draft.date,who:draft.who,budget:effBudget(draft,draft.date),budgetAuto:!!draft.budgetAuto,paid:draft.paid,spent:draft.spent,rows:rows,total:Math.round(grandTotal(draft)*100)/100,updatedAt:Date.now()};
}
function save(){
 if(B.canDate&&draft&&!B.canDate(draft.date)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');return}
 persistLocal();
 var rec=serialize(),date=draft.date;
 var prices={};Object.keys(draft.rows).forEach(function(k){if(draft.rows[k].rate!=='')prices[k]=draft.rows[k].rate});
 var ok=function(){draft.dirty=false;if(B.onSave)B.onSave(rec);if(B.toast)B.toast('বাজার তালিকা সেভ হয়েছে।','success');if(B.render)B.render()};
 var fail=function(){if(B.toast)B.toast('ইন্টারনেটে সেভ করা গেল না — এই ফোনে সেভ আছে, আবার সেভ করুন।','error')};
 if(!B.cloudRef||!B.cloudDb){fail();return}
 try{
  B.cloudDb().runTransaction(function(tx){
   var ref=B.cloudRef('bazarlist');
   return tx.get(ref).then(function(snap){
     var raw=snap&&snap.exists?snap.data():null;
     var parsed=raw&&typeof raw.data==='string'?JSON.parse(raw.data):{lists:{},prices:{}};
     if(!parsed.lists)parsed.lists={}; if(!parsed.prices)parsed.prices={};
     parsed.lists[date]=rec;
     Object.keys(prices).forEach(function(k){parsed.prices[k]=prices[k]});
     store=parsed;cacheWrite();
     tx.set(ref,{data:JSON.stringify(parsed),updatedAt:Date.now()});
   });
  }).then(ok).catch(fail);
 }catch(e){fail()}
}

var CSS='.bl-in{height:32px;border:1px solid #CBD5E1;border-radius:10px;padding:0 4px;font-size:13px;font-weight:700;text-align:center;width:100%;box-sizing:border-box;background:#fff;color:#0F172A;outline:none}'
+'.bl-in:focus{border-color:#059669}.bl-row{display:grid;grid-template-columns:30px 1fr 74px 52px 52px 56px;gap:5px;align-items:center;padding:5px 6px;border-bottom:1px solid #E2E8F0}'
+'.bl-row.hl{background:#D1D5DB}.bl-no{background:#E2E8F0;border-radius:8px;text-align:center;font-size:12px;font-weight:800;color:#475569;padding:5px 0}'
+'.bl-name{font-size:13.5px;font-weight:700;color:#0F172A;cursor:pointer;line-height:1.25}.bl-tot{background:#E6F2ED;border-radius:10px;height:32px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#065F46}'
+'.bl-unit{font-size:9px;font-weight:800;color:#fff;border:none;border-radius:6px;padding:2px 4px;cursor:pointer}'
+'.bl-sec{text-align:center;font-weight:800;font-size:15px;padding:7px}'
+'.bl-sheet{font-family:"AdorshoDigits","Noto Sans Bengali","Hind Siliguri",sans-serif;background:#fff;color:#000;width:816px;min-width:816px;height:1344px;margin:0 auto;padding:15px 19px 0;box-sizing:border-box;position:relative;overflow:hidden}'
+'.bl-sheet *{box-sizing:border-box}.bl-h1{text-align:center;font-size:24px;font-weight:800;line-height:34px}'
+'.bl-sub{text-align:center;font-size:15px;font-weight:700;line-height:20px}'
+'.bl-bc{position:absolute;top:27px;right:19px;width:128px;text-align:center}.bl-bc .code{font-size:10px;line-height:12px;letter-spacing:1px}'
+'.bl-hrow{display:flex;gap:14px;margin-top:6px}.bl-hbox{display:flex;border:1.2px solid #333;border-radius:9px;overflow:hidden;height:24px;font-size:13px;font-weight:400;background:#fff}'
+'.bl-hbox .lb{background:#E5E7EB;flex:none;display:flex;align-items:center;justify-content:center;line-height:1.2;padding-top:5px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-hbox .vl{flex:1;display:flex;align-items:center;justify-content:center;line-height:1.2;padding-top:5px;font-weight:700;white-space:nowrap;overflow:hidden}'
+'.bl-hbox span{display:block;transform:translateY(-0.75px)}'
+'.bl-tables{display:flex;gap:10px;margin-top:9px;align-items:flex-start}'
+'.bl-sheet table{border-collapse:collapse;table-layout:fixed;width:384px}'
+'.bl-sheet td{border:1px solid #333;height:19px;font-size:13px;line-height:19px;text-align:center;vertical-align:middle;padding:2px 2px 0;white-space:nowrap}'
+'.bl-sheet td.bl-nm{text-align:left;padding-left:6px}'
+'.bl-sheet td.bl-sno{background:#E5E7EB;font-weight:700;font-size:12.1px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-sheet tr.bl-hd td{background:#E5E7EB;font-weight:700;font-size:12.5px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-sheet td.bl-head2{background:#E5E7EB;font-weight:800;font-size:13px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-sheet tr.bl-hl td{background:#D1D5DB!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-sheet small{font-size:9px}.bl-tot2{font-weight:700}'
+'.bl-meal{margin-top:4px;border:1.2px solid #333;border-radius:10px;overflow:hidden}.bl-meal table{width:100%}.bl-meal td{border-color:#555}'
+'.bl-meal .ash{background:#E5E7EB;print-color-adjust:exact;-webkit-print-color-adjust:exact}.bl-meal .big{font-weight:800;font-size:14.5px}'
+'.bl-bottom{display:flex;gap:8px;margin-top:4px}.bl-sigs{width:188px;display:flex;flex-direction:column;gap:5px}'
+'.bl-sig{border:1.2px solid #333;border-radius:10px;overflow:hidden;height:60px;display:flex;flex-direction:column;background:#fff}.bl-sig .sp{flex:1}'
+'.bl-sig .lb{background:#E5E7EB;font-weight:700;font-size:12.5px;height:22px;flex:none;display:flex;align-items:center;justify-content:center;line-height:1.2;padding-top:5px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-buds{width:188px;display:flex;flex-direction:column;gap:4px}'
+'.bl-bud{display:flex;border:1.2px solid #333;border-radius:9px;overflow:hidden;height:28.05px;font-size:13px;background:#fff}'
+'.bl-bud .lb{background:#E5E7EB;width:88px;flex:none;font-weight:700;display:flex;align-items:center;justify-content:center;line-height:1.2;padding-top:4px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.bl-bud .vl{flex:1;display:flex;align-items:center;justify-content:center;line-height:1.2;padding-top:4px}'
+'@media(max-width:430px){.bl-row{grid-template-columns:28px 1fr 68px 46px 46px 50px;gap:4px;padding:5px 4px}.bl-name{font-size:12.5px}}';
function injectCss(){if(document.getElementById('bl-css'))return;var s=document.createElement('style');s.id='bl-css';s.textContent=CSS;document.head.appendChild(s)}
function mealCounts(date){return B.mealTotals?B.mealTotals(date):{total:{lunch:0,dinner:0,morning:0},extra:{lunch:0,dinner:0,morning:0},grand:{lunch:0,dinner:0,morning:0}}}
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
 injectCss();ensureStore();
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
  cards+='<div '+(locked?'':'onclick="BAZARLIST.openDate(\''+date+'\')" ')+'style="border:2px solid '+(isToday?'#059669':'#E5E7EB')+';'+(isToday?'box-shadow:inset 0 0 0 1px #059669;':'')+'border-radius:16px;overflow:hidden;background:#FFFFFF;cursor:'+(locked?'default':'pointer')+'">'
   +'<div style="background:#F1F5F9;padding:5px 12px;font-size:12px;display:flex;justify-content:space-between;align-items:center">'
   +'<span style="color:'+(isToday?'#DC2626':(info.done||off)?'#059669':'#000000')+';font-weight:700">📅 '+dateLong(date)+'</span>'
   +'<span style="color:#64748B;font-weight:400">'+weekday(date)
   +(isToday?' <span data-today="1" style="background:#059669;color:#FFFFFF;border-radius:9999px;padding:1px 8px;font-size:10px;font-weight:700;vertical-align:1px">আজ</span>':'')+'</span></div>'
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
 var base=(d.paid!==''&&d.paid!=null)?num(d.paid):budget;
 var remLabel=hasSpent&&spent>base?'বাড়তি':'অবশিষ্ট';
 var remVal=hasSpent?Math.abs(base-spent):null;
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
 for(var i=1;i<=94;i++){
  if(SEC[i]){var bg=i===1?'#E6F2ED':i===30?'#DCFCE7':i===92?'#E2E8F0':'#FFEDD5',fg=i===84?'#C2410C':'#065F46';
    h+='<div class="bl-sec" data-bl-sec="'+i+'" style="background:'+bg+';color:'+fg+'">'+SEC[i]+'</div>';}
  var r=d.rows[i],name=ITEMS[i-1]||r.name||'';
  h+='<div class="bl-row'+(r.hl?' hl':'')+'" data-bl-row="'+i+'" data-bl-name="'+esc(name)+'">'
    +'<span class="bl-no">'+bn(('0'+i).slice(-2))+'</span>';
  if(ITEMS[i-1])h+='<span class="bl-name" onclick="BAZARLIST.toggleHl('+i+')">'+esc(ITEMS[i-1])+'</span>';
  else h+='<input class="bl-in" style="text-align:left;border-style:dashed" placeholder="নাম লিখুন" value="'+esc(r.name)+'" oninput="BAZARLIST.row('+i+',\'name\',this.value)">';
  h+='<span style="display:flex;align-items:center;gap:2px"><input class="bl-in" inputmode="decimal" placeholder="—" value="'+esc(r.qty)+'" oninput="BAZARLIST.row('+i+',\'qty\',this.value)">'
    +'<button type="button" class="bl-unit" id="bl-unit-'+i+'" style="background:'+(r.unit==='GM'?'#EA580C':'#065F46')+'" onclick="BAZARLIST.unit('+i+')">'+r.unit+'▾</button></span>'
    +'<input class="bl-in" inputmode="decimal" placeholder="পিস" value="'+esc(r.ps)+'" oninput="BAZARLIST.row('+i+',\'ps\',this.value)">'
    +'<input class="bl-in" inputmode="decimal" placeholder="দর" value="'+esc(r.rate)+'" oninput="BAZARLIST.row('+i+',\'rate\',this.value)">'
    +'<input class="bl-in" id="bl-tot-'+i+'" inputmode="decimal" placeholder="—" style="background:#E6F2ED;color:#065F46" value="'+(rowTotal(r)?fmt(rowTotal(r)):'')+'" onchange="BAZARLIST.rowTotalEdit('+i+',this.value)">';
  h+='</div>';
 }
 h+='</div>';
 h+='<div id="bl-totals" style="background:#fff;border:1.5px solid #065F46;border-radius:18px;padding:14px;scroll-margin-top:84px">';
 h+='<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:17px;font-weight:800">সর্বমোট মূল্য</span><span id="bl-grand" style="font-size:19px;font-weight:800">'+fmt(gt)+' টাকা</span></div>';
 h+='<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px"><span style="font-size:14px;font-weight:700">মোট বাজেট (অটোমেটিক · গেস্ট বাদে)</span>'
   +(mc.mealOff?'<span style="width:130px;height:38px;display:flex;align-items:center;justify-content:center;border:1px solid #FECACA;background:#FEF2F2;border-radius:10px;color:#DC2626;font-weight:800">মিল OFF</span>'
   :'<input class="bl-in" style="width:130px;height:38px" inputmode="decimal" value="'+esc(budget)+'" oninput="BAZARLIST.field(\'budget\',this.value)">')+'</div>';
 h+='<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px"><span style="font-size:14px;font-weight:700">মোট প্রদান (লিখতে পারবেন)</span>'
   +'<input class="bl-in" style="width:130px;height:38px" inputmode="decimal" value="'+esc(d.paid)+'" oninput="BAZARLIST.field(\'paid\',this.value)"></div>';
 h+='<div style="border:1.5px dashed #F59E0B;background:#FFFBEB;border-radius:14px;padding:12px;margin-top:12px">'
   +'<div style="text-align:center;font-weight:800;color:#C2410C;margin-bottom:8px">বাজার করে আসার পর লিখুন</div>'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span style="font-weight:800;font-size:14px">সর্বমোট বাজার (মোট খরচ)<br><small style="color:#64748B;font-weight:600">লিখতে পারবেন</small></span>'
   +'<input class="bl-in" style="width:130px;height:38px" inputmode="decimal" value="'+esc(d.spent)+'" oninput="BAZARLIST.field(\'spent\',this.value)"></div>'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:8px"><span style="font-weight:800;font-size:14px"><span id="bl-rem-label">'+remLabel+'</span><br><small style="color:#64748B;font-weight:600">অটোমেটিক</small></span>'
   +'<span class="bl-tot" id="bl-rem" style="width:130px;height:38px">'+(remVal==null?'':fmt(remVal))+'</span></div></div>';
 h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:12px">'
   +[['দুপুর','lunch'],['রাত','dinner'],['সকাল','morning']].map(function(s){
     return '<div style="background:#E6F2ED;border:1px solid #A7F3D0;border-radius:12px;padding:7px;text-align:center"><div style="font-size:11.5px;font-weight:700;color:#065F46">মিল সংখ্যা · '+s[0]+'</div><div style="font-size:17px;font-weight:800">'+bn(mc.grand[s[1]]||0)+'</div></div>'}).join('')
   +'</div></div>';
 h+='<button type="button" onclick="BAZARLIST.save()" style="width:100%;height:48px;border:none;border-radius:14px;background:#16A34A;color:#fff;font-size:16px;font-weight:800;cursor:pointer">সেভ করুন</button>';
 h+='<button type="button" onclick="BAZARLIST.goPdf()" style="width:100%;height:48px;border:none;border-radius:14px;background:#0F172A;color:#fff;font-size:16px;font-weight:800;cursor:pointer">🖨 PDF ডাউনলোড</button>';
 h+='<div style="text-align:center;font-size:12px;color:#64748B">PDF আসবে ৪৮ নম্বর নমুনার মতো এক পেজে (লিগ্যাল সাইজ)</div>';
 h+='</div>';
 scheduleTotalsScroll();
 return h;
}

function sheetRows(from,to,d){
 var h='';
 for(var i=from;i<=to;i++){
  if(SEC[i])h+='<tr><td colspan="6" class="bl-head2">'+SEC[i]+'</td></tr>';
  var r=d.rows[i],t=rowTotal(r);
  h+='<tr'+(r.hl?' class="bl-hl"':'')+'><td class="bl-sno">'+bn(('0'+i).slice(-2))+'.'+'</td>'
    +'<td class="bl-nm">'+esc(ITEMS[i-1]||r.name||'')+'</td>'
    +'<td>'+(r.qty!==''&&r.qty!=null?fmt(num(r.qty))+' <small>'+r.unit+'</small>':'')+'</td>'
    +'<td>'+(r.ps!==''&&r.ps!=null&&num(r.ps)>0?fmt(num(r.ps))+' <small>PS</small>':'')+'</td>'
    +'<td>'+(r.rate!==''&&r.rate!=null&&num(r.rate)>0?fmt(num(r.rate)):'')+'</td>'
    +'<td>'+(t?fmt(t):'')+'</td></tr>';
 }
 return h;
}
function sheetTable(from,to,d){
 return '<table><colgroup><col style="width:34px"><col style="width:122px"><col style="width:60px"><col style="width:59px"><col style="width:54px"><col style="width:55px"></colgroup>'
 +'<tr class="bl-hd"><td>নং</td><td>দ্রব্যের নাম</td><td>পরিমাণ</td><td>পিস</td><td>দ.মূল্য</td><td>মূল্য</td></tr>'
 +sheetRows(from,to,d)+'</table>';
}

function renderMemberView(date){
 injectCss();ensureStore();
 var d=newDraft(date),gt=grandTotal(d);
 var budget=effBudget(d,date),spent=num(d.spent),hasSpent=d.spent!==''&&d.spent!=null;
 var base=(d.paid!==''&&d.paid!=null)?num(d.paid):budget;
 var remLabel=hasSpent&&spent>base?'বাড়তি':'অবশিষ্ট';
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
 for(var i=1;i<=94;i++){
  if(SEC[i]){var bg=i===1?'#E6F2ED':i===30?'#DCFCE7':i===92?'#E2E8F0':'#FFEDD5',fg=i===84?'#C2410C':'#065F46';
    h+='<div class="bl-sec" style="background:'+bg+';color:'+fg+'">'+SEC[i]+'</div>';}
  var r=d.rows[i],t=rowTotal(r);
  var qty=(r.qty!==''&&r.qty!=null&&num(r.qty)>0)?fmt(num(r.qty))+' '+r.unit:'—';
  var ps=(r.ps!==''&&r.ps!=null&&num(r.ps)>0)?fmt(num(r.ps)):'—';
  var rate=(r.rate!==''&&r.rate!=null&&num(r.rate)>0)?fmt(num(r.rate)):'—';
  h+='<div class="bl-row'+(r.hl?' hl':'')+'" style="font-size:13px;text-align:center">'
    +'<span class="bl-no">'+bn(('0'+i).slice(-2))+'</span>'
    +'<span class="bl-name" style="cursor:default;text-align:left">'+esc(ITEMS[i-1]||r.name||'—')+'</span>'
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
   +trow('মোট বাজেট',fmt(budget),'#2563EB')
   +trow('মোট খরচ',hasSpent?fmt(spent):'—','#EA580C')
   +trow(remLabel,remVal==null?'—':fmt(remVal),remLabel==='বাড়তি'?'#DC2626':'#059669',true)
   +'</div>';
 h+='<div style="text-align:center;font-size:12px;color:#64748B">মেম্বাররা শুধু দেখতে পারবেন — এডিট বা সেভের কোনো অপশন থাকবে না</div>';
 h+='</div>';
 return h;
}
function renderSheet(date){
 injectCss();ensureStore();
 var d=(draft&&draft.date===date)?draft:newDraft(date);
 var mc=mealCounts(date),gt=grandTotal(d);
 var budget=effBudget(d,date),spent=num(d.spent),hasSpent=d.spent!==''&&d.spent!=null;
 var paid=(d.paid!==''&&d.paid!=null)?num(d.paid):budget;
 var remLabel=hasSpent&&spent>paid?'বাড়তি':'অবশিষ্ট';
 var remVal=hasSpent?Math.abs(paid-spent):null;
 var mess=(B.state&&B.state.messName)||'আল-রশিদ ছাত্রাবাস';
 var whoPdf=d.who||'',bwPdf=B.who?B.who(date):'';
 if(bwPdf&&(!whoPdf||bwPdf.indexOf(whoPdf+' (')===0))whoPdf=bwPdf;
 var code='BZ-'+String(date).replace(/-/g,'');
 var bc=B.barcode?B.barcode(code,'26px'):'';
 function hbox(label,val,w,lw){
  return '<div class="bl-hbox" style="width:'+w+'px"><div class="lb" style="width:'+lw+'px"><span>'+label+'</span></div><div class="vl"><span>'+val+'</span></div></div>';
 }
 function bud(label,val){
  return '<div class="bl-bud"><div class="lb">'+label+'</div><div class="vl">'+val+'</div></div>';
 }
 var right=sheetTable(53,94,d);
 right=right.replace('</table>','<tr><td class="bl-head2" colspan="4">সর্বমোট মূল্য</td><td class="bl-tot2" colspan="2">'+fmt(gt)+'</td></tr></table>');
 var h='<div class="bl-sheet" id="bl-sheet">'
  +'<div class="bl-bc">'+bc+'<div class="code">'+code+'</div></div>'
  +'<div class="bl-h1">'+esc(mess)+', মালোপাড়া, রাজশাহী</div>'
  +'<div class="bl-sub">বাজার তালিকা - '+monthLabel(date).replace(' - ',' ')+'</div>'
  +'<div class="bl-hrow">'+hbox('তারিখ:',dateBn(date),250,66)+hbox('বার:',weekday(date),188,56)+hbox('বাজারকারী:',esc(whoPdf),312,94)+'</div>'
  +'<div class="bl-tables"><div>'+sheetTable(1,52,d)+'</div><div>'+right
  +'<div class="bl-meal"><table>'
  +'<tr><td rowspan="3" class="big" style="width:108px">মিল সংখ্যা</td><td class="ash" style="width:82px;font-weight:700">বেলা</td><td class="ash" style="font-weight:700">দুপুর</td><td class="ash" style="font-weight:700">রাত</td><td class="ash" style="font-weight:700">সকাল</td></tr>'
  +'<tr><td class="ash">সদস্য মিল</td><td>'+bn(mc.total.lunch||0)+'</td><td>'+bn(mc.total.dinner||0)+'</td><td>'+bn(mc.total.morning||0)+'</td></tr>'
  +'<tr><td class="ash" style="font-weight:700;font-size:12.5px">সর্বমোট মিল</td><td style="font-weight:700">'+bn(mc.grand.lunch||0)+'</td><td style="font-weight:700">'+bn(mc.grand.dinner||0)+'</td><td style="font-weight:700">'+bn(mc.grand.morning||0)+'</td></tr>'
  +'</table></div>'
  +'<div class="bl-bottom"><div class="bl-sigs">'
  +'<div class="bl-sig"><div class="sp"></div><div class="lb">বাজারকারীর স্বাক্ষর</div></div>'
  +'<div class="bl-sig"><div class="sp"></div><div class="lb">অনুমোদনকারীর স্বাক্ষর</div></div></div>'
  +'<div class="bl-buds">'
  +bud('মোট বাজেট:',mc.mealOff?'মিল OFF':fmt(budget))
  +bud('মোট প্রদান:',mc.mealOff?'মিল OFF':fmt(paid))
  +bud('মোট খরচ:',hasSpent?fmt(spent):'')
  +bud(remLabel+':',remVal==null?'':fmt(remVal))
  +'</div></div>'
  +'</div></div></div>';
 return h;
}
function renderPdfPage(){
 injectCss();
 var date=(B.state&&B.state.bazarListDate)||today();
 if(B.safeDate)date=B.safeDate(date);
 getDraft(date);
 return '<div class="space-y-4"><div class="meal-pdf-screen-only flex items-center gap-2.5 flex-wrap">'
  +'<button onclick="BAZARLIST.back()" class="member-back-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-800 border border-slate-600 text-white text-xs font-extrabold shadow-sm">← বাজার তালিকায় ফিরুন</button>'
  +'<span class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-extrabold shadow-sm">তারিখঃ <input type="date" value="'+date+'" onchange="BAZARLIST.setDate(this.value)" class="outline-none bg-transparent text-xs font-extrabold text-slate-800"></span>'
  +'<button onclick="BAZARLIST.print()" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-extrabold shadow-sm" style="background:#0F172A">🖨 প্রিন্ট করুন / PDF সেভ করুন</button></div>'
  +'<div style="overflow-x:auto">'+renderSheet(date)+'</div></div>';
}
function updateTotalsDom(){
 var g=document.getElementById('bl-grand');if(g)g.textContent=fmt(grandTotal(draft))+' টাকা';
 var budget=num(draft.budget),spent=num(draft.spent),has=draft.spent!==''&&draft.spent!=null;
 var base=(draft.paid!==''&&draft.paid!=null)?num(draft.paid):budget;
 var r=document.getElementById('bl-rem'),l=document.getElementById('bl-rem-label');
 if(r)r.textContent=has?fmt(Math.abs(base-spent)):'';
 if(l)l.textContent=has&&spent>base?'বাড়তি':'অবশিষ্ট';
}
window.BAZARLIST={
 renderPage:renderPage,renderPdfPage:renderPdfPage,renderSheet:renderSheet,renderDateList:renderDateList,renderMemberView:renderMemberView,
 memberBack:function(){if(B.memberBack)B.memberBack()},
 openDate:function(v,totals){if(!v)return;if(B.canDate&&!B.canDate(v)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');return}if(draft&&draft.dirty)persistLocal();draft=null;searchQ='';view='edit';scrollTotals=!!totals;if(B.state){B.state.bazarListDate=v;B.state.mealPdfDate=v;B.state.bazarListOpen=true;B.state.bazarScrollTotals=!!totals}if(B.ensureMonth)B.ensureMonth(v);if(B.render)B.render();if(!totals)window.scrollTo(0,0)},
 backList:function(){if(draft&&draft.dirty)persistLocal();view='list';if(B.editorBack&&B.editorBack())return;if(B.state)B.state.bazarListOpen=false;if(B.render)B.render()},
 goHome:function(){view='list';if(B.state)B.state.bazarListOpen=false;if(B.goTab)B.goTab('home')},
 calc:{rowTotal:rowTotal,grandTotal:grandTotal,items:ITEMS},
 setDate:function(v){if(!v)return;if(B.canDate&&!B.canDate(v)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');if(B.render)B.render();return}if(draft&&draft.dirty)persistLocal();draft=null;searchQ='';
   view='edit';if(B.state){B.state.bazarListDate=v;B.state.mealPdfDate=v;B.state.bazarListOpen=true}if(B.ensureMonth)B.ensureMonth(v);if(B.render)B.render()},
 field:function(k,v){draft[k]=v;if(k==='budget')draft.budgetAuto=false;draft.dirty=true;updateTotalsDom()},
 row:function(i,k,v){var r=draft.rows[i];r[k]=v;draft.dirty=true;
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
   document.querySelectorAll('[data-bl-row]').forEach(function(el){
     el.style.display=(!q||(el.getAttribute('data-bl-name')||'').indexOf(q)>-1)?'':'none'});
   document.querySelectorAll('[data-bl-sec]').forEach(function(el){el.style.display=q?'none':''})},
 save:save,
 goPdf:function(){pdfReturn='edit';if(B.goTab)B.goTab('bazarlistpdf')},
 back:function(){if(pdfReturn!=='edit'){view='list';if(B.state)B.state.bazarListOpen=false}pdfReturn='list';if(B.goTab)B.goTab('bazarlist')},
 closePrint:function(){
   var e=document.getElementById('bl-print-style');if(e)e.remove();
   var r=document.getElementById('bl-print-root');if(r)r.remove();
   var app=document.getElementById('app');if(app)app.style.removeProperty('display');
   window.removeEventListener('afterprint',window.BAZARLIST.closePrint);
 },
 print:function(){
   window.BAZARLIST.closePrint();
   var sheet=document.getElementById('bl-sheet');if(!sheet)return;
   var st=document.createElement('style');st.id='bl-print-style';
   st.textContent='#bl-print-root{position:fixed;inset:0;z-index:9999;background:#fff;overflow:auto}#bl-print-bar{position:fixed;top:10px;left:10px;z-index:2}@page{size:legal portrait;margin:0}@media print{html,body{margin:0!important;height:1344px!important;overflow:hidden!important;background:#fff!important}body>*{display:none!important}#app{display:none!important}#bl-print-root{display:block!important;position:static!important;margin:0!important;width:816px;height:1344px;overflow:hidden;visibility:visible!important}#bl-print-bar{display:none!important}#bl-print-root .bl-sheet{position:static!important;width:816px;min-width:816px;height:1344px;margin:0;visibility:visible!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}#bl-print-root .bl-sheet *{visibility:visible!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}}';
   document.head.appendChild(st);
   var root=document.createElement('div');root.id='bl-print-root';
   root.innerHTML='<div id="bl-print-bar"><button onclick="BAZARLIST.closePrint()" style="background:#0F172A;color:#fff;border:none;border-radius:999px;padding:9px 18px;font-size:13px;font-weight:800;cursor:pointer">← ফিরুন</button></div>';
   root.appendChild(sheet.cloneNode(true));document.body.appendChild(root);
   var app=document.getElementById('app');if(app)app.style.setProperty('display','none','important');
   window.addEventListener('afterprint',window.BAZARLIST.closePrint);
   void root.offsetHeight;
   requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(function(){
     if(!document.getElementById('bl-print-root'))return;
     window.__printPaper='legal-portrait';
     window.print();
   },300)})});
 }
};
ensureStore();
})();
