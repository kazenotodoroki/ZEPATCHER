'use strict';
/* ---------- géométrie ---------- */
const HD=20,RH=15;
// patché : porte un signal du projet, ou relie deux appareils par du câblage fixe
const live=id=>{const e=NET.get(id);return !!e&&(!!e.c||mode==='tie'||!P.get(e.n[0]).pt&&!P.get(e.n.at(-1)).pt)};
const seen=(d,p)=>force.has(d.id)||!kMuted(p.k)&&(!V.live||live(p.id)||CK.has(p.id));
const blk=(d,p)=>p.b||(!d.proj?KS[p.k]:'');
const bkey2=(d,side,b)=>'#'+d.id+side+b;
// repli d'une série : 0 ouverte, 1 repliée, 2 seulement ce qui est branché (grandes séries à la création, anciens replis)
const fst=k=>V.fold[k]??(V.fold['k'+k.slice(1)]?2:0);
const split=d=>{const sides={l:[],r:[]};d.ports.forEach(p=>{if(!seen(d,p))return;if(d.type==='bay'){sides.l.push(p);sides.r.push(p)}else sides[gside({p,d})].push(p)});
  const heads=(L,sd)=>{const side=d.type==='bay'?'l':sd;const out=[];let last='';for(const p of L){let b=blk(d,p);if(b&&!p.b&&L.filter(q=>blk(d,q)===b).length<2)b='';if(b!==last){last=b;if(b){const all=d.ports.filter(q=>blk(d,q)===b&&(d.type==='bay'||gside({p:q,d})===side));out.push({h:b,side:sd,n:all.length,u:all.filter(q=>NET.has(q.id)).length,f:fst(bkey2(d,side,b))===1,k:p.k,ids:[]})}}const z=b?fst(bkey2(d,side,b)):0;if(z===1){out.at(-1).ids.push(p.id);continue}if(z&&!NET.has(p.id)&&!CK.has(p.id))continue;out.push(p)}return out};return [heads(sides.l,'l'),heads(sides.r,'r')]};
function geo(d){const f=!!V.fold[d.id],[L,R]=split(d),n=Math.max(1,L.length,R.length),m=new Map,ser=!d.proj,w=d.type==='bay'?(ser?200:170):L.length&&R.length?(ser?340:240):L.length?(ser?220:180):(ser?150:d.ports.some(p=>p.mic)?180:116);for(const Q of [L,R])Q.forEach((p,i)=>{const y=f?HD/2:HD+3+RH*i+RH/2;p.h?p.ids.forEach(x=>m.set(x,y)):m.set(p.id,y)});return {w,h:f?HD+1:HD+7+RH*n,m,L,R,f}}
const inMode=d=>!(d.proj&&mode==='tie');
const gof=d=>d.grp&&S.groups.find(g=>g.id===d.grp),memb=g=>S.devs.filter(d=>d.grp===g.id&&inMode(d)),gfold=g=>V.fold[g.id]&&!force.has(g.id);
function gbox(g){const M=memb(g).filter(d=>showD(d));if(!M.length)return null;const x=Math.min(...M.map(d=>d.x)),y=Math.min(...M.map(d=>d.y));if(gfold(g))return {x:x-10,y:y-28,w:140,h:22};return {x:x-10,y:y-28,w:Math.max(...M.map(d=>d.x+geo(d).w))-x+20,h:Math.max(...M.map(d=>d.y+geo(d).h))-y+38}}
function rsize(r){if(foldR(r.id))return {w:170,h:40};let w=150,h=60;for(const d of S.devs)if(d.room===r.id&&inMode(d)&&showD(d)){const g=gof(d);let q;if(g){q=gbox(g);w=Math.max(w,q.x+q.w+16);h=Math.max(h,q.y+q.h+14)}else{q=geo(d);w=Math.max(w,d.x+q.w+18);h=Math.max(h,d.y+q.h+14)}}return {w,h}}
/* rangement automatique : le signal va de gauche à droite */
const lane=d=>{if(d.type==='bay')return 1;const i=d.ports.some(p=>p.d==='in'),o=d.ports.some(p=>p.d==='out');if(i&&o)return 2;if(i)return 3;return o||nio(d)<=4?0:2};
// un node se place toujours à droite de ceux qui l'alimentent
function levels(D){const net=new Map,add=(x,y)=>{const a=P.get(x)?.d,b=P.get(y)?.d;if(a&&b&&a!==b&&D.includes(a)&&D.includes(b)){net.has(a)||net.set(a,new Map);net.get(a).set(b,(net.get(a).get(b)||0)+1)}};S.ties.forEach(t=>add(t.a,t.b));if(mode!=='tie')for(const c of S.conns)for(const g of c.route||[])if(!g.tie)add(g.a,g.b);
  const L=new Map(D.map(d=>[d,lane(d)]));for(let i=0;i<D.length;i++)for(const [a,m] of net)for(const [b,n] of m)if(n>(net.get(b)?.get(a)||0)&&L.get(b)<=L.get(a)&&L.get(a)<20)L.set(b,L.get(a)+1);return L}
