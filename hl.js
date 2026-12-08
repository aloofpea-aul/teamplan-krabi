// ===== ขอ กบ.06 (งานฮอตไลน์) แยกจากวันดับไฟ =====
const HL_K=['ล้างลูกถ้วย','เปลี่ยนอุปกรณ์ (live line)','ตัดต่อสาย/ย้ายแนว','ตรวจซ่อม'];
const hlUnitE=e=>{const m=e&&e.type==='L'&&/^ช่วยงาน (.+)\.$/.exec(e.title||'');return m&&U[m[1]]?m[1]:''};
const hlInfoE=e=>{try{return JSON.parse(e.info||'{}')}catch(x){return {}}};
const hlSolo=e=>e.type==='L'&&!e.ofOut&&!!hlUnitE(e);
const hlCanMod=e=>hlSolo(e)&&(isCo()||(S.me.unit===hlUnitE(e)&&rank()>=2));
const hlLock=e=>{const c=(S.rounds&&S.rounds[e.start.slice(0,7)])||{};return !isCo()&&c.status==='published'};
const hlLastC=u=>{try{return localStorage.getItem('tp_hlc_'+u)||''}catch(x){return ''}};
function hlFields(f,u){f=f||{};const k=f.k||HL_K[0];
  return `<div class="f"><label>งาน / สถานที่ที่ กบ.06 ไปช่วย</label><input id="hS" value="${esc(f.s||'')}" placeholder="เช่น ล้างลูกถ้วย ฟีดเดอร์ ALA F2 บ้านแหลมสัก"></div>
  <div class="f"><label>ช่วงเวลา</label><input id="hTm" value="${esc(f.tm||'08.30–16.00 น.')}"></div>
  <div class="f"><label>ประเภทงานฮอตไลน์</label><input type="hidden" id="hK" value="${esc(k)}"><div class="hlk">${HL_K.concat(['อื่นๆ']).map(x=>`<button type="button" class="${x===k||(x==='อื่นๆ'&&!HL_K.includes(k))?'on':''}" onclick="hlK(this,'${x}')">${x}</button>`).join('')}</div>
   <input id="hKo" placeholder="ระบุประเภทงาน" value="${HL_K.includes(k)?'':esc(k)}" style="margin-top:6px;${HL_K.includes(k)?'display:none':''}" oninput="document.getElementById('hK').value=this.value"></div>
  <div class="f"><label>ผู้ประสานงานหน้างาน</label><input id="hC" value="${esc(f.c!==undefined?f.c:hlLastC(u))}" placeholder="ชื่อ เบอร์โทร"></div>
  <div class="f"><label>แนบรูป / แผนที่หน้างาน</label><input type="file" id="hP" accept="image/*" multiple></div>`}
function hlK(b,x){b.parentNode.querySelectorAll('button').forEach(z=>z.classList.toggle('on',z===b));const o=document.getElementById('hKo');
  if(x==='อื่นๆ'){o.style.display='';o.focus();document.getElementById('hK').value=o.value}else{o.style.display='none';document.getElementById('hK').value=x}}
async function hlRead(u){const g=id=>(document.getElementById(id)?.value||'').trim();const info={k:g('hK'),s:g('hS'),tm:g('hTm'),c:g('hC')};
  try{if(info.c)localStorage.setItem('tp_hlc_'+u,info.c)}catch(x){}return {info,photos:await filesToData(document.getElementById('hP'))}}
function hlOthers(d,u){const o=evOn(d).filter(e=>e.type==='O'&&e.unit!==u);
  return o.length?`<div class="hlw">📌 วันนี้มีดับไฟระดมทีมของ ${o.map(e=>uTag(e.unit,1)+' '+esc(e.title)).join(', ')} อยู่แล้ว<br>กบ.06 จะไปช่วย <b>${u}.</b> ตามงานด้านล่าง — <u>ไม่ได้ไปงานดับไฟของ ${o.map(e=>e.unit+'.').join(', ')}</u></div>`:''}

// ---------- หน้าเลือกวัน: แท็บ ⚡ ขอ กบ.06 เป็นฟอร์มเต็ม ----------
const _bkcH=bookClick;
bookClick=function(d){_bkcH(d);const box=document.getElementById('bHL');if(!box||box.dataset.hl)return;box.dataset.hl=1;
  const tb=document.getElementById('bm_hl');if(tb)tb.innerHTML='⚡ ขอ กบ.06 (งานฮอตไลน์)';
  box.classList.remove('note');box.innerHTML=hlOthers(d,ME)+hlFields({},ME)+`<div class="note" style="margin:6px 0">${box.innerHTML}</div>`;
  const h=document.getElementById('bH');if(h&&h.parentNode){const t=[...h.parentNode.childNodes].find(n=>n.nodeType===3&&/ขอฮอตไลน์/.test(n.textContent));if(t)t.textContent=' ⚡ ขอ กบ.06 มาช่วยงานดับไฟนี้ '}};
