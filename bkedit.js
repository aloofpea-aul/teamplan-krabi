// ===== แก้ไขวันที่เลือก: (1) ก่อนกดยืนยัน (2) หลังยืนยัน: แก้รายละเอียด / ย้ายวันเอง =====
const BK_CREW=['ทุกทีม+กระเช้าติดเครน','ทุกทีม+กระเช้าติดรถ','ทุกทีม+กระเช้า','กฟส.ทุกสาขา+กระเช้าติดเครน','กระเช้า07 ทุกสาขา'];
// ---------- ขอทีม/อุปกรณ์: เลือกหน่วยที่ขอเอง ----------
const CR_BR=['อล','คท','หคง','กลต','ขพ'],CR_EQ=['กระเช้าติดเครน','กระเช้าติดรถ','กระเช้า','กระเช้า07'];let CRB={u:[],q:'กระเช้าติดเครน',own:''};
function crTxt(){const o=UNITS.map(x=>x.id).filter(x=>x!==CRB.own),br=CR_BR.filter(x=>x!==CRB.own),u=CRB.u;
  const who=!u.length?'':u.length===o.length?'ทุกทีม':(br.every(x=>u.includes(x))&&u.length===br.length)?'กฟส.ทุกสาขา':u.map(x=>x+'.').join('+');
  return [who,CRB.q].filter(Boolean).join('+')}
function crSet(v){const s=document.getElementById('bC');if(s){if(![...s.options].some(o=>o.value===v))s.add(new Option(v));s.value=v}const k=document.getElementById('kC');if(k)k.value=v;
  document.querySelectorAll('.crw button').forEach(b=>b.classList.toggle('on',b.textContent===v));const p=document.getElementById('crPv');if(p)p.textContent=v||'— ยังไม่ได้เลือก —'}
function crDraw(){const el=document.getElementById('crB');if(!el)return;const o=UNITS.map(x=>x.id).filter(x=>x!==CRB.own),br=CR_BR.filter(x=>x!==CRB.own);
  el.innerHTML=`<div class="crl">หน่วยที่ขอ <button type="button" class="q" onclick="CRB.u=${JSON.stringify(br).replace(/"/g,"'")};crDraw()">กฟส.ทุกสาขา</button><button type="button" class="q" onclick="CRB.u=${JSON.stringify(o).replace(/"/g,"'")};crDraw()">ทุกหน่วย</button><button type="button" class="q" onclick="CRB.u=[];crDraw()">ล้าง</button></div>
   <div class="crg">${o.map(x=>`<button type="button" class="${CRB.u.includes(x)?'on':''}" style="--c:${U[x].c}" onclick="CRB.u=CRB.u.includes('${x}')?CRB.u.filter(z=>z!=='${x}'):CRB.u.concat('${x}');crDraw()">${CRB.u.includes(x)?'✓ ':''}${x}.</button>`).join('')}</div>
   <div class="crl">อุปกรณ์</div><div class="crg">${CR_EQ.concat(['ไม่ระบุ']).map(x=>`<button type="button" class="${(CRB.q||'ไม่ระบุ')===x?'on':''}" onclick="CRB.q='${x==='ไม่ระบุ'?'':x}';crDraw()">${x}</button>`).join('')}</div>
   <div class="crpv">ขอ: <b id="crPv"></b></div>`;crSet(crTxt())}
function crOpen(own){CRB={u:CR_BR.filter(x=>x!==own),q:'กระเช้าติดเครน',own};const el=document.getElementById('crB');if(!el)return;el.hidden=!el.hidden;if(!el.hidden)crDraw()}
function crEnh(own){const box=document.querySelector('#sheet .crw');if(!box||box.dataset.cr)return;box.dataset.cr=1;
  const has=[...box.querySelectorAll('button')].map(b=>b.textContent);
  ['กฟส.ทุกสาขา+กระเช้าติดเครน','กฟส.ทุกสาขา+กระเช้าติดรถ'].filter(v=>!has.includes(v)).forEach(v=>box.insertAdjacentHTML('beforeend',`<button type="button" onclick="crSet('${v}')">${v}</button>`));
  box.insertAdjacentHTML('beforeend',`<button type="button" class="crx" onclick="crOpen('${own}')">🎯 เลือกหน่วยเอง…</button>`);box.insertAdjacentHTML('afterend','<div id="crB" class="crb" hidden></div>')}
