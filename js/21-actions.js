'use strict';
/* ---------- actions ---------- */
function openVlan(id){dlg.className='';const v=S.vlans.find(x=>x.id===id)||{id:'',n:'',name:'',color:S.vlans.length%PAL.length};dlg.innerHTML=`<h2>${v.id?'Modifier le VLAN':'Nouveau VLAN'}</h2><div class="q"><label class="f"><span>Numéro</span><input id="vn" type="number" min="1" max="4094" value="${esc(v.n)}"></label><label class="f"><span>Nom</span><input id="vm" value="${esc(v.name)}"></label></div><label class="f"><span>Couleur</span><select id="vx">${['Rouge','Orange','Ocre','Vert','Bleu','Violet','Rose','Turquoise'].map((n,i)=>`<option value="${i}"${i===v.color?' selected':''}>${n}</option>`).join('')}</select></label><p class="note">Un VLAN s’attribue à un appareil réseau (onglet « Détails ») ou à une liaison (cliquez sur le câble).</p><div class="end">${v.id?'<button data-do="vdel">Supprimer</button>':''}<button data-do="close">Annuler</button><button class="pri" data-do="vsave">Enregistrer</button></div>`;vid=v.id;dlg.open||dlg.showModal()}
let vid='';
const DO={
  vsave(){const n=$('vn').value.trim(),name=$('vm').value.trim();if(!n&&!name){$('vn').focus();return}const color=+$('vx').value;dlg.close();commit(()=>{const v=S.vlans.find(x=>x.id===vid);v?Object.assign(v,{n,name,color}):S.vlans.push({id:uid(),n,name,color})},'VLAN enregistré.')},
  vdel(){dlg.close();delete V.mute['v:'+vid];delete V.solo['v:'+vid];saveV();commit(()=>{S.vlans=S.vlans.filter(x=>x.id!==vid);[...S.devs,...S.conns].forEach(o=>{if(o.vlan===vid)delete o.vlan})},'VLAN supprimé.')},
  autoone(){const d=S.devs.find(x=>x.id===ask);let cs=S.conns,n=0,p=0,all=0,to=[],why='';for(const it of pending().filter(x=>x.d===d)){all+=it.ids.length;const r=autoItem(it,cs);if(r){cs=r.cs;n+=r.n;p+=r.p;r.n&&to.push(r.e.name);why=r.why||why}}ask=null;if(!n){render();toast(d.name+' : aucun chemin automatique. '+(why||'Aucun appareil compatible.'),true);return}commit(()=>{S.conns=cs;autoOrder()},d.name+' : '+n+' liaison'+(n>1?'s':'')+' sur '+all+' avec '+[...new Set(to)].join(' et ')+', '+p+' patch'+(p>1?'s':'')+'.'+(n<all&&why?' '+why:''))},
  hand(){ask=null;render()},
  autoall(){const cs=ap.cs,n=cs.length-S.conns.length;dlg.close();ask=null;commit(()=>{S.conns=cs;autoOrder()},n+' liaison'+(n>1?'s':'')+' ajoutée'+(n>1?'s':'')+'.')},
  lpdf(){savePdf()},
  lcopy(){copy(fmt(listRows(),'\t'))},lcsv(){out('patchlist-'+listName().normalize('NFD').replace(/[^\w]+/g,'-').toLowerCase()+'.csv','\ufeff'+fmt(listRows(),';'))},
  site(){modal(`<form data-submit="ssave"><h2>Nouveau lieu</h2>${siteFields('','')}<div class="end"><button type="button" data-do="close">Annuler</button><button class="pri" type="submit">Créer</button></div></form>`);$('sn').required=true},
  ssave(){const n=$('sn').value.trim()||'Lieu',R=linesOf($('sr').value),id=uid();dlg.close();commit(()=>{const x=S.sites.length?Math.max(...S.sites.map(t=>{const z=ssize(t);return z.x+z.w}))+50:0;S.sites.push({id,name:n,locked:false,x,y:0});addRooms(id,R)});mode='tie';sel=null;render();fit();toast(n+' créé. Ajoutez maintenant ses appareils et ses patchs.')},
  room(){const L=S.sites.filter(t=>!t.locked);modal(`<form data-submit="rsave"><h2>Ajouter des pièces</h2>${L.length>1?`<label class="f"><span>Lieu</span><select id="rs">${L.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label>`:`<input type="hidden" id="rs" value="${L[0].id}">`}<label class="f"><span>Pièces, une par ligne</span><textarea id="sr" rows="4" required></textarea></label><div class="end"><button type="button" data-do="close">Annuler</button><button class="pri" type="submit">Ajouter</button></div></form>`)},
  rsave(){const t=$('rs').value,R=linesOf($('sr').value);dlg.close();if(!R.length)return;let id;commit(()=>{id=addRooms(t,R)});sel=id;render();fit()},
  gear(){openForm('gear')},bay(){openForm('bay')},mod(){openForm('mod')},ties(){openTies()},openauto(){openAuto()},proj(){askProj()},projren(){askProj(true)},goproj(){goProject()},
  sadd(){const {out,bad}=parseSer($('sq').value),dir=$('sd')?.value||'io',k=$('sk').value;if(!out.length||bad.length){toast(bad.length?'Non compris : '+bad.join(', ')+'. Écrivez par exemple OMNI 01-16.':'Écrivez par exemple OMNI 01-16, DANTE 01-144.',true);if(!out.length)return}
    if(!F.id&&!F.ser&&F.kind!=='mod'||!F.id&&!F.ser)F.gs=[];F.ser=true;for(const x of out)for(const d of F.kind==='bay'?['io']:dir==='both'?['in','out']:[dir]){const g={d,k:k||autoK(x.b,F.kind==='bay'?'in':d),b:x.b,st:x.st,w:x.w,ps:[]};const same=F.gs.find(q=>q.d===d&&q.k===g.k&&q.b===g.b);if(!g.b)g.w=1;const ps=Array.from({length:x.n},(_,i)=>({n:g.b?gnum(g,i):String(x.st+i)}));if(same){const have=new Set(same.ps.map(p=>p.n));same.ps.push(...ps.filter(p=>!have.has(p.n)))}else F.gs.push({...g,ps})}
    F.sq=bad.join(', ');F.sd=dir;F.cols||=8;drawForm();$('sq').focus()},
  intern(){openInt()},
  isave(){const a=P.get($('ia').value),b=P.get($('ib').value),n=Math.max(1,+$('in').value||1),cut=o=>o.d.ports.slice(o.i).filter(p=>p.d===o.p.d&&!p.off).slice(0,n).map(p=>p.id);dlg.close();addInt(cut(a),cut(b))},
  gadd(){F.gs.push(F.kind==='bay'?newG('io','rj45',4):newG('io','rj45',1));drawForm()},
  fsave(){const f=F,ps=f.gs.flatMap(g=>g.ps.map(p=>({id:p.id||uid(),n:p.n.trim()||'?',d:f.kind==='bay'?'io':g.d,k:g.k,...(g.b?{b:g.b}:{}),...(p.off?{off:true}:{}),...(p.note?{note:p.note}:{})})));if(!ps.length){toast('Ajoutez au moins un connecteur.',true);$('gn0')?.focus();return}
    const id=f.id||uid(),io=ps.every(p=>p.d==='io'),name=f.name.trim()||TT[f.kind][1];$('fr')&&(f.room=$('fr').value);dlg.close();F=null;
    for(const g of f.gs)if(g.b&&g.ps.length>24&&!(f.old||[]).includes(g.d+g.b))V.fold[bkey2({id},f.kind==='bay'||g.d==='in'?'l':'r',g.b)]=1;saveV();
    if(!f.id)setLive(false);commit(()=>{let d=S.devs.find(x=>x.id===id);const cols=f.kind==='bay'?f.cols:io&&ps.length>4?Math.min(8,Math.ceil(ps.length/2)):0;if(d){const mv=d.room!==f.room;Object.assign(d,{name,room:f.room,ports:ps,cols});if(mv)settle(d);else shove(d)}else{d={id,room:f.room,name,type:f.kind==='bay'?'bay':'gear',cols,x:12,y:34,color:S.devs.length%PAL.length,ports:ps,...(f.kind==='mod'?{proj:S.cur}:{})};settle(d);S.devs.push(d)}spread(f.room)});
    
    sel=id;tab=1;fol=null;if(!f.id)setLive(false);if(f.kind==='mod'&&!f.id)ask=id;render();if(!f.id)fit();if(!ask)toast(name+(f.id?' modifié.':' ajouté.'))},
  tsave(){const a=find1($('tf').value),b=find1($('td').value),i=+$('ta').value,j=+$('tb').value,n=Math.max(1,+$('tn').value||1);if(a===b){toast('Choisissez deux appareils différents.',true);return}dlg.close();addTies(a.ports.slice(i),b.ports.slice(j),n)},
  psave(){const n=$('pn').value.trim()||'Projet',id=uid();dlg.close();commit(()=>{S.sites.forEach(t=>t.locked=true);S.projs.push({id,name:n});switchProj(id)});goProject();toast('Projet « '+n+' » créé. Ajoutez ses éléments.')},
  pren(){const n=$('pn').value.trim();dlg.close();if(n)commit(()=>S.projs.find(p=>p.id===S.cur).name=n)},
  projdel(){const p=S.projs.find(x=>x.id===S.cur),n=S.devs.filter(d=>d.proj).length;askDel('Supprimer le projet « '+p.name+' » ?',n+' élément'+(n>1?'s':'')+' et '+S.conns.length+' liaison'+(S.conns.length>1?'s':'')+' seront supprimés. Les lieux et leurs tie-lines ne changent pas.','data-do="pdel"')},
  pdel(){dlg.close();fol=ask=sel=null;commit(()=>{S.projs=S.projs.filter(p=>p.id!==S.cur);S.devs=S.devs.filter(d=>!d.proj);S.ties=S.ties.filter(t=>!t.proj);S.conns=[];S.pl={};delete S.rib;S.cur='';if(S.projs[0])switchProj(S.projs[0].id)},'Projet supprimé. « Annuler » permet de revenir en arrière.');if(!S.projs.length){mode='tie';render()}},
  group(){const L=S.devs.filter(d=>M.has(d.id));if(L.length<2){toast('Sélectionnez au moins deux nodes : cadre à la souris, ou Maj + clic.');return}if(new Set(L.map(d=>d.room)).size>1){toast('Un groupe réunit des nodes d’une même pièce, ou des éléments du projet entre eux.',true);return}const id=uid();commit(()=>{let n=1;while(S.groups.some(g=>g.name==='Groupe '+n))n++;S.groups.push({id,name:'Groupe '+n});S.devs.forEach(d=>{if(M.has(d.id))d.grp=id})});M.clear();sel=id;tab=1;$('right').hidden=false;render();$('en')?.focus();$('en')?.select()},
  ungroup(){const g=sel;sel=null;commit(()=>{S.devs.forEach(d=>{if(d.grp===g)delete d.grp})})},
  ribtg(){V.rib=!V.rib;saveV();RB=null;render();fit()},ribord(){openRib()},ribauto(){dlg.close();commit(()=>{delete S.rib});fit()},
  ribsave(){const C=[];for(const x of RO)x.j&&C.length?C.at(-1).push(x.id):C.push([x.id]);dlg.close();commit(()=>{S.rib=C.map(c=>[...new Set(c)])});fit()},
  tadd(){edT(T=>{T.push({p:null,l:'',n:''})})},tclear(){edT(()=>[],'Patchlist vidée. Déposez vos catégories dans l’ordre voulu.')},treset(){const k=plk(S.devs.find(x=>x.id===listOf),V.pdir);TS.clear();commit(()=>{const n={...S.pl};delete n[k];S.pl=n},'Ordre des connecteurs rétabli.')},
  hideleft(){setLeft(false,innerWidth<640);setTimeout(fit)},showleft(){setLeft(true);setTimeout(fit)},unpatch(){openUnpatch()},
  unall(){const d=find1(sel),q=patchOf(d),ck=i=>!!$(i)?.checked,kill=new Set([...(ck('ud')?q.dan:[]),...(ck('ui')?q.int:[]),...(ck('ut')?q.ties:[])].map(t=>t.id)),cs=ck('uc'),n=kill.size+(cs?q.conns.length:0);dlg.close();if(!n)return;fol=pin=null;
    commit(()=>{S.conns=S.conns.flatMap(c=>cutConn(c,cs?q.on:()=>false,kill));S.ties=S.ties.filter(t=>!kill.has(t.id))},d.name+' dépatché : '+n+' liaison'+(n>1?'s retirées':' retirée')+'.')},
  ihitg(){V.ihi=!V.ihi;saveV();render()},
  mgrtg(){V.mgrOff=!V.mgrOff;sel=null;saveV();RB=null;render();fit()},
  livetg(){setLive(!V.live);render();fit()},
  tidy(){commit(()=>{S.auto=true});fit()},
  foldall(){const on=S.devs.some(d=>!V.fold[d.id]);S.devs.forEach(d=>on?V.fold[d.id]=1:delete V.fold[d.id]);saveV();render();fit()},
  lockall(){goProject()},unlock(){commit(()=>S.sites.forEach(t=>t.locked=false))},
  old(){const o=JSON.parse(S.old);dlg.open&&dlg.close();commit(()=>{load(convert(o))},'Studio précédent repris.');mode='patch';render();fit()},
  showall(){V.hide={};V.mute={};V.solo={};setLive(false);saveV();render()},clear(){fol=null;commit(()=>S.conns=S.conns.filter(c=>c.lock),'Tout est débranché, sauf les liaisons verrouillées.')},
  dup(){const o=find1(sel),id=uid();commit(()=>{const d={...JSON.parse(JSON.stringify(o)),id,name:o.name+' 2',ports:o.ports.map(p=>({...p,id:uid()}))};settle(d);S.devs.push(d);spread(o.room)});sel=id;render()},
  reroute(){const f=S.conns.filter(c=>c.lock),r=routeAll(f,S.conns.filter(c=>!c.lock));r?commit(()=>S.conns=[...f,...r],'Tous les chemins sont recalculés.'):toast('Impossible de tout router avec les tie-lines disponibles. Rien n’a changé.',true)},
  alt(){const c=S.conns.find(x=>x.id===fol),us=used(S.conns.filter(x=>x!==c));for(const g of c.route||[])if(g.tie)(alts[c.id]??=new Set).add(g.tie);let r=route(c.s,new Map([[c.t,0]]),us,alts[c.id]);if(!r){delete alts[c.id];r=route(c.s,new Map([[c.t,0]]),us)}
    if(!r||JSON.stringify(r.r)===JSON.stringify(c.route)){toast('Pas d’autre chemin libre pour cette liaison.');return}commit(()=>{S.conns.find(x=>x.id===fol).route=r.r},'Nouveau chemin.')},
  lock(){commit(()=>{const c=S.conns.find(x=>x.id===fol);c.lock=!c.lock})},unplug(){unplug(fol)},unfol(){fol=null;render()},
  close(){dlg.close()},order(){const {L,pl}=order,os=L.map(c=>c.o).sort((a,b)=>a-b);commit(()=>applyOrder(pl.map((c,i)=>({...c,o:os[i]}))),order.d.name+' : entrées remises dans l’ordre.');dlg.close()},
  sheet(){dlg.close();copy(sheet('\t'))},csv(){out('feuille-de-patch.csv','\ufeff'+sheet(';'));dlg.open&&dl&&dlg.close()},json(){out('studio.json',JSON.stringify(S,null,1));dlg.open&&dl&&dlg.close()},import(){dlg.close();$('file').click()},
  blank(){dlg.close();const o=S.old;replace({...blank(),...(o?{old:o}:{})},'')},demo(){dlg.close();replace(demo(),'Studio d’exemple chargé.')}};
const alts={};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(st.contains(b)&&(d.port||d.all)){if(e.detail===0){const g={t:b,y:'link',port:d.port,L:d.all?{srcs:outsOf(d.all)}:mode==='tie'?{srcs:[d.port]}:origin(d.port)};tap(g)}return}
  if(d.do)DO[d.do]();else if(d.eye){V.hide[d.eye]?delete V.hide[d.eye]:V.hide[d.eye]=1;saveV();render()}else if(d.fold){V.fold[d.fold]?delete V.fold[d.fold]:V.fold[d.fold]=1;saveV();render()}
  else if(d.sel){sel=d.sel;tab=1;if(innerWidth<640)$('left').hidden=true;render()}else if(d.conn)follow(d.conn,fol!==d.conn);else if(d.order)openOrder(d.order);else if(d.skip){V.skip=d.skip;saveV();render()}
  else if(d.go){const rn=V.rib&&RB?.nodes.find(o=>o.d===P.get(d.go)?.d),p=rn?{x:rn.x+rn.w/2,y:rn.y+(rn.g.m.get(d.go)||0)}:pos(d.go);if(p){view.k=Math.max(view.k,1.3);view.x=st.clientWidth/2-p.x*view.k;view.y=st.clientHeight/2-p.y*view.k;applyView()}}
  else if(d.model){const m=MODELS[d.model];F.name=m[0];F.cols=m[2];if(typeof m[3]==='string'){F.gs=[];F.ser=true;F.sq=m[3];F.sd='both';drawForm();DO.sadd()}else{F.gs=m[3].map(g=>newG(...g));drawForm()}$('fn').focus();$('fn').select()}
  else if(d.gx){F.gs.splice(+d.gx,1);drawForm()}else if(d.edit){const o=find1(d.edit);openForm(o.proj?'mod':o.type,o)}
  else if(d.lock){const t=S.sites.find(x=>x.id===d.lock),was=t.locked;commit(()=>S.sites.find(x=>x.id===d.lock).locked=!was,was?t.name+' déverrouillé.':t.name+' verrouillé.');if(was&&mode!=='tie'){mode='tie';fol=null;render()}}
  else if(d.exp){V.exp||={};V.exp[d.exp]?delete V.exp[d.exp]:V.exp[d.exp]=1;saveV();render()}
  else if(d.mute||d.solo){const m=d.mute?V.mute:V.solo,k=d.mute||d.solo;m[k]?delete m[k]:m[k]=1;saveV();render()}
  else if(d.pdir){V.pdir=d.pdir;TS.clear();saveV();render()}else if(d.tu)edT(T=>{T[d.tu]={...T[d.tu],p:null}});else if(d.tx)edT(T=>T.filter((_,i)=>TS.has(+d.tx)?!TS.has(i):i!==+d.tx))
  ;else if(d.tsel){const i=+d.tsel;if(e.shiftKey&&TA0!=null)for(let k=Math.min(i,TA0);k<=Math.max(i,TA0);k++)TS.add(k);else TS.has(i)?TS.delete(i):TS.add(i);TA0=i;lists()}
  else if(d.vlan)openVlan(d.vlan);else if(d.list){listOf=d.list;$('lists').scrollTop=0;render()}else if(d.show){const c=USED.get(d.show),t=TA.get(d.show);mode=S.projs.length?'patch':'tie';if(c?.route){render();follow(c.id,true)}else{fol=null;pin=t?.[0].id;render();fit()}}
  else if(d.col)commit(()=>find1(sel).color=+d.col);else if(d.deltie){if(dlg.open)dlg.close();const s=new Set(d.deltie.split(','));if(s.has(sel))sel=null;const ik=new Set(S.ties.filter(t=>t.int&&s.has(t.id)).map(t=>t.id)),n=commit(()=>{if(ik.size)S.conns=S.conns.flatMap(c=>cutConn(c,()=>false,ik));S.ties=S.ties.filter(t=>!s.has(t.id))});toast('Retiré.'+(n?' '+n+' liaison(s) re-routée(s).':''))}
  else if(d.del&&!d.ok&&!find1(d.del).ports){const o=find1(d.del),site=o.locked!==undefined,R=site?S.rooms.filter(q=>q.site===o.id):[o],n=S.devs.filter(x=>!x.proj&&R.some(q=>q.id===x.room)).length;
    askDel('Supprimer '+(site?'le lieu':'la pièce')+' « '+o.name+' » ?',(site?R.length+' pièce'+(R.length>1?'s':'')+', ':'')+n+' appareil'+(n>1?'s ou patchs':' ou patch')+' et leurs tie-lines seront supprimés. Vos projets restent, sans les liaisons qui passaient par là.','data-ok="1" data-del="'+o.id+'"')}
  else if(d.del){const id=d.del;dlg.open&&dlg.close();sel=null;fol=null;commit(()=>{const R=new Set(S.rooms.filter(q=>q.id===id||q.site===id).map(q=>q.id));S.devs=S.devs.filter(x=>x.id!==id&&!R.has(x.room));S.rooms=S.rooms.filter(q=>!R.has(q.id));S.sites=S.sites.filter(t=>t.id!==id)},'Supprimé. « Annuler » permet de revenir en arrière.')}
  else if(d.rm){const [i,k]=d.rm.split(',').map(Number);[RO[i],RO[i+k]]=[RO[i+k],RO[i]];RO[0].j=false;drawRib()}else if(d.rx){RO.splice(+d.rx,1);if(RO[0])RO[0].j=false;drawRib()}
  else if(d.mv){const [i,k]=d.mv.split(',').map(Number);moveRow(i,i+k);drawOrder()}});