const _spH=savePick;
savePick=async function(d){if(BKM!=='hl')return _spH(d);const r=await hlRead(ME);
  if(!r.info.s)return toast('ใส่งาน/สถานที่ที่ กบ.06 ไปช่วย');
  PICK.push({date:d,hlOnly:true,title:'กบ.06 ช่วยงาน '+ME+'. · '+r.info.s,crew:'',hl:false,info:r.info,photos:r.photos});closeSheet();vBook()};
const _aspH=adminSavePick;
adminSavePick=async function(d){if(BKM!=='hl')return _aspH(d);const r=await hlRead(ME);if(!r.info.s)return toast('ใส่งาน/สถานที่ที่ กบ.06 ไปช่วย');
  closeSheet();try{await api('adminPick',{unit:ME,item:{date:d,hlOnly:true,info:r.info,photos:r.photos}});toast('ลง กบ.06 ช่วยงาน '+ME+'. แล้ว');await reload(true)}catch(e){toast('⚠ '+e.message,4500)}};

// ---------- จอง กบ.06 นอกคิว (หลังทุกหน่วยเลือกครบ) + รายการ กบ.06 ของหน่วย ----------
function hlFreeDays(ym,skip){return monthDays(ym).filter(d=>d>TODAY&&!evOn(d).some(e=>(e.type==='L'&&e.id!==skip)||e.type==='H'))}
function hlLeftOf(u,ym){const c=(S.rounds&&S.rounds[ym])||{hlQuota:{}};return (+(c.hlQuota&&c.hlQuota[u])||0)-hlUsed(u,ym)}
function hlGrid(ym,free,cur,fn){const first=parse(ym+'-01').getUTCDay();
  return `<div class="mvg">${['อา','จ','อ','พ','พฤ','ศ','ส'].map(x=>`<i>${x}</i>`).join('')}${'<span></span>'.repeat(first)}${monthDays(ym).map(d=>{const f=free.includes(d);const o=evOn(d).some(e=>e.type==='O');
    return `<button ${f?'':'disabled'} class="${d===cur?'cur':f?'fr':''}" onclick="${fn}('${d}')">${+d.slice(8)}${o&&f?'<small>🔴</small>':''}</button>`}).join('')}</div><div class="note" style="margin-top:4px">🟩 กบ.06 ว่าง · 🔴 = วันนั้นมีดับไฟของหน่วยอื่น (จองได้ แต่ กบ.06 จะไม่ได้ไปงานนั้น)</div>`}
let HLB={};
function hlBookOpen(){const ym=S.active;HLB={u:ME};
  openSheet(`<div class="row"><h3 class="sp" style="margin:0">⚡ จอง กบ.06 · ${mName(ym)}</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div>
   <div class="note">ให้ ${uTag(ME,1)} · เหลือสิทธิ์ ${isCo()?'(แอดมินไม่จำกัด)':Math.max(0,hlLeftOf(ME,ym))+' วัน'} · แตะวันที่ กบ.06 ว่าง</div>${hlGrid(ym,hlFreeDays(ym),'','hlBookDay')}`)}
function hlBookDay(d){HLB.d=d;openSheet(`<div class="row"><h3 class="sp" style="margin:0">⚡ ขอ กบ.06 · ${thDate(d)}</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div>
   ${hlOthers(d,HLB.u)}${hlFields({},HLB.u)}
   <div class="row" style="margin-top:10px"><button class="btn" onclick="hlBookOpen()">← เลือกวันใหม่</button><span class="sp"></span><button class="btn hlb" onclick="hlBookGo()">⚡ จอง กบ.06 วันนี้</button></div>`)}
async function hlBookGo(){const r=await hlRead(HLB.u);if(!r.info.s)return toast('ใส่งาน/สถานที่ที่ กบ.06 ไปช่วย');closeSheet();
  await act('hlBook',{unit:HLB.u,item:Object.assign({date:HLB.d},r)},'จอง กบ.06 แล้ว')}
