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
 let n=0;
 function add(g,question,kind,answer,options,weight=1){
  if(!groups.has(g))groups.set(g,[]);
  const it={id:'i'+(++n),group:g,question,kind,answer,weight};
  if(options)it.options=shuffle(options);groups.get(g).push(it);return it;
 }
 const num=(g,q,x,w)=>add(g,q,'number',x,undefined,w);
 const choose=(g,q,correct,wrong,w)=>add(g,q,'choice',correct,[correct,...wrong],w);
 const multiple=(g,q,correct,wrong,w)=>add(g,q,'multiple',correct,[...correct,...wrong],w);
 const word=(g,q,ans,w)=>add(g,q,'word',ans,undefined,w);
 const volume='L’espace occupé par la matière',masse='La quantité de matière';
 const defWrong=['La force exercée par la Terre','La surface occupée par un objet'];
 if(!u){
  if(a){
   choose(1,'Choisir la définition de la masse.',masse,[volume,...defWrong],2);
   choose(2,'Choisir la définition du volume.',volume,[masse,...defWrong],2);
  }else{
   word(1,'Compléter la définition : la masse représente la quantité de … d’un objet.',['matière'],2);
   word(2,'Compléter la définition : le volume est l’… occupé par la matière.',['espace','place'],2);
  }
  choose(1,'Quelle mesure correspond à une masse ?', '0,75 kg',['0,75 L','750 mL','0,75 m³']);
  multiple(2,'Sélectionner les deux unités de volume étudiées en classe.',['L','m³'],['g','kg']);
 }else{
  choose(1,'La masse correspond à…',masse,[volume,'La température']);
  choose(1,'Le volume correspond à…',volume,[masse,'La température']);
  choose(2,'Cocher l’unité de masse.','kg',['m³','L']);
  multiple(3,'Cocher les deux unités du volume.',['L','m³'],['g']);
 }
 const cgroup=u?4:3;
 const masses=u?[pick([3,5,6,7])]:a?[0.6,2.4,3.2]:[0.84,1.65,4.08];
 const vols=u?[pick([3,4,6,7])]:a?[3,4.5,6]:[1.25,2.06,5.4];
 if(!u){const delta=pick([0,0.1,0.2,0.3]);for(let i=0;i<3;i++){masses[i]+=delta;vols[i]+=delta;}}
 masses.forEach(x=>num(cgroup,'Convertir '+fr(x)+' kg en g.'+(u?' Aide : 1 kg = 1 000 g.':''),Math.round(x*1000)));
 vols.forEach(x=>num(cgroup,'Convertir '+fr(x)+' L en mL.'+(u?' Aide : 1 L = 1 000 mL.':''),Math.round(x*1000)));
 const pgroup=u?5:4,m=pick([2,3,4]),base=pick([2,3,5]),pbase=base*.8;
 num(pgroup,'Volume : '+base+' L → '+base*m+' L. Masse : '+fr(pbase)+' kg → '+fr(pbase*m)+' kg. Indiquer le multiplicateur appliqué au volume.',m);
 num(pgroup,'Indiquer le multiplicateur appliqué à la masse : '+fr(pbase)+' kg → '+fr(pbase*m)+' kg.',m);
 if(!u)choose(pgroup,'Quelle conclusion est justifiée par ces deux mesures ?', 'La masse et le volume sont multipliés par le même nombre.',['La masse et le volume augmentent de la même valeur.','Le volume est égal à la masse.','Les deux grandeurs sont indépendantes.']);
 const g=u?6:5;
 if(u){
  const b=pick([5,10,15]),factor=2;
  num(g,'Un prélèvement de '+b+' L pèse '+fr(b*.8)+' kg. Quel multiplicateur pour '+b*factor+' L ?',factor);
  num(g,'Un autre prélèvement : '+b+' L de pétrole ont une masse de '+fr(b*.8)+' kg. Calculer la masse de '+b*2+' L en kg.',b*1.6,2);
 }else{
  const x=pick([15,20,25,30,35,40,45]),x2=pick([12,18,24,32,36,48]),x3=pick([16,28,44,52]);
  num(g,'Une fuite a libéré '+x+' m³ de pétrole. Convertir en L. Indication : 1 m³ = 1 000 L.',x*1000);
  num(g,'Un prélèvement de 5 L sert de référence. Indiquer le multiplicateur pour atteindre '+fr(x2*1000)+' L.',x2*200);
  choose(g,'5 L de pétrole pèsent 4 kg. Quelle opération permet de calculer la masse de '+fr(x3*1000)+' L ?', '4 × '+fr(x3*200),['5 × '+fr(x3*200),'4 + '+fr(x3*200),fr(x3*1000)+' ÷ 4']);
  const y=pick([12,18,24,32,36,48]);
  num(g,'5 L de pétrole pèsent 4 kg. Calculer la masse de '+y+' m³ de pétrole, en kg. Indication : 1 m³ = 1 000 L.',y*800,2);
 }
 const hg=u?7:6,mg=u?8:6;
 choose(hg,'Après agitation puis repos, on observe deux couches de liquide. Quel type de mélange est obtenu ?', 'hétérogène',u?['homogène']:['homogène','corps pur','solution à une seule phase']);
 choose(mg,'Le pétrole et l’eau de mer forment à nouveau deux couches après agitation. Ils sont…','non miscibles',u?['miscibles']:['miscibles','de même masse','de même volume']);
 if(u){
  choose(9,'Pour 500 mL : pétrole 400 g ; eau de mer 515 g. Quel liquide a la masse la plus faible ?','Pétrole',['Eau de mer']);
  choose(10,'Pour un même volume, l’eau de mer pèse 515 g et le pétrole 400 g. Choisir l’explication de la superposition.', 'Le pétrole est moins lourd à volume égal : il est au-dessus.',['Le pétrole est plus lourd : il est au-dessus.','Le pétrole est au-dessus car il occupe moins de volume.']);
 }else{
  num(6,'Un prélèvement de 2 L de pétrole a une masse de 1,6 kg. Exprimer cette masse en g.',1600);
  num(6,'Un prélèvement de 2 L d’eau de mer a une masse de 2,06 kg. Exprimer cette masse en g.',2060);
  if(a)choose(6,'Pour 2 L : pétrole 1 600 g ; eau de mer 2 060 g. Sélectionner la conclusion.', 'Le pétrole a une masse plus faible pour un même volume : il se place au-dessus.',['L’eau de mer a une masse plus faible : elle se place au-dessus.','Le pétrole est plus lourd : il se place au-dessus.'],2);
  else choose(6,'Mesures : 2 L de pétrole = 1,6 kg ; 1 L d’eau de mer = 1,03 kg. Quel raisonnement explique la superposition ?', 'Pour 1 L, le pétrole pèse 0,8 kg, moins que l’eau : il flotte.',['1,6 > 1,03 donc le pétrole est au-dessous.','Le pétrole est au-dessus car son volume est plus grand.','Les liquides flottent car leurs masses sont égales.'],2);
 }
 // Deux notions les plus fragiles : un réinvestissement supplémentaire au même barème.
 const weak=[...row.questions].sort((a,b)=>a.rate-b.rate||b.loss-a.loss).filter(q=>q.rate<.67).slice(0,2).map(q=>q.number);
 for(const q of weak){
  if(q===cgroup){const x=u?pick([8,9]):pick([0.38,1.75,3.06]);num(q,'Nouvelle mesure : convertir '+fr(x)+' kg en g.'+(u?' Aide : 1 kg = 1 000 g.':''),Math.round(x*1000));}
  else if(q===g){const x=pick([6,8,10]);num(q,'4 L de pétrole ont une masse de 3,2 kg. Calculer la masse de '+4*x+' L en kg.',3.2*x);}
  else if(q===pgroup){const x=pick([3,4,5]);num(q,'Pour '+x+' L on mesure '+fr(.8*x)+' kg. Quel multiplicateur permet de passer à '+x*2+' L ?',2);}
  else if(q===hg||q===mg||q===9&&u||q===10&&u){
   if(q===hg)choose(q,'On distingue encore deux liquides après repos. Le mélange est…','hétérogène',['homogène']);
   else if(q===mg)choose(q,'Après repos, les deux liquides se séparent. Ils sont…','non miscibles',['miscibles']);
   else if(q===9)choose(q,'Pour 2 L : pétrole 1 600 g ; eau 2 060 g. Quel liquide est le moins lourd ?','Pétrole',['Eau de mer']);
   else choose(q,'À volume égal, un liquide moins lourd se place…','au-dessus du liquide plus lourd',['en dessous du liquide plus lourd','toujours au fond du récipient']);
  }else if(q===1)choose(q,'Quelle grandeur mesure la quantité de matière ?','La masse',['Le volume','La température']);
  else if(q===2||u&&q===3)choose(q,u&&q===2?'Quelle grandeur peut être mesurée en kg ?':'Quelle grandeur peut être mesurée en L ?',u&&q===2?'La masse':'Le volume',u&&q===2?['Le volume','La température']:['La masse','La température']);
 }
 const ordered=[...groups].sort(([x],[y])=>(weak.includes(y)?1:0)-(weak.includes(x)?1:0)||x-y);
 const tasks=ordered.flatMap(([group,items])=>{
  const total=items.reduce((s,it)=>s+it.weight,0);
  return items.map(it=>({...it,points:bars[v][group-1]*it.weight/total}));
 });
 if(Math.abs(tasks.reduce((s,it)=>s+it.points,0)-20)>1e-8)throw Error('Barème incomplet.');
 return {variant:v,weak,tasks,initial};
}
function correct(tasks,answers){
 const details=tasks.map(it=>{
  const raw=answers?.[it.id];let ok=false;
  if(it.kind==='number'){const s=typeof raw==='string'?raw.trim().replace(/[\s\u00a0\u202f]/g,'').replace(',','.'):'';ok=/^[+-]?\d+(?:\.\d+)?$/.test(s)&&Math.abs(Number(s)-it.answer)<1e-7;}
  if(it.kind==='word')ok=typeof raw==='string'&&it.answer.some(x=>norm(x)===norm(raw));
  if(it.kind==='choice')ok=typeof raw==='string'&&raw===it.answer;
  if(it.kind==='multiple')ok=Array.isArray(raw)&&raw.length===it.answer.length&&new Set(raw).size===raw.length&&it.answer.every(x=>raw.includes(x));
  return {id:it.id,group:it.group,ok,earned:ok?it.points:0,max:it.points};
 });
 return {note:Math.round(details.reduce((s,x)=>s+x.earned,0)*100)/100,details};
}
window.secondeChanceBank={generate,correct,bars};
})();