// ---------- (1) แก้วันที่ติ๊กไว้ก่อนยืนยัน ----------
let PKE=null;
const _bkcE=bookClick;
bookClick=function(d){const c=CFG();const adm=ADM&&isCo();
  const pk=PICK.find(p=>p.date===d);
  if(pk&&!pk.hlOnly&&!adm&&c.status==='open'){PKE={pk};PICK=PICK.filter(p=>p!==pk);_bkcE(d);
    if(!document.getElementById('bT')){PICK.push(pk);PKE=null;return}
    crEnh(ME);const t=document.getElementById('bT');t.value=pk.title;const s=document.getElementById('bC');
    if(pk.crew){if(![...s.options].some(o=>o.value===pk.crew))s.add(new Option(pk.crew));s.value=pk.crew;document.querySelectorAll('.crw button').forEach(b=>b.classList.toggle('on',b.textContent===pk.crew))}
    const h=document.getElementById('bH');if(h&&!h.disabled)h.checked=!!pk.hl;const bu=document.getElementById('bU');if(bu&&pk.upId)bu.value=pk.upId;
    const sh=document.getElementById('sheet');const h3=sh.querySelector('h3');if(h3)h3.innerHTML='✏️ แก้ไข · '+h3.innerHTML;
    const sv=[...sh.querySelectorAll('button')].find(b=>/savePick/.test(b.getAttribute('onclick')||''));if(sv){sv.textContent='💾 บันทึกการแก้ไข';sv.insertAdjacentHTML('beforebegin',`<button class="btn" style="color:#b91c1c;margin-right:6px" onclick="pkDrop()">🗑 เอาวันนี้ออก</button>`)}
    if(pk.photos&&pk.photos.length)document.getElementById('bP')?.insertAdjacentHTML('afterend',`<div class="note">มีรูปเดิม ${pk.photos.length} รูป (เลือกรูปใหม่ = เพิ่มเข้าไป)</div>`);
    return}
  if(c.status!=='swap'||adm){const bk=EV.filter(e=>e.type==='O'&&e.start===d&&bkCanEdit(e));if(bk.length===1)return bkMine(bk[0].id);if(bk.length>1)return bkPickEv(d,bk)}
  _bkcE(d);crEnh(ME)};
const _csE=closeSheet;
closeSheet=function(){_csE();if(PKE){PICK.push(PKE.pk);PICK.sort((a,b)=>a.date<b.date?-1:1);PKE=null;if(TAB==='book')vBook()}};
const _spE=savePick;
savePick=async function(d){const old=PKE;PKE=null;await _spE(d);if(old){const n=PICK.find(p=>p.date===d);if(n){n.photos=(old.pk.photos||[]).concat(n.photos||[]);PICK.sort((a,b)=>a.date<b.date?-1:1)}toast('แก้ไขแล้ว');vBook()}};
function pkDrop(){PKE=null;closeSheet();toast('เอาวันนี้ออกแล้ว');vBook()}
// ทำให้แถวที่เลือกไว้แตะแก้ได้
const _bkpE=bkPicks;
bkPicks=function(x){return _bkpE(x).replace(/<div class="pkr"><b>([^<]*)<\/b><span class="sp">/g,(m,a)=>m).replace(/<div class="pkr">/g,'<div class="pkr pke">')};
const _vb2E=vBook2;
vBook2=function(){_vb2E();
  document.querySelectorAll('.pkr.pke').forEach((el,i)=>{const p=PICK[i];if(!p)return;el.title='แตะเพื่อแก้ไข';el.onclick=ev=>{if(ev.target.closest('button'))return;bookClick(p.date)};
    if(!p.hlOnly)el.querySelector('.sp')?.insertAdjacentHTML('beforeend',' <span class="ed">✏️ แก้</span>')});
  document.querySelectorAll('.bbar .pkc').forEach((el,i)=>{const p=PICK[i];if(!p)return;el.style.cursor='pointer';el.onclick=ev=>{if(ev.target.closest('button'))return;bookClick(p.date)}});
  bkMineBox()};

// ปุ่ม ✏️ แก้ไข ในป๊อปอัปวัน (หน้าปฏิทิน)
const _dcBk=dayClick;
dayClick=function(d){_dcBk(d);if(TAB==='book')return;
  evOn(d).filter(e=>e.type==='O'&&bkCanEdit(e)).forEach(e=>{const ft=document.querySelector('#it_'+e.id+' .ft');if(ft)ft.insertAdjacentHTML('afterbegin',`<button class="lnk" style="color:#7a0e5e;font-weight:800" onclick="bkMine('${e.id}')">✏️ แก้ไข</button>`)})};
