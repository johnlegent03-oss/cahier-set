/* Tableau enseignant : sujets, dépôts et meilleure note validée. */
(()=>{
'use strict';
const node=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e;};
const fmt=n=>Number(n.toFixed(2)).toLocaleString('fr-FR');
function btn(root,label,fn){const b=node('button',label);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){alert(e.message||String(e));}finally{b.disabled=false;}};root.append(b);return b;}
function textCell(tr,t){const td=node('td',t);tr.append(td);return td;}
const sourceHash=r=>JSON.stringify(Object.entries(r?.points||{}).sort(([a],[b])=>a.localeCompare(b)));
const studentLink=token=>new URL('seconde-chance.html#'+token,location.href).href;
function publicTasks(p){return p.tasks.map(it=>{
 const {id,question,kind,options,mission,title,context,document,grid,dataTable,steps}=it;
 return {id,question,kind,...(options?{options}:{}),...(mission?{mission,title,context}:{}),...(document?{document}:{}),...(grid?{grid}:{}),...(dataTable?{dataTable}:{}),...(steps?{steps}:{} )};
});}
window.openSecondeChance=async function({panel,rows,names,cl,evals,store,load}){
 panel.querySelector('#secondeChancePanel')?.remove();const host=node('section');host.id='secondeChancePanel';host.style.cssText='border:2px solid #426849;padding:16px;border-radius:10px;margin:12px 0;background:#fff';
 panel.prepend(host);host.append(node('h3','Seconde chance — '+cl),node('p','Évaluation complète sur 20, avec le barème par question du sujet initial. Les deux notions les plus fragiles sont retravaillées en priorité. La note initiale et sa grille sont conservées. Les réponses structurées sont corrigées automatiquement ; elles ne mesurent pas entièrement la rédaction libre.'));
 btn(host,'Fermer',()=>host.remove());
 btn(host,'Tester les trois sujets (aperçu)',()=>{
  const examples=['La marée noire','La marée noire — Sujet aménagé','La marée noire — Sujet ULIS'].map(subject=>{
   const ulis=subject.includes('ULIS');
   const p=window.secondeChanceBank.generate({subject,initial:11,questions:Array.from({length:ulis?10:6},(_,i)=>({number:i+1,rate:(ulis?[4,6]:[3,5]).includes(i+1)?0.25:0.9,loss:1}))});
   return {label:ulis?'ULIS':subject.includes('aménagé')?'Aménagé':'Standard',tasks:publicTasks(p)};
  });
  const w=window.open('','_blank');if(!w)throw Error('Autorise les fenêtres surgissantes.');
  try{w.sessionStorage.setItem('svt-sc-preview-v2',JSON.stringify(examples));w.location.href=new URL('seconde-chance.html?preview=1',location.href).href;}catch(e){w.close();throw e;}
 });
 const toolbar=node('div');toolbar.className='row';host.append(toolbar);
 const time=node('select');for(const h of [1,2,4,8]){const o=node('option',h+' h');o.value=String(h);time.append(o);}time.value='2';const lab=node('label','Durée d’ouverture des liens : ');lab.append(time);toolbar.append(lab);
 let session=await load();let copies=new Map();const view=node('div');host.append(view);
 async function reload(){
  const current=await load();if(current)session=current;
  if(!session){copies=new Map();return;}
  const tokens=session.plans.map(p=>p.token);
  if(!tokens.length){copies=new Map();return;}
  const r=await sb.from('svt_sc_submissions').select('token,answers,submitted_at').in('token',tokens);
  if(r.error)throw Error(r.error.message);copies=new Map((r.data||[]).map(x=>[x.token,x]));
 }
 btn(toolbar,'Générer les sujets complets',async()=>{
  if(session?.plans?.length)throw Error('Une série existe déjà. Utilise « Nouvelle série » uniquement si tu veux abandonner les liens actuels.');
  const plans=[],excluded=[];
  for(const r of rows){
   if(r.excluded){excluded.push({sid:r.sid,reason:r.excluded});continue;}
   const ev=evals.find(e=>String(e.id)===r.evId);
   if(!ev||Number(ev.total)!==20){excluded.push({sid:r.sid,reason:'Barème initial non vérifié'});continue;}
   const g=window.secondeChanceBank.generate(r);
   const maxByQ=new Map();for(const cr of criteriaFromLegacy(ev)){if(!cr.questionNumero)continue;maxByQ.set(cr.questionNumero,(maxByQ.get(cr.questionNumero)||0)+(cr.indicateurs||[]).reduce((s,it)=>s+Number(it.points||0),0));}
   const expected=window.secondeChanceBank.bars[g.variant];
   if(maxByQ.size!==expected.length||expected.some((x,i)=>Math.abs((maxByQ.get(i+1)??-1)-x)>1e-8)){excluded.push({sid:r.sid,reason:'Barème de la grille différent de la banque'});continue;}
   plans.push({...g,sid:r.sid,evId:r.evId,subject:r.subject,correctionId:r.correctionId,token:crypto.randomUUID()});
  }
  if(!plans.length)throw Error('Aucun sujet compatible avec les grilles actuelles.');
  const next={version:2,plans,excluded,archive:session?.archive||[],expiresAt:new Date(Date.now()+Number(time.value)*3600000).toISOString(),published:false};
  await store(next);session=next;render();await publish();
 });
 async function publish(){
  if(!session?.plans?.length)throw Error('Génère les sujets.');
  const r=await sb.from('svt_sc_tasks').upsert(session.plans.map(p=>({token:p.token,expires_at:session.expiresAt,subject:publicTasks(p)})),{onConflict:'token'}).select('token');
  if(r.error||r.data?.length!==session.plans.length)throw Error(r.error?.message||'Publication non confirmée.');
  const next={...session,published:true};await store(next);session=next;render();
 }
 btn(toolbar,'Rafraîchir les copies',async()=>{await reload();render();});
 btn(toolbar,'Fermer les accès élèves',async()=>{
  if(!session)return;if(!confirm('Fermer tous les liens de cette série ? Les copies reçues sont conservées.'))return;
  const expiry=new Date().toISOString(),r=await sb.from('svt_sc_tasks').update({expires_at:expiry}).in('token',session.plans.map(p=>p.token)).select('token');if(r.error||r.data?.length!==session.plans.length)throw Error(r.error?.message||'Fermeture non confirmée.');
  const next={...session,expiresAt:expiry};await store(next);session=next;render();
 });
 btn(toolbar,'Prolonger les liens',async()=>{
  if(!session)return;const next={...session,expiresAt:new Date(Date.now()+Number(time.value)*3600000).toISOString(),published:false};
  await store(next);session=next;await publish();
 });
 btn(toolbar,'Nouvelle série',async()=>{
  if(!session)return;if(!confirm('Archiver la série actuelle et fermer ses liens ? Les notes déjà validées resteront dans le suivi.'))return;
  const expiry=new Date().toISOString();
  if(session.published){const r=await sb.from('svt_sc_tasks').update({expires_at:expiry}).in('token',session.plans.map(p=>p.token)).select('token');if(r.error||r.data?.length!==session.plans.length)throw Error(r.error?.message||'Fermeture non confirmée.');}
  await store({version:1,plans:[],excluded:[],archive:[...(session.archive||[]),{...session,archive:undefined,expiresAt:expiry}]});
  session=await load();copies=new Map();render();
 });
 const resultFor=p=>copies.has(p.token)?window.secondeChanceBank.correct(p.tasks,copies.get(p.token).answers):null;
 async function apply(p,result){
  const read=await sb.from('EvaluationCorrections').select('id,evaluation_id,eleve_id,resultat').eq('id',p.correctionId).single();
  if(read.error||!read.data)throw Error(read.error?.message||'Correction initiale introuvable.');
  const c=read.data,r=c.resultat||{};
  if(String(c.evaluation_id)!==p.evId||String(c.eleve_id)!==p.sid||Number(r.note)!==p.initial)throw Error('La correction initiale a changé ou n’est pas identifiée. Vérifie avant validation.');
  const previous=r.secondeChance;
  const retained=Math.max(p.initial,result.note,previous?.approved&&previous.sourcePoints===sourceHash(r)&&Number(previous.sourceNote)===Number(r.note)?Number(previous.retained20)||0:0);
  const meta={approved:true,sourceNote:Number(r.note),sourcePoints:sourceHash(r),initial20:p.initial,second20:result.note,retained20:retained,token:p.token,validatedAt:new Date().toISOString(),details:result.details,history:[...(previous?.history||[]),...(previous?.token&&previous.token!==p.token?[{token:previous.token,second20:previous.second20,retained20:previous.retained20,validatedAt:previous.validatedAt}]:[])]};
  const update=await sb.from('EvaluationCorrections').update({resultat:{...r,secondeChance:meta}}).eq('id',c.id).eq('resultat',JSON.stringify(r)).select('id').maybeSingle();
  if(update.error||!update.data)throw Error(update.error?.message||'La correction a changé pendant la validation. Réessaie.');
  studentTrackingCache=[];studentTrackingLoadedAt=0;
  return retained;
 }
 function render(){
  view.replaceChildren();if(!session?.plans?.length){view.append(node('p','Aucune série active. Génère les sujets complets.'));return;}
  const sent=session.plans.filter(p=>copies.has(p.token));
  const results=sent.map(p=>({p,r:resultFor(p)}));
  const initialMean=results.length?results.reduce((a,x)=>a+x.p.initial,0)/results.length:0;
  const bestMean=results.length?results.reduce((a,x)=>a+Math.max(x.p.initial,x.r.note),0)/results.length:0;
  view.append(node('p',sent.length+'/'+session.plans.length+' copies reçues · '+(session.published?'liens publiés jusqu’au '+new Date(session.expiresAt).toLocaleString('fr-FR'):'publication à terminer')));
  if(!session.published)btn(view,'Publier / réessayer la publication',publish);
  if(results.length)view.append(node('p','Moyennes des mêmes élèves : '+fmt(initialMean)+' → '+fmt(bestMean)+' / 20 (notes proposées).'));
  const table=node('table');table.className='mastery-table';const head=node('tr');['Élève','Note initiale','Seconde chance','Note proposée','Accès / actions'].forEach(t=>head.append(node('th',t)));table.append(head);
  for(const p of session.plans){
   const tr=node('tr'),r=resultFor(p);
   textCell(tr,(names.get(p.sid)||p.sid)+' · '+p.subject);
   textCell(tr,fmt(p.initial));textCell(tr,r?fmt(r.note):'Non rendu');textCell(tr,r?fmt(Math.max(p.initial,r.note)):'—');
   const cell=textCell(tr,'');
   if(session.published&&!r){
    const link=node('a','Lien élève');link.href=studentLink(p.token);link.target='_blank';link.rel='noopener noreferrer';cell.append(link);
    btn(cell,'Copier le lien',()=>navigator.clipboard.writeText(studentLink(p.token)));
   }
   if(r){
    const details=node('details');details.append(node('summary','Détail automatique'));
    const response=copies.get(p.token)?.answers||{};
    p.tasks.forEach((it,i)=>{
      const d=r.details[i],pretty=val=>Array.isArray(val)?val.map((x,j)=>{const opts=it.steps?.[j]?.options||[];return opts.find(o=>typeof o==='object'&&o.value===x)?.label||x;}).join(it.kind==='expression'?' × ':' ; '):val??'non renseignée';
      details.append(node('p',(d.ok?'✓ ':d.earned>0?'◐ ':'✗ ')+it.question+' — réponse : '+pretty(response[it.id])+' — attendu : '+pretty(it.answer)+' · '+fmt(d.earned)+'/'+fmt(d.max)));
    });
    cell.append(details);
    btn(cell,'Valider la meilleure note',async()=>{const n=await apply(p,r);alert('Note retenue : '+fmt(n)+'/20. La grille initiale est inchangée.');});
   }
   table.append(tr);
  }
  const scroll=node('div');scroll.style.overflowX='auto';scroll.append(table);view.append(scroll);
  if(session.excluded?.length)view.append(node('p','Non inclus : '+session.excluded.map(x=>(names.get(x.sid)||x.sid)+' ('+x.reason+')').join(' ; ')));
  if(results.length)btn(view,'Valider toutes les meilleures notes',async()=>{
   if(!confirm('Valider les '+results.length+' copies reçues ? Les notes initiales et les grilles restent conservées.'))return;
   const errors=[];let ok=0;for(const {p,r} of results){try{await apply(p,r);ok++;}catch(e){errors.push((names.get(p.sid)||p.sid)+' : '+e.message);}}
   alert(ok+'/'+results.length+' notes validées.'+(errors.length?' Non validées : '+errors.join(' | '):''));
  });
  if(session.published)btn(view,'Copier la liste des liens élèves',async()=>{await navigator.clipboard.writeText(session.plans.map(p=>(names.get(p.sid)||p.sid)+' : '+studentLink(p.token)).join('\n'));alert('Liste copiée. Transmettre chaque lien uniquement à son élève.');});
 }
 try{await reload();}catch(e){view.append(node('p','Vérifie que seconde-chance.sql a été exécuté. '+e.message));return;}
 render();
};
window.secondeChanceTeacherTest={publicTasks,sourceHash};
})();