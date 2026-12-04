// ===== ย้ายวันจากป๊อปอัปรายละเอียดวัน: ปฏิทินเล็กแตะวันใหม่ · ปุ่มลัด ±1 วัน/+7 วัน · เตือนวันชน =====
let MV=null;
function mvItem(k,id){return k==='up'?(S.unitPlans||[]).find(x=>x.id===id):EV.find(e=>e.id===id)}
function mvCan(k,id){const x=mvItem(k,id);if(!x)return false;
  if(k==='up')return canUp(x.unit)&&!x.outId;
  return x.type==='O'?isCo():isPlanner()}
function mvName(k,x){if(k==='up')return `แผนหน่วย ${x.unit}. ${x.title}`;return ({O:`ดับไฟ ${x.unit}. `,H:'วันหยุด ',T:'อบรม ',M:'ประชุม ',L:'กบ.06 ',W:'งานนอกแผน '}[x.type]||'')+x.title}
function mvWarn(d){const x=MV.x,w=[];const ev=evOn(d).filter(e=>e.id!==x.id);
  if([0,6].includes(dow(d)))w.push('เสาร์-อาทิตย์');
  const H=ev.find(e=>e.type==='H');if(H&&!(MV.k==='ev'&&x.type==='H'))w.push('วันหยุด: '+H.title);
  if(MV.k==='ev'&&x.type==='O'){ev.filter(e=>e.type==='O').forEach(e=>w.push('มีงานดับไฟ '+e.unit+'. แล้ว'));ev.filter(e=>e.type==='T'||e.type==='M').forEach(e=>w.push((e.type==='T'?'อบรม: ':'ประชุม: ')+e.title))}
  if(MV.k==='ev'&&(x.type==='T'||x.type==='M'))ev.filter(e=>e.type==='O').forEach(e=>w.push('ชนงานดับไฟ '+e.unit+'.'));
  if(MV.k==='ev'&&x.type==='L')ev.filter(e=>e.type==='L').forEach(e=>w.push('กบ.06 มีงานแล้ว: '+e.title));
  return w}