// ---------- (2) งานที่จองแล้ว ----------
function bkMoveOK(e){const c=(S.rounds&&S.rounds[e.start.slice(0,7)])||{};if(isCo())return [true,''];
  if(c.status==='published')return [false,'ประกาศแผนแล้ว — ใช้ 🔄 แลกวัน / ขอเปลี่ยนแผน'];
  if(c.status==='open'&&curUnit()!==e.unit)return [false,'ย้ายวันเองได้เมื่อถึงคิว '+e.unit+'. หรือหลังทุกหน่วยเลือกครบ'];
  if(!['open','swap'].includes(c.status))return [false,'ยังไม่เปิดให้แก้ไข'];
  if(HLR().some(r=>(r.evA===e.id||r.evB===e.id)&&/^wait/.test(r.st)))return [false,'มีคำขอเปลี่ยนแผนค้างอยู่'];
  return [true,'']}
const bkCanEdit=e=>isCo()||(S.me.unit===e.unit&&rank()>=2);
function bkMineBox(){const c=CFG();if(!c||c.status==='setup')return;const ym=S.active;
  const L=EV.filter(e=>e.type==='O'&&e.start.startsWith(ym)&&(isCo()?true:e.unit===ME)&&bkCanEdit(e)).sort((a,b)=>a.start<b.start?-1:1);if(!L.length)return;
  const html=`<div class="card bkmine"><div class="row"><b>📌 ${isCo()?'งานที่จองแล้ว (แอดมินแก้ได้ทุกหน่วย)':'งานที่ '+ME+'. จองแล้ว'} · ${mName(ym)}</b><span class="sp"></span><span class="note">แตะเพื่อแก้</span></div>
   ${L.map(e=>{const [ok,why]=bkMoveOK(e);return `<div class="bkr" onclick="bkMine('${e.id}')"><span class="bkd"><b>${parse(e.start).getUTCDate()}</b>${TMS[parse(e.start).getUTCMonth()]}</span><span class="sp"><div>${isCo()?uTag(e.unit,1)+' ':''}${esc(e.title)}${e.hl===true||e.hl==='TRUE'?' ⚡':''}</div><div class="note">${esc(e.crew||'')}</div></span><span class="bkb">✏️${ok?' 📅':''}</span></div>`}).join('')}</div>`;
  const side=document.querySelector('.la');if(side)side.insertAdjacentHTML('afterbegin',html);
  else document.querySelector('#view .tstrip')?.insertAdjacentHTML('afterend',html)}
function bkPickEv(d,L){openSheet(`<div class="row"><h3 class="sp" style="margin:0">${thDate(d)}</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div><div class="note">เลือกงานที่จะแก้</div>${L.map(e=>`<button class="btn" style="width:100%;justify-content:flex-start;margin-top:6px" onclick="bkMine('${e.id}')">${uTag(e.unit,1)} ${esc(e.title)}</button>`).join('')}`)}
function bkMine(id){const e=EV.find(x=>x.id===id);if(!e)return;const [ok,why]=bkMoveOK(e);const hl=e.hl===true||e.hl==='TRUE';
  openSheet(`<div class="row"><h3 class="sp" style="margin:0">${thDate(e.start)}</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div>
   <div class="note" style="margin-bottom:8px">${uTag(e.unit)} งานที่จองแล้ว · ${esc(e.title)}</div>
   <div class="bkact"><button onclick="bkEdit('${id}')"><span>✏️</span><b>แก้รายละเอียดงาน</b><small>ชื่องาน · ทีม/อุปกรณ์ · กบ.06 · รูป</small></button>
   <button ${ok?'':'disabled'} onclick="bkMove('${id}')"><span>📅</span><b>เปลี่ยนวัน</b><small>${ok?'ย้ายไปวันว่างในเดือนนี้':why}</small></button>
   ${(()=>{const [dk,dw]=bkDelOK(e);return `<button class="del" ${dk?'':'disabled'} onclick="bkDelAsk('${id}')"><span>🗑</span><b>ลบวันนี้</b><small>${dk?'คืนวันให้ว่าง'+(EV.some(x=>x.type==='L'&&x.ofOut===e.id)?' (ลบ กบ.06 ที่จองคู่ด้วย)':''):dw}</small></button>`})()}</div>`)}
function bkDelOK(e){if(isCo())return [true,''];const c=(S.rounds&&S.rounds[e.start.slice(0,7)])||{};
  if(c.status==='published')return [false,'ประกาศแผนแล้ว — ใช้ ขอเปลี่ยนแผน → ยกเลิกวันนี้'];
  if(HLR().some(r=>(r.evA===e.id||r.evB===e.id)&&/^wait/.test(r.st)))return [false,'มีคำขอเปลี่ยนแผนค้างอยู่'];return [true,'']}
