const FAX_BASE=(document.currentScript&&document.currentScript.src||"").replace(/fax\.js.*$/,"");
// ===== หนังสือโทรสารขอทีม (แบบฟอร์ม กฟส.อ่าวลึก) — หน้ารายงาน + ปุ่มลัดในป๊อปอัปงานดับไฟ อล. =====
const FAX_TEAM={ผกส:'ทีม กฟจ.กระบี่',ผปบ:'ทีม กฟจ.กระบี่',หคง:'ทีม กฟส.เหนือคลอง',คท:'ทีม กฟส.คลองท่อม',ขพ:'ทีม กฟส.เขาพนม',กลต:'ทีม กฟส.เกาะลันตา',อล:'ทีม กฟส.อ่าวลึก'};
const FAX_POS={ผกส:'ผกส.กฟส.กระบี่',ผปบ:'ผปบ.กฟส.กระบี่',หคง:'ผปร.กฟส.เหนือคลอง',คท:'ผปร.กฟส.คลองท่อม',ขพ:'ผปร.กฟส.เขาพนม',กลต:'ผปร.กฟส.เกาะลันตา',อล:'ผปร.กฟส.อ่าวลึก'};
const FAX_DEF={no:'ต.2กฟส.อล.(ปร.)',to:'นายสวัสดี  ศรีจันทร์',toPos:'ผจก.กฟจ.กระบี่',from:'นายชญานิน  งานสัมพันธฤทธิ์',fromPos:'ผจก.กฟส.อ่าวลึก',att:'-',room:'ถ้ำเพชร',sup:'นายพุทธภงค์  เมืองด้วง',supPos:'พชง.4 ผปร.กฟส.อ่าวลึก',tel:'061-2161682',thai:true};
const FAX_TM=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'],FAX_TD=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
let FX=null;
const faxLS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('tp_fax_'+k)||'null');localStorage.setItem('tp_fax_'+k,JSON.stringify(v))}catch(e){return null}};
const faxCan=()=>S&&S.me&&(S.me.unit==='อล'||isCo());
function faxJobs(){return EV.filter(e=>e.type==='O'&&e.unit==='อล').sort((a,b)=>a.start<b.start?1:-1)}
function faxTitle(t){return String(t||'').replace(/^ปป\.\s*/,'ปรับปรุงระบบจำหน่าย')}
function faxTeams(e){const mem=faxLS('people')||{};const seen={},out=[];
  (e?attNeed(e):['ผกส','ผปบ','หคง','คท','ขพ','กลต']).forEach(u=>{const h=FAX_TEAM[u];if(!h)return;if(!seen[h]){seen[h]={h,p:[]};out.push(seen[h])}
    const m=(mem[h]||[]).filter(p=>!seen[h].p.some(q=>q.n===p.n));if(m.length&&!seen[h].p.length)seen[h].p.push(...m);});
  out.forEach(t=>{if(!t.p.length){const us=Object.keys(FAX_TEAM).filter(u=>FAX_TEAM[u]===t.h&&(!e||attNeed(e).includes(u)));t.p=us.map(u=>({n:'',pos:FAX_POS[u]}))}});
  return out}
function faxOpen(evId){if(!faxCan())return toast('แบบฟอร์มนี้สำหรับ กฟส.อ่าวลึก');
  const jobs=faxJobs();const e=jobs.find(x=>x.id===evId)||jobs.find(x=>x.start>=TODAY)||jobs[jobs.length-1]||null;
  const sv=Object.assign({},FAX_DEF,faxLS('def')||{});
  FX=Object.assign(sv,{ev:e?e.id:'',date:TODAY,title:e?faxTitle(e.title):'',jd:e?e.start:'',teams:faxTeams(e)});
  let el=document.getElementById('faxView');if(!el){el=document.createElement('div');el.id='faxView';document.body.appendChild(el)}
  document.body.classList.add('faxing');faxDraw()}
