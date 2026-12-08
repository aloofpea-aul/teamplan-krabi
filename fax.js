const FAX_BASE=(document.currentScript&&document.currentScript.src||"").replace(/fax\.js.*$/,"");
// ===== หนังสือโทรสารขอทีม (แบบฟอร์ม กฟส.อ่าวลึก) — หน้ารายงาน + ปุ่มลัดในป๊อปอัปงานดับไฟ อล. =====
const FAX_TEAM={ผกส:'ทีม กฟจ.กระบี่',ผปบ:'ทีม กฟจ.กระบี่',หคง:'ทีม กฟส.เหนือคลอง',คท:'ทีม กฟส.คลองท่อม',ขพ:'ทีม กฟส.เขาพนม',กลต:'ทีม กฟส.เกาะลันตา',อล:'ทีม กฟส.อ่าวลึก'};
const FAX_POS={ผกส:'ผกส.กฟส.กระบี่',ผปบ:'ผปบ.กฟส.กระบี่',หคง:'ผปร.กฟส.เหนือคลอง',คท:'ผปร.กฟส.คลองท่อม',ขพ:'ผปร.กฟส.เขาพนม',กลต:'ผปร.กฟส.เกาะลันตา',อล:'ผปร.กฟส.อ่าวลึก'};
const FAX_DEF={sign:true,no:'ต.2กฟส.อล.(ปร.)',to:'นายสวัสดี  ศรีจันทร์',toPos:'ผจก.กฟจ.กระบี่',from:'นายชญานิน  งานสัมพันธฤทธิ์',fromPos:'ผจก.กฟส.อ่าวลึก',att:'-',room:'ถ้ำเพชร',sup:'นายพุทธภงค์  เมืองด้วง',supPos:'พชง.4 ผปร.กฟส.อ่าวลึก',tel:'061-2161682',thai:true};
const FAX_TM=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'],FAX_TD=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
let FX=null;
const faxLS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('tp_fax_'+k)||'null');localStorage.setItem('tp_fax_'+k,JSON.stringify(v))}catch(e){return null}};
const faxCan=()=>S&&S.me&&(S.me.unit==='อล'||isCo());
function faxJobs(){return EV.filter(e=>e.type==='O'&&e.unit==='อล').sort((a,b)=>a.start<b.start?1:-1)}
function faxTitle(t){return String(t||'').replace(/^ปป\.\s*/,'ปรับปรุงระบบจำหน่าย')}
function faxTeams(e){const mem=Object.assign({},faxLS('people')||{},(S.faxDef&&S.faxDef.people)||{});const seen={},out=[];
  (e?attNeed(e):['ผกส','ผปบ','หคง','คท','ขพ','กลต']).forEach(u=>{const h=FAX_TEAM[u];if(!h)return;if(!seen[h]){seen[h]={h,p:[]};out.push(seen[h])}
    const m=(mem[h]||[]).filter(p=>!seen[h].p.some(q=>q.n===p.n));if(m.length&&!seen[h].p.length)seen[h].p.push(...m);});
  out.forEach(t=>{if(!t.p.length){const us=Object.keys(FAX_TEAM).filter(u=>FAX_TEAM[u]===t.h&&(!e||attNeed(e).includes(u)));t.p=us.map(u=>({n:'',pos:FAX_POS[u]}))}});
  return out}
const faxList=()=>(S.faxes||[]).slice().sort((a,b)=>String(b.updatedAt||b.at)<String(a.updatedAt||a.at)?-1:1);
const faxOf=evId=>faxList().find(f=>f.evId===evId);
function faxOpen(evId,faxId){if(!faxCan())return toast('แบบฟอร์มนี้สำหรับ กฟส.อ่าวลึก');
  const rec=faxId&&(S.faxes||[]).find(f=>f.id===faxId);
  if(rec){let d={};try{d=JSON.parse(rec.data||'{}')}catch(e){}FX=Object.assign({},FAX_DEF,d.fx||{},{id:rec.id,_html:d.html||'',_savedAt:rec.updatedAt||rec.at});
    let el=document.getElementById('faxView');if(!el){el=document.createElement('div');el.id='faxView';document.body.appendChild(el)}
    document.body.classList.add('faxing');return faxDraw()}
  const jobs=faxJobs();const e=jobs.find(x=>x.id===evId)||jobs.find(x=>x.start>=TODAY)||jobs[jobs.length-1]||null;
  const sv=Object.assign({},FAX_DEF,faxLS('def')||{},(S.faxDef&&S.faxDef.def)||{});
  FX=Object.assign(sv,{ev:e?e.id:'',date:TODAY,title:e?faxTitle(e.title):'',jd:e?e.start:'',teams:faxTeams(e)});
  let el=document.getElementById('faxView');if(!el){el=document.createElement('div');el.id='faxView';document.body.appendChild(el)}
  document.body.classList.add('faxing');faxDraw()}
