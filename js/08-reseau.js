'use strict';
/* ---------- réseau : qui est au bout de chaque connecteur ---------- */
let NET=new Map;
function nets(){feeds();NET=new Map;TL=new Map;for(const T of Object.values(S.pl||{}))for(const x of T)if(x.p&&x.l)TL.set(x.p,x.l);const put=(n,c)=>n.forEach((x,i)=>NET.has(x)||NET.set(x,{n,i,c}));if(mode!=='tie')for(const c of S.conns)if(c.route)put([c.s,...c.route.map(g=>g.b)],c);
  for(const t of S.ties)if(!NET.has(t.a)||!NET.has(t.b)){const L=chain(t.id);let n=[L[0].a,...L.map(x=>x.b)],c=null;for(let k=n.length-1;k>=0;k--){const e=NET.get(n[k]);if(e?.c){n=[...e.n.slice(0,e.i),...n.slice(k)];c=e.c;break}}put(n,c)}}
const endOf=(id,k)=>{const e=NET.get(id);if(!e)return null;if(k==='s')return e.n[0]===id?null:e.n[0];const x=e.n.at(-1);return x===id||P.get(x).bay?null:x};
const viaOf=(id,x)=>{const e=NET.get(id),j=e.n.indexOf(x),[a,b]=j<e.i?[j,e.i]:[e.i,j],m=e.n.slice(a+1,b).filter(y=>P.get(y).bay);return j<e.i?m.reverse():m};
const short=id=>{const o=P.get(id);return o.d.proj?(o.d.ports.length>1||o.d.ft?lab(o):o.d.name):named(o)?lab(o):pn(id)};
const named=({p})=>{const m=String(p.n).match(/^(.*?)\s*(\d+)$/),x=(m?m[1]:p.n).trim().toLowerCase(),T=[p.b||'',KS[p.k]].map(y=>y.toLowerCase());return x.length>2&&!T.some(t=>[t,t+' in',t+' out'].includes(x))};
// chaque connecteur montre ce qui lui arrive : le micro branché ou, à défaut, le tout premier point de la ligne (sortie d'appareil ou point de patch)
let TL=new Map,UP=new Map,DW=new Map;
const own=id=>mode==='tie'?'':TL.get(id)||S.nm?.[id]||'';
// check lines : chaque connecteur audio d'un satellite doit aller jusqu'à la console, ou en venir
let CK=new Map;                                          // connecteur incomplet → raison
const conId=()=>{const c=S.projs.find(p=>p.id===S.cur)?.con;return S.devs.some(d=>d.id===c)?c:''};
const ckPorts=()=>{const c=conId();return S.devs.filter(d=>d.proj&&!d.mgr&&d.type!=='bay'&&d.id!==c).flatMap(d=>d.ports.filter(p=>!p.off&&p.k!=='rj45'&&p.k!=='midi').map(p=>p.id))};
function check(){CK=new Map;const con=conId();if(!V.check||mode!=='patch'||!con)return;const at=x=>P.get(x).d.id===con,mgr=x=>P.get(x).d.mgr;
  for(const id of ckPorts()){const d=P.get(id).p.d;let ok=false,why='';
    if(d!=='out'){const up=climb(id).slice(1);if(up.some(at))ok=true;else{const top=up.filter(x=>!mgr(x)).at(-1);why=top?'vient de '+pn(top)+', pas de la console':up.length?'Dante non routé':'rien ne lui arrive'}}
    if(!ok&&d!=='in'){const q=[...(DW.get(id)||[])],seen=new Set([id]);let end='',any=q.length;while(q.length){const x=q.shift();if(seen.has(x))continue;seen.add(x);if(at(x)){ok=true;break}const n=DW.get(x)||[];if(!n.length&&!mgr(x))end=x;q.push(...n)}
      if(!ok&&(d==='out'||any))why=end?'s’arrête à '+pn(end):any?'Dante non routé':'pas branché'}
    if(!ok)CK.set(id,why)}}
function feeds(){UP=new Map;DW=new Map;const add=(a,b)=>{if(UP.has(b)||a===b)return;UP.set(b,a);DW.has(a)?DW.get(a).push(b):DW.set(a,[b])};if(mode!=='tie')for(const c of S.conns)for(const g of c.route||[])add(g.a,g.b);for(const t of S.ties)add(t.a,t.b)}
const climb=id=>{const L=[id];for(let x=UP.get(id);x&&!L.includes(x);x=UP.get(x))L.push(x);return L};
const given=id=>{for(const x of climb(id))if(own(x))return own(x);const q=[...(DW.get(id)||[])],seen=new Set([id]);while(q.length){const x=q.shift();if(seen.has(x))continue;seen.add(x);if(own(x))return own(x);q.push(...(DW.get(x)||[]))}return ''};
const srcOf=id=>{const me=P.get(id).d.mgr?rid(id):id;for(const x of climb(id).slice(1).reverse()){const o=P.get(x);if(o.p.d==='in'&&!o.d.mgr)continue;const y=o.d.mgr?rid(x):x;return y===me||P.get(y).d===P.get(me).d&&P.get(y).p.d==='in'?null:y}return null};
const sig=id=>{const up=climb(id).find(own);if(up)return own(up);const x=srcOf(id);if(x&&P.get(x).d.proj)return short(x);return given(id)||(x?short(x):'')};