function mvOpen(k,id){const x=mvItem(k,id);if(!x)return;MV={k,id,x,back:DP||x.start,to:'',m:x.start.slice(0,7)};mvRender()}
function mvPick(d){MV.to=d;MV.m=d.slice(0,7);mvRender()}
function mvShift(n){mvPick(addD(MV.to||MV.x.start,n))}
function mvMonth(n){const[y,m]=MV.m.split('-').map(Number);const t=new Date(Date.UTC(y,m-1+n,1));MV.m=t.toISOString().slice(0,7);mvRender()}
function mvRender(){const{x,k}=MV;const[y,m]=MV.m.split('-').map(Number);const first=MV.m+'-01';const n=new Date(Date.UTC(y,m,0)).getUTCDate();
  const len=Math.round((parse(x.end||x.start)-parse(x.start))/864e5);const to=MV.to;const warn=to?mvWarn(to):[];
  let cells='';for(let i=0;i<dow(first);i++)cells+='<i></i>';
  for(let i=1;i<=n;i++){const d=MV.m+'-'+String(i).padStart(2,'0');const ev=evOn(d).filter(e=>e.id!==x.id);const o=ev.filter(e=>e.type==='O');const H=ev.some(e=>e.type==='H');
    const inRange=to&&d>=to&&d<=addD(to,len);
    cells+=`<button class="${d===x.start?'cur':''} ${inRange?'sel':''} ${H?'hol':''} ${[0,6].includes(dow(d))?'we':''} ${d===TODAY?'tdy':''}" onclick="mvPick('${d}')"><b>${i}</b><span>${o.map(e=>`<i style="background:${U[e.unit]?.c}"></i>`).join('')}${H?'<i style="background:#dc2626"></i>':''}${!o.length&&!H&&ev.some(e=>'TM'.includes(e.type))?'<i style="background:#a78bfa"></i>':''}</span></button>`}
  const dd=s=>{const t=parse(s);return `${TDS[t.getUTCDay()]}. ${t.getUTCDate()} ${TMS[t.getUTCMonth()]} ${String(t.getUTCFullYear()+543).slice(2)}`};
  openSheet(`<div class="row"><button class="btn ghost" onclick="dayClick('${MV.back}')">‹ กลับ</button><h3 class="sp" style="margin:0;text-align:center">📅 ย้ายวัน</h3><button class="btn ghost" onclick="closeSheet()">✕</button></div>
   <div class="mvh">${esc(mvName(k,x))}<div class="note">วันเดิม: ${dd(x.start)}${len?' – '+dd(x.end):''}${len?` (${len+1} วัน)`:''}</div></div>
   <div class="mvq"><button onclick="mvShift(-1)">−1 วัน</button><button onclick="mvShift(1)">+1 วัน</button><button onclick="mvShift(7)">+7 วัน</button><input type="date" value="${to||x.start}" onchange="this.value&&mvPick(this.value)"></div>
   <div class="mvc"><div class="row"><button class="btn ghost" onclick="mvMonth(-1)">‹</button><b class="sp" style="text-align:center">${TM[m-1]} ${y+543}</b><button class="btn ghost" onclick="mvMonth(1)">›</button></div>
    <div class="mvg">${TDS.map(t=>`<small>${t}</small>`).join('')}${cells}</div><div class="note" style="margin-top:4px">แตะวันที่ต้องการย้ายไป · กรอบม่วง = วันเดิม · จุดสี = งานที่มีอยู่</div></div>
   ${to?`<div class="mvs ${warn.length?'warn':''}"><b>ย้ายไป ${dd(to)}${len?' – '+dd(addD(to,len)):''}</b>${warn.length?`<div>⚠ ${warn.map(esc).join(' · ')}</div>`:'<div>✓ วันนี้ว่าง</div>'}</div>`:''}
   <div class="row" style="gap:8px;margin-top:10px"><button class="btn" style="flex:1;justify-content:center" onclick="dayClick('${MV.back}')">ยกเลิก</button><button class="btn pri" style="flex:2;justify-content:center" ${to&&to!==x.start?'':'disabled'} onclick="mvSave()">ย้ายวัน${to?' → '+dd(to):''}</button></div>
   ${k==='ev'&&x.type==='O'?'<p class="note" style="margin-top:8px">ย้ายวันดับไฟโดยแอดมิน/โคแอดมิน (ไม่ผ่านขั้นยินยอม) — ระบบบันทึกประวัติ · กบ.06 ที่ผูกกับงานนี้ย้ายตามด้วย</p>':''}`);
  const s=document.getElementById('sheet');s.classList.remove('dp')}
async function mvSave(){const{k,id,to}=MV;if(!to)return;try{await api('moveEvent',{kind:k,id,start:to});toast('ย้ายวันแล้ว');closeSheet();await reload(true);dayClick(to)}catch(e){toast('⚠ '+e.message,4500)}}
(function(){const css=document.createElement('style');css.textContent=`
 .mvh{background:#faf5fa;border-radius:12px;padding:10px 12px;margin:8px 0;font-weight:600}
 .mvq{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.mvq button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:6px 12px;font-size:14px;cursor:pointer}.mvq input{border:1px solid var(--line);border-radius:10px;padding:5px 8px;margin-left:auto}
 .mvc{border:1px solid var(--line);border-radius:12px;padding:8px;margin-top:10px}
 .mvg{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-top:4px}.mvg small{text-align:center;font-size:11px;color:var(--mute)}
 .mvg button{border:1px solid #eee;background:#fff;border-radius:8px;height:46px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0}
 .mvg button b{font-size:15px}.mvg button span{display:flex;gap:2px;height:6px;margin-top:2px}.mvg button span i{width:6px;height:6px;border-radius:50%}
 .mvg button.we{background:#fafafa}.mvg button.hol b{color:#dc2626}.mvg button.tdy b{text-decoration:underline}
 .mvg button.cur{outline:2px solid var(--pea);outline-offset:-2px}.mvg button.sel{background:var(--pea);border-color:var(--pea)}.mvg button.sel b{color:#fff}
 .mvs{margin-top:10px;border-radius:10px;padding:9px 12px;background:#ecfdf5;color:#065f46;font-size:14px}.mvs.warn{background:#fffbeb;color:#92400e}`;document.head.appendChild(css)})();
