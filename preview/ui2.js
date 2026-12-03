// ===== หน้าตาใหม่ (ตัวอย่าง) — โหลดต่อจาก app.js แล้วแทนที่ฟังก์ชันหน้าจอ =====
let CF={mine:false,hl:false,up:false};
const myU=()=>isCo()?ME:S.me.unit;
const wide=()=>innerWidth>=900;
const mName=ym=>{const[y,m]=ym.split('-').map(Number);return TM[m-1]+' '+(y+543)};
const sd=s=>{const d=parse(s);return `${TDS[d.getUTCDay()]}. ${d.getUTCDate()} ${TMS[d.getUTCMonth()]}`};
const wkStart=d=>addD(d,-((dow(d)+6)%7));
const uTag=(id,sm)=>id&&U[id]?`<span class="u2${sm?' sm':''}" style="background:${U[id].c}">${id}.</span>`:'';

// สถานะเอกสารของงานดับไฟ เป็นคำธรรมดา
function stOf(e){const a=attInfo(e);
  if(e.start>TODAY)return a.inv.length?{t:'✓ เชิญแล้ว',c:'ok'}:{t:'ขาดหนังสือเชิญ',c:'bad'};
  if(a.done)return {t:'✓ ครบ',c:'ok'};
  return {t:`ค่าแรง ${a.cov.length}/${a.need.length}`,c:'warn'}}
const stTag=e=>{const s=stOf(e);return `<span class="st2 ${s.c}">${s.t}</span>`};

// ---------- งานที่ต้องทำของหน่วย ----------
function todos(u){const out=[];const c=CFG&&S.active?CFG():null;
  if(c&&c.status==='open'&&!allDone()&&curUnit()===u&&rank()>=2)
    out.push({lv:'hot',ic:'✋',t:'ถึงคิวหน่วยคุณเลือกวันดับไฟ',s:`เดือน ${mName(S.active)} · เลือกได้ ${QT(c,u)} วัน${c.deadline?' · ปิดรับ '+sd(c.deadline):''}`,b:`<button class="btn pri" onclick="go('book')">เลือกวัน</button>`});
  // คำขอสลับวันแสดงในการ์ด "ขอเปลี่ยนแผน" ด้านบนอยู่แล้ว
  EV.filter(e=>e.type==='O'&&e.unit===u&&e.start>TODAY&&e.start<=addD(TODAY,45)&&!attInfo(e).inv.length).sort((a,b)=>a.start<b.start?-1:1)
    .forEach(e=>out.push({lv:'bad',ic:'✉️',t:'แนบหนังสือเชิญ',s:`ดับไฟ ${sd(e.start)} · ${esc(e.title)}`,b:`<label class="btn pri">แนบไฟล์<input type="file" multiple hidden onchange="attUp('${e.id}','inv',this,'${e.start}')"></label>`}));
  EV.filter(e=>e.type==='O'&&e.unit===u&&e.start<=TODAY&&e.start>=addD(TODAY,-60)&&!attInfo(e).done).sort((a,b)=>a.start<b.start?-1:1)
    .forEach(e=>{const a=attInfo(e);out.push({lv:'warn',ic:'💰',t:'ส่งค่าแรงให้หน่วยที่มาช่วย',s:`งาน ${sd(e.start)} · ส่งแล้ว ${a.cov.length}/${a.need.length} หน่วย`,b:`<button class="btn pri" onclick="dayClick('${e.start}')">แนบไฟล์</button>`})});
  if(isCo()){const w=HLR().filter(r=>r.st==='wait_admin').length;if(w)out.push({lv:'hot',ic:'👑',t:`คำขอเปลี่ยนแผนรออนุมัติ ${w} รายการ`,s:'ผ่านการยินยอมของหน่วยคู่สลับแล้ว',b:`<button class="btn pri" onclick="big()?document.querySelector('.la').scrollTo(0,9999):openSide()">ดูคำขอ</button>`});
    const p=(S.users||[]).filter(x=>x.status==='pending').length;if(p)out.push({lv:'hot',ic:'👤',t:`ผู้ใช้ใหม่รออนุมัติ ${p} คน`,s:'กำหนดสิทธิ์ในหน้าแอดมิน',b:`<button class="btn pri" onclick="go('set')">ไปอนุมัติ</button>`})}
  return out}
const todoHtml=l=>l.length?l.map(x=>`<div class="td ${x.lv}"><div class="ic">${x.ic}</div><div class="tx"><b>${x.t}</b><div>${x.s}</div></div>${x.b}</div>`).join('')
  :`<div class="td ok"><div class="ic">✅</div><div class="tx"><b>ไม่มีงานค้าง</b><div>เอกสารของหน่วยคุณครบแล้ว</div></div></div>`;