function hlMine(id){const e=EV.find(x=>x.id===id);if(!e)return;const f=hlInfoE(e),u=hlUnitE(e),lk=hlLock(e);
  openSheet(`<div class="row"><h3 class="sp" style="margin:0">⚡ กบ.06 · ${thDate(e.start)}</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div>
   <div class="hlcard">ช่วย ${uTag(u,1)} <b>${esc(f.s||'(ยังไม่ระบุงาน)')}</b><div class="note">${esc([f.k,f.tm,f.c?'ผู้ประสานงาน '+f.c:''].filter(Boolean).join(' · '))}</div></div>
   <div class="bkact" style="margin-top:10px"><button onclick="hlEditOpen('${id}')"><span>✏️</span><b>แก้รายละเอียด</b><small>งาน · เวลา · ประเภท · ผู้ประสานงาน · รูป</small></button>
   <button ${lk?'disabled':''} onclick="hlMoveOpen('${id}')"><span>📅</span><b>ย้ายวัน</b><small>${lk?'ประกาศแผนแล้ว — ใช้ขอเปลี่ยนแผน':'ไปวันที่ กบ.06 ว่าง ในเดือนนี้'}</small></button>
   <button class="del" ${lk?'disabled':''} onclick="hlDelAsk('${id}')"><span>🗑</span><b>ยกเลิก กบ.06 วันนี้</b><small>${lk?'ประกาศแผนแล้ว — ใช้ขอเปลี่ยนแผน':'คืนสิทธิ์ กบ.06 ให้หน่วย'}</small></button></div>`)}
function hlEditOpen(id){const e=EV.find(x=>x.id===id);const u=hlUnitE(e);
  openSheet(`<div class="row"><h3 class="sp" style="margin:0">✏️ แก้งาน กบ.06 · ${sd(e.start)}</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div>
   ${hlOthers(e.start,u)}${hlFields(hlInfoE(e),u)}
   <div class="row" style="margin-top:10px"><button class="btn" onclick="hlMine('${id}')">← กลับ</button><span class="sp"></span><button class="btn pri" onclick="hlEditGo('${id}')">💾 บันทึก</button></div>`)}
async function hlEditGo(id){const e=EV.find(x=>x.id===id);const r=await hlRead(hlUnitE(e));if(!r.info.s)return toast('ใส่งาน/สถานที่');closeSheet();await act('hlMod',{id,op:'edit',item:r},'บันทึกแล้ว')}
let HLM='';
function hlMoveOpen(id){HLM=id;const e=EV.find(x=>x.id===id);const ym=e.start.slice(0,7);
  openSheet(`<div class="row"><h3 class="sp" style="margin:0">📅 ย้าย กบ.06 · ${esc(hlInfoE(e).s||'')}</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div>
   <div class="note">วันเดิม <b>${thDate(e.start)}</b></div>${hlGrid(ym,hlFreeDays(ym,id).filter(d=>d!==e.start),e.start,'hlMoveDay')}
   <div class="row" style="margin-top:10px"><button class="btn" onclick="hlMine('${id}')">← กลับ</button></div>`)}
function hlMoveDay(d){const e=EV.find(x=>x.id===HLM);
  openSheet(`<h3 style="margin-top:0">ยืนยันย้าย กบ.06</h3><p style="font-size:16px">${esc(hlInfoE(e).s||e.title)}<br>${sd(e.start)} → <b style="color:#15803d">${thDate(d)}</b></p>${hlOthers(d,hlUnitE(e))}
   <div class="row" style="gap:8px;margin-top:8px"><button class="btn" style="flex:1;justify-content:center" onclick="hlMoveOpen('${HLM}')">← เลือกใหม่</button><button class="btn pri" style="flex:1;justify-content:center" onclick="closeSheet();act('hlMod',{id:'${HLM}',op:'move',to:'${d}'},'ย้าย กบ.06 แล้ว')">ยืนยัน</button></div>`)}
function hlDelAsk(id){const e=EV.find(x=>x.id===id);
  openSheet(`<h3 style="margin-top:0;color:#b91c1c">🗑 ยกเลิก กบ.06 วันนี้?</h3><p style="font-size:16px">${uTag(hlUnitE(e),1)} ${esc(hlInfoE(e).s||e.title)}<br><b>${thDate(e.start)}</b></p>
   <div class="row" style="gap:8px"><button class="btn" style="flex:1;justify-content:center" onclick="hlMine('${id}')">ไม่ยกเลิก</button><button class="btn pri" style="flex:1;justify-content:center;background:#b91c1c;border-color:#b91c1c" onclick="closeSheet();act('hlMod',{id:'${id}',op:'del'},'ยกเลิก กบ.06 แล้ว')">ยืนยันยกเลิก</button></div>`)}
