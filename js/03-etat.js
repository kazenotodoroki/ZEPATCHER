'use strict';
/* ---------- état et index ---------- */
let S=blank(),P,TA,BR,USED;                       // ports, tie-lines par port, ports par salle, port -> liaison
let V=Object.assign({hide:{},fold:{},ties:'all',cords:true,skip:'',mute:{},solo:{},col:'type',shut:{},onlyUsed:false,exp:{},live:false,rib:false,mgrOff:false,ihi:false,flow:true,solid:false,fth:{},noleft:false,pdir:'in'},lsGet('routing-studio-vue')||{});
let undo=[],redo=[],mode='tie',tab=0,sel=null,fol=null,arm=null,view={x:0,y:0,k:1},tieN=1,find='',order=null,ask=null,M=new Set,listOf='',lit='';
function index(){P=new Map;TA=new Map;BR=new Map([['',[]],...S.rooms.map(r=>[r.id,[]])]);
  const INT=new Set(S.ties.filter(t=>t.int).flatMap(t=>[t.a,t.b]));S.devs.forEach((d,di)=>d.ports.forEach((p,i)=>{const o={p,d,i,di,pt:d.type==='bay',bay:d.type==='bay'||INT.has(p.id),room:d.room};P.set(p.id,o);BR.get(d.room)?.push(p.id)}));
  S.ties=S.ties.filter(t=>P.has(t.a)&&P.has(t.b)&&!P.get(t.a).p.off&&!P.get(t.b).p.off);for(const t of S.ties)for(const e of [t.a,t.b])TA.has(e)?TA.get(e).push(t):TA.set(e,[t]);
  LP=new Set(S.ties.filter(isLoop).map(t=>t.id));LI=new Set(S.ties.filter(isLoop).map(t=>t.b));TO=new Set(S.ties.filter(t=>!LP.has(t.id)).map(t=>t.a));TI=new Set(S.ties.map(t=>t.b));USED=used(S.conns);ALSO=new Map;for(const c of S.conns)for(const x of new Set([c.s,c.t,...(c.route||[]).flatMap(g=>[g.a,g.b])]))ALSO.has(x)?ALSO.get(x).push(c):ALSO.set(x,[c])}
let ALSO=new Map;                                      // toutes les liaisons qui passent par un connecteur
// multicast : une sortie autorisée à alimenter plusieurs entrées
const mcAble=o=>!!o&&!o.pt&&!o.d.mgr&&!o.p.off&&o.p.d!=='in'&&o.p.k!=='rj45',mcOk=id=>{const o=P.get(id);return !!o?.p.mc&&mcAble(o)};
const oldOf=(cs,s,at)=>{const L=cs.filter(c=>c.s===s);return mcOk(s)||L.length>1?at&&at!==s?L.find(c=>c.t===at):undefined:L[0]};
// retour interne : une sortie renvoyée dans une entrée du même appareil. Elle n'occupe pas la sortie.
let LP=new Set,LI=new Set;const isLoop=t=>{if(!t.int)return false;const a=P.get(t.a),b=P.get(t.b);return !!a&&!!b&&!a.d.mgr&&a.p.d==='out'&&b.p.d==='in'};
let TO,TI;                                            // points dont la sortie / l'entrée porte une tie-line
const gside=o=>o.p.d==='in'||o.p.d==='io'&&o.d.ports.filter(p=>p.d==='io').length>4?'l':'r';
const taken=(id,side)=>{const o=P.get(id);return !!o.p.off||(o.bay?(side==='l'?TI:TO).has(id):TA.has(id))};
const dead=(id,side)=>!(P.get(id).p.k==='dante'&&!P.get(id).p.off&&MG())&&taken(id,side)&&!(mode==='patch'&&USED.has(id));
function used(cs){const m=new Map;for(const c of cs){m.set(c.s,c);m.set(c.t,c);for(const g of c.route||[]){m.set(g.a,c);m.set(g.b,c)}}return m}
const canCord=id=>!P.get(id).p.off&&!(P.get(id).p.k==='dante'&&MG())&&!LI.has(id)&&(P.get(id).bay?!(TI.has(id)&&TO.has(id)):!TA.has(id));
const KS={mic:'MIC',line:'LINE',phones:'PHONES',reamp:'REAMP',rj45:'RJ45',dig:'DIGITAL',midi:'MIDI',hp:'HP',usb:'USB',soft:'SOFT',dante:'DANTE'},pad2=n=>String(n).padStart(2,'0');
// nom affiché : TYPE IN 05, sauf si le connecteur a un nom à lui
function lab(o){const {p,d}=o,m=String(p.n).match(/^(.*?)\s*(\d+)$/),T=p.b||KS[p.k];if(m&&d.type==='bay'&&!p.b&&['',KS[p.k].toLowerCase()].includes(m[1].trim().toLowerCase()))return pad2(+m[2]);if(m&&['',T.toLowerCase(),KS[p.k].toLowerCase()].includes(m[1].trim().toLowerCase()))return T+(d.type==='bay'||p.d==='io'?'':p.d==='in'?' IN':' OUT')+' '+pad2(+m[2]);return m&&!d.proj&&m[1]?m[1].trim()+' '+pad2(m[2]):p.n}
const pn=id=>{const o=P.get(id);if(!o)return '?';const l=String(lab(o));return l.toLowerCase().startsWith(o.d.name.toLowerCase()+' ')?l:o.d.name+' '+l};
const isIn=o=>o.pt||o.p.d!=='out',isOut=o=>o.pt||o.p.d!=='in';
const tn=t=>t.auto?'Dante':t.int?'interne':'T'+pad2(t.n);
