'use strict';
/* ---------- modifications, annulation, enregistrement ---------- */
let saver=null,cli=uid(),dbDoc=null,dbReady=false,busy=false,pend=false,dirty=false,lastSeen='';
function commit(fn,msg,bad){const b=JSON.stringify(S);fn();const n=heal();undo.push(b);if(undo.length>80)undo.shift();redo=[];changed();render();if(msg)toast(msg,bad);return n}
function swap(from,to){if(!from.length)return;to.push(JSON.stringify(S));S=JSON.parse(from.pop());heal();if(sel&&!find1(sel))sel=null;if(fol&&!S.conns.some(c=>c.id===fol))fol=null;changed();render()}
function changed(){dirty=true;lsSet('routing-studio',S);clearTimeout(saver);saver=setTimeout(push,700);status(dbDoc?'Enregistrement…':'Enregistré dans ce navigateur')}
const status=t=>$('save').textContent=t;
async function push(){if(!dbDoc||!dbReady)return;if(busy){pend=true;return}busy=true;status('Enregistrement…');
  try{const j=JSON.stringify(S);lastSeen=j;await dbDoc.set({json:j,by:cli,at:Date.now()});dirty=false;status('Enregistré')}catch(e){if(window.zeServeur){status('Serveur injoignable : vos changements restent ici, nouvel essai bientôt');clearTimeout(saver);saver=setTimeout(push,8000)}else status('Lecture seule : vos changements restent dans ce navigateur')}
  busy=false;if(pend){pend=false;push()}}
function valid(s){return s&&Array.isArray(s.rooms)&&Array.isArray(s.devs)&&Array.isArray(s.ties)&&Array.isArray(s.conns)&&s.devs.every(d=>Array.isArray(d.ports)&&(d.proj||d.room===''||s.rooms.some(r=>r.id===d.room)))}
const cid=x=>String(x).replace(/[^\w-]/g,'');
function cleanDev(d){if(d.ft)d.ft=cid(d.ft);d.ports.forEach(p=>{if(p.fr)p.fr=cid(p.fr);if(p.mic!=null)p.mic=String(p.mic)});d.id=cid(d.id);d.room=cid(d.room);if(d.proj){d.proj=cid(d.proj);d.room=''}if(d.grp)d.grp=cid(d.grp);if(d.vlan)d.vlan=cid(d.vlan);d.x=+d.x||12;d.y=+d.y||34;if(d.mgr)d.mgr=1;d.color=(+d.color||0)%PAL.length;d.cols=Math.min(24,+d.cols||0);d.ports.forEach(p=>{p.id=cid(p.id);if(p.b!=null)p.b=String(p.b);if(!KN[p.k])p.k='line';if(!DN[p.d])p.d='io'})}
function cleanNm(m){const o={};for(const [k,v] of Object.entries(m||{}))if(v)o[cid(k)]=String(v);return o}
function cleanTpl(L){return (Array.isArray(L)?L:[]).filter(t=>Array.isArray(t?.ps)&&TT[t.kind]).map(t=>({id:cid(t.id||uid()),name:String(t.name||'Modèle'),kind:t.kind,cols:Math.min(24,+t.cols||0),ps:t.ps.map(p=>({n:String(p.n),d:DN[p.d]?p.d:'io',k:KN[p.k]?p.k:'line',...(p.b?{b:String(p.b)}:{}),...(p.off?{off:true}:{}),...(p.mc?{mc:true}:{})})),int:(Array.isArray(t.int)?t.int:[]).map(x=>[+x[0],+x[1]])}))}
function cleanFts(L){return (Array.isArray(L)?L:[]).filter(f=>Array.isArray(f?.rows)).map(f=>({id:cid(f.id||uid()),name:String(f.name||''),rows:f.rows.map(x=>({id:cid(x.id||uid()),n:String(x.n||''),m:String(x.m||'')}))}))}
function cleanPl(pl){const o={};for(const [k,L] of Object.entries(pl||{}))if(Array.isArray(L))o[k.replace(/[^\w:-]/g,'')]=L.map(x=>({p:x.p?cid(x.p):null,l:String(x.l||''),n:String(x.n||'')}));return o}
function cleanConns(L){for(const c of L){for(const k of ['id','s','t'])c[k]=cid(c[k]);if(c.vlan)c.vlan=cid(c.vlan);for(const g of c.route||[]){g.a=cid(g.a);g.b=cid(g.b);if(g.tie)g.tie=cid(g.tie)}}}
function load(s){const id=x=>String(x).replace(/[^\w-]/g,'');if(!(s.v>=3))convert(s);s.sites=(s.sites||[]).map(x=>({id:id(x.id),name:String(x.name||'Lieu'),locked:!!x.locked,x:+x.x||0,y:+x.y||0}));s.projs=(s.projs||[]).map(p=>({...p,id:id(p.id),name:String(p.name||'Projet')}));if(!s.projs.some(p=>p.id===s.cur))s.cur=s.projs[0]?.id||'';s.groups=(Array.isArray(s.groups)?s.groups:[]).map(g=>({id:id(g.id),name:String(g.name||'Groupe')}));if(!s.ny){s.ny=1;s.auto=true}s.vlans=(Array.isArray(s.vlans)?s.vlans:[]).map(v=>({id:id(v.id),n:String(v.n??''),name:String(v.name??''),color:(+v.color||0)%PAL.length}));s.rules=Object.assign({pri:'tie',reorder:'ask',loose:false},s.rules);
  for(const r of s.rooms){r.id=id(r.id);r.site=id(r.site);r.x=+r.x||0;r.y=+r.y||0}
  if(s.devs.some(d=>d.proj&&d.room))s.auto=true;s.devs.forEach(cleanDev);cleanConns(s.conns);s.pl=cleanPl(s.pl);s.nm=cleanNm(s.nm);s.tpl=cleanTpl(s.tpl);s.fts=cleanFts(s.fts);if(s.rib)s.rib=Array.isArray(s.rib)?s.rib.map(c=>c.map(cid)):undefined;for(const t of s.ties){t.id=id(t.id);t.a=id(t.a);t.b=id(t.b);t.n=+t.n||0;if(t.int)t.int=1;if(t.proj)t.proj=id(t.proj)}
  S=s;heal()}
