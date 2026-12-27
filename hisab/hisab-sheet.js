/* হিসাব শিট PDF (fix637): সকল মেম্বারের মাসের হিসাব, A4 আড়াআড়ি, চারি সাইডে ৪ মিমি মার্জিন।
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

/* PDF বারকোড স্ক্যান (fix637): MS/BZ/HS-তারিখ স্ক্যানে পপ-আপ (৩ সেকেন্ড) তারপর ওই তারিখের PDF খোলে */
var SCAN_POP={meal:{c:'#059669',t:'মিলশিট PDF খুলেছে'},bazar:{c:'#EA580C',t:'বাজার PDF খুলেছে'},hisab:{c:'#2563EB',t:'হিসাব শিট PDF খুলেছে'}};
function scanPopup(kind,date,code,done){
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
  +'<span>৩ সেকেন্ড পরে নিজে নিজে কেটে যাবে</span></div>'
  +'<div style="height:5px;border-radius:999px;background:#E2E8F0;margin-top:12px;overflow:hidden"><div id="pdf-scan-pop-bar" style="height:100%;width:100%;border-radius:999px;background:'+p.c+'"></div></div>'
  +'</div>';
 document.body.appendChild(ov);
 var bar=document.getElementById('pdf-scan-pop-bar');
 setTimeout(function(){if(bar){bar.style.transition='width 3s linear';bar.style.width='0%'}},30);
 setTimeout(function(){var e=document.getElementById('pdf-scan-popup');if(e)e.remove();if(done)done()},3000);
}
var scanLink=false,scanStream=null,scanTimer=null,scanStarting=false,scanBusy=false,scanLast='',scanLastAt=0;
function scanStop(){if(scanTimer){clearInterval(scanTimer);scanTimer=null}if(scanStream){try{scanStream.getTracks().forEach(function(t){t.stop()})}catch(e){}scanStream=null}scanStarting=false}
function scanUi(running,msg,starting){var m=document.getElementById('pdf-scan-msg');if(m&&msg)m.textContent=msg;var b=document.getElementById('pdf-scan-btn');if(b){b.style.display=running?'none':'';b.disabled=!!starting;b.textContent=starting?'ক্যামেরা চালু হচ্ছে…':'ক্যামেরা চালু করুন';b.style.opacity=starting?'.65':''}}
function scanErrText(err){var n=(err&&err.name)||'UnknownError';
 if(n==='NotAllowedError'||n==='SecurityError')return 'ক্যামেরার অনুমতি দেওয়া হয়নি — অনুমতি দিয়ে আবার চেষ্টা করুন।';
 if(n==='NotFoundError'||n==='OverconstrainedError')return 'ক্যামেরা পাওয়া যায়নি — স্ক্যানার ডিভাইস থাকলে সরাসরি স্ক্যান করুন।';
 if(n==='TimeoutError')return 'ক্যামেরা চালু হতে দেরি হচ্ছে — আবার ক্যামেরা চালু করুন বাটনে চাপ দিন।';
 return 'ক্যামেরা চালু হয়নি ('+n+') — আবার চেষ্টা করুন।';}
function scanParse(code){var m=/^(MS|BZ|HS)-(\d{4})(\d{2})(\d{2})$/.exec(String(code||'').trim().toUpperCase());if(!m)return null;
 var y=+m[2],mo=+m[3],d=+m[4],dt=new Date(y,mo-1,d);
 if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return null;
 return {kind:m[1]==='MS'?'meal':m[1]==='BZ'?'bazar':'hisab',date:m[2]+'-'+m[3]+'-'+m[4]};}
function scanOpen(kind,date){
 if(!scanLink&&B.canDate&&!B.canDate(date)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');return false}
 if(B.state){B.state.mealPdfDate=date;B.state.bazarListDate=date}
 if(B.ensureMonth)B.ensureMonth(date);
 if(scanLink){if(B.sheetTab)B.sheetTab(kind);return true}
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
 if(!r){if(B.toast)B.toast('এই বারকোডে PDF খুলবে না — মিলশিট, বাজার বা হিসাব শিটের বারকোড ধরুন','error');return}
 if(!scanLink&&B.canDate&&!B.canDate(r.date)){if(B.toast)B.toast('এই মাসে আপনার অ্যাক্সেস নেই','error');return}
 scanBusy=true;
 var f=document.getElementById('pdf-scan-frame');if(f)f.classList.add('detected');
 setTimeout(function(){scanStop();scanPopup(r.kind,r.date,code,function(){scanBusy=false;
  if(!scanOpen(r.kind,r.date)){var f2=document.getElementById('pdf-scan-frame');if(f2)f2.classList.remove('detected');scanStart()}})},650);}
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
  +'<div style="background:#7C3AED;border-radius:18px;padding:16px 10px;text-align:center"><div style="color:#fff;font-size:22px;font-weight:800">PDF বারকোড স্ক্যান করুন</div><div style="color:rgba(255,255,255,.85);font-size:13px;margin-top:3px">মিলশিট &nbsp;•&nbsp; বাজার &nbsp;•&nbsp; হিসাব শিট</div></div>'
  +'<div style="background:#111827;border-radius:24px;overflow:hidden">'
  +'<div style="position:relative"><video id="pdf-scan-video" playsinline muted autoplay style="width:100%;height:320px;object-fit:cover;display:block;background:#111827"></video>'
  +'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none"><div id="pdf-scan-frame" style="position:relative;width:72%;height:130px;border:3px solid #22C55E;border-radius:18px;box-sizing:border-box"><div class="scan-line"></div><div class="scan-tick"><svg width="72" height="56" viewBox="0 0 72 56" fill="none"><polyline points="10,30 28,48 62,10" stroke="#22C55E" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div></div></div>'
  +'<p id="pdf-scan-msg" style="text-align:center;color:#fff;font-size:14px;font-weight:700;padding:12px 16px;margin:0">বারকোডটা সবুজ বক্সের ভিতরে ধরুন</p>'
  +'<div style="display:flex;justify-content:center;padding-bottom:16px"><button id="pdf-scan-btn" onclick="HISABSHEET.scanCam()" style="background:#7C3AED;color:#fff;border:none;border-radius:999px;padding:10px 22px;font-size:14px;font-weight:800;cursor:pointer">ক্যামেরা চালু করুন</button></div></div>'
  +'<div style="display:flex;gap:10px">'+chip('#059669','MS-তারিখ','মিলশিট')+chip('#EA580C','BZ-তারিখ','বাজার PDF')+chip('#2563EB','HS-তারিখ','হিসাব শিট')+'</div>'
  +'<div style="text-align:center"><div style="font-size:15px;font-weight:800;color:#0F172A">স্ক্যান হলেই ওই তারিখের PDF খুলবে</div><div style="font-size:12px;color:#64748B;margin-top:3px">তারপর প্রিন্ট করুন বা সেভ করুন করা যাবে</div></div>'
  +'</div>';}

window.HISABSHEET={
 renderPage:renderPage,renderScanPage:renderScanPage,sheetHtml:sheetHtml,calc:{rowsData:rowsData,scanParse:scanParse,scanPopup:scanPopup},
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
 scanBack:function(){scanStop();scanBusy=false;if(scanLink){if(B.sheetTab)B.sheetTab('hub')}else if(B.goTab)B.goTab('pdfhub')},
 scanCam:function(){scanUi(false,'ক্যামেরা চালু হচ্ছে…',true);scanStop();scanStart()}
};
})();