const lowly=d=>d.type!=='bay'&&d.ports.every(p=>p.d==='in');   // retours et écoutes : sous le flux, pour ne pas couper les câbles
function flow(units){const cols=[...new Set(units.map(u=>u.c))].sort((a,b)=>a-b);let x=0,H=0;for(const c of cols){const I=units.filter(u=>u.c===c);let y=I.every(u=>u.low)&&H?H+24:0,w=0;const lo=I.every(u=>u.low)&&H>0;for(const u of I){u.put(lo?0:x,y);y+=u.h+16;w=Math.max(w,u.w)}H=Math.max(H,y-16);if(!lo)x+=w+70}return {w:Math.max(0,x-70),h:H}}
function units(D,ox,oy){const U=[],done=new Set,lv=levels(D),lane=d=>lv.get(d);for(const d of D){const g=gof(d);if(!g){const q=geo(d);U.push({ds:[d],c:lane(d),low:lowly(d),w:q.w,h:q.h,put:(x,y)=>{d.x=x+ox;d.y=y+oy}});continue}if(done.has(g))continue;done.add(g);
    const M=D.filter(e=>e.grp===g.id),rel=[],sz=flow(M.map(e=>{const q=geo(e);return {c:lane(e),low:lowly(e),w:q.w,h:q.h,put:(x,y)=>rel.push([e,x,y])}})),f=gfold(g);U.push({ds:M,c:Math.min(...M.map(lane)),w:f?140:sz.w+20,h:f?22:sz.h+38,put:(x,y)=>rel.forEach(([e,a,b])=>{e.x=x+ox+10+a;e.y=y+oy+28+b})})}return U}
// satellites : sources à gauche du réseau, retours à droite, chacun en face de ce qu'il alimente
// appareils hors pièce : en ligne sous les lieux
function row0(){const D=S.devs.filter(d=>!d.room&&!d.proj);if(!D.length||!S.sites.length)return;const Z=S.sites.map(ssize);let x=Math.min(...Z.map(z=>z.x))+20,y=Math.max(...Z.map(z=>z.y+z.h))+40;for(const d of D){d.x=x;d.y=y;x+=geo(d).w+60}}
function orbit(){row0();const D=S.devs.filter(d=>d.proj&&inMode(d));if(!D.length||!S.sites.length)return;const Z=S.sites.map(ssize),x0=Math.min(...Z.map(z=>z.x)),x1=Math.max(...Z.map(z=>z.x+z.w)),y0=Math.min(...Z.map(z=>z.y)),aim=u=>{const Y=u.ds.flatMap(d=>d.ports).map(p=>{const c=USED.get(p.id);if(!c?.route)return null;const g=c.s===p.id?c.route[0].b:c.route.at(-1).a,o=P.get(g);if(!o.d.room)return null;return rm(o.room).y+o.d.y+(geo(o.d).m.get(g)||0)}).filter(y=>y!=null);return Y.length?Math.min(...Y)-30:1e6};
  const U=units(D,0,0);for(const right of [false,true]){const L=U.filter(u=>u.ds.every(lowly)===right).map(u=>[aim(u),u]).sort((a,b)=>a[0]-b[0]);let y=y0;for(const [a,u] of L){if(a<1e6)y=Math.max(y,a);u.put(right?x1+90:x0-90-u.w,y);y+=u.h+22}}}
