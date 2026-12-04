/* Enseignant uniquement : génération d'une seconde évaluation complète. */
(()=>{
'use strict';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const variant=s=>/ulis/.test(norm(s))?'ulis':/amenag/.test(norm(s))?'amenage':'standard';
const bars={standard:[2.25,2.25,6,2.5,3.25,3.75],amenage:[2.25,2.25,4.25,2.75,4.75,3.75],ulis:[2.75,1.5,2.5,2.75,1.5,2.75,1.5,1.5,1.5,1.75]};
const fr=n=>Number(n.toFixed(5)).toLocaleString('fr-FR',{useGrouping:false});
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function generate(row){
 const v=variant(row.subject),u=v==='ulis',a=v==='amenage',groups=new Map(),initial=Number(row.initial);
 const weak=[...row.questions].sort((a,b)=>a.rate-b.rate||b.loss-a.loss).filter(q=>q.rate<.67).slice(0,2).map(q=>Number(q.number));
 let n=0,scene=null;
 const scenes=[
  ['inventaire','1. Identifier les grandeurs','Au laboratoire, les scientifiques doivent identifier les mesures notées sur les prélèvements.'],
  ['mesures','2. Préparer les relevés','Pour comparer les relevés des équipes, les scientifiques doivent utiliser les mêmes unités.'],
  ['proportion','3. Vérifier la proportionnalité','Une équipe mesure les masses de plusieurs prélèvements de pétrole.'],
  ['fuite','4. Estimer la masse déversée','Les scientifiques doivent estimer la masse de pétrole libérée par une fuite.'],
  ['melange','5. Comprendre la superposition','Les scientifiques mélangent le pétrole et l’eau de mer, puis laissent reposer le mélange.']
 ];
 function set(i,doc){const [mission,title,context]=scenes[i];scene={mission,title,context,...(doc?{document:doc}:{})};}
 function add(g,question,kind,answer,options,weight=1){
  if(!groups.has(g))groups.set(g,[]);
  const it={id:'i'+(++n),group:g,question,kind,answer,weight,...scene};
  if(options)it.options=shuffle(options);groups.get(g).push(it);return it;
 }
 const num=(g,q,x,w)=>add(g,q,'number',x,undefined,w);
 const choose=(g,q,correct,wrong,w)=>add(g,q,'choice',correct,[correct,...wrong],w);
 const multiple=(g,q,correct,wrong,w)=>add(g,q,'multiple',correct,[...correct,...wrong],w);
 const field=(it,unit='')=>({field:it.id,unit});
 const table=(title,rows,items)=>{items.forEach(it=>{it.grid={title,rows};});};
 const volume='Espace occupé par la matière',masse='Quantité de matière';
 const wrong=['Surface occupée par un objet','Température de la matière'];
 set(0);
 if(u){
  const m=choose(1,'Associer le mot masse à sa définition.',masse,[volume,'Température']);
  const vo=choose(1,'Associer le mot volume à sa définition.',volume,[masse,'Température']);
  const munit=choose(2,'Choisir l’unité de masse.','kg',['L','m³']);
  table('Associer les grandeurs et leurs définitions',[['Grandeur','Définition'],['Masse',field(m)],['Volume',field(vo)]],[m,vo]);
  multiple(3,'Sélectionner les deux unités de volume.',['L','m³'],['g']);
 }else{
  const m=choose(1,'Associer la masse à sa définition.',masse,[volume,...wrong],2);
  const vo=choose(2,'Associer le volume à sa définition.',volume,[masse,...wrong],2);
  const unit=choose(1,'Choisir une unité adaptée à la masse.','g',['L','m³','mL']);
  table('Compléter les fiches du laboratoire',[['Grandeur','Définition'],['Masse',field(m)],['Volume',field(vo)]],[m,vo]);
  multiple(2,'Sélectionner les deux unités de volume étudiées.',['L','m³'],['g','kg']);
 }
 // Une application indépendante si la notion de départ est fragile.
 if(weak.includes(1)){
  if(u)choose(1,'Deux boîtes ont la même taille. Celle qui contient davantage de matière a…','une masse plus grande',['un volume plus grand','la même masse']);
  else choose(1,'Deux récipients identiques contiennent des matières différentes. Quelle mesure permet de comparer leur quantité de matière ?','La masse',['Le volume','La température','La surface']);
 }
 if(weak.includes(2)){
  if(u)choose(2,'Quelle mesure correspond à une masse ?','450 kg',['450 L','450 m³']);
  else choose(2,'Deux objets ont des masses différentes mais occupent exactement la même place. Quelle grandeur est identique ?','Le volume',['La masse','La température','Le poids']);
 }
 if(u&&weak.includes(3))choose(3,'Quel relevé indique un volume ?','25 L',['25 g','25 kg']);
 const cg=u?4:3;
 set(1);
 const delta=u?0:pick([0,.1,.2,.3]);
 const vols=u?[pick([3,4,6,7])]:a?[3,4.5,6]:[1.25,2.06,5.4];
 const masses=u?[pick([3,5,6,7])]:a?[.6,2.4,3.2]:[.84,1.65,4.08];
 const cv=[],cm=[];
 vols.forEach(x=>{x+=delta;cv.push({x,it:num(cg,'Convertir '+fr(x)+' L en mL.',Math.round(x*1000))});});
 masses.forEach(x=>{x+=delta;cm.push({x,it:num(cg,'Convertir '+fr(x)+' kg en g.',Math.round(x*1000))});});
 const conversionRows=[['Prélèvement','Volume (L)','Volume (mL)','Masse (kg)','Masse (g)']];
 cv.forEach(({x,it},i)=>conversionRows.push([String.fromCharCode(65+i),fr(x),field(it),fr(cm[i].x),field(cm[i].it)]));
 if(u){
  cv.concat(cm).forEach(({it})=>{it.context+=' Aide : 1 L = 1 000 mL ; 1 kg = 1 000 g.';});
 }
 table('Tableau des conversions',conversionRows,[...cv,...cm].map(x=>x.it));
 if(weak.includes(cg)){
  if(u){const x=pick([8,9]);num(cg,'Un autre prélèvement : convertir '+x+' kg en g. Aide : 1 kg = 1 000 g.',x*1000);}
  else{
   const x=pick([.38,1.75,3.06]);
   choose(cg,'Un technicien note '+fr(x*100)+' g pour '+fr(x)+' kg. Identifier son erreur.','Il a multiplié par 100 au lieu de 1 000.',['Il a divisé par 1 000.','Il a multiplié par 10 000.','Sa conversion est correcte.']);
  }
 }
 const pg=u?5:4,base=pick([2,3,5]),m=u?2:pick([2,3,4]),mass=base*.8;
 set(2);
 const mulV=num(pg,'Multiplicateur appliqué au volume.',m);
 const mulM=num(pg,'Multiplicateur appliqué à la masse.',m);
 table('Relevé de mesures', [['Grandeur','Prélèvement 1','Prélèvement 2','Multiplicateur'],['Volume (L)',fr(base),fr(base*m),field(mulV,'×')],['Masse (kg)',fr(mass),fr(mass*m),field(mulM,'×')]], [mulV,mulM]);
 if(!u){
  const other=pick([2,3,4].filter(k=>k!==m));
  const missing=num(pg,'Calculer la masse manquante du troisième prélèvement.',mass*other);
  table('Compléter un nouveau relevé',[['Volume (L)',fr(base),fr(base*other)],['Masse (kg)',fr(mass),field(missing)]],[missing]);
  choose(pg,'Sélectionner la justification qui établit la proportionnalité dans les mesures du premier tableau.','Les deux grandeurs sont multipliées par un même nombre.',['Elles augmentent de la même valeur.','Le volume est égal à la masse.','Leurs unités sont identiques.']);
 }
 if(weak.includes(pg)){
  const b=pick([2,3,5]),k=u?2:pick([2,3,4]);
  const check=num(pg,'Un nouvel échantillon de '+b+' L a une masse de '+fr(b*.8)+' kg. Calculer le multiplicateur pour '+b*k+' L.',k);
 }
 set(3);
 const fg=u?6:5;
 if(u){
  const b=pick([5,10,15]);
  const k=num(fg,'Indiquer le multiplicateur.',2);
  const result=num(fg,'Calculer la masse manquante en kg.',b*1.6,2);
  table('Estimer la masse du prélèvement',[['Grandeur','Valeur connue','Valeur cherchée','Multiplicateur'],['Volume (L)',fr(b),fr(b*2),field(k,'×')],['Masse (kg)',fr(b*.8),field(result),'']], [k,result]);
  if(weak.includes(fg)){const x=pick([5,10]);num(fg,'Un autre prélèvement de '+x+' L a une masse de '+fr(x*.8)+' kg. Calculer la masse de '+x*2+' L.',x*1.6);}
 }else{
  const x=pick([15,20,25,30,35,40,45]);
  const liters=num(fg,'Convertir le volume déversé : '+x+' m³ en litres. Indication : 1 m³ = 1 000 L.',x*1000);
  const k=num(fg,'Indiquer le multiplicateur utilisé pour atteindre le volume déversé.',x*200);
  const result=num(fg,'Calculer la masse totale du pétrole en kilogrammes.',x*800,2);
  table('Tableau de proportionnalité — déversement de '+x+' m³',[['Grandeur','Valeur connue','Valeur cherchée','Multiplicateur'],['Volume (L)','5',field(liters),field(k,'×')],['Masse (kg)','4',field(result),'']], [liters,k,result]);
  // Un deuxième contexte n'affiche pas les réponses du premier calcul.
  const y=pick([12,18,24,32,36,48]);
  const op=add(fg,'Une autre fuite : 4 L de pétrole ont une masse de 3,2 kg. Écrire le calcul pour déterminer la masse de '+4*y+' L.', 'expression',[3.2,y],undefined,1);
  if(a){op.question='Pour '+4*y+' L, le volume de référence est multiplié par '+y+'. 4 L ont une masse de 3,2 kg. Écrire le calcul de la masse.';}
  if(weak.includes(fg)){const z=pick([12,16,24,28]);num(fg,'Pour une autre fuite de '+z+' m³, calculer la masse de pétrole en kg. 5 L ont une masse de 4 kg. 1 m³ = 1 000 L.',z*800,2);}
 }
 set(4,{type:'beakers',caption:'Document 1 – Observation du mélange après agitation et après repos'});
 const hg=u?7:6,mg=u?8:6;
 choose(hg,'Identifier le mélange obtenu après repos.','hétérogène',u?['homogène']:['homogène','corps pur','solution à une seule phase']);
 choose(mg,'Déduire si les liquides sont miscibles.','non miscibles',u?['miscibles']:['miscibles','de même masse','de même volume']);
 if(u){
  const vol=pick([500,1000]),p=vol*.8,e=vol*1.03;
  const compare=choose(9,'Sélectionner le liquide de plus petite masse pour ce volume.','Pétrole',['Eau de mer']);
  compare.dataTable={title:'Document 2 – Mesures pour un même volume',rows:[['Liquide','Volume (mL)','Masse (g)'],['Eau de mer',fr(vol),fr(e)],['Pétrole',fr(vol),fr(p)]]};
  const reason=add(10,'Construire une explication en sélectionnant les éléments manquants.', 'sequence',['plus faible','au-dessus'],undefined,1);
  reason.steps=[{label:'Pour un même volume, la masse du pétrole est…',options:shuffle(['plus faible','plus élevée','identique'])},{label:'Le pétrole se place donc… de l’eau de mer.',options:shuffle(['au-dessus','en dessous'])}];
  if(weak.includes(7))choose(7,'Un mélange forme deux couches visibles après repos. Il est…','hétérogène',['homogène']);
  if(weak.includes(8))choose(8,'Deux liquides restent mélangés en une seule phase. Ils sont…','miscibles',['non miscibles']);
  if(weak.includes(9))choose(9,'Pour 2 L : pétrole 1 600 g ; eau de mer 2 060 g. Quel liquide a la masse la plus élevée ?','Eau de mer',['Pétrole']);
  if(weak.includes(10))choose(10,'Deux liquides non miscibles ont le même volume. Le liquide de masse plus élevée se place…','en dessous',['au-dessus']);
 }else{
  const vol=a?2:pick([2,4]),pv=vol*.8,ev=vol*1.03;
  const p=num(6,'Convertir la masse du pétrole en grammes.',pv*1000);
  const e=num(6,'Convertir la masse de l’eau de mer en grammes.',ev*1000);
  table('Document 2 – Comparer des masses',[['Liquide','Volume (L)','Masse (kg)','Masse (g)'],['Pétrole',fr(vol),fr(pv),field(p)],['Eau de mer',fr(vol),fr(ev),field(e)]],[p,e]);
  const order=add(6,'Reconstituer l’explication scientifique dans l’ordre logique.', 'sequence',['p','r','t'],undefined,2);
  const facts=[['p','Les deux liquides ne se mélangent pas durablement.'],['r','Pour un même volume, le pétrole a une masse plus faible.'],['t','Le pétrole se place au-dessus de l’eau de mer.'],['q','Le pétrole se place au-dessus car il occupe moins de volume.'],['s','À volume égal, les deux liquides ont la même masse.']];
  order.steps=Array.from({length:3},(_,i)=>({label:a?['Constat sur le mélange','Comparaison des masses','Conclusion'][i]:'Étape '+(i+1),options:shuffle(facts.map(([value,label])=>({value,label})))}));
  if(weak.includes(6)){
   const r=choose(6,'Les volumes mesurés sont différents. Quelle comparaison permet de prévoir la superposition ?', 'Comparer les masses pour un même volume.',['Comparer uniquement les masses indiquées.','Comparer uniquement les volumes.','Comparer les couleurs.']);
   r.dataTable={title:'Nouveaux relevés',rows:[['Liquide','Volume (L)','Masse (kg)'],['Pétrole','2','1,6'],['Eau de mer','1','1,03']]};
  }
 }
 // Chaque groupe garde exactement son barème. Les missions suivent un ordre scientifique fixe.
 const tasks=[...groups].flatMap(([group,items])=>{
  const total=items.reduce((s,it)=>s+it.weight,0);
  return items.map(it=>({...it,points:bars[v][group-1]*it.weight/total}));
 });
 tasks.sort((x,y)=>Number(x.id.slice(1))-Number(y.id.slice(1)));
 if(Math.abs(tasks.reduce((s,it)=>s+it.points,0)-20)>1e-8)throw Error('Barème incomplet.');
 return {variant:v,weak,tasks,initial,version:2};
}
function correct(tasks,answers){
 const details=tasks.map(it=>{
  const raw=answers?.[it.id];let ok=false;
  if(it.kind==='number'){const s=typeof raw==='string'?raw.trim().replace(/[\s\u00a0\u202f]/g,'').replace(',','.'):'';ok=/^[+-]?\d+(?:\.\d+)?$/.test(s)&&Math.abs(Number(s)-it.answer)<1e-7;}
  if(it.kind==='word')ok=typeof raw==='string'&&it.answer.some(x=>norm(x)===norm(raw));
  if(it.kind==='choice')ok=typeof raw==='string'&&raw===it.answer;
  if(it.kind==='multiple')ok=Array.isArray(raw)&&raw.length===it.answer.length&&new Set(raw).size===raw.length&&it.answer.every(x=>raw.includes(x));
  // Q6 : sélectionner les propositions scientifiques pertinentes, indépendamment de leur ordre.
  // Les anciennes copies restent compatibles. Les phrases à trous ULIS restent positionnelles.
  const unordered=it.kind==='sequence'&&Number(it.group)===6&&it.question==='Reconstituer l’explication scientifique dans l’ordre logique.';
  const selected=unordered&&Array.isArray(raw)?new Set(raw.slice(0,it.answer.length)):null;
  const matches=selected?it.answer.filter(x=>selected.has(x)).length:0;
  if(it.kind==='sequence')ok=unordered?matches===it.answer.length&&raw.length===it.answer.length:Array.isArray(raw)&&raw.length===it.answer.length&&it.answer.every((x,i)=>x===raw[i]);
  if(it.kind==='expression'&&typeof raw==='string'){
   const parts=raw.trim().replace(/[\s\u00a0\u202f]/g,'').replace(/,/g,'.').split(/[×*xX]/);
   if(parts.length===2&&parts.every(x=>/^\d+(?:\.\d+)?$/.test(x))){const nums=parts.map(Number);ok=(Math.abs(nums[0]-it.answer[0])<1e-7&&Math.abs(nums[1]-it.answer[1])<1e-7)||(Math.abs(nums[1]-it.answer[0])<1e-7&&Math.abs(nums[0]-it.answer[1])<1e-7);}
  }
  const earned=unordered?it.points*matches/it.answer.length:it.kind==='sequence'&&Array.isArray(raw)&&raw.length===it.answer.length?it.points*it.answer.filter((x,i)=>x===raw[i]).length/it.answer.length:ok?it.points:0;
  return {id:it.id,group:it.group,ok,earned,max:it.points};
 });
 return {note:Math.round(details.reduce((s,x)=>s+x.earned,0)*100)/100,details};
}
window.secondeChanceBank={generate,correct,bars};
})();