// ---------- หน้าแรก ----------
function vHome(){const u=myU();const T=todos(u);const lim=addD(TODAY,14);
  const help=EV.filter(e=>e.type==='O'&&e.unit!==u&&e.start>=TODAY&&e.start<=lim&&attNeed(e).includes(u)).sort((a,b)=>a.start<b.start?-1:1);
  const mine=EV.filter(e=>e.type==='O'&&e.unit===u&&e.start>=TODAY).sort((a,b)=>a.start<b.start?-1:1).slice(0,4);
  const ws=wkStart(TODAY),we=addD(ws,6);const hl=EV.filter(e=>e.type==='L'&&e.end>=ws&&e.start<=we).sort((a,b)=>a.start<b.start?-1:1);
  const row=(e,right)=>`<div class="lr" onclick="dayClick('${e.start}')"><div class="dt"><small>${TDS[dow(e.start)]}.</small><b>${+e.start.slice(8)}</b><small>${TMS[+e.start.slice(5,7)-1]}</small></div>${uTag(e.unit)}<div class="sp tt">${esc(e.title)}</div>${right}</div>`;
  document.getElementById('view').innerHTML=`
  <div class="hello"><div><small>${U[u]?.name||''}</small><b>สวัสดีครับ คุณ${esc(S.me.name)}</b></div><span>${thDate(TODAY)}</span></div>
  <div class="card c2"><div class="h2 ${T.length?'red':''}">${T.length?`ต้องทำ ${T.length} เรื่อง`:'งานที่ต้องทำ'}</div>${todoHtml(T)}</div>
  ${help.length?`<div class="card c2"><div class="h2">หน่วยคุณไปช่วยงาน (2 สัปดาห์นี้)</div>${help.map(e=>{const a=attInfo(e);return row(e,a.inv.length?`<a class="lk" href="${fView(a.inv[0].fileId)}" target="_blank" onclick="event.stopPropagation()">หนังสือเชิญ ›</a>`:`<span class="st2 mute">รอหนังสือเชิญ</span>`)}).join('')}</div>`:''}
  <div class="card c2"><div class="h2">งานดับไฟของหน่วยคุณ</div>${mine.length?mine.map(e=>row(e,stTag(e))).join(''):'<div class="note" style="padding:6px 2px">ยังไม่มีงานที่จะถึง</div>'}</div>
  ${hl.length?`<div class="card c2"><div class="h2">⚡ กบ.06 สัปดาห์นี้</div><div class="note" style="font-size:14px;line-height:1.7">${hlSum(hl)}</div></div>`:''}
  <div class="qk"><button onclick="go('cal')"><span>📅</span>ปฏิทินทั้งเดือน</button><button onclick="hlPick()"><span>🔁</span>ขอเปลี่ยนแผน</button></div>`;
}
function hlSum(list){return list.map(e=>{const r=e.start===e.end?sd(e.start):`${sd(e.start)}–${sd(e.end)}`;return `<div>• ${r} → ${esc(e.title)}</div>`}).join('')}

// ---------- ปฏิทิน (หน้าแรก เหมือนเดิม + แถบต้องทำ) ----------
let CV='grid',TDALL=false;
function setCM(m){CM=m;vCal()}
function cfT(k){CF[k]=!CF[k];vCal()}
const keep=e=>{if(e.type==='O')return !CF.mine||e.unit===myU();return 'HTM'.includes(e.type)||(e.type==='L'&&CF.hl)};
const rk={H:0,O:1,T:2,M:3,L:4};
const dotOf=e=>`<i class="sd ${stOf(e).c}"></i>`;
// แผงด้านข้าง: ต้องทำ + คำขอเปลี่ยนแผน + หน่วยเราไปช่วย (คอม = ติดขวา · ไอแพด/มือถือ = เปิดเป็นแผ่นเลื่อน)
function sidePanel(u){const T=todos(u);const lim=addD(TODAY,14);
  const help=EV.filter(e=>e.type==='O'&&e.unit!==u&&e.start>=TODAY&&e.start<=lim&&attNeed(e).includes(u)).sort((a,b)=>a.start<b.start?-1:1);
  const hc=hlCard().replace(/<div class="card"[^>]*>/,'<div class="spb">');
  return `<div class="sph"><b class="${T.length?'red':''}">${T.length?`⚠ ต้องทำ ${T.length} เรื่อง`:'✅ ไม่มีงานค้าง'}</b></div>${T.length?todoHtml(T):''}
   <div class="sph"><b>🔁 คำขอเปลี่ยนแผน</b></div>${hc}
   ${help.length?`<div class="sph"><b>🤝 หน่วยเราไปช่วย (2 สัปดาห์)</b></div>${help.map(e=>`<div class="lr" onclick="closeSide();dayClick('${e.start}')"><div class="dt"><small>${TDS[dow(e.start)]}.</small><b>${+e.start.slice(8)}</b></div>${uTag(e.unit,1)}<div class="sp tt">${esc(e.title)}</div></div>`).join('')}`:''}`}