function faxClose(){document.body.classList.remove('faxing');const el=document.getElementById('faxView');if(el)el.innerHTML=''}
function faxPick(id){const e=EV.find(x=>x.id===id);if(!e)return;if(id!==FX.ev){delete FX.id;delete FX._savedAt;delete FX._dirty}FX.ev=id;FX.title=faxTitle(e.title);FX.jd=e.start;FX.teams=faxTeams(e);faxDraw()}
function faxDSel(k,l){const v=FX[k]||'',[y,m,d]=v?v.split('-').map(Number):[0,0,0],M=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],cy=new Date().getFullYear();let yy=[];for(let i=cy-1;i<=cy+2;i++)yy.push(i);if(y&&!yy.includes(y))yy.unshift(y);
  const o=(a,cur,f)=>a.map(x=>`<option value="${x}" ${x==cur?'selected':''}>${f(x)}</option>`).join('');
  return `<div style="grid-column:1/-1"><label>${l}</label><div class="fxd" data-k="${k}"><select onchange="faxDCh(this)">${o([...Array(31)].map((_,i)=>i+1),d,x=>x)}</select><select onchange="faxDCh(this)">${o([...Array(12)].map((_,i)=>i+1),m,x=>M[x-1])}</select><select onchange="faxDCh(this)">${o(yy,y,x=>x+543)}</select></div></div>`}
function faxDCh(el){const w=el.parentNode,s=w.querySelectorAll('select');let d=+s[0].value,m=+s[1].value,y=+s[2].value;const mx=new Date(y,m,0).getDate();if(d>mx){d=mx;s[0].value=d}faxSet(w.dataset.k,`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`)}
function faxSet(k,v){FX[k]=v;faxPaper();faxDirty()}
function faxSave(){const d={};Object.keys(FAX_DEF).forEach(k=>d[k]=FX[k]);faxLS('def',d);
  const mem=faxLS('people')||{};FX.teams.forEach(t=>{const p=t.p.filter(x=>x.n.trim());if(p.length)mem[t.h]=p});faxLS('people',mem)}
function faxData(){const fx={};Object.keys(FX).forEach(k=>{if(k[0]!=='_'&&k!=='id')fx[k]=FX[k]});const pp=document.getElementById('faxPaper');return JSON.stringify({fx,html:FX._ed&&pp?pp.innerHTML:''})}
async function faxStore(quiet){faxSave();const mem=faxLS('people')||{};
  try{const j=await api('faxSave',{fax:{id:FX.id||'',evId:FX.ev||'',jd:FX.jd||'',title:FX.title||'',no:FX.no||'',date:FX.date||'',data:faxData()},def:{def:faxLS('def'),people:mem}},quiet);
    const now=new Date().toISOString();S.faxes=S.faxes||[];let x=S.faxes.find(f=>f.id===j.id);const row={id:j.id,evId:FX.ev||'',jd:FX.jd,title:FX.title,no:FX.no,date:FX.date,data:faxData(),updatedAt:now};
    if(x)Object.assign(x,row);else S.faxes.push(Object.assign(row,{byName:S.me.name,at:now}));S.faxDef={def:faxLS('def'),people:mem};
    FX.id=j.id;FX._savedAt=now;faxStat();if(!quiet)toast('💾 บันทึกหนังสือแล้ว')}catch(e){toast('⚠ บันทึกไม่สำเร็จ: '+e.message,4000)}}
