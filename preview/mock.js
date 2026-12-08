// ตัวอย่างเท่านั้น: จำลองเซิร์ฟเวอร์ในเครื่อง ไม่ส่งข้อมูลไปที่ระบบจริง
(function(){
  const off=new Date('2026-11-20T02:00:00Z').getTime()-Date.now();const o=Date.now;Date.now=()=>o()+off;
  // แยกที่เก็บข้อมูลของตัวอย่าง ไม่ให้ทับการล็อกอินของแอปจริง (โดเมนเดียวกัน)
  try{const L=Storage.prototype,g=L.getItem,s=L.setItem,r=L.removeItem,P=k=>/^tp_/.test(k)?'demo_'+k:k;
    L.getItem=function(k){return g.call(this,P(k))};L.setItem=function(k,v){return s.call(this,P(k),v)};L.removeItem=function(k){return r.call(this,P(k))};
    localStorage.setItem('tp_token','demo');localStorage.removeItem('tp_cache')}catch(e){}
  window.liff={init:async()=>{},isLoggedIn:()=>true,getIDToken:()=>'',login:()=>{}};
  const WHO={user:{lineId:'U2',name:'สมชาย',unit:'อล',role:'picker'},admin:{lineId:'U1',name:'Manasak',unit:'อล',role:'admin'}};
  let who='user';try{who=localStorage.getItem('demo_role')||'user'}catch(e){}
  window.DEMO_ROLE=who;
  const ST=JSON.parse(JSON.stringify(window.MOCK));Object.assign(ST.me,WHO[who]);if(who!=='admin'){delete ST.users;delete ST.quota}
  ST.events.push({id:'h270101',start:'2027-01-01',end:'2027-01-01',type:'H',unit:'',title:'วันขึ้นปีใหม่',crew:'',hl:false,photos:[],src:'admin',ofOut:''});
  const real=window.fetch.bind(window);
  window.fetch=async(url,opt)=>{
    if(!String(url).includes('script.google.com'))return real(url,opt);
    const b=JSON.parse(opt.body);const a=b.action;let r={ok:true};
    if(a==='state')r=ST;
    else if(a==='fileAdd')ST.files.push({id:'f'+o(),evId:b.evId,kind:b.kind,to:b.to,name:b.name,fileId:'x',mime:/pdf/.test(b.name)?'application/pdf':'image/jpeg',size:180000,by:ST.me.lineId,byName:ST.me.name,at:new Date(Date.now()).toISOString()});
    else if(a==='fileDel')ST.files=ST.files.filter(f=>f.id!==b.id);
    else if(a==='skipSet'){let s=(ST.skips[b.evId]||[]).filter(x=>x!==b.unit);if(b.skip)s.push(b.unit);ST.skips[b.evId]=s}
    else if(a==='hlPeer'){const q=ST.hlReqs.find(x=>x.id===b.id);if(q){q.st=b.ok?'wait_admin':'rejected';q.okBy=ST.me.name}}
    else if(a==='addEvent'){ST.events.push(Object.assign({id:'e'+o()+Math.random().toString(36).slice(2,6),crew:'',hl:false,photos:[],src:'admin',ofOut:''},b.ev))}
    else if(a==='moveEvent'){const L=b.kind==='up'?ST.unitPlans:ST.events;const r=L.find(x=>x.id===b.id);if(r){const len=Math.round((new Date(r.end||r.start)-new Date(r.start))/864e5);const e=new Date(b.start+'T00:00:00Z');e.setUTCDate(e.getUTCDate()+len);r.start=b.start;r.end=e.toISOString().slice(0,10)}}
    else if(a==='faxSave'){ST.faxes=ST.faxes||[];const f=b.fax;let x=f.id&&ST.faxes.find(q=>q.id===f.id);const now=new Date(Date.now()).toISOString();if(x)Object.assign(x,f,{updatedAt:now});else{x=Object.assign({},f,{id:'fx'+o(),byName:ST.me.name,at:now,updatedAt:now});ST.faxes.push(x)}if(b.def)ST.faxDef=b.def;r={ok:true,id:x.id}}
    else if(a==='bkEdit'){const e=ST.events.find(x=>x.id===b.id);Object.assign(e,{title:b.title,crew:b.crew,hl:b.hl})}
    else if(a==='hlBook'){const it=b.item;ST.events.push({id:'h'+o(),start:it.date,end:it.date,type:'L',unit:'',title:'ช่วยงาน '+(b.unit||ST.me.unit)+'.',crew:[it.info.k,it.info.s,it.info.tm].join(' · '),info:JSON.stringify(it.info),hl:false,photos:[],src:'round',ofOut:''})}
    else if(a==='hlMod'){const e=ST.events.find(x=>x.id===b.id);if(b.op==='del')ST.events=ST.events.filter(x=>x.id!==b.id);else if(b.op==='move'){e.start=e.end=b.to}else{e.info=JSON.stringify(b.item.info);e.crew=[b.item.info.k,b.item.info.s].join(' · ')}}
    else if(a==='bkDel'){ST.events=ST.events.filter(x=>x.id!==b.id&&x.ofOut!==b.id)}
    else if(a==='bkMove'){const e=ST.events.find(x=>x.id===b.id);e.start=e.end=b.to;ST.events.filter(x=>x.ofOut===b.id).forEach(x=>{x.start=x.end=b.to})}
    else if(a==='faxSign'){ST.faxSign=b.sign}
    else if(a==='faxDel'){ST.faxes=(ST.faxes||[]).filter(q=>q.id!==b.id)}
    else if(a==='delEvent'){ST.events=ST.events.filter(e=>e.id!==b.id)}
    else if(a==='adminPick'||a==='pick'){const items=a==='pick'?b.items:[b.item];
      items.forEach(it=>{if(it.hlOnly)ST.events.push({id:'p'+o()+Math.random(),start:it.date,end:it.date,type:'L',unit:'',title:'ช่วยงาน '+b.unit+'.',crew:it.info?[it.info.k,it.info.s,it.info.tm].filter(Boolean).join(' · '):'',info:it.info?JSON.stringify(it.info):'',hl:false,photos:[],src:'round',ofOut:''});
        else ST.events.push({id:'p'+o()+Math.random(),start:it.date,end:it.date,type:'O',unit:b.unit,title:it.title||'(ยังไม่ระบุงาน)',crew:it.crew||'',hl:!!it.hl,photos:[],src:'round',ofOut:''})});
      if(a==='pick'){const c=ST.rounds[ST.active];ST.picks.push({month:ST.active,round:c.turn.round,unit:b.unit,dates:items.filter(i=>!i.hlOnly).map(i=>i.date),by:ST.me.lineId,at:'',pass:!!b.pass});
        const ro=c.ro||c.order;const q=id=>{const v=c.perRound[id];return v===undefined||v===null||v===''?1:+v};let j=c.turn.idx+1;while(j<ro.length&&q(ro[j])<=0)j++;
        if(j>=ro.length){c.turn={round:c.turn.round+1,idx:0};while(c.turn.idx<ro.length&&q(ro[c.turn.idx])<=0)c.turn.idx++;if(c.turn.round>c.rounds)c.status='swap'}else c.turn.idx=j}}
    else if(a==='yield'){const c=ST.rounds[ST.active];const ro=[...(c.ro||c.order)];const i=c.turn.idx;[ro[i],ro[i+1]]=[ro[i+1],ro[i]];c.ro=ro}
    else setTimeout(()=>window.toast&&toast('🧪 ตัวอย่าง: ปุ่มนี้ไม่ได้บันทึกจริง',3000),400);
    await new Promise(z=>setTimeout(z,300));
    return new Response(JSON.stringify(r),{headers:{'Content-Type':'application/json'}});
  };
  window.demoRole=r=>{try{localStorage.setItem('demo_role',r)}catch(e){}location.reload()};
})();
