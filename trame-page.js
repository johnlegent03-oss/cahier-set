/* Éditeur de chapitres modèles — aucune modification du cahier avant la copie. */
(function(){
'use strict';
const $=s=>document.querySelector(s),M=window.SvtTrame,client=window.sb;
const esc=M.escapeHtml;
const state={user:null,niveau:"6e",data:{chapitres:[]},version:0,ready:false,busy:false,dirty:false,
 selected:null,closed:new Set(),bank:null,bankLoading:false,target:null,publishId:null,publishing:false,digitalSession:null};
const ranges=new Map(),images=new Map();
const labels={activite:"Activité",correction:"Correction",bilan:"Bilan",atelier:"Activité de l’atelier"};
function notice(message,error=false){
 const el=$("#trameNotice");el.textContent=message;el.hidden=!message;el.classList.toggle("error",error);
}
function chapter(id=state.selected){return state.data.chapitres.find(c=>c.id===id)}
function session(id){return chapter()?.seances.find(s=>s.id===id)}
function block(id){return chapter()?.seances.flatMap(s=>s.blocs).find(b=>b.id===id)}
function objectFor(el){
 const {kind,id}=el.dataset;
 return kind==="chapter"?chapter(id):kind==="session"?session(id):kind==="block"?block(id):null;
}
function setBusy(value){
 state.busy=value;refreshHeader();
 $("#trameChapters").inert=value;
 placeImageControls();
}
function refreshHeader(){
 const ch=state.data.chapitres;
 $("#trameStats").textContent=ch.length+" chapitre(s) · "+ch.reduce((n,c)=>n+c.seances.length,0)+" séance(s)";
 $("#trameSave").disabled=!state.ready||!state.dirty||state.busy;
 $("#trameSave").textContent=state.busy?"En cours…":state.dirty?"Enregistrer les modifications":"Enregistré ✓";
 $("#trameAddChapter").disabled=!state.ready||state.busy;
 $("#trameLevel").disabled=state.busy;
}
function dirty(){
 const first=!state.dirty;state.dirty=true;refreshHeader();
 if(first)notice("Modifications non enregistrées.");
}
function btn(action,label,id="",extra=""){
 return '<button type="button" class="trame-btn" data-action="'+action+'" data-id="'+esc(id)+'" '+extra+'>'+label+'</button>';
}
function format(action,label,title){
 return '<button type="button" class="trame-tool" data-format="'+action+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+label+'</button>';
}
function toolbar(allowMedia=true){
 return '<div class="trame-toolbar" role="group" aria-label="Mise en forme">'
 +format("bold","<b>G</b>","Gras")+format("italic","<i>I</i>","Italique")+format("underline","<u>S</u>","Souligné")
 +format("insertUnorderedList","• Liste","Liste à puces")+format("insertOrderedList","1. Liste","Liste numérotée")
 +format("justifyLeft","≡","Aligner à gauche")+format("justifyCenter","≡","Centrer")
 +'<select data-format-select="fontSize" class="trame-tool" aria-label="Taille du texte"><option value="">Taille</option><option value="2">13</option><option value="3">16</option><option value="4">18</option><option value="5">24</option><option value="6">32</option></select>'
 +'<select data-format-select="foreColor" class="trame-tool" aria-label="Couleur du texte"><option value="">Couleur</option><option value="#24372a">Noir</option><option value="#c62828">Rouge</option><option value="#238b45">Vert</option><option value="#2471a3">Bleu</option><option value="#7434a6">Violet</option></select>'
 +format("removeFormat","Aa","Effacer la mise en forme")
 +(allowMedia?format("table","▦ Tableau","Insérer un tableau")+format("image","🖼 Image","Insérer une image depuis cet appareil")+format("image-size","↔ Taille image","Modifier la taille de l’image sélectionnée")+format("image-crop","✂ Rogner","Rogner l’image sélectionnée")+format("link","🔗 Lien","Insérer un lien ou une URL de vidéo")+format("video","▶ Vidéo","Importer une vidéo MP4 ou WebM"):"")
 +'</div>';
}
function attrs(kind,id,key){
 return 'data-kind="'+kind+'" data-id="'+esc(id)+'" data-key="'+key+'"';
}
function richField(kind,obj,key,label,placeholder,theme="",media=true){
 return '<div class="trame-editor-wrap"><label class="trame-field-label" for="edit-'+esc(obj.id)+'-'+key+'">'+label+'</label>'
 +toolbar(media)+'<div class="trame-rich '+theme+'" id="edit-'+esc(obj.id)+'-'+key+'" contenteditable="true" role="textbox" aria-multiline="true" aria-label="'+esc(label)+'" data-placeholder="'+esc(placeholder)+'" '+attrs(kind,obj.id,key)+'>'+M.sanitizeRichHtml(obj[key]||"")+'</div></div>';
}
function pdfField(kind,obj,key,label,html=false){
 const url=M.pdfUrl(obj[key]);let href=url;
 if(url){try{const u=new URL(url),base=new URL(SUPABASE_URL);if(u.origin===base.origin&&u.pathname.startsWith("/storage/v1/object/public/documents/")&&/\.html?$/i.test(u.pathname))href="activite-interactive.html?source="+encodeURIComponent(url);}catch(e){}}
 return '<div class="trame-attachment" '+attrs(kind,obj.id,key)+'>'
 +(url?'<a class="trame-file-link" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">📎 Document associé ↗</a><button type="button" class="trame-btn danger" data-action="remove-file" '+attrs(kind,obj.id,key)+'>Retirer le lien</button>':'')
 +'<label class="trame-btn trame-file-picker">'+(url?"Remplacer":"＋ "+label)+'<input type="file" class="trame-file-input" '+attrs(kind,obj.id,key)+' accept="'+(html?"application/pdf,.pdf,.html,.htm":"application/pdf,.pdf")+'"></label></div>';
}
function chapterList(){
 return '<aside class="trame-sidebar" aria-label="Chapitres du niveau"><h2>Chapitres · '+esc(state.niveau)+'</h2><div class="trame-chapter-list">'
 +state.data.chapitres.map((ch,i)=>'<button type="button" class="trame-chapter-item '+(ch.id===state.selected?"active":"")+'" data-action="select" data-id="'+esc(ch.id)+'" '+(ch.id===state.selected?'aria-current="true"':'')+'><span class="trame-chapter-num">'+(i+1)+'</span><span class="trame-chapter-name" data-name="'+esc(ch.id)+'">'+esc(ch.titre||"Nouveau chapitre")+'</span><small>'+ch.seances.length+' séance(s)</small></button>').join("")
 +'</div>'+btn("chapter-new","＋ Nouveau chapitre")+'</aside>';
}
function entryCard(b,i,s){
 const tools=btn("block-up","↑",b.id,(i===0?"disabled ":"")+'title="Monter le bloc"')
 +btn("block-down","↓",b.id,(i===s.blocs.length-1?"disabled ":"")+'title="Descendre le bloc"')
 +btn("block-delete","Retirer",b.id);
 const native=M.digitalOfBlock(b);
 const body=native?'<div class="trame-digital-card"><div><strong>'+esc(native.label)+'</strong><p>'+esc(native.sub)+'</p><small>Classes autorisées : '+esc(native.classes.join(", "))+' · Réponses enregistrées dans le compte élève.</small></div><div class="trame-actions"><a class="trame-btn" href="'+esc(native.file)+'?apercu=1" target="_blank" rel="noopener">Aperçu ↗</a><a class="trame-btn" href="activites-prof.html?activity='+encodeURIComponent(native.id)+'" target="_blank" rel="noopener">Gérer l’accès et le suivi ↗</a></div></div>'
 :b.type==="atelier"?'<p><strong>'+esc(b.title||"Activité")+'</strong> · <a href="atelier.html?doc='+encodeURIComponent(b.docId)+'" target="_blank" rel="noopener">Ouvrir dans l’atelier ↗</a></p>'
 :richField("block",b,"texte","Contenu de "+(b.type==="activite"?"l’activité":b.type==="correction"?"la correction":"du bilan"),"Écris ou insère le contenu…","role-"+b.type)
 +pdfField("block",b,"pdf",b.type==="activite"?"Document PDF ou HTML":"PDF",b.type==="activite");
 return '<article class="trame-block type-'+(native?"digital":b.type)+'"><div class="trame-block-head"><strong>'+(native?"▤ Activité numérique":({activite:"🧪",correction:"📄",bilan:"🧠",atelier:"📎"}[b.type])+' '+labels[b.type])+'</strong><div class="trame-actions">'+tools+'</div></div>'+body+'</article>';
}
function sessionCard(s,i,ch){
 const title=s.titre||"Nouvelle séance",key="session-"+s.id;
 return '<details class="trame-session" data-collapse="'+key+'" data-session="'+esc(s.id)+'" '+(state.closed.has(key)?"":"open")+'>'
 +'<summary><span class="trame-session-num">Séance '+(i+1)+'</span> <strong data-session-name="'+esc(s.id)+'">'+esc(title)+'</strong><small>'+s.blocs.length+' bloc(s)</small></summary>'
 +'<div class="trame-session-content"><div class="trame-actions session-actions">'+btn("session-up","↑ Monter",s.id,i===0?"disabled":"")+btn("session-down","↓ Descendre",s.id,i===ch.seances.length-1?"disabled":"")+btn("session-duplicate","Dupliquer",s.id)+btn("session-delete","Supprimer",s.id)+'</div>'
 +richField("session",s,"titreHtml","Titre de la séance","Ex. La circulation du sang","role-session",false)
 +richField("session",s,"problemeHtml","Problème de la séance","Quel problème scientifique cherche-t-on à résoudre ?","role-problem",false)
 +'<div class="trame-block-list">'+s.blocs.map((b,j)=>entryCard(b,j,s)).join("")+'</div>'
 +'<div class="trame-add-blocks">'+btn("add-activite","＋ Activité",s.id)+btn("add-correction","＋ Correction",s.id)+btn("add-bilan","＋ Bilan",s.id)+btn("add-atelier","＋ Depuis l’atelier",s.id)+btn("add-digital","＋ Activité numérique",s.id)+'</div></div></details>';
}
function chapterEditor(ch){
 const index=state.data.chapitres.indexOf(ch);
 return '<article class="trame-chapter" data-chapter="'+esc(ch.id)+'">'
 +'<div class="trame-chapter-head"><div><span class="trame-kicker">CHAPITRE '+(index+1)+' · MODÈLE '+esc(state.niveau)+'</span><h2 id="trameChapterName">'+esc(ch.titre||"Nouveau chapitre")+'</h2></div><div class="trame-actions">'+btn("chapter-up","↑",ch.id,(index===0?"disabled ":"")+'title="Monter le chapitre"')+btn("chapter-down","↓",ch.id,(index===state.data.chapitres.length-1?"disabled ":"")+'title="Descendre le chapitre"')+btn("chapter-duplicate","Dupliquer",ch.id)+btn("chapter-delete","Supprimer",ch.id)+btn("publish","Copier dans mes classes",ch.id,'data-primary="true"')+'</div></div>'
 +'<section class="trame-panel"><h3>🌱 Germoir à idées</h3>'+richField("chapter",ch,"germoir","Contenu du germoir","Questions, illustration, document, lien ou vidéo…")+pdfField("chapter",ch,"germoirPdf","PDF du germoir")+'</section>'
 +'<section class="trame-panel"><h3>Titre et problématique</h3>'+richField("chapter",ch,"titreHtml","Titre du chapitre","Ex. La défense de l’organisme","role-chapter",false)+richField("chapter",ch,"objectifHtml","Problématique du chapitre","Comment notre organisme se défend-il ?","role-objective",false)+'</section>'
 +'<section class="trame-panel session-panel"><div class="trame-section-head"><h3>📖 Séances</h3>'+btn("session-new","＋ Ajouter une séance",ch.id)+'</div>'+(!ch.seances.length?'<p class="trame-empty-small">Aucune séance. Ajoute la première séance pour construire tes activités et bilans.</p>':ch.seances.map((s,i)=>sessionCard(s,i,ch)).join(""))+'</section>'
 +'<details class="trame-panel revision-panel" data-collapse="revision-'+esc(ch.id)+'" '+(state.closed.has("revision-"+ch.id)?"":"open")+'><summary><h3>📚 Vocabulaire et révisions</h3></summary>'
 +'<div class="trame-revision-content"><label class="trame-field-label" for="vocab-'+esc(ch.id)+'">Vocabulaire (un terme | une définition par ligne)</label><textarea class="trame-input trame-vocab" id="vocab-'+esc(ch.id)+'" data-special="vocab" rows="5">'+esc(ch.vocabulaire.map(v=>v.mot+" | "+v.definition).join("\n"))+'</textarea>'
 +'<label class="trame-field-label" for="skills-'+esc(ch.id)+'">Compétences du chapitre (une par ligne, facultatif)</label><textarea class="trame-input trame-vocab" id="skills-'+esc(ch.id)+'" data-special="skills" rows="3">'+esc(ch.competences.map(v=>v.nom).join("\n"))+'</textarea>'
 +richField("chapter",ch,"schema","Schéma-bilan / carte mentale","Insère ton schéma, une image ou un texte…")+pdfField("chapter",ch,"schemaPdf","PDF du schéma-bilan")
 +richField("chapter",ch,"memo","Fiche de mémorisation","Notions essentielles, questions, petits schémas…")+pdfField("chapter",ch,"memoPdf","PDF de mémorisation")
 +'<h4>Évaluation de fin de chapitre</h4>'+pdfField("chapter",ch,"evaluationPdf","Sujet PDF")+'</div></details>'
 +'<div class="trame-bottom-actions">'+btn("save","💾 Enregistrer",ch.id,'data-primary="true"')+btn("publish","Copier dans mes classes",ch.id)+'</div></article>';
}
function render(){
 ranges.clear();clearImageSelection();
 const root=$("#trameChapters");
 if(!state.ready){root.innerHTML='<div class="trame-empty">Connecte-toi depuis l’espace professeur pour retrouver tes chapitres modèles.</div>';refreshHeader();return;}
 if(!chapter())state.selected=state.data.chapitres[0]?.id||null;
 if(!state.selected){root.innerHTML='<section class="trame-empty"><h2>Ta trame '+esc(state.niveau)+' est vide</h2><p>Crée un chapitre modèle complet, sans dates ni classe imposée.</p>'+btn("chapter-new","＋ Créer un chapitre",'','data-primary="true"')+'</section>';refreshHeader();return;}
 root.innerHTML='<div class="trame-workspace">'+chapterList()+chapterEditor(chapter())+'</div>';
 refreshImageLayout();refreshHeader();
}
function updateRich(editor){
 const obj=objectFor(editor);if(!obj)return;
 let html=editor.innerHTML;
 obj[editor.dataset.key]=html;
 if(editor.dataset.key==="titreHtml"){
  obj.titre=M.plain(html).slice(0,180);
  const title=obj.titre||"Nouveau chapitre";
  if(editor.dataset.kind==="chapter"){
   const name=$("#trameChapterName"),nav=$('[data-name="'+obj.id+'"]');if(name)name.textContent=title;if(nav)nav.textContent=title;
  }else{const label=$('[data-session-name="'+obj.id+'"]');if(label)label.textContent=obj.titre||"Nouvelle séance";}
 }else if(editor.dataset.key==="objectifHtml")obj.objectif=M.plain(html).slice(0,1200);
 else if(editor.dataset.key==="problemeHtml")obj.probleme=M.plain(html).slice(0,1200);
 dirty();refreshEditorHeight(editor);placeImageControls();
}
async function load(niveau){
 state.ready=false;state.niveau=niveau;state.dirty=false;state.selected=null;state.closed.clear();
 $("#trameLevel").value=niveau;render();setBusy(true);notice("Chargement de la trame "+niveau+"…");
 try{
  const result=await M.read(client,state.user.id,niveau);
  state.data=result.data;state.version=result.version;state.ready=true;$("#trameSetup").hidden=true;
  notice(result.exists?"":"Crée ton premier chapitre "+niveau+".");
 }catch(error){notice("Impossible de charger la trame : "+(error.message||error),true);$("#trameSetup").hidden=false;}
 finally{setBusy(false);render();}
}
async function save(){
 if(!state.ready||state.busy)return false;
 if(!state.dirty)return true;
 setBusy(true);
 try{
  const payload=M.normalize(state.data),version=await M.save(client,state.user.id,state.niveau,payload,state.version);
  state.data=payload;state.version=version;state.dirty=false;
  notice("Trame "+state.niveau+" enregistrée ✓");return true;
 }catch(error){notice("Enregistrement refusé : "+(error.message||error)+". Tes modifications sont conservées dans cet onglet.",true);return false;}
 finally{setBusy(false);}
}
function remember(editor){
 const sel=window.getSelection();
 if(sel?.rangeCount&&editor.contains(sel.anchorNode)&&editor.contains(sel.focusNode)){
  ranges.set(editor.id,sel.getRangeAt(0).cloneRange());
 }
}
function restore(editor){
 const range=ranges.get(editor.id);editor.focus();
 const sel=window.getSelection();
 if(range&&editor.contains(range.commonAncestorContainer)){sel.removeAllRanges();sel.addRange(range);}
 else{const r=document.createRange();r.selectNodeContents(editor);r.collapse(false);sel.removeAllRanges();sel.addRange(r);}
}
function insertHtml(editor,html){
 restore(editor);document.execCommand("insertHTML",false,html);updateRich(editor);remember(editor);
}
function validLink(value){
 try{const u=new URL(String(value||"").trim());return /^https?:$/.test(u.protocol)?u.href:""}catch(e){return ""}
}
async function upload(file,kind){
 let type=file.type,limit=20;
 const ext=file.name.split(".").pop().toLowerCase();
 if(kind==="image"){if(!["image/jpeg","image/png","image/webp"].includes(type))throw Error("Choisis une image JPG, PNG ou WEBP.");limit=5;}
 else if(kind==="video"){if(!["video/mp4","video/webm"].includes(type)){if(ext==="mp4")type="video/mp4";else if(ext==="webm")type="video/webm";else throw Error("Choisis une vidéo MP4 ou WebM.");}limit=30;}
 else if(kind==="html"){limit=10;type="text/plain";}
 else{if(type!=="application/pdf"&&ext!=="pdf")throw Error("Choisis un PDF.");type="application/pdf";}
 if(file.size>limit*1024*1024)throw Error("Fichier trop volumineux ("+limit+" Mo maximum).");
 const name=file.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-100)||"document";
 const path="trame/"+M.uid()+"/"+name;
 const payload=kind==="html"?new Blob([await file.text()],{type}):file;
 const {error}=await client.storage.from("documents").upload(path,payload,{contentType:type,upsert:false});
 if(error)throw error;
 const {data}=client.storage.from("documents").getPublicUrl(path);
 const url=M.pdfUrl(data?.publicUrl);
 if(!url)throw Error("Lien de stockage indisponible.");
 return url;
}
function pickMedia(editor,kind){
 remember(editor);
 const input=document.createElement("input");input.type="file";input.accept=kind==="image"?"image/png,image/jpeg,image/webp":"video/mp4,video/webm,.mp4,.webm";input.hidden=true;document.body.appendChild(input);
 input.oncancel=()=>input.remove();
 input.onchange=async()=>{
  const file=input.files?.[0];input.remove();if(!file)return;
  setBusy(true);notice(kind==="image"?"Envoi de l’image…":"Envoi de la vidéo…");
  try{
   const url=await upload(file,kind);
   setBusy(false);
   if(!editor.isConnected)throw Error("Le champ n'est plus ouvert.");
   if(kind==="image"){
    const alt=prompt("Description de l’image (facultative)",file.name.replace(/\.[^.]+$/,""))??"";
    insertHtml(editor,'<p><img src="'+esc(url)+'" alt="'+esc(alt.slice(0,300))+'" style="display:block;width:75%;max-width:100%;height:auto;margin-left:auto;margin-right:auto"></p><p><br></p>');
   }else{
    insertHtml(editor,'<video src="'+esc(url)+'" controls preload="metadata" playsinline style="display:block;max-width:100%;height:auto"></video><p><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">▶ Lire la vidéo : '+esc(file.name)+'</a></p><p><br></p>');
   }
   notice("Média ajouté. Enregistre le chapitre pour le conserver.");
  }catch(error){notice("Import impossible : "+(error.message||error),true);}
  finally{setBusy(false);}
 };
 input.click();
}
async function attachFile(input){
 const f=input.files?.[0],obj=objectFor(input),key=input.dataset.key;
 if(!f||!obj)return;
 const html=/\.html?$/i.test(f.name);
 if(html&&(input.dataset.kind!=="block"||obj.type!=="activite")){notice("Le format HTML est réservé aux activités.",true);input.value="";return;}
 setBusy(true);notice("Envoi du document…");
 try{obj[key]=await upload(f,html?"html":"pdf");dirty();notice("Document associé. Enregistre le chapitre.");render();}
 catch(error){notice("Import impossible : "+(error.message||error),true);input.value="";}
 finally{setBusy(false);}
}
// Les contrôles sont hors du contenteditable : aucune poignée, sélection ou
// interface temporaire ne peut se retrouver dans le chapitre enregistré.
let selectedImage=null,imageControls=null,imageGesture=null,cropOpen=false;
function refreshEditorHeight(editor){
 if(!editor?.isConnected)return;
 let bottom=0;
 for(const el of editor.querySelectorAll('img[style],[data-rich-text-box]')){
  if(el.style.position!=="absolute"||!el.getClientRects().length)continue;
  bottom=Math.max(bottom,el.offsetTop+el.offsetHeight+16);
 }
 editor.style.minHeight=bottom?Math.ceil(Math.max(100,bottom))+"px":"";
}
function refreshImageLayout(){
 document.querySelectorAll(".trame-rich").forEach(refreshEditorHeight);
 placeImageControls();
}
function clearImageSelection(){
 selectedImage=null;images.clear();if(imageControls)imageControls.hidden=true;
}
function selectImage(img){
 const editor=img?.closest(".trame-rich");if(!editor)return;
 images.clear();images.set(editor.id,img);selectedImage=img;
 if(!imageControls){
  imageControls=document.createElement("div");imageControls.className="trame-image-controls";imageControls.hidden=true;
  const crop=document.createElement("button");crop.type="button";crop.className="trame-image-crop";crop.textContent="✂ Rogner";crop.title="Rogner cette image";
  crop.addEventListener("pointerdown",e=>e.preventDefault());
  crop.addEventListener("click",()=>{const image=selectedImage;if(image)cropImage(image.closest(".trame-rich"),image);});
  const handle=document.createElement("button");handle.type="button";handle.className="trame-image-resize";handle.title="Glisser pour redimensionner";handle.setAttribute("aria-label","Redimensionner l’image (glisser la poignée)");
  handle.addEventListener("pointerdown",e=>beginImageGesture(e,selectedImage,"resize"));
  handle.addEventListener("keydown",e=>{
   if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)||!selectedImage||state.busy)return;
   e.preventDefault();const image=selectedImage,edit=image.closest(".trame-rich");
   const r=image.getBoundingClientRect(),delta=["ArrowLeft","ArrowUp"].includes(e.key)?-10:10;
   resizeImage(image,edit,r.width+delta,r.height/r.width);updateRich(edit);refreshEditorHeight(edit);placeImageControls();
  });
  imageControls.append(crop,handle);document.body.append(imageControls);
 }
 placeImageControls();
}
function placeImageControls(){
 if(!imageControls)return;
 const img=selectedImage,editor=img?.closest(".trame-rich");
 if(!img?.isConnected||!editor||!img.getClientRects().length||state.busy||cropOpen){imageControls.hidden=true;return;}
 const r=img.getBoundingClientRect(),e=editor.getBoundingClientRect();
 const l=Math.max(0,e.left,r.left),t=Math.max(0,e.top,r.top);
 const right=Math.min(window.innerWidth,e.right,r.right),bottom=Math.min(window.innerHeight,e.bottom,r.bottom);
 if(right-l<3||bottom-t<3){imageControls.hidden=true;return;}
 imageControls.style.cssText="left:"+l+"px;top:"+t+"px;width:"+(right-l)+"px;height:"+(bottom-t)+"px";
 imageControls.hidden=false;
 imageControls.querySelector(".trame-image-resize").hidden=r.right>right+1||r.bottom>bottom+1;
 imageControls.querySelector(".trame-image-crop").hidden=r.top<t-1||imageGesture!==null;
}
function resizeImage(img,editor,desired,ratio){
 const left=img.style.position==="absolute"?Math.max(0,parseFloat(img.style.left)||0):0;
 const parentWidth=img.style.position==="absolute"?editor.clientWidth:(img.parentElement?.clientWidth||editor.clientWidth);
 const max=Math.max(1,parentWidth-left-2);
 const width=Math.round(Math.max(Math.min(40,max),Math.min(max,desired)));
 img.style.width=width+"px";img.style.height=Math.max(1,Math.round(width*ratio))+"px";img.style.maxWidth="100%";
}
function beginImageGesture(e,img,mode){
 if(!img?.isConnected||state.busy||cropOpen||imageGesture||e.button!==0||!e.isPrimary)return;
 const editor=img.closest(".trame-rich");if(!editor)return;
 e.preventDefault();selectImage(img);
 const r=img.getBoundingClientRect(),er=editor.getBoundingClientRect();
 if(!r.width||!r.height)return;
 imageGesture={img,editor,mode,id:e.pointerId,x:e.clientX,y:e.clientY,w:r.width,h:r.height,
  left:r.left-er.left-editor.clientLeft+editor.scrollLeft,top:r.top-er.top-editor.clientTop+editor.scrollTop,
  scrollX:editor.scrollLeft,scrollY:editor.scrollTop,changed:false};
 // Capture sur l'éditeur et non sur l'image, que l'on peut sortir d'un paragraphe.
 try{editor.setPointerCapture(e.pointerId);}catch(_){}
 placeImageControls();
}
function moveImageGesture(e){
 const g=imageGesture;if(!g||e.pointerId!==g.id||!g.img.isConnected)return;
 const dx=e.clientX-g.x+g.editor.scrollLeft-g.scrollX,dy=e.clientY-g.y+g.editor.scrollTop-g.scrollY;
 if(!g.changed&&Math.hypot(dx,dy)<4)return;
 e.preventDefault();
 const {img,editor}=g;
 if(g.mode==="move"){
  if(!g.changed){
   const parent=img.parentElement;
   if(parent!==editor){
    editor.append(img);
    // Retirer seulement un paragraphe devenu réellement vide ; ne jamais
    // effacer une cellule, une zone de texte ou du contenu adjacent.
    if(["P","DIV"].includes(parent.tagName)&&!parent.attributes.length&&!parent.textContent.trim()&&!parent.children.length)parent.remove();
   }
   img.style.position="absolute";img.style.display="block";img.style.margin="0";
   img.style.width=Math.round(g.w)+"px";img.style.height=Math.round(g.h)+"px";img.style.zIndex="1";
  }
  img.style.left=Math.round(Math.max(0,Math.min(Math.max(0,editor.clientWidth-img.offsetWidth-2),g.left+dx)))+"px";
  img.style.top=Math.round(Math.max(0,g.top+dy))+"px";
 }else{
  const delta=Math.abs(dx)>=Math.abs(dy)?dx:dy*g.w/g.h;
  resizeImage(img,editor,g.w+delta,g.h/g.w);
 }
 g.changed=true;refreshEditorHeight(editor);placeImageControls();
}
function endImageGesture(e){
 const g=imageGesture;if(!g||e.pointerId!==g.id)return;
 imageGesture=null;
 if(g.changed&&g.editor.isConnected){updateRich(g.editor);refreshEditorHeight(g.editor);}
 placeImageControls();
}
async function cropImage(editor,img){
 if(!editor?.contains(img)||state.busy||cropOpen)return;
 cropOpen=true;placeImageControls();
 let dialog=null;
 try{
  const source=new Image();source.crossOrigin="anonymous";
  await new Promise((resolve,reject)=>{
   source.onload=resolve;source.onerror=()=>reject(Error("Impossible de charger cette image pour le rognage (accès au fichier refusé ou lien indisponible)."));source.src=img.src;
  });
  if(!editor.contains(img))throw Error("Le champ de l’image n’est plus ouvert.");
  const nw=source.naturalWidth,nh=source.naturalHeight,scale=Math.min(1,900/nw,600/nh);
  const cw=Math.max(1,Math.round(nw*scale)),ch=Math.max(1,Math.round(nh*scale));
  // Vérifier l'accès aux pixels avant de proposer l'enregistrement.
  dialog=document.createElement("dialog");dialog.className="trame-publish-dialog trame-crop-dialog";
  dialog.innerHTML='<h2>Rogner l’image</h2><p>Trace un rectangle autour de la partie à conserver.</p><div class="trame-crop-canvas"></div><p class="trame-crop-status" role="status" aria-live="polite"></p><div class="trame-dialog-actions"><button type="button" class="trame-btn trame-crop-cancel">Annuler</button><button type="button" class="trame-btn primary trame-crop-confirm" disabled>Appliquer le rognage</button></div>';
  const canvas=document.createElement("canvas");canvas.width=cw;canvas.height=ch;canvas.setAttribute("aria-label","Zone de sélection du rognage");dialog.querySelector(".trame-crop-canvas").append(canvas);
  const ctx=canvas.getContext("2d");ctx.drawImage(source,0,0,cw,ch);ctx.getImageData(0,0,1,1);
  const confirm=dialog.querySelector(".trame-crop-confirm"),cancel=dialog.querySelector(".trame-crop-cancel"),status=dialog.querySelector(".trame-crop-status");
  let start=null,rect=null,pointer=null,saving=false;
  const point=e=>{const r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(cw,(e.clientX-r.left)*cw/r.width)),y:Math.max(0,Math.min(ch,(e.clientY-r.top)*ch/r.height))};};
  const paint=()=>{
   ctx.clearRect(0,0,cw,ch);ctx.drawImage(source,0,0,cw,ch);
   if(rect){
    const{x,y,w,h}=rect;ctx.fillStyle="#20282080";ctx.fillRect(0,0,cw,y);ctx.fillRect(0,y,x,h);ctx.fillRect(x+w,y,cw-x-w,h);ctx.fillRect(0,y+h,cw,ch-y-h);
    ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
   }
   confirm.disabled=saving||!rect||rect.w<2||rect.h<2;
  };
  canvas.addEventListener("pointerdown",e=>{
   if(saving||e.button!==0||pointer!==null)return;e.preventDefault();pointer=e.pointerId;start=point(e);rect=null;canvas.setPointerCapture(pointer);paint();
  });
  function track(e){
   if(pointer!==e.pointerId||!start)return;
   const p=point(e);rect={x:Math.min(start.x,p.x),y:Math.min(start.y,p.y),w:Math.abs(start.x-p.x),h:Math.abs(start.y-p.y)};paint();
  }
  canvas.addEventListener("pointermove",track);
  canvas.addEventListener("pointerup",e=>{if(pointer===e.pointerId){track(e);pointer=null;start=null;}});
  canvas.addEventListener("pointercancel",()=>{pointer=null;start=null;rect=null;paint();});
  cancel.onclick=()=>{if(!saving)dialog.close();};
  dialog.addEventListener("cancel",e=>{if(saving)e.preventDefault();});
  dialog.addEventListener("close",()=>{dialog.remove();cropOpen=false;placeImageControls();},{once:true});
  confirm.onclick=async()=>{
   if(!rect||saving||rect.w<2||rect.h<2)return;
   saving=true;confirm.disabled=true;cancel.disabled=true;status.textContent="Enregistrement de l’image rognée…";
   setBusy(true);
   try{
    const x=Math.floor(rect.x*nw/cw),y=Math.floor(rect.y*nh/ch);
    const w=Math.min(nw-x,Math.max(1,Math.round(rect.w*nw/cw))),h=Math.min(nh-y,Math.max(1,Math.round(rect.h*nh/ch)));
    const out=document.createElement("canvas");out.width=w;out.height=h;out.getContext("2d").drawImage(source,x,y,w,h,0,0,w,h);
    const blob=await new Promise((resolve,reject)=>out.toBlob(b=>b?resolve(b):reject(Error("Impossible de créer l’image rognée.")),"image/png"));
    const url=await upload(new File([blob],"image-rognee.png",{type:"image/png"}),"image");
    if(!editor.contains(img))throw Error("Le champ de l’image n’est plus ouvert.");
    const displayed=img.getBoundingClientRect().width;
    const nextWidth=Math.max(1,Math.round((displayed||nw)*w/nw));
    img.src=url;img.style.width=nextWidth+"px";img.style.height=Math.max(1,Math.round(nextWidth*h/w))+"px";
    updateRich(editor);refreshEditorHeight(editor);notice("Image rognée. Enregistre le chapitre pour conserver la modification.");dialog.close();
   }catch(error){status.textContent="Rognage impossible : "+(error.message||error);saving=false;confirm.disabled=false;cancel.disabled=false;}
   finally{setBusy(false);placeImageControls();}
  };
  document.body.append(dialog);dialog.showModal();
 }catch(error){
  dialog?.remove();cropOpen=false;placeImageControls();notice("Rognage impossible : "+(error.message||error),true);
 }
}