function faxStat(){const el=document.getElementById('faxStat');if(!el)return;el.textContent=FX._savedAt?('✓ บันทึกแล้ว '+new Date(FX._savedAt).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})+(FX._dirty?' · มีแก้ไขใหม่':'')):'ยังไม่บันทึก'}
function faxDirty(){if(FX._savedAt&&!FX._dirty){FX._dirty=1;faxStat()}}
async function faxDelete(){if(!FX.id||!confirm('ลบหนังสือฉบับนี้ออกจากรายการที่บันทึกไว้?'))return;try{await api('faxDel',{id:FX.id});S.faxes=(S.faxes||[]).filter(f=>f.id!==FX.id);toast('ลบแล้ว');faxOpen(FX.ev)}catch(e){toast('⚠ '+e.message,4000)}}
function faxSignUp(inp){const fl=inp.files&&inp.files[0];if(!fl)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=async()=>{
  const k=Math.min(1,400/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);
  const d=x.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const g=(p[i]+p[i+1]+p[i+2])/3,a=Math.max(0,Math.min(1,(235-g)/175));p[i]=p[i+1]=p[i+2]=0;p[i+3]=Math.round(a*p[i+3])}x.putImageData(d,0,0);
  const url=c.toDataURL('image/png');try{await api('faxSign',{sign:url});S.faxSign=url;FX.sign=true;toast('บันทึกลายเซ็นแล้ว');faxDraw()}catch(e){toast('⚠ '+e.message,4000)}};im.src=rd.result};rd.readAsDataURL(fl)}
function faxPrint(){window.print();faxStore(true)}
function faxHist(){const L=faxList();if(!L.length)return '';
  return `<h4>📂 ฉบับที่บันทึกไว้ (${L.length})</h4><select onchange="if(this.value)faxOpen('',this.value)"><option value="">— เปิดฉบับเดิมเพื่อแก้/พิมพ์ซ้ำ —</option>${L.map(f=>`<option value="${f.id}" ${f.id===FX.id?'selected':''}>${f.jd?thDate(f.jd):'-'} · ${esc(f.title||'')} · ${esc(f.byName||'')}</option>`).join('')}</select>`}