function openSide(){const u=myU();const el=document.getElementById('sideDrawer');el.innerHTML=`<div class="sdw"><div class="row"><b style="font-size:17px">งานของ ${u}.</b><span class="sp"></span><button class="btn ghost" onclick="closeSide()">✕</button></div>${sidePanel(u)}</div>`;el.classList.add('on')}
function closeSide(){const el=document.getElementById('sideDrawer');if(el)el.classList.remove('on')}
const big=()=>innerWidth>=1100;
function vCal(){const u=myU();const days=monthDays(CM);const T=todos(u);const mob=innerWidth<700;const pc=big();
  if(!document.getElementById('sideDrawer'))document.body.insertAdjacentHTML('beforeend','<div id="sideDrawer" onclick="if(event.target===this)closeSide()"></div>');
  const nReq=HLR().filter(r=>['wait_peer','wait_admin'].includes(r.st)).length;
  const bar=`<div class="card">${monthNav(CM,'setCM')}
   <div class="chips"><button class="${CF.mine?'':'on'}" onclick="CF.mine=false;vCal()">ทุกหน่วย</button><button class="${CF.mine?'on':''}" onclick="CF.mine=true;vCal()">เฉพาะหน่วยฉัน</button>
   <button class="tg2 ${CF.hl?'on':''}" onclick="cfT('hl')">${CF.hl?'✓ ':'+ '}กบ.06</button><button class="tg2 ${CF.up?'on':''}" onclick="cfT('up')">${CF.up?'✓ ':'+ '}แผนหน่วย</button>
   <span class="sp"></span>${mob?`<button class="${CV==='grid'?'on':''}" onclick="CV='grid';vCal()">ตาราง</button><button class="${CV==='list'?'on':''}" onclick="CV='list';vCal()">รายการ</button>`:''}
   ${pc||mob?'':`<button class="rq" onclick="hlPick()">🔁 ขอเปลี่ยนแผน</button>`}${mob?'':`<button class="fsb" onclick="fsToggle(true)">⛶ เต็มจอ</button>`}</div>
   <div class="lg2"><span><i class="sd ok"></i>เอกสารครบ</span><span><i class="sd bad"></i>ขาดหนังสือเชิญ</span><span><i class="sd warn"></i>ค่าแรงยังไม่ครบ</span></div></div>`;
  let body;
  if(mob&&CV==='list')body=calList(days,u);
  else{const cell=d=>{const ev=evOn(d).filter(keep).sort((a,b)=>rk[a.type]-rk[b.type]);const w=[0,6].includes(dow(d));const ups=CF.up?upOn(d):[];
      return `<div class="d d2 ${w?'we':''} ${ev.some(e=>e.type==='H')?'hol':''} ${d===TODAY?'today':''}" onclick="dayClick('${d}')"><div class="num">${+d.slice(8)}</div>${ev.map(e=>
        e.type==='O'?(mob?`<div class="eo m" style="background:${U[e.unit]?.c}">${dotOf(e)}${e.unit}.</div>`:`<div class="eo" style="background:${U[e.unit]?.c}"><b>${e.unit}.</b> ${esc(e.title)}</div>${stTag(e)}`):
        e.type==='H'?`<div class="eh">${mob?'หยุด':esc(e.title)}</div>`:e.type==='L'?`<div class="el">⚡${mob?'06':' '+esc(e.title)}</div>`:`<div class="em">${e.type==='T'?'🎓':'🗓'}${mob?'':' '+esc(e.title)}</div>`).join('')}
        ${ups.map(x=>`<div class="eu" style="border-color:${U[x.unit]?.c}">${x.unit}.${mob?'':' '+esc(x.title)}</div>`).join('')}</div>`};
    body=calGrid(CM,cell)}
  // แถบสรุปบนมือถือ/ไอแพด: 1 บรรทัด แตะแล้วเปิดแผ่นเลื่อน
  const first=T[0];
  const strip=pc?'':(T.length||nReq)?`<button class="tstrip ${T.some(x=>x.lv==='hot')?'hot':''}" onclick="openSide()"><span class="n">${T.length+(T.length?0:nReq)}</span><span class="sp"><b>${T.length?`ต้องทำ ${T.length} เรื่อง`:`คำขอเปลี่ยนแผน ${nReq} รายการ`}</b><small>${first?first.ic+' '+first.t:'แตะเพื่อดู'}</small></span><em>ดู ›</em></button>`:'';
  const main=`${strip}${bar}${body}<p class="note">แตะวันที่เพื่อดูรายละเอียด แนบหนังสือเชิญ/ค่าแรง และแนบรูปหน้างาน</p>`;
  document.getElementById('view').innerHTML=pc?`<div class="lay"><div class="lm">${main}</div><aside class="la">${sidePanel(u)}</aside></div>`:main;
  if(document.getElementById('sideDrawer').classList.contains('on'))openSide();
}
function calList(days,u){let h='';let any=false;
  [...new Set(days.map(wkStart))].forEach(ws=>{const dd=days.filter(d=>d>=ws&&d<=addD(ws,6));
    const hl=EV.filter(e=>e.type==='L'&&e.end>=dd[0]&&e.start<=dd[dd.length-1]).sort((a,b)=>a.start<b.start?-1:1);let rows='';
    dd.forEach(d=>{const ev=evOn(d).filter(e=>keep(e)&&e.type!=='L').sort((a,b)=>rk[a.type]-rk[b.type]);const ups=CF.up?upOn(d):[];if(!ev.length&&!ups.length)return;any=true;
      rows+=`<div class="lr ${d===TODAY?'now':''}" onclick="dayClick('${d}')"><div class="dt"><small>${TDS[dow(d)]}.</small><b>${+d.slice(8)}</b>${d===TODAY?'<small class="tdy">วันนี้</small>':''}</div><div class="sp">${ev.map(e=>
        e.type==='O'?`<div class="li">${uTag(e.unit,1)}<span class="sp tt">${esc(e.title)}</span>${stTag(e)}</div>`:`<div class="li"><span class="${e.type==='H'?'eh':'em'}">${e.type==='H'?'🔴 ':e.type==='T'?'🎓 ':'🗓 '}${esc(e.title)}</span></div>`).join('')}
        ${ups.map(x=>`<div class="li"><span class="eu" style="border-color:${U[x.unit]?.c}">แผน ${x.unit}. ${esc(x.title)}</span></div>`).join('')}</div></div>`});
    if(!rows)return;
    h+=`<div class="wk"><div class="wkh">${sd(dd[0])} – ${sd(dd[dd.length-1])}</div>${hl.length?`<div class="wkl">⚡ กบ.06 ${CF.hl?hlSum(hl):`${hl.length} รายการ <a href="#" onclick="cfT('hl');return false">ดู</a>`}</div>`:''}${rows}</div>`});
  return any?h:`<div class="card note">ไม่มีงานในเดือนนี้</div>`}

