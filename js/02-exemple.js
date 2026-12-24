'use strict';
/* ---------- exemple ---------- */
function mkPorts(groups){const r=[];for(const [d,k,n] of groups){const a=typeof n==='number'?Array.from({length:n},(_,i)=>String(i+1)):n;for(const x of a)r.push({id:uid(),n:x,d,k})}return r}
// les connecteurs sont plus petits depuis la v2 : on resserre les anciens plans d'autant
function shrink(s){for(const o of [...s.rooms,...s.devs]){o.x=Math.round(o.x*.76);o.y=Math.round(o.y*.76)}s.v=2;return s}
function sample(){
  const s={v:1,name:'Mon studio',rooms:[],devs:[],ties:[],conns:[],rules:{pri:'tie',reorder:'ask',loose:false}};
  const R=(name,x,y)=>{const r={id:uid(),name,x,y};s.rooms.push(r);return r.id};
  const D=(room,name,type,x,y,color,cols,...g)=>{const d={id:uid(),room,name,type,x,y,color,cols,ports:mkPorts(g)};s.devs.push(d);return d};
  const T=(a,i,b,j,n)=>{for(let k=0;k<n;k++)s.ties.push({id:uid(),n:s.ties.length+1,a:a.ports[i-1+k].id,b:b.ports[j-1+k].id})};
  const live=R('Grand studio',0,0),cab=R('Cabine voix',0,680),reg=R('Régie',690,0),tec=R('Local technique',690,680);
  D(live,'Batterie','gear',16,48,0,0,['out','mic',['Kick In','Kick Out','Snare Top','Snare Bottom','Hi-hat','Tom 1','Tom 2','Tom basse','OH L','OH R']]);
  D(live,'Basse et guitares','gear',16,372,4,0,['out','mic',['Basse DI','Gtr 57','Gtr 121']]);
  D(live,'Ampli casque','gear',16,514,3,0,['in','line',['Mix L','Mix R','Aux 1','Aux 2']]);
  const wl=D(live,'Boîtier mural XLR','bay',250,48,7,8,['io','mic',16]);
  const nl=D(live,'Plaque RJ45','bay',250,230,7,4,['io','rj45',4]);
  D(live,'Rack Dante','gear',250,372,5,0,['io','rj45',['Primaire','Secondaire']]);
  D(cab,'Voix','gear',16,48,6,0,['out','mic',['Chant lead','Chant 2']]);
  D(cab,'Laptop invité','gear',16,160,5,0,['io','rj45',['Ethernet']]);
  const wc=D(cab,'Boîtier XLR','bay',250,48,7,4,['io','mic',4]);
  const nc=D(cab,'Plaque RJ45','bay',250,150,7,2,['io','rj45',2]);
  const an=D(reg,'Antelope','gear',50,48,1,0,['in','mic',Array.from({length:12},(_,i)=>'Préamp '+(i+1))],['out','line',Array.from({length:8},(_,i)=>'Line '+(i+1))]);
  const pb=D(reg,'Baie de patch XLR','bay',50,440,7,8,['io','mic',24]);
  D(reg,'Moniteurs','gear',400,48,3,0,['in','line',['Gauche','Droite']]);
  D(reg,'Ordinateur','gear',400,170,5,0,['io','rj45',['Ethernet']]);
  const nr=D(reg,'Plaque RJ45','bay',400,270,7,4,['io','rj45',4]);
  const br=D(tec,'Brassage RJ45','bay',50,48,7,6,['io','rj45',12]);
  D(tec,'Switch réseau','gear',340,48,5,4,['io','rj45',8]);
  T(wl,1,an,5,8);T(wl,9,pb,1,8);T(wc,1,pb,9,4);T(nl,1,br,1,4);T(nc,1,br,5,2);T(nr,1,br,7,4);
  return shrink(decor(s));
}
const DRUM=['Kick In','Kick Out','Snare Top','Snare Bottom','Hi-hat','Tom 1','Tom 2','Tom basse','OH L','OH R'];
// modèles : nom, genre (mod : projet, gear : appareil, bay : patch), connecteurs par rangée, groupes
const MODELS=[['Batterie','mod',0,[['out','mic',DRUM]]],['Voix','mod',0,[['out','mic',['Chant']]]],['Ampli guitare','mod',0,[['out','mic',['SM57','R121']]]],['Piano','mod',0,[['out','mic',['Grave','Aigu']]]],['Basse DI','mod',0,[['out','mic',['DI']]]],['Clavier','mod',0,[['out','line',['L','R']]]],['Pistes USB','mod',0,[['out','usb',8]]],['Retour casque','mod',0,[['in','phones',['L','R']]]],['Boîte de reamp','mod',0,[['in','line',['IN']],['out','reamp',['OUT']]],1],['Ampli à reamper','mod',0,[['in','reamp',['IN']],['out','mic',['SM57','R121']]]],['Ordinateur','mod',0,[['io','rj45',['Ethernet']]]],
['Console','gear',0,'OMNI 01-16, DANTE 01-144, USB 01-32'],['Ordinateur DAW (USB)','gear',0,[['out','usb',32],['in','usb',32]]],['Carte son','gear',0,[['in','mic',8],['out','line',8]]],['Préampli','gear',0,[['in','mic',2],['out','line',2]]],['Ampli casque','gear',0,[['in','line',2],['out','phones',8]]],['Reamp','gear',0,[['in','line',2],['out','reamp',2]],1],['Écoutes','gear',0,[['in','line',['Gauche','Droite']]]],['Switch réseau','gear',0,[['io','rj45',8]]],['Ordinateur','gear',0,[['io','rj45',['Ethernet']]]],
['Boîtier mural XLR','bay',8,[['io','mic',8]]],['Baie de patch','bay',12,[['io','line',24]]],['Plaque RJ45','bay',4,[['io','rj45',4]]],['Brassage RJ45','bay',8,[['io','rj45',16]]]];
const siteOf=rid=>S.sites.find(x=>x.id===S.rooms.find(q=>q.id===rid)?.site);
const blank=()=>({v:3,name:'Studio',sites:[],rooms:[],devs:[],ties:[],conns:[],ny:1,projs:[],cur:'',groups:[],vlans:[],rules:{pri:'tie',reorder:'ask',loose:false}});
// ancien studio : un lieu verrouillé + un projet qui reprend les sources
function convert(s){if(!(s.v>=2))shrink(decor(s));const st=uid(),pj=uid(),tied=new Set(s.ties.flatMap(t=>[t.a,t.b])),mob=['Batterie','Basse et guitares','Voix','Laptop invité','Ampli casque','Rack Dante'];
  s.sites=[{id:st,name:s.name||'Studio',locked:true,x:0,y:0}];s.rooms.forEach(q=>q.site=st);s.projs=[{id:pj,name:'Session batterie'}];s.cur=pj;
  for(const d of s.devs)if(d.type==='gear'&&!d.ports.some(p=>tied.has(p.id))&&(mob.includes(d.name)||d.ports.every(p=>p.d==='out')))d.proj=pj;s.v=3;return s}

// racks et VLAN de l'exemple
function decor(s){const R={'Antelope':'Rack régie','Baie de patch XLR':'Rack régie','Brassage RJ45':'Rack réseau','Switch réseau':'Rack réseau'},N={'Rack Dante':0,'Laptop invité':2,'Ordinateur':1};if(!s.vlans)s.vlans=[['10','Dante',7],['20','Studio',4],['30','Invités',1]].map(([n,name,color])=>({id:'vl'+n,n,name,color}));
  for(const d of s.devs){if(d.rack===undefined&&R[d.name])d.rack=R[d.name];if(d.vlan===undefined&&d.name in N&&s.vlans[N[d.name]])d.vlan=s.vlans[N[d.name]].id}return s}