// un studio d'avant la v3 n'est pas écrasé : on repart de zéro et il reste récupérable
function open3(s){if(s.v>=3)return load(s);const b=blank();b.old=JSON.stringify(s);load(b)}
async function connectDb(){let db=null;try{db=await window.claude?.use?.('db')||await window.zeServeur?.()}catch(e){}if(!db){status('Enregistré dans ce navigateur');return}
  dbDoc=db.doc('studio/main');status('Chargement…');const tm=setTimeout(()=>{if(!dbReady)status('Sauvegarde en ligne injoignable')},10000);
  dbDoc.onSnapshot(sn=>{clearTimeout(tm);if(!sn.exists){if(sn.metadata?.fromCache)return;if(!dbReady){dbReady=true;status('Enregistré');if(dirty)push()}return}
    const v=sn.data(),first=!dbReady;dbReady=true;if(v.by===cli||v.json===lastSeen){return}
    const ae=document.activeElement;if(!first&&ae?.closest?.('.ft')&&ae.value!==ae.defaultValue&&!dirty)ftSave([ae.closest('.ft')]);if(!first&&(dirty||busy))return;
    try{const s=JSON.parse(v.json);if(!valid(s))return;const same=v.json===JSON.stringify(S);lastSeen=v.json;if(same){status('Enregistré');return}
      if(first&&dirty){undo.push(JSON.stringify(S));toast('Version enregistrée chargée. « Annuler » revient à vos modifications.')}
      dirty=false;open3(s);if(first)mode=S.sites.length&&S.projs.length?'patch':'tie';lsSet('routing-studio',S);if(fol&&!S.conns.some(c=>c.id===fol))fol=null;if(sel&&!find1(sel))sel=null;render();if(first)fit();status('Enregistré')}catch(e){}
  },()=>{clearTimeout(tm);status('Enregistré dans ce navigateur')})}
let tt;function toast(m,bad){if(!m)return;const t=$('toast');t.textContent=m;t.className=bad?'bad':'';t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,Math.max(3500,m.length*65))}
const saveV=()=>lsSet('routing-studio-vue',V);
