'use strict';
/* ---------- routeur : plus court chemin, tie-lines puis patchs ---------- */
function route(s,cand,us,ban){
  const S0=P.get(s),sib=new Set(S0.room===''?S0.d.ports.map(p=>us.get(p.id)?.route?.[0]).filter(Boolean).map(g=>P.get(g.b)?.d.id):[]),cl=cls(S0.p.k),q=[{id:s,via:'',c:0,prev:null}],seen=new Set;
  const ok=(id,from)=>id!==s&&!us.has(id)&&!P.get(id).p.off&&(!from||cls(P.get(id).p.k)===cls(P.get(from).p.k));
  while(q.length){let m=0;for(let i=1;i<q.length;i++)if(q[i].c<q[m].c)m=i;const n=q.splice(m,1)[0],key=n.id+n.via;
    if(seen.has(key))continue;seen.add(key);
    if(n.fin){const r=[];for(let x=n.prev;x.prev;x=x.prev)r.unshift({y:x.via,a:x.prev.id,b:x.id,...(x.tie?{tie:x.tie}:{})});return {t:n.prev.id,r,c:n.c}}
    if(n.id!==s&&cand.has(n.id)){q.push({fin:1,id:n.id,via:'!',c:n.c+cand.get(n.id),prev:n})}
    const o=P.get(n.id);if(n.id!==s&&!o.bay)continue;
    for(const t of TA.get(n.id)||[]){if(LP.has(t.id))continue;const e=t.a===n.id?t.b:t.a;if(!ok(e,t.int?null:n.id)||ban?.has(t.id))continue;const oe=P.get(e);if(!oe.bay&&!cand.has(e))continue;
      q.push({id:e,via:'tie',tie:t.id,c:n.c+1+(S.rules.pri==='bay'&&!oe.bay?30:0),prev:n})}
    if(n.via==='cord'||!canCord(n.id))continue;
    const reach=(rid,extra)=>{for(const e of BR.get(rid)||[]){if(!ok(e,n.id)||!canCord(e))continue;const oe=P.get(e);if(!cand.has(e)&&!(oe.bay&&TA.has(e)))continue;
      q.push({id:e,via:'cord',c:n.c+10+extra+(oe.bay?.01*oe.i:0)+(n.via==='tie'?3:0)+(n.id===s&&o.room===''&&oe.bay?.05*oe.di+(sib.size&&!sib.has(oe.d.id)?2:0):0)+((o.room===''||oe.room==='')&&!o.bay&&!oe.bay?30:0),prev:n})}};
    if(o.room===''||virt(o.p.k))for(const r of S.rooms)reach(r.id,0);else reach(o.room,0);reach('',0);if(S.rules.loose)for(const r of S.rooms)if(r.id!==o.room)reach(r.id,1000);
  }return null}
// route un lot de liaisons dont les deux bouts sont imposés
function routeAll(fixed,pairs){let best=null,seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const lone=used(fixed);let low=0;for(const c of pairs){const r=route(c.s,new Map([[c.t,0]]),lone);if(!r)return null;low+=r.c}
  for(let k=0;k<24;k++){let ps=[...pairs];if(k===1)ps.sort((a,b)=>(TA.has(b.t)?1:0)-(TA.has(a.t)?1:0));if(k===2)ps.reverse();if(k>2)ps=ps.map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
    const ends=new Set(ps.flatMap(c=>[c.s,c.t])),us=used(fixed);for(const e of ends)us.set(e,1);let sum=0,out=new Map,bad=false;
    for(const c of ps){us.delete(c.s);us.delete(c.t);const r=route(c.s,new Map([[c.t,0]]),us);if(!r){bad=true;break}us.set(c.s,1);us.set(c.t,1);for(const g of r.r){us.set(g.a,1);us.set(g.b,1)}sum+=r.c;out.set(c.id,r.r)}
    if(!bad&&(!best||sum<best.sum-.01))best={sum,out};if(best&&best.sum<=low+.5)break}
  return best&&pairs.map(c=>({...c,route:best.out.get(c.id)}))}
const rank=s=>{const o=P.get(s);return o.di*1000+o.i};
const err=m=>{throw {msg:m}};
function cands(s,tg,us,bays){const o=P.get(s),m=new Map,L=tg.port?[tg.port]:tg.dev?S.devs.find(d=>d.id===tg.dev).ports.map(p=>p.id):BR.get(tg.room);
  for(const id of L){const e=P.get(id);if(id===s||us.has(id)||e.p.off||cls(e.p.k)!==cls(o.p.k)&&(tg.port||!S.ties.some(t=>t.int))||!isIn(e))continue;
    if(!tg.port){if(e.d===o.d||e.bay&&!e.pt&&(e.p.d!=='in'||!canCord(id)))continue;if(tg.room&&e.pt!==!!bays)continue;if(!e.pt&&!o.pt&&LV.includes(o.p.k)&&LV.includes(e.p.k)&&o.p.k!==e.p.k&&o.p.k!=='line')continue}
    m.set(id,tg.port?0:.02*e.i+.001*e.di+(cls(o.p.k)!==cls(e.p.k)?0:!e.bay&&o.p.k!==e.p.k?50:0))}return m}