// ---------- รายละเอียดวัน ----------
function step(n,ok,t,sub,body,right){return `<div class="stp ${ok===true?'ok':ok===false?'bad':''}"><div class="sh"><i>${ok===true?'✓':n}</i><div class="sp"><b>${t}</b><div class="note">${sub}</div></div>${right||''}</div>${body||''}</div>`}
function oCard(e,d){const a=attInfo(e);const own=true;const host=isCo()||S.me.unit===e.unit;const mine=(e.unit===S.me.unit&&rank()>=2)||isPlanner();const sk=(S.skips&&S.skips[e.id])||[];
  const s1=step(1,a.inv.length?true:(e.start>TODAY?false:null),'หนังสือเชิญ / โทรสาร',a.inv.length?`แนบแล้ว ${a.inv.length} ไฟล์`:(host?'ยังไม่แนบ · หน่วยอื่นรอดาวน์โหลด':`รอ ${e.unit}. แนบ`),
    a.inv.map(f=>attRow(f,d)).join(''),`<label class="btn ${a.inv.length?'':'pri'}">${a.inv.length?'+ เพิ่ม':'แนบไฟล์'}<input type="file" multiple hidden onchange="attUp('${e.id}','inv',this,'${d}')"></label>`);
  const pre=e.start>TODAY;
  const chips=`<div class="hchips">${UNITS.filter(x=>x.id!==e.unit).map(x=>{const off=sk.includes(x.id),ok=a.cov.includes(x.id);return `<span class="hc ${off?'off':ok?'ok':'wait'}">${off?'—':ok?'✓':''}${x.id}.${host?`<button title="${off?'คืนหน่วยนี้':'ไม่ได้มาช่วย'}" onclick="attSkip('${e.id}','${x.id}',${!off},'${d}')">${off?'↺':'✕'}</button>`:''}</span>`}).join('')}</div>`;
  const up=a.all?`<label class="btn">+ เพิ่ม<input type="file" multiple hidden onchange="attUp('${e.id}','wage',this,'${d}','all')"></label>`:
    `<div class="wup"><select id="wTo_${e.id}"><option value="all">ไฟล์เดียวรวมทุกหน่วย</option>${a.need.filter(id=>!a.cov.includes(id)).map(id=>`<option value="${id}">ของ ${U[id].name}</option>`).join('')}</select><label class="btn ${pre?'':'pri'}">แนบไฟล์<input type="file" multiple hidden onchange="attUp('${e.id}','wage',this,'${d}')"></label></div>`;
  const s2=step(2,a.done?true:(pre?null:false),'ค่าแรงหน่วยที่มาช่วย',pre?`หลังเสร็จงาน · ${a.need.length} หน่วย`:`ส่งแล้ว ${a.cov.length}/${a.need.length} หน่วย${sk.length?' · ไม่ได้มา '+sk.length:''}`,
    (pre?'':chips)+a.wage.map(f=>attRow(f,d)).join('')+(a.done&&!a.all?'':up)+(host&&pre?`<details class="mini"><summary>ตัดหน่วยที่ไม่ได้มาช่วย</summary>${chips}</details>`:''));
  return `<div class="dz"><div class="dzh">${uTag(e.unit)} <b>ดับไฟระดมทีม</b><div class="tt2">${esc(e.title)}</div>${e.crew?`<div class="note">ทีม/อุปกรณ์: ${esc(e.crew)}${e.hl?' · ⚡ ขอ กบ.06 ช่วย':''}</div>`:''}</div>
   ${s1}${s2}${thumbs(e.photos,'ev',e.id,mine||isCo(),d)}
   <div class="ft">${mine?`<label>📷 แนบรูป<input type="file" accept="image/*" multiple hidden onchange="addPhoto('${e.id}',this,'${d}')"></label>`:''}${(()=>{const hb=hlBtn(e,d);const b=hb.match(/<button[\s\S]*?<\/button>/);return b?b[0].replace('class="btn"','class="lnk"'):hb?'<span class="note">'+hb.replace(/<[^>]+>/g,'')+'</span>':''})()}
   ${(mine||isCo())?`<details class="mini"><summary>⋯ อื่นๆ</summary><div class="row" style="margin-top:6px">${mine?`<button class="btn" onclick="editEv('${e.id}')">✏️ แก้รายละเอียด</button>`:''}${isCo()?`<button class="btn" style="color:#b91c1c" onclick="delEv('${e.id}')">🗑 ลบงานนี้</button>`:''}</div></details>`:''}</div></div>`}
