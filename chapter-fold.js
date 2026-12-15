/* Dépliant : même contenu du cahier, même banque de remédiation. */
(function(g){
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function normalize(value){return (Array.isArray(value)?value:[]).filter(x=>x&&typeof x==='object').map(x=>({training:["R","I","C","T","off"].includes(x.training)?x.training:"",specific:Carnet.clean(x.specific),nom:String(x.nom||'').trim().slice(0,200),exercices:[...new Set((Array.isArray(x.exercices)?x.exercices:[]).filter(id=>typeof id==='string'&&/^[a-z0-9-]+$/.test(id)))]})).filter(x=>x.nom);}
 function packs(level){const n=String(level||'').match(/^[653]/)?.[0];return (g.REMEDIATION_BANK||[]).filter(p=>n?p.levels.includes(n):String(level)==='TEST');}
 function skillOptions(bank,level,current){
  const wanted=String(level||'').match(/^[0-9]+/)?.[0]||'';
  const name=x=>String(x?.nom||'').trim();
  const group=x=>String(x?.niveau||'Tous niveaux').trim()||'Tous niveaux';
  const priority=x=>{const n=group(x);return wanted&&n.match(/^[0-9]+/)?.[0]===wanted?0:/^tous niveaux$/i.test(n)?1:2;};
  const ordered=[...bank].filter(x=>name(x)).sort((a,b)=>priority(a)-priority(b)||group(a).localeCompare(group(b),'fr',{numeric:true})||name(a).localeCompare(name(b),'fr'));
  const groups=new Map(),seen=new Set();
  for(const x of ordered){const n=name(x);if(seen.has(n))continue;seen.add(n);const g=group(x);if(!groups.has(g))groups.set(g,[]);groups.get(g).push(n);}
  const chosen=String(current||'').trim();
  let html='<option value="">Choisir une compétence dans la banque…</option>';
  if(chosen&&!seen.has(chosen))html+='<option value="'+esc(chosen)+'" selected>'+esc(chosen)+' (déjà enregistrée)</option>';
  for(const [g,names] of groups)html+='<optgroup label="'+esc(g)+'">'+names.map(n=>'<option value="'+esc(n)+'"'+(n===chosen?' selected':'')+'>'+esc(n)+'</option>').join('')+'</optgroup>';
  return html;
 }
 function editorRow(item,level,bank=[]){const options=packs(level),ids=new Set(item.exercices||[]),missing=[...ids].filter(id=>!options.some(p=>p.id===id));return '<div class="fold-edit-row" data-items="'+esc(JSON.stringify(item.specific||[]))+'"><label>Compétence <select class="fold-skill">'+skillOptions(bank,level,item.nom)+'</select></label>'+Carnet.buttons(item.specific)+(String(level).startsWith('3')?'<label>Banque · Génétique<select class="training-choice">'+Object.entries({'':'Automatique',R:'R · Rechercher',I:'I · Interpréter',C:'C · Échiquier de croisement',T:'T · Texte explicatif',off:'Ne pas associer'}).map(([v,t])=>'<option value="'+v+'" '+(item.training===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>':'')+'<details><summary>Remédiations sélectionnées ('+ids.size+')</summary>'+options.map(p=>'<label class="fold-option"><input type="checkbox" class="fold-pack" value="'+esc(p.id)+'" '+(ids.has(p.id)?'checked':'')+'> <span>'+esc(p.title)+'<small>'+esc(p.chapter||'Méthodes transversales')+' · '+esc(p.skill||'')+'</small></span></label>').join('')+missing.map(id=>'<label class="fold-option"><input class="fold-pack" type="checkbox" value="'+esc(id)+'" checked> '+esc(id)+' (indisponible)</label>').join('')+'</details><button type="button" class="fold-remove">Retirer cette compétence</button></div>';}
 function editor(items,level){return '<div class="editbox fold-editor" id="chapterSkills"><label>🎯 Compétences et remédiation</label><p class="muted">Choisis les compétences dans la banque officielle des évaluations. La fiche méthode et les exercices de la banque sont associés automatiquement. Tu peux aussi ajouter tes propres exercices ou choisir des remédiations. Les choix sont enregistrés avec le chapitre.</p><p class="muted fold-bank-status" role="status" aria-live="polite">Chargement de la banque de compétences…</p><div class="fold-rows">'+normalize(items).map(x=>editorRow(x,level)).join('')+'</div><button type="button" class="fold-add" disabled>＋ Ajouter une compétence</button> <button type="button" class="fold-bank-retry" hidden>↻ Recharger la banque</button></div>';}
 function mountEditor(root,level,save,loadBank,context={}){
  if(!root)return;
  let bank=[],loading=false;
  function showTraining(row){
   row.querySelector('.auto-training')?.remove();
   const name=row.querySelector('.fold-skill').value;
   if(!name)return;
   const box=document.createElement('details');
   box.className='auto-training';
   box.innerHTML='<summary>Exercices automatiques</summary><div data-training="chapter"></div>';
   Object.assign(box.dataset,{name,level,number:context.number||'',title:Entrainement.plain(context.title),choice:row.querySelector('.training-choice')?.value||''});
   row.querySelector('.specific').before(box);
   Entrainement.attach(box);
  }
  root.querySelectorAll('.fold-edit-row').forEach(showTraining);
  const status=root.querySelector('.fold-bank-status'),add=root.querySelector('.fold-add'),retry=root.querySelector('.fold-bank-retry');
  async function refresh(){
   if(loading)return;loading=true;add.disabled=true;retry.hidden=true;status.textContent='Chargement de la banque de compétences…';
   try{
    if(typeof loadBank!=='function')throw new Error('Banque non configurée.');
    const data=await loadBank();
    if(!Array.isArray(data))throw new Error('Réponse de la banque invalide.');
    if(!root.isConnected)return;
    bank=data.filter(x=>String(x?.nom||'').trim());
    root.querySelectorAll('.fold-skill').forEach(sel=>{const value=sel.value;sel.innerHTML=skillOptions(bank,level,value);sel.value=value;});
    add.disabled=!bank.length;
    status.textContent=bank.length?'Banque des évaluations chargée · '+bank.length+' compétence(s). Les niveaux de la classe sont proposés en premier.':'Aucune compétence accessible dans la banque des évaluations. Vérifie la banque et ta connexion professeur.';
    retry.hidden=!!bank.length;
   }catch(error){
    if(!root.isConnected)return;
    status.textContent='Impossible de charger la banque des évaluations. Les compétences déjà enregistrées sont conservées. Vérifie ta connexion puis réessaie.';
    retry.hidden=false;console.warn('Banque de compétences du cahier :',error);
   }finally{loading=false;}
  }
  root.addEventListener('click',e=>{
   if(e.target.matches('.common,.specific'))Carnet.edit(e.target.closest('.fold-edit-row'),save,e.target.matches('.common'));
   else if(e.target.closest('.fold-bank-retry')){refresh();}
   else if(e.target.closest('.fold-add')&&!add.disabled){root.querySelector('.fold-rows').insertAdjacentHTML('beforeend',editorRow({nom:'',exercices:[]},level,bank));root.querySelector('.fold-edit-row:last-child .fold-skill')?.focus();}
   else if(e.target.closest('.fold-remove')){e.target.closest('.fold-edit-row').remove();save();}
  });
  root.addEventListener('change',e=>{
   if(e.target.matches('.fold-pack')){const d=e.target.closest('details');d.querySelector('summary').textContent='Remédiations sélectionnées ('+d.querySelectorAll('.fold-pack:checked').length+')';save();}
   else if(e.target.matches('.fold-skill,.training-choice')){showTraining(e.target.closest('.fold-edit-row'));save();}
  });
  refresh();
 }
 function readEditor(root,fallback){if(!root)return normalize(fallback);return normalize([...root.querySelectorAll('.fold-edit-row')].map(r=>({training:r.querySelector(".training-choice")?.value,specific:JSON.parse(r.dataset.items||'[]'),nom:r.querySelector('.fold-skill').value,exercices:[...r.querySelectorAll('.fold-pack:checked')].map(x=>x.value)})));}
 /* Titres anciens : extraire le texte sans réinjecter un h1/h2 dans un autre titre. */
 function titleText(value){
  const t=document.createElement('template');t.innerHTML=String(value||'');
  t.content.querySelectorAll('script,style').forEach(e=>e.remove());
  t.content.querySelectorAll('br').forEach(e=>e.replaceWith(document.createTextNode(' ')));
  t.content.querySelectorAll('p,div,h1,h2,h3,h4,h5,h6,li').forEach(e=>e.append(document.createTextNode(' ')));
  return esc((t.content.textContent||'').replace(/\s+/g,' ').trim());
 }
 /* Nettoyer uniquement la typographie des champs à rôle fixe dans une copie HTML.
    Ne pas changer les liens, images, tableaux, dimensions ou données enregistrées. */
 function roleHtml(value){
  const t=document.createElement('template');t.innerHTML=String(value||'');
  t.content.querySelectorAll('*').forEach(e=>{
   ['font-family','font-size','font-weight','font','color','line-height'].forEach(p=>e.style?.removeProperty(p));
   if(e.tagName==='FONT'){['face','size','color'].forEach(a=>e.removeAttribute(a));}
   if(e.hasAttribute('style')&&!e.getAttribute('style').trim())e.removeAttribute('style');
  });
  return t.innerHTML;
 }
 function render(ch,opts){const rich=opts.rich,pdf=opts.pdf,level=opts.level,allowed=packs(level),skills=normalize(ch.competences),words=(Array.isArray(ch.vocabulaire)?ch.vocabulaire:[]).filter(v=>v?.mot&&v?.definition);const skillHtml=skills.map(s=>{const matched=opts.progress?.find(x=>String(x.name||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()===s.nom.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase());const label=matched?'<p class="fold-level fold-'+esc(matched.latest.directLevel)+'">Dernière maîtrise évaluée : '+esc(matched.latest.directLevel)+'</p>':'';return '<details class="fold-skill-card"><summary>'+esc(s.nom)+'</summary>'+label+Carnet.view(s,level,ch.titre||ch.title,opts.number)+(s.exercices.map(id=>allowed.find(p=>p.id===id)).filter(Boolean).map(p=>opts.personal?'<button type="button" class="fold-exercise" data-rem-start="'+esc(p.id)+'">'+esc(p.title)+'</button>':opts.preview?'<span class="fold-exercise">'+esc(p.title)+'</span>':'<a class="fold-exercise" href="eleve.html?practice='+encodeURIComponent(p.id)+'&amp;level='+encodeURIComponent(String(level).match(/^[653]/)?.[0]||p.levels[0])+'" target="_blank" rel="noopener">'+esc(p.title)+'</a>').join('')||(s.specific.length?'':'<p class="fold-muted">Exercices à venir.</p>'))+'</details>';}).join('');
 return '<section class="chapter-fold"><div class="fold-top"><span>MON CARNET DE SCIENTIFIQUE'+(opts.number?' · CHAPITRE '+esc(opts.number):'')+'</span><button type="button" class="fold-toggle" aria-expanded="false">Ouvrir les volets ↔</button></div><div class="fold-cover"><div class="fold-panel fold-germ"><h2>🌱 Germoir à idées</h2><div class="rich-output rich">'+(rich(ch.germoir)||'<p class="fold-muted">Ce que je sais déjà et mes questions.</p>')+'</div>'+pdf(ch.germoirPdf,'Document du germoir')+'</div><div class="fold-panel fold-title"><span>LE CHAPITRE</span><h2>'+titleText(rich(ch.titre||ch.title||'Chapitre'))+'</h2><h3>Problématique</h3><div class="rich-output rich">'+(roleHtml(rich(ch.problematique||ch.probleme||ch.problem))||'<p class="fold-muted">À construire.</p>')+'</div></div></div><div class="fold-inside" hidden><div class="fold-open-title">'+titleText(rich(ch.titre||ch.title||'Chapitre'))+'</div><section class="fold-panel fold-vocab"><h2>📚 Vocabulaire</h2>'+(words.length?'<dl>'+words.map(w=>'<dt>'+esc(w.mot)+'</dt><dd>'+esc(w.definition)+'</dd>').join('')+'</dl>':'<p class="fold-muted">À compléter au fil des séances.</p>')+(opts.vocabTarget?'<a class="fold-exercise" href="#'+esc(opts.vocabTarget)+'">M’entraîner sur le vocabulaire</a>':'')+'</section><section class="fold-panel fold-map"><h2>🧠 Carte mentale / schéma-bilan</h2><div class="rich-output rich">'+rich(ch.schema||ch.schemaBilan||'')+'</div>'+pdf(ch.schemaPdf,'Ouvrir le schéma-bilan')+(!ch.schema&&!ch.schemaBilan&&!ch.schemaPdf?'<p class="fold-muted">La synthèse se construit au fil du chapitre.</p>':'')+'</section><section class="fold-panel fold-skills"><h2>🎯 Compétences</h2>'+(skillHtml||'<p class="fold-muted">Compétences à venir.</p>')+'</section></div></section>';}
 document.addEventListener('click',e=>{const b=e.target.closest('.fold-toggle');if(!b)return;const root=b.closest('.chapter-fold'),inside=root.querySelector('.fold-inside'),cover=root.querySelector('.fold-cover');const open=inside.hidden;inside.hidden=!open;cover.hidden=open;b.setAttribute('aria-expanded',String(open));b.textContent=open?'Refermer les volets ↔':'Ouvrir les volets ↔';});
 function updateEditorTitle(root){
  if(!root)return;
  const title=root.querySelector('#chTitre'),dest=root.querySelector('#profFoldOpenTitle');
  if(dest)dest.textContent=title?.textContent?.trim()||'Nouveau chapitre';
 }
 function setEditorSide(root,open){
  if(!root)return;
  const cover=root.querySelector('#profFoldCover'),inside=root.querySelector('#profFoldInside'),button=root.querySelector('#profFoldToggle');
  if(!cover||!inside||!button)return;
  updateEditorTitle(root);
  cover.hidden=!!open;inside.hidden=!open;
  button.setAttribute('aria-expanded',String(!!open));
  button.textContent=open?'Refermer les volets ↔':'Ouvrir les volets ↔';
 }
 /* Identifier les titres anciens, y compris les paragraphes en gras et les lignes simples. */
 function markActivity(block){
  const match=s=>String(s||'').trim().match(/^(?:[^\p{L}\p{N}]+\s*)?(activité|exercice)(?=\s|[0-9:.)–—-]|$)/iu);
  const mark=(el,m)=>{if(!m)return;el.classList.add(m[1].toLowerCase()==='exercice'?'cahier-exercise-title':'cahier-activity-title');};
  // Cas des textes sans balisage, ou commençant directement par un FONT/STRONG.
  const first=Array.from(block.childNodes).find(n=>n.textContent?.trim());
  if(first?.nodeType===3){const raw=first.nodeValue||'',line=raw.split('\n')[0];const m=match(line);
   if(m&&line.trim().length<=180){const span=block.ownerDocument.createElement('span');span.textContent=line;mark(span,m);first.before(span);first.nodeValue=raw.slice(line.length);}
  }else if(first?.nodeType===1&&first.matches('span,font,b,strong,em')&&!first.querySelector('br,img,table')&&first.textContent.trim().length<=180)mark(first,match(first.textContent));
  block.querySelectorAll('p,div,h1,h2,h3,h4,h5,h6,summary').forEach(el=>{
   if(el.querySelector('p,div,h1,h2,h3,h4,h5,h6,ul,ol,table,img'))return;
   const t=(el.textContent||'').trim();
   if(!t||t.length>180||el.querySelector('br'))return;
   mark(el,match(t));
  });
 }
 function activityHtml(value){
  const t=document.createElement('template');t.innerHTML=String(value||'');
  markActivity(t.content);return t.innerHTML;
 }
 function styleTitles(root){
  if(!root)return;
  root.querySelectorAll('.block-activity .rich-output,.cahier-legacy-activity .rich-output,.cahier-activity .rich-output,.cahier-activity .rich-content,.print-activity .rich-output,.cahier-portal-activity .rich-output').forEach(markActivity);
 }
 g.ChapterFold={normalize,editor,mountEditor,readEditor,render,packs,setEditorSide,updateEditorTitle,styleTitles,titleText,roleHtml,activityHtml};
})(window);
