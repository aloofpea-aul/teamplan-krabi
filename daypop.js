// ===== ป๊อปอัปรายละเอียดวัน: เลื่อนวันก่อน/ถัดไป · แถบสัปดาห์ · ข้ามไปวันที่มีงาน · ปัดซ้ายขวา · ปุ่มปิด =====
let DP='';
const dpHas=d=>evOn(d).some(e=>'OHTML'.includes(e.type))||upOn(d).length>0;
function dpFind(d,dir){for(let i=1;i<=120;i++){const x=addD(d,dir*i);if(dpHas(x))return x}return ''}
function dpTo(id){const el=document.getElementById('it_'+id);if(!el)return;el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}
function dpGo(n){if(DP)dayClick(addD(DP,n))}
function dpJump(dir){const x=dpFind(DP,dir);x?dayClick(x):toast(dir>0?'ไม่มีงานถัดไปใน 4 เดือน':'ไม่มีงานก่อนหน้าใน 4 เดือน')}
function dpHead(d){const ws=addD(d,-((dow(d)+6)%7));const wk=Array.from({length:7},(_,i)=>addD(ws,i));
  const prev=dpFind(d,-1),next=dpFind(d,1);const dd=parse(d);
  return `<div class="dph"><button class="dpn" title="วันก่อนหน้า" onclick="dpGo(-1)">‹</button>
    <div class="dpt"><b>${TDS[dd.getUTCDay()]}. ${dd.getUTCDate()} ${TM[dd.getUTCMonth()]} ${dd.getUTCFullYear()+543}</b>${d===TODAY?'<span class="dptd">วันนี้</span>':''}</div>
    <button class="dpn" title="วันถัดไป" onclick="dpGo(1)">›</button><button class="dpx" title="ปิด" onclick="closeSheet()">✕</button></div>
   <div class="dpw">${wk.map(x=>{const o=evOn(x).filter(e=>e.type==='O');const H=evOn(x).some(e=>e.type==='H');const o2=evOn(x).some(e=>'TML'.includes(e.type));
     return `<button class="${x===d?'on':''} ${x===TODAY?'tdy':''} ${H?'hol':''}" onclick="dayClick('${x}')"><small>${TDS[dow(x)]}</small><b>${+x.slice(8)}</b><span>${o.map(e=>`<i style="background:${U[e.unit]?.c||'#999'}"></i>`).join('')}${!o.length&&(H||o2)?`<i style="background:${H?'#dc2626':'#a78bfa'}"></i>`:''}</span></button>`}).join('')}</div>
   ${(()=>{const L={H:['🔴 ','#dc2626'],T:['🎓 ','#7c3aed'],M:['🗓 ','#2563eb'],L:['⚡ กบ.06 ','#b45309'],W:['📌 ','#6b7280']};const ev=evOn(d).filter(e=>'OHTMLW'.includes(e.type));const up=upOn(d);
     if(!ev.length&&!up.length)return '<div class="dps"><span class="note">ไม่มีกิจกรรมในวันนี้</span></div>';
     return `<div class="dps">${ev.map(e=>e.type==='O'?`<button style="background:${U[e.unit]?.c||'#666'}" onclick="dpTo('${e.id}')">ดับไฟ ${e.unit}.</button>`:`<button style="background:${L[e.type][1]}" onclick="dpTo('${e.id}')">${L[e.type][0]}${esc(e.title.length>22?e.title.slice(0,22)+'…':e.title)}</button>`).join('')}${up.map(x=>`<button style="background:#fff;color:${U[x.unit]?.c||'#333'};border:1.5px dashed ${U[x.unit]?.c||'#999'}" onclick="dpTo('${x.id}')">แผน ${x.unit}.</button>`).join('')}</div>`})()}
   <div class="dpm"><button ${prev?'':'disabled'} onclick="dpJump(-1)">« งานก่อนหน้า${prev?` (${+prev.slice(8)} ${TMS[+prev.slice(5,7)-1]})`:''}</button><button ${next?'':'disabled'} onclick="dpJump(1)">งานถัดไป${next?` (${+next.slice(8)} ${TMS[+next.slice(5,7)-1]})`:''} »</button></div>`}
