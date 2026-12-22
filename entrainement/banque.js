window.Entrainement=(()=>{
 const initial=window.ExercicesInitiaux
 const labels=['','Guidé','Application','Défi']
 const esc=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 const masses='Chapitre 3 · Masse, volume et mélanges'
 const digestion='Chapitre 1 · La digestion'
 const respiration='Respiration et circulation'
 const transmission='Chapitre 1 · Transmission de l’information génétique'
 const transformations='Chapitre 4 · Les transformations de la matière'
 const fourth=(level,number)=>String(level).trim()[0]==='6'&&Number(number)===4
 const first=(level,number)=>String(level).trim()[0]==='3'&&Number(number)===1
 const family=s=>{
  const n=norm(s)
  if(/numerique|tableur|informatique/.test(n))return 'outil-numerique'
  if(/tableau/.test(n)&&!/echiquier|croisement|interpret|lire|exploit/.test(n))return 'tableau'
  if(/hypoth/.test(n))return 'hypothese'
  if(/instrument/.test(n)&&/mesur|scientifi/.test(n))return 'instruments'
  if(/protocole/.test(n)&&/mettre en|mise en|realis|appliqu|suivre|execut/.test(n))return 'appliquer-protocole'
  if(/protocole/.test(n))return 'protocole'
  if(/mesur|calcul/.test(n)&&!/interpret|graphique|tableau/.test(n))return 'mesures'
  if(/schema.*fonction/.test(n))return 'S'
  if(/echiquier|croisement/.test(n))return 'C'
  if(/texte explicatif|texte scientifique|rediger.*expli/.test(n))return 'T'
  if(/mettre en lien|mise en lien|mettre en relation|relier des informations/.test(n))return 'liens'
  if(/recherch|prelev|extraire|selectionn/.test(n))return 'R'
  if(/interpret|conclu/.test(n)&&!/graphique|tableau/.test(n))return 'I'
  return n
 }
 function supplements(skills,level,number){
  const chapter=fourth(level,number)?transformations:first(level,number)?transmission:null
  if(!chapter)return []
  const names=new Set(initial.filter(x=>x.chapter===chapter).map(x=>x.skill))
  return [...names].filter(n=>!skills.some(s=>family(s.nom)===family(n))).map(nom=>({nom,exercices:[],specific:[]}))
 }
 function matches(x,level,title,name,number){
  if(x.level!==String(level).trim()[0]||family(name)!==family(x.skill))return false
  if(!x.chapter?.trim())return false
  if(x.chapter===digestion)return x.level==='5'&&Number(number)===1
  if(x.chapter===masses)return x.level==='6'&&Number(number)===3
  if(x.chapter===transformations)return fourth(level,number)
  if(x.chapter===transmission)return first(level,number)
  if(first(level,number)&&x.chapter==='Génétique')return false
  const n=norm(title).replace(/^chapitre \d+ /,'')
  if(x.chapter===respiration&&x.level==='5')return Number(number)===2
  return norm(x.chapter)===n||(x.chapter==='Génétique'&&/\b(genetique|heredite|chromosomes?|meiose|alleles?|genotypes?|phenotypes?)\b/.test(n))
 }
 const path='carnet/entrainements-v1.txt'
 let cache
 async function read(){
  const r=await fetch(SUPABASE_URL+'/storage/v1/object/public/documents/'+path+'?v='+Date.now(),{cache:'no-store'})
  if(!r.ok){
   if(r.status===404||/object not found|not_found|NoSuchKey|ObjectNotFound/i.test(await r.text()))return null
   throw Error('Lecture des ajouts impossible.')
  }
  const a=await r.json()
  if(!Array.isArray(a))throw Error('Catalogue illisible.')
  return a
 }
 const merge=a=>[...new Map([...initial,...a||[]].map(x=>[x.id,x])).values()]
 const link=(u,t)=>/^(https:\/\/|entrainement\/(?:(?:[RICT]|ch1-[IS])[123]|6e-ch[34]-[1-8]|5e-(?:resp|dig)-[1-8])(-corrige)?\.pdf$)/.test(u)?`<a target="_blank" rel="noopener noreferrer" href="${esc(u)}">${t} ↗</a>`:''
 function writeButton(x){
  return '<button type="button" class="training-write" data-exercise="'+esc(JSON.stringify({title:x.title,body:x.body,url:x.url,answer:x.answer}))+'">Faire en ligne</button>'
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest?.('button.training-write')
  if(!btn)return
  const x=JSON.parse(btn.dataset.exercise)
  const d=document.createElement('dialog')
  d.style.cssText='width:min(94vw,800px);max-height:90vh;overflow:auto;padding:20px;border:0;border-radius:16px;color:#153f38;background:white;font:16px/1.5 system-ui'
  const add=(tag,text,parent=d)=>{
   const el=document.createElement(tag);el.textContent=text||'';parent.append(el);return el
  }
  const doc=(url,title,parent)=>{
   if(!/^https?:\/\//i.test(url||''))return
   const a=add('a',title,parent)
   a.href=url;a.target='_blank';a.rel='noopener noreferrer'
   if(!/^https:\/\/[^/]+\.supabase\.co\/storage\/v1\/object\/public\/documents\//i.test(url))return
   if(/\.pdf(?:[?#]|$)/i.test(url)){
    const frame=add('iframe','',parent);frame.title=title;frame.style.cssText='display:block;width:100%;height:40vh;border:0';frame.src=url
   }else if(/\.(png|jpe?g|webp)(?:[?#]|$)/i.test(url)){
    const img=add('img','',parent);img.alt=title;img.style.cssText='display:block;max-width:100%';img.src=url
   }
  }
  const close=add('button','Fermer');close.type='button';close.style.float='right';close.onclick=()=>d.close()
  add('h2',x.title||'Exercice')
  if(x.body)add('p',x.body).style.whiteSpace='pre-wrap'
  doc(x.url,'Ouvrir l’énoncé ↗',d)
  const label=add('label','Ma réponse');label.style.display='block'
  const area=add('textarea','',label);area.rows=7;area.required=true;area.style.cssText='display:block;width:100%;box-sizing:border-box;font:inherit'
  add('small','Ta réponse reste ici jusqu’à la fermeture de cette fenêtre. Elle n’est pas transmise au professeur.').style.display='block'
  if(x.answer){
   const check=add('button','Comparer au corrigé');check.type='button'
   const result=add('div');result.hidden=true
   check.onclick=()=>{
    area.setCustomValidity(area.value.trim()?'':'Écris ta réponse.')
    if(!area.reportValidity())return
    if(!result.childNodes.length){
     if(/^https?:\/\/\S+$/i.test(x.answer))doc(x.answer,'Ouvrir le corrigé ↗',result)
     else add('p',x.answer,result).style.whiteSpace='pre-wrap'
    }
    result.hidden=!result.hidden
    check.textContent=result.hidden?'Comparer au corrigé':'Masquer le corrigé'
   }
   area.oninput=()=>area.setCustomValidity('')
  }else add('p','Aucun corrigé disponible pour cet exercice.')
  d.onclose=()=>d.remove();document.body.append(d);d.showModal()
 })
 function online(x){
  if(/^(?:[RICT][123]|ch1-[IS][123]|6e-ch[34]-[1-8]|5e-(?:resp|dig)-[1-8])$/.test(x.id)&&x.url==='entrainement/'+x.id+'.pdf'&&x.answer==='entrainement/'+x.id+'-corrige.pdf'){
   const page=x.id.startsWith('5e-dig-')?'digestion':x.id.startsWith('6e-ch3-')?'masses':x.id.startsWith('5e-resp-')?'respiration':x.id.startsWith('6e-')?'matiere':'genetique'
   return '<a href="entrainement/'+page+'.html#'+x.id+'" target="_blank" rel="noopener noreferrer">Faire en ligne ↗</a>'
  }
  return writeButton(x)
 }
 function card(x){
  return `<section class="training-card"><small>${(x.chapter===digestion||x.chapter===masses||x.chapter===transformations||x.chapter===respiration)&&x.rank===3?'Approfondissement':labels[x.rank]||''} · ${esc(x.minutes||x.level+'e')}</small><strong>${esc(x.title)}</strong>${online(x)}${link(x.url,'Ouvrir l’énoncé')}${x.answer?'<details><summary>Voir la correction</summary>'+link(x.answer,'Ouvrir le corrigé')+'</details>':''}</section>`
 }
 function render(node,items){
  const {level,title,name,choice,number}=node.dataset
  const list=items.filter(x=>!x.hidden&&(choice&&x.chapter==="Génétique"&&x.level==="3"?String(level).startsWith("3")&&family(x.skill)===choice:matches(x,level,title,name,number))).sort((a,b)=>a.rank-b.rank)
  for(const slot of node.querySelectorAll('[data-training]')){
   const rows=list.filter(x=>!!x.chapter===(slot.dataset.training==='chapter'))
   slot.innerHTML=rows.map(card).join('')
   if(node.classList.contains('auto-training')){
    node.hidden=!rows.length
    node.querySelector('summary').textContent='Exercices automatiques ('+rows.length+')'
   }
   if(rows.length&&slot.dataset.training==='chapter'){
    const msg=node.nextElementSibling
    if(msg?.matches('.fold-muted'))msg.hidden=true
   }
  }
 }
 function attach(node){
  if(node.closest('.cahier-portal')){
   const slot=node.querySelector('[data-training="chapter"]')
   const {level,title,number,name,choice}=node.dataset
   forChapter(level,title,Number(number),[{nom:name,training:choice}]).then(groups=>{
    slot.innerHTML=groups[0]?.cards||'Aucun exercice associé pour le moment.'
   }).catch(()=>{slot.textContent='Banque momentanément indisponible.'})
   return
  }
  render(node,initial)
  cache??=read().then(merge).catch(()=>{cache=null;return initial})
  cache.then(rows=>render(node,rows))
 }
 const opts=(values,selected)=>[...new Set(values)].map(v=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(v)}</option>`).join('')
 async function ensurePDF(){
  if(window.PDFLib)return
  await new Promise((ok,no)=>{
   const s=document.createElement('script')
   s.src='https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js'
   s.onload=ok;s.onerror=()=>no(Error('Chargement du module PDF impossible. Réessaie après avoir vérifié ta connexion.'))
   document.head.append(s)
  })
 }
 async function exportBank(items,key,compact,report){
  await ensurePDF()
  const {PDFDocument,PageSizes}=window.PDFLib
  const pdf=await PDFDocument.create()
  const [w,h]=PageSizes.A4
  let half=null
  for(const [index,item] of items.entries()){
   report('Préparation du PDF · '+(index+1)+' / '+items.length+' · '+item.title)
   const source=item[key]
   try{
    if(!/^(https:\/\/|entrainement\/[^/]+\.pdf$)/.test(source))throw Error()
    const res=await fetch(source,{signal:AbortSignal.timeout?.(45000)})
    if(!res.ok)throw Error()
    const doc=await PDFDocument.load(await res.arrayBuffer())
    if(!doc.getPageCount())throw Error()
    const page=doc.getPage(0)
    const box=page.getCropBox()
    // Only pair single half-A4 sheets. Other documents keep their original pages.
    if(compact&&doc.getPageCount()===1&&page.getRotation().angle===0&&Math.abs(box.width-w)<4&&Math.abs(box.height-h/2)<4){
     const block=await pdf.embedPage(page,{left:box.x,bottom:box.y,right:box.x+box.width,top:box.y+box.height})
     const target=half||pdf.addPage([w,h])
     target.drawPage(block,{x:0,y:half?0:h/2,width:w,height:h/2})
     half=half?null:target
    }else{
     half=null
     const pages=await pdf.copyPages(doc,doc.getPageIndices())
     pages.forEach(p=>pdf.addPage(p))
    }
   }catch{
    throw Error('Impossible de lire le PDF de « '+item.title+' ». Vérifie le document ou décoche cette fiche puis réessaie.')
   }
  }
  const title=key==='url'?'Exercices':'Corrigés'
  const common=k=>items.every(x=>x[k]===items[0][k])?items[0][k]:''
  const level=common('level')
  const name=[title,level?level+'e':'',common('chapter'),common('skill')].filter(Boolean).join(' - ')
  pdf.setTitle(name)
  report('Assemblage des pages…')
  const blob=new Blob([await pdf.save()],{type:'application/pdf'})
  const url=URL.createObjectURL(blob)
  const a=document.createElement('a')
  a.href=url
  a.download=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'_').slice(0,125)+'.pdf'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),90000)
  report(title+' · PDF généré · '+pdf.getPageCount()+' page(s).')
 }
 async function split(file,double){
  if(!file?.size)return []
  if(!double)return [file]
  await ensurePDF()
  const pdf=await PDFLib.PDFDocument.load(await file.arrayBuffer())
  const files=[]
  for(const p of pdf.getPages()){
   const {width:w,height:h}=p.getSize()
   if(p.getRotation().angle||w>=h)throw Error('Utilise un PDF portrait non pivoté avec deux exercices superposés.')
   for(const bottom of [h/2,0]){
    const doc=await PDFLib.PDFDocument.create()
    const block=await doc.embedPage(p,{left:0,right:w,bottom,top:bottom+h/2})
    doc.addPage([w,h/2]).drawPage(block)
    files.push(new Blob([await doc.save()],{type:'application/pdf'}))
   }
  }
  return files
 }
 async function upload(file,current){
  if(!file)return current
  const bucket=sb.storage.from('documents'),key='carnet/'+crypto.randomUUID()+'.pdf'
  const {error}=await bucket.upload(key,file,{contentType:'application/pdf'})
  if(error)throw error
  return bucket.getPublicUrl(key).data.publicUrl
 }
 async function open(){
  const d=document.createElement('dialog')
  d.className='carnet-dialog training-bank'
  document.body.append(d)
  d.innerHTML='<button class="close" type="button">Fermer</button><h2>Banque d’exercices</h2><main></main><p role="status">Chargement…</p>'
  const main=d.querySelector('main'),status=d.querySelector('[role=status]'),q=s=>main.querySelector(s)
  let busy=false,original,rows=initial,urls=[],canWrite=false
  const release=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
  d.onclose=()=>{release();d.remove()}
  d.oncancel=e=>{if(busy)e.preventDefault()}
  d.querySelector('.close').onclick=()=>{if(!busy)d.close()}
  d.showModal()
  const filters={}
  const skills=initial.map(x=>x.skill),chapters=['Génétique']
  function list(){
   release()
   main.innerHTML='<button class="new" type="button">＋ Ajouter ou importer</button> <a href="atelier.html" target="_blank" rel="noopener">Atelier pédagogique ↗</a><div class="training-grid">'+
    Object.entries({level:'Niveau',chapter:'Chapitre',skill:'Compétence',rank:'Difficulté'}).map(([k,t])=>`<label>${t}<select data-key="${k}"><option value="">Tous</option>${opts(rows.map(x=>value(x,k)),filters[k])}</select></label>`).join('')+'</div><p class="count"></p><div class="training-grid results"></div>'
   function value(x,k){return k==='rank'?labels[x.rank]:k==='level'?x.level+'e':x[k]||'Général'}
   const chosen=new Set(rows.filter(x=>!x.hidden).map(x=>x.id))
   let visible=[]
   q('.count').outerHTML=`<section class="pdf-tools" aria-label="Export PDF">
    <strong>Exporter en PDF</strong>
    <p class="count" aria-live="polite"></p>
    <div class="pdf-controls">
     <button type="button" class="pick-all">Tout cocher</button>
     <button type="button" class="pick-none">Tout décocher</button>
     <select class="pdf-layout" aria-label="Mise en page PDF"><option value="compact">2 demi-fiches par page A4</option><option value="original">Pages d’origine</option></select>
    </div>
    <p>Seules les fiches cochées parmi les résultats filtrés seront exportées. Les documents pleine page gardent leur format.</p>
    <div class="pdf-controls"><button type="button" class="export-subjects">Énoncés PDF</button><button type="button" class="export-solutions">Corrigés PDF</button></div>
    <div class="pdf-progress" role="status"></div>
   </section>`
   const selection=()=>visible.filter(x=>chosen.has(x.id))
   const report=s=>q('.pdf-progress').textContent=s
   function counts(){
    const a=selection(),answers=a.filter(x=>x.answer).length
    q('.count').textContent=a.length+' / '+visible.length+' fiches sélectionnées · '+answers+' corrigé(s) disponible(s)'+(a.length>answers?' · Les fiches sans corrigé sont exclues du PDF des corrigés.':'')
    q('.export-subjects').disabled=!a.length
    q('.export-solutions').disabled=!answers
    q('.pick-all').disabled=a.length===visible.length
    q('.pick-none').disabled=!a.length
    report('')
   }
   function pick(all){
    visible.forEach(x=>all?chosen.add(x.id):chosen.delete(x.id))
    main.querySelectorAll('.pdf-check input').forEach(el=>el.checked=all)
    counts()
   }
   q('.pick-all').onclick=()=>pick(true)
   q('.pick-none').onclick=()=>pick(false)
   async function download(key){
    const items=selection().filter(x=>key==='url'||x.answer)
    if(busy||!items.length)return
    busy=main.inert=true
    try{await exportBank(items,key,q('.pdf-layout').value==='compact',report)}
    catch(e){report(e.message||'La création du PDF a échoué.')}
    finally{busy=main.inert=false}
   }
   q('.export-subjects').onclick=()=>download('url')
   q('.export-solutions').onclick=()=>download('answer')
   function draw(){
    visible=rows.filter(x=>Object.entries(filters).every(([k,v])=>!v||value(x,k)===v))
    q('.results').innerHTML=visible.map(x=>`<div><label class="pdf-check"><input type="checkbox" ${chosen.has(x.id)?'checked':''} aria-label="Inclure ${esc(x.title)} dans le PDF">Inclure dans le PDF</label><small>${esc(x.level)}e · ${esc(x.chapter||'Général')} · ${esc(x.skill)}</small>${card(x)}<button class="edit-entry" type="button" ${canWrite?'':'disabled'}>${x.hidden?'Masqué · ':''}Modifier</button></div>`).join('')
    q('.results').querySelectorAll('.edit-entry').forEach((b,i)=>b.onclick=()=>editor(visible[i]))
    q('.results').querySelectorAll('.pdf-check input').forEach((el,i)=>el.onchange=()=>{
     if(el.checked)chosen.add(visible[i].id)
     else chosen.delete(visible[i].id)
     counts()
    })
    counts()
   }
   main.querySelectorAll('[data-key]').forEach(s=>s.onchange=()=>{filters[s.dataset.key]=s.value;draw()})
   q('.new').disabled=!canWrite
   q('.new').onclick=()=>editor()
   draw()
  }
  function editor(old){
   status.textContent=''
   main.innerHTML=`<button class="back">← Retour</button><form>
   <datalist id="training-skills">${opts([...skills,...rows.map(x=>x.skill)])}</datalist>
   <datalist id="training-chapters">${opts([...chapters,...rows.map(x=>x.chapter).filter(Boolean)])}</datalist>
   <div class="training-grid"><label>Niveau<select name="level">${opts(['6','5','4','3'],old?.level||'3')}</select></label>
   <label>Chapitre de l’exercice<input required name="chapter" list="training-chapters" value="${esc(old?.chapter)}" placeholder="Titre du chapitre"></label>
   <label>Énoncé PDF<input name="subject" type="file" accept=".pdf" ${old?'':'required'}></label>
   <label>Corrigé PDF facultatif<input name="solution" type="file" accept=".pdf"></label></div>
   ${old?'Les PDF existants sont conservés si aucun fichier ne les remplace.':'<label><select name="layout"><option value="one">Un exercice par fichier</option><option value="two">Deux exercices par page, haut puis bas</option></select></label><p>Le corrigé doit suivre le même ordre. Vérifie les paires avant publication.</p>'}
   <button type="button" class="prepare">Préparer les fiches</button><div class="draft"></div></form>`
   q('.back').onclick=list
   const form=q('form'),f=form.elements
   let subjects=[],solutions=[]
   function preview(blob,url){
    if(!blob)return link(url,'Consulter')
    const u=URL.createObjectURL(blob);urls.push(u)
    return '<a target="_blank" rel="noopener" href="'+u+'">Aperçu ↗</a>'
   }
   async function prepare(){
    if(!old&&!f.subject.files.length)return form.reportValidity()
    busy=main.inert=true
    try{
     release();q('.draft').innerHTML='';status.textContent='Préparation…'
     const dual=f.layout?.value==='two'
     subjects=await split(f.subject.files[0],dual)
     solutions=await split(f.solution.files[0],dual)
     if(solutions.length&&solutions.length!==(subjects.length||1))throw Error('Les deux fichiers doivent contenir autant de fiches.')
     q('.draft').innerHTML=Array.from({length:subjects.length||1},(_,i)=>`<fieldset><legend>Exercice ${i+1}</legend>Énoncé ${preview(subjects[i],old?.url)} · Corrigé ${preview(solutions[i],old?.answer)||'absent'}
      <label>Titre<input required name="title" value="${esc(old?.title)}"></label>
      <label>Compétence<input required name="skill" list="training-skills" value="${esc(old?.skill)}"></label>
      <label>Difficulté<select name="rank">${opts(labels.slice(1),labels[old?.rank])}</select></label>
      <label>Durée<input name="minutes" value="${esc(old?.minutes)}" placeholder="10 min"></label>
      <label>Visibilité<select name="visibility">${opts(['Visible','Masqué'],old?.hidden?'Masqué':'Visible')}</select></label></fieldset>`).join('')+'<p>Les documents sont publics. Masquer retire la fiche du cahier sans supprimer le fichier.</p><button>Enregistrer la sélection</button>'
     status.textContent=''
    }catch(e){status.textContent=e.message}
    finally{busy=main.inert=false}
   }
   q('.prepare').onclick=prepare
   for(const field of [f.subject,f.solution,f.layout])if(field)field.onchange=()=>{q('.draft').innerHTML=''}
   if(old)prepare()
   form.onsubmit=async e=>{
    e.preventDefault()
    if(busy||!q('fieldset'))return
    const level=f.level.value,chapter=f.chapter.value.trim()
    if(!chapter){status.textContent='Indique le chapitre de l’exercice.';return}
    busy=main.inert=true
    try{
     const updates=new Map((original||[]).map(x=>[x.id,x]))
     const blocks=[...form.querySelectorAll('fieldset')]
     for(const [i,b] of blocks.entries()){
      const v=k=>b.querySelector('[name="'+k+'"]').value.trim()
      if(!v('title')||!v('skill'))throw Error('Titre et compétence obligatoires.')
      status.textContent='Envoi '+(i+1)+' / '+blocks.length
      const id=old?.id||crypto.randomUUID()
      updates.set(id,{id,level,chapter,title:v('title'),skill:v('skill'),minutes:v('minutes'),rank:labels.indexOf(v('rank')),hidden:v('visibility')==='Masqué',url:await upload(subjects[i],old?.url),answer:await upload(solutions[i],old?.answer)})
     }
     if(JSON.stringify(await read())!==JSON.stringify(original))throw Error('La banque a changé. Rouvre-la avant de modifier.')
     const next=[...updates.values()]
     const {error}=await sb.storage.from('documents').upload(path,new Blob([JSON.stringify(next)],{type:'text/plain'}),{upsert:original!==null,contentType:'text/plain',cacheControl:'0'})
     if(error)throw error
     original=next;rows=merge(next);cache=null
     for(const k in filters)delete filters[k]
     list();status.textContent='Enregistrement effectué.'
    }catch(err){status.textContent=err.message}
    finally{busy=main.inert=false}
   }
  }
  list()
  main.inert=true
  let timer
  try{
   original=await Promise.race([read(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Délai dépassé')),15000)})])
   rows=merge(original);canWrite=true;status.textContent=''
   list()
  }catch{status.textContent='Banque initiale en lecture seule. Vérifie la connexion puis rouvre la banque.'}
  finally{clearTimeout(timer);main.inert=false}
  Promise.all([sb.from('ProfessorCompetencies').select('nom'),sb.from('Cahier').select('contenu')]).then(([a,b])=>{
   skills.push(...(a.data||[]).map(s=>s.nom))
   for(const c of b.data||[]){
    const data=typeof c.contenu==='string'?JSON.parse(c.contenu):c.contenu
    for(const ch of Array.isArray(data)?data:data?.chapitres||[])chapters.push(plain(ch.titre))
   }
  }).catch(()=>{})
 }
 function plain(html){const t=document.createElement('template');t.innerHTML=html||'';return t.content.textContent.trim()}
 // Le portail utilise uniquement les compétences inscrites au chapitre.
 let studentCatalog
 async function forChapter(level,title,number,skills){
  studentCatalog??=read().then(merge).catch(e=>{studentCatalog=null;throw e})
  const items=await studentCatalog, used=new Set()
  return skills.flatMap(s=>{
   if(s.training==='off')return []
   const list=items.filter(x=>{
    if(!x||x.hidden||used.has(x.id)||!x.chapter?.trim()||x.level!==String(level).trim()[0])return false
    const m=norm(x.chapter).match(/^chapitre (\d+)(?: |$)/)
    if(m&&Number(m[1])!==number)return false
    if(x.chapter==='Génétique'&&x.level==='3'&&number===2&&s.training)return family(x.skill)===s.training
    return matches(x,level,title,s.nom,number)
   }).sort((a,b)=>a.rank-b.rank)
   list.forEach(x=>used.add(x.id))
   return list.length?[{name:s.nom,count:list.length,cards:list.map(card).join('')}]:[]
  })
 }
 return {attach,open,plain,matches,supplements,writeButton,forChapter,sameSkill:(a,b)=>!!family(a)&&family(a)===family(b)}
})()