function faxClose(){document.body.classList.remove('faxing');const el=document.getElementById('faxView');if(el)el.innerHTML=''}
function faxPick(id){const e=EV.find(x=>x.id===id);if(!e)return;FX.ev=id;FX.title=faxTitle(e.title);FX.jd=e.start;FX.teams=faxTeams(e);faxDraw()}
function faxDSel(k,l){const v=FX[k]||'',[y,m,d]=v?v.split('-').map(Number):[0,0,0],M=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],cy=new Date().getFullYear();let yy=[];for(let i=cy-1;i<=cy+2;i++)yy.push(i);if(y&&!yy.includes(y))yy.unshift(y);
  const o=(a,cur,f)=>a.map(x=>`<option value="${x}" ${x==cur?'selected':''}>${f(x)}</option>`).join('');
  return `<div style="grid-column:1/-1"><label>${l}</label><div class="fxd" data-k="${k}"><select onchange="faxDCh(this)">${o([...Array(31)].map((_,i)=>i+1),d,x=>x)}</select><select onchange="faxDCh(this)">${o([...Array(12)].map((_,i)=>i+1),m,x=>M[x-1])}</select><select onchange="faxDCh(this)">${o(yy,y,x=>x+543)}</select></div></div>`}
function faxDCh(el){const w=el.parentNode,s=w.querySelectorAll('select');let d=+s[0].value,m=+s[1].value,y=+s[2].value;const mx=new Date(y,m,0).getDate();if(d>mx){d=mx;s[0].value=d}faxSet(w.dataset.k,`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`)}
function faxSet(k,v){FX[k]=v;faxPaper()}
function faxSave(){const d={};Object.keys(FAX_DEF).forEach(k=>d[k]=FX[k]);faxLS('def',d);
  const mem=faxLS('people')||{};FX.teams.forEach(t=>{const p=t.p.filter(x=>x.n.trim());if(p.length)mem[t.h]=p});faxLS('people',mem)}
