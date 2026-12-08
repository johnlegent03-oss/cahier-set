/* Plan personnalisé : proposition et validation séparées des corrections d'origine. */
(()=>{
'use strict';
const baseOpen=window.openIndicatorReport,baseBuild=window.buildIndicatorReport;
if(typeof baseOpen!=='function'||typeof baseBuild!=='function')return;
const variant=t=>/ulis/.test(norm(t))?'ulis':/amenag/.test(norm(t))?'amenage':'standard';
const TABLE='evaluation_remediation_plans',fmt=n=>Number(n.toFixed(2)).toLocaleString('fr-FR'),norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const key=(ev,cr)=>JSON.stringify([String(ev.id),String(cr.questionId||'q'+cr.questionNumero)]);
function node(tag,t){const x=document.createElement(tag);if(t!==undefined)x.textContent=t;return x;}
function btn(parent,t,fn){const b=node('button',t);b.type='button';b.addEventListener('click',async()=>{b.disabled=true;try{await fn();}catch(e){alert(e.message||String(e));}finally{b.disabled=false;}});parent.append(b);return b;}
function select(items,value){const s=node('select');items.forEach(([v,t])=>{const o=node('option',t);o.value=v;s.append(o);});s.value=value;return s;}
function addLabel(p,t,x){const l=node('label',t+' ');l.append(x);p.append(l);return x;}
function catalog(evals){const out=new Map();for(const ev of evals)for(const cr of criteriaFromLegacy(ev)){
 if(!cr.questionNumero||isTransversalLanguageCompetency(cr.competenceNom))continue;
 const k=key(ev,cr);if(!out.has(k))out.set(k,{key:k,subject:ev.titre,number:cr.questionNumero,competence:cr.competenceNom,evId:String(ev.id),criteria:[]});out.get(k).criteria.push(cr);
}return out;}
function analyze(evals,students,corrections,assignments,cat){
 const em=new Map(evals.map(e=>[String(e.id),e])),sm=new Map(students.map(s=>[String(s.id),s])),aliases=new Map(),assigned=new Map(),latest=new Map(),hadCopy=new Set();
 for(const st of students){for(const k of new Set([studentDisplayName(st),st.nom+' '+st.prenom,st.prenom+' '+st.nom].map(indicatorNameKey).filter(Boolean))){if(aliases.has(k)&&aliases.get(k)!==String(st.id))aliases.set(k,null);else if(!aliases.has(k))aliases.set(k,String(st.id));}}
 for(const a of assignments){const id=String(a.eleve_id),ev=String(a.evaluation_id);if(!sm.has(id)||!em.has(ev))continue;if(assigned.has(id)&&assigned.get(id)!==ev)assigned.set(id,null);else if(!assigned.has(id))assigned.set(id,ev);}
 for(const c of [...corrections].sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')))){
  const id=c.eleve_id?String(c.eleve_id):aliases.get(indicatorNameKey(c.eleve)),eid=String(c.evaluation_id);if(!sm.has(id)||!em.has(eid))continue;
  hadCopy.add(id);if(assigned.has(id)&&assigned.get(id)!==eid)continue;
  latest.set(id,c);
 }
 return students.map(st=>{
  const sid=String(st.id),c=latest.get(sid);
  if(!c)return {sid,excluded:assigned.has(sid)&&assigned.get(sid)===null?'Attribution ambiguë':'Aucune copie exploitable',catchupEligible:!hadCopy.has(sid)&&!(assigned.has(sid)&&assigned.get(sid)===null),assignedEvId:assigned.get(sid)||null};
  const ev=em.get(String(c.evaluation_id)),r=c.resultat||{},total=Number(ev.total),raw=r.note;
  if(r.rattrapageNumerique)return {sid,excluded:'Rattrapage numérique déjà validé'};
  if(!(total>0)||raw===null||raw===undefined||raw===''||!Number.isFinite(Number(raw))||Number(raw)<0||Number(raw)>total)return {sid,excluded:'Note ou barème non exploitable'};
  const initial=Number(raw)/total*20,questions=[];
  for(const q of cat.values()){
   if(q.evId!==String(ev.id))continue;
   let max=0,got=0,usable=true;const missed=[];
   for(const cr of q.criteria){
    const items=cr.indicateurs||[];if(!items.length)continue;
    if(!r.points||typeof r.points!=='object'||Array.isArray(r.points)||Number(r.criteriaStats?.[cr.id]?.count)!==items.length){usable=false;break;}
    items.forEach((it,i)=>{
     const p=Number(it?.points||0),id=String(cr.id)+'_'+i;
     if(!Number.isFinite(p)||p<0){usable=false;return;}
     max+=p;if(r.points[id])got+=p;else if(p>0)missed.push({id,label:cr.nom+' — '+String(it.nom||it),points:p/total*20});
    });
   }
   if(usable&&max>0&&missed.length)questions.push({key:q.key,number:q.number,competence:q.competence,subject:q.subject,rate:got/max,loss:(max-got)/total*20,missed});
  }
  return {sid,evId:String(ev.id),subject:ev.titre,correctionId:String(c.id),initial,questions};
 });
}
function plan(rows,cap,limit,strategy){
 return rows.map(r=>{
  if(r.excluded)return r;
  const target=Math.min(cap,Math.max(0,20-r.initial)),qs=[...r.questions];
  qs.sort((a,b)=>strategy==='mastery'?a.rate-b.rate||b.loss-a.loss:b.loss-a.loss||(strategy==='combined'?a.rate-b.rate:0)||a.number-b.number);
  const chosen=[];let amount=0;
  for(const q of qs){if(chosen.length>=limit||amount>=target-1e-8)break;chosen.push(q);amount+=q.loss;}
  return {sid:r.sid,evId:r.evId,subject:r.subject,correctionId:r.correctionId,initial:r.initial,questions:chosen,potential:Math.min(target,amount),valid:{},done:false};
 });
}
function gain(p,cap){return Math.min(cap,20-p.initial,p.potential,p.questions.reduce((sum,q)=>sum+q.missed.reduce((a,it)=>a+(p.valid[q.key]?.includes(it.id)?it.points:0),0),0));}
let active=null,serial=0;
window.buildIndicatorReport=function(...args){const r=baseBuild.apply(this,args);if(active)active.args=args;return r;};
window.openIndicatorReport=async function(...args){
 const id=++serial,c={};active=c;try{await baseOpen.apply(this,args);}finally{if(active===c)active=null;}
 if(id!==serial||!c.args)return;
 const host=document.getElementById('indicatorReportPrint');if(!host)return;
 const [evals,students,corrections]=c.args,cl=String(args[1]||host.querySelector('.eyebrow')?.textContent||'').trim();
 if(!cl||!evals.length)return;
 const b=btn(host,'🎯 Remédiation personnalisée de la classe',()=>openPanel({host,evals,students,corrections,cl,evalId:args[0]}));
 b.className='primary';host.insertBefore(b,host.querySelector('h3')||null);
};
async function openPanel(ctx){
 const {host,evals,students,corrections,cl,evalId}=ctx;host.querySelector('#personalRemediation')?.remove();
 const panel=node('section');panel.id='personalRemediation';panel.style.cssText='border:2px solid #426849;border-radius:10px;padding:15px;margin:15px 0;background:#fffdf3';
 host.insertBefore(panel,host.querySelector('h3')||null);
 panel.append(node('h3','Remédiation personnalisée — '+cl));
 btn(panel,'Fermer',()=>panel.remove());
 const status=node('p','Chargement…');panel.append(status);
 const group=evals[0].evaluationGroupId?'group:'+evals[0].evaluationGroupId:'evaluation:'+String(evalId);
 const cat=catalog(evals),names=new Map(students.map(st=>[String(st.id),studentDisplayName(st)]));
 const ids=evals.map(e=>e.id);
 const a=await sb.from('EvaluationSubjectAssignments').select('eleve_id,evaluation_id').eq('classe',cl).in('evaluation_id',ids);
 if(a.error){status.textContent='Attributions impossibles à vérifier : '+a.error.message;return;}
 const rows=analyze(evals,students,corrections,a.data||[],cat);
 const auth=await sb.auth.getUser();if(auth.error||!auth.data?.user){status.textContent='Session non disponible.';return;}
 const owner=auth.data.user.id;
 const db=()=>sb.from(TABLE);
 const loaded=await db().select('scope,payload,updated_at').eq('group_key',group).in('scope',['bank','class:'+cl]);
 if(loaded.error){status.textContent='Exécuter remediation-personnalisee.sql dans Supabase SQL Editor. '+loaded.error.message;return;}
 let bank=loaded.data.find(x=>x.scope==='bank')?.payload||{},session=loaded.data.find(x=>x.scope==='class:'+cl)?.payload||null;
 async function store(scope,payload){const r=await db().upsert({owner_id:owner,group_key:group,scope,payload,updated_at:new Date().toISOString()},{onConflict:'owner_id,group_key,scope'}).select('scope').single();if(r.error||!r.data)throw Error(r.error?.message||'Enregistrement non confirmé');}
 status.textContent='Le plafond est commun et calculé sur 20. Une question réussie ne rapporte pas une seconde fois ses points. Les notes et moyennes initiales ne sont pas modifiées.';
 const config=node('div');config.className='row';config.style.flexWrap='wrap';panel.append(config);
 const cap=addLabel(config,'Plafond sur 20',select([1,2,3,4,5].map(n=>[String(n),n+' pt']),String(session?.cap||3)));
 const limit=addLabel(config,'Questions maximum',select([1,2,3,4,5].map(n=>[String(n),String(n)]),String(session?.limit||3)));
 const strategy=addLabel(config,'Priorité',select([['combined','Points puis faible maîtrise'],['points','Maximum de points'],['mastery','Faible maîtrise']],session?.strategy||'combined'));
 const bankBox=node('details');bankBox.append(node('summary','Banque des exercices par sujet et question'));panel.append(bankBox);
 bankBox.append(node('p','Saisis un exercice de difficulté comparable, qui permet de vérifier les indicateurs de la question. Réutilisable pour les autres classes de cette évaluation.'));
 const editors=[];
 for(const q of cat.values()){
  const label=node('label',q.subject+' · Q'+q.number+' · '+q.competence);
  const t=node('textarea');t.rows=3;t.style.cssText='display:block;width:100%;margin:4px 0 10px';t.placeholder='Énoncé de remédiation et consignes…';
  t.value=bank[q.key]||'';
  if(!t.value&&q.number===5&&norm(q.subject).includes('maree noire')&&!/ulis|amenag/.test(norm(q.subject))&&/^6/.test(cl))t.value='Le volume total de pétrole déversé est de 25 m³.\n1. Convertir ce volume en litres (1 m³ = 1 000 L).\n2. Sachant que 1 L de pétrole possède une masse de 0,8 kg, calculer la masse totale en kg à l’aide d’un tableau de proportionnalité. Présenter le calcul et rédiger une phrase de réponse.';
  label.append(t);bankBox.append(label);editors.push([q.key,t]);
 }
 const enrich=node('textarea');enrich.rows=2;enrich.style.width='100%';enrich.value=bank.enrichment||'';addLabel(bankBox,'Approfondissement facultatif sans points',enrich);
 const imports=node('div');imports.className='row';imports.style.flexWrap='wrap';bankBox.insertBefore(imports,bankBox.children[2]||null);
 const standard=evals.find(e=>norm(e.titre).trim()==='la maree noire');
 const target=addLabel(imports,'Sujet destinataire',select(evals.map(e=>[String(e.id),e.titre]),standard?String(standard.id):''));
 const importStatus=node('p');bankBox.insertBefore(importStatus,imports.nextSibling);
 let importedCorrections={};
 function importBank(data){
  if(!data||data.format!=='svt-remediation-v1'||!Array.isArray(data.exercises)||!data.exercises.length)throw Error('Format de banque invalide.');
  const ev=evals.find(e=>String(e.id)===target.value);
  if(!ev)throw Error('Sélectionne le sujet destinataire.');
  if(data.chapitre&&Number(data.chapitre)!==Number(ev.chapitre))throw Error('Le chapitre ne correspond pas.');
  if(data.niveau&&String(data.niveau).startsWith('6')&&!/^6/.test(cl))throw Error('Le niveau ne correspond pas.');
  if(data.subject&&data.subject!==variant(ev.titre))throw Error('Cette banque ne correspond pas au type du sujet sélectionné.');
  if(data.subject==='amenage'||data.subject==='ulis'){const numbers=[...cat.values()].filter(q=>q.evId===String(ev.id)).map(q=>q.number).sort((a,b)=>a-b);const expected=data.exercises.map(ex=>ex.question).sort((a,b)=>a-b);if(JSON.stringify(numbers)!==JSON.stringify(expected))throw Error('La numérotation de la grille diffère du sujet PDF. Vérifie les questions avant de les associer.');}
  const mapped=[],seen=new Set();
  for(const ex of data.exercises){
   if(!Number.isInteger(ex.question)||seen.has(ex.question)||typeof ex.prompt!=='string'||!ex.prompt.trim())throw Error('Exercice invalide ou question en double.');
   seen.add(ex.question);
   const matches=[...cat.values()].filter(q=>q.evId===String(ev.id)&&q.number===ex.question);
   if(matches.length!==1)throw Error('Q'+ex.question+' : question absente ou ambiguë dans ce sujet.');
   const q=matches[0],pts=q.criteria.reduce((a,c)=>a+(c.indicateurs||[]).reduce((b,it)=>b+Number(it.points||0),0),0);
   if(typeof ex.points==='number'&&Math.abs(pts-ex.points)>0.001)throw Error('Q'+ex.question+' : barème différent ('+pts+' pt au lieu de '+ex.points+').');
   const editor=editors.find(([k])=>k===q.key)?.[1];if(!editor)throw Error('Éditeur introuvable.');
   mapped.push({editor,q,ex});
  }
  const overwrite=mapped.filter(x=>x.editor.value.trim()&&x.editor.value.trim()!==x.ex.prompt.trim()).length;
  if(overwrite&&!confirm('Remplacer '+overwrite+' énoncé(s) déjà saisi(s) dans '+ev.titre+' ?'))return false;
  for(const x of mapped){x.editor.value=x.ex.prompt.trim();if(typeof x.ex.correction==='string')importedCorrections['correction:'+x.q.key]=x.ex.correction;}
  if(typeof data.enrichment==='string'&&(!enrich.value.trim()||confirm('Remplacer aussi l’approfondissement existant ?'))){enrich.value=data.enrichment;if(typeof data.enrichmentCorrection==='string')importedCorrections.enrichmentCorrection=data.enrichmentCorrection;}
  importStatus.textContent=mapped.length+' exercices chargés pour '+ev.titre+'. Clique sur « Enregistrer la banque », puis génère ou actualise les parcours.';
  return true;
 }
 const upload=node('input');upload.type='file';upload.accept='.json,application/json';addLabel(imports,'Importer un JSON',upload);
 upload.addEventListener('change',async()=>{try{const f=upload.files?.[0];if(f)importBank(JSON.parse(await f.text()));}catch(e){alert(e.message);}finally{upload.value='';}});
 if(/^6/.test(cl)&&evals.some(e=>Number(e.chapitre)===3&&norm(e.titre).includes('maree noire'))){
  btn(imports,'Charger la banque La marée noire du sujet sélectionné',async()=>{
   const ev=evals.find(e=>String(e.id)===target.value);if(!ev)throw Error('Sélectionne le sujet destinataire.');
   if(!norm(ev.titre).includes('maree noire')||Number(ev.chapitre)!==3)throw Error('Cette banque concerne La marée noire, chapitre 3.');
   const v=variant(ev.titre),suffix=v==='standard'?'':'-'+v;
   const res=await fetch('remediation-maree-noire-6e'+suffix+'.json?v=20261129-2',{cache:'no-store'});if(!res.ok)throw Error('Banque indisponible.');
   const data=await res.json();importBank(data);
  });
 }
 async function saveBank(){const b={...bank,...Object.fromEntries(editors.map(([k,t])=>[k,t.value.trim()])),...importedCorrections};b.enrichment=enrich.value.trim();await store('bank',b);bank=b;importedCorrections={};}
 btn(bankBox,'Enregistrer la banque',async()=>{await saveBank();alert('Banque enregistrée.');});
 const controls=node('div');controls.className='row';panel.append(controls);
 if(/^6/.test(cl)&&evals.some(e=>Number(e.chapitre)===3&&norm(e.titre).includes('maree noire'))&&window.openSecondeChance){
  const relevant=rows.filter(r=>r.excluded||evals.some(e=>String(e.id)===r.evId&&Number(e.chapitre)===3&&norm(e.titre).includes('maree noire')));
  btn(controls,'Seconde chance — évaluation numérique /20',()=>window.openSecondeChance({panel,rows:relevant,names,cl,evals,
   store:payload=>store('seconde:'+cl,payload),
   load:async()=>{const r=await db().select('payload').eq('group_key',group).eq('scope','seconde:'+cl).maybeSingle();if(r.error)throw Error(r.error.message);return r.data?.payload||null;}
  }));
 }
 const view=node('div');panel.append(view);
 if(/^6/.test(cl)&&evals.some(e=>Number(e.chapitre)===3&&norm(e.titre).includes('maree noire'))&&window.openRemediationScan){
  const scanRows=rows.filter(r=>r.excluded||evals.some(e=>String(e.id)===r.evId&&Number(e.chapitre)===3&&norm(e.titre).includes('maree noire')));
  btn(controls,'📷 Remédiation à scanner',()=>window.openRemediationScan({panel,rows:scanRows,names,cl,cap,limit,strategy,
    store:payload=>store('scan:'+cl,payload),
    load:async()=>{const r=await db().select('payload').eq('group_key',group).eq('scope','scan:'+cl).maybeSingle();if(r.error)throw Error(r.error.message);return r.data?.payload||null;}
  }));
 }
 btn(controls,'Générer les parcours',async()=>{
  if(session&&session.plans.some(p=>p.done)){if(!confirm('Remplacer le plan courant et ses validations ? Les notes initiales ne seront pas modifiées.'))return;}
  await saveBank();
  const next={cap:Number(cap.value),limit:Number(limit.value),strategy:strategy.value,plans:plan(rows,Number(cap.value),Number(limit.value),strategy.value),bank:{...bank}};
  await store('class:'+cl,next);session=next;render();
 });
 function render(){
  view.replaceChildren();
  if(!session){view.append(node('p','Génère un parcours pour chaque élève.'));return;}
  const valid=session.plans.filter(p=>!p.excluded);
  const missing=new Set(valid.flatMap(p=>p.questions.filter(q=>!session.bank[q.key]).map(q=>q.subject+' · Q'+q.number)));
  view.append(node('p','Plafond : '+session.cap+' pt / 20 · '+valid.length+' parcours · '+valid.filter(p=>p.done).length+' corrigés.'));
  if(missing.size)view.append(node('p','Énoncés à renseigner avant impression : '+[...missing].join(' ; ')+'. Enregistre la banque puis utilise « Actualiser les énoncés ».'));
  btn(view,'Actualiser les énoncés du plan',async()=>{await saveBank();const next={...session,bank:{...session.bank}};const used=new Set(session.plans.filter(p=>p.done).flatMap(p=>p.questions.map(q=>q.key)));for(const [k,v] of Object.entries(bank))if(!used.has(k)&&!(k.startsWith('correction:')&&used.has(k.slice(11))))next.bank[k]=v;await store('class:'+cl,next);session=next;render();});
  const printed=new Map();
  const table=node('table');table.className='mastery-table';const head=node('tr');['Imprimer','Élève / sujet','Note initiale','Questions ciblées','Potentiel','Note proposée','Correction'].forEach(t=>head.append(node('th',t)));table.append(head);
  for(const p of session.plans){
   const tr=node('tr'),td=()=>{const e=node('td');tr.append(e);return e;},check=node('input');check.type='checkbox';check.checked=!p.excluded&&(p.questions.length>0||!!session.bank.enrichment);check.disabled=!!p.excluded;td().append(check);printed.set(p.sid,check);
   td().textContent=(names.get(p.sid)||'Élève hors classe')+(p.subject?' · '+p.subject:'');
   if(p.excluded){td().textContent='—';const cell=td();cell.colSpan=4;cell.textContent=p.excluded;table.append(tr);continue;}
   td().textContent=fmt(p.initial)+'/20';
   td().textContent=p.questions.map(q=>'Q'+q.number+' ('+Math.round(q.rate*100)+' %, '+fmt(q.loss)+' pt perdus)').join(' · ')||(session.bank.enrichment?'Approfondissement':'Aucune question récupérable');
   td().textContent='+'+fmt(p.potential);
   td().textContent=p.done?fmt(p.initial+gain(p,session.cap))+'/20':'—';
   const c=td();if(p.questions.length)btn(c,p.done?'Modifier':'Corriger',()=>correct(p));table.append(tr);
  }
  btn(view,'Imprimer les parcours sélectionnés',()=>{
   const items=valid.filter(p=>printed.get(p.sid)?.checked);
   if(!items.length)throw Error('Aucun parcours sélectionné.');
   if(items.some(p=>p.questions.some(q=>!session.bank[q.key])))throw Error('Renseigne les énoncés manquants puis actualise le plan.');
   print(items,session.bank,names,cl);
  });
  const scroll=node('div');scroll.style.overflowX='auto';scroll.append(table);view.append(scroll);
  const editor=node('div');view.append(editor);
  function correct(p){
   editor.replaceChildren(node('h4','Correction — '+(names.get(p.sid)||p.sid)),node('p','Cocher uniquement les indicateurs auparavant non validés et désormais réussis. Les autres points restent acquis.'));
   const choices=[];
   for(const q of p.questions){editor.append(node('h5','Q'+q.number+' · '+q.competence));const solution=session.bank['correction:'+q.key];if(solution){const d=node('details');d.append(node('summary','Correction attendue (enseignant)'),node('p',solution));editor.append(d);}for(const it of q.missed){
    const c=node('input');c.type='checkbox';c.checked=!!p.valid[q.key]?.includes(it.id);addLabel(editor,it.label+' (+'+fmt(it.points)+' pt)',c);editor.append(node('br'));choices.push({q,it,c});
   }}
   btn(editor,'Confirmer la correction et la note proposée',async()=>{
    const v={};for(const x of choices)if(x.c.checked)(v[x.q.key]||(v[x.q.key]=[])).push(x.it.id);
    const next={...session,plans:session.plans.map(x=>x.sid===p.sid?{...x,valid:v,done:true}:x)};
    await store('class:'+cl,next);session=next;render();
   });
   editor.scrollIntoView({block:'nearest'});
  }
 }
 render();
}
function print(items,bank,names,cl){
 const w=window.open('','_blank');if(!w)throw Error('Autorise les fenêtres surgissantes.');
 const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const formatPrompt=value=>{
  const lines=String(value??'').split('\n'),parts=[];let table=[];
  const flush=()=>{if(!table.length)return;parts.push('<table class="prompt-table"><tbody>'+table.map(row=>'<tr>'+row.map(c=>'<td>'+e(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>');table=[];};
  for(const line of lines){if(/^\s*\|.*\|\s*$/.test(line)){table.push(line.trim().slice(1,-1).split('|').map(c=>c.trim()));}else{flush();if(line.trim())parts.push('<div class="prompt">'+e(line)+'</div>');}}
  flush();return parts.join('');
 };
 const pages=items.map(p=>'<article><h1>Remédiation personnalisée</h1><p><strong>'+e(names.get(p.sid)||p.sid)+'</strong> · '+e(cl)+'</p>'+ (p.questions.length?p.questions.map(q=>'<section><h2>Question '+q.number+' — '+e(q.competence)+'</h2>'+formatPrompt(bank[q.key])+'<div class="answer '+(variant(p.subject)==='standard'?'':'compact')+'"></div></section>').join(''):'<h2>Approfondissement</h2><p class="prompt">'+e(bank.enrichment||'')+'</p><div class="answer"></div>')+'</article>').join('');
 w.document.open();w.document.write('<!doctype html><html lang="fr"><meta charset="utf-8"><title>Remédiations personnalisées</title><style>@import url(svt-fonts.css);@page{size:A4;margin:12mm}body{font:12pt Nunito,Arial,sans-serif;color:#000}article{break-after:page}article:last-child{break-after:auto}h1{font-size:19pt}h2{font-size:14pt;margin:12pt 0 5pt}.prompt{white-space:pre-wrap;line-height:1.5;margin:2mm 0}.prompt-table{border-collapse:collapse;margin:3mm 0;width:100%}.prompt-table td{border:1px solid #777;padding:2mm 3mm}.answer.compact{height:16mm}section{break-inside:avoid}.answer{height:40mm;background:repeating-linear-gradient(white 0,white 8mm,#999 8mm,#999 8.2mm);print-color-adjust:exact;border-bottom:1px solid #999}</style><body>'+pages+'</body></html>');w.document.close();w.focus();w.print();
}
// Helpers testables sans accès aux données de production.
window.personalRemediationMath={plan,gain,analyze,catalog};
})();