document.addEventListener('submit',e=>{e.preventDefault();const k=e.target.dataset.submit;if(k)DO[k]();else DO.ssave()});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.gd||t.dataset.gk){const g=F.gs[t.dataset.gd||t.dataset.gk];if(t.dataset.gd)g.d=t.value;else{const o=g.k;g.k=t.value;g.spare=[];if(!g.b)g.ps.forEach((p,i)=>{if(p.n===dname(o,i+1))p.n=dname(g.k,i+1)})}drawNames();return}if(t.dataset.po){const [i,j]=t.dataset.po.split(',');F.gs[i].ps[j].off=!t.checked;t.closest('label').className=t.checked?'':'x';return}
  if(t.dataset.tl){edT(T=>{T[t.dataset.tl].l=t.value.trim()});return}if(t.dataset.tm){edT(T=>{T[t.dataset.tm].n=t.value.trim()});return}
  if(t.dataset.rj){RO[t.dataset.rj].j=t.checked;drawRib();return}if(t.id==='ra'){if(t.value)RO.push({id:t.value,j:false});drawRib();return}
  if(t.id==='fr'){F.room=t.value;return}if(t.id==='tnn'){tieN=Math.max(1,Math.min(256,+t.value||1));render();return}if(t.id==='tf'||t.id==='td'){tieOpts(t.id);return}if(t.id==='pj'){fol=ask=sel=null;commit(()=>switchProj(t.value));return}
  if(t.id==='vt'){V.ties=t.value;saveV();render()}else if(t.id==='vc'){V.cords=t.checked;saveV();render()}else if(t.id==='vk'){V.col=t.value;saveV();render()}else if(t.id==='lu'){V.onlyUsed=t.checked;saveV();render()}
  else if(t.dataset.note)commit(()=>{P.get(t.dataset.note).p.note=t.value});else if(t.dataset.ap){ap.items[t.dataset.ap].on=t.checked;drawAuto()}else if(t.dataset.ad){ap.items[t.dataset.ad].want=t.value;drawAuto()}
  else if(t.id==='erk')commit(()=>find1(sel).rack=t.value.trim());else if(t.id==='etg')commit(()=>find1(sel).tags=t.value.trim());else if(t.id==='evl')commit(()=>find1(sel).vlan=t.value);else if(t.id==='cvl')commit(()=>S.conns.find(c=>c.id===fol).vlan=t.value)
  else if(t.id==='en')commit(()=>find1(sel).name=t.value||'Sans nom');else if(t.id==='eco')commit(()=>find1(sel).cols=Math.max(0,Math.min(24,+t.value||0)));else if(t.id==='ety')commit(()=>{const o=find1(sel);o.type=t.value;if(o.type==='bay'){o.ports.forEach(p=>p.d='io');o.cols||=8}});
  else if(t.dataset.grp){const [d,k]=t.dataset.grp.split('|'),L=t.value.split('\n').map(x=>x.trim()).filter(Boolean);commit(()=>{const o=find1(sel),old=o.ports.filter(p=>p.d===d&&p.k===k),nw=L.map((n,i)=>({id:old[i]?.id||uid(),n,d,k})),at=o.ports.findIndex(p=>p.d===d&&p.k===k),rest=o.ports.filter(p=>!(p.d===d&&p.k===k)),b=o.ports.slice(0,at).filter(p=>rest.includes(p)).length;rest.splice(b,0,...nw);o.ports=rest;spread(o.room)})}
  else if(t.name==='pri'||t.name==='reorder')commit(()=>S.rules[t.name]=t.value);else if(t.id==='rl')commit(()=>S.rules.loose=t.checked);else if(t.id==='os'){order.start=+t.value;drawOrder()}});
