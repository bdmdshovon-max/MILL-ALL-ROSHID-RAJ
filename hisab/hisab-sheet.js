/* হিসাব শিট PDF (fix641): সকল মেম্বারের মাসের হিসাব, A4 আড়াআড়ি, চারি সাইডে ৪ মিমি মার্জিন।
   তারিখ সিলেক্ট করলেই ওই মাসের হিসাব; বারকোড HS-তারিখ শুধু প্রথম পেজে। lazy module; bridge: window.__HS */
(function(){
'use strict';
var B=window.__HS||{};
var MONTHS=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
var DAYS=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
var HEADS=['নং','রুম','নাম','সর্বমোট জমা','মোট মিল খরচ','গ্যাস খরচ','অন্যান্য খরচ','জরিমানা','গেস্ট মিল','সর্বমোট খরচ','অবশিষ্ট','বাঁকি','জমা'];
var COLW=[43,54,146,102,101,80,80,80,64,110,78,78,77];
var linkMode=false,returnTo='hub';
function esc(s){return B.esc?B.esc(s):String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function bn(v){return String(v).replace(/[0-9]/g,function(d){return '০১২৩৪৫৬৭৮৯'[+d]})}
function pad(n){return (n<10?'0':'')+n}
function money(n){n=Math.round(Number(n)||0);return (n<0?'-':'')+String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function parts(d){return String(d).split('-').map(Number)}
function weekday(d){var p=parts(d);return DAYS[new Date(p[0],p[1]-1,p[2]).getDay()]||''}
function dateEn(d){var p=String(d).split('-');return p[2]+'/'+p[1]+'/'+p[0]}
function today(){return B.today?B.today():new Date().toISOString().slice(0,10)}
function curDate(){return (B.state&&B.state.mealPdfDate)||today()}

function rowsData(date){
 var p=parts(date),y=p[0],m=p[1]-1;
 if(B.ensureMonth)B.ensureMonth(date);
 var members=B.members?B.members():[];
 var bySerial={},extras=[],used={};
 members.forEach(function(u){
  var sn=B.serial?B.serial(u):null;
  if(sn!==null&&sn>=1&&!bySerial[sn]){bySerial[sn]=u;used[sn]=1}else extras.push(u);
 });
 var maxSn=48;
 Object.keys(used).forEach(function(k){if(+k>maxSn)maxSn=+k});
 extras.forEach(function(u){while(used[maxSn+1])maxSn++;maxSn++;bySerial[maxSn]=u;used[maxSn]=1});
 var pages=Math.max(2,Math.ceil(maxSn/24));
 var slice=B.slice?B.slice(y,m):{};
 var gasIds={};
 (slice.otherBills||[]).forEach(function(b){if(b&&b.id&&(b.kind==='gas'||String(b.title||'').indexOf('গ্যাস')!==-1))gasIds[b.id]=1});
 var rows=[],totals={deposit:0,meal:0,gas:0,other:0,fine:0,guest:0,total:0,left:0,due:0};
 for(var sn=1;sn<=pages*24;sn++){
  var u=bySerial[sn]||null;
  if(!u){rows.push({sn:sn,user:null});continue}
  var s=B.summary?B.summary(u.id,y,m):{};
  var gas=0;
  (s.txs||[]).forEach(function(tx){
   if(!tx)return;
   var d=String(tx.description||''),amt=Number(tx.amount)||0;
   if(tx.type==='other_bill'&&amt<0&&(gasIds[tx.recId]||d.indexOf('গ্যাস')!==-1))gas+=Math.abs(amt);
   else if(tx.type==='refund'&&amt>0&&d.indexOf('গ্যাস')!==-1&&(d.indexOf('মুছে ফেলা অন্যান্য বিল ফেরত')===0||d.indexOf('গ্যাস বিল ডাবল')===0))gas-=amt;
  });
  gas=Math.max(0,Math.min(gas,Number(s.billCost)||0));
  var other=Math.max(0,(Number(s.billCost)||0)-gas)+(Number(s.otherFineCost)||0)+(Number(s.deductTotal)||0)+(Number(s.settleCost)||0);
  var r={sn:sn,user:u,deposit:Number(s.totalAdded)||0,meal:Number(s.mealBaseCost)||0,gas:gas,other:other,
   fine:Number(s.fineCost)||0,guest:Number(s.guestExtraTotal)||0};
  r.total=r.meal+r.gas+r.other+r.fine+r.guest;
  r.net=r.deposit-r.total;
  r.left=r.net>0?r.net:0;r.due=r.net<0?r.net:0;
  rows.push(r);
  totals.deposit+=r.deposit;totals.meal+=r.meal;totals.gas+=r.gas;totals.other+=r.other;
  totals.fine+=r.fine;totals.guest+=r.guest;totals.total+=r.total;totals.left+=r.left;totals.due+=r.due;
 }
 var pt=slice.purgedTotals||((B.state&&B.state.purgedTotalsByMonth)||{})[y+'-'+pad(m+1)];
 if(pt)['deposit','meal','gas','other','fine','guest','total','left','due'].forEach(function(k){totals[k]+=(Number(pt[k])||0)});
 return {date:date,y:y,m:m,pages:pages,rows:rows,totals:totals,code:'HS-'+String(date).replace(/-/g,'')};
}

var CSS='.hs-sheet{font-family:"PdfBangla","AdorshoDigits","Hind Siliguri",sans-serif;background:#fff;color:#000;width:1123px;min-width:1123px;margin:0 auto;box-sizing:border-box}'
+'.hs-page{width:1123px;height:794px;padding:15px;box-sizing:border-box;position:relative;overflow:hidden;background:#fff;page-break-after:always}'
+'.hs-sheet *{box-sizing:border-box}.hs-h1{text-align:center;font-size:27px;font-weight:800;line-height:32px}'
+'.hs-sub{width:520px;height:22px;margin:2px auto 0;border:1.2px solid #333;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:13px;background:#fff}'
+'.hs-bc{position:absolute;top:20px;right:64px;width:128px;text-align:center}.hs-bc .code{font-size:10px;line-height:12px;letter-spacing:1px}'
+'.hs-hrow{display:flex;gap:18px;margin-top:12px;align-items:center}'
+'.hs-hbox{display:flex;border:1.2px solid #333;border-radius:9px;overflow:hidden;height:24px;font-size:13px;background:#fff}'
+'.hs-hbox .lb{background:#E5E7EB;flex:none;display:flex;align-items:center;justify-content:center;padding-top:4px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.hs-hbox .vl{flex:1;display:flex;align-items:center;justify-content:center;padding-top:4px;font-weight:700;white-space:nowrap;overflow:hidden}'
+'.hs-pageno{margin-left:auto;width:138px;height:24px;border:1.2px solid #333;border-radius:9px;display:flex;align-items:center;justify-content:center;gap:18px;font-size:11px;background:#fff;padding-top:2px}'
+'.hs-pageno b{font-size:13px}'
+'.hs-sheet table{border-collapse:collapse;table-layout:fixed;width:1093px;margin-top:8px}'
+'.hs-sheet td{border:1px solid #333;height:26px;font-size:14px;line-height:22px;text-align:center;vertical-align:middle;padding:2px 2px 0;white-space:nowrap;overflow:hidden}'
+'.hs-sheet tr.hs-hd td{background:#E5E7EB;font-weight:700;font-size:13.5px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.hs-sheet td.hs-sn{background:#E5E7EB;font-weight:700;font-size:13px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.hs-sheet tr.hs-tot td{background:#E5E7EB;font-weight:800;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'#pdf-scan-frame.detected .scan-line{opacity:0;animation:none}#pdf-scan-frame.detected .scan-tick{opacity:1;transform:scale(1)}#pdf-scan-frame.detected .scan-tick polyline{animation:scanTickDraw .45s ease forwards}';
function injectCss(){if(document.getElementById('hs-css'))return;var s=document.createElement('style');s.id='hs-css';s.textContent=CSS;document.head.appendChild(s)}

function cell(v){return '<td>'+(v?esc(v):'')+'</td>'}
function rowHtml(r){
 if(!r.user)return '<tr><td class="hs-sn">'+pad(r.sn)+'.</td>'+'<td></td>'.repeat(12)+'</tr>';
 var nm=String(r.user.name||''),fs=nm.length>22?11:nm.length>17?12.5:14;
 return '<tr><td class="hs-sn">'+pad(r.sn)+'.</td><td>'+esc(r.user.room||'')+'</td>'
  +'<td style="font-size:'+fs+'px">'+esc(nm)+'</td>'
  +cell(r.deposit?money(r.deposit):'')+cell(r.meal?money(r.meal):'')+cell(r.gas?money(r.gas):'')
  +cell(r.other?money(r.other):'')+cell(r.fine?money(r.fine):'')+cell(r.guest?money(r.guest):'')
  +'<td style="font-weight:800">'+money(r.total)+'</td>'
  +cell(r.left?money(r.left):'')+cell(r.due?money(r.due):'')+'<td></td></tr>';
}
function sheetHtml(date){
 injectCss();
 var d=rowsData(date),p=parts(date),last=new Date(p[0],p[1],0).getDate();
 var mess=(B.state&&B.state.messName)||'আল-রশিদ ছাত্রাবাস';
 var sub='<div class="hs-sub">মিলের সর্বমোট হিসাব || '+MONTHS[p[1]-1]+'-'+bn(p[0])+'</div>';
 function hbox(label,val,w,lw){return '<div class="hs-hbox" style="width:'+w+'px"><div class="lb" style="width:'+lw+'px">'+label+'</div><div class="vl">'+val+'</div></div>'}
 var h='<div class="hs-sheet" id="hs-sheet" data-date="'+date+'">';
 for(var pg=0;pg<d.pages;pg++){
  h+='<div class="hs-page">';
  if(pg===0){
   var bc=B.barcode?B.barcode(d.code,'26px'):'';
   h+='<div class="hs-bc">'+bc+'<div class="code">'+d.code+'</div></div>'
    +'<div class="hs-h1">'+esc(mess)+', মালোপাড়া, রাজশাহী</div>'+sub;
  }else h+=sub;
  h+='<div class="hs-hrow">'
   +hbox('তারিখ',dateEn(date),238,58)
   +hbox('বার',weekday(date),176,48)
   +hbox('হিসাব','01/'+pad(p[1])+'/'+p[0]+' থেকে '+pad(last)+'/'+pad(p[1])+'/'+p[0],338,58)
   +'<div class="hs-pageno"><span>PAGE NO</span><b>'+pad(pg+1)+'</b></div></div>';
  h+='<table><colgroup>'+COLW.map(function(w){return '<col style="width:'+w+'px">'}).join('')+'</colgroup>'
   +'<tr class="hs-hd">'+HEADS.map(function(t){return '<td>'+t+'</td>'}).join('')+'</tr>';
  for(var i=pg*24;i<(pg+1)*24;i++)h+=rowHtml(d.rows[i]);
  if(pg===d.pages-1){
   var t=d.totals;
   h+='<tr class="hs-tot"><td>**</td><td>***</td><td>মোট হিসাব :</td>'
    +cell(money(t.deposit))+cell(money(t.meal))+cell(money(t.gas))+cell(money(t.other))
    +cell(money(t.fine))+cell(money(t.guest))+cell(money(t.total))+cell(money(t.left))
    +cell(money(t.due))+'<td></td></tr>';
  }
  h+='</table></div>';
 }
 return h+'</div>';
}

function psBtn(bg,fn,path,t){
 return '<button onclick="HISABSHEET.'+fn+'()" style="width:118px;height:34px;border:none;border-radius:999px;background:'+bg+';color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px"><svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="'+path+'"/></svg>'+t+'</button>';
}
var P_ICON='M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4H7v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z';
var S_ICON='M12 3v11m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2';
function controls(date,center){
 var c=center?'justify-center':'';
 return '<div class="meal-pdf-screen-only flex items-center gap-2.5 flex-wrap '+c+'">'
  +'<span class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-extrabold shadow-sm" style="width:178px;height:34px;box-sizing:border-box">তারিখঃ <input type="date" value="'+date+'" onchange="HISABSHEET.setDate(this.value)" class="outline-none bg-transparent text-xs font-extrabold text-slate-800" style="width:118px"></span>'
  +'<span class="inline-flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-extrabold shadow-sm" style="width:115px;height:34px;box-sizing:border-box">'+weekday(date)+'</span></div>'
  +'<div class="meal-pdf-screen-only flex items-center gap-2.5 flex-wrap '+c+'">'
  +psBtn('#0F172A','print',P_ICON,'প্রিন্ট করুন')+psBtn('#059669','save',S_ICON,'সেভ করুন')+'</div>';
}
function renderPage(link,ret){
 linkMode=!!link;returnTo=ret||'hub';
 var date=curDate();
 if(!link&&B.safeDate)date=B.safeDate(date);
 if(B.ensureMonth)B.ensureMonth(date);
 var back='<div class="meal-pdf-screen-only"><button onclick="HISABSHEET.back()" class="member-back-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-800 hover:bg-slate-900 border border-slate-600 text-white text-xs font-extrabold shadow-sm transition">'
  +(link||returnTo==='hub'?'← ফিরুন':'← হোমে ফিরুন')+'</button></div>';
 if(link){
  var mess=(B.state&&B.state.messName)||'আল-রশিদ ছাত্রাবাস';
  var sub=(B.state&&B.state.messSubtitle)||'মালোপাড়া, রাজশাহী';
  return '<div class="space-y-5">'+back
   +'<div class="meal-pdf-screen-only text-center space-y-1"><div class="flex justify-center">'+(B.logo?B.logo():'')+'</div>'
   +'<h1 class="font-extrabold text-slate-900 text-lg">'+esc(mess)+'</h1><p class="text-xs text-slate-500">'+esc(sub)+'</p></div>'
   +'<div class="meal-pdf-screen-only flex items-center justify-center"><span style="width:280px;max-width:100%;height:42px;background:#E5E7EB;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:#0F172A">হিসাব শিট PDF</span></div>'
   +controls(date,true)
   +'<div class="meal-pdf-screen-wrap">'+sheetHtml(date)+'</div></div>';
 }
 return '<div class="space-y-4">'+back
  +'<div class="meal-pdf-screen-only" style="font-size:19px;font-weight:800;color:#0F172A">হিসাব শিট PDF</div>'
  +controls(date,false)
  +'<div class="meal-pdf-screen-wrap">'+sheetHtml(date)+'</div></div>';
}

/* সরাসরি A4 আড়াআড়ি PDF (canvas) — বাজার PDF-এর মতোই, প্রিন্ট ডায়ালগের স্কেল-কাটা এড়াতে */
function pdfBytes(jpegs){
 var enc=new TextEncoder(),parts=[],length=0,offsets=[];
 function push(d){var b=typeof d==='string'?enc.encode(d):d;parts.push(b);length+=b.length}
 function obj(n,body){offsets[n]=length;push(n+' 0 obj\n');if(typeof body==='function')body();else push(body);push('\nendobj\n')}
 var n=jpegs.length,total=2+n*3;
 push('%PDF-1.4\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Kids ['+jpegs.map(function(_,i){return (3+i*3)+' 0 R'}).join(' ')+'] /Count '+n+' >>');
 jpegs.forEach(function(j,i){
  var pg=3+i*3,ct=pg+1,im=pg+2;
  obj(pg,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+ct+' 0 R >>');
  var c='q 841.89 0 0 595.28 0 0 cm /Im0 Do Q';
  obj(ct,'<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream');
  obj(im,function(){push('<< /Type /XObject /Subtype /Image /Width '+j.width+' /Height '+j.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+j.bytes.length+' >>\nstream\n');push(j.bytes);push('\nendstream')});
 });
 var xref=length;push('xref\n0 '+(total+1)+'\n0000000000 65535 f \n');
 for(var i=1;i<=total;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
 push('trailer\n<< /Size '+(total+1)+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF');
 var out=new Uint8Array(length),at=0;parts.forEach(function(b){out.set(b,at);at+=b.length});return out;
}
function drawPage(date,pg,bcImg){
 var d=rowsData(date),p=parts(date),last=new Date(p[0],p[1],0).getDate();
 var S=2,c=document.createElement('canvas');c.width=1123*S;c.height=794*S;
 var x=c.getContext('2d');x.scale(S,S);x.fillStyle='#fff';x.fillRect(0,0,1123,794);
 x.fillStyle='#000';x.textBaseline='middle';
 var F=function(w,s){return w+' '+s+'px "PdfBangla","AdorshoDigits","Hind Siliguri",sans-serif'};
 function txt(t,cx,cy,w,s,align){x.font=F(w,s);x.fillStyle='#000';x.textAlign=align||'center';x.fillText(String(t),cx,cy+1)}
 function rr(rx,ry,rw,rh,r){x.beginPath();x.moveTo(rx+r,ry);x.arcTo(rx+rw,ry,rx+rw,ry+rh,r);x.arcTo(rx+rw,ry+rh,rx,ry+rh,r);x.arcTo(rx,ry+rh,rx,ry,r);x.arcTo(rx,ry,rx+rw,ry,r);x.closePath()}
 function box(rx,ry,rw,rh,r,fill){rr(rx,ry,rw,rh,r);if(fill){x.fillStyle=fill;x.fill()}x.lineWidth=1.2;x.strokeStyle='#333';x.stroke()}
 function labelBox(rx,ry,rw,label,lw,val){
  box(rx,ry,rw,24,9,'#fff');x.save();rr(rx,ry,rw,24,9);x.clip();x.fillStyle='#E5E7EB';x.fillRect(rx,ry,lw,24);x.restore();box(rx,ry,rw,24,9,null);
  txt(label,rx+lw/2,ry+12,400,13);txt(val,rx+lw+(rw-lw)/2,ry+12,700,13);
 }
 var mess=(B.state&&B.state.messName)||'আল-রশিদ ছাত্রাবাস';
 var y=15;
 if(pg===0){
  if(bcImg)x.drawImage(bcImg,1123-64-128,20,128,26);
  txt(d.code,1123-64-64,20+26+6,400,10);
  txt(mess+', মালোপাড়া, রাজশাহী',561.5,y+16,800,27);y+=34;
 }
 box(301.5,y,520,22,8,'#fff');
 txt('মিলের সর্বমোট হিসাব || '+MONTHS[p[1]-1]+'-'+bn(p[0]),561.5,y+11,400,13);y+=22+12;
 labelBox(15,y,238,'তারিখ',58,dateEn(date));
 labelBox(271,y,176,'বার',48,weekday(date));
 labelBox(465,y,338,'হিসাব',58,'01/'+pad(p[1])+'/'+p[0]+' থেকে '+pad(last)+'/'+pad(p[1])+'/'+p[0]);
 box(970,y,138,24,9,'#fff');txt('PAGE NO',1008,y+12,400,11);txt(pad(pg+1),1068,y+12,800,13);
 y+=24+8;
 function trow(cells,fill,bold,fs){
  var cx=15;
  cells.forEach(function(cell,i){
   var f=fill||(i===0?'#E5E7EB':'#fff');
   x.fillStyle=f;x.fillRect(cx,y,COLW[i],26);
   x.lineWidth=1;x.strokeStyle='#333';x.strokeRect(cx+.5,y+.5,COLW[i]-1,25);
   if(cell!=null&&cell!==''){
    var size=fs||14;
    x.save();x.beginPath();x.rect(cx+1,y+1,COLW[i]-2,24);x.clip();
    x.font=F(bold?800:400,size);
    while(size>9&&x.measureText(String(cell)).width>COLW[i]-6){size-=.5;x.font=F(bold?800:400,size)}
    txt(cell,cx+COLW[i]/2,y+13,(bold||i===0||i===9)?800:400,size);
    x.restore();
   }
   cx+=COLW[i];
  });y+=26;
 }
 trow(HEADS,'#E5E7EB',true,13.5);
 for(var i=pg*24;i<(pg+1)*24;i++){
  var r=d.rows[i];
  if(!r.user){trow([pad(r.sn)+'.']);continue}
  trow([pad(r.sn)+'.',r.user.room||'',r.user.name||'',
   r.deposit?money(r.deposit):'',r.meal?money(r.meal):'',r.gas?money(r.gas):'',
   r.other?money(r.other):'',r.fine?money(r.fine):'',r.guest?money(r.guest):'',
   money(r.total),r.left?money(r.left):'',r.due?money(r.due):'','']);
 }
 if(pg===d.pages-1){
  var t=d.totals;
  trow(['**','***','মোট হিসাব :',money(t.deposit),money(t.meal),money(t.gas),money(t.other),
   money(t.fine),money(t.guest),money(t.total),money(t.left),money(t.due),''],'#E5E7EB',true,14);
 }
 return c;
}
function downloadPdf(){
 var sheet=document.getElementById('hs-sheet');
 var date=(sheet&&sheet.getAttribute('data-date'))||curDate();
 var start=function(){
  try{
   var d=rowsData(date);
   var svg=B.barcode?B.barcode(d.code,'26px'):'';
   var done=function(bcImg){
    try{
     var jpegs=[];
     for(var pg=0;pg<d.pages;pg++){
      var cv=drawPage(date,pg,bcImg);
      var b64=cv.toDataURL('image/jpeg',0.92).split(',')[1],bin=atob(b64),bytes=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      jpegs.push({width:cv.width,height:cv.height,bytes:bytes});
     }
     var pdf=pdfBytes(jpegs);
     var a=document.createElement('a');
     a.href=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));
     a.download='HisabSheet-'+date+'.pdf';
     document.body.appendChild(a);a.click();a.remove();
     setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
     if(B.toast)B.toast('হিসাব শিট PDF ডাউনলোড হয়েছে।','success');
    }catch(e){window.HISABSHEET.print()}
   };
   if(svg){
    var img=new Image();
    img.onload=function(){done(img)};img.onerror=function(){done(null)};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
   }else done(null);
  }catch(e){window.HISABSHEET.print()}
 };
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(start).catch(start);else start();
}

/* PDF বারকোড স্ক্যান (fix639): MS/BZ/HS-তারিখ স্ক্যানে পপ-আপ (২ সেকেন্ড) তারপর ওই তারিখের PDF খোলে */
var SCAN_POP={meal:{c:'#059669',t:'মিলশিট PDF খুলেছে'},bazar:{c:'#EA580C',t:'বাজার PDF খুলেছে'},hisab:{c:'#2563EB',t:'হিসাব শিট PDF খুলেছে'},member:{c:'#DC2626',t:'মেম্বার হিসাব PDF খুলেছে'}};
function scanPopup(kind,date,code,done){
 try{PS()}catch(e){}
 var p=SCAN_POP[kind]||SCAN_POP.hisab;
 var old=document.getElementById('pdf-scan-popup');if(old)old.remove();
 var ov=document.createElement('div');ov.id='pdf-scan-popup';
 ov.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box';
 ov.innerHTML='<div style="background:#fff;width:100%;max-width:380px;border-radius:20px;border-top:5px solid '+p.c+';box-shadow:0 18px 44px rgba(0,0,0,.28);padding:24px 22px 20px;text-align:center;box-sizing:border-box">'
  +'<div style="width:52px;height:52px;margin:0 auto;border-radius:50%;background:'+p.c+';color:#fff;font-size:26px;font-weight:800;line-height:52px">✓</div>'
  +'<div style="font-size:24px;font-weight:800;color:#0F172A;margin-top:12px">'+p.t+'</div>'
  +'<div style="font-size:15px;color:#334155;margin-top:8px">তারিখঃ '+dateEn(date)+' • '+weekday(date)+'</div>'
  +'<div style="font-size:14px;font-weight:700;color:#64748B;margin-top:4px">কোডঃ '+esc(code)+'</div>'
  +'<div style="border-top:1px solid #E2E8F0;margin:16px 0 12px"></div>'
  +'<div style="display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px;font-weight:700;color:#475569">'
  +'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="'+p.c+'" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>'
  +'<span>২ সেকেন্ড পরে নিজে নিজে কেটে যাবে</span></div>'
  +'<div style="height:5px;border-radius:999px;background:#E2E8F0;margin-top:12px;overflow:hidden"><div id="pdf-scan-pop-bar" style="height:100%;width:100%;border-radius:999px;background:'+p.c+'"></div></div>'
  +'</div>';
 document.body.appendChild(ov);
 var bar=document.getElementById('pdf-scan-pop-bar');
 setTimeout(function(){if(bar){bar.style.transition='width 2s linear';bar.style.width='0%'}},30);
 setTimeout(function(){var e=document.getElementById('pdf-scan-popup');if(e)e.remove();if(done)done()},2000);
}
var scanLink=false,scanStream=null,scanTimer=null,scanStarting=false,scanBusy=false,scanLast='',scanLastAt=0;
function scanStop(){if(scanTimer){clearInterval(scanTimer);scanTimer=null}if(scanStream){try{scanStream.getTracks().forEach(function(t){t.stop()})}catch(e){}scanStream=null}scanStarting=false}
function scanUi(running,msg,starting){var m=document.getElementById('pdf-scan-msg');if(m&&msg)m.textContent=msg;var b=document.getElementById('pdf-scan-btn');if(b){b.style.display=running?'none':'';b.disabled=!!starting;b.textContent=starting?'ক্যামেরা চালু হচ্ছে…':'ক্যামেরা চালু করুন';b.style.opacity=starting?'.65':''}}
function scanErrText(err){var n=(err&&err.name)||'UnknownError';
 if(n==='NotAllowedError'||n==='SecurityError')return 'ক্যামেরার অনুমতি দেওয়া হয়নি — অনুমতি দিয়ে আবার চেষ্টা করুন।';
 if(n==='NotFoundError'||n==='OverconstrainedError')return 'ক্যামেরা পাওয়া যায়নি — স্ক্যানার ডিভাইস থাকলে সরাসরি স্ক্যান করুন।';
 if(n==='TimeoutError')return 'ক্যামেরা চালু হতে দেরি হচ্ছে — আবার ক্যামেরা চালু করুন বাটনে চাপ দিন।';
 return 'ক্যামেরা চালু হয়নি ('+n+') — আবার চেষ্টা করুন।';}
function scanParse(code){var m=/^(MS|BZ|HS|MH)-(\d{4})(\d{2})(\d{2})(?:-(\d{2}))?$/.exec(String(code||'').trim().toUpperCase());if(!m)return null;
 if(m[1]==='MH'&&!m[5])return null;
 if(m[1]!=='MH'&&m[5])return null;
 var y=+m[2],mo=+m[3],d=+m[4],dt=new Date(y,mo-1,d);
 if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return null;
 return {kind:m[1]==='MS'?'meal':m[1]==='BZ'?'bazar':m[1]==='MH'?'member':'hisab',date:m[2]+'-'+m[3]+'-'+m[4],serial:m[5]?+m[5]:null};}
function scanOpen(kind,date,serial){
 if(!scanLink&&B.canDate&&!B.canDate(date)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');return false}
 if(kind==='member'){
  var u=mhAllList().filter(function(x){return mhSerial(x)===serial})[0];
  if(!u){if(B.toast)B.toast('এই সিরিয়ালের মেম্বার পাওয়া যায়নি','error');return false}
  mhMode='one';mhSelId=u.id;mhQuery='';mhOpen=false;
 }
 if(B.state){B.state.mealPdfDate=date;B.state.bazarListDate=date}
 if(B.ensureMonth)B.ensureMonth(date);
 if(scanLink){if(B.sheetTab)B.sheetTab(kind);return true}
 if(kind==='member'){if(B.goTab)B.goTab('memberhisabpdf');return true}
 if(kind==='meal'){if(B.state)B.state.mealPdfReturnTo='pdfhub';if(B.goTab)B.goTab('mealpdf')}
 else if(kind==='bazar'){if(B.state){B.state.bazarPdfReturn='hub';B.state.bazarListOpen=false;B.state.bazarEditorReturn=null}if(B.goTab)B.goTab('bazarlistpdf')}
 else{if(B.state)B.state.hisabReturn='hub';if(B.goTab)B.goTab('hisabpdf')}
 return true;}
function scanHandle(code){
 if(!code||scanBusy)return;
 code=String(code).trim().toUpperCase();
 var now=Date.now();if(code===scanLast&&now-scanLastAt<4000)return;
 scanLast=code;scanLastAt=now;
 var r=scanParse(code);
 if(!r){if(B.toast)B.toast('এই বারকোডে PDF খুলবে না — মিলশিট, বাজার, হিসাব শিট বা মেম্বার হিসাবের বারকোড ধরুন','error');return}
 if(!scanLink&&B.canDate&&!B.canDate(r.date)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');return}
 scanBusy=true;
 var f=document.getElementById('pdf-scan-frame');if(f)f.classList.add('detected');
 setTimeout(function(){scanStop();scanPopup(r.kind,r.date,code,function(){scanBusy=false;
  if(!scanOpen(r.kind,r.date,r.serial)){var f2=document.getElementById('pdf-scan-frame');if(f2)f2.classList.remove('detected');scanStart()}})},650);}
function scanLoop(){
 if(scanTimer)clearInterval(scanTimer);
 var detector=null;
 if('BarcodeDetector' in window){try{detector=new window.BarcodeDetector({formats:['code_128']})}catch(e){detector=null}}
 scanTimer=setInterval(function(){
  var v=document.getElementById('pdf-scan-video');
  if(!v){scanStop();return}
  if(v.readyState<2||scanBusy)return;
  var own=B.decode?B.decode(v):null;
  if(own){scanHandle(own);return}
  if(detector)detector.detect(v).then(function(codes){if(codes&&codes.length&&codes[0].rawValue)scanHandle(codes[0].rawValue)}).catch(function(){});
 },300);}
function scanPlay(v){var go=function(){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})};if(v.readyState>=1)go();else v.onloadedmetadata=go}
function scanStart(){
 var video=document.getElementById('pdf-scan-video');if(!video||scanBusy)return;
 scanWedge();
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){scanUi(false,'এই ফোনে ক্যামেরা চালু করা যাচ্ছে না — স্ক্যানার ডিভাইস থাকলে সরাসরি স্ক্যান করুন।');return}
 if(scanStream){if(video.srcObject!==scanStream)video.srcObject=scanStream;scanPlay(video);scanUi(true,'বারকোডটা সবুজ বক্সের ভিতরে ধরুন');scanLoop();return}
 if(scanStarting)return;scanStarting=true;scanUi(false,'ক্যামেরা চালু হচ্ছে…',true);
 var tries=[{video:{facingMode:{ideal:'environment'}},audio:false},{video:{facingMode:'environment'},audio:false},{video:true,audio:false}];
 var attempt=function(i,lastErr){
  if(i>=tries.length){scanStarting=false;scanUi(false,scanErrText(lastErr));return}
  var settled=false;
  var tid=setTimeout(function(){if(settled)return;settled=true;var e=new Error('timeout');e.name='TimeoutError';attempt(i+1,e)},7000);
  navigator.mediaDevices.getUserMedia(tries[i]).then(function(stream){
   if(settled){try{stream.getTracks().forEach(function(t){t.stop()})}catch(e){}return}
   settled=true;clearTimeout(tid);scanStarting=false;scanStream=stream;
   var v=document.getElementById('pdf-scan-video');
   if(!v){scanStop();return}
   v.srcObject=stream;scanPlay(v);scanUi(true,'বারকোডটা সবুজ বক্সের ভিতরে ধরুন');scanLoop();
  }).catch(function(err){if(settled)return;settled=true;clearTimeout(tid);attempt(i+1,err)});};
 attempt(0,null);}
function scanWedge(){
 if(window.__pdfScanWedgeBound)return;window.__pdfScanWedgeBound=true;
 var buf='',last=0;
 document.addEventListener('keydown',function(e){
  if(!document.getElementById('pdf-scan-video')||scanBusy)return;
  var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'))return;
  var now=Date.now();if(now-last>120)buf='';last=now;
  if(e.key==='Enter'){var code=buf.trim();buf='';if(code.length>=8)scanHandle(code)}
  else if(e.key&&e.key.length===1)buf+=e.key;});}
function renderScanPage(link){
 scanLink=!!link;injectCss();
 setTimeout(scanStart,60);
 function chip(c,t,sub){return '<div style="flex:1;background:#fff;border:2px solid '+c+';border-radius:14px;padding:10px 4px;text-align:center;box-sizing:border-box"><div style="font-size:14px;font-weight:800;color:'+c+'">'+t+'</div><div style="font-size:12px;color:#334155;margin-top:2px">'+sub+'</div></div>'}
 return '<div class="space-y-4">'
  +'<div><button onclick="HISABSHEET.scanBack()" class="member-back-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-800 hover:bg-slate-900 border border-slate-600 text-white text-xs font-extrabold shadow-sm transition">← ফিরুন</button></div>'
  +'<div style="background:#7C3AED;border-radius:18px;padding:16px 10px;text-align:center"><div style="color:#fff;font-size:22px;font-weight:800">PDF বারকোড স্ক্যান করুন</div><div style="color:rgba(255,255,255,.85);font-size:13px;margin-top:3px">মিলশিট &nbsp;•&nbsp; বাজার &nbsp;•&nbsp; হিসাব শিট &nbsp;•&nbsp; মেম্বার হিসাব</div></div>'
  +'<div style="background:#111827;border-radius:24px;overflow:hidden">'
  +'<div style="position:relative"><video id="pdf-scan-video" playsinline muted autoplay style="width:100%;height:320px;object-fit:cover;display:block;background:#111827"></video>'
  +'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none"><div id="pdf-scan-frame" style="position:relative;width:72%;height:130px;border:3px solid #22C55E;border-radius:18px;box-sizing:border-box"><div class="scan-line"></div><div class="scan-tick"><svg width="72" height="56" viewBox="0 0 72 56" fill="none"><polyline points="10,30 28,48 62,10" stroke="#22C55E" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div></div></div>'
  +'<p id="pdf-scan-msg" style="text-align:center;color:#fff;font-size:14px;font-weight:700;padding:12px 16px;margin:0">বারকোডটা সবুজ বক্সের ভিতরে ধরুন</p>'
  +'<div style="display:flex;justify-content:center;padding-bottom:16px"><button id="pdf-scan-btn" onclick="HISABSHEET.scanCam()" style="background:#7C3AED;color:#fff;border:none;border-radius:999px;padding:10px 22px;font-size:14px;font-weight:800;cursor:pointer">ক্যামেরা চালু করুন</button></div></div>'
  +'<div style="display:flex;gap:10px">'+chip('#059669','MS-তারিখ','মিলশিট')+chip('#EA580C','BZ-তারিখ','বাজার PDF')+chip('#2563EB','HS-তারিখ','হিসাব শিট')+chip('#DC2626','MH-তারিখ-সিরিয়াল','মেম্বার হিসাব')+'</div>'
  +'<div style="text-align:center"><div style="font-size:15px;font-weight:800;color:#0F172A">স্ক্যান হলেই ওই তারিখের PDF খুলবে</div><div style="font-size:12px;color:#64748B;margin-top:3px">তারপর প্রিন্ট করুন বা সেভ করুন করা যাবে</div></div>'
  +'</div>';}


/* মেম্বার হিসাব PDF (fix641): একজনের পুরো মাস / সবার একসাথে, নমুনা ১১১+১১৬ */
var mhMode='one',mhQuery='',mhSelId=null,mhLink=false,mhOpen=false;
var SLOTS=[['lunch','দুপুর'],['dinner','রাত'],['morning','সকাল']];
function mhMembers(){return (B.members?B.members():[]).filter(function(u){return u&&u.name})}
function mhSerial(u){if(u&&u.__blankSerial)return u.__blankSerial;var sn=B.serial?B.serial(u):null;return sn==null?0:sn}
function mhBlank(sn){return{id:'__blank'+sn,name:'',room:'',mobile:'',avatar:'',__blankSerial:sn}}
function mhAllList(){
 var ms=mhMembers(),by={},max=0;
 ms.forEach(function(u){var sn=mhSerial(u);if(sn>=1){by[sn]=u;if(sn>max)max=sn}});
 ((B.state&&B.state.deletedMembers)||[]).forEach(function(e){var sn=parseInt(String(e&&e.serialNo||'').replace(/[^0-9]/g,''),10);if(sn>=1&&sn>max)max=sn});
 var out=[];for(var i=1;i<=max;i++)out.push(by[i]||mhBlank(i));
 return out;
}
function mhCode(date,u){return 'MH-'+String(date).replace(/-/g,'')+'-'+pad(mhSerial(u))}
function mhData(u,date){
 var p=parts(date),y=p[0],m=p[1]-1,last=new Date(y,m+1,0).getDate();
 if(B.ensureMonth)B.ensureMonth(date);
 var bl=!!(u&&u.__blankSerial);
 var s=bl?{}:(B.summary?B.summary(u.id,y,m):{});
 var slice=B.slice?B.slice(y,m):{};
 var gasIds={};
 (slice.otherBills||[]).forEach(function(b){if(b&&b.id&&(b.kind==='gas'||String(b.title||'').indexOf('গ্যাস')!==-1))gasIds[b.id]=1});
 var gas=0;
 (s.txs||[]).forEach(function(tx){
  if(!tx)return;var d=String(tx.description||''),amt=Number(tx.amount)||0;
  if(tx.type==='other_bill'&&amt<0&&(gasIds[tx.recId]||d.indexOf('গ্যাস')!==-1))gas+=Math.abs(amt);
  else if(tx.type==='refund'&&amt>0&&d.indexOf('গ্যাস')!==-1&&(d.indexOf('মুছে ফেলা অন্যান্য বিল ফেরত')===0||d.indexOf('গ্যাস বিল ডাবল')===0))gas-=amt;
 });
 gas=Math.max(0,Math.min(gas,Number(s.billCost)||0));
 var other=Math.max(0,(Number(s.billCost)||0)-gas)+(Number(s.otherFineCost)||0)+(Number(s.deductTotal)||0)+(Number(s.settleCost)||0);
 var deposits=(s.txs||[]).filter(function(tx){return tx&&tx.type==='deposit'})
  .map(function(tx){return{date:String(tx.date||''),amount:Number(tx.amount)||0}})
  .sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0});
 var mealsByDate={};
 (slice.meals||[]).forEach(function(r){if(r&&r.date){(mealsByDate[r.date]=mealsByDate[r.date]||{})[r.slot]=r}});
 var todayStr=today(),days=[];
 var slotTot=SLOTS.map(function(){return{count:0,amount:0}});
 var guestCount=0,guestFeeDays=0;
 for(var d=1;d<=31;d++){
  var ds=y+'-'+pad(m+1)+'-'+pad(d);
  if(d>last){days.push({d:d,missing:true});continue}
  var recs=mealsByDate[ds]||{},entry=false,slots=[],mealCount=0,mealAmt=0;
  SLOTS.forEach(function(sl,i){
   var r=recs[sl[0]],cnt=0,amt=0;
   if(r){entry=true;cnt=(r.records&&r.records[u.id]?1:0)+Number((r.guestRecords&&r.guestRecords[u.id])||0);amt=cnt*(Number(r.rate)||0)}
   slots.push({label:sl[1],count:cnt,amount:amt});
   mealCount+=cnt;mealAmt+=amt;slotTot[i].count+=cnt;slotTot[i].amount+=amt;
  });
  var gL=recs.lunch?Number((recs.lunch.guestRecords&&recs.lunch.guestRecords[u.id])||0):0;
  var gD=recs.dinner?Number((recs.dinner.guestRecords&&recs.dinner.guestRecords[u.id])||0):0;
  var gCnt=Math.max(gL,gD),gFee=gCnt*10;
  guestCount+=gCnt;guestFeeDays+=gFee;
  days.push({d:d,date:ds,entry:entry,slots:slots,mealCount:mealCount,mealAmt:mealAmt,
   guestCount:gCnt,guestFee:gFee,total:mealAmt+gFee,blank:bl,
   off:entry&&mealCount===0&&gCnt===0,future:ds>todayStr});
 }
 var guest=Number(s.guestExtraTotal)||0;
 var r={user:u,date:date,y:y,m:m,last:last,serial:mhSerial(u),code:mhCode(date,u),
  deposit:Number(s.totalAdded)||0,deposits:deposits,mealBase:Number(s.mealBaseCost)||0,
  gas:gas,other:other,fine:Number(s.fineCost)||0,guest:guest,guestCount:guestCount,
  days:days,slotTot:slotTot,monthNet:Number(s.monthNet)||0,blank:bl};
 r.mealGuest=r.mealBase+r.guest;
 r.total=r.mealGuest+r.gas+r.other+r.fine;
 r.net=r.deposit-r.total;
 return r;
}
var MH_CSS='.mh-sheet{font-family:"PdfBangla","AdorshoDigits","Hind Siliguri",sans-serif;background:#fff;color:#000;width:1123px;min-width:1123px;margin:0 auto;box-sizing:border-box}'
+'.mh-page{width:1123px;height:794px;padding:15px;box-sizing:border-box;position:relative;overflow:hidden;background:#fff;page-break-after:always}'
+'.mh-sheet *{box-sizing:border-box}.mh-ash{background:#E5E7EB;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-lash{background:#F1F5F9;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-h1{text-align:center;font-size:24px;font-weight:800;line-height:30px}'
+'.mh-hrow{display:flex;align-items:center;margin-top:8px;position:relative}'
+'.mh-hbox{display:flex;border:1px solid #333;border-radius:9px;overflow:hidden;height:24px;font-size:12.5px;background:#fff}'
+'.mh-hbox .lb{background:#E5E7EB;flex:none;display:flex;align-items:center;justify-content:center;padding-top:3px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-hbox .vl{flex:1;display:flex;align-items:center;justify-content:center;padding-top:3px;white-space:nowrap;overflow:hidden}'
+'.mh-sub{position:absolute;left:50%;top:0;transform:translateX(-50%);width:302px;height:24px;margin:0;border:1px solid #333;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:12.5px;background:#fff;padding-top:3px}'
+'.mh-pageno{margin-left:auto;width:150px;height:24px;border:1px solid #333;border-radius:9px;display:flex;overflow:hidden;font-size:11px;background:#fff}'
+'.mh-pageno .lb{background:#E5E7EB;flex:1;display:flex;align-items:center;justify-content:center;padding-top:2px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-pageno .vl{width:52px;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;padding-top:2px}'
+'.mh-bc{position:absolute;top:24px;right:176px;width:150px;text-align:center}.mh-bc .code{font-size:10px;line-height:12px;letter-spacing:.5px}'
+'.mh-info{display:flex;gap:12px;margin-top:12px}'
+'.mh-mem{width:348px;height:116px;border:1px solid #333;border-radius:10px;overflow:hidden;display:flex;background:#fff}'
+'.mh-serial{width:64px;flex:none;display:flex;flex-direction:column;border-right:1px solid #D1D5DB}'
+'.mh-serial .t{height:52px;background:#E5E7EB;display:flex;align-items:center;justify-content:center;text-align:center;font-size:12px;font-weight:800;line-height:1.25;padding-top:3px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-serial .n{flex:1;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:800}'
+'.mh-mrows{flex:1;display:flex;flex-direction:column}'
+'.mh-mrow{flex:1;display:flex;font-size:13px}'
+'.mh-mrow+.mh-mrow{border-top:1px solid #D1D5DB}'
+'.mh-mrow .lb{width:104px;flex:none;background:#F1F5F9;display:flex;align-items:center;padding:3px 0 0 10px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-mrow .vl{flex:1;display:flex;align-items:center;padding:3px 0 0 12px;white-space:nowrap;overflow:hidden}'
+'.mh-dep{width:514px;height:116px;border:1px solid #333;border-radius:10px;background:#fff;padding:6px 10px;display:flex;gap:10px}'
+'.mh-dep-main{flex:1}.mh-dep-head{text-align:center;font-size:15px;font-weight:700;line-height:20px}'
+'.mh-dep-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:7px 8px;margin-top:6px}'
+'.mh-dep-box{border:1px solid #333;border-radius:6px;height:34px;overflow:hidden;background:#fff}'
+'.mh-dep-box .dt{height:13px;background:#F1F5F9;text-align:center;font-size:9.5px;color:#475569;line-height:14px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-dep-box .am{height:21px;text-align:center;font-size:15px;line-height:22px}'
+'.mh-dep-total{width:96px;flex:none;border:1px solid #333;border-radius:8px;overflow:hidden;display:flex;flex-direction:column;background:#fff}'
+'.mh-dep-total .t{height:26px;background:#E5E7EB;display:flex;align-items:center;justify-content:center;font-size:12.5px;padding-top:3px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-dep-total .n{flex:1;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800}'
+'.mh-oth{width:207px;height:116px;display:flex;flex-direction:column;gap:8px}'
+'.mh-oth-box{border:1px solid #333;border-radius:10px;overflow:hidden;background:#fff}'
+'.mh-oth-head{height:26px;background:#E5E7EB;display:flex;align-items:center;justify-content:center;font-size:13.5px;padding-top:3px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-oth-row{height:27px;display:flex;font-size:12.5px;border-top:1px solid #D1D5DB}'
+'.mh-oth-row .lb{width:96px;flex:none;background:#F1F5F9;display:flex;align-items:center;padding:3px 0 0 10px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-oth-row .vl{flex:1;display:flex;align-items:center;justify-content:center;padding-top:3px}'
+'.mh-oth-total{height:28px;border:1px solid #333;border-radius:9px;overflow:hidden;display:flex;background:#fff;font-size:13.5px}'
+'.mh-oth-total .lb{flex:1;background:#E5E7EB;display:flex;align-items:center;justify-content:center;font-weight:700;padding-top:3px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-oth-total .vl{width:74px;display:flex;align-items:center;justify-content:center;font-weight:800;padding-top:3px}'
+'.mh-days{display:grid;grid-template-columns:repeat(12,1fr);margin-top:12px;border:1px solid #333;background:#fff}'
+'.mh-day{border-right:1px solid #333;min-width:0}.mh-day:last-child{border-right:none}'
+'.mh-day .dt{height:20px;background:#E5E7EB;text-align:center;font-size:12px;font-weight:800;line-height:21px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-day .wd{height:18px;background:#F1F5F9;text-align:center;font-size:11.5px;line-height:19px;border-top:1px solid #D1D5DB;border-bottom:1px solid #333;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-day .bd{height:132px;padding:5px 7px 3px;font-size:11.5px;line-height:1.36;box-sizing:border-box;overflow:hidden}'
+'.mh-day .ln{border-top:1px solid #333;margin:2px 0}'
+'.mh-day .tot{font-weight:800}'
+'.mh-day .mid{height:132px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-sizing:border-box;padding:6px}'
+'.mh-off{background:#F1F5F9;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-off .mid{font-size:16px;line-height:1.5}'
+'.mh-note{color:#475569;font-size:11px;line-height:1.5}'
+'.mh-miss .mid{background:#F1F5F9;font-size:14px;font-weight:700;color:#334155;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-bottom{display:flex;margin-top:12px}'
+'.mh-bdays{display:grid;grid-template-columns:repeat(7,1fr);width:637.58px;border:1px solid #333;background:#fff;flex:none}'
+'.mh-btotal{width:168px;flex:none;border:1px solid #333;border-left:none;background:#fff;display:flex;flex-direction:column}'
+'.mh-btotal .hd{height:38px;background:#E5E7EB;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;border-bottom:1px solid #333;padding-top:3px;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-btotal .bd{flex:1;padding:9px 12px 5px;font-size:12.5px;line-height:1.65}'
+'.mh-btotal .ln{border-top:1px solid #333;margin:5px 0}'
+'.mh-sum{flex:1;margin-left:12px;border:1px solid #333;border-radius:10px;overflow:hidden;display:flex;flex-direction:column;background:#fff}'
+'.mh-sum-row{flex:1;display:flex;font-size:13.5px}'
+'.mh-sum-row+.mh-sum-row{border-top:1px solid #D1D5DB}'
+'.mh-sum-row .lb{flex:1;background:#E5E7EB;display:flex;align-items:center;justify-content:flex-end;padding:3px 10px 0 4px;white-space:nowrap;print-color-adjust:exact;-webkit-print-color-adjust:exact}'
+'.mh-sum-row .vl{width:104px;flex:none;display:flex;align-items:center;justify-content:flex-end;padding:3px 12px 0 4px;position:relative}'
+'.mh-sum-row .tag{position:absolute;left:8px;font-size:10.5px;color:#475569}';
function mhInjectCss(){if(document.getElementById('mh-css'))return;var s=document.createElement('style');s.id='mh-css';s.textContent=MH_CSS;document.head.appendChild(s)}
function mhDepBoxes(r){
 var list=r.deposits.slice(),boxes=[];
 if(list.length>10){
  var rest=list.slice(9),sum=0;rest.forEach(function(x){sum+=x.amount});
  boxes=list.slice(0,9);boxes.push({date:rest[0].date,amount:sum,plus:true});
 }else boxes=list;
 var h='';
 for(var i=0;i<10;i++){
  var b=boxes[i];
  var dt=b?pad(+b.date.slice(8,10))+'/'+pad(+b.date.slice(5,7))+(b.plus?'+':''):'';
  h+='<div class="mh-dep-box"><div class="dt">'+dt+'</div><div class="am">'+(b?money(b.amount):'')+'</div></div>';
 }
 return h;
}
function mhDayHtml(day,y,m){
 if(day.missing){
  return '<div class="mh-day mh-miss"><div class="dt"></div><div class="wd"></div><div class="mid"><div>'+bn(day.d)+' তারিখ</div><div>নেই</div></div></div>';
 }
 var ds=pad(day.d)+'.'+pad(m+1)+'.'+y;
 var head='<div class="dt">'+ds+'</div><div class="wd">'+weekday(day.date)+'</div>';
 if(day.blank)return '<div class="mh-day">'+head+'<div class="mid"></div></div>';
 if(day.off)return '<div class="mh-day mh-off">'+head+'<div class="mid"><div>মিল</div><div>OFF</div></div></div>';
 if(!day.entry){
  return '<div class="mh-day">'+head+'<div class="mid mh-note">'+(day.future?'এখনো তারিখ<br>আসেনি':'এখনো মিল<br>এন্ট্রি হয়নি')+'</div></div>';
 }
 var h='<div class="mh-day">'+head+'<div class="bd">';
 day.slots.forEach(function(sl){h+='<div>'+sl.label+' ('+bn(sl.count)+')&nbsp;&nbsp;: '+money(sl.amount)+'</div>'});
 h+='<div class="ln"></div><div>মিল ('+bn(day.mealCount)+')&nbsp;&nbsp;: '+money(day.mealAmt)+'</div>'
  +'<div>গেস্ট ('+bn(day.guestCount)+')&nbsp;&nbsp;: '+money(day.guestFee)+'</div>'
  +'<div class="ln"></div><div class="tot">মোট খরচ : '+money(day.total)+'</div></div></div>';
 return h;
}
function mhSheetHtml(u,date,pageNo){
 mhInjectCss();
 var r=mhData(u,date),mess=(B.state&&B.state.messName)||'আল-রশিদ ছাত্রাবাস';
 var bc=bl?'':(B.barcode?B.barcode(r.code,'24px'):'');
 var bl=!!u.__blankSerial;
 var idc=bl?'':(B.idcode?B.idcode(u):'');
 var mv=function(v){return bl?'':money(v)};
 var h='<div class="mh-page">'
  +(bl?'':'<div class="mh-bc">'+bc+'<div class="code">'+r.code+'</div></div>')
  +'<div class="mh-h1">'+esc(mess)+', মালোপাড়া, রাজশাহী</div>'
  +'<div class="mh-hrow"><div class="mh-hbox" style="width:300px"><div class="lb" style="width:58px">হিসাব</div><div class="vl">01/'+pad(r.m+1)+'/'+r.y+' থেকে '+pad(r.last)+'/'+pad(r.m+1)+'/'+r.y+'</div></div>'
  +'<div class="mh-sub">মিলের সর্বমোট হিসাব || '+MONTHS[r.m]+'-'+bn(r.y)+'</div>'
  +'<div class="mh-pageno"><div class="lb">PAGE NO</div><div class="vl">'+pad(pageNo||1)+'</div></div></div>'
  +'<div class="mh-info"><div class="mh-mem"><div class="mh-serial"><div class="t">SERIAL<br>NO</div><div class="n">'+pad(r.serial)+'</div></div>'
  +'<div class="mh-mrows">'
  +'<div class="mh-mrow"><div class="lb">সদস্য নাম :</div><div class="vl" style="font-weight:700">'+esc(u.name||'')+'</div></div>'
  +'<div class="mh-mrow"><div class="lb">রুম নাম্বার :</div><div class="vl">'+esc(u.room||'')+'</div></div>'
  +'<div class="mh-mrow"><div class="lb">মোবাইল নাম্বার :</div><div class="vl">'+esc(u.mobile||u.phone||'')+'</div></div>'
  +'<div class="mh-mrow"><div class="lb">আইডি নাম্বার :</div><div class="vl">'+esc(idc)+'</div></div>'
  +'</div></div>'
  +'<div class="mh-dep"><div class="mh-dep-main"><div class="mh-dep-head">মিলে টাকা জমা হিসাব</div><div class="mh-dep-grid">'+mhDepBoxes(r)+'</div></div>'
  +'<div class="mh-dep-total"><div class="t">সর্বমোট জমা</div><div class="n">'+mv(r.deposit)+'</div></div></div>'
  +'<div class="mh-oth"><div class="mh-oth-box"><div class="mh-oth-head">অন্যান্য + জরিমানা</div>'
  +'<div class="mh-oth-row"><div class="lb">অন্যান্য খরচ :</div><div class="vl">'+(r.other?money(r.other):'')+'</div></div>'
  +'<div class="mh-oth-row"><div class="lb">জরিমানা :</div><div class="vl">'+(r.fine?money(r.fine):'')+'</div></div></div>'
  +'<div class="mh-oth-total"><div class="lb">সর্বমোট :</div><div class="vl">'+mv(r.other+r.fine)+'</div></div></div></div>';
 h+='<div class="mh-days">'+r.days.slice(0,12).map(function(d){return mhDayHtml(d,r.y,r.m)}).join('')+'</div>';
 h+='<div class="mh-days">'+r.days.slice(12,24).map(function(d){return mhDayHtml(d,r.y,r.m)}).join('')+'</div>';
 var st=r.slotTot;
 h+='<div class="mh-bottom"><div class="mh-bdays">'+r.days.slice(24,31).map(function(d){return mhDayHtml(d,r.y,r.m)}).join('')+'</div>'
  +'<div class="mh-btotal"><div class="hd">সর্বমোট খরচ</div><div class="bd">'
  +(bl?'':
     '<div>দুপুর ('+bn(st[0].count)+')&nbsp;&nbsp;&nbsp;: '+money(st[0].amount)+'</div>'
      +'<div>রাত ('+bn(st[1].count)+')&nbsp;&nbsp;&nbsp;: '+money(st[1].amount)+'</div>'
      +'<div>সকাল ('+bn(st[2].count)+')&nbsp;&nbsp;&nbsp;: '+money(st[2].amount)+'</div>'
      +'<div class="ln"></div><div style="font-weight:700">মোট&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: '+money(r.mealBase)+'</div>'
      +'<div>গেস্ট ('+bn(r.guestCount)+')&nbsp;&nbsp;&nbsp;: '+money(r.guest)+'</div>'
      +'<div class="ln"></div><div style="font-weight:800">সর্বমোট&nbsp;&nbsp;&nbsp;: '+money(r.mealGuest)+'</div>')
  +'</div></div>'
  +'<div class="mh-sum">'
  +'<div class="mh-sum-row"><div class="lb">সর্বমোট জমা :</div><div class="vl" style="font-weight:800">'+mv(r.deposit)+'</div></div>'
  +'<div class="mh-sum-row"><div class="lb">মিল খরচ (গেস্টসহ) :</div><div class="vl">'+mv(r.mealGuest)+'</div></div>'
  +'<div class="mh-sum-row"><div class="lb">গ্যাস বিল :</div><div class="vl">'+mv(r.gas)+'</div></div>'
  +'<div class="mh-sum-row"><div class="lb">অন্যান্য + জরিমানা :</div><div class="vl">'+mv(r.other+r.fine)+'</div></div>'
  +'<div class="mh-sum-row"><div class="lb">সর্বমোট খরচ :</div><div class="vl" style="font-weight:800">'+mv(r.total)+'</div></div>'
  +'<div class="mh-sum-row"><div class="lb">অবশিষ্ট / বাঁকি :</div><div class="vl">'+(bl?'':'<span class="tag">'+(r.net<0?'(বাঁকি)':'(অবশিষ্ট)')+'</span>'+money(r.net))+'</div></div>'
  +'</div></div>'
  +(bl?'<div style="position:absolute;left:50%;top:484px;transform:translate(-50%,-50%);background:#fff;border:1px solid #D1D5DB;border-radius:12px;padding:10px 28px;font-size:20px;color:#94A3B8;white-space:nowrap;z-index:2">এই সিরিয়ালটি এখনো ফাঁকা</div>':'')
  +'</div>';
 return h;
}
function mhSelected(){var ms=mhMembers();return mhAllList().filter(function(u){return u.id===mhSelId})[0]||ms[0]||null}
function mhNorm(v){
 return String(v==null?'':v).normalize('NFC')
  .replace(/[০-৯]/g,function(c){return '০১২৩৪৫৬৭৮৯'.indexOf(c)})
  .toLowerCase().replace(/[\u200c\u200d]/g,'')
  .replace(/[ঃ:।.,\-_()\[\]{}'"`~!@#$%^&*+=|\\\/<>?;]/g,' ')
  .replace(/\s+/g,' ').trim();
}
function mhRoomNum(u){
 var m=mhNorm(u&&u.room).match(/\d+/);
 return m?m[0]:'';
}
function mhRoomLabel(u){
 var n=mhRoomNum(u);
 if(n)return 'রুম '+n;
 var r=String((u&&u.room)||'').replace(/^\s*রুম\s*ঃ?\s*/,'').trim();
 return r?'রুম '+r:'';
}
function mhSearchList(qv){
 var raw=(qv==null?mhQuery:qv);
 var q=mhNorm(raw);
 var tokens=q.split(' ').filter(function(t){
  return t&&['রুম','সিরিয়াল','সিরিয়াল','নম্বর','নাম্বার','room','serial','no'].indexOf(t)===-1;
 });
 if(!tokens.length)return [];
 return mhMembers().filter(function(u){
  var name=mhNorm(u.name),nameNs=name.replace(/ /g,'');
  var room=mhRoomNum(u),sn=mhSerial(u);
  return tokens.every(function(t){
   if(name.indexOf(t)!==-1||nameNs.indexOf(t)!==-1)return true;
   if(/^\d+$/.test(t)){
    var n=parseInt(t,10);
    if(sn===n||pad(sn)===t)return true;
    if(room&&(room===t||room.indexOf(t)!==-1||parseInt(room,10)===n))return true;
   }
   return false;
  });
 });
}
function mhAvatarHtml(u){
 var letter=esc(String((u&&u.name)||'ম').trim().charAt(0)||'ম');
 var src=u&&typeof u.avatar==='string'?u.avatar.trim():'';
 var img=src?'<img src="'+esc(src)+'" alt="" style="position:absolute;inset:0;width:34px;height:34px;border-radius:50%;object-fit:cover;display:block" onerror="this.style.display=\'none\'">':'';
 return '<span style="position:relative;overflow:hidden;width:34px;height:34px;flex:none;border-radius:50%;background:#0F766E;color:#fff;display:grid;place-items:center;font-weight:800;font-size:14px">'+letter+img+'</span>';
}
function mhMemberRowHtml(u,on,clickable){
 var tag=clickable?'button':'div';
 var attr=clickable?' onclick="HISABSHEET.mhSelect(\''+esc(u.id)+'\')"':'';
 return '<'+tag+attr+' style="width:100%;display:flex;align-items:center;gap:10px;text-align:left;background:'+(on?'#FEF2F2':'#fff')+';border:1.5px solid '+(on?'#DC2626':'#E2E8F0')+';border-radius:14px;padding:10px 14px;'+(clickable?'cursor:pointer;':'')+'box-sizing:border-box">'
  +mhAvatarHtml(u)
  +'<span style="flex:1;font-size:14px;font-weight:700;color:#0F172A">'+esc(u.__blankSerial?'ফাঁকা সিরিয়াল':(u.name||''))+(on?' <span style="color:#DC2626">✓</span>':'')+'</span>'
  +'<span style="font-size:12px;color:#64748B;white-space:nowrap">'+(u.__blankSerial?'':esc(mhRoomLabel(u))+' • ')+'সিরিয়াল '+pad(mhSerial(u))+'</span></'+tag+'>';
}
function mhResultsHtml(){
 var sel=mhSelected(),list=mhSearchList();
 if(!list.length)return '<div style="text-align:center;color:#64748B;font-size:13px;padding:12px">কোনো মেম্বার পাওয়া যায়নি</div>';
 return list.map(function(u){return mhMemberRowHtml(u,sel&&u.id===sel.id,true)}).join('');
}
function mhControls(date,center){
 var c=center?'justify-center':'';
 return '<div class="meal-pdf-screen-only flex items-center gap-2.5 flex-wrap '+c+'">'
  +'<span class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-extrabold shadow-sm" style="width:178px;height:34px;box-sizing:border-box">তারিখঃ <input type="date" value="'+date+'" onchange="HISABSHEET.mhSetDate(this.value)" class="outline-none bg-transparent text-xs font-extrabold text-slate-800" style="width:118px"></span>'
  +'<span class="inline-flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-extrabold shadow-sm" style="width:115px;height:34px;box-sizing:border-box">'+weekday(date)+'</span></div>'
  +'<div class="meal-pdf-screen-only flex items-center gap-2.5 flex-wrap '+c+'">'
  +psBtn('#0F172A','mhPrint',P_ICON,'প্রিন্ট করুন')+psBtn('#059669','mhSave',S_ICON,'সেভ করুন')+'</div>';
}
function renderMemberPage(link){
 mhLink=!!link;mhInjectCss();
 var date=curDate();
 if(!link&&B.safeDate)date=B.safeDate(date);
 if(B.ensureMonth)B.ensureMonth(date);
 var members=mhMembers(),sel=mhSelected();
 if(sel)mhSelId=sel.id;
 var back='<div class="meal-pdf-screen-only"><button onclick="HISABSHEET.mhBack()" class="member-back-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-800 hover:bg-slate-900 border border-slate-600 text-white text-xs font-extrabold shadow-sm transition">← ফিরুন</button></div>';
 function pill(mode,label){
  var on=mhMode===mode;
  return '<button onclick="HISABSHEET.mhMode(\''+mode+'\')" style="flex:1;height:42px;border-radius:999px;cursor:pointer;font-size:14px;font-weight:800;box-sizing:border-box;'
   +(on?'background:#1F2937;color:#fff;border:1.5px solid #1F2937':'background:#fff;color:#0F172A;border:1.5px solid #94A3B8')+'">'
   +(on?'✓ ':'')+label+'</button>';
 }
 var head=back;
 if(link){
  var mess=(B.state&&B.state.messName)||'আল-রশিদ ছাত্রাবাস';
  var sub=(B.state&&B.state.messSubtitle)||'মালোপাড়া, রাজশাহী';
  head+='<div class="meal-pdf-screen-only text-center space-y-1"><div class="flex justify-center">'+(B.logo?B.logo():'')+'</div>'
   +'<h1 class="font-extrabold text-slate-900 text-lg">'+esc(mess)+'</h1><p class="text-xs text-slate-500">'+esc(sub)+'</p></div>'
   +'<div class="meal-pdf-screen-only flex items-center justify-center"><span style="width:280px;max-width:100%;height:42px;background:#E5E7EB;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:#0F172A">মেম্বার হিসাব PDF</span></div>';
 }else{
  head+='<div class="meal-pdf-screen-only" style="font-size:19px;font-weight:800;color:#0F172A">মেম্বার হিসাব PDF</div>';
 }
 var body='<div class="meal-pdf-screen-only" style="display:flex;gap:12px">'+pill('all','সবার PDF একসাথে')+pill('one','একজনের PDF')+'</div>';
 var sheets='';
 if(mhMode==='all'){
  var allList=mhAllList();
  body+='<div class="meal-pdf-screen-only" style="background:#FEF2F2;border:1.5px solid #DC2626;border-radius:14px;padding:12px 14px">'
   +'<div style="font-size:15px;font-weight:800;color:#B91C1C">একটাই PDF ফাইলে সবার হিসাব</div>'
   +'<div style="font-size:12.5px;color:#334155;margin-top:3px;line-height:1.6">০১ থেকে শেষ সিরিয়াল পর্যন্ত প্রতিটা সিরিয়ালের ১ পেজ করে থাকবে — শেষ সিরিয়াল '+bn(allList.length)+' হলে এক ফাইলে '+bn(allList.length)+' পেজ। ফাঁকা সিরিয়ালের পেজ ফাঁকা থাকবে। আলাদা আলাদা ফাইল হবে না।</div></div>'
   +mhControls(date,link)
   +'<div class="meal-pdf-screen-only" style="text-align:right"><span style="background:#B91C1C;color:#fff;font-size:12px;font-weight:800;border-radius:999px;padding:4px 12px">পেজ '+bn(1)+' / '+bn(allList.length)+'</span></div>';
  sheets=allList.map(function(u){return mhSheetHtml(u,date,mhSerial(u))}).join('');
 }else{
  body+='<div id="mh-search-wrap" class="meal-pdf-screen-only"><div style="font-size:13px;font-weight:800;color:#0F172A;margin-bottom:6px">মেম্বার খুঁজুন</div>'
   +'<input id="mh-search" type="text" value="'+esc(mhQuery)+'" placeholder="নাম, রুম বা সিরিয়াল লিখুন" oninput="HISABSHEET.mhSearch(this.value)" onfocus="HISABSHEET.mhSearch(this.value)" style="width:100%;height:44px;border:1.5px solid #CBD5E1;border-radius:12px;padding:0 14px;font-size:14px;box-sizing:border-box;outline:none;background:#fff">'
   +'<div style="font-size:12px;color:#64748B;margin-top:6px;line-height:1.6">নাম, রুম বা সিরিয়াল লিখলেই মিলে যাওয়া মেম্বার আসবে। ক্লিক করলেই ওই মেম্বার সিলেক্ট হবে।</div>'
   +'<div id="mh-results" style="display:'+(mhOpen&&String(mhQuery||'').trim()?'flex':'none')+';flex-direction:column;gap:8px;margin-top:8px;max-height:380px;overflow-y:auto">'+(mhOpen&&String(mhQuery||'').trim()?mhResultsHtml():'')+'</div></div>';
  if(sel){
   body+='<div class="meal-pdf-screen-only">'+mhMemberRowHtml(sel,true,false)+'</div>';
   sheets=mhSheetHtml(sel,date,mhSerial(sel));
  }
  body+=mhControls(date,link);
 }
 return '<div class="space-y-4">'+head+body
  +'<div class="meal-pdf-screen-wrap"><div class="mh-sheet" id="mh-sheet" data-date="'+date+'">'+sheets+'</div></div></div>';
}
/* মেম্বার শিট canvas PDF — প্রিভিউর একই মাপ */
function mhDraw(u,date,pageNo,bcImg){
 var r=mhData(u,date);
 var S=1.5,c=document.createElement('canvas');c.width=1123*S;c.height=794*S;
 var x=c.getContext('2d');x.scale(S,S);x.fillStyle='#fff';x.fillRect(0,0,1123,794);
 x.textBaseline='middle';
 var F=function(w,s){return w+' '+s+'px "PdfBangla","AdorshoDigits","Hind Siliguri",sans-serif'};
 function txt(t,cx,cy,w,s,align,color){x.font=F(w,s);x.fillStyle=color||'#000';x.textAlign=align||'center';x.fillText(String(t),cx,cy+1)}
 function rr(rx,ry,rw,rh,rad){x.beginPath();x.moveTo(rx+rad,ry);x.arcTo(rx+rw,ry,rx+rw,ry+rh,rad);x.arcTo(rx+rw,ry+rh,rx,ry+rh,rad);x.arcTo(rx,ry+rh,rx,ry,rad);x.arcTo(rx,ry,rx+rw,ry,rad);x.closePath()}
 function box(rx,ry,rw,rh,rad,fill){rr(rx,ry,rw,rh,rad);if(fill){x.fillStyle=fill;x.fill()}x.lineWidth=1;x.strokeStyle='#333';x.stroke()}
 function clipBox(rx,ry,rw,rh,rad,fn){x.save();rr(rx,ry,rw,rh,rad);x.clip();fn();x.restore();box(rx,ry,rw,rh,rad,null)}
 function fillRect(rx,ry,rw,rh,color){x.fillStyle=color;x.fillRect(rx,ry,rw,rh)}
 function line(x1,y1,x2,y2,color){x.lineWidth=1;x.strokeStyle=color||'#333';x.beginPath();x.moveTo(x1,y1+.5);x.lineTo(x2,y2+.5);x.stroke()}
 var mess=(B.state&&B.state.messName)||'আল-রশিদ ছাত্রাবাস';
 if(bcImg&&!u.__blankSerial)x.drawImage(bcImg,1123-176-150,24,150,24);
 if(!u.__blankSerial)txt(r.code,1123-176-75,24+24+6,400,10);
 txt(mess+', মালোপাড়া, রাজশাহী',561.5,15+15,800,24);
 var y=15+30+8;
 box(15,y,300,24,9,'#fff');
 clipBox(15,y,300,24,9,function(){fillRect(15,y,58,24,'#E5E7EB')});
 txt('হিসাব',15+29,y+12,400,12.5);
 txt('01/'+pad(r.m+1)+'/'+r.y+' থেকে '+pad(r.last)+'/'+pad(r.m+1)+'/'+r.y,15+58+(300-58)/2,y+12,400,12.5);
 box(410.5,y,302,24,9,'#fff');
 txt('মিলের সর্বমোট হিসাব || '+MONTHS[r.m]+'-'+bn(r.y),561.5,y+12,400,12.5);
 box(958,y,150,24,9,'#fff');
 clipBox(958,y,150,24,9,function(){fillRect(958,y,98,24,'#E5E7EB')});
 txt('PAGE NO',958+49,y+12,400,11);
 txt(pad(pageNo||1),958+98+26,y+12,800,16);
 y+=24+12;
 /* সদস্য তথ্য */
 box(15,y,348,116,10,'#fff');
 clipBox(15,y,348,116,10,function(){
  fillRect(15,y,64,52,'#E5E7EB');
  fillRect(79,y,104,116,'#F1F5F9');
  line(79,y,79,y+116,'#D1D5DB');
  for(var i=1;i<4;i++)line(79,y+i*29,363,y+i*29,'#D1D5DB');
 });
 txt('SERIAL',47,y+18,800,12);txt('NO',47,y+34,800,12);
 txt(pad(r.serial),47,y+52+32,800,26);
 var bl=!!u.__blankSerial;
 var mrows=[['সদস্য নাম :',bl?'':(u.name||''),700],['রুম নাম্বার :',bl?'':(u.room||''),400],
  ['মোবাইল নাম্বার :',bl?'':(u.mobile||u.phone||''),400],['আইডি নাম্বার :',bl?'':(B.idcode?B.idcode(u):''),400]];
 mrows.forEach(function(row,i){
  txt(row[0],89,y+i*29+14.5,400,13,'left');
  txt(row[1],195,y+i*29+14.5,row[2],13,'left');
 });
 /* জমা */
 var dx=375;
 box(dx,y,514,116,10,'#fff');
 txt('মিলে টাকা জমা হিসাব',dx+10+194,y+16,700,15);
 var list=r.deposits.slice(),boxes=[];
 if(list.length>10){var rest=list.slice(9),sum=0;rest.forEach(function(z){sum+=z.amount});boxes=list.slice(0,9);boxes.push({date:rest[0].date,amount:sum,plus:true})}
 else boxes=list;
 var bw=(388-32)/5;
 for(var i=0;i<10;i++){
  var bx=dx+10+(i%5)*(bw+8),by=y+6+20+6+Math.floor(i/5)*(34+7),b=boxes[i];
  box(bx,by,bw,34,6,'#fff');
  clipBox(bx,by,bw,34,6,function(){fillRect(bx,by,bw,13,'#F1F5F9')});
  if(b){
   txt(pad(+b.date.slice(8,10))+'/'+pad(+b.date.slice(5,7))+(b.plus?'+':''),bx+bw/2,by+6.5,400,9.5,'center','#475569');
   txt(money(b.amount),bx+bw/2,by+13+10.5,400,15);
  }
 }
 var tx=dx+514-10-96;
 box(tx,y+6,96,104,8,'#fff');
 clipBox(tx,y+6,96,104,8,function(){fillRect(tx,y+6,96,26,'#E5E7EB')});
 txt('সর্বমোট জমা',tx+48,y+6+13,400,12.5);
 if(!bl)txt(money(r.deposit),tx+48,y+6+26+39,800,24);
 /* অন্যান্য + জরিমানা */
 var ox=901;
 box(ox,y,207,80,10,'#fff');
 clipBox(ox,y,207,80,10,function(){
  fillRect(ox,y,207,26,'#E5E7EB');fillRect(ox,y+26,96,54,'#F1F5F9');
  line(ox,y+26,ox+207,y+26,'#D1D5DB');line(ox,y+53,ox+207,y+53,'#D1D5DB');
 });
 txt('অন্যান্য + জরিমানা',ox+103.5,y+13,400,13.5);
 txt('অন্যান্য খরচ :',ox+10,y+26+13.5,400,12.5,'left');
 txt('জরিমানা :',ox+10,y+53+13.5,400,12.5,'left');
 if(r.other)txt(money(r.other),ox+96+(207-96)/2,y+39.5,400,12.5);
 if(r.fine)txt(money(r.fine),ox+96+(207-96)/2,y+66.5,400,12.5);
 box(ox,y+88,207,28,9,'#fff');
 clipBox(ox,y+88,207,28,9,function(){fillRect(ox,y+88,133,28,'#E5E7EB')});
 txt('সর্বমোট :',ox+66.5,y+88+14,700,13.5);
 if(!bl)txt(money(r.other+r.fine),ox+133+37,y+88+14,800,13.5);
 y+=116+12;
 /* দিনের বক্স */
 var colW=1093/12,rowH=20+18+132;
 function dayBox(day,cx,cy,w){
  x.lineWidth=1;x.strokeStyle='#333';x.strokeRect(cx+.5,cy+.5,w-1,rowH-1);
  if(day.missing){
   fillRect(cx+1,cy+38,w-2,132,'#F1F5F9');
   line(cx,cy+20,cx+w,cy+20,'#D1D5DB');line(cx,cy+38,cx+w,cy+38,'#333');
   txt(bn(day.d)+' তারিখ',cx+w/2,cy+38+56,700,14,'center','#334155');
   txt('নেই',cx+w/2,cy+38+80,700,14,'center','#334155');
   return;
  }
  fillRect(cx+1,cy+1,w-2,19,'#E5E7EB');
  fillRect(cx+1,cy+20,w-2,18,'#F1F5F9');
  line(cx,cy+20,cx+w,cy+20,'#D1D5DB');line(cx,cy+38,cx+w,cy+38,'#333');
  txt(pad(day.d)+'.'+pad(r.m+1)+'.'+r.y,cx+w/2,cy+10,800,12);
  txt(weekday(day.date),cx+w/2,cy+29,400,11.5);
  if(day.blank)return;
  if(day.off){
   fillRect(cx+1,cy+38,w-2,131,'#F1F5F9');
   txt('মিল',cx+w/2,cy+38+54,400,16);
   txt('OFF',cx+w/2,cy+38+80,400,16);
   return;
  }
  if(!day.entry){
   txt(day.future?'এখনো তারিখ':'এখনো মিল',cx+w/2,cy+38+58,400,11,'center','#475569');
   txt(day.future?'আসেনি':'এন্ট্রি হয়নি',cx+w/2,cy+38+76,400,11,'center','#475569');
   return;
  }
  var ly=cy+38+13,lh=17.4;
  day.slots.forEach(function(sl){txt(sl.label+' ('+bn(sl.count)+')  : '+money(sl.amount),cx+7,ly,400,12,'left');ly+=lh});
  line(cx+7,ly-8,cx+w-7,ly-8);ly+=4;
  txt('মিল ('+bn(day.mealCount)+')  : '+money(day.mealAmt),cx+7,ly,400,12,'left');ly+=lh;
  txt('গেস্ট ('+bn(day.guestCount)+')  : '+money(day.guestFee),cx+7,ly,400,12,'left');ly+=lh;
  line(cx+7,ly-8,cx+w-7,ly-8);ly+=4;
  txt('মোট খরচ : '+money(day.total),cx+7,ly,800,12,'left');
 }
 for(var row=0;row<2;row++){
  for(var i=0;i<12;i++)dayBox(r.days[row*12+i],15+i*colW,y,colW);
  y+=rowH+12;
 }
 for(var i=0;i<7;i++)dayBox(r.days[24+i],15+i*colW,y,colW);
 var bx2=15+7*colW;
 x.lineWidth=1;x.strokeStyle='#333';x.strokeRect(bx2+.5,y+.5,167,rowH-1);
 fillRect(bx2+1,y+1,166,37,'#E5E7EB');line(bx2,y+38,bx2+168,y+38,'#333');
 txt('সর্বমোট খরচ',bx2+84,y+19,800,15);
 var st=r.slotTot,ly2=y+38+17,lh2=19;
 if(!bl){
 txt('দুপুর ('+bn(st[0].count)+')   : '+money(st[0].amount),bx2+12,ly2,400,12.5,'left');ly2+=lh2;
 txt('রাত ('+bn(st[1].count)+')   : '+money(st[1].amount),bx2+12,ly2,400,12.5,'left');ly2+=lh2;
 txt('সকাল ('+bn(st[2].count)+')   : '+money(st[2].amount),bx2+12,ly2,400,12.5,'left');ly2+=lh2;
 line(bx2+12,ly2-10,bx2+156,ly2-10);ly2+=5;
 txt('মোট         : '+money(r.mealBase),bx2+12,ly2,700,12.5,'left');ly2+=lh2;
 txt('গেস্ট ('+bn(r.guestCount)+')   : '+money(r.guest),bx2+12,ly2,400,12.5,'left');ly2+=lh2;
 line(bx2+12,ly2-10,bx2+156,ly2-10);ly2+=5;
 txt('সর্বমোট   : '+money(r.mealGuest),bx2+12,ly2,800,12.5,'left');
 }
 /* ছয় সারি */
 var sx=bx2+168+12,sw=1123-15-sx;
 box(sx,y,sw,rowH,10,'#fff');
 clipBox(sx,y,sw,rowH,10,function(){
  fillRect(sx,y,sw-104,rowH,'#E5E7EB');
  for(var i=1;i<6;i++)line(sx,y+i*(rowH/6),sx+sw,y+i*(rowH/6),'#D1D5DB');
 });
 var srows=[['সর্বমোট জমা :',bl?'':money(r.deposit),800],['মিল খরচ (গেস্টসহ) :',bl?'':money(r.mealGuest),400],
  ['গ্যাস বিল :',bl?'':money(r.gas),400],['অন্যান্য + জরিমানা :',bl?'':money(r.other+r.fine),400],
  ['সর্বমোট খরচ :',bl?'':money(r.total),800],['অবশিষ্ট / বাঁকি :',bl?'':money(r.net),400]];
 srows.forEach(function(row,i){
  var cy=y+(i+.5)*(rowH/6);
  txt(row[0],sx+sw-104-10,cy,400,13.5,'right');
  if(i===5&&!bl)txt(r.net<0?'(বাঁকি)':'(অবশিষ্ট)',sx+sw-104+8,cy,400,10.5,'left','#475569');
  txt(row[1],sx+sw-12,cy,row[2],13.5,'right');
 });
 if(bl){rr(561.5-170,484-22,340,44,12);x.fillStyle='#fff';x.fill();x.lineWidth=1;x.strokeStyle='#D1D5DB';x.stroke();txt('এই সিরিয়ালটি এখনো ফাঁকা',561.5,484,400,20,'center','#94A3B8')}
 return c;
}
function mhTargets(){
 var date=curDate();
 if(mhMode==='all')return{date:date,list:mhAllList(),name:'AllMemberHisab-'+date+'.pdf'};
 var sel=mhSelected();
 return{date:date,list:sel?[sel]:[],name:sel?'MemberHisab-'+date+'-'+pad(mhSerial(sel))+'.pdf':''};
}
function mhDownload(){
 var t=mhTargets();
 if(!t.list.length){if(B.toast)B.toast('মেম্বার পাওয়া যায়নি','error');return}
 var start=function(){
  try{
   var codes=t.list.map(function(u){return mhCode(t.date,u)});
   var imgs={},pending=codes.length;
   var done=function(){
    try{
     var jpegs=t.list.map(function(u,i){
      var cv=mhDraw(u,t.date,mhSerial(u),imgs[codes[i]]||null);
      var b64=cv.toDataURL('image/jpeg',0.85).split(',')[1],bin=atob(b64),bytes=new Uint8Array(bin.length);
      for(var j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);
      return{width:cv.width,height:cv.height,bytes:bytes};
     });
     var pdf=pdfBytes(jpegs);
     var a=document.createElement('a');
     a.href=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));
     a.download=t.name;
     document.body.appendChild(a);a.click();a.remove();
     setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
     if(B.toast)B.toast('মেম্বার হিসাব PDF ডাউনলোড হয়েছে।','success');
    }catch(e){window.HISABSHEET.mhPrint()}
   };
   if(!pending){done();return}
   codes.forEach(function(code){
    var svg=B.barcode?B.barcode(code,'24px'):'';
    if(!svg){if(--pending===0)done();return}
    var img=new Image();
    img.onload=function(){imgs[code]=img;if(--pending===0)done()};
    img.onerror=function(){if(--pending===0)done()};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
   });
  }catch(e){window.HISABSHEET.mhPrint()}
 };
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(start).catch(start);else start();
}
function mhPrintFn(){
 var sheet=document.getElementById('mh-sheet');if(!sheet)return;
 var old=document.getElementById('mh-print-style');if(old)old.remove();
 var oldr=document.getElementById('mh-print-root');if(oldr)oldr.remove();
 var st=document.createElement('style');st.id='mh-print-style';
 var android=(/Android/i.test(navigator.userAgent)&&!(window.MessAppBridge&&window.MessAppBridge.printPagePaperName));
 var fit=android?'#mh-print-root .mh-sheet{zoom:.87;margin:0 auto!important}':'';
 st.textContent='#mh-print-root{position:fixed;inset:0;z-index:9999;background:#fff;overflow:auto}#mh-print-bar{position:fixed;top:10px;left:10px;z-index:2}@page{size:A4 landscape;margin:0}@media print{html,body{margin:0!important;overflow:visible!important;background:#fff!important}body>*{display:none!important}#app{display:none!important}#mh-print-root{display:block!important;position:static!important;margin:0!important;width:1123px;overflow:visible;visibility:visible!important}#mh-print-bar{display:none!important}#mh-print-root .mh-sheet{position:static!important;width:1123px;min-width:1123px;margin:0;visibility:visible!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}#mh-print-root .mh-page{page-break-after:always;break-after:page;border:none!important;box-shadow:none!important;margin:0!important}#mh-print-root .mh-sheet *{visibility:visible!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}'+fit+'}';
 document.head.appendChild(st);
 var root=document.createElement('div');root.id='mh-print-root';
 root.innerHTML='<div id="mh-print-bar"><button onclick="HISABSHEET.mhClosePrint()" style="background:#0F172A;color:#fff;border:none;border-radius:999px;padding:9px 18px;font-size:13px;font-weight:800;cursor:pointer">← ফিরুন</button></div>';
 root.appendChild(sheet.cloneNode(true));document.body.appendChild(root);
 var app=document.getElementById('app');if(app)app.style.setProperty('display','none','important');
 if(!android)window.addEventListener('afterprint',window.HISABSHEET.mhClosePrint);
 void root.offsetHeight;
 requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(function(){
  if(!document.getElementById('mh-print-root'))return;
  var t=mhTargets();
  window.__printPaper='a4-landscape';window.__printName=t.name.replace(/\.pdf$/,'');
  window.__mhOldTitle=document.title;document.title=window.__printName;
  window.print();
 },300)})});
}

