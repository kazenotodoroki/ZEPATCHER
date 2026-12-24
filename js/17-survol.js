'use strict';
/* ---------- survol : tout le trajet s'illumine ---------- */
function hoverIds(e){let el=e.target;if(!el.closest)return [[]];if(el.closest('svg.w'))el=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.matches('.p'))||el;
  const one=(id,p)=>{const c=S.conns.find(x=>x.id===id);if(!c)return null;const L=outs(c,p);return [litOf(L),L.length>1?pn(p)+' → '+L.map(x=>pn(x.t)).join(', '):pathText(c)]},ch=id=>{const L=chain(id);return L.length?[[...new Set([...L.map(t=>t.id),...fan(L.at(-1).b)])],chainText(L)]:[[]]},p=el.closest('.p');
  if(p){const v=(p.dataset.c||'').split(' ').filter(Boolean);if(!v.length)return [[]];const c0=v.find(x=>S.conns.some(c=>c.id===x));if(c0)return one(c0,p.dataset.port);const A=v.map(ch);const F=fan(p.dataset.port),ends=new Set(F.map(i=>S.ties.find(t=>t.id===i)).filter(t=>!P.get(t.b).bay).map(t=>pn(t.b)));return [[...new Set([...A.flatMap(x=>x[0]),...F])],[...new Set(A.map(x=>x[1]))][0]+(ends.size>1?' (et '+(ends.size-1)+' autre'+(ends.size>2?'s destinations':' destination')+')':'')]}
  const c=el.closest('[data-conn]');if(c&&!c.closest('dialog'))return one(c.dataset.conn)||[[]];const t=el.closest('[data-tie]');if(t)return ch(t.dataset.tie);
  const h=el.closest('.dev>h3');if(h){const id=h.parentNode.dataset.dev,cs=S.conns.filter(c=>connOn(c)&&[c.s,c.t,...(c.route||[]).flatMap(g=>[g.a,g.b])].some(i=>P.get(i).d.id===id));return [cs.map(c=>c.id),'']}
  return [[]]}
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||e.buttons||dlg.open||G||mode==='list'||mode==='ft')return;let [ids,t]=hoverIds(e);if(!ids.length)return light(...base());const h=e.target.closest?.('.dev>h3');if(h&&ids.length)t=ids.length+' liaison'+(ids.length>1?'s passent':' passe')+' par '+h.textContent.trim();light(ids,t)});