function runFormat(button){
 const editor=button.closest(".trame-editor-wrap")?.querySelector(".trame-rich");
 if(!editor||state.busy)return;
 const action=button.dataset.format;
 if(action==="image"||action==="video"){pickMedia(editor,action);return;}
 if(action==="image-size"||action==="image-crop"){
  const img=images.get(editor.id);
  if(!img||!editor.contains(img)){notice("Clique d’abord sur l’image à modifier.");return;}
  if(action==="image-crop"){cropImage(editor,img);return;}
  const current=Math.round(img.getBoundingClientRect().width/Math.max(1,editor.clientWidth)*100);
  const width=Number(prompt("Largeur de l’image (en % de la zone, 10 à 100)",Math.min(100,Math.max(10,current))));
  if(width>=10&&width<=100){
   if(img.style.position==="absolute")resizeImage(img,editor,editor.clientWidth*width/100,img.offsetHeight/Math.max(1,img.offsetWidth));
   else{img.style.width=width+"%";img.style.height="auto";img.style.maxWidth="100%";}
   updateRich(editor);
  }
  return;
 }
 if(action==="link"){
  remember(editor);const raw=prompt("Adresse du lien / de la vidéo (https://)","");
  if(raw===null)return;
  const url=validLink(raw);if(!url){notice("Adresse web invalide : utilise un lien HTTP ou HTTPS.",true);return;}
  const selection=window.getSelection()?.toString();
  const title=prompt("Texte du lien",selection||"Voir la vidéo ou le document");if(title===null)return;
  insertHtml(editor,'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title||url)+'</a>');return;
 }
 if(action==="table"){
  remember(editor);const r=prompt("Nombre de lignes (1 à 12)","3");if(r===null)return;const c=prompt("Nombre de colonnes (1 à 8)","2");if(c===null)return;const rows=Math.min(12,Math.max(1,Math.floor(Number(r))||1)),cols=Math.min(8,Math.max(1,Math.floor(Number(c))||1));
  const table='<table><tbody>'+Array.from({length:rows},()=>'<tr>'+Array.from({length:cols},()=>'<td><br></td>').join("")+'</tr>').join("")+'</tbody></table><p><br></p>';
  insertHtml(editor,table);return;
 }
 restore(editor);document.execCommand("styleWithCSS",false,true);document.execCommand(action,false,null);updateRich(editor);remember(editor);
}
function move(list,i,d){
 const next=i+d;if(i<0||next<0||next>=list.length)return false;
 [list[i],list[next]]=[list[next],list[i]];return true;
}
function newSession(){return {id:M.uid(),titre:"",probleme:"",titreHtml:"",problemeHtml:"",blocs:[],activites:[]}}
function newChapter(){return {id:M.uid(),titre:"",objectif:"",titreHtml:"",objectifHtml:"",germoir:"",germoirPdf:"",schema:"",schemaPdf:"",memo:"",memoPdf:"",evaluationPdf:"",vocabulaire:[],competences:[],seances:[]}}
function copySession(s){
 const copy=JSON.parse(JSON.stringify(s));copy.id=M.uid();copy.blocs.forEach(b=>b.id=M.uid());copy.activites=[];return copy;
}
function act(button){
 if(state.busy||!state.ready)return;
 const action=button.dataset.action,id=button.dataset.id,ch=chapter();
 if(action==="select"){state.selected=id;render();return;}
 if(action==="chapter-new"){if(state.data.chapitres.length>=100){notice("Limite de 100 chapitres.",true);return;}const c=newChapter();state.data.chapitres.push(c);state.selected=c.id;dirty();render();$("#edit-"+c.id+"-titreHtml")?.focus();return;}
 if(action==="save"){save();return;}
 if(action==="publish"){openPublish();return;}
 if(action==="remove-file"){const obj=objectFor(button);if(!obj)return;obj[button.dataset.key]="";dirty();render();return;}
 if(!ch)return;
 const ci=state.data.chapitres.indexOf(ch),s=ch.seances.find(x=>x.id===id),si=ch.seances.indexOf(s);
 if(action==="chapter-up"||action==="chapter-down"){if(!move(state.data.chapitres,ci,action.endsWith("up")?-1:1))return;}
 else if(action==="chapter-delete"){if(!confirm("Supprimer ce modèle ? Les copies déjà placées dans les classes ne seront pas modifiées."))return;state.data.chapitres.splice(ci,1);state.selected=state.data.chapitres[Math.min(ci,state.data.chapitres.length-1)]?.id||null;}
 else if(action==="chapter-duplicate"){
  if(state.data.chapitres.length>=100)return notice("Limite de 100 chapitres.",true);
  const copy=JSON.parse(JSON.stringify(ch));copy.id=M.uid();copy.titre=(ch.titre||"Chapitre")+" (copie)";copy.titreHtml=esc(copy.titre);copy.seances=ch.seances.map(copySession);state.data.chapitres.splice(ci+1,0,copy);state.selected=copy.id;
 }else if(action==="session-new"){if(ch.seances.length>=100)return notice("Limite de 100 séances.",true);const se=newSession();ch.seances.push(se);dirty();render();$('[data-session="'+se.id+'"]')?.scrollIntoView({block:"start"});return;}
 else if(action==="session-delete"){if(!s||!confirm("Supprimer cette séance du modèle ?"))return;ch.seances.splice(si,1);}
 else if(action==="session-duplicate"){if(!s||ch.seances.length>=100)return;ch.seances.splice(si+1,0,copySession(s));}
 else if(action==="session-up"||action==="session-down"){if(!s||!move(ch.seances,si,action.endsWith("up")?-1:1))return;}
 else if(action==="add-atelier"){if(s)openBank(ch.id,s.id);return;}
 else if(action==="add-digital"){if(s)openDigitalPicker(s.id);return;}
 else if(["add-activite","add-correction","add-bilan"].includes(action)){
  if(!s||s.blocs.length>=100)return notice("Limite de 100 blocs par séance.",true);
  const b={id:M.uid(),type:action.slice(4),texte:"",pdf:""};s.blocs.push(b);dirty();render();$("#edit-"+b.id+"-texte")?.focus();return;
 }else if(action.startsWith("block-")){
  const parent=ch.seances.find(x=>x.blocs.some(b=>b.id===id));if(!parent)return;
  const i=parent.blocs.findIndex(b=>b.id===id);
  if(action==="block-delete"){if(!confirm("Retirer ce bloc du modèle ?"))return;parent.blocs.splice(i,1);}
  else if(!move(parent.blocs,i,action.endsWith("up")?-1:1))return;
 }else return;
 dirty();render();
}
async function bank(){
 if(state.bank)return state.bank;
 if(state.bankLoading)return [];
 state.bankLoading=true;
 try{
  const rows=[],size=500;
  for(let start=0;start<3000;start+=size){
   const {data,error}=await client.from("atelier_documents").select("id,titre,classe,chapitre_titre,document_type,updated_at").eq("user_id",state.user.id).order("updated_at",{ascending:false}).range(start,start+size-1);
   if(error)throw error;rows.push(...(data||[]));if((data||[]).length<size)break;
  }
  state.bank=rows;return rows;
 }finally{state.bankLoading=false;}
}
function bankResults(){
 const root=$("#trameBankResults"),q=$("#trameBankSearch").value.toLocaleLowerCase("fr-FR").trim(),s=session(state.target?.session);
 if(!s){root.textContent="Séance indisponible.";return;}
 const filtered=(state.bank||[]).filter(d=>!s.blocs.some(b=>b.type==="atelier"&&b.docId===d.id)).filter(d=>!q||[d.titre,d.classe,d.chapitre_titre,d.document_type].some(v=>String(v||"").toLocaleLowerCase("fr-FR").includes(q)));
 root.innerHTML='<p class="trame-muted">'+filtered.length+' document(s)</p>'+filtered.slice(0,60).map(d=>'<div class="trame-bank-result"><div><strong>'+esc(d.titre||"Document sans titre")+'</strong><small>'+esc([d.document_type,d.classe,d.chapitre_titre].filter(Boolean).join(" · "))+'</small></div><button type="button" class="trame-btn" data-choose-doc="'+esc(d.id)+'">＋ Associer</button></div>').join("");
}
async function openBank(chapterId,sessionId){
 state.target={chapter:chapterId,session:sessionId};$("#trameBankModal").hidden=false;$("#trameBankSearch").value="";$("#trameBankResults").textContent="Chargement…";
 try{await bank();if(!$("#trameBankModal").hidden)bankResults();}catch(e){$("#trameBankResults").textContent="Banque indisponible : "+(e.message||e);}
}
function closeBank(){$("#trameBankModal").hidden=true;state.target=null;}
function openDigitalPicker(sessionId){
 const s=session(sessionId);if(!s)return;
 state.digitalSession=sessionId;
 const available=Object.values(M.DIGITAL_ACTIVITIES).filter(a=>a.level===state.niveau);
 $("#trameDigitalResults").innerHTML=available.length?available.map(a=>{
  const added=s.blocs.some(b=>M.digitalOfBlock(b)?.id===a.id);
  return '<div class="trame-bank-result"><div><strong>'+esc(a.label)+'</strong><small>'+esc(a.sub)+'</small><small>Classes autorisées : '+esc(a.classes.join(", "))+'</small></div><button class="trame-btn" type="button" data-choose-digital="'+esc(a.id)+'" '+(added?"disabled":"")+'>'+(added?"Déjà associée":"＋ Associer")+'</button></div>';
 }).join(""):'<p>Aucune activité numérique enregistrée pour le niveau '+esc(state.niveau)+'.</p>';
 $("#trameDigitalDialog").showModal();
}
function openPublish(){
 const ch=chapter();if(!ch)return;
 if(!M.plain(ch.titreHtml||"")){notice("Donne un titre au chapitre avant de le copier.",true);return;}
 state.publishId=ch.id;const classes=Object.keys(M.CLASS_CODES).filter(c=>M.levelForClass(c)===state.niveau||c==="TEST");
 $("#tramePublishTitle").textContent="Modèle : "+ch.titre;
 $("#trameClassChoices").innerHTML=classes.map(c=>'<label class="trame-class-option"><input type="checkbox" name="className" value="'+esc(c)+'"> '+esc(c)+'</label>').join("");
 $("#trameHidden").checked=true;$("#trameIncludeAtelier").checked=true;$("#tramePublishResults").textContent="";
 const linked=M.digitalActivities(ch),note=$("#tramePublishDigital");note.hidden=!linked.length;
 note.textContent=linked.length?"Activités numériques : "+linked.map(a=>a.label+" ("+a.classes.join(", ")+")").join(" · ")+". Le lien est copié uniquement dans les classes autorisées. Leur accès reste géré dans Activités numériques.":"";
 $("#tramePublishSubmit").disabled=false;$("#tramePublish").showModal();
}
async function publish(e){
 e.preventDefault();
 if(state.publishing)return;
 const selected=[...new FormData(e.currentTarget).getAll("className")].filter(c=>M.levelForClass(c)===state.niveau||c==="TEST");
 if(!selected.length){$("#tramePublishResults").textContent="Sélectionne au moins une classe.";return;}
 const hidden=$("#trameHidden").checked,includeActivities=$("#trameIncludeAtelier").checked;
 state.publishing=true;$("#tramePublishSubmit").disabled=true;$("#tramePublishClose").disabled=true;
 $("#tramePublishClasses").disabled=true;
 $("#trameHidden").disabled=true;$("#trameIncludeAtelier").disabled=true;
 const result=$("#tramePublishResults");result.textContent="Enregistrement du modèle…";
 try{
  if(!await save())throw Error("Le modèle n’a pas pu être enregistré. Aucune copie créée.");
  const ch=chapter(state.publishId);if(!ch)throw Error("Chapitre modèle introuvable.");
  setBusy(true);
  result.textContent="";
  for(const name of selected){
   const line=document.createElement("p");line.textContent=name+" — copie en cours…";result.append(line);
   try{
    const r=await M.appendChapter(client,ch,name,{includeActivities,hidden});
    line.textContent=name+" — "+(r.status==="exists"?"déjà présent, laissé intact.":hidden?"copié et masqué dans le cahier.":"copié dans le cahier, visible.");
    const omitted=M.unavailableDigital(ch,name);
    if(r.status!=="exists"&&omitted.length)line.textContent+=" Non copiée(s), classe non autorisée : "+omitted.map(a=>a.label).join(", ")+".";
    
    const a=document.createElement("a");a.href="prof.html?classe="+encodeURIComponent(name)+"&trame_ref="+encodeURIComponent(ch.id);a.textContent=" Ouvrir dans la classe ↗";line.append(a);
   }catch(error){line.classList.add("error");line.textContent=name+" — "+(error.message||error)+" (aucune copie confirmée).";}
  }
  notice("Copie terminée. Consulte le résultat pour chaque classe.");
 }catch(error){result.textContent=error.message||String(error);}
 finally{state.publishing=false;setBusy(false);$("#tramePublishSubmit").disabled=false;$("#tramePublishClose").disabled=false;$("#tramePublishClasses").disabled=false;$("#trameHidden").disabled=false;$("#trameIncludeAtelier").disabled=false;}
}
function bind(){
 $("#trameSave").onclick=save;$("#trameAddChapter").onclick=()=>act({dataset:{action:"chapter-new"}});
 $("#trameLevel").onchange=async e=>{
  const requested=e.target.value;if(requested===state.niveau)return;
  if(state.dirty&&!await save()){e.target.value=state.niveau;return;}
  await load(requested);const url=new URL(location.href);url.searchParams.set("niveau",requested);url.searchParams.delete("session");history.replaceState(null,"",url);
 };
 const root=$("#trameChapters");
 root.addEventListener("input",e=>{
  if(state.busy)return;
  const editor=e.target.closest(".trame-rich");if(editor){updateRich(editor);return;}
  const special=e.target.dataset.special,ch=chapter();if(!ch)return;
  if(special==="vocab"){ch.vocabulaire=e.target.value.split(/\n/).map(x=>{const i=x.indexOf("|");return i<0?null:{mot:x.slice(0,i).trim(),definition:x.slice(i+1).trim()}}).filter(v=>v?.mot&&v.definition);dirty();}
  if(special==="skills"){const existing=ch.competences;ch.competences=[...new Set(e.target.value.split(/\n/).map(x=>x.trim()).filter(Boolean))].map(nom=>existing.find(x=>x.nom===nom)||{nom,specific:[],exercices:[],training:""});dirty();}
 });
 root.addEventListener("pointerdown",e=>{
  const img=e.target.closest?.(".trame-rich img");
  if(img)beginImageGesture(e,img,"move");
  else if(!e.target.closest?.(".trame-toolbar"))clearImageSelection();
 });
 root.addEventListener("dragstart",e=>{if(e.target.closest?.(".trame-rich img"))e.preventDefault();});
 window.addEventListener("pointermove",moveImageGesture,{passive:false});
 window.addEventListener("pointerup",endImageGesture);
 window.addEventListener("pointercancel",endImageGesture);
 root.addEventListener("load",e=>{if(e.target.matches?.(".trame-rich img")){refreshEditorHeight(e.target.closest(".trame-rich"));placeImageControls();}},true);
 window.addEventListener("resize",refreshImageLayout);
 window.addEventListener("scroll",placeImageControls,true);
 root.addEventListener("mousedown",e=>{if(e.target.closest("[data-format]"))e.preventDefault();});
 root.addEventListener("click",e=>{
  const action=e.target.closest("[data-action]");if(action){act(action);return;}
  const format=e.target.closest("[data-format]");if(format){runFormat(format);return;}
  const image=e.target.closest(".trame-rich img");if(image)selectImage(image);
 });
 root.addEventListener("change",e=>{
  const select=e.target.closest("[data-format-select]");if(select&&select.value){
   const editor=select.closest(".trame-editor-wrap").querySelector(".trame-rich");restore(editor);
   document.execCommand("styleWithCSS",false,true);document.execCommand(select.dataset.formatSelect,false,select.value);updateRich(editor);remember(editor);select.value="";return;
  }
  if(e.target.matches(".trame-file-input"))attachFile(e.target);
 });
 root.addEventListener("toggle",e=>{const key=e.target.dataset?.collapse;if(key){if(e.target.open)state.closed.delete(key);else state.closed.add(key);refreshImageLayout();}},true);
 root.addEventListener("paste",e=>{
  const editor=e.target.closest(".trame-rich");if(!editor)return;
  const html=e.clipboardData?.getData("text/html");if(html){e.preventDefault();remember(editor);insertHtml(editor,M.sanitizeRichHtml(html));}
 });
 document.addEventListener("selectionchange",()=>{const sel=window.getSelection(),node=sel?.anchorNode;const parent=node?.nodeType===1?node:node?.parentElement;const editor=parent?.closest(".trame-rich");if(editor)remember(editor);});
 $("#trameBankClose").onclick=closeBank;$("#trameBankModal").addEventListener("click",e=>{if(e.target===$("#trameBankModal"))closeBank();});
 $("#trameBankSearch").addEventListener("input",bankResults);
 $("#trameBankResults").addEventListener("click",e=>{
  const button=e.target.closest("[data-choose-doc]"),s=session(state.target?.session);if(!button||!s)return;
  const doc=state.bank.find(x=>x.id===button.dataset.chooseDoc);if(!doc||s.blocs.length>=100||s.blocs.some(b=>b.docId===doc.id))return;
  s.blocs.push({id:M.uid(),type:"atelier",docId:doc.id,title:String(doc.titre||"Activité").slice(0,200)});dirty();closeBank();render();
 });
 $("#trameDigitalClose").onclick=()=>$("#trameDigitalDialog").close();
 $("#trameDigitalDialog").addEventListener("close",()=>{state.digitalSession=null;});
 $("#trameDigitalResults").addEventListener("click",e=>{
  const button=e.target.closest("[data-choose-digital]"),s=session(state.digitalSession);
  const a=M.getDigitalActivity(button?.dataset.chooseDigital);
  if(!s||!a||a.level!==state.niveau||state.busy||s.blocs.length>=100||s.blocs.some(b=>M.digitalOfBlock(b)?.id===a.id))return;
  s.blocs.push({id:M.uid(),type:"activite",digital_id:a.id,texte:M.digitalHtml(a.id),pdf:""});
  dirty();$("#trameDigitalDialog").close();render();notice("Activité numérique associée. Enregistre le chapitre pour la conserver.");
 });
 $("#tramePublishForm").addEventListener("submit",publish);
 $("#tramePublishClose").onclick=()=>{if(!state.publishing)$("#tramePublish").close()};
 $("#tramePublish").addEventListener("cancel",e=>{if(state.publishing)e.preventDefault()});
 window.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#trameBankModal").hidden)closeBank()});
 window.addEventListener("beforeunload",e=>{if(state.dirty||state.busy){e.preventDefault();e.returnValue="";}});
}
async function init(){
 bind();const params=new URLSearchParams(location.search),level=params.get("niveau");
 if(M.LEVELS.includes(level))state.niveau=level;
 $("#trameLevel").value=state.niveau;
 try{
  const {data,error}=await client.auth.getUser();if(error)throw error;
  if(!data?.user){notice("Connecte-toi dans l’espace professeur pour ouvrir ta trame.",true);render();return;}
  state.user=data.user;await load(state.niveau);
  const id=params.get("session"),ch=state.data.chapitres.find(c=>c.seances.some(s=>s.id===id));
  if(ch){state.selected=ch.id;render();$('[data-session="'+id+'"]')?.scrollIntoView({block:"center"});}
 }catch(error){notice("Connexion impossible : "+(error.message||error),true);render();}
}
init();
})();
