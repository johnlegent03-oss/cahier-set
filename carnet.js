window.Carnet=(function carnet(){
function starter(n){
 const rows=[
 [/graphi|courbe/,'Indique les grandeurs et unités sur les axes. Choisis une échelle régulière pour chaque axe. Place les points puis relie-les si le phénomène est continu. Titre le graphique « Y en fonction de X ».','Une plante mesure 2, 4 et 8 cm aux jours 0, 2 et 4. Trace le graphique.','Hauteur (cm) en fonction du temps (jours). Points (0, 2), (2, 4) et (4, 8).'],
 [/tableau/,'Identifie les objets et les critères de comparaison. Trace une grille à la règle. Indique les unités dans les en-têtes, complète les cases et donne un titre.','Compare deux graines A et B de masses 2 et 3 g et de longueurs 5 et 7 mm.','Mesures des graines. Colonnes – Graine | Masse (g) | Longueur (mm). Lignes – A | 2 | 5 et B | 3 | 7.'],
 [/fonctionnel/,'Repère les éléments. Relie-les par des flèches orientées. Précise le sens des flèches dans la légende et ajoute un titre.','Représente le trajet de l’eau des racines vers les feuilles par la tige.','Transport de l’eau. Racines → tige → feuilles. La flèche indique le sens de circulation de l’eau.'],
 [/dessin|schema/,'Au crayon gris, trace les contours utiles. Pour un dessin respecte les proportions. Aligne les légendes au bout de traits horizontaux qui ne se croisent pas. Ajoute un titre et l’échelle si elle est connue.','Représente une feuille simple avec son pétiole, son limbe et sa nervure principale.','Le pétiole prolonge la nervure principale. Le limbe est la partie étalée. Vérifie les trois légendes.'],
 [/hypoth/,'Propose une réponse provisoire et testable. Justifie-la avec un indice ou une connaissance. Utilise « Je suppose que… car… ».','La terre sèche plus vite au soleil. Propose une hypothèse.','Je suppose que la chaleur accélère le séchage car elle favorise l’évaporation.'],
 [/protocole|concevoir/,'Liste le matériel. Prévois un témoin et ne fais varier qu’un facteur. Commence chaque étape par un tiret et un infinitif. Précise les mesures et la durée.','Teste l’effet de l’eau sur la germination.','– Répartir deux lots de dix graines semblables sur du coton.\n– Humidifier un seul lot à conditions identiques par ailleurs.\n– Compter les graines germées chaque jour pendant une semaine. Répéter.'],
 [/argument|justifi/,'Annonce ton idée, cite une preuve précise et explique comment elle soutient ton idée.','Quel récipient conserve le mieux la chaleur ? En 10 min l’eau passe de 60 °C à 52 °C dans A et à 43 °C dans B dans les mêmes conditions.','A limite mieux le refroidissement car l’eau y perd 8 °C contre 17 °C dans B.'],
 [/texte|expliqu|redig/,'Relie les causes à leurs conséquences avec « car », « donc » et « ainsi ». Vérifie que chaque étape est expliquée.','Explique la formation de gouttes sur une vitre froide.','Au contact de la vitre froide, l’air humide se refroidit. Une partie de la vapeur d’eau se liquéfie donc et forme des gouttes.'],
 [/recherch|prelev|extraire|selectionn/,'Repère les mots clés de la consigne. Identifie la nature et le sujet du document. Relève les données utiles avec leurs unités et leur source.','Doc. 1 – À 8 h il fait 12 °C, à midi 18 °C et à 16 h 17 °C. Relève le maximum mesuré et son horaire.','D’après le document 1, le maximum mesuré est de 18 °C à midi.'],
 [/interpret|conclu|lien|raisonn/,'Organise ta réponse avec « On observe que… », « On sait que… », « On en déduit que… ». Limite ta conclusion aux données disponibles.','Un liquide devient bleu-noir avec de l’eau iodée. Cette coloration révèle l’amidon. Interprète.','On observe une coloration bleu-noir. On sait qu’elle révèle l’amidon. On en déduit que le liquide contient de l’amidon.'],
 [/mesur|instrument|manipul|mise en|mettre en/,'Réaliser – Choisis un instrument adapté et vérifie sa graduation.\nDécrire – Note la valeur avec son unité.\nInterpréter – Compare à la valeur attendue.','Dans une éprouvette, 10 intervalles séparent 20 et 30 mL. Le bas du ménisque est au troisième trait après 20. Lis le volume.','Chaque intervalle vaut 1 mL. À hauteur des yeux on lit 23 mL.'],
 [/modelis/,'Associe chaque élément du modèle à la réalité et indique ses limites.','Donne un intérêt et une limite du ballon pour représenter la Terre.','Il représente la forme presque sphérique de la Terre. Il ne reproduit pas sa structure interne.'],
 [/oral/,'Présente la question, organise deux idées puis conclus en regardant ton auditoire.','Présente en 30 secondes le rôle du titre et des légendes.','Le titre indique ce que représente le schéma. Les légendes permettent d’identifier ses éléments.'],
 [/programm|numerique/,'Définis les données et le résultat attendu. Décompose le traitement en étapes et teste avec des valeurs connues.','Calcule la moyenne de 4 et 8 dans un tableur.','Saisir 4 en A1 et 8 en A2. En B1 saisir =(A1+A2)/2. Vérifier que le résultat est 6.']
 ]
 const r=rows.find(x=>x[0].test(key(n)))
 return r?[{body:automatic(n)?'':r[1]}]:[{}]
}
 const key=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ')
 const esc=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const sheets=[
  ['A5','Le graphique',/graphiqu|courbe/],
  ['A4','Le tableau',/tableau/],
  ['A6','Le dessin d’observation',/dessin/],
  ['A3','Le schéma scientifique',/schema/],
  ['A7','La communication orale',/\boral|expose/],
  ['B2','Le problème et l’hypothèse',/hypoth|formuler.*proble|problemat/],
  ['B3','L’expérimentation',/protocole|experiment|manipul|mise en [oœ]u?vre|mettre en [oœ]u?vre/],
  ['C2','Observer avec un instrument',/microscop|loupe|instrument.*observ|observ.*instrument/],
  ['C1','Mesurer et calculer',/mesur|calcul|conver|instrument/],
  ['C3','Classer et établir des parentés',/classer|classification|parente/],
  ['C4','Exploiter et critiquer un modèle',/model/],
  ['C5','Les outils numériques',/numerique|programm|algorith|logiciel|tableur/],
  ['B1','La démarche scientifique',/demarche|investigation/],
  ['A2','Le texte scientifique',/texte|explicatif|redig|langue francaise|ecrit/],
  ['A1','Le raisonnement scientifique',/interpret|conclu|lien|raisonn|argument|justifi|prelev|recherch|selectionn|extraire|exploiter|decri|informations|analys/]
 ]
 function automatic(n){return sheets.find(s=>s[2].test(key(n)))?.[0]||''}
 function sheet(code){
  const item=sheets.find(s=>s[0]===code)
  if(!item)return ''
  const url='fiches/'+code+'.pdf'
  return `<div class="sheet-card"><a href="${url}" target="_blank" rel="noopener"><img src="fiches/${code}.webp" alt="${code} · ${item[1]}"><span>Ouvrir la fiche ${code} ↗</span></a><a href="${url}" download>Télécharger le PDF${code==='A1'?' · 2 pages':''}</a></div>`
 }
 function picker(x,n){
  const current=x.sheet||(x.url?'':automatic(n))
  return '<label>Fiche du carnet<select name="sheet"><option value="none">Document personnel uniquement</option>'+
   [...sheets].sort().map(([code,title])=>`<option value="${code}" ${current===code?'selected':''}>${code} · ${title}</option>`).join('')+
   '</select></label><div class="sheet-preview">'+sheet(current)+'</div>'
 }
 const valid=u=>/^https?:\/\//i.test(u||'')
 const clean=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object').map(x=>({sheet:sheets.some(s=>s[0]===x.sheet)||x.sheet==='none'?x.sheet:'',body:String(x.body||''),title:String(x.title||''),answer:String(x.answer||''),url:valid(x.url)?String(x.url):''})):[]
 async function path(n){
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key(n)))
  return 'carnet/'+Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')+'.txt'
 }
 async function load(n){
  const res=await fetch(SUPABASE_URL+'/storage/v1/object/public/documents/'+await path(n)+'?v='+Date.now(),{cache:'no-store'})
  if(!res.ok){
   if(res.status===404||/object not found|not_found|NoSuchKey|ObjectNotFound/i.test(await res.text()))return null
   throw Error('Lecture impossible.')
  }
  const arr=clean(await res.json())
  if(!arr.length)throw Error('Fiche illisible.')
  return arr
 }
 function material(x,exercise=false){
  return `<section><strong>${esc(x.title)}</strong>${exercise&&Entrainement.writeButton?Entrainement.writeButton(x):''}<p>${esc(x.body)}</p>${valid(x.url)?`<a target="_blank" rel="noopener noreferrer" href="${esc(x.url)}">Ouvrir le document ↗</a>`:''}${x.answer?`<details><summary>Voir la correction</summary><p>${esc(x.answer)}</p></details>`:''}</section>`
 }
 const view=(s,level,title,number)=>`<div class="carnet" data-number="${esc(number)}" data-choice="${esc(s.training)}" data-level="${esc(level)}" data-title="${esc(Entrainement.plain(title))}" data-name="${esc(s.nom)}" data-items="${esc(JSON.stringify(clean(s.specific)))}">Chargement…</div>`
 document.addEventListener('toggle',async e=>{
  if(!e.target.matches('.fold-skill-card[open]'))return
  const node=e.target.querySelector('.carnet')
  if(!node)return
  const n=node.dataset.name
  node.innerHTML='<h4>1 · Je découvre la méthode</h4><div class="method-view"></div><h4>2 · Exercices du chapitre</h4><div data-training="chapter"></div>'+clean(JSON.parse(node.dataset.items)).map(x=>material(x,true)).join('')
  const methodView=node.querySelector('.method-view')
  Entrainement.attach(node)
  methodView.innerHTML=sheet(automatic(n))
  let data,warning=''
  try{data=await load(n)}catch{warning='Banque inaccessible · contenu de base'}
  const [method]=data||starter(n)
  const card=sheet(method.sheet||(method.url?'':automatic(n)))
  const extra=method.body||method.url?material(method):''
  methodView.innerHTML=warning+(card+extra||'Fiche à venir.')
 },true)
 function fields(x={},method=false,n=""){
  return `<fieldset>${method?picker(x,n):`<label>Titre<input name="title" value="${esc(x.title)}"></label>`}
   <label>${method?'Complément de méthode (facultatif)':'Consigne'}<textarea rows="4" name="body">${esc(x.body)}</textarea></label>
   <label>Lien du document<input type="url" name="url" placeholder="https://" value="${esc(x.url)}"></label>
   <label>Ou importer un PDF ou une image<input type="file" accept="application/pdf,image/png,image/jpeg,image/webp"></label>
   ${method?'':`<label>Correction facultative<textarea name="answer">${esc(x.answer)}</textarea></label><button type="button" class="remove">Retirer</button>`}</fieldset>`
 }
 async function collect(form){
  const values=[]
  for(const block of form.querySelectorAll('fieldset')){
   const x={}
   block.querySelectorAll('[name]').forEach(el=>x[el.name]=el.value.trim())
   const input=block.querySelector('[type=file]'),file=input.files[0]
   if(file){
    const ext={'application/pdf':'pdf','image/png':'png','image/jpeg':'jpg','image/webp':'webp'}[file.type]
    if(!ext)throw Error('Choisis un PDF, PNG, JPEG ou WebP.')
    const filePath='carnet/'+crypto.randomUUID()+'.'+ext
    const bucket=sb.storage.from('documents')
    const {error}=await bucket.upload(filePath,file)
    if(error)throw error
    x.url=bucket.getPublicUrl(filePath).data.publicUrl
    block.querySelector('[name=url]').value=x.url
    input.value=''
   }
   if(x.url&&!valid(x.url))throw Error('Lien HTTP ou HTTPS attendu.')
   if(!x.body&&!x.url&&!sheets.some(s=>s[0]===x.sheet))throw Error('Ajoute du texte ou un document à chaque ressource.')
   values.push(x)
  }
  return clean(values)
 }
 async function edit(row,save,shared=true){
  const name=row?.querySelector('.fold-skill').value
  if(row&&!name)return alert('Sélectionne une compétence.')
  const d=document.createElement('dialog')
  d.className='carnet-dialog'
  d.innerHTML='<form><button type="button" class="close">Fermer</button><h2>Carnet du scientifique</h2><div class="content"></div><p role="status">Chargement…</p><button hidden type="submit">Enregistrer</button></form>'
  document.body.append(d)
  const q=s=>d.querySelector(s),status=q('[role=status]'),submit=q('[type=submit]')
  d.onclose=()=>d.remove()
  q('.close').onclick=()=>d.close()
  d.showModal()
  let previous,busy=false
  try{
   let names=[name]
   if(!row){
    const {data,error}=await sb.from('ProfessorCompetencies').select('nom').order('nom')
    if(error)throw error
    names=[...new Set(data.map(x=>x.nom).filter(Boolean))]
    if(!names.length)throw Error('Ajoute une compétence dans la banque des évaluations.')
   }
   q('.content').innerHTML='<label>Compétence<select '+(row?'disabled':'')+'>'+names.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select></label><p>'+(shared?'Fiche méthode commune à tous les chapitres utilisant cette compétence.':'Exercices publics réservés à ce chapitre.')+'</p><div class="resources"></div><button hidden type="button" class="add">＋ Ajouter un exercice</button>'
   async function fill(){
    const n=q('select').value
    q('select').disabled=true
    submit.hidden=q('.add').hidden=true
    q('.resources').innerHTML=''
    status.textContent='Chargement…'
    try{
     previous=shared?await load(n):null
     const items=shared?previous||starter(n):clean(JSON.parse(row.dataset.items))
     q('.resources').innerHTML=shared?'<h3>Fiche méthode</h3>'+fields(items[0],true,n):'<h3>Exercices spécifiques</h3>'+items.map(x=>fields(x)).join('')
     status.textContent=shared&&!previous?'Proposition automatique à vérifier et personnaliser.':''
     submit.hidden=false
     q('.add').hidden=shared
    }catch(err){status.textContent=err.message}
    finally{q('select').disabled=!!row}
   }
   q('.resources').onchange=e=>{if(e.target.name==='sheet')q('.sheet-preview').innerHTML=sheet(e.target.value)}
   q('select').onchange=fill
   q('.add').onclick=()=>{q('.resources').insertAdjacentHTML('beforeend',fields());q('fieldset:last-child input').focus()}
   d.onclick=e=>{if(e.target.matches('.remove'))e.target.closest('fieldset').remove()}
   d.oncancel=e=>{if(busy)e.preventDefault()}
   q('form').onsubmit=async e=>{
    e.preventDefault()
    if(busy||submit.hidden)return
    busy=true
    q('form').inert=true
    status.textContent='Enregistrement…'
    try{
     const n=q('select').value,items=await collect(d)
     if(shared){
      if(JSON.stringify(previous)!==JSON.stringify(await load(n)))throw Error('Fiche modifiée ailleurs. Rouvre le carnet.')
      // Conserver les anciens exercices généraux sans les afficher.
      if(previous)items.push(...previous.slice(1))
      const {error}=await sb.storage.from('documents').upload(await path(n),new Blob([JSON.stringify(items)],{type:'text/plain'}),{upsert:!!previous,cacheControl:'0',contentType:'text/plain'})
      if(error)throw error
     }else{
      if(!row.isConnected||row.querySelector('select').value!==name)throw Error('Chapitre modifié. Rouvre le carnet.')
      row.dataset.items=JSON.stringify(items)
      row.querySelector('.specific').textContent=label(items)
      save()
     }
     d.close()
    }catch(err){status.textContent='Échec de l’enregistrement · '+err.message}
    finally{busy=false;q('form').inert=false}
   }
   await fill()
  }catch(err){status.textContent='Ouverture impossible · '+err.message}
 }
 const label=a=>'Ajouts manuels ('+(a?.length||0)+')'
 const buttons=a=>'<button type="button" class="common">Carnet du scientifique · Fiche méthode</button><button type="button" class="specific">'+label(a)+'</button>'
 return {view,edit,buttons,clean}
})();