'use strict';
/* ---------- démarrage ---------- */
function demo(){const keep=S;S=sample();index();const by=n=>S.devs.find(d=>d.name===n),go=(s,t)=>{S.conns=plan(s,t).cs;index()};
  go(by('Batterie').ports.map(p=>p.id),{dev:by('Antelope').id});go([by('Laptop invité').ports[0].id],{dev:by('Switch réseau').id});go([by('Rack Dante').ports[0].id],{dev:by('Switch réseau').id});
  const a=by('Antelope').ports.filter(p=>p.d==='out');go([a[0].id,a[1].id],{dev:by('Moniteurs').id});const r=S;S=keep;return convert(r)}
function start(d){const l=d?.S||lsGet('routing-studio');try{valid(l)?open3(l):load(blank())}catch(e){load(blank())}mode=S.sites.length&&S.projs.length?'patch':'tie';
  setLeft(innerWidth>=640&&!V.noleft,true);$('right').hidden=true;render();fit();requestAnimationFrame(fit)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));
hot?.ready?hot.ready(start):start(hot?.data);
// plein écran : tout l'écran si le navigateur l'autorise, sinon toute la page ; les barres disparaissent dans les deux cas
let fsReal=false;
function fsBtn(){const on=document.body.classList.contains('full'),t=on?'Quitter le plein écran (F ou Échap)':'Plein écran (F)';$('zs').innerHTML=ic(on?'unfull':'full');$('zs').title=t;$('zs').setAttribute('aria-label',t)}
function full(on){document.body.classList.toggle('full',on);fsBtn();if(on){try{Promise.resolve(document.documentElement.requestFullscreen?.()).then(()=>{fsReal=!!document.fullscreenElement}).catch(()=>{})}catch(e){}}else if(document.fullscreenElement)document.exitFullscreen();setTimeout(fit,80)}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&fsReal){fsReal=false;if(document.body.classList.contains('full'))full(false)}else setTimeout(fit,80)});
$('zs').onclick=()=>full(!document.body.classList.contains('full'));fsBtn();
let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;setLeft(lw>=640&&!V.noleft,true);if(lw<=1080)$('right').hidden=true;fit()}});
if(!window.claude)dl={save:async({filename,data})=>{const a=document.createElement('a'),u=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}};
document.fonts?.ready.then(()=>{TW.clear();twc=null;if(!G&&!dlg.open&&(mode==='patch'||mode==='tie'))render()});
connectDb();if(window.claude)(async()=>{try{dl=await window.claude?.use?.('downloads')}catch(e){}})();