// la vue « patché seulement » se range toute seule ; vos positions reviennent quand on la quitte
function setLive(on){if(!!V.live===on)return;const all=()=>[...S.sites,...S.rooms,...S.devs];if(on)V.pos=S.auto===false?Object.fromEntries(all().map(o=>[o.id,[o.x,o.y]])):null;else if(V.pos&&S.auto===false)all().forEach(o=>{const q=V.pos[o.id];if(q)[o.x,o.y]=q});V.live=on;if(!on)delete V.pos;saveV()}
function tidy(){if(S.auto===false&&!V.live){for(const d of S.devs)if(inMode(d)&&!d.grp)shove(d);for(const q of S.rooms)spread(q.id);const Rm=rects();for(const d of S.devs){if(d.room||d.grp||!inMode(d)||!Rm.has(d.id))continue;for(let k=0;k<30;k++){const a=Rm.get(d.id),h=[...Rm].find(([i,b])=>i!==d.id&&a.x<b.x+b.w+3&&a.x+a.w>b.x-3&&a.y<b.y+b.h+3&&a.y+a.h>b.y-3);if(!h)break;const b=h[1],mv=[['x',b.x-a.w-56],['x',b.x+b.w+56],['y',b.y+b.h+44]].map(([q,v])=>[q,v,Math.abs(v-a[q])]).sort((p,q)=>p[2]-q[2])[k>6?2:0];a[mv[0]]=mv[1];d.x=a.x;d.y=a.y}}return}for(const r of S.rooms)flow(units(S.devs.filter(d=>d.room===r.id&&inMode(d)),22,32));
  const net=new Map;for(const t of S.ties){const a=P.get(t.a).room,b=P.get(t.b).room;if(a!==b){const k=a+'|'+b;net.set(k,(net.get(k)||0)+1)}}const E=[...net].map(([k,n])=>[...k.split('|'),n]).filter(([a,b,n])=>n>(net.get(b+'|'+a)||0)),col=new Map(S.rooms.map(r=>[r.id,0]));
  for(let i=0;i<S.rooms.length;i++)for(const [a,b] of E)if(col.get(b)<=col.get(a)&&col.get(a)<S.rooms.length)col.set(b,col.get(a)+1);
  let top=0;for(const t of S.sites){const R=S.rooms.filter(q=>q.site===t.id&&showR(q.id));t.x=0;t.y=top;const z=flow(R.map(q=>{const k=rsize(q);return {c:col.get(q.id),w:k.w,h:k.h,put:(x,y)=>{q.x=t.x+PADS+x;q.y=t.y+HS+y}}}));top+=Math.max(z.h+HS+PADS,120)+40}orbit()}
const PADS=12,HS=28;
function ssize(t){const R=S.rooms.filter(q=>q.site===t.id&&showR(q.id));if(!R.length)return {x:t.x,y:t.y,w:230,h:120};const z=R.map(q=>({...rsize(q),x:q.x,y:q.y})),x=Math.min(...z.map(q=>q.x))-PADS,y=Math.min(...z.map(q=>q.y))-HS;return {x,y,w:Math.max(...z.map(q=>q.x+q.w))+PADS-x,h:Math.max(...z.map(q=>q.y+q.h))+PADS-y}}
let force=new Set;                                    // éléments révélés parce qu'on suit une liaison
const showR=id=>id===''||force.has(id)||!(V.live&&!S.devs.some(d=>d.room===id&&inMode(d)&&d.ports.some(p=>live(p.id))))&&!V.hide[id]&&!V.hide[rm(id)?.site],foldR=id=>V.fold[id]&&!force.has(id),showD=d=>!(d.mgr&&V.mgrOff)&&force.has(d.id)||!V.hide[d.id]&&!(d.grp&&V.hide[d.grp])&&!(d.proj&&(mode==='tie'||V.mute['l:proj']))&&!(d.mgr&&V.mgrOff)&&!(d.ports.length&&!d.ports.some(p=>seen(d,p)));
const locked=rid=>rid===''?S.sites.length>0&&S.sites.every(t=>t.locked):!!siteOf(rid)?.locked;
const editable=o=>!o||o.auto?false:o.int&&o.proj?mode!=='tie':o.a?!locked(P.get(o.a).room)&&mode==='tie':o.proj?mode!=='tie':o.ports?mode==='tie'&&!locked(o.room):o.site?mode==='tie'&&!locked(o.id):mode==='tie'&&!o.locked;
const SAT={id:'',name:'Hors pièce',site:'',x:0,y:0};            // hors pièce : les satellites du projet
const rm=id=>id===''?SAT:S.rooms.find(r=>r.id===id);
function pos(id,side){const o=P.get(id),r=rm(o.room);if(!o.pt)side=gside(o);side||='l';const sg=side==='l'?-1:1;if(!showR(r.id))return null;if(foldR(r.id))return {x:r.x+(side==='l'?0:170),y:r.y+20,s:sg,f:r.id,n:r.id};if(!showD(o.d))return null;
  const gr=gof(o.d);if(gr&&gfold(gr)){const b=gbox(gr);return {x:r.x+b.x+(side==='l'?0:b.w),y:r.y+b.y+11,s:sg,f:gr.id,n:gr.id}}const g=geo(o.d);if(!g.m.has(id))return null;return {x:r.x+o.d.x+(side==='l'?0:g.w),y:r.y+o.d.y+g.m.get(id),s:sg,f:g.f?o.d.id:0,n:o.d.id}}
