'use strict';
/* ---------- réseau : qui est au bout de chaque connecteur ---------- */
let NET=new Map;
function nets(){NET=new Map;TL=new Map;for(const T of Object.values(S.pl||{}))for(const x of T)if(x.p&&x.l)TL.set(x.p,x.l);const put=(n,c)=>n.forEach((x,i)=>NET.has(x)||NET.set(x,{n,i,c}));if(mode!=='tie')for(const c of S.conns)if(c.route)put([c.s,...c.route.map(g=>g.b)],c);
  for(const t of S.ties)if(!NET.has(t.a)||!NET.has(t.b)){const L=chain(t.id);let n=[L[0].a,...L.map(x=>x.b)],c=null;for(let k=n.length-1;k>=0;k--){const e=NET.get(n[k]);if(e?.c){n=[...e.n.slice(0,e.i),...n.slice(k)];c=e.c;break}}put(n,c)}}
const endOf=(id,k)=>{const e=NET.get(id);if(!e)return null;if(k==='s')return e.n[0]===id?null:e.n[0];const x=e.n.at(-1);return x===id||P.get(x).bay?null:x};
const viaOf=(id,x)=>{const e=NET.get(id),j=e.n.indexOf(x),[a,b]=j<e.i?[j,e.i]:[e.i,j],m=e.n.slice(a+1,b).filter(y=>P.get(y).bay);return j<e.i?m.reverse():m};
const short=id=>{const o=P.get(id);return o.d.proj?(o.d.ports.length>1?lab(o):o.d.name):pn(id)};
// un nom n'apparaît que si la ligne est patchée dans le projet, ou si on lui en donne un
let TL=new Map;
const own=id=>TL.get(id)||S.nm?.[id]||'';
const given=id=>{const e=NET.get(id);if(!e)return own(id);for(let i=e.i;i>=0;i--)if(own(e.n[i]))return own(e.n[i]);if(e.c)return '';for(let i=e.i+1;i<e.n.length;i++)if(own(e.n[i]))return own(e.n[i]);return ''};
const sig=id=>{const g=given(id);if(g)return g;const x=NET.get(id)?.c&&endOf(id,'s');return x&&!(P.get(id).d.mgr&&x===rid(id))?short(x):''};