// การ์ดในหน้าเลือกวัน
const _bmbH=bkMineBox;
bkMineBox=function(){_bmbH();const c=CFG();if(!c||c.status==='setup')return;const ym=S.active;
  const L=EV.filter(e=>hlSolo(e)&&e.start.startsWith(ym)&&(isCo()||hlUnitE(e)===ME)).sort((a,b)=>a.start<b.start?-1:1);
  const canBook=(isCo()||(c.status==='swap'&&S.me.unit===ME&&rank()>=2))&&(isCo()||hlLeftOf(ME,ym)>0);
  if(!L.length&&!canBook)return;
  const html=`<div class="card hlmine"><div class="row"><b>⚡ กบ.06 ${isCo()?'ทุกหน่วย':'ของ '+ME+'.'} · ${mName(ym)}</b><span class="sp"></span>${canBook?`<button class="btn hlb" onclick="hlBookOpen()">+ จอง กบ.06</button>`:''}</div>
   ${L.map(e=>{const f=hlInfoE(e);return `<div class="bkr" onclick="hlMine('${e.id}')"><span class="bkd"><b>${parse(e.start).getUTCDate()}</b>${TMS[parse(e.start).getUTCMonth()]}</span><span class="sp"><div>${isCo()?uTag(hlUnitE(e),1)+' ':''}${esc(f.s||'(ยังไม่ระบุงาน — แตะเพื่อใส่)')}</div><div class="note">${esc([f.k,f.tm].filter(Boolean).join(' · '))}</div></span><span class="bkb">✏️</span></div>`}).join('')}
   ${!L.length?'<div class="note">ยังไม่ได้จอง กบ.06 แยก · กด “+ จอง กบ.06” เลือกวันที่ กบ.06 ว่าง</div>':''}</div>`;
  const m=document.querySelector('.bkmine');if(m)m.insertAdjacentHTML('afterend',html);else{const side=document.querySelector('.la');if(side)side.insertAdjacentHTML('afterbegin',html);else document.querySelector('#view .tstrip')?.insertAdjacentHTML('afterend',html)}};

// ---------- ป๊อปอัปวันในปฏิทิน ----------
const _dcH=dayClick;
dayClick=function(d){_dcH(d);if(TAB==='book')return;const ev=evOn(d);
  ev.filter(hlSolo).forEach(e=>{const box=document.getElementById('it_'+e.id);if(!box)return;const f=hlInfoE(e),u=hlUnitE(e);
    const t=box.querySelector('.evt');if(t)t.innerHTML=`ไปช่วย ${uTag(u,1)} <b>${esc(f.s||'')}</b>`;
    const n=box.querySelector('.note');if(n)n.textContent=[f.k,f.tm,f.c?'ผู้ประสานงาน '+f.c:''].filter(Boolean).join(' · ');
    const o=ev.filter(x=>x.type==='O'&&x.unit!==u);if(o.length)t?.insertAdjacentHTML('afterend',`<div class="hlw sm">ไม่ได้ไปงานดับไฟของ ${o.map(x=>x.unit+'.').join(', ')} วันนี้</div>`);
    if(hlCanMod(e))box.insertAdjacentHTML('beforeend',`<div class="row" style="gap:12px;margin-top:6px"><button class="btn" style="color:#7a0e5e;font-weight:800;font-size:14px" onclick="hlMine('${e.id}')">✏️ แก้ไข / ย้าย / ยกเลิก</button></div>`)});
  const L=ev.find(hlSolo);
  if(L)ev.filter(x=>x.type==='O'&&!x.hl&&x.unit!==hlUnitE(L)).forEach(o=>document.querySelector('#it_'+o.id+' .dzh')?.insertAdjacentHTML('beforeend',`<div class="note" style="margin-top:4px">⚡ กบ.06 วันนี้ไปช่วย ${hlUnitE(L)}. — ไม่ได้มางานนี้</div>`))};

(function(){const st=document.createElement('style');st.textContent=`
.hlk{display:flex;flex-wrap:wrap;gap:6px}.hlk button{border:1.5px solid var(--line,#e5e7eb);background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:14px;cursor:pointer}.hlk button.on{background:#f59e0b;border-color:#f59e0b;color:#111;font-weight:700}
.hlw{background:#fef3c7;border-radius:10px;padding:8px 10px;font-size:13.5px;color:#92400e;margin:4px 0 8px}.hlw.sm{font-size:12.5px;padding:3px 8px;margin:4px 0;display:inline-block}
.btn.hlb{background:#f59e0b;border-color:#f59e0b;color:#111;font-weight:800}.hlcard{border-left:6px solid #f59e0b;background:#fffbeb;border-radius:10px;padding:10px 12px;margin-top:6px}
.hlmine{padding:10px 12px;border-left:5px solid #f59e0b}.mvg button small{font-size:9px;display:block;line-height:1}
#bm_hl.on{background:#f59e0b!important;color:#111!important}`;document.head.appendChild(st)})();