(function(){const _dc=dayClick;
  dayClick=function(d){if(TAB==='book')return _dc(d);
    if(d.slice(0,7)!==CM&&!FS){CM=d.slice(0,7);render()}
    let cap='';const o=openSheet;openSheet=h=>{cap=h};try{_dc(d)}finally{openSheet=o}
    const body=cap.replace(/^\s*<div class="row"><h3[\s\S]*?<\/button><\/div>/,'');
    DP=d;openSheet(dpHead(d)+`<div class="dpb">${body}</div>`);const s=document.getElementById('sheet');s.classList.add('dp');s.scrollTop=0};
  const _cs=closeSheet;closeSheet=function(){DP='';document.getElementById('sheet').classList.remove('dp');_cs()};
  // ปัดซ้าย/ขวาบนมือถือ = เลื่อนวัน
  let sx=0,sy=0;const sh=document.getElementById('sheet');
  sh.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY},{passive:true});
  sh.addEventListener('touchend',e=>{if(!DP||!sh.classList.contains('dp'))return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5&&!e.target.closest('input,select,textarea,.dpw'))dpGo(dx<0?1:-1)},{passive:true});
  // คีย์บอร์ด: ← → เลื่อนวัน · Esc ปิด
  document.addEventListener('keydown',e=>{if(!DP||!document.getElementById('mask').classList.contains('on'))return;if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName||''))return;
    if(e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();dpGo(-1)}else if(e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();dpGo(1)}else if(e.key==='Escape')closeSheet()},true);
  const css=document.createElement('style');css.textContent=`
  .sheet.dp{padding-top:0}
  .dph{position:sticky;top:0;z-index:3;background:#fff;display:flex;align-items:center;gap:6px;padding:12px 0 8px;margin:0 -2px}
  .dpn{width:42px;height:42px;border-radius:12px;border:1px solid var(--line);background:#fff;font-size:24px;line-height:1;color:var(--pea);cursor:pointer;flex:none}
  .dpn:active{background:#f3e8f1}.dpt{flex:1;text-align:center;min-width:0}.dpt b{font-size:17px}
  .dptd{display:inline-block;margin-left:6px;background:var(--pea);color:#fff;border-radius:999px;padding:1px 8px;font-size:12px;vertical-align:2px}
  .dpx{width:42px;height:42px;border-radius:50%;border:0;background:#f3f4f6;font-size:18px;cursor:pointer;flex:none;margin-left:4px}
  .dpw{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:6px}
  .dpw button{border:1px solid var(--line);background:#fff;border-radius:10px;padding:4px 0 5px;cursor:pointer;display:flex;flex-direction:column;align-items:center;line-height:1.15}
  .dpw small{font-size:11px;color:var(--mute)}.dpw b{font-size:15px}.dpw span{display:flex;gap:2px;height:7px;margin-top:2px}.dpw i{width:7px;height:7px;border-radius:50%}
  .dpw button.on{background:var(--pea);border-color:var(--pea);color:#fff}.dpw button.on small{color:#f5d0f0}.dpw button.tdy:not(.on){border:2px solid var(--pea)}.dpw button.hol:not(.on) b{color:#dc2626}
  .dpm{display:flex;justify-content:space-between;gap:8px;margin-bottom:4px}.dpm button{border:0;background:none;color:var(--pea);font-size:13px;cursor:pointer;padding:4px 2px}.dpm button:disabled{color:#cbd5e1;cursor:default}
  .dpb>.dz:first-child{margin-top:4px}
  .dpb .dz{scroll-margin-top:190px}.dz.flash{animation:dpfl 1.2s}@keyframes dpfl{0%,40%{box-shadow:0 0 0 4px #facc15}100%{box-shadow:0 0 0 0 transparent}}
  @media(max-width:699px){.mask.on{align-items:center!important}.sheet.dp{width:calc(100% - 16px);border-radius:18px;max-height:86vh}}`;
  document.head.appendChild(css)})();
