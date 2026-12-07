/* Dépliant : même contenu du cahier, même banque de remédiation. */
(function(g){
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function normalize(value){return (Array.isArray(value)?value:[]).filter(x=>x&&typeof x==='object').map(x=>({nom:String(x.nom||'').trim().slice(0,200),exercices:[...new Set((Array.isArray(x.exercices)?x.exercices:[]).filter(id=>typeof id==='string'&&/^[a-z0-9-]+$/.test(id)))]})).filter(x=>x.nom);}
 function packs(level){const n=String(level||'').match(/^[653]/)?.[0];return (g.REMEDIATION_BANK||[]).filter(p=>n?p.levels.includes(n):String(level)==='TEST');}
 function editorRow(item,level){const options=packs(level),ids=new Set(item.exercices||[]),missing=[...ids].filter(id=>!options.some(p=>p.id===id));return '<div class="fold-edit-row"><label>Compétence <input type="text" class="fold-skill" list="foldSkillNames" value="'+esc(item.nom)+'" placeholder="Ex. Formuler une hypothèse"></label><details><summary>Choisir les exercices associés ('+ids.size+')</summary>'+options.map(p=>'<label class="fold-option"><input type="checkbox" class="fold-pack" value="'+esc(p.id)+'" '+(ids.has(p.id)?'checked':'')+'> <span>'+esc(p.title)+'<small>'+esc(p.chapter||'Méthodes transversales')+' · '+esc(p.skill||'')+'</small></span></label>').join('')+missing.map(id=>'<label class="fold-option"><input class="fold-pack" type="checkbox" value="'+esc(id)+'" checked> '+esc(id)+' (indisponible)</label>').join('')+'</details><button type="button" class="fold-remove">Retirer cette compétence</button></div>';}
 function editor(items,level){return '<div class="editbox fold-editor" id="chapterSkills"><label>🎯 Compétences et remédiation</label><p class="muted">Ajoute les compétences au fil du chapitre, puis sélectionne les exercices de la banque existante. Les choix sont enregistrés avec le chapitre.</p><datalist id="foldSkillNames">'+[...new Set(packs(level).map(p=>p.skill).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr')).map(n=>'<option value="'+esc(n)+'"></option>').join('')+'</datalist><div class="fold-rows">'+normalize(items).map(x=>editorRow(x,level)).join('')+'</div><button type="button" class="fold-add">＋ Ajouter une compétence</button></div>';}
 function mountEditor(root,level,save){if(!root)return;root.addEventListener('click',e=>{if(e.target.closest('.fold-add')){root.querySelector('.fold-rows').insertAdjacentHTML('beforeend',editorRow({nom:'',exercices:[]},level));root.querySelector('.fold-edit-row:last-child .fold-skill')?.focus();}else if(e.target.closest('.fold-remove')){e.target.closest('.fold-edit-row').remove();save();}});root.addEventListener('change',e=>{if(e.target.matches('.fold-pack')){const d=e.target.closest('details');d.querySelector('summary').textContent='Choisir les exercices associés ('+d.querySelectorAll('.fold-pack:checked').length+')';save();}});}
 function readEditor(root,fallback){if(!root)return normalize(fallback);return normalize([...root.querySelectorAll('.fold-edit-row')].map(r=>({nom:r.querySelector('.fold-skill').value,exercices:[...r.querySelectorAll('.fold-pack:checked')].map(x=>x.value)})));}
 function render(ch,opts){const rich=opts.rich,pdf=opts.pdf,level=opts.level,allowed=packs(level),skills=normalize(ch.competences),words=(Array.isArray(ch.vocabulaire)?ch.vocabulaire:[]).filter(v=>v?.mot&&v?.definition);const skillHtml=skills.map(s=>{const matched=opts.progress?.find(x=>String(x.name||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()===s.nom.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase());const label=matched?'<p class="fold-level fold-'+esc(matched.latest.directLevel)+'">Dernière maîtrise évaluée : '+esc(matched.latest.directLevel)+'</p>':'';return '<details class="fold-skill-card"><summary>'+esc(s.nom)+'</summary>'+label+(s.exercices.map(id=>allowed.find(p=>p.id===id)).filter(Boolean).map(p=>opts.personal?'<button type="button" class="fold-exercise" data-rem-start="'+esc(p.id)+'">'+esc(p.title)+'</button>':opts.preview?'<span class="fold-exercise">'+esc(p.title)+'</span>':'<a class="fold-exercise" href="eleve.html?practice='+encodeURIComponent(p.id)+'&amp;level='+encodeURIComponent(String(level).match(/^[653]/)?.[0]||p.levels[0])+'" target="_blank" rel="noopener">'+esc(p.title)+'</a>').join('')||'<p class="fold-muted">Exercices à venir.</p>')+'</details>';}).join('');
 return '<section class="chapter-fold"><div class="fold-top"><span>MON CARNET DE SCIENTIFIQUE'+(opts.number?' · CHAPITRE '+esc(opts.number):'')+'</span><button type="button" class="fold-toggle" aria-expanded="false">Ouvrir les volets ↔</button></div><div class="fold-cover"><div class="fold-panel fold-germ"><h2>🌱 Germoir à idées</h2><div class="rich-output rich">'+(rich(ch.germoir)||'<p class="fold-muted">Ce que je sais déjà et mes questions.</p>')+'</div>'+pdf(ch.germoirPdf,'Document du germoir')+'</div><div class="fold-panel fold-title"><span>LE CHAPITRE</span><h2>'+rich(ch.titre||ch.title||'Chapitre')+'</h2><h3>Problématique</h3><div class="rich-output rich">'+(rich(ch.problematique||ch.probleme)||'<p class="fold-muted">À construire.</p>')+'</div></div></div><div class="fold-inside" hidden><div class="fold-open-title">'+rich(ch.titre||ch.title||'Chapitre')+'</div><section class="fold-panel fold-vocab"><h2>📚 Vocabulaire</h2>'+(words.length?'<dl>'+words.map(w=>'<dt>'+esc(w.mot)+'</dt><dd>'+esc(w.definition)+'</dd>').join('')+'</dl>':'<p class="fold-muted">À compléter au fil des séances.</p>')+(opts.vocabTarget?'<a class="fold-exercise" href="#'+esc(opts.vocabTarget)+'">M’entraîner sur le vocabulaire</a>':'')+'</section><section class="fold-panel fold-map"><h2>🧠 Carte mentale / schéma-bilan</h2><div class="rich-output rich">'+rich(ch.schema||ch.schemaBilan||'')+'</div>'+pdf(ch.schemaPdf,'Ouvrir le schéma-bilan')+(!ch.schema&&!ch.schemaBilan&&!ch.schemaPdf?'<p class="fold-muted">La synthèse se construit au fil du chapitre.</p>':'')+'</section><section class="fold-panel fold-skills"><h2>🎯 Compétences</h2>'+(skillHtml||'<p class="fold-muted">Compétences à venir.</p>')+'</section></div></section>';}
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
 /* Classer les anciens intitulés textuels uniquement dans les vues de lecture. */
 function styleTitles(root){
  if(!root)return;
  const blocks=root.querySelectorAll('.block-activity .rich-output,.cahier-legacy-activity .rich-output,.cahier-activity .rich-output,.cahier-activity .rich-content,.print-activity .rich-output');
  blocks.forEach(block=>{
   block.querySelectorAll('p,div,h1,h2,h3,h4,h5,h6,summary').forEach(el=>{
    if(el.querySelector('p,div,h1,h2,h3,h4,h5,h6,ul,ol,table,img,br'))return;
    const t=(el.textContent||'').trim();
    if(t.length>180)return;
    const m=t.match(/^(?:[^\p{L}\p{N}]+\s*)?(activité|exercice)(?:\s+(?:n[°ºo]\s*)?\d+[a-z]?)?(?:\s*[:.–—-]|\s*$)/iu);
    if(m)el.classList.add(m[1].toLowerCase()==='exercice'?'cahier-exercise-title':'cahier-activity-title');
   });
  });
 }
 g.ChapterFold={normalize,editor,mountEditor,readEditor,render,packs,setEditorSide,updateEditorTitle,styleTitles};
})(window);