function dayClick(d){
  if(TAB==='book')return bookClick(d);
  const ev=evOn(d).filter(e=>'OHTML'.includes(e.type)).sort((a,b)=>rk[a.type]-rk[b.type]);
  let h=`<div class="row"><h3 class="sp" style="margin:0">${thDate(d)}</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div>`;
  if(!ev.length&&!upOn(d).length)h+=`<p class="note">ไม่มีงานในวันนี้</p>`;
  ev.forEach(e=>{if(e.type==='O')h+=oCard(e,d);
    else{const lab={H:['🔴','วันหยุด'],T:['🎓','อบรมทักษะ'],M:['🗓','ประชุม'],L:['⚡','กบ.06']}[e.type];
      h+=`<div class="dz sm"><div class="row"><span>${lab[0]}</span><b>${lab[1]}</b><span class="sp">${e.type==='L'?'ไป ':''}${esc(e.title)}</span>${e.start!==e.end?`<span class="note">${sd(e.start)}–${sd(e.end)}</span>`:''}</div>${e.type==='L'?hlBtn(e,d):''}${isPlanner()?`<div class="row" style="margin-top:4px"><button class="btn ghost" style="font-size:13px" onclick="delEv('${e.id}')">🗑 ลบ</button></div>`:''}</div>`}});
  upOn(d).forEach(x=>{h+=`<div class="dz sm" style="border:1px dashed ${U[x.unit]?.c||'#999'};cursor:pointer" onclick="upEdit('${x.id}')"><div class="row">${uTag(x.unit,1)}<b>แผนหน่วย</b><span class="sp">${esc(x.title)}</span><span class="note">${esc(x.kind)}</span></div></div>`});
  const add=[];if(canUp(S.me.unit))add.push(`<button class="btn" onclick="closeSheet();UPM='${d.slice(0,7)}';upEdit('','${d}')">+ งานในแผนหน่วย ${esc(S.me.unit)}.</button>`);
  if(isPlanner())add.push(...[['T','วันอบรม'],['M','วันประชุม'],['H','วันหยุด'],['L','กบ.06 ไปนอกพื้นที่'],['W','งานนอกแผน']].map(([k,t])=>`<button class="btn" onclick="adminAdd('${d}','${k}')">+ ${t}</button>`));
  if(add.length)h+=`<details class="mini" style="margin-top:6px"><summary>+ เพิ่มงานในวันนี้</summary><div class="row" style="margin-top:6px;flex-wrap:wrap">${add.join('')}</div></details>`;
  openSheet(h);
}

// ---------- เมนู (เหมือนเดิม) ----------
TAB='cal';
function renderNav(){
  const tabs=[['cal','📅','ปฏิทิน'],['up','📋','แผนหน่วย'],['book','✋','เลือกวัน'],['ana','📈','วิเคราะห์'],['rpt','🖨','รายงาน']];
  if(isPlanner())tabs.push(['set','⚙️',isCo()?'แอดมิน':'กำหนดเงื่อนไข']);
  if(TAB!=='hlp'&&!tabs.find(t=>t[0]===TAB))TAB='cal';const n=todos(myU()).length;
  document.getElementById('nav').innerHTML=tabs.map(([k,i,t])=>`<button class="${TAB===k?'on':''}" onclick="go('${k}')"><span class="ic">${i}</span>${t}${k==='cal'&&n?`<em class="dot">${n}</em>`:''}</button>`).join('');
}
function render(){if(!S||S.me.status!=='approved')return;renderNav();oaBar();({cal:vCal,up:vUp,book:vBook,rpt:vRpt,set:vSet,ana:vAna,hlp:vHlp})[TAB]()}

// ================= วันหยุด PEA =================
const PEA_HOL={2570:[['2027-01-01','วันขึ้นปีใหม่'],['2027-02-22','ชดเชยวันมาฆบูชา'],['2027-04-06','วันจักรี'],['2027-04-13','วันสงกรานต์'],['2027-04-14','วันสงกรานต์'],['2027-04-15','วันสงกรานต์'],['2027-05-03','ชดเชยวันแรงงานแห่งชาติ'],['2027-05-04','วันฉัตรมงคล'],['2027-05-20','วันวิสาขบูชา'],['2027-06-03','วันเฉลิมฯ พระราชินี'],['2027-07-19','ชดเชยวันอาสาฬหบูชา'],['2027-07-28','วันเฉลิมฯ ร.10'],['2027-08-12','วันแม่แห่งชาติ'],['2027-10-13','วันนวมินทรมหาราช'],['2027-10-25','ชดเชยวันปิยมหาราช'],['2027-12-06','ชดเชยวันพ่อแห่งชาติ'],['2027-12-10','วันรัฐธรรมนูญ'],['2027-12-31','วันสิ้นปี']]};
let HY=2570;
function holCard(){if(!isPlanner())return '';const y=HY,g=y-543;const hs=EV.filter(e=>e.type==='H'&&e.start.startsWith(String(g))).sort((a,b)=>a.start<b.start?-1:1);
  const miss=(PEA_HOL[y]||[]).filter(([d])=>!hs.some(e=>e.start<=d&&e.end>=d));
  return `<div class="card" id="holCard"><div class="row"><b>🔴 วันหยุด PEA</b><button class="btn" onclick="HY--;vSet()">‹</button><b>ปี ${y}</b><button class="btn" onclick="HY++;vSet()">›</button><span class="sp"></span><span class="note">${hs.length} วัน · ล็อกไม่ให้เลือกวันดับไฟอัตโนมัติ</span></div>
  ${miss.length?`<div class="hbn">มีวันหยุดตามประกาศปี ${y} ที่ยังไม่อยู่ในระบบ ${miss.length} วัน <button class="btn pri" onclick="holImport(${y})">⬇ นำเข้าทั้งหมด</button></div>`:''}
  <div class="hl2">${hs.map(e=>`<div class="hr2"><b>${sd(e.start)}${e.end!==e.start?' – '+sd(e.end):''}</b><span class="sp">${esc(e.title)}</span><button class="btn ghost" title="ลบ" onclick="delEv('${e.id}')">🗑</button></div>`).join('')||'<div class="note" style="padding:8px">ยังไม่มีวันหยุดของปีนี้</div>'}</div>
  <div class="hadd"><input type="date" id="hS" value="${g}-01-01"><span class="note">ถึง</span><input type="date" id="hE"><input id="hT" placeholder="ชื่อวันหยุด เช่น วันหยุดพิเศษ (มติ ครม.)"><button class="btn ok" onclick="holAdd()">+ เพิ่มวันหยุด</button></div>
  <p class="note">เพิ่มวันหยุดพิเศษได้ตลอด ทั้งที่นี่และในปฏิทิน (แตะวัน → + วันหยุด) · ถ้ามีหน่วยเลือกวันนั้นไว้แล้ว ระบบจะไม่ลบงานเดิม ให้ใช้ขอเปลี่ยนแผน</p></div>`}
