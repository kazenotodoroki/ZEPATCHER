'use strict';
/* ---------- utilitaires ---------- */
const $=i=>document.getElementById(i),dlg=$('dlg'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Math.random().toString(36).slice(2,9);
const I={left:'m14 6-6 6 6 6M19 6l-6 6 6 6',pen:'M4 20h4L19 9l-4-4L4 16ZM13 7l4 4',lock:'M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3',unlock:'M6 11h12v9H6ZM8.500 11V7a3.500 3.500 0 0 1 6.800-1.200',x:'M6 6l12 12M18 6 6 18',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',right:'m9 6 6 6-6 6',menu:'M4 6h16M4 12h16M4 18h16',undo:'M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2',redo:'m15 7 5 5-5 5M20 12H9a5 5 0 0 0 0 10h2',list:'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',plus:'M12 5v14M5 12h14',minus:'M5 12h14',fit:'M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4M9 9h6v6H9Z',full:'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',unfull:'M20 10h-6V4M14 10l6-6M4 14h6v6M10 14l-6 6',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',off:'M3 3l18 18M10 5.300A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.700M6 7a17 17 0 0 0-4 5s4 7 10 7a10 10 0 0 0 4-.900',fold:'m6 15 6-6 6 6',open:'m6 9 6 6 6-6',pull:'M3 7h9M3 12h9M3 17h9M15 8l5 4-5 4',up:'m6 14 6-6 6 6',dn:'m6 10 6 6 6-6',grip:'M8 6h.01M8 12h.01M8 18h.01M15 6h.01M15 12h.01M15 18h.01'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const PAL=['#d9705f','#d99a55','#c7b250','#7fb07e','#6b9fcf','#a28fd0','#cf82a5','#63b3b1'];
const KN={mic:'Micro (XLR)',line:'Ligne',phones:'Casque (headphones)',reamp:'Reamp (instrument)',rj45:'RJ45',dig:'Numérique',midi:'MIDI',hp:'Haut-parleur',usb:'USB (pistes)',soft:'Soft patch',dante:'Dante (canaux)'};
const DN={out:'Sortie',in:'Entrée',io:'Bidirectionnel'};
const virt=k=>k==='usb'||k==='soft'||k==='dante';                // liaison sans câble dédié
const LV=['mic','line','phones','reamp'];                 // niveaux analogiques : mêmes câbles, mêmes patchs
const cls=k=>LV.includes(k)?'ana':k==='usb'||k==='soft'?'virt':k;
const fits=(a,b)=>cls(a)===cls(b)||b==='soft'&&[...LV,'dig','dante'].includes(a);   // un canal en soft patch prend n'importe quelle piste audio
// « OMNI 01-16, DANTE 01-144 » → séries numérotées
const KAUTO=[[/phone|casque|\biem\b|\bears?\b/i,'phones','phones'],[/re-?amp|\binst/i,'reamp','reamp'],[/dante/i,'dante','dante'],[/usb/i,'usb','usb'],[/soft|dca|bus/i,'soft','soft'],[/madi|adat|aes|avb|spdif|s\/pdif|slot|card/i,'dig','dig'],[/rj|eth|lan/i,'rj45','rj45'],[/midi/i,'midi','midi'],[/line|ligne|trs|jack/i,'line','line']];
const autoK=(n,d)=>{const m=KAUTO.find(x=>x[0].test(n));return m?m[d==='out'?2:1]:d==='out'?'line':'mic'};
function parseSer(t){const out=[],bad=[];for(const x of t.split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean)){const m=x.match(/^(.*?)\s*(\d+)\s*(?:-|–|—|à|a|\.\.+)\s*(\d+)$/i);if(!m||+m[3]<+m[2]||+m[3]-+m[2]>255){bad.push(x);continue}out.push({b:m[1].trim(),st:+m[2],n:+m[3]-+m[2]+1,w:m[2].length})}return {out,bad}}
const gnum=(g,i)=>g.b?g.b+' '+String((g.st||1)+i).padStart(g.w||2,'0'):dname(g.k,i+1);
const dname=(k,i)=>(k==='usb'?'USB ':k==='soft'?'Soft ':'')+String(i).padStart(2,'0');
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
