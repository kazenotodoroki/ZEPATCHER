'use strict';
/* ---------- vue ---------- */
const st=$('stage');
function applyView(){if(V.rib)ribWrap();$('world').style.transform=`translate(${view.x}px,${view.y}px) scale(${view.k})`;}
function fitBox(a,b,c,d){const tp=0,w=st.clientWidth,h=st.clientHeight-tp;view.k=Math.min(1.6,Math.max(.2,Math.min((w-24)/(c-a),(h-24)/(d-b))));view.x=(w-(c-a)*view.k)/2-a*view.k;view.y=tp+(h-(d-b)*view.k)/2-b*view.k;applyView()}
// une pièce qui grandit pousse ses voisines, un lieu qui grandit pousse les suivants
function spread(id,n=0){const a=rm(id);if(!a||n>14)return;const z=rsize(a);for(const b of S.rooms){if(b===a||b.site!==a.site||b.y<=a.y&&b.x<=a.x)continue;const y=rsize(b);if(b.x<a.x+z.w+10&&b.x+y.w>a.x-10&&b.y<a.y+z.h+10&&b.y+y.h>a.y-10){const dx=a.x+z.w+16-b.x,dy=a.y+z.h+16-b.y;if(b.x>a.x&&(dx<=dy||b.y<=a.y))b.x+=dx;else b.y+=dy;spread(b.id,n+1)}}
  if(!n){const L=[...S.sites].sort((p,q)=>ssize(p).x-ssize(q).x);L.forEach((p,i)=>L.slice(i+1).forEach(q=>{const u=ssize(p),v=ssize(q);if(v.x<u.x+u.w+30&&v.y<u.y+u.h&&v.y+v.h>u.y){const d=u.x+u.w+40-v.x;q.x+=d;S.rooms.forEach(o=>{if(o.site===q.id)o.x+=d})}}))}}
function fit(){if(st.hidden)return;if(V.rib)return ribFit();const sat=S.devs.filter(d=>!d.room&&inMode(d)&&showD(d)).map(d=>({x:d.x,y:d.y,w:geo(d).w,h:geo(d).h})),R=S.rooms.filter(r=>showR(r.id));if(!R.length)return;const z=[...R.map(r=>({...r,...rsize(r)})),...S.sites.filter(t=>!V.hide[t.id]).map(ssize),...sat];fitBox(Math.min(...z.map(r=>r.x))-14,Math.min(...z.map(r=>r.y))-14,Math.max(...z.map(r=>r.x+r.w))+14,Math.max(...z.map(r=>r.y+r.h))+14)}
function zoom(f,cx=st.clientWidth/2,cy=st.clientHeight/2){const k=Math.min(3,Math.max(.15,view.k*f));view.x=cx-(cx-view.x)*k/view.k;view.y=cy-(cy-view.y)*k/view.k;view.k=k;applyView()}
const toW=e=>{const b=st.getBoundingClientRect();return {x:(e.clientX-b.left-view.x)/view.k,y:(e.clientY-b.top-view.y)/view.k}};