// branche s vers la cible ; renvoie la nouvelle liste
// suit le câblage fixe depuis un point de patch jusqu'à l'appareil au bout
function walk(id,skip){const segs=[];let cur=id,pv=skip;while(segs.length<60&&(cur===id||P.get(cur).bay)){const t=(TA.get(cur)||[]).find(t=>t.id!==pv&&!LP.has(t.id));if(!t)break;const e=t.a===cur?t.b:t.a;segs.push({y:'tie',a:cur,b:e,tie:t.id});cur=e;pv=t.id}return {end:cur,segs}}
const flip=L=>[...L].reverse().map(g=>({...g,a:g.b,b:g.a}));
// branchement à la main : exactement ce qui est tiré, prolongé par le câblage du patch
function manual(cs,s,p,at){const mc=mcOk(s);let start=s,pre=[];let old=oldOf(cs,s,at);if(at&&at!==s&&old?.route&&old.t===at&&P.get(at).bay){start=at;pre=old.route}else if(P.get(s).bay&&!old){const w=walk(s);if(w.segs.length){if(!isOut(P.get(w.end))&&!P.get(w.end).bay)err('« '+pn(s)+' » mène déjà à '+pn(w.end)+' : branchez-y une source.');pre=flip(w.segs);s=w.end;old=mc?undefined:oldOf(cs,s)}}
  if(!fits(P.get(start).p.k,P.get(p).p.k))err('Connecteurs incompatibles : '+KN[P.get(start).p.k]+' vers '+KN[P.get(p).p.k]+'.');
  let us0=used(cs.filter(c=>c!==old)),oc=null;const head=x=>{const c=us0.get(x);return c&&c.s===x&&P.get(x).bay?c:null};const w=head(p)||!P.get(p).bay?{end:p,segs:[]}:walk(p);oc=head(w.end);const tail=[...w.segs,...(oc?.route||[])],t=oc?oc.t:w.end;if(!isIn(P.get(t))&&!P.get(t).bay)err('« '+pn(p)+' » est câblé sur '+pn(t)+', une sortie.');if(t===s||p===start)err('');if(!canCord(start))err('« '+pn(start)+' » est déjà pris par une tie-line.');if(!canCord(p))err('« '+pn(p)+' » est déjà pris par une tie-line.');
  const rest=cs.filter(c=>c!==old&&c!==oc),us=used(rest);for(const x of [p,t,...w.segs.map(g=>g.b)])if(us.has(x))err('« '+pn(x)+' » est déjà pris par '+pn(us.get(x).s)+'.');
  const c={...(old||{id:uid(),o:rank(s)}),s,t,route:[...pre,{y:'cord',a:start,b:p,m:1},...tail]};return {cs:[...rest,c],c,note:''}}