function faxPrint(){faxSave();window.print()}
function faxTeamsUI(){const E=s=>esc(s).replace(/'/g,'&#39;');return FX.teams.map((t,i)=>`<div class="fxt"><div class="fxh"><input value="${E(t.h)}" oninput="FX.teams[${i}].h=this.value;faxPaper()"><button class="fxx" title="ลบทีม" onclick="FX.teams.splice(${i},1);faxDraw()">✕</button></div>
  ${t.p.map((p,j)=>`<div class="fxp"><input placeholder="ชื่อ-สกุล" value="${E(p.n)}" oninput="FX.teams[${i}].p[${j}].n=this.value;faxPaper()"><input placeholder="ตำแหน่ง/สังกัด" value="${E(p.pos)}" oninput="FX.teams[${i}].p[${j}].pos=this.value;faxPaper()"><button class="fxx" onclick="FX.teams[${i}].p.splice(${j},1);faxDraw()">✕</button></div>`).join('')}
  <button class="fxa" onclick="FX.teams[${i}].p.push({n:'',pos:''});faxDraw()">+ เพิ่มคน</button></div>`).join('')}
function faxDraw(){const jobs=faxJobs();const E=s=>esc(s).replace(/"/g,'&quot;');
  const inp=(k,l,t)=>t=='date'?faxDSel(k,l):`<div><label>${l}</label><input ${t?`type="${t}"`:''} value="${E(FX[k])}" oninput="faxSet('${k}',this.value)"></div>`;
  document.getElementById('faxView').innerHTML=`<div class="fxtop"><button class="btn" onclick="faxClose()">‹ กลับ</button><b>📠 หนังสือโทรสารขอทีม · กฟส.อ่าวลึก</b><span class="sp"></span><button class="btn" onclick="faxOpen(FX.ev)">↺ เริ่มใหม่</button><button class="btn pri" onclick="faxPrint()">🖨 พิมพ์ / บันทึก PDF</button></div>
  <div class="fxlay"><div class="fxside">
   <h4>1 · เลือกงานดับไฟ</h4><select onchange="faxPick(this.value)">${jobs.length?jobs.map(e=>`<option value="${e.id}" ${e.id===FX.ev?'selected':''}>${thDate(e.start)} · ${esc(e.title)}</option>`).join(''):'<option>ยังไม่มีงานดับไฟของ อล.</option>'}</select>
   <div class="fxg">${inp('title','ชื่องาน (ในข้อความ)').replace('<div>','<div style="grid-column:1/-1">')}${inp('jd','วันปฏิบัติงาน','date')}</div>
   <h4>2 · หัวหนังสือ</h4><div class="fxg">${inp('no','เลขที่').replace('<div>','<div style="grid-column:1/-1">')}${inp('date','วันที่หนังสือ','date')}${inp('to','ชื่อผู้รับ')}${inp('toPos','ตำแหน่ง')}${inp('from','ชื่อผู้ส่ง')}${inp('fromPos','ตำแหน่ง')}${inp('att','เอกสารแนบ (แผ่น)')}${inp('room','ห้องประชุม')}</div>
   <h4>3 · ทีมที่ขอ <span class="note">(จากหน่วยที่มาช่วยงานนี้)</span></h4>${faxTeamsUI()}<button class="fxa" onclick="FX.teams.push({h:'ทีม กฟส.',p:[{n:'',pos:''}]});faxDraw()">+ เพิ่มทีม</button>
   <h4>4 · ช่างผู้ควบคุมงาน</h4><div class="fxg">${inp('sup','ชื่อ')}${inp('supPos','ตำแหน่ง')}${inp('tel','เบอร์โทรศัพท์')}</div>
   <label class="fxc"><input type="checkbox" ${FX.thai?'checked':''} onchange="faxSet('thai',this.checked)"> ใช้เลขไทย (๑๒๓) เหมือนต้นฉบับ</label>
   <p class="note">💾 กดพิมพ์แล้วระบบจำ ผู้รับ ผู้ส่ง ห้องประชุม ช่างผู้ควบคุมงาน และรายชื่อคนของแต่ละทีม (ในเครื่องนี้) ไว้ใช้ครั้งต่อไป · แตะข้อความบนกระดาษเพื่อแก้ได้ทุกบรรทัด</p>
  </div><div class="fxwrap"><div class="fxa4" id="faxPaper"></div></div></div>`;faxPaper()}
function faxPaper(){const th=s=>FX.thai?String(s??'').replace(/[0-9]/g,d=>'๐๑๒๓๔๕๖๗๘๙'[d]):String(s??'');
  const thD=s=>{if(!s)return '';const d=new Date(s+'T00:00:00');return `${d.getDate()} ${FAX_TM[d.getMonth()]} ${d.getFullYear()+543}`};
  const wd=FX.jd?FAX_TD[new Date(FX.jd+'T00:00:00').getDay()]:'';
  document.getElementById('faxPaper').innerHTML=`
 <div class="hd1"><div class="logo"><img src="${FAX_BASE}assets/pea-logo-fax.png" alt=""></div>
  <div class="thh"><b>การไฟฟ้าส่วนภูมิภาคสาขาอ่าวลึก (สาขาที่ 00349)</b><br>เลขที่ ๑๒๕ หมู่ ๑ ตำบลอ่าวลึกเหนือ<br>อำเภออ่าวลึก จังหวัดกระบี่ ๘๑๑๑๐<br><span style="font-size:12pt">โทรศัพท์ ๐-๗๕๖๖-๖๙๑๘ โทรศัพท์/โทรสาร ๐-๗๕๖๖-๖๙๒๐</span></div>
  <div class="en"><b>PROVINCIAL ELECTRICITY AUTHORITY (AO-LUEK)</b><span>125 Moo 1 TambolAo-Luek-Nuea</span><span>AmphoeAo-Luek Krabi 81110</span><span>Tel. 0-7566-6918 Tel./Fax. 0-7566-6920</span></div></div>
 <table class="ft"><tr><td class="big" rowspan="2">ถึง</td><td class="lb">เลขที่</td><td><span class="ln" contenteditable>${esc(th(FX.no))}</span></td><td class="lb vd">วันที่</td><td><span class="ln" contenteditable>${esc(th(thD(FX.date)))}</span></td></tr>
  <tr><td class="lb">ชื่อผู้รับ</td><td><span class="ln" contenteditable>${esc(FX.to)}</span></td><td class="lb vd">ตำแหน่ง</td><td><span class="ln" contenteditable>${esc(FX.toPos)}</span></td></tr>
  <tr class="g2t"><td class="big" rowspan="2">จาก</td><td class="lb">ชื่อผู้ส่ง</td><td><span class="ln" contenteditable>${esc(FX.from)}</span></td><td class="lb vd">ตำแหน่ง</td><td><span class="ln" contenteditable>${esc(FX.fromPos)}</span></td></tr>
  <tr><td colspan="2"><b>จำนวนเอกสารแนบ</b>&nbsp;&nbsp;<span class="ln" style="min-width:30mm;text-align:center" contenteditable>${esc(th(FX.att))}</span>&nbsp;&nbsp;<b>แผ่น</b></td><td class="vd" colspan="2"></td></tr></table>
 <div class="msgh">ข้อความโทรสาร</div>
 <p class="p1" contenteditable>กฟส.อ่าวลึก ขออนุมัติสนับสนุนทีมงานก่อสร้าง เพื่อร่วมปฏิบัติงาน ${esc(FX.title)} ซึ่งปฏิบัติงานในวัน${wd} ที่ ${esc(th(thD(FX.jd)))} เพื่อให้การปฏิบัติงานเกิดประสิทธิภาพสูงสุด แล้วเสร็จตามแผนงานที่วางไว้ กฟส.อ่าวลึก ขอเชิญทีมงานร่วมประชุมวางแผนการปฏิบัติงาน ณ ห้องประชุม ${esc(FX.room)} ก่อนวันปฏิบัติงาน ${th(1)} วัน โดยมีรายละเอียดดังต่อไปนี้</p>
 ${FX.teams.map(t=>`<div class="tm" contenteditable><u>${esc(t.h)}</u>${t.p.map(p=>`<div class="tr"><span>${esc(p.n)}</span><span>ตำแหน่ง  ${esc(th(p.pos))}  พร้อมชุดทีมงานและ พขร.( บ.)</span></div>`).join('')}</div>`).join('')}
 <p class="p2" contenteditable>ทั้งนี้ให้แต่ละ กฟส. นำกระเช้าติดรถเครนมาด้วย  โดยมี${esc(FX.sup)}  ${esc(th(FX.supPos))} เป็นช่างผู้ควบคุมงาน  เบอร์โทรศัพท์  ${esc(th(FX.tel))}</p>`}
// หน้ารายงาน: การ์ดเปิดแบบฟอร์ม
(function(){const _r=vRpt;vRpt=function(){_r();if(!faxCan())return;const v=document.getElementById('view');
  v.insertAdjacentHTML('afterbegin',`<div class="card fxcard"><div style="font-size:30px">📠</div><div class="sp"><b>หนังสือโทรสารขอทีม (กฟส.อ่าวลึก)</b><div class="note">แบบฟอร์มเหมือนต้นฉบับ · เลือกงานดับไฟแล้วเติมให้อัตโนมัติ · แก้ไขได้ทุกบรรทัด · พิมพ์ A4</div></div><button class="btn pri" onclick="faxOpen()">สร้างหนังสือ</button></div>`)};
 // ป๊อปอัปวัน: ปุ่มลัดในงานดับไฟของ อล.
 const _dc=dayClick;dayClick=function(d){_dc(d);if(TAB==='book'||!faxCan())return;
  evOn(d).filter(e=>e.type==='O'&&e.unit==='อล').forEach(e=>{const ft=document.querySelector('#it_'+e.id+' .ft');if(ft)ft.insertAdjacentHTML('afterbegin',`<button class="lnk" onclick="closeSheet();faxOpen('${e.id}')">📠 โทรสารขอทีม</button>`)})};
 const css=document.createElement('style');css.textContent=`
 .fxcard{display:flex;align-items:center;gap:12px;border:2px solid #e9d5f0}
 #faxView{display:none}body.faxing #faxView{display:block;position:fixed;inset:0;z-index:80;background:#eef0f4;overflow:auto}
 .fxtop{position:sticky;top:0;z-index:2;background:var(--pea);color:#fff;padding:10px 14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.fxtop b{font-size:16px}
 .fxlay{display:grid;grid-template-columns:360px 1fr;gap:16px;padding:16px;align-items:start}
 .fxside{background:#fff;border-radius:14px;padding:14px}.fxside h4{margin:12px 0 6px;font-size:15px}.fxside h4:first-child{margin-top:0}
 .fxside label{display:block;font-size:12.5px;color:#6b7280;margin:6px 0 2px}.fxside input,.fxside select{width:100%;border:1px solid var(--line);border-radius:8px;padding:6px 8px;font-size:14px;font-family:inherit}
 .fxg{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}.fxt{border:1px solid var(--line);border-radius:10px;padding:8px;margin-top:6px}
 .fxh{display:flex;gap:6px}.fxh input{font-weight:700}.fxp{display:grid;grid-template-columns:1.2fr 1fr auto;gap:4px;margin-top:4px}.fxp input{padding:5px 6px;font-size:13px}
 .fxx{border:0;background:#f3f4f6;border-radius:6px;cursor:pointer;padding:0 8px}.fxa{border:0;background:none;color:var(--pea);font-size:13px;cursor:pointer;padding:4px 0}
 .fxc{display:flex!important;gap:6px;align-items:center;color:#1f2937!important;font-size:14px!important;margin-top:12px!important}.fxc input{width:auto!important}
 .fxwrap{overflow:auto;padding-bottom:30px}
 .fxa4{width:210mm;min-height:297mm;margin:0 auto;background:#fff;box-shadow:0 2px 14px rgba(0,0,0,.12);padding:12mm 9mm 15mm 15mm;font-family:'THSarabunNew',sans-serif;font-size:16pt;line-height:1.18;color:#000}
 .fxa4 .hd1{display:grid;grid-template-columns:25mm 1fr auto;gap:2mm;align-items:start}.fxa4 .logo img{width:25mm;display:block}
 .fxa4 .thh{font-size:13.5pt;line-height:1.18;white-space:nowrap}.fxa4 .thh b{font-size:14pt}
 .fxd{display:grid;grid-template-columns:70px 1fr 90px;gap:6px}.fxd select{padding:7px 6px;width:100%;font-size:15px}
.fxa4 .en{white-space:nowrap;font-family:Arial,Helvetica,'Liberation Sans',sans-serif;font-size:8pt!important;line-height:13pt;text-align:right;margin-top:1mm;-webkit-text-size-adjust:none;text-size-adjust:none;overflow:hidden}.fxa4 .en b{font-size:7.6pt!important;font-weight:700;display:block;letter-spacing:.1pt}.fxa4 .en span{font-weight:400;display:block}
 .fxa4 table.ft{width:100%;border-collapse:collapse;margin-top:1mm;font-size:16pt;border:1px solid #000}.fxa4 table.ft td{border:none;padding:1.2mm 2.5mm;vertical-align:middle}
 .fxa4 .big{font-weight:700;font-size:18pt;text-align:center;width:22mm;border-right:1px solid #000!important}.fxa4 .lb{font-weight:700;white-space:nowrap;width:1%}
 .fxa4 tr.g2t td{border-top:1px solid #000}.fxa4 td.vd{border-left:1px solid #000}
 .fxa4 .ln{white-space:pre-wrap;border-bottom:1px dotted #555;display:inline-block;min-width:40mm;padding:0 1mm}
 .fxa4 .msgh{font-weight:700;margin-top:7mm}.fxa4 .p1{text-indent:10mm;text-align:justify;text-align-last:left;margin:1mm 13mm 0 10mm}
 .fxa4 .tm{margin:4mm 0 0 23mm}.fxa4 .tr{display:grid;grid-template-columns:37mm auto;column-gap:2mm;white-space:pre-wrap}
 .fxa4 .p2{text-indent:21mm;margin:7mm 13mm 0 10mm;text-align:justify;text-align-last:left}
 .fxa4 [contenteditable]{outline:none}.fxa4 [contenteditable]:hover{background:#fff7d6}.fxa4 [contenteditable]:focus{background:#fff3bf}
 @media(max-width:900px){.fxlay{grid-template-columns:1fr}.fxwrap{zoom:.45}}
 @media print{body.faxing>*:not(#faxView){display:none!important}body.faxing #faxView{position:static;background:#fff;overflow:visible}
  body.faxing .fxtop,body.faxing .fxside{display:none!important}body.faxing .fxlay{display:block;padding:0}body.faxing .fxwrap{zoom:1!important;padding:0}
  body.faxing .fxa4{box-shadow:none;margin:0}body.faxing .fxa4 [contenteditable]:hover,body.faxing .fxa4 [contenteditable]:focus{background:none}}`;
 document.head.appendChild(css)})();