async function holImport(y){const miss=(PEA_HOL[y]||[]).filter(([d])=>!EV.some(e=>e.type==='H'&&e.start<=d&&e.end>=d));if(!miss.length)return;
  toast('กำลังนำเข้า '+miss.length+' วัน…',3000);
  for(const [d,t] of miss){try{await api('addEvent',{ev:{start:d,end:d,type:'H',title:t,unit:''}})}catch(e){toast('⚠ '+d+' '+e.message,4000)}}
  await reload(true);toast('นำเข้าวันหยุดปี '+y+' แล้ว '+miss.length+' วัน')}
async function holAdd(){const s=document.getElementById('hS').value,e=document.getElementById('hE').value||s,t=document.getElementById('hT').value.trim();
  if(!s||!t)return toast('ใส่วันที่และชื่อวันหยุด');await act('addEvent',{ev:{start:s,end:e<s?s:e,type:'H',title:t,unit:''}},'เพิ่มวันหยุดแล้ว')}
const _vSet=vSet;vSet=function(){_vSet();const v=document.getElementById('view');const h=holCard();if(h){const c=v.querySelectorAll(':scope>.card,:scope>.grid2');const after=c[1]||c[0];after?after.insertAdjacentHTML('afterend',h):v.insertAdjacentHTML('beforeend',h)}};

// ================= ปฏิทินเต็มจอ =================
let FS=false;
function fsToggle(on){FS=on===undefined?!FS:on;document.body.classList.toggle('fs',FS);
  try{if(FS&&document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});if(!FS&&document.fullscreenElement)document.exitFullscreen()}catch(e){}
  render()}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&FS){FS=false;document.body.classList.remove('fs');render()}});
document.addEventListener('keydown',e=>{if(FS&&e.key==='ArrowLeft'){CM=prevMonth(CM);render()}if(FS&&e.key==='ArrowRight'){CM=nextMonth(CM);render()}});
function vCalFS(){const days=monthDays(CM);const[y,m]=CM.split('-').map(Number);
  const cell=d=>{const ev=evOn(d).filter(e=>'OHTM'.includes(e.type)||(e.type==='L'&&CF.hl)).sort((a,b)=>rk[a.type]-rk[b.type]);const w=[0,6].includes(dow(d));
    return `<div class="d d2 ${w?'we':''} ${ev.some(e=>e.type==='H')?'hol':''} ${d===TODAY?'today':''}" onclick="dayClick('${d}')"><div class="num">${+d.slice(8)}</div>${ev.map(e=>
      e.type==='O'?`<div class="eo" style="background:${U[e.unit]?.c}"><b>${e.unit}.</b> ${esc(e.title)}${e.hl?' ⚡':''}</div>`:e.type==='H'?`<div class="eh">${esc(e.title)}</div>`:e.type==='L'?`<div class="el">⚡ ${esc(e.title)}</div>`:`<div class="em">${e.type==='T'?'🎓':'🗓'} ${esc(e.title)}</div>`).join('')}</div>`};
  document.getElementById('view').innerHTML=`<div class="fsbar"><button class="btn" onclick="CM=prevMonth(CM);render()">‹</button><b>แผนงานระดมทีม กฟจ.กระบี่ · ${TM[m-1]} ${y+543}</b><button class="btn" onclick="CM=nextMonth(CM);render()">›</button><span class="sp"></span>
   <button class="btn ${CF.hl?'pri':''}" onclick="CF.hl=!CF.hl;render()">⚡ กบ.06</button><span class="fsl">${UNITS.map(u=>`<i style="background:${u.c}"></i>${u.id}.`).join(' ')}</span><button class="btn pri" onclick="fsToggle(false)">✕ ออกจากเต็มจอ</button></div>${calGrid(CM,cell)}`}
const _vCal=vCal;vCal=function(){if(FS)return vCalFS();_vCal()};

// ================= เลือกวัน (แบบใหม่: ปฏิทินซ้าย + แผงคิว/ยืนยันด้านขวา) =================
function bkCtx(){const c=CFG();const ym=S.active;const done=c.status!=='open';const cu=done?'':curUnit();const adm=ADM&&isCo();
  const canPick=rank()>=2;const myTurn=!done&&cu===ME&&canPick&&(ME===S.me.unit||isCo());
  return {c,ym,done,cu,adm,canPick,myTurn,quota:QT(c,ME),nP:PICK.filter(p=>!p.hlOnly).length,log:LOG(),hlLeft:(c.hlQuota[ME]||0)-hlUsed(ME,ym)-PICK.filter(p=>p.hl||p.hlOnly).length}}
