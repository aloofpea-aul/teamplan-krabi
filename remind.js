// ===== แลกวัน (ใช้ระบบคำขอเปลี่ยนแผนเดิม) + เตือนกำหนดส่งหนังสือ (นับวันทำการ) =====
// วันทำการ = จ.–ศ. ที่ไม่ใช่วันหยุดในปฏิทิน
const isWD=d=>![0,6].includes(dow(d))&&!EV.some(e=>e.type==='H'&&e.start<=d&&(e.end||e.start)>=d);
function addWD(d,n){let x=d,s=n<0?-1:1,k=Math.abs(n);while(k>0){x=addD(x,s);if(isWD(x))k--}return x}
function wdBetween(a,b){if(a===b)return 0;const s=a<b?1:-1;let x=a,n=0;while(x!==b){x=addD(x,s);if(isWD(x))n+=s}return n}
const RM_INV=5,RM_WAGE=3;
function dueTxt(due){const n=wdBetween(TODAY,due);return n<0?`เลยกำหนด ${-n} วันทำการ`:n===0?'ครบกำหนดวันนี้':`อีก ${n} วันทำการ`}
const dueLv=(due,hot)=>{const n=wdBetween(TODAY,due);return n<=hot?'hot':n<=hot+3?'warn':'ok'};
const invSent=e=>attInfo(e).inv.length>0||(window.faxOf&&e.unit==='อล'&&!!faxOf(e.id));
const swCan=e=>e.type==='O'&&e.start===e.end&&e.start>TODAY&&(isCo()||(S.me.unit===e.unit&&rank()>=1.5));
const swPend=e=>HLR().find(r=>(r.evA===e.id||r.evB===e.id)&&/^wait/.test(r.st));

// ---------- รายการต้องทำ: แทนที่ "แนบหนังสือเชิญ" / "ส่งค่าแรง" ด้วยแบบมีกำหนดส่ง ----------
const _tdAll=todosAll;
todosAll=function(u){const out=_tdAll(u).filter(x=>!/^(inv|wage):/.test(x.k));
  EV.filter(e=>e.type==='O'&&e.unit===u&&e.start>TODAY&&e.start<=addD(TODAY,45)&&!invSent(e)).forEach(e=>{const due=addWD(e.start,-RM_INV);
    const fx=u==='อล'&&window.faxOpen?`<button class="btn pri" onclick="faxOpen('${e.id}')">📠 ทำโทรสาร</button>`:'';
    out.push({k:'inv:'+e.id,lv:dueLv(due,1),ic:'✉️',due,t:`ส่งหนังสือขอทีม (ก่อน ${RM_INV} วันทำการ)`,s:`ดับไฟ ${sd(e.start)} · ${esc(e.title)}<br><b class="due ${dueLv(due,1)}">⏰ ส่งภายใน ${sd(due)} · ${dueTxt(due)}</b>`,
      b:fx+`<label class="btn ${fx?'':'pri'}">แนบไฟล์<input type="file" multiple hidden onchange="attUp('${e.id}','inv',this,'${e.start}')"></label>`})});
  EV.filter(e=>e.type==='O'&&e.unit===u&&(e.end||e.start)<=TODAY&&e.start>=addD(TODAY,-60)&&!attInfo(e).done).forEach(e=>{const a=attInfo(e),due=addWD(e.end||e.start,RM_WAGE);
    out.push({k:'wage:'+e.id,lv:dueLv(due,0),ic:'💰',due,t:`ส่งหนังสือค่าแรง (หลังเสร็จ ${RM_WAGE} วันทำการ)`,s:`งาน ${sd(e.start)} · ส่งแล้ว ${a.cov.length}/${a.need.length} หน่วย<br><b class="due ${dueLv(due,0)}">⏰ ส่งภายใน ${sd(due)} · ${dueTxt(due)}</b>`,
      b:`<button class="btn pri" onclick="dayClick('${e.start}')">แนบไฟล์</button>`})});
  HLR().filter(r=>r.st==='wait_peer'&&r.to===u).forEach(r=>out.push({k:'peer:'+r.id,lv:'hot',ic:'🔄',t:`${r.unit}. ขอแลกวันดับไฟกับหน่วยคุณ`,s:`${sd(r.dateA)} (${r.unit}.) ⇄ ${sd(r.dateB)} (ของคุณ) · ${esc(r.reason||'')}`,
    b:`<button class="btn pri" onclick="act('hlPeer',{id:'${r.id}',ok:true},'ยินยอมแล้ว · รอแอดมินอนุมัติ')">✅ ยินยอม</button><button class="btn" onclick="act('hlPeer',{id:'${r.id}',ok:false},'แจ้งไม่ยินยอมแล้ว')">ไม่ยินยอม</button>`}));
  HLR().filter(r=>r.st==='approved'&&r.unit===u&&(r.apAt||'')>=new Date(Date.now()-14*864e5).toISOString()).forEach(r=>out.push({k:'hlp:'+r.id,lv:'warn',ic:'🖨',t:'อนุมัติแล้ว · พิมพ์หนังสือเปลี่ยนแผน',s:hlDesc(r).replace(/<[^>]+>/g,''),
    b:`<button class="btn pri" onclick="HLP='${r.id}';go('hlp')">🖨 พิมพ์หนังสือ</button>`}));
  const o={hot:0,warn:1,bad:1,ok:2};return out.sort((a,b)=>(o[a.lv]??1)-(o[b.lv]??1)||String(a.due||'').localeCompare(String(b.due||'')))};