function faxTeamsUI(){const E=s=>esc(s).replace(/'/g,'&#39;');return FX.teams.map((t,i)=>`<div class="fxti"><div class="fxh"><input value="${E(t.h)}" oninput="FX.teams[${i}].h=this.value;faxPaper()"><button class="fxx" title="ลบทีม" onclick="FX.teams.splice(${i},1);faxDraw()">✕</button></div>
  ${t.p.map((p,j)=>`<div class="fxp"><input placeholder="ชื่อ-สกุล" value="${E(p.n)}" oninput="FX.teams[${i}].p[${j}].n=this.value;faxPaper()"><input placeholder="ตำแหน่ง/สังกัด" value="${E(p.pos)}" oninput="FX.teams[${i}].p[${j}].pos=this.value;faxPaper()"><button class="fxx" onclick="FX.teams[${i}].p.splice(${j},1);faxDraw()">✕</button></div>`).join('')}
  <button class="fxa" onclick="FX.teams[${i}].p.push({n:'',pos:''});faxDraw()">+ เพิ่มคน</button></div>`).join('')}
function faxDraw(){const jobs=faxJobs();const E=s=>esc(s).replace(/"/g,'&quot;');
  const inp=(k,l,t)=>t=='date'?faxDSel(k,l):`<div><label>${l}</label><input ${t?`type="${t}"`:''} value="${E(FX[k])}" oninput="faxSet('${k}',this.value)"></div>`;
  document.getElementById('faxView').innerHTML=`<div class="fxtop"><button class="btn" onclick="faxClose()">‹ กลับ</button><b>📠 หนังสือโทรสารขอทีม · กฟส.อ่าวลึก</b><span class="sp"></span><span id="faxStat" class="fxst"></span>${FX.id?'<button class="btn" onclick="faxDelete()">🗑 ลบฉบับนี้</button>':''}<button class="btn" onclick="faxOpen(FX.ev)">📄 ฉบับใหม่</button><button class="btn" onclick="faxStore()">💾 บันทึก</button><button class="btn pri" onclick="faxPrint()">🖨 พิมพ์ / บันทึก PDF</button></div>
  <div class="fxlay"><div class="fxside">
   ${faxHist()}<h4>1 · เลือกงานดับไฟ</h4><select onchange="faxPick(this.value)">${jobs.length?jobs.map(e=>`<option value="${e.id}" ${e.id===FX.ev?'selected':''}>${thDate(e.start)} · ${esc(e.title)}</option>`).join(''):'<option>ยังไม่มีงานดับไฟของ อล.</option>'}</select>
   <div class="fxg">${inp('title','ชื่องาน (ในข้อความ)').replace('<div>','<div style="grid-column:1/-1">')}${inp('jd','วันปฏิบัติงาน','date')}</div>
   <h4>2 · หัวหนังสือ</h4><div class="fxg">${inp('no','เลขที่').replace('<div>','<div style="grid-column:1/-1">')}${inp('date','วันที่หนังสือ','date')}${inp('to','ชื่อผู้รับ')}${inp('toPos','ตำแหน่ง')}${inp('from','ชื่อผู้ส่ง')}${inp('fromPos','ตำแหน่ง')}${inp('att','เอกสารแนบ (แผ่น)')}${inp('room','ห้องประชุม')}</div>
   <h4>3 · ทีมที่ขอ <span class="note">(จากหน่วยที่มาช่วยงานนี้)</span></h4>${faxTeamsUI()}<button class="fxa" onclick="FX.teams.push({h:'ทีม กฟส.',p:[{n:'',pos:''}]});faxDraw()">+ เพิ่มทีม</button>
   <h4>4 · ช่างผู้ควบคุมงาน</h4><div class="fxg">${inp('sup','ชื่อ')}${inp('supPos','ตำแหน่ง')}${inp('tel','เบอร์โทรศัพท์')}</div>
   <h4>5 · ลายเซ็น</h4><label class="fxc"><input type="checkbox" ${FX.sign?'checked':''} onchange="faxSet('sign',this.checked)"> แสดงลายเซ็นท้ายหนังสือ</label>
   <div class="fxsg">${S.faxSign?`<img src="${S.faxSign}" alt="">`:'<span class="note">ยังไม่มีลายเซ็นในระบบ</span>'}<label class="btn" style="margin:0;cursor:pointer">${S.faxSign?'เปลี่ยนลายเซ็น':'อัปโหลดลายเซ็น'}<input type="file" accept="image/*" style="display:none" onchange="faxSignUp(this)"></label></div>
   <label class="fxc"><input type="checkbox" ${FX.thai?'checked':''} onchange="faxSet('thai',this.checked)"> ใช้เลขไทย (๑๒๓) เหมือนต้นฉบับ</label>
   <p class="note">💾 กดบันทึกหรือพิมพ์ ระบบเก็บหนังสือฉบับนี้ไว้ในระบบ (เปิดได้ทุกเครื่อง) และจำ ผู้รับ ผู้ส่ง ห้องประชุม ช่างผู้ควบคุมงาน รายชื่อคนของแต่ละทีม ไว้ใช้ครั้งต่อไป · แตะข้อความบนกระดาษเพื่อแก้ได้ทุกบรรทัด (ถ้าแก้ช่องด้านซ้ายหลังจากนั้น ข้อความที่แก้บนกระดาษจะถูกสร้างใหม่)</p>
  </div><div class="fxwrap"><div class="fxa4" id="faxPaper" oninput="FX._ed=1;faxDirty()"></div></div></div>`;faxPaper();
  if(FX._html){document.getElementById('faxPaper').innerHTML=FX._html;FX._ed=1;delete FX._html}faxStat()}
function faxPaper(){FX._ed=0;const th=s=>FX.thai?String(s??'').replace(/[0-9]/g,d=>'๐๑๒๓๔๕๖๗๘๙'[d]):String(s??'');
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
 <p class="p2" contenteditable>ทั้งนี้ให้แต่ละ กฟส. นำกระเช้าติดรถเครนมาด้วย&nbsp; โดยมี<span class="nw">${esc(FX.sup).replace(/  +/g,"&nbsp; ")}</span>&nbsp; ${esc(th(FX.supPos)).split(/ +/).filter(Boolean).map(w=>`<span class="nw">${w}</span>`).join(" ")} เป็นช่างผู้ควบคุมงาน&nbsp; เบอร์โทรศัพท์&nbsp;<span class="nw">${esc(th(FX.tel))}</span></p>${FX.sign&&S.faxSign?`<div class="sig"><img src="${S.faxSign}" alt=""></div>`:''}`}
// หน้ารายงาน: การ์ดเปิดแบบฟอร์ม
(function(){const _r=vRpt;vRpt=function(){_r();if(!faxCan())return;const v=document.getElementById('view');
  v.insertAdjacentHTML('afterbegin',faxBox())};
window.FXOLD={};
function faxBox(){const L=faxList(),by={};L.forEach(f=>{const k=f.evId||f.id;(by[k]=by[k]||[]).push(f)});
  const G=Object.values(by).map(a=>a.sort((x,y)=>String(y.updatedAt||y.at).localeCompare(String(x.updatedAt||x.at))));
  const up=G.filter(a=>(a[0].jd||'')>=TODAY).sort((a,b)=>(a[0].jd||'').localeCompare(b[0].jd||'')),past=G.filter(a=>(a[0].jd||'')<TODAY).sort((a,b)=>(b[0].jd||'').localeCompare(a[0].jd||''));
  const todo=faxJobs().filter(e=>e.start>=TODAY&&e.start<=addD(TODAY,45)&&!faxOf(e.id)).sort((a,b)=>a.start<b.start?-1:1);
  const ago=t=>{if(!t)return '';const d=Math.round((Date.now()-new Date(t))/864e5);return d<=0?'วันนี้':d===1?'เมื่อวาน':d+' วันก่อน'};
  const row=(a,old)=>{const f=a[0],d=f.jd?parse(f.jd):null,days=f.jd?Math.round((parse(f.jd)-parse(TODAY))/864e5):null;
    return `<div class="fxr${old?' old':''}"><div class="fxd2">${d?`<b>${d.getUTCDate()}</b>${TMS[d.getUTCMonth()]}<small>${['อา','จ','อ','พ','พฤ','ศ','ส'][d.getUTCDay()]}</small>`:'-'}</div>
     <div class="sp"><div class="fxti">${esc(f.title||'(ไม่มีชื่องาน)')}</div>
      <div class="fxm"><span>📄 ${esc(f.no||'-')}</span>${f.date?`<span>ลงวันที่ ${sd(f.date)}</span>`:''}<span>✍️ ${esc(f.byName||'')}</span><span>แก้ล่าสุด ${ago(f.updatedAt||f.at)}</span>
      ${days!==null&&days>=0?`<span class="fxc2 ${days<=7?'hot':''}">${days===0?'ดับไฟวันนี้':'อีก '+days+' วันดับไฟ'}</span>`:''}
      ${a.length>1?`<a href="#" class="fxv" onclick="FXOLD['${f.evId||f.id}']=!FXOLD['${f.evId||f.id}'];render();return false">${FXOLD[f.evId||f.id]?'▾':'▸'} ${a.length} ฉบับ</a>`:''}</div>
      ${a.length>1&&FXOLD[f.evId||f.id]?`<div class="fxvl">${a.map((x,i)=>`<div>${i?'ฉบับเก่า':'<b>ล่าสุด</b>'} · ${new Date(x.updatedAt||x.at).toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · ${esc(x.byName||'')} <a href="#" onclick="faxOpen('','${x.id}');return false">เปิด</a> · <a href="#" style="color:#b91c1c" onclick="faxDelRow('${x.id}');return false">ลบ</a></div>`).join('')}</div>`:''}</div>
     <div class="fxa"><button class="btn" title="พิมพ์" onclick="faxOpen('','${f.id}');setTimeout(faxPrint,600)">🖨 พิมพ์</button><button class="btn pri" onclick="faxOpen('','${f.id}')">เปิด / แก้</button></div></div>`};
  return `<div class="card fxbox noprint"><div class="fxhd"><div style="font-size:30px">📠</div><div class="sp"><b>หนังสือโทรสารขอทีม (กฟส.อ่าวลึก)</b><div class="note">แบบฟอร์มเหมือนต้นฉบับ · เลือกงานดับไฟแล้วเติมให้อัตโนมัติ · พิมพ์ A4</div></div><button class="btn pri" onclick="faxOpen()">+ สร้างหนังสือ</button></div>
   ${todo.length?`<div class="fxtodo">⏰ ยังไม่ได้ทำโทรสาร: ${todo.map(e=>`<button onclick="faxOpen('${e.id}')">${sd(e.start)} · ${esc(faxTitle(e.title)).slice(0,40)}</button>`).join('')}</div>`:''}
   ${up.length?`<div class="fxsec">งานที่จะถึง (${up.length})</div>${up.map(a=>row(a)).join('')}`:''}
   ${past.length?`<div class="fxsec"><a href="#" onclick="FXOLD._past=!FXOLD._past;render();return false">${FXOLD._past?'▾':'▸'} งานที่ผ่านไปแล้ว (${past.length})</a></div>${FXOLD._past?past.map(a=>row(a,1)).join(''):''}`:''}
   ${!L.length?'<div class="note" style="margin-top:8px">ยังไม่มีหนังสือที่บันทึกไว้</div>':''}</div>`}
window.faxDelRow=async function(id){if(!confirm('ลบหนังสือฉบับนี้?'))return;try{await api('faxDel',{id});S.faxes=(S.faxes||[]).filter(f=>f.id!==id);toast('ลบแล้ว');render()}catch(e){toast('⚠ '+e.message,4000)}}
 // ป๊อปอัปวัน: ปุ่มลัดในงานดับไฟของ อล.
 const _dc=dayClick;dayClick=function(d){_dc(d);if(TAB==='book'||!faxCan())return;
  evOn(d).filter(e=>e.type==='O'&&e.unit==='อล').forEach(e=>{const ft=document.querySelector('#it_'+e.id+' .ft');if(ft){const f=faxOf(e.id);ft.insertAdjacentHTML('afterbegin',f?`<button class="lnk" style="color:#15803d;font-weight:700" onclick="closeSheet();faxOpen('${e.id}','${f.id}')">📠 โทรสาร ✓ ทำแล้ว</button>`:`<button class="lnk" onclick="closeSheet();faxOpen('${e.id}')">📠 โทรสารขอทีม</button>`)}})};
 const css=document.createElement('style');css.textContent=`
 .fxst{font-size:12.5px;opacity:.9;margin-right:4px}.fxhist{margin-top:-4px}.fxhr{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.fxhr:first-of-type{border-top:0}
 .fxa4 .sig{margin:4mm 13mm 0 0;text-align:right;padding-right:28mm}.fxa4 .sig img{height:19mm}.fxsg{display:flex;align-items:center;gap:10px;margin:4px 0 6px}.fxsg img{height:44px;border:1px dashed var(--line);border-radius:6px;padding:2px 6px;background:#fff}
 .fxbox{padding:14px 16px;border:2px solid #e9d5f0}.fxhd{display:flex;align-items:center;gap:12px}.fxsec{margin:14px 0 4px;font-size:13px;font-weight:800;color:#7a0e5e}.fxsec a{color:#7a0e5e;text-decoration:none}
 .fxr{display:flex;gap:12px;align-items:flex-start;padding:10px;border:1px solid var(--line,#e5e7eb);border-radius:12px;margin-top:6px;background:#fff}.fxr.old{background:#fafafa}.fxr:hover{border-color:#d8b4e2}
 .fxd2{display:flex;flex-direction:column;align-items:center;min-width:52px;padding:4px 0;border-radius:10px;background:#fdf4fa;color:#7a0e5e;font-size:12.5px;line-height:1.15}.fxd2 b{font-size:24px}.fxd2 small{color:#94a3b8}.fxr.old .fxd2{background:#f1f5f9;color:#64748b}
 .fxti{font-weight:700;font-size:15.5px}.fxm{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12.5px;color:#64748b;margin-top:3px}.fxc2{background:#e0f2fe;color:#075985;border-radius:6px;padding:0 6px;font-weight:700}.fxc2.hot{background:#fee2e2;color:#b91c1c}
 .fxv{color:#7a0e5e;font-weight:700;text-decoration:none}.fxvl{margin-top:6px;font-size:12.5px;color:#475569;border-left:3px solid #e9d5f0;padding-left:8px;display:grid;gap:2px}
 .fxa{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.fxtodo{margin-top:10px;font-size:13px;color:#92400e;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:8px 10px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
 .fxtodo button{border:1px solid #f59e0b;background:#fff;border-radius:999px;padding:3px 10px;font:inherit;font-size:13px;cursor:pointer}
 @media(max-width:640px){.fxr{flex-wrap:wrap}.fxa{width:100%}.fxa .btn{flex:1;justify-content:center}}
 @media print{.fxbox{display:none!important}}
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
 .fxa4 .p2{text-indent:21mm;margin:7mm 13mm 0 10mm;text-align:left;word-spacing:0;line-height:1.55}.fxa4 .nw{white-space:nowrap}
 .fxa4 [contenteditable]{outline:none}.fxa4 [contenteditable]:hover{background:#fff7d6}.fxa4 [contenteditable]:focus{background:#fff3bf}
 @media(max-width:900px){.fxlay{grid-template-columns:1fr}.fxwrap{zoom:.45}}
 @media print{body.faxing>*:not(#faxView){display:none!important}body.faxing #faxView{position:static;background:#fff;overflow:visible}
  body.faxing .fxtop,body.faxing .fxside{display:none!important}body.faxing .fxlay{display:block;padding:0}body.faxing .fxwrap{zoom:1!important;padding:0}
  body.faxing .fxa4{box-shadow:none;margin:0}body.faxing .fxa4 [contenteditable]:hover,body.faxing .fxa4 [contenteditable]:focus{background:none}}`;
 document.head.appendChild(css)})();