document.addEventListener('input',e=>{if(e.target.id==='find'){find=e.target.value;$('cl').innerHTML=connList()}});
document.addEventListener('keydown',e=>{const f=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);if(e.key==='Escape'&&!dlg.open){if(G?.L){G=null;pts.clear();endLink()}else if(arm)arm=null;else{fol=pin=null;sel=null;M.clear()}render()}
  if(e.key==='Enter'&&e.target.id==='find'){const b=$('cl').querySelector('[data-conn]');b&&follow(b.dataset.conn,true)}
  if(f||dlg.open)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='g'){e.preventDefault();if(e.shiftKey){if(S.groups.some(g=>g.id===sel))DO.ungroup()}else DO.group()}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?swap(redo,undo):swap(undo,redo)}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();swap(redo,undo)}
  else if((e.key==='Delete'||e.key==='Backspace')&&(fol||sel||M.size)){e.preventDefault();if(fol)return unplug(fol);const o=sel&&find1(sel);if(o?.a&&editable(o)){sel=null;commit(()=>S.ties=S.ties.filter(t=>t.id!==o.id));return}const L=S.devs.filter(d=>(M.has(d.id)||d.id===sel)&&editable(d)&&!d.mgr);if(L.length)commit(()=>S.devs=S.devs.filter(d=>!L.includes(d)),L.map(d=>d.name).join(', ')+' supprimé. « Annuler » pour revenir.')}});