// ---------- หน้าจอแลกวัน ----------
let SW={};
function swOpen(evId){const a=EV.find(e=>e.id===evId);if(!a)return;if(SW.a!==evId)SW={a:evId,b:'',why:''};
  const ym=a.start.slice(0,7),aL=EV.find(e=>e.type==='L'&&e.ofOut===a.id);
  const C=EV.filter(e=>e.type==='O'&&e.start===e.end&&e.unit!==a.unit&&U[e.unit]&&e.start.startsWith(ym)&&e.start>TODAY&&!swPend(e)).sort((p,q)=>p.start<q.start?-1:1);
  const b=C.find(e=>e.id===SW.b);
  const chips=['งานแก้ไฟฟ้าขัดข้องเร่งด่วน','ติดภารกิจ/ประชุมสำคัญ','พัสดุ/อุปกรณ์ยังไม่พร้อม','รอประสานผู้ใช้ไฟรายใหญ่','สภาพอากาศไม่เอื้ออำนวย'];
  openSheet(`<div class="row"><h3 class="sp" style="margin:0">🔄 แลกวันดับไฟ</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div>
  <div class="swst"><span class="on">① เลือกวันที่จะแลก</span><span>② ${b?b.unit+'.':'หน่วยคู่'} ยินยอม</span><span>③ แอดมินอนุมัติ</span><span>④ ปฏิทินสลับให้ + พิมพ์หนังสือ</span></div>
  <div class="swme">${uTag(a.unit)}<div class="sp"><div class="note">วันของ${a.unit===S.me.unit?'หน่วยคุณ':' '+a.unit+'.'}</div><b>${thDate(a.start)}</b><div class="note">${esc(a.title)}</div></div></div>
  <div class="note" style="margin:10px 0 6px">แตะเลือกวันของหน่วยอื่นที่จะแลกด้วย (เดือนเดียวกัน)</div>
  ${C.length?`<div class="swl">${C.map(e=>`<button class="swc ${e.id===SW.b?'on':''}" onclick="SW.b='${e.id}';SW.why=document.getElementById('swR').value;swOpen('${a.id}')"><span class="swd"><b>${parse(e.start).getUTCDate()}</b>${TMS[parse(e.start).getUTCMonth()]}</span><span class="sp" style="text-align:left">${uTag(e.unit)} <span class="note">${['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'][dow(e.start)]}</span><div>${esc(e.title)}</div></span>${e.id===SW.b?'<span class="ck">✓</span>':''}</button>`).join('')}</div>`
   :`<p class="note">ไม่มีวันดับไฟของหน่วยอื่นในเดือนนี้ที่แลกได้ · <a href="#" onclick="hlForm('${a.id}','move','O');return false">ย้ายไปวันว่างแทน</a></p>`}
  ${b?`<div class="swres"><b>ผลหลังแลก</b><div>${uTag(a.unit,1)} ${sd(a.start)} → <b>${sd(b.start)}</b></div><div>${uTag(b.unit,1)} ${sd(b.start)} → <b>${sd(a.start)}</b></div></div>`:''}
  ${aL?`<label class="row" style="margin:8px 0;gap:8px"><input type="checkbox" id="swW" checked style="width:18px;height:18px"> ย้าย กบ.06 ที่จองคู่กับงานนี้ไปด้วย</label>`:''}
  <label class="f" style="margin-top:8px"><span>เหตุผล (พิมพ์ลงในหนังสือ)</span><textarea id="swR" rows="2" placeholder="แตะตัวเลือกด้านล่าง หรือพิมพ์เอง">${esc(SW.why||'')}</textarea></label>
  <div class="swch">${chips.map(c=>`<button onclick="const t=document.getElementById('swR');t.value=t.value?t.value+' '+'${c}':'${c}';t.focus()">${c}</button>`).join('')}</div>
  <div class="row" style="margin-top:12px"><a href="#" class="note" onclick="hlForm('${a.id}','move','O');return false">📅 ย้ายไปวันว่าง / ยกเลิก</a><span class="sp"></span><button class="btn pri" ${b?'':'disabled'} onclick="swSend()">ส่งคำขอแลกวัน</button></div>`)}