let quick=false;                                       // vrai pendant l'évaluation des destinations
function attach(cs,s,tg,at){
  const so=P.get(s),old=oldOf(cs,s,at);if(tg.port&&mcOk(s)&&!at){const c=cs.find(c=>c.route?.some(g=>g.a===s&&g.b===tg.port));if(c)return {cs,c,same:true}}for(const x of [s,tg.port])if(x&&P.get(x).p.off)err('« '+pn(x)+' » est inaccessible.');if(!isOut(so)&&at&&old?.route){const g=old.route.findLast(g=>g.y==='cord');if(g&&isOut(P.get(g.a)))return attach(cs.filter(c=>c!==old),g.a,tg)}if(!isOut(so))err('« '+pn(s)+' » est une entrée : partez d’une sortie.');
  if(tg.port){const e=P.get(tg.port);if(tg.port===s)err('');if(!isIn(e))err('« '+pn(tg.port)+' » est une sortie : visez une entrée.');if(!at&&!fits(so.p.k,e.p.k))err('Connecteurs incompatibles : '+KN[so.p.k]+' vers '+KN[e.p.k]+'.')}
  if(old&&old.route){const e=P.get(old.t);if(!at&&(tg.port===old.t||tg.dev===e.d.id)||at&&tg.port===at||(tg.room===e.room&&!e.bay))return {cs,c:old,same:true}}
  {const u=used(cs.filter(c=>c!==old));const hd=tg.port&&u.get(tg.port);if(tg.port&&(!hd||hd.s===tg.port&&P.get(tg.port).bay))return manual(cs,s,tg.port,at);
    const D=tg.dev&&S.devs.find(d=>d.id===tg.dev);if(D?.type==='bay'){let best,why;for(const p of D.ports){if(u.has(p.id)||!canCord(p.id)||cls(p.k)!==cls(so.p.k))continue;try{const x=manual(cs,s,p.id,at);if(!P.get(x.c.t).bay)return x;best||=x}catch(e){if(e instanceof Error)throw e;why=e.msg}}if(best)return best;err(why||'Aucun point libre sur '+D.name+'.')}}
  let rest=cs.filter(c=>c!==old),us=used(rest);const base=old||{id:uid(),s,o:rank(s)};
  if(tg.port&&us.has(tg.port)){const oc=us.get(tg.port);
    if(old&&oc.t===tg.port&&!oc.lock){const r=routeAll(rest.filter(c=>c!==oc),[{...base,t:tg.port},{...oc,t:old.t}]);if(r)return {cs:[...rest.filter(c=>c!==oc),...r],c:r[0],note:'Échangé avec '+pn(oc.s)+'.'}}
    err('« '+pn(tg.port)+' » est déjà pris par '+pn(oc.s)+'.')}
  let cd=cands(s,tg,us),r=cd.size&&route(s,cd,us),note='';
  // sinon, tente de libérer un chemin en re-routant les liaisons non verrouillées
  if(!r&&cd.size&&!quick){const fix=rest.filter(c=>c.lock||!c.route),mov=rest.filter(c=>!c.lock&&c.route);let k=0;
    for(const [t] of [...cd].sort((a,b)=>a[1]-b[1])){if(++k>6)break;const all=routeAll(fix,[...mov,{...base,t}]);if(all){const n=all.filter(c=>JSON.stringify(c.route)!==JSON.stringify(cs.find(x=>x.id===c.id)?.route)&&c.id!==base.id).length;return {cs:[...fix,...all],c:all.find(c=>c.id===base.id),note:n+' liaison'+(n>1?'s':'')+' existante'+(n>1?'s':'')+' re-routée'+(n>1?'s':'')+' pour faire de la place.'}}}}
  if(!r&&tg.room){cd=cands(s,tg,us,true);r=cd.size&&route(s,cd,us);if(r)note='Aucun appareil libre : la liaison s’arrête sur un point de patch.'}
  if(!r){const where=tg.port?pn(tg.port):tg.dev?S.devs.find(d=>d.id===tg.dev).name:S.rooms.find(x=>x.id===tg.room).name;
    err(cd.size?'Plus de chemin libre vers '+where+' : toutes les tie-lines possibles sont prises.':'Pas d’entrée '+KN[so.p.k]+' libre dans '+where+'.')}
  const c={...base,t:r.t,route:r.r};return {cs:[...rest,c],c,note}}
function plan(srcs,tg,cs=S.conns,at){let last,notes=[],n=0;
  if(tg.port&&srcs.length>1){const e=P.get(tg.port),L=e.d.ports.slice(e.i).filter(p=>p.d===e.p.d&&p.k===e.p.k&&openIn(p.id)).map(p=>p.id),j=0;
    srcs.forEach((s,i)=>{if(!L[j+i])return;const r=attach(cs,s,{port:L[j+i]});cs=r.cs;last=r.c;n++;r.note&&notes.push(r.note)})}
  else for(const s of srcs){try{const r=attach(cs,s,tg,at);cs=r.cs;last=r.c;n++;r.note&&notes.push(r.note)}catch(e){if(!e.msg&&e instanceof Error)throw e;if(!n)throw e;notes.push(n+' sur '+srcs.length+' branchés. '+e.msg);break}}
  return {cs,c:last,n,note:[...new Set(notes)].join(' ')}}
const cords=c=>(c.route||[]).filter(g=>g.y==='cord').length,tiesOf=c=>(c.route||[]).filter(g=>g.y==='tie').length;
const patches=c=>Math.max(0,cords(c)-1);
const via=c=>{const L=(c.route||[]).slice(0,-1).map(g=>g.b).filter(x=>P.get(x).bay);return L.length?[pn(L.at(-1))]:[]};   // le dernier patch avant l'arrivée
function badge(c){if(!c.route)return '<span class="bad">sans chemin</span>';const v=via(c);return v.length?'via '+v.map(esc).join('<br>puis '):'direct'}
const plain=c=>badge(c).replace(/<br>/g,', ').replace(/<[^>]+>/g,'');