function bkStatus(x){const{c,done,cu,adm,myTurn,quota,nP,canPick}=x;const[y,m]=x.ym.split('-').map(Number);
  if(c.status==='published')return `<div class="bk2 info">📢 ประกาศแผนเดือน${TM[m-1]}แล้ว</div>`;
  if(done)return `<div class="bk2 info">✅ ทุกหน่วยเลือกครบแล้ว<div style="font-size:13.5px;margin-top:4px">ต้องการสลับ/ย้ายวัน กด <a href="#" onclick="hlPick();return false">🔁 ขอเปลี่ยนแผน</a></div></div>`;
  if(adm)return `<div class="bk2 adm">👑 โหมดลงแทน<div style="font-size:13.5px">แตะวันว่างเพื่อลงให้ <b style="color:${U[ME].c}">${U[ME].name}</b> · ไม่ใช้คิว</div></div>`;
  if(myTurn)return `<div class="bk2 me"><div class="big">✋ ถึงคิว ${ME}. แล้ว</div><div>เลือกวันดับไฟ <b>${quota} วัน</b> · รอบที่ ${c.turn.round}/${c.rounds}</div>
    <ol class="how"><li class="${nP?'ok':''}">แตะวัน <span class="g">สีเขียว</span></li><li class="${nP?'ok':''}">กรอกชื่องาน</li><li class="${nP===quota?'':''}">กด <b>ยืนยัน</b></li></ol></div>`;
  const ro=RO(c);const ahead=ro.indexOf(S.me.unit)-c.turn.idx;
  return `<div class="bk2 wait">⏳ <b style="color:${U[cu].c}">${U[cu].name}</b> กำลังเลือก<div style="font-size:13.5px;margin-top:2px">${!canPick?'คุณมีสิทธิ์ดูอย่างเดียว':ahead>0?`อีก ${ahead} หน่วยถึงคิว ${S.me.unit}.`:ahead<0?`${S.me.unit}. เลือกรอบนี้แล้ว`:''} · รอบที่ ${c.turn.round}/${c.rounds}</div></div>`}
function bkQueue(x,vertical){const{c,done,log}=x;const[y,m]=x.ym.split('-').map(Number);let h='';
  for(let r=1;r<=c.rounds;r++){const ord=(!done&&c.turn.round===r)?RO(c):c.order;const cur=!done&&c.turn.round===r;
    if(!vertical&&!cur&&!(done&&r===c.rounds))continue;
    h+=`<div class="qh ${cur?'cur':''}">รอบที่ ${r}${cur?' · ตอนนี้':r<c.turn.round||done?' · เสร็จแล้ว':''}</div><div class="${vertical?'qv':'qs'}">${ord.map((id,i)=>{const lg=log.find(l=>l.unit===id&&l.round===r);const now=cur&&c.turn.idx===i;const zero=QT(c,id)<=0;
      const st=lg?lg.dates.map(d=>+d.slice(8)).join(', ')+' '+TMS[m-1]:now?'กำลังเลือก':zero?'ข้าม (0 วัน)':`รอ · ${QT(c,id)} วัน`;
      return vertical?`<div class="qr ${now?'now':''} ${lg?'ok':''} ${zero&&!lg?'zero':''} ${id===S.me.unit?'me':''}"><i style="background:${U[id].c}">${lg?'✓':i+1}</i><b>${id}.</b><span>${st}</span>${i<FIXED?'<em>🔒</em>':''}</div>`
        :`<div class="qi ${now?'now':''} ${lg?'ok':''} ${zero&&!lg?'zero':''} ${id===S.me.unit?'me':''}"><i style="background:${U[id].c}">${lg?'✓':i+1}</i><span>${id}.</span>${lg?`<small>${lg.dates.map(d=>+d.slice(8)).join(',')}</small>`:now?'<small>กำลังเลือก</small>':''}</div>${i<ord.length-1?'<b class="ar">›</b>':''}`}).join('')}</div>`}
  return h}
function bkPicks(x){const{myTurn,adm,quota,nP}=x;if(!myTurn||adm)return '';
  return `<div class="pkbox"><div class="row"><b>วันที่คุณเลือก</b><span class="sp"></span><span class="pkn ${nP===quota?'ok':''}">${nP}/${quota}</span></div>
   ${PICK.length?PICK.map((p,i)=>`<div class="pkr"><b>${sd(p.date)}</b><span class="sp">${p.hlOnly?'⚡ กบ.06 ช่วยงาน':esc(p.title)}${p.hl?' ⚡':''}</span><button class="btn ghost" onclick="PICK.splice(${i},1);vBook2()">✕</button></div>`).join(''):'<div class="note" style="padding:6px 0">ยังไม่ได้เลือก — แตะวันสีเขียวในปฏิทิน</div>'}
   <button class="btn ok big2" style="width:100%;justify-content:center;margin-top:8px" ${nP===quota?'':'disabled'} onclick="confirmPick()">ยืนยัน ${nP}/${quota} วัน → ส่งคิวถัดไป</button>
   <div style="text-align:center;margin-top:6px"><a href="#" class="note" onclick="yieldTurn();return false">ยังไม่พร้อม? ยกคิวให้หน่วยถัดไป</a></div></div>`}
function bkSide(x){const{c}=x;return `${bkStatus(x)}${bkPicks(x)}${admCard()}
  <div class="sph"><b>คิวเลือกวัน</b>${c.deadline?`<span class="note"> · ปิดรับ ${sd(c.deadline)}</span>`:''}</div>${bkQueue(x,true)}
  <div class="note" style="margin-top:8px">⚡ สิทธิ์ กบ.06 ของ ${ME}. เหลือ ${Math.max(0,x.hlLeft)}/${c.hlQuota[ME]||0} วัน · 🔒 = ผกส./ผปบ. เลือกก่อนเสมอ</div>`}