async function swSend(){const a=EV.find(e=>e.id===SW.a),b=EV.find(e=>e.id===SW.b);const reason=document.getElementById('swR').value.trim();
  if(!b)return toast('เลือกวันที่จะแลกก่อน');if(!reason)return toast('ใส่เหตุผลสั้นๆ (ใช้พิมพ์ในหนังสือ)');
  const p={unit:a.unit,evA:a.id,kind:'swap',reason,type:'O',withHl:!!document.getElementById('swW')?.checked,evB:b.id,to:b.unit};
  closeSheet();SW={};await act('hlReq',p,`ส่งคำขอแล้ว · แจ้ง ${b.unit}. ให้ยินยอม`)}
// สถานะคำขอบนการ์ดงาน
function swStat(r){const st=['wait_peer','wait_admin','approved'];const i=st.indexOf(r.st);
  return `<div class="swst sm">${['ส่งคำขอ',(r.to||'')+'. ยินยอม','แอดมินอนุมัติ','สลับแล้ว'].map((t,j)=>`<span class="${j<=i+ (r.st==='approved'?1:0)?'on':''}">${t}</span>`).join('')}</div>`}

// ---------- ปุ่มในป๊อปอัปวัน ----------
const _dcRm=dayClick;
dayClick=function(d){_dcRm(d);if(TAB==='book')return;
  evOn(d).filter(e=>e.type==='O').forEach(e=>{const box=document.getElementById('it_'+e.id);if(!box)return;const ft=box.querySelector('.ft');if(!ft)return;
    [...ft.querySelectorAll('button')].filter(x=>/hlForm\(/.test(x.getAttribute('onclick')||'')).forEach(x=>x.remove());
    [...ft.querySelectorAll('.note')].filter(x=>/คำขอเปลี่ยน/.test(x.textContent)).forEach(x=>x.remove());
    const pd=swPend(e),ap=HLR().find(r=>r.st==='approved'&&(r.evA===e.id||r.evB===e.id)&&(r.apAt||'')>=new Date(Date.now()-14*864e5).toISOString());
    if(pd){box.querySelector('.dzh')?.insertAdjacentHTML('afterend',`<div class="swbox">🔄 <b>${pd.kind==='swap'?'ขอแลกวัน':'ขอเปลี่ยนแผน'}</b> ${hlDesc(pd)}${swStat(pd)}${pd.st==='wait_peer'&&(isCo()||S.me.unit===pd.to)?`<div class="row" style="gap:6px;margin-top:6px"><button class="btn pri" onclick="act('hlPeer',{id:'${pd.id}',ok:true},'ยินยอมแล้ว')">✅ ยินยอม</button><button class="btn" onclick="act('hlPeer',{id:'${pd.id}',ok:false},'แจ้งไม่ยินยอมแล้ว')">ไม่ยินยอม</button></div>`:''}${pd.st==='wait_admin'&&isCo()?`<div class="row" style="gap:6px;margin-top:6px"><button class="btn pri" onclick="act('hlDecide',{id:'${pd.id}',ok:true},'อนุมัติแล้ว · ปฏิทินอัปเดตแล้ว')">👑 อนุมัติ</button><button class="btn" onclick="act('hlDecide',{id:'${pd.id}',ok:false},'ไม่อนุมัติแล้ว')">ไม่อนุมัติ</button></div>`:''}</div>`)}
    else if(ap&&(isCo()||S.me.unit===ap.unit))box.querySelector('.dzh')?.insertAdjacentHTML('afterend',`<div class="swbox ok">✅ ${hlDesc(ap)} · อนุมัติแล้ว <button class="btn pri" style="margin-left:6px" onclick="HLP='${ap.id}';closeSheet();go('hlp')">🖨 พิมพ์หนังสือ</button></div>`);
    else if(swCan(e))ft.insertAdjacentHTML('afterbegin',`<button class="lnk sw" onclick="swOpen('${e.id}')">🔄 แลกวัน</button>`);
    // แถบกำหนดส่ง
    const mine=isCo()||S.me.unit===e.unit;if(!mine)return;
    if(e.start>TODAY&&!invSent(e)){const due=addWD(e.start,-RM_INV);box.querySelector('.dzh')?.insertAdjacentHTML('beforeend',`<div class="due ${dueLv(due,1)}" style="margin-top:4px">⏰ ส่งหนังสือขอทีมภายใน ${sd(due)} · ${dueTxt(due)}</div>`)}
    else if((e.end||e.start)<=TODAY&&!attInfo(e).done){const due=addWD(e.end||e.start,RM_WAGE);box.querySelector('.dzh')?.insertAdjacentHTML('beforeend',`<div class="due ${dueLv(due,0)}" style="margin-top:4px">⏰ ส่งหนังสือค่าแรงภายใน ${sd(due)} · ${dueTxt(due)}</div>`)}
  })};

(function(){const st=document.createElement('style');st.textContent=`
.due{font-size:12.5px;font-weight:700;border-radius:8px;padding:2px 8px;display:inline-block}.due.hot{background:#fee2e2;color:#b91c1c}.due.warn{background:#fef3c7;color:#92400e}.due.ok{background:#e0f2fe;color:#075985}
.swst{display:flex;gap:4px;margin:8px 0;flex-wrap:wrap}.swst span{flex:1;min-width:90px;text-align:center;font-size:12px;padding:5px 4px;border-radius:8px;background:#f1f5f9;color:#64748b}.swst span.on{background:#7a0e5e;color:#fff;font-weight:700}
.swst.sm span{min-width:60px;font-size:11px;padding:3px 2px}.swst.sm span.on{background:#15803d}
.swme{display:flex;gap:10px;align-items:center;border:2px solid #7a0e5e;border-radius:12px;padding:10px 12px;background:#fdf4fa}
.swl{display:grid;gap:6px;max-height:42vh;overflow:auto}.swc{display:flex;gap:10px;align-items:center;border:1.5px solid var(--line,#e5e7eb);border-radius:12px;padding:8px 10px;background:#fff;cursor:pointer;font:inherit;text-align:left}
.swc.on{border-color:#15803d;background:#f0fdf4;box-shadow:0 0 0 2px #bbf7d0}.swd{display:flex;flex-direction:column;align-items:center;min-width:46px;font-size:12px;color:#64748b}.swd b{font-size:22px;color:#111;line-height:1}
.ck{font-size:20px;color:#15803d;font-weight:800}.swres{margin-top:10px;padding:10px 12px;border-radius:12px;background:#f0fdf4;border:1px solid #bbf7d0;display:grid;gap:4px}
.swch{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.swch button{border:1px solid var(--line,#e5e7eb);background:#fff;border-radius:999px;padding:5px 10px;font:inherit;font-size:13px;cursor:pointer}
.swbox{margin:6px 0;padding:8px 10px;border-radius:10px;background:#fffbeb;border:1px solid #fde68a;font-size:14px}.swbox.ok{background:#f0fdf4;border-color:#bbf7d0}
.lnk.sw{color:#7a0e5e;font-weight:800}`;document.head.appendChild(st)})();