[['un','undo'],['re','redo'],['zi','plus'],['zo','minus'],['zf','fit']].forEach(([i,n])=>$(i).innerHTML=ic(n));
$('un').onclick=()=>swap(undo,redo);$('re').onclick=()=>swap(redo,undo);$('zi').onclick=()=>zoom(1.25);$('zo').onclick=()=>zoom(.8);$('zf').onclick=fit;$('mn').onclick=openMenu;
$('ml').onclick=()=>{mode='list';arm=null;fol=null;render()};
$('mp').onclick=()=>goProject();$('mt').onclick=()=>{mode='tie';arm=fol=ask=null;sel=null;render();fit()};
function setLeft(on,keep){$('left').hidden=!on;$('lo').hidden=on||innerWidth<640;if(!keep){V.noleft=!on;saveV()}}
$('lo').innerHTML=ic('left');
const side=(a,b)=>()=>{const w=$(a).hidden;if(a==='left')setLeft(w,innerWidth<640);else $(a).hidden=!w;if(w&&innerWidth<640)$(b).hidden=true;setTimeout(()=>mode!=='list'&&fit())};$('bl').onclick=side('left','right');$('br').onclick=side('right','left');
[0,1,2].forEach(i=>$('t'+i).onclick=()=>{tab=i;render()});