function openBkSide(){const x=bkCtx();const el=document.getElementById('sideDrawer');el.innerHTML=`<div class="sdw"><div class="row"><b style="font-size:17px">คิวเลือกวัน · ${mName(x.ym)}</b><span class="sp"></span><button class="btn ghost" onclick="closeSide()">✕</button></div>${bkSide(x)}</div>`;el.classList.add('on')}
function vBook2(){const v=document.getElementById('view');const c=S.active&&CFG();
  if(!c||c.status==='setup')return _vB();
  if(!document.getElementById('sideDrawer'))document.body.insertAdjacentHTML('beforeend','<div id="sideDrawer" onclick="if(event.target===this)closeSide()"></div>');
  const x=bkCtx();const{ym,done,adm,myTurn,quota,nP}=x;const pc=big();const mob=innerWidth<700;
  const cell=d=>{const why=lockReason(d,c);const pk=PICK.find(p=>p.date===d);const o=evOn(d).filter(e=>e.type==='O');const H=evOn(d).find(e=>e.type==='H');const L=evOn(d).filter(e=>e.type==='L');
    const avail=!why&&(myTurn||adm)&&!done;const w=[0,6].includes(dow(d));
    return `<div class="d bd ${pk?'pk':avail?'av2':''} ${w?'we':''} ${H?'hol':''} ${d===TODAY?'today':''}" onclick="dayClick('${d}')"><div class="num">${+d.slice(8)}</div>
      ${pk?`<div class="pkt">${pk.hlOnly?'⚡ กบ.06':'✓ '+esc(pk.title)}</div>`:''}
      ${o.map(e=>`<div class="eo" style="background:${U[e.unit]?.c}"><b>${e.unit}.</b><span class="bt2"> ${esc(e.title)}</span></div>`).join('')}
      ${H?`<div class="eh">${mob?'หยุด':esc(H.title)}</div>`:''}${L.length?`<div class="el">⚡${mob?'06':L.map(z=>esc(z.title)).join(',')}</div>`:''}
      ${avail&&!pk?'<div class="plus">+</div>':''}${!pk&&!o.length&&!H&&why&&why!=='เสาร์-อาทิตย์'?`<div class="lk2">🔒 ${esc(why)}</div>`:''}</div>`};
  const head=`<div class="card" style="padding:10px 12px"><div class="row"><b style="font-size:17px">✋ เลือกวันดับไฟ · ${mName(ym)}</b><span class="sp"></span>${mob||FS?'':`<button class="fsb" onclick="CM='${ym}';fsToggle(true)">⛶ เต็มจอ</button>`}<button class="btn" onclick="reload().catch(e=>toast(e.message))">🔄</button></div>
    <div class="lg2"><span><i class="sd" style="background:#22c55e"></i>เลือกได้</span><span><i class="sd" style="background:#facc15"></i>ที่คุณเลือก</span><span>🔒 ล็อก</span><span>ป้ายสี = หน่วยที่จองแล้ว</span></div></div>`;
  if(pc){v.innerHTML=`<div class="lay"><div class="lm">${head}${calGrid(ym,cell)}</div><aside class="la">${bkSide(x)}</aside></div>`;return}
  // ไอแพดแนวตั้ง/มือถือ: แถบสถานะ 1 บรรทัด + คิวแนวนอน + แถบยืนยันติดล่าง
  const cu=x.cu;const st=c.status==='published'?['📢','ประกาศแผนแล้ว','']:done?['✅','ทุกหน่วยเลือกครบแล้ว','ขอเปลี่ยนแผนได้']:adm?['👑','โหมดลงแทน',U[ME].name]:myTurn?['✋',`ถึงคิว ${ME}. แล้ว`,`เลือก ${quota} วัน · รอบ ${c.turn.round}/${c.rounds}`]:['⏳',`${cu}. กำลังเลือก`,`รอบ ${c.turn.round}/${c.rounds}`];
  v.innerHTML=`<button class="tstrip ${myTurn?'hot':''} ${done?'okk':''}" onclick="openBkSide()"><span class="ico">${st[0]}</span><span class="sp"><b>${st[1]}</b><small>${st[2]}</small></span><em>คิว ›</em></button>
   ${isCo()?admCard():''}${head}${done?'':`<div class="card" style="padding:6px 10px">${bkQueue(x,false)}</div>`}${calGrid(ym,cell)}
   ${myTurn&&!adm?`<div class="bbar"><div class="pks">${PICK.length?PICK.map((p,i)=>`<span class="pkc">${sd(p.date)} · ${p.hlOnly?'⚡กบ.06':esc(p.title)}<button onclick="PICK.splice(${i},1);vBook2()">✕</button></span>`).join(''):'<span class="note">ยังไม่ได้เลือก — แตะวันสีเขียว</span>'}</div>
     <div class="row"><a href="#" class="note" onclick="yieldTurn();return false">ยกคิว</a><span class="sp"></span><button class="btn ok big2" ${nP===quota?'':'disabled'} onclick="confirmPick()">ยืนยัน ${nP}/${quota} วัน →</button></div></div>`:''}`;
}
const _vB=vBook;vBook=function(){if(TAB==='book'&&S.active&&CFG()&&CFG().status!=='setup')return vBook2();return _vB()};
// แผ่นกรอกงาน: ทีมเป็นปุ่มกด ไม่ต้องเลื่อนเลือก
const _bookClick=bookClick;bookClick=function(d){_bookClick(d);const s=document.getElementById('bC');if(!s)return;
  const box=document.createElement('div');box.className='crw';box.innerHTML=[...s.options].map(o=>`<button type="button" class="${o.selected?'on':''}" onclick="const s=document.getElementById('bC');s.value='${o.value}';this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this))">${o.text}</button>`).join('');
  s.style.display='none';s.after(box);
  const t=document.getElementById('bT');if(t)setTimeout(()=>t.focus(),100)};
const _r2=render;render=function(){if(!S||S.me.status!=='approved')return;if(FS&&TAB!=='cal')TAB='cal';renderNav();oaBar();({cal:vCal,up:vUp,book:vBook2,rpt:vRpt,set:vSet,ana:vAna,hlp:vHlp})[TAB]()};
