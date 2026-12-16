/* Tableau enseignant : récupération de 75 % des progrès par question (par défaut). */
(()=>{
'use strict';
const node=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e;};
const fmt=n=>Number(n.toFixed(2)).toLocaleString('fr-FR');
function btn(root,label,fn){const b=node('button',label);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){alert(e.message||String(e));}finally{b.disabled=false;}};root.append(b);return b;}
function textCell(tr,t){const td=node('td',t);tr.append(td);return td;}
const sourceHash=r=>JSON.stringify(Object.entries(r?.points||{}).sort(([a],[b])=>a.localeCompare(b)));
const RATE=0.75;
const RULE='gain-question-75-v1';
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
const ceilHalf=n=>Math.min(20,Math.ceil((n-1e-9)*2)/2);
function actualBars(criteria,expected){
 const bars=expected.map(()=>0);
 for(const cr of criteria){
  const n=Number(cr.questionNumero);
  for(const it of cr.indicateurs||[]){
   const p=Number(it.points||0);if(!Number.isFinite(p)||p<0)throw Error('Points invalides.');
   if(p===0)continue;
   if(!Number.isInteger(n)||n<1||n>bars.length)throw Error('Indicateur noté hors des '+bars.length+' questions prévues.');
   bars[n-1]+=p;
  }
 }
 if(bars.some(x=>x<=0)||Math.abs(bars.reduce((a,b)=>a+b,0)-20)>1e-7)throw Error('Barème réel incompatible : '+bars.map((x,i)=>'Q'+(i+1)+'='+fmt(x)).join(', ')+' (total '+fmt(bars.reduce((a,b)=>a+b,0))+').');
 return bars;
}
function adaptWeights(g,bars){
 const totals=bars.map((_,i)=>g.tasks.filter(t=>Number(t.group)===i+1).reduce((a,t)=>a+t.points,0));
 if(totals.some(x=>x<=0)||g.tasks.some(t=>!Number.isInteger(Number(t.group))||Number(t.group)<1||Number(t.group)>bars.length))throw Error('Questions numériques incompatibles.');
 return {...g,bars,tasks:g.tasks.map(t=>({...t,points:t.points*bars[t.group-1]/totals[t.group-1]}))};
}
function originalBreakdown(criteria,resultat,bars){
 if(!resultat||!resultat.points||typeof resultat.points!=='object'||Array.isArray(resultat.points))throw Error('Grille initiale indisponible.');
 const original=bars.map((max,i)=>({number:i+1,max,initial:0,checkedMax:0}));
 const ids=new Set();
 for(const cr of criteria){
  const items=cr.indicateurs||[];if(!items.length)continue;
  const number=Number(cr.questionNumero),group=original[number-1],cid=String(cr.id||'');
  const positive=items.some(it=>Number(it.points||0)>0);
  if(!group||!Number.isInteger(number)){if(positive)throw Error('Des points ne sont rattachés à aucune question compatible.');continue;}
  if(!positive)continue;
  if(!cid||ids.has(cid))throw Error('Critères initiaux ambigus.');
  ids.add(cid);
  const st=resultat.criteriaStats?.[cid];
  if(positive&&Number(st?.count)!==items.length)throw Error('Grille initiale incomplète à la Q'+number+'.');
  let got=0;
  items.forEach((it,i)=>{
   const p=Number(it.points||0);if(!Number.isFinite(p)||p<0)throw Error('Barème initial invalide.');
   group.checkedMax+=p;if(resultat.points[cid+'_'+i]===true)got+=p;
  });
  if(positive&&(!Number.isFinite(Number(st?.got))||Math.abs(Number(st.got)-got)>1e-7))throw Error('Points initiaux incohérents à la Q'+number+'.');
  group.initial+=got;
 }
 if(original.some(g=>Math.abs(g.checkedMax-g.max)>1e-7))throw Error('Barème initial différent du sujet numérique.');
 const raw=resultat.note;
 if(raw===null||raw===undefined||raw===''||!Number.isFinite(Number(raw))||Math.abs(original.reduce((sum,g)=>sum+g.initial,0)-Number(raw))>1e-7)throw Error('La somme des questions ne correspond pas à la note initiale.');
 return original.map(({number,max,initial})=>({number,max,initial}));
}
function recover(original,result,rate=RATE){
 if(![0.5,0.75,1].includes(rate))throw Error('Taux de récupération non autorisé.');
 const groups=original.map(g=>({...g,second:0,secondMax:0}));
 if(!groups.length||Math.abs(groups.reduce((sum,g)=>sum+g.max,0)-20)>1e-7||groups.some((g,i)=>g.number!==i+1||!Number.isFinite(g.initial)||g.initial<0||g.initial>g.max+1e-7))throw Error('Barème initial incompatible.');
 for(const d of result.details||[]){
  const g=groups[Number(d.group)-1];
  if(!g||!Number.isFinite(d.earned)||!Number.isFinite(d.max)||d.max<0||d.earned<0||d.earned>d.max+1e-7)throw Error('Résultat numérique incompatible.');
  g.second+=d.earned;g.secondMax+=d.max;
 }
 if(groups.some(g=>Math.abs(g.secondMax-g.max)>1e-7)||!Number.isFinite(result.note)||Math.abs(groups.reduce((sum,g)=>sum+g.second,0)-result.note)>0.0050001)throw Error('Barème numérique incompatible.');
 const questions=groups.map(({number,max,initial,second})=>{
  const gain=rate*Math.max(0,Math.min(max,second)-initial);
  return {number,max,initial,second,gain,retained:initial+gain};
 });
 const initial=questions.reduce((sum,g)=>sum+g.initial,0),gain=questions.reduce((sum,g)=>sum+g.gain,0);
 const raw=Math.min(20,initial+gain),retained=ceilHalf(raw);
 return {rule:rate===RATE?RULE:'gain-question-'+Math.round(rate*100)+'-v1',rate,questions,gain:round(gain),rawRetained:raw,rounding:'ceil-half-v1',roundingBonus:round(retained-raw),retained};
}
function reviewedResult(tasks,answers,decisions={}){
 const automatic=window.secondeChanceBank.correct(tasks,answers);
 const details=automatic.details.map(d=>{
  const decision=decisions[d.id];
  const raw=answers?.[d.id],filled=Array.isArray(raw)?raw.some(x=>typeof x==='string'&&x.trim()):typeof raw==='string'&&!!raw.trim();
  const manual=decision==='accept'&&filled?'accept':decision==='reject'?'reject':null;
  return {...d,automaticEarned:d.earned,automaticOk:d.ok,decision:manual,earned:manual==='accept'?d.max:manual==='reject'?0:d.earned,ok:manual==='accept'?true:manual==='reject'?false:d.ok};
 });
 return {note:Math.round(details.reduce((sum,d)=>sum+d.earned,0)*100)/100,automaticNote:automatic.note,details};
}
function prettyAnswer(it,val){
 if(val===undefined||val===null||val==='')return 'Non renseignée';
 if(Array.isArray(val))return val.map((x,j)=>{const opts=it.steps?.[j]?.options||[];return opts.find(o=>typeof o==='object'&&o.value===x)?.label||x||'—';}).join(it.kind==='expression'?' × ':' ; ');
 return String(val);
}
const studentLink=token=>new URL('seconde-chance.html#'+token,location.href).href;
const commonLink=()=>new URL('seconde-chance.html',location.href).href;
function createCode(){
 const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',bytes=crypto.getRandomValues(new Uint8Array(12));
 return Array.from(bytes,b=>chars[b&31]).join('');
}
const displayCode=c=>c?c.match(/.{1,4}/g).join('-'):'—';
function publicTasks(p){return p.tasks.map(it=>{
 const {id,question,kind,options,mission,title,context,document,grid,dataTable,steps}=it;
 return {id,question,kind,...(options?{options}:{}),...(mission?{mission,title,context}:{}),...(document?{document}:{}),...(grid?{grid}:{}),...(dataTable?{dataTable}:{}),...(steps?{steps}:{} )};
});}
window.openSecondeChance=async function({panel,rows,names,cl,evals,store,load}){
 panel.querySelector('#secondeChancePanel')?.remove();const host=node('section');host.id='secondeChancePanel';host.style.cssText='border:2px solid #426849;padding:16px;border-radius:10px;margin:12px 0;background:#fff';
 panel.prepend(host);host.append(node('h3','Seconde chance — '+cl),node('p','Évaluation complète sur 20, avec le barème par question du sujet initial. Les deux notions les plus fragiles sont retravaillées en priorité. La note initiale et sa grille sont conservées. La note finale récupère une part des progrès sur chaque question, sans pénaliser une baisse et sans cumul entre tentatives. Par défaut : 75 %. Les réponses structurées sont corrigées automatiquement ; elles ne mesurent pas entièrement la rédaction libre.'));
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
 let session=await load();let copies=new Map(),originals=new Map(),recoveryRate=RATE,validationStatus='';const view=node('div');host.append(view);
 async function reload(){
  const current=await load();if(current)session=current;
  if(!session){copies=new Map();originals=new Map();return;}
  const tokens=session.plans.map(p=>p.token);
  if(!tokens.length){copies=new Map();originals=new Map();return;}
  const r=await sb.from('svt_sc_submissions').select('token,answers,submitted_at').in('token',tokens);
  if(r.error)throw Error(r.error.message);copies=new Map((r.data||[]).map(x=>[x.token,x]));
  const correctionIds=session.plans.map(p=>p.correctionId).filter(Boolean);
  if(!correctionIds.length){originals=new Map();return;}
  const initial=await sb.from('EvaluationCorrections').select('id,evaluation_id,eleve_id,resultat').in('id',correctionIds);
  if(initial.error)throw Error(initial.error.message);originals=new Map((initial.data||[]).map(c=>[String(c.id),c]));
 }
 async function generateMissing(catchup=null){
  const existing=session?.plans||[],plans=[...existing],excluded=catchup?(session?.excluded||[]).filter(x=>String(x.sid)!==String(catchup.sid)):[],already=new Set(existing.map(p=>String(p.sid)));
  for(const r of catchup?[catchup]:rows){
   if(already.has(String(r.sid)))continue;
   if(r.excluded){excluded.push({sid:r.sid,reason:r.excluded});continue;}
   const ev=evals.find(e=>String(e.id)===String(r.evId));
   if(!ev||Number(ev.total)!==20){excluded.push({sid:r.sid,reason:'Barème initial non vérifié'});continue;}
   try{
    const g=window.secondeChanceBank.generate(r);
    const bars=actualBars(criteriaFromLegacy(ev),window.secondeChanceBank.bars[g.variant]);
    const adapted=adaptWeights(g,bars);
    plans.push({...adapted,sid:r.sid,evId:r.evId,subject:r.subject,correctionId:r.correctionId||null,...(r.catchup?{catchup:true,initial:null}:{}),token:crypto.randomUUID(),accessCode:createCode()});
   }catch(e){excluded.push({sid:r.sid,reason:e.message});}
  }
  const added=plans.length-existing.length;
  const next={...session,version:3,plans,excluded,archive:session?.archive||[],expiresAt:existing.length&&Date.parse(session.expiresAt)>Date.now()?session.expiresAt:new Date(Date.now()+Number(time.value)*3600000).toISOString(),published:added?false:!!session?.published};
  await store(next);session=next;await reload();render();
  if(!plans.length)throw Error('Aucun sujet compatible. Consulte les motifs d’exclusion sous le tableau.');
  if(added||!session.published)await publish();
  alert(added+' nouveau(x) sujet(s). '+existing.length+' accès existant(s) conservé(s).'+(excluded.length?' '+excluded.length+' élève(s) à vérifier sous le tableau.':''));
 }
 btn(toolbar,'Générer les sujets complets',async()=>{
  if(session?.plans?.length)throw Error('Une série existe déjà. Utilise « Compléter les sujets manquants ».');
  await generateMissing();
 });
 btn(toolbar,'Compléter les sujets manquants',()=>generateMissing());
 async function publish(){
  if(!session?.plans?.length)throw Error('Génère les sujets.');
  if(session.plans.some(p=>!p.accessCode)){const next={...session,plans:session.plans.map(p=>({...p,accessCode:p.accessCode||createCode()})),published:false};await store(next);session=next;}
  const r=await sb.from('svt_sc_tasks').upsert(session.plans.map(p=>({token:p.token,access_code:p.accessCode,expires_at:session.expiresAt,subject:publicTasks(p)})),{onConflict:'token'}).select('token');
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
  session=await load();copies=new Map();originals=new Map();render();
 });
 function decisionsFor(p,c=originals.get(String(p.correctionId))){
  if(p.catchup)return p.reviewDecisions||{};
  return c?.resultat?.secondeChanceReviews?.[p.token]?.decisions||{};
 }
 const resultFor=p=>copies.has(p.token)?reviewedResult(p.tasks,copies.get(p.token).answers,decisionsFor(p)):null;
 async function saveReview(p,decisions,baseline){
  if(p.catchup){
   const current=await load(),fresh=current?.plans?.find(x=>x.token===p.token);
   if(!fresh||JSON.stringify(fresh.reviewDecisions||{})!==JSON.stringify(baseline))throw Error('La relecture a changé. Actualise les copies.');
   const clean={};for(const it of p.tasks){if(['accept','reject'].includes(decisions[it.id]))clean[it.id]=decisions[it.id];}
   const next={...current,plans:current.plans.map(x=>x.token===p.token?{...x,reviewDecisions:clean}:x)};
   await store(next);session=next;await reload();return;
  }
  const read=await sb.from('EvaluationCorrections').select('id,evaluation_id,eleve_id,resultat').eq('id',p.correctionId).single();
  if(read.error||!read.data)throw Error(read.error?.message||'Correction initiale introuvable.');
  const c=read.data,r=c.resultat||{};
  if(String(c.evaluation_id)!==String(p.evId)||String(c.eleve_id)!==String(p.sid))throw Error('Copie initiale non identifiée.');
  if(JSON.stringify(decisionsFor(p,c))!==JSON.stringify(baseline))throw Error('La relecture a été modifiée ailleurs. Ferme cette fenêtre et actualise les copies.');
  const clean={};for(const it of p.tasks){if(['accept','reject'].includes(decisions[it.id]))clean[it.id]=decisions[it.id];}
  const next={...r,secondeChanceReviews:{...(r.secondeChanceReviews||{}),[p.token]:{decisions:clean,reviewedAt:new Date().toISOString()}}};
  const u=await sb.from('EvaluationCorrections').update({resultat:next}).eq('id',c.id).eq('resultat',JSON.stringify(r)).select('id').maybeSingle();
  if(u.error||!u.data)throw Error(u.error?.message||'Copie modifiée entre-temps. Actualise les copies.');
  originals.set(String(c.id),{...c,resultat:next});
 }
 function openReview(p){
  const submission=copies.get(p.token);if(!submission)throw Error('Copie non rendue.');
  const answers=submission.answers||{},baseline={...decisionsFor(p)},decisions={...baseline};
  document.getElementById('scReviewModal')?.remove();
  const modal=node('div');modal.id='scReviewModal';modal.style.cssText='position:fixed;inset:0;background:#0008;z-index:10000;display:flex;align-items:center;justify-content:center;padding:12px';
  const card=node('section');card.style.cssText='background:white;color:#18241c;width:min(960px,100%);max-height:92vh;overflow:auto;border-radius:12px;padding:18px;box-shadow:0 12px 50px #0005';modal.append(card);
  card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');
  const top=node('div');top.style.cssText='position:sticky;top:0;background:white;z-index:1;padding:8px 0;border-bottom:1px solid #ccc';
  top.append(node('h3','Copie numérique — '+(names.get(p.sid)||p.sid)),node('p',p.subject+' · Réponses originales conservées. Tu peux accepter ou refuser une réponse indépendamment du correcteur.'));
  const scores=node('p');scores.style.fontWeight='bold';top.append(scores);
  const actions=node('div');actions.className='row';top.append(actions);card.append(top);
  const list=node('div');card.append(list);
  let onlyWrong=true,saving=false;
  const filter=node('label','Afficher uniquement les réponses à vérifier '),check=node('input');check.type='checkbox';check.checked=true;check.style.width='auto';filter.append(check);actions.append(filter);
  function close(){if(saving)return;if(JSON.stringify(decisions)!==JSON.stringify(baseline)&&!confirm('Fermer sans enregistrer la relecture ?'))return;modal.remove();}
  btn(actions,'Fermer',close);
  const saveButton=btn(actions,'Enregistrer la relecture',async()=>{
   saving=true;try{await saveReview(p,decisions,baseline);modal.remove();render();alert('Relecture enregistrée. Les notes proposées sont recalculées. Valide la note recalculée pour actualiser les moyennes et la grille comparative.');}finally{saving=false;}
  });saveButton.className='primary';
  const automatic=window.secondeChanceBank.correct(p.tasks,answers);
  function updateScore(){
   const result=reviewedResult(p.tasks,answers,decisions),calc=safeProposal(p,result).calc;
   scores.textContent='Automatique : '+fmt(result.automaticNote)+'/20 · Après relecture : '+fmt(result.note)+'/20'+(calc?' · Note finale proposée : '+fmt(calc.retained)+'/20':'')+' · '+Object.keys(decisions).length+' décision(s) manuelle(s)';
  }
  function draw(){
   list.replaceChildren();let last='',count=0;
   p.tasks.forEach((it,i)=>{
    const d=automatic.details[i];if(onlyWrong&&d.ok&&!decisions[it.id])return;count++;
    const section=it.title||'Question '+it.group;
    if(section!==last){last=section;list.append(node('h3',section));if(it.context)list.append(node('p',it.context));}
    const item=node('article');item.style.cssText='border:1px solid #cbd6c9;border-radius:7px;padding:12px;margin:10px 0';
    item.append(node('strong','Q'+it.group+' — '+it.question));
    const spec=it.grid||it.dataTable;
    if(spec){
     const t=node('table');t.className='mastery-table';const cap=node('caption',spec.title);t.append(cap);
     for(const row of spec.rows){const tr=node('tr');for(const c of row){if(c&&typeof c==='object'&&c.field){const field=p.tasks.find(x=>x.id===c.field);textCell(tr,(c.unit||'')+prettyAnswer(field||it,answers[c.field]));}else textCell(tr,String(c));}t.append(tr);}
     item.append(t);
    }
    const raw=answers[it.id],response=node('p','Réponse de l’élève : '+prettyAnswer(it,raw));response.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font-weight:bold';item.append(response,node('p','Réponse attendue : '+prettyAnswer(it,it.answer)),node('p','Correction automatique : '+fmt(d.earned)+' / '+fmt(d.max)+' pt(s)'+(d.ok?' — correcte':d.earned>0?' — partiellement correcte':' — non validée')));
    const row=node('div');row.className='row';
    const label=node('label','Décision du professeur : '),select=node('select');
    const filled=Array.isArray(raw)?raw.some(x=>typeof x==='string'&&x.trim()):typeof raw==='string'&&!!raw.trim();
    for(const [v,t] of [['auto','Conserver le calcul automatique'],['accept','Accepter la réponse (tous les points)'],['reject','Refuser la réponse (0 point)']]){const opt=node('option',t);opt.value=v;if(v==='accept'&&!filled)opt.disabled=true;select.append(opt);}
    select.value=decisions[it.id]||'auto';
    const score=node('strong');
    const show=()=>{const v=decisions[it.id];score.textContent='Points retenus : '+fmt(v==='accept'&&filled?d.max:v==='reject'?0:d.earned)+' / '+fmt(d.max);};
    select.onchange=()=>{if(select.value==='auto')delete decisions[it.id];else decisions[it.id]=select.value;show();updateScore();};
    label.append(select);row.append(label,score);item.append(row);show();list.append(item);
   });
   if(!count)list.append(node('p','Aucune réponse refusée ou partiellement correcte.'));
   updateScore();
  }
  check.onchange=()=>{onlyWrong=check.checked;draw();};document.body.append(modal);draw();
 }
 function proposal(p,result,c=originals.get(String(p.correctionId))){
  if(p.catchup){
   const data=catchupSkills(evals.find(e=>String(e.id)===String(p.evId)),result);
   if(!data.skills.length)throw Error('Correspondance du sujet numérique ou barème à vérifier.');
   return {retained:result.note,rawRetained:result.note,gain:null,catchup:true};
  }
  if(!c)throw Error('Correction initiale introuvable.');
  const r=c.resultat||{};
  if(String(c.evaluation_id)!==String(p.evId)||String(c.eleve_id)!==String(p.sid)||r.note===null||r.note===undefined||r.note===''||Math.abs(Number(r.note)-p.initial)>1e-7)throw Error('La correction initiale a changé ou n’est pas identifiée.');
  const ev=evals.find(e=>String(e.id)===String(p.evId));
  if(!ev||Number(ev.total)!==20)throw Error('Barème initial non vérifié.');
  const expected=window.secondeChanceBank.bars[p.variant];
  if(!expected)throw Error('Version du sujet inconnue.');
  const bars=p.bars||expected;
  const currentBars=actualBars(criteriaFromLegacy(ev),expected);
  if(currentBars.some((x,i)=>Math.abs(x-bars[i])>1e-7))throw Error('Barème modifié après génération : contrôle nécessaire.');
  return recover(originalBreakdown(criteriaFromLegacy(ev),r,bars),result,recoveryRate);
 }
 function safeProposal(p,result){try{return {calc:proposal(p,result)};}catch(e){return {error:e.message};}}
 async function apply(p,result,expected){
  if(p.catchup){
   const current=await load(),fresh=current?.plans?.find(x=>x.token===p.token);
   if(!fresh?.catchup||String(fresh.sid)!==String(p.sid)||String(fresh.evId)!==String(p.evId)||fresh.validatedCatchupAt!==p.validatedCatchupAt||JSON.stringify(fresh.reviewDecisions||{})!==JSON.stringify(p.reviewDecisions||{}))throw Error('Relecture modifiée : actualise les copies.');
   const copy=await sb.from('svt_sc_submissions').select('answers').eq('token',p.token).single();
   if(copy.error||!copy.data)throw Error(copy.error?.message||'Copie numérique introuvable.');
   const actual=reviewedResult(fresh.tasks,copy.data.answers||{},fresh.reviewDecisions||{});
   if(JSON.stringify(actual)!==JSON.stringify(result)||actual.note!==expected.retained)throw Error('La copie a changé : actualise les copies.');
   const ev=evals.find(e=>String(e.id)===String(p.evId));
   if(!ev||Number(ev.total)!==20||actualBars(criteriaFromLegacy(ev),window.secondeChanceBank.bars[p.variant]).some((v,i)=>Math.abs(v-p.bars[i])>1e-7))throw Error('Barème modifié : contrôle nécessaire.');
   const ids=evals.map(e=>e.id);
   const assignment=await sb.from('EvaluationSubjectAssignments').select('evaluation_id').eq('classe',cl).eq('eleve_id',p.sid).in('evaluation_id',ids);
   if(assignment.error)throw Error(assignment.error.message);
   if((assignment.data||[]).some(a=>String(a.evaluation_id)!==String(p.evId)))throw Error('Attribution du sujet modifiée : contrôle nécessaire.');
   const read=await sb.from('EvaluationCorrections').select('id,evaluation_id,eleve_id,eleve,resultat').in('evaluation_id',ids);
   if(read.error)throw Error(read.error.message);
   const studentName=names.get(p.sid);
   const existing=(read.data||[]).filter(x=>String(x.eleve_id)===String(p.sid)||(!x.eleve_id&&indicatorNameKey(x.eleve)===indicatorNameKey(studentName)));
   if(!studentName)throw Error('Élève introuvable dans cette classe.');
   if(existing.length>1||existing.some(x=>x.resultat?.rattrapageNumerique?.token!==p.token||String(x.evaluation_id)!==String(p.evId)))throw Error('Une autre correction existe déjà : aucune note remplacée.');
   const absence=await sb.from('EvaluationAbsences').select('*').eq('classe',cl).eq('eleve_id',p.sid);
   if(absence.error)throw Error(absence.error.message);
   const matches=(absence.data||[]).filter(a=>absenceMatches(a,ev,evals,cl));
   if(matches.some(a=>a.statut==='non_evalue'))throw Error('Élève marqué Non évalué : annule ce statut avant validation.');
   const meta={skillRule:'questions-50-75-100-v1',token:p.token,validatedAt:new Date().toISOString(),note:actual.note,automatic20:actual.automaticNote,teacherDecisions:fresh.reviewDecisions||{},details:actual.details};
   const payload={evaluation_id:p.evId,eleve_id:p.sid,eleve:studentName,resultat:{note:actual.note,rattrapageNumerique:meta}};
   const old=existing[0];
   const query=old?sb.from('EvaluationCorrections').update(payload).eq('id',old.id).eq('resultat->rattrapageNumerique->>validatedAt',old.resultat.rattrapageNumerique.validatedAt):sb.from('EvaluationCorrections').insert(payload);
   const saved=await query.select('id,resultat').single();
   if(saved.error||saved.data?.resultat?.rattrapageNumerique?.validatedAt!==meta.validatedAt)throw Error(saved.error?.message||'Note de rattrapage non confirmée.');
   studentTrackingCache=[];studentTrackingLoadedAt=0;evaluationStatisticsCache={};
   const next={...current,plans:current.plans.map(x=>x.token===p.token?{...x,validatedDecisions:meta.teacherDecisions,validatedCatchup:meta.note,validatedCatchupAt:meta.validatedAt}:x)};
   await store(next);session=next;
   if(matches.length){const clean=await sb.from('EvaluationAbsences').delete().in('id',matches.map(a=>a.id));if(clean.error)throw Error('Note enregistrée, mais ancien statut à annuler manuellement : '+clean.error.message);}
   return actual.note;
  }
  const read=await sb.from('EvaluationCorrections').select('id,evaluation_id,eleve_id,resultat').eq('id',p.correctionId).single();
  if(read.error||!read.data)throw Error(read.error?.message||'Correction initiale introuvable.');
  const c=read.data,r=c.resultat||{};
  if(String(c.evaluation_id)!==p.evId||String(c.eleve_id)!==p.sid||Number(r.note)!==p.initial)throw Error('La correction initiale a changé ou n’est pas identifiée. Vérifie avant validation.');
  const freshResult=reviewedResult(p.tasks,copies.get(p.token)?.answers||{},decisionsFor(p,c));
  if(JSON.stringify(freshResult)!==JSON.stringify(result))throw Error('La relecture a changé. Rafraîchis les copies avant validation.');
  const fresh=proposal(p,result,c);
  if(JSON.stringify(fresh)!==JSON.stringify(expected))throw Error('La grille initiale a changé depuis l’aperçu. Rafraîchis les copies avant validation.');
  const previous=r.secondeChance,retained=fresh.retained;
  const archivePrevious=previous?.approved&&(previous.token!==p.token||previous.rule!==fresh.rule||previous.retained20!==retained||JSON.stringify(previous.teacherDecisions||{})!==JSON.stringify(decisionsFor(p,c)));
  const meta={approved:true,rule:fresh.rule,rate:fresh.rate,sourceNote:Number(r.note),sourcePoints:sourceHash(r),initial20:p.initial,second20:result.note,retained20:retained,recovered20:fresh.gain,rawRetained20:fresh.rawRetained,rounding:fresh.rounding,roundingBonus20:fresh.roundingBonus,questions:fresh.questions,token:p.token,validatedAt:new Date().toISOString(),details:result.details,automatic20:result.automaticNote,teacherDecisions:decisionsFor(p,c),history:[...(previous?.history||[]),...(archivePrevious?[Object.fromEntries(Object.entries(previous).filter(([k])=>k!=='history'))]:[])]};
  // Limiter la taille du filtre : les historiques de Seconde chance peuvent dépasser la longueur d'URL autorisée.
  // Comparer les points, la note, la grille initiale (empreinte déjà calculée) et les horodatages des révisions.
  let query=sb.from('EvaluationCorrections').update({resultat:{...r,secondeChance:meta}})
   .eq('id',c.id).eq('evaluation_id',p.evId).eq('eleve_id',p.sid)
   .eq('resultat->>note',String(r.note)).eq('resultat->points',JSON.stringify(r.points||{}));
  const guard=(q,path,value)=>value==null?q.is(path,null):q.eq(path,String(value));
  query=guard(query,'resultat->secondeChance->>validatedAt',previous?.validatedAt);
  query=guard(query,'resultat->secondeChanceReviews->'+p.token+'->>reviewedAt',r.secondeChanceReviews?.[p.token]?.reviewedAt);
  const update=await query.select('id,resultat').maybeSingle();
  if(update.error||!update.data)throw Error(update.error?.message||'La correction a changé pendant la validation. Réessaie.');
  const saved=update.data.resultat?.secondeChance;
  if(!saved?.approved||saved.token!==p.token||Number(saved.rate)!==fresh.rate||Number(saved.retained20)!==retained||saved.validatedAt!==meta.validatedAt)throw Error('La base n’a pas confirmé le taux et la note. Actualise les copies.');
  studentTrackingCache=[];studentTrackingLoadedAt=0;evaluationStatisticsCache={};
  originals.set(String(c.id),{...c,resultat:update.data.resultat});
  return retained;
 }
 function renderCatchupControls(){
  const missing=rows.filter(r=>r.catchupEligible&&!session?.plans?.some(p=>String(p.sid)===String(r.sid)));
  if(!missing.length)return;
  const box=node('details');box.open=true;box.append(node('summary','Rattrapage — élèves sans copie initiale'),node('p','Génère uniquement les sujets des élèves qui passent leur première évaluation. Note intégrale sur 20, sans récupération de points. Vérifie le sujet si aucune attribution n’existe.'));
  const eligible=evals.filter(e=>Number(e.chapitre)===3&&String(e.titre||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes('maree noire'));
  for(const r of missing){const line=node('div');line.className='row';line.append(node('strong',names.get(r.sid)||r.sid));const select=node('select');const choices=r.assignedEvId?eligible.filter(e=>String(e.id)===String(r.assignedEvId)):eligible;
   if(choices.length!==1){const o=node('option','Choisir le sujet');o.value='';select.append(o);}
   for(const ev of choices){const o=node('option',ev.titre);o.value=String(ev.id);select.append(o);}line.append(select);
   btn(line,'Générer le rattrapage',async()=>{const ev=choices.find(e=>String(e.id)===select.value);if(!ev)throw Error('Sélectionne le sujet adapté.');if(!confirm('Générer une première évaluation pour '+(names.get(r.sid)||r.sid)+' ?'))return;await generateMissing({sid:r.sid,evId:String(ev.id),subject:ev.titre,initial:0,questions:[],catchup:true});});box.append(line);
  }view.append(box);
 }
 function render(){
  view.replaceChildren();renderCatchupControls();if(!session?.plans?.length){view.append(node('p','Aucune série active. Génère les sujets complets.'));if(session?.excluded?.length)view.append(node('p','Non inclus : '+session.excluded.map(x=>(names.get(x.sid)||x.sid)+' ('+x.reason+')').join(' ; ')));return;}
  const counts={standard:0,amenage:0,ulis:0};session.plans.forEach(p=>{if(p.variant in counts)counts[p.variant]++;});view.append(node('p','Sujets générés : '+counts.standard+' standard · '+counts.amenage+' aménagé(s) · '+counts.ulis+' ULIS · '+(session.excluded?.length||0)+' non inclus.'));
  const sent=session.plans.filter(p=>copies.has(p.token));
  const results=sent.map(p=>{const r=resultFor(p);return {p,r,...safeProposal(p,r)};});
  const valid=results.filter(x=>x.calc&&!x.p.catchup),catchupValid=results.filter(x=>x.calc&&x.p.catchup);
  const atRate=sent.filter(p=>{const m=originals.get(String(p.correctionId))?.resultat?.secondeChance;return m?.approved&&m.token===p.token&&Number(m.rate)===recoveryRate;}).length;
  const initialMean=valid.length?valid.reduce((a,x)=>a+x.p.initial,0)/valid.length:0;
  const retainedMean=valid.length?valid.reduce((a,x)=>a+x.calc.retained,0)/valid.length:0;
  view.append(node('p',sent.length+'/'+session.plans.length+' copies reçues · '+(session.published?'liens publiés jusqu’au '+new Date(session.expiresAt).toLocaleString('fr-FR'):'publication à terminer')));
  if(!session.published)btn(view,'Publier / réessayer la publication',publish);
  if(session.published&&session.plans.some(p=>!p.accessCode))btn(view,'Activer les codes courts pour cette série',publish);
  const common=node('div');common.style.cssText='padding:12px;background:#edf5ed;border-radius:8px;margin:12px 0;overflow-wrap:anywhere';
  common.append(node('strong','Lien commun à installer sur les PC : '));const link=node('a',commonLink());link.href=commonLink();link.target='_blank';link.rel='noopener noreferrer';common.append(link);
  btn(common,'Copier le lien commun',()=>navigator.clipboard.writeText(commonLink()));
  if(session.published&&session.plans.every(p=>p.accessCode)){
   btn(common,'Copier la liste des codes individuels',()=>navigator.clipboard.writeText(session.plans.map(p=>(names.get(p.sid)||p.sid)+' : '+displayCode(p.accessCode)).join('\n')));
   btn(common,'Imprimer les codes (étiquettes individuelles)',()=>{
    const w=window.open('','_blank');if(!w)throw Error('Autorise les fenêtres surgissantes.');
    const d=w.document;d.title='Codes — Seconde chance '+cl;
    const style=d.createElement('style');style.textContent='@import url(svt-fonts.css);@page{size:A4;margin:12mm}body{font:12pt Nunito,Arial,sans-serif;color:#000}main{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}article{border:1px dashed #888;padding:4mm;break-inside:avoid}code{display:block;font: bold 13pt monospace;margin:2mm 0}small{font-size:8pt;overflow-wrap:anywhere}@media print{button{display:none}}';d.head.append(style);
    const heading=d.createElement('h2');heading.textContent='Codes individuels — '+cl;d.body.append(heading);const main=d.createElement('main');d.body.append(main);
    for(const p of session.plans){const card=d.createElement('article'),name=d.createElement('strong'),code=d.createElement('code'),small=d.createElement('small');name.textContent=names.get(p.sid)||p.sid;code.textContent=displayCode(p.accessCode);small.textContent='Sciences – Seconde chance';card.append(name,code,small);main.append(card);}
    w.focus();w.print();
   });
  }
  view.append(common);
  if(results.some(x=>!x.p.catchup)){
   const controls=node('div');controls.style.cssText='padding:12px;border:1px solid #9ab19a;border-radius:8px;margin:12px 0';
   const label=node('label','Simuler la récupération des progrès : '),select=node('select');
   for(const rate of [0.5,0.75,1]){const opt=node('option',Math.round(rate*100)+' %'+(rate===RATE?' (par défaut)':''));opt.value=String(rate);select.append(opt);}
   select.value=String(recoveryRate);select.onchange=()=>{recoveryRate=Number(select.value);render();};label.append(select);controls.append(label);
   controls.append(node('p','Simulation uniquement : les notes déjà validées ne changent pas avant confirmation. Applique une règle commune à tous les élèves concernés.'));
   view.append(controls);
  }
  if(sent.some(p=>!p.catchup))view.append(node('p','Taux '+Math.round(recoveryRate*100)+' % effectivement enregistré : '+atRate+'/'+sent.filter(p=>!p.catchup).length+' copies rendues. Les autres notes restent à valider.'));
  if(validationStatus){const message=node('p',validationStatus);message.style.cssText='font-weight:bold;white-space:pre-wrap';view.append(message);}
  if(valid.length)view.append(node('p','Moyennes des mêmes '+valid.length+' élèves : '+fmt(initialMean)+' → '+fmt(retainedMean)+' / 20 (notes proposées).'));
  if(results.length!==valid.length+catchupValid.length)view.append(node('p',(results.length-valid.length-catchupValid.length)+' copie(s) à vérifier : aucun remplacement global de note en cas de grille incompatible.'));
  view.append(node('p','Règle : pour chaque question, note initiale + '+Math.round(recoveryRate*100)+' % de la différence positive. Note finale arrondie au demi-point supérieur, sans arrondir les points par question. Les validations anciennes ne changent qu’après une nouvelle validation explicite.'));
  const table=node('table');table.className='mastery-table';const head=node('tr');['Élève','Code individuel','Note initiale','Seconde chance','Points récupérés','Note proposée','Accès / actions'].forEach(t=>head.append(node('th',t)));table.append(head);
  for(const p of session.plans){
   const tr=node('tr'),entry=results.find(x=>x.p.token===p.token),r=entry?.r,calc=entry?.calc;
   const old=originals.get(String(p.correctionId))?.resultat?.secondeChance;
   textCell(tr,(names.get(p.sid)||p.sid)+' · '+p.subject+(p.catchup?' · Rattrapage':''));
   textCell(tr,session.published?displayCode(p.accessCode):'—');
   textCell(tr,p.catchup?'Absent / première note':fmt(p.initial));textCell(tr,r?fmt(r.note):'Non rendu');textCell(tr,calc&&!p.catchup?'+'+fmt(calc.gain):'—');textCell(tr,calc?fmt(calc.retained):'—');
   const cell=textCell(tr,'');
   if(session.published&&!r){
    const link=node('a','Lien élève');link.href=studentLink(p.token);link.target='_blank';link.rel='noopener noreferrer';cell.append(link);
    btn(cell,'Copier le lien',()=>navigator.clipboard.writeText(studentLink(p.token)));
   }
   if(r){
    btn(cell,'Voir / relire la copie',()=>openReview(p));
    if(Object.keys(decisionsFor(p)).length)cell.append(node('p','Relecture professeur : '+Object.keys(decisionsFor(p)).length+' décision(s) · automatique '+fmt(r.automaticNote)+'/20'));
    if(entry.error)cell.append(node('p','À vérifier : '+entry.error));
    if(old?.approved)cell.append(node('p','Déjà validée : '+fmt(Number(old.retained20))+'/20 · taux enregistré : '+Math.round(Number(old.rate)*100)+' %'+(Number(old.rate)!==recoveryRate?' (à recalculer)':'')));
    if(calc&&p.catchup){
     const data=catchupSkills(evals.find(e=>String(e.id)===String(p.evId)),r);
     const box=node('details');box.append(node('summary','Compétences du rattrapage'));
     box.append(node('p','Par question, MI sous 50 %, MF dès 50 %, MS dès 75 %, TBM à 100 %. Moyenne des niveaux par compétence.'));
     for(const q of data.questions)box.append(node('p','Q'+q.n+' · '+q.nom+' · '+fmt(q.earned)+' / '+fmt(q.max)+' · '+q.mastery.code));
     cell.append(node('p',catchupSummary(data)),box);
    }
    if(calc&&!p.catchup){
     const compare=node('details');compare.append(node('summary','Progression question par question'));
     const t=node('table');t.className='mastery-table';const h=node('tr');['Question','Barème','Initiale','Seconde chance','Gain retenu','Note finale'].forEach(x=>h.append(node('th',x)));t.append(h);
     for(const q of calc.questions){const row=node('tr');['Q'+q.number,fmt(q.max),fmt(q.initial),fmt(q.second),'+'+fmt(q.gain),fmt(q.retained)].forEach(x=>textCell(row,x));t.append(row);}
     const total=node('tr');['Total','20',fmt(p.initial),fmt(r.note),'+'+fmt(calc.gain),fmt(calc.rawRetained)].forEach(x=>textCell(total,x));t.append(total);compare.append(t,node('p','Total avant arrondi : '+fmt(calc.rawRetained)+'/20. Arrondi au demi-point supérieur : '+fmt(calc.retained)+'/20.'));cell.append(compare);
    }
    const details=node('details');details.append(node('summary','Détail automatique'));
    const response=copies.get(p.token)?.answers||{};
    p.tasks.forEach((it,i)=>{
      const d=r.details[i],pretty=val=>Array.isArray(val)?val.map((x,j)=>{const opts=it.steps?.[j]?.options||[];return opts.find(o=>typeof o==='object'&&o.value===x)?.label||x;}).join(it.kind==='expression'?' × ':' ; '):val??'non renseignée';
      details.append(node('p',(d.ok?'✓ ':d.earned>0?'◐ ':'✗ ')+it.question+' — réponse : '+pretty(response[it.id])+' — attendu : '+pretty(it.answer)+' · '+fmt(d.earned)+'/'+fmt(d.max)));
    });
    cell.append(details);
    if(p.catchup&&p.validatedCatchupAt)cell.append(node('p','Rattrapage validé : '+fmt(p.validatedCatchup)+'/20'));
    if(calc)btn(cell,p.catchup?'Valider la note de rattrapage':'Valider la note recalculée',async()=>{if(old?.approved&&Number(old.retained20)>calc.retained&&!confirm('Remplacer la note déjà validée ('+fmt(Number(old.retained20))+') par '+fmt(calc.retained)+' ?'))return;const n=await apply(p,r,calc);render();alert('Note retenue : '+fmt(n)+'/20. '+(p.catchup?'Note initiale de rattrapage enregistrée.':'La grille initiale est inchangée.'));});
   }
   table.append(tr);
  }
  const scroll=node('div');scroll.style.overflowX='auto';scroll.append(table);view.append(scroll);
  if(session.excluded?.length)view.append(node('p','Non inclus : '+session.excluded.map(x=>(names.get(x.sid)||x.sid)+' ('+x.reason+')').join(' ; ')));
  const pending=valid.filter(({p,calc})=>{
   const old=originals.get(String(p.correctionId))?.resultat?.secondeChance;
   return !old?.approved||old.token!==p.token||Number(old.rate)!==recoveryRate||old.retained20!==calc.retained||
    old.sourcePoints!==sourceHash(originals.get(String(p.correctionId)).resultat)||
    JSON.stringify(old.teacherDecisions||{})!==JSON.stringify(decisionsFor(p))||old.rounding!==calc.rounding;
  });
  const first=catchupValid.filter(({p,calc})=>!p.validatedCatchupAt||p.validatedCatchup!==calc.retained||
   JSON.stringify(p.validatedDecisions||{})!==JSON.stringify(p.reviewDecisions||{}));
  const batch=[...first,...pending];
  if(catchupValid.length)view.append(node('p','Rattrapages rendus · '+catchupValid.length+' dont '+first.length+' à valider à note intégrale. Les absents sans copie restent absents.'));
  if(batch.length)btn(view,'Valider les notes en attente ('+batch.length+')',async()=>{
   const lower=batch.filter(({p,calc})=>{
    const old=originals.get(String(p.correctionId))?.resultat?.secondeChance;
    return p.catchup?p.validatedCatchupAt&&p.validatedCatchup>calc.retained:old?.approved&&Number(old.retained20)>calc.retained;
   }).length;
   const recap=[pending.length?pending.length+' seconde(s) chance à '+Math.round(recoveryRate*100)+' % des progrès par question.':'',
    first.length?first.length+' rattrapage(s) à note intégrale avec compétences. '+first.map(({p,calc})=>(names.get(p.sid)||p.sid)+' · '+fmt(calc.retained)+'/20').join(', '):'',
    lower?lower+' note(s) déjà validée(s) seront diminuées.':''].filter(Boolean).join('\n');
   if(!confirm('Valider les notes en attente ?\n'+recap))return;
   const errors=[];let ok=0,full=0;
   for(const {p,r,calc} of batch){
    try{await apply(p,r,calc);ok++;if(p.catchup)full++;}
    catch(e){errors.push((names.get(p.sid)||p.sid)+' · '+e.message);}
   }
   validationStatus=ok+'/'+batch.length+' notes confirmées, dont '+full+' rattrapage(s) à note intégrale.'+(errors.length?' À vérifier · '+errors.join(' | '):'');
   try{await reload();}catch(e){validationStatus+=' Relecture impossible · '+e.message;}
   render();alert(validationStatus);
  });
  else if(results.length&&!results.some(x=>x.error))view.append(node('p','Toutes les notes proposées sont validées.'));
  if(session.published)btn(view,'Copier la liste des liens élèves',async()=>{await navigator.clipboard.writeText(session.plans.map(p=>(names.get(p.sid)||p.sid)+' : '+studentLink(p.token)).join('\n'));alert('Liste copiée. Transmettre chaque lien uniquement à son élève.');});
 }
 try{await reload();}catch(e){view.append(node('p','Vérifie que seconde-chance.sql a été exécuté. '+e.message));return;}
 render();
};
window.secondeChanceTeacherTest={publicTasks,sourceHash,originalBreakdown,recover,createCode,displayCode,actualBars,adaptWeights,reviewedResult,prettyAnswer};
})();