// côté libre d'un point de patch, opposé à sa tie-line
const fside=(id,out)=>TO.has(id)&&!TI.has(id)?'l':TI.has(id)&&!TO.has(id)?'r':out?'r':'l';
const ends=g=>{if(g.y!=='tie')return [pos(g.a,fside(g.a,true)),pos(g.b,fside(g.b,false))];const t=S.ties.find(x=>x.id===g.tie);return [pos(g.a,g.a===t.a?'r':'l'),pos(g.b,g.b===t.a?'r':'l')]};
// tracé à angles droits, coins arrondis
function poly(pts,rad=4){const Q=[];for(const p of pts){const n=Q.length;if(n&&Math.abs(Q[n-1][0]-p[0])<.05&&Math.abs(Q[n-1][1]-p[1])<.05)continue;Q.push(p)}const f=n=>+n.toFixed(2);let d=`M${f(Q[0][0])} ${f(Q[0][1])}`;for(let i=1;i<Q.length-1;i++){const [p,q,n]=[Q[i-1],Q[i],Q[i+1]],l1=Math.hypot(q[0]-p[0],q[1]-p[1]),l2=Math.hypot(n[0]-q[0],n[1]-q[1]),k=Math.min(rad,l1/2,l2/2);if(k<.5){d+=`L${f(q[0])} ${f(q[1])}`;continue}d+=`L${f(q[0]-(q[0]-p[0])/l1*k)} ${f(q[1]-(q[1]-p[1])/l1*k)}Q${f(q[0])} ${f(q[1])} ${f(q[0]+(n[0]-q[0])/l2*k)} ${f(q[1]+(n[1]-q[1])/l2*k)}`}const z=Q.at(-1);return Q.length<2?d+'h.01':d+`L${f(z[0])} ${f(z[1])}`}
// patch interne : le trait passe entre deux lignes de texte, jamais sur un nom
const inl=(x1,y1,x,x2,y2)=>{const q=x2<x1?-5:5;return poly([[x1,y1],[x1+q,y1],[x1+q,y1+7],[x,y1+7],[x,y2+7],[x2-q,y2+7],[x2-q,y2],[x2,y2]],2)};
function elbow(a,b,o=0){const dx=b.x-a.x,sa=a.s||(dx>=0?1:-1),sb=b.s||(b.s===0?-sa:dx>=0?-1:1);if(sa*dx>12&&sb===-sa){const x=(a.x+b.x)/2+o;return poly([[a.x,a.y],[x,a.y],[x,b.y],[b.x,b.y]])}const x1=a.x+sa*(16+Math.abs(o)),x2=b.s===0?b.x:b.x+sb*(16+Math.abs(o)),y=b.s===0?b.y:Math.abs(b.y-a.y)<30?Math.max(a.y,b.y)+30+o:(a.y+b.y)/2+o;return poly([[a.x,a.y],[x1,a.y],[x1,y],[x2,y],[x2,b.y],[b.x,b.y]])}
// couloir partagé : chaque fil a sa propre verticale, dans l'ordre qui croise le moins
function lanes(I,lo,hi,max=5){const c1=new Map,c2=new Map,K=new Map,up=(m,k)=>m.set(k,(m.get(k)||0)+1),k1=o=>o.n1+'|'+o.y1.toFixed(1),k2=o=>o.n2+'|'+o.y2.toFixed(1);I=I.filter(o=>Math.abs(o.y1-o.y2)>.6||(o.lx=(lo+hi)/2,false));I.forEach(o=>{up(c1,k1(o));up(c2,k2(o))});let id=0;
  for(const o of I){const k=c1.get(k1(o))>1?'a'+k1(o):c2.get(k2(o))>1?'b'+k2(o):id++;K.has(k)||K.set(k,{o:[],A:[],B:[],a:1e9,b:-1e9});const g=K.get(k);g.o.push(o);g.A.push(o.y1);g.B.push(o.y2);g.a=Math.min(g.a,o.y1,o.y2);g.b=Math.max(g.b,o.y1,o.y2)}
  const L=[...K.values()],dn=g=>g.B[0]>g.A[0],x=(l,q)=>{let n=0;for(const y of l.B)if(y>q.a+.1&&y<q.b-.1)n++;for(const y of q.A)if(y>l.a+.1&&y<l.b-.1)n++;for(const y of l.B)for(const z of q.A)if(Math.abs(y-z)<.6)n+=3;return n};
  L.sort((p,q)=>dn(p)-dn(q)||(dn(p)?q.A[0]-p.A[0]:p.A[0]-q.A[0]));for(let t=0,ch=true;ch&&t<L.length;t++){ch=false;for(let i=1;i<L.length;i++)if(x(L[i],L[i-1])<x(L[i-1],L[i])){[L[i-1],L[i]]=[L[i],L[i-1]];ch=true}}
  const g=L.length>1?Math.min(max,(hi-lo)/(L.length-1)):0,x0=(lo+hi)/2-g*(L.length-1)/2;L.forEach((q,i)=>q.o.forEach(o=>o.lx=x0+i*g));return [x0,x0+g*Math.max(0,L.length-1)]}