function bkDelAsk(id){const e=EV.find(x=>x.id===id);
  openSheet(`<h3 style="margin-top:0;color:#b91c1c">🗑 ลบวันดับไฟนี้?</h3><p style="font-size:16px;line-height:1.6">${uTag(e.unit)} ${esc(e.title)}<br><b>${thDate(e.start)}</b></p>
   <p class="note">วันนี้จะกลับเป็นวันว่าง${EV.some(x=>x.type==='L'&&x.ofOut===e.id)?' · กบ.06 ที่จองคู่จะถูกลบด้วย':''} · ลบแล้วไม่ได้สิทธิ์เลือกวันคืนในรอบที่ผ่านไปแล้ว (เลือกใหม่ได้ในรอบถัดไป หรือให้แอดมินลงแทน)</p>
   <div class="row" style="gap:8px"><button class="btn" style="flex:1;justify-content:center" onclick="bkMine('${id}')">ยกเลิก</button><button class="btn pri" style="flex:1;justify-content:center;background:#b91c1c;border-color:#b91c1c" onclick="closeSheet();act('bkDel',{id:'${id}'},'ลบแล้ว')">ยืนยันลบ</button></div>`)}
function bkEdit(id){const e=EV.find(x=>x.id===id);const hl=e.hl===true||e.hl==='TRUE';const crews=BK_CREW.includes(e.crew)||!e.crew?BK_CREW:[e.crew].concat(BK_CREW);
  const c=(S.rounds&&S.rounds[e.start.slice(0,7)])||{hlQuota:{}};const hlLeft=(c.hlQuota&&c.hlQuota[e.unit]||0)-hlUsed(e.unit,e.start.slice(0,7));
  const lb=EV.find(x=>x.type==='L'&&x.start<=e.start&&x.end>=e.start&&x.ofOut!==e.id);const hlOk=hl||(!lb&&(isCo()||hlLeft>0))&&e.start>TODAY;
  openSheet(`<div class="row"><h3 class="sp" style="margin:0">✏️ แก้รายละเอียด · ${sd(e.start)}</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div>
   <div class="f"><label>งาน / สถานที่ / ฟีดเดอร์</label><input id="kT" value="${esc(e.title)}"></div>
   <div class="f"><label>ขอทีม / อุปกรณ์</label><input id="kC" value="${esc(e.crew||'')}"><div class="crw" data-own="${e.unit}">${crews.map(x=>`<button type="button" class="${x===e.crew?'on':''}" onclick="document.getElementById('kC').value='${x}';this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this))">${x}</button>`).join('')}</div></div>
   <label class="row" style="margin:8px 0;gap:8px;${hlOk?'':'opacity:.5'}"><input type="checkbox" id="kH" ${hl?'checked':''} ${hlOk?'':'disabled'} style="width:18px;height:18px"> ⚡ ขอฮอตไลน์ กบ.06 ช่วยงาน <span class="note">${lb?'(วันนี้ กบ.06 ไป '+esc(lb.title)+')':hl?'':'(เหลือสิทธิ์ '+Math.max(0,hlLeft)+' วัน)'}</span></label>
   <div class="f"><label>เพิ่มรูป / แผนผังหน้างาน</label><input type="file" id="kP" accept="image/*" multiple></div>
   <div class="row" style="margin-top:10px"><button class="btn" onclick="bkMine('${id}')">← กลับ</button><span class="sp"></span><button class="btn pri" onclick="bkEditSave('${id}')">💾 บันทึก</button></div>`)}
const _bkEd=bkEdit;bkEdit=function(id){_bkEd(id);const e=EV.find(x=>x.id===id);crEnh(e.unit)};
async function bkEditSave(id){const p={id,title:document.getElementById('kT').value.trim(),crew:document.getElementById('kC').value.trim(),hl:document.getElementById('kH').checked,photos:await filesToData(document.getElementById('kP'))};
  if(!p.title)return toast('ใส่ชื่องาน');closeSheet();await act('bkEdit',p,'บันทึกการแก้ไขแล้ว')}