window.HISABSHEET={
 renderPage:renderPage,renderScanPage:renderScanPage,renderMemberPage:renderMemberPage,sheetHtml:sheetHtml,calc:{rowsData:rowsData,scanParse:scanParse,scanPopup:scanPopup,mhData:mhData,mhSheetHtml:mhSheetHtml,mhDraw:mhDraw,mhSearchList:mhSearchList,mhAllList:mhAllList,mhTargets:mhTargets},
 setDate:function(v){
  if(!v)return;
  if(!linkMode&&B.canDate&&!B.canDate(v)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');if(B.render)B.render();return}
  if(B.state){B.state.mealPdfDate=v;B.state.bazarListDate=v}
  if(B.ensureMonth)B.ensureMonth(v);
  if(B.render)B.render();
 },
 back:function(){
  if(linkMode){if(B.sheetTab)B.sheetTab('hub');return}
  if(B.goTab)B.goTab(returnTo==='hub'?'pdfhub':'home');
 },
 closePrint:function(){
  var e=document.getElementById('hs-print-style');if(e)e.remove();
  var r=document.getElementById('hs-print-root');if(r)r.remove();
  var app=document.getElementById('app');if(app)app.style.removeProperty('display');
  window.removeEventListener('afterprint',window.HISABSHEET.closePrint);
  if(window.__hsOldTitle!=null){document.title=window.__hsOldTitle;window.__hsOldTitle=null}
 },
 save:function(){downloadPdf()},
 print:function(){
  window.HISABSHEET.closePrint();
  var sheet=document.getElementById('hs-sheet');if(!sheet)return;
  var st=document.createElement('style');st.id='hs-print-style';
  var android=(/Android/i.test(navigator.userAgent)&&!(window.MessAppBridge&&window.MessAppBridge.printPagePaperName));
  var fit=android?'#hs-print-root .hs-sheet{zoom:.87;margin:0 auto!important}':'';
  st.textContent='#hs-print-root{position:fixed;inset:0;z-index:9999;background:#fff;overflow:auto}#hs-print-bar{position:fixed;top:10px;left:10px;z-index:2}@page{size:A4 landscape;margin:0}@media print{html,body{margin:0!important;overflow:visible!important;background:#fff!important}body>*{display:none!important}#app{display:none!important}#hs-print-root{display:block!important;position:static!important;margin:0!important;width:1123px;overflow:visible;visibility:visible!important}#hs-print-bar{display:none!important}#hs-print-root .hs-sheet{position:static!important;width:1123px;min-width:1123px;margin:0;visibility:visible!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}#hs-print-root .hs-page{page-break-after:always;break-after:page;border:none!important;box-shadow:none!important;margin:0!important}#hs-print-root .hs-sheet *{visibility:visible!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}'+fit+'}';
  document.head.appendChild(st);
  var root=document.createElement('div');root.id='hs-print-root';
  root.innerHTML='<div id="hs-print-bar"><button onclick="HISABSHEET.closePrint()" style="background:#0F172A;color:#fff;border:none;border-radius:999px;padding:9px 18px;font-size:13px;font-weight:800;cursor:pointer">← ফিরুন</button></div>';
  root.appendChild(sheet.cloneNode(true));document.body.appendChild(root);
  var app=document.getElementById('app');if(app)app.style.setProperty('display','none','important');
  if(!android)window.addEventListener('afterprint',window.HISABSHEET.closePrint);
  void root.offsetHeight;
  requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(function(){
   if(!document.getElementById('hs-print-root'))return;
   window.__printPaper='a4-landscape';window.__printName='HisabSheet-'+(sheet.getAttribute('data-date')||'');
   window.__hsOldTitle=document.title;document.title=window.__printName;
   window.print();
  },300)})});
 },
 mhMode:function(m){mhMode=m==='all'?'all':'one';if(B.render)B.render()},
 mhSearch:function(v){mhQuery=v;mhOpen=!!String(v||'').trim();var e=document.getElementById('mh-results');if(e){e.style.display=mhOpen?'flex':'none';e.innerHTML=mhOpen?mhResultsHtml():''}
  if(!window.__mhOutside){window.__mhOutside=1;document.addEventListener('click',function(ev){if(!mhOpen)return;var w=document.getElementById('mh-search-wrap');if(w&&!w.contains(ev.target)){mhOpen=false;var r=document.getElementById('mh-results');if(r){r.style.display='none';r.innerHTML=''}}})}},
 mhSelect:function(id){mhSelId=id;mhQuery='';mhOpen=false;if(B.render)B.render()},
 mhSetDate:function(v){
  if(!v)return;
  if(!mhLink&&B.canDate&&!B.canDate(v)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');if(B.render)B.render();return}
  if(B.state){B.state.mealPdfDate=v;B.state.bazarListDate=v}
  if(B.ensureMonth)B.ensureMonth(v);
  if(B.render)B.render();
 },
 mhBack:function(){if(mhLink){if(B.sheetTab)B.sheetTab('hub')}else if(B.goTab)B.goTab('pdfhub')},
 mhSave:function(){mhDownload()},
 mhPrint:function(){mhPrintFn()},
 mhClosePrint:function(){
  var e=document.getElementById('mh-print-style');if(e)e.remove();
  var r=document.getElementById('mh-print-root');if(r)r.remove();
  var app=document.getElementById('app');if(app)app.style.removeProperty('display');
  window.removeEventListener('afterprint',window.HISABSHEET.mhClosePrint);
  if(window.__mhOldTitle!=null){document.title=window.__mhOldTitle;window.__mhOldTitle=null}
 },
 _state:function(){return{mhMode:mhMode,mhOpen:mhOpen,scanBusy:scanBusy}}, scanStop:function(){scanStop();scanBusy=false},
 scanBack:function(){scanStop();scanBusy=false;if(scanLink){if(B.sheetTab)B.sheetTab('hub')}else if(B.goTab)B.goTab('pdfhub')},
 scanCam:function(){scanUi(false,'ক্যামেরা চালু হচ্ছে…',true);scanStop();scanStart()}
};
})();
