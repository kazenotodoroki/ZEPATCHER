'use strict';
/* ---------- ordre des entrées ---------- */
const into=d=>S.conns.filter(c=>P.get(c.t).d===d&&!P.get(c.t).bay&&P.get(c.t).p.d==='in');
const inputs=(d,k)=>d.ports.filter(p=>p.d==='in'&&p.k===k);
function orderPlan(d,list,start){if(!list.length)return null;const k=P.get(list[0].t).p.k,ins=inputs(d,k),me=new Set(list.map(c=>c.id)),fix=S.conns.filter(c=>!me.has(c.id)),us=used(fix);
  const locked=new Set(list.filter(c=>c.lock).map(c=>c.t)),free=ins.slice(start).filter(p=>!us.has(p.id)&&!locked.has(p.id));let i=0;
  const want=list.map(c=>c.lock?c:{...c,t:free[i++]?.id});if(want.some(c=>!c.t))return null;
  const r=routeAll([...fix,...want.filter(c=>c.lock)],want.filter(c=>!c.lock));if(!r)return null;const m=new Map(r.map(c=>[c.id,c]));return want.map(c=>m.get(c.id)||c)}
const mainList=d=>{const a=into(d),n={};a.forEach(c=>{const k=P.get(c.t).p.k;n[k]=(n[k]||0)+1});const k=Object.keys(n).sort((x,y)=>n[y]-n[x])[0];return a.filter(c=>P.get(c.t).p.k===k).sort((x,y)=>x.o-y.o)};
function saturated(){for(const d of S.devs){if(d.type!=='gear'||d.mgr)continue;const t=d.ports.filter(p=>p.d==='in'&&p.k!=='dante'&&TI.has(p.id));if(!t.length||t.some(p=>!USED.has(p.id)))continue;
    const L=mainList(d);if(L.length<2)continue;const pos=L.map(c=>P.get(c.t).i);if(pos.every((x,i)=>!i||x>pos[i-1])&&pos[0]===d.ports.indexOf(inputs(d,P.get(L[0].t).p.k)[0]))continue;return {d,L,n:t.length,sig:d.id+L.length}}return null}
function autoOrder(){if(S.rules.reorder!=='auto')return;index();const q=saturated(),pl=q&&orderPlan(q.d,q.L,0);if(pl)applyOrder(pl)}
const applyOrder=pl=>{const m=new Map(pl.map(c=>[c.id,c]));S.conns=S.conns.map(c=>m.get(c.id)||c)};