function bkMove(id){const e=EV.find(x=>x.id===id);const ym=e.start.slice(0,7);const c=(S.rounds&&S.rounds[ym])||{};
  const L=EV.find(x=>x.type==='L'&&x.ofOut===e.id);
  const free=monthDays(ym).filter(d=>d>TODAY&&d!==e.start&&!lockReason(d,c)&&!(L&&EV.some(x=>x.type==='L'&&x.id!==L.id&&x.start<=d&&x.end>=d)));
  const first=parse(ym+'-01').getUTCDay(),days=monthDays(ym);
  openSheet(`<div class="row"><h3 class="sp" style="margin:0">📅 เปลี่ยนวัน · ${esc(e.title)}</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div>
   <div class="note">วันเดิม <b>${thDate(e.start)}</b>${L?' · กบ.06 ที่จองคู่จะย้ายไปด้วย':''} · แตะวันสีเขียว</div>
   <div class="mvg">${['อา','จ','อ','พ','พฤ','ศ','ส'].map(x=>`<i>${x}</i>`).join('')}${'<span></span>'.repeat(first)}${days.map(d=>{const f=free.includes(d),cur=d===e.start;return `<button ${f?'':'disabled'} class="${cur?'cur':f?'fr':''}" onclick="bkMoveGo('${id}','${d}')">${+d.slice(8)}</button>`}).join('')}</div>
   ${free.length?'':'<p class="note">ไม่มีวันว่างในเดือนนี้</p>'}
   <div class="row" style="margin-top:10px"><button class="btn" onclick="bkMine('${id}')">← กลับ</button></div>`)}
function bkMoveGo(id,d){const e=EV.find(x=>x.id===id);
  openSheet(`<h3 style="margin-top:0">ยืนยันเปลี่ยนวัน</h3><p style="font-size:16px">${uTag(e.unit)} ${esc(e.title)}<br>${sd(e.start)} → <b style="color:#15803d">${thDate(d)}</b></p>
   <div class="row" style="gap:8px"><button class="btn" style="flex:1;justify-content:center" onclick="bkMove('${id}')">← เลือกใหม่</button><button class="btn pri" style="flex:1;justify-content:center" onclick="closeSheet();act('bkMove',{id:'${id}',to:'${d}'},'เปลี่ยนวันแล้ว')">ยืนยัน</button></div>`)}

(function(){const st=document.createElement('style');st.textContent=`
.pkr.pke{cursor:pointer}.pkr.pke:hover{background:#fdf4fa}.pkr .ed{font-size:12px;color:#7a0e5e;font-weight:700;margin-left:4px;white-space:nowrap}
.bkmine{padding:10px 12px}.bkr{display:flex;gap:10px;align-items:center;padding:8px 6px;border-top:1px solid var(--line,#e5e7eb);cursor:pointer;border-radius:8px}.bkr:hover{background:#fdf4fa}
.bkd{display:flex;flex-direction:column;align-items:center;min-width:40px;font-size:12px;color:#64748b}.bkd b{font-size:20px;color:#111;line-height:1}.bkb{font-size:15px;white-space:nowrap}
.bkact{display:grid;gap:8px}.bkact button{display:grid;grid-template-columns:36px 1fr;grid-template-rows:auto auto;column-gap:8px;text-align:left;border:1.5px solid var(--line,#e5e7eb);background:#fff;border-radius:12px;padding:12px;font:inherit;cursor:pointer}
.bkact button span{grid-row:1/3;font-size:24px;align-self:center}.bkact button small{color:#64748b}.bkact button.del b{color:#b91c1c}.bkact button.del:not(:disabled):hover{border-color:#b91c1c}.bkact button:disabled{opacity:.55;cursor:not-allowed}.bkact button:not(:disabled):hover{border-color:#7a0e5e}
.crw .crx{border-style:dashed!important;color:#7a0e5e;font-weight:700}.crb{border:1px solid var(--line,#e5e7eb);border-radius:12px;padding:10px;margin-top:8px;background:#fafafa}.crl{font-size:13px;color:#64748b;margin:4px 0;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.crl .q{border:1px solid var(--line,#e5e7eb);background:#fff;border-radius:999px;padding:2px 10px;font:inherit;font-size:12.5px;cursor:pointer}.crg{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.crg button{border:1.5px solid var(--line,#e5e7eb);background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:14px;cursor:pointer}
.crg button.on{background:var(--c,#7a0e5e);border-color:var(--c,#7a0e5e);color:#fff;font-weight:700}.crpv{font-size:14px;margin-top:4px}.crpv b{color:#7a0e5e}
.mvg{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:10px}.mvg i{font-style:normal;text-align:center;font-size:12px;color:#64748b}
.mvg button{aspect-ratio:1.3;border:1px solid var(--line,#e5e7eb);background:#f8fafc;border-radius:8px;font:inherit;font-size:15px;color:#94a3b8}
.mvg button.fr{background:#dcfce7;border-color:#86efac;color:#14532d;font-weight:700;cursor:pointer}.mvg button.cur{background:#7a0e5e;color:#fff;border-color:#7a0e5e}`;document.head.appendChild(st)})();
