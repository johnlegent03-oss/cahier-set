/* Trame pédagogique SVT : référentiel indépendant des classes.
   Modèle partagé entre la trame, le planning et le cahier enseignant. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.SvtTrame=api;
})(typeof window!=='undefined'?window:null,function(){
 'use strict';
 const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
 const LEVELS=['6e','5e','4e','3e'];
 const CLASS_CODES={
  '6e1':'svt6e1-7kq4','6e2':'svt6e2-m8p2','6e3':'svt6e3-r5x9',
  '6e4':'svt6e4-n3v7','6e5':'svt6e5-t6h2',
  '5e1':'svt5e1-q9w4','5e3':'svt5e3-k2m8','5e5':'svt5e5-p7r3',
  '3e2':'svt3e2-x4n6','3e3':'svt3e3-b8q5','TEST':'test-lab-9x2k'
 };
 // Catalogue des activités natives : mêmes identifiants, classes et pages
 // que le service student-accounts. Aucun droit d’accès n’est modifié ici.
 const DIGITAL_ACTIVITIES=Object.freeze({
  medilab:Object.freeze({id:"medilab",title:"La blessure de Lucas",label:"MÉDILAB · La blessure de Lucas",sub:"3ᵉ · Immunité · 60 min · Microscope réel ou virtuel",level:"3e",classes:Object.freeze(["3e2","3e3"]),file:"Medilab_3e.html",portalKey:"medilab"}),
  lumeon:Object.freeze({id:"lumeon",title:"Le Luméon",label:"Le Luméon · Méthodes",sub:"6ᵉ · Laboratoire des méthodes",level:"6e",classes:Object.freeze(["6e3"]),file:"lumeon-compte.html",portalKey:"runs"})
 });
 function getDigitalActivity(id){return Object.prototype.hasOwnProperty.call(DIGITAL_ACTIVITIES,id)?DIGITAL_ACTIVITIES[id]:null;}
 function digitalFromUrl(value){
  try{
   const url=new URL(value,location.href),expected=new URL("eleve.html",location.href);
   if(url.origin!==expected.origin||url.pathname!==expected.pathname||url.hash||[...url.searchParams.keys()].length!==1)return null;
   return getDigitalActivity(url.searchParams.get("activity"));
  }catch{return null;}
 }
 function digitalHtml(id){
  const a=getDigitalActivity(id);if(!a)return "";
  return '<p><a href="./eleve.html?activity='+encodeURIComponent(id)+'" target="_self">'+escapeHtml(a.label)+' — Ouvrir l’activité numérique</a></p>';
 }
 function digitalOfBlock(b){
  if(b?.type!=="activite")return null;
  const byId=getDigitalActivity(b.digital_id);if(byId)return byId;
  // Une ancienne version de l’éditeur peut avoir gardé le lien tout en
  // retirant la métadonnée : reconnaître uniquement le bloc canonique.
  if(typeof DOMParser==="undefined"||!b.texte||b.pdf)return null;
  const root=new DOMParser().parseFromString("<div>"+b.texte+"</div>","text/html").body.firstElementChild;
  const links=root?.querySelectorAll("a[href]");if(links?.length!==1)return null;
  const a=digitalFromUrl(links[0].getAttribute("href"));
  return a&&root.textContent.trim()===a.label+" — Ouvrir l’activité numérique"&&root.querySelectorAll("*").length===2?a:null;
 }
 function digitalActivities(source){
  const ses=Array.isArray(source?.seances)?source.seances:[source];
  const found=new Map();for(const se of ses)for(const b of se?.blocs||[]){const a=digitalOfBlock(b);if(a)found.set(a.id,a);}
  return [...found.values()];
 }
 function unavailableDigital(source,className){return digitalActivities(source).filter(a=>!a.classes.includes(className));}
 function uid(){
  if(typeof crypto!=='undefined'&&crypto.randomUUID)return crypto.randomUUID();
  throw new Error('Identifiant sécurisé indisponible sur ce navigateur.');
 }
 const text=(value,max=180)=>String(value??'').trim().slice(0,max);
 const validId=value=>UUID.test(String(value||''))?String(value):uid();
 function plain(value){
  if(typeof DOMParser==="undefined")return String(value??"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
  const doc=new DOMParser().parseFromString("<div>"+String(value??"")+"</div>","text/html");
  return (doc.body.textContent||"").replace(/\s+/g," ").trim();
 }
 function rich(value,legacy=""){
  return sanitizeRichHtml(typeof value==="string"?value:escapeHtml(legacy).replace(/\n/g,"<br>"));
 }
 function pdfUrl(value){
  const s=String(value??"").trim();
  try{const u=new URL(s);return u.protocol==="https:"?u.href:""}catch(e){return ""}
 }
 function sanitizeRichHtml(value){
  const html=String(value??"");
  if(typeof DOMParser==="undefined")return escapeHtml(html);
  if(!html)return "";
  const doc=new DOMParser().parseFromString(`<div>${html}</div>`,"text/html");
  const root=doc.body.firstElementChild;
  if(!root)return "";
  const allowedTags=new Set(["B","I","U","BR","P","DIV","SPAN","STRONG","EM","MARK","SMALL","SUB","SUP","UL","OL","LI","H1","H2","H3","H4","H5","H6","TABLE","THEAD","TBODY","TR","TH","TD","A","FONT","IMG","VIDEO","DETAILS","SUMMARY"]);
  const textStyles=new Set(["color","background-color","font-family","font-size","font-weight","font-style","text-decoration","text-align"]);
  const imageStyles=new Set(["width","height","max-width","min-width","max-height","min-height","object-fit","object-position","display","vertical-align","margin","margin-left","margin-right","margin-top","margin-bottom","position","left","top","z-index","resize","overflow"]);
  const layoutStyles=new Set(["width","height","max-width","min-width","max-height","min-height","display","vertical-align","margin","margin-left","margin-right","margin-top","margin-bottom","padding","border","border-radius","background-color","position","left","top","resize","overflow","box-sizing"]);
  const safeCssValue=(prop,val)=>{
    const v=String(val||"").trim();
    if(!v||/[<>]|url\s*\(|javascript:|expression\s*\(|var\s*\(/i.test(v))return false;
    if(["width","height","max-width","min-width","max-height","min-height","left","top","margin","margin-left","margin-right","margin-top","margin-bottom"].includes(prop))return /^(?:-?\d+(?:\.\d+)?(?:px|%|em|rem|pt|mm|cm)?|auto|0|inherit|initial|unset)$/i.test(v);
    if(prop==="position")return /^(?:static|relative|absolute)$/i.test(v);
    if(prop==="padding")return /^(?:\d+(?:\.\d+)?(?:px|%|em|rem|pt|mm|cm)?)(?:\s+\d+(?:\.\d+)?(?:px|%|em|rem|pt|mm|cm)?){0,3}$/i.test(v);
    if(prop==="border")return /^(?:none|\d+(?:\.\d+)?px\s+(?:solid|dashed|dotted)\s+(?:#[\da-f]{3,8}|[a-z]+))$/i.test(v);
    if(prop==="border-radius")return /^\d+(?:\.\d+)?(?:px|%|em|rem)?$/i.test(v);
    if(prop==="box-sizing")return /^(?:border-box|content-box)$/i.test(v);
    if(prop==="z-index")return /^\d{1,3}$/.test(v)&&Number(v)<=100;
    if(prop==="resize")return /^(?:both|horizontal|vertical|none)$/i.test(v);
    if(prop==="overflow")return /^(?:visible|hidden|auto|scroll)$/i.test(v);
    if(prop==="object-fit")return /^(?:contain|cover|fill|none|scale-down)$/i.test(v);
    if(prop==="object-position")return /^[a-z\d.% -]+$/i.test(v)&&v.length<60;
    if(prop==="display")return /^(?:inline|inline-block|block)$/i.test(v);
    if(prop==="vertical-align")return /^(?:baseline|middle|top|bottom|text-top|text-bottom|sub|super)$/i.test(v);
    return true;
  };
  [...root.querySelectorAll("*")].forEach(el=>{
    if(!allowedTags.has(el.tagName)){el.replaceWith(...[...el.childNodes]);return;}
    if(el.tagName==="FONT"){
      // execCommand(fontName/fontSize/foreColor) produit des attributs HTML
      // face/size/color : les traduire en styles sûrs avant nettoyage.
      const color=el.getAttribute("color");
      if(color&&/^[#\w(),.% -]+$/.test(color))el.style.color=color;
      const face=el.getAttribute("face");
      const allowedFonts=new Set(["Nunito","Comic Sans MS","Trebuchet MS","Georgia","Arial","Verdana","Courier New","Chalkboard","Chalkboard SE"]);
      if(face&&allowedFonts.has(face.replace(/^["']|["']$/g,"").trim())){
        el.style.fontFamily=face.replace(/^["']|["']$/g,"").trim();
      }
      const size=Number(el.getAttribute("size"));
      const fontSizes={1:"10px",2:"13px",3:"16px",4:"18px",5:"24px",6:"32px",7:"40px"};
      if(Number.isInteger(size)&&fontSizes[size])el.style.fontSize=fontSizes[size];
      el.removeAttribute("color");el.removeAttribute("face");el.removeAttribute("size");
    }
    [...el.attributes].forEach(attr=>{
      const name=attr.name.toLowerCase();
      if(name==="style"){
        const permitted=el.tagName==="IMG"?new Set([...textStyles,...imageStyles]):(el.tagName==="DIV"||el.tagName==="SPAN")?new Set([...textStyles,...layoutStyles]):textStyles;
        const clean=attr.value.split(";").map(x=>x.trim()).filter(Boolean).filter(part=>{
          const i=part.indexOf(":");if(i<1)return false;
          const prop=part.slice(0,i).trim().toLowerCase();
          const val=part.slice(i+1).trim();
          return permitted.has(prop)&&safeCssValue(prop,val);
        }).join("; ");
        if(clean)el.setAttribute("style",clean);else el.removeAttribute("style");
      }else if(name==="href"&&el.tagName==="A"){
        try{const u=new URL(attr.value,location.href);if(!/^https?:$/i.test(u.protocol))throw new Error("unsafe");el.setAttribute("href",u.href);el.setAttribute("target","_blank");el.setAttribute("rel","noopener noreferrer");}
        catch(e){el.removeAttribute("href");}
      }else if(name==="src"&&(el.tagName==="IMG"||el.tagName==="VIDEO")){
        try{const u=new URL(attr.value,location.href);if(u.protocol!=="https:")throw new Error("unsafe");el.setAttribute("src",u.href);}
        catch(e){el.removeAttribute("src");}
      }else if(name==="class"&&el.tagName==="DETAILS"&&attr.value.split(/\s+/).includes("atelier-activity")){
        el.setAttribute("class","atelier-activity");
      }else if(name==="alt"&&el.tagName==="IMG"){
        el.setAttribute("alt",String(attr.value||"").slice(0,300));
      }else if(name==="data-rich-text-box"&&el.tagName==="DIV"){
        el.setAttribute("data-rich-text-box","1");
      }else if(name==="data-rich-text-input"&&el.tagName==="DIV"){
        el.setAttribute("data-rich-text-input","1");
      }else if(name==="contenteditable"&&el.tagName==="DIV"&&el.hasAttribute("data-rich-text-box")){
        el.setAttribute("contenteditable","false");
      }else if(name==="contenteditable"&&el.tagName==="DIV"&&el.hasAttribute("data-rich-text-input")){
        el.setAttribute("contenteditable","true");
      }else if(name==="tabindex"&&el.tagName==="DIV"&&(el.hasAttribute("data-rich-text-box")||el.hasAttribute("data-rich-text-input"))){
        el.setAttribute("tabindex","0");
      }else{el.removeAttribute(attr.name);}
    });
    // Conserver l'ouverture sécurisée dans un nouvel onglet, même si un
    // ancien target/rel était présent puis nettoyé dans la boucle ci-dessus.
    if(el.tagName==="A"&&el.hasAttribute("href")){
      el.setAttribute("target","_blank");
      el.setAttribute("rel","noopener noreferrer");
    }
    if(el.tagName==="VIDEO"){
      if(!el.hasAttribute("src")){el.remove();return;}
      el.setAttribute("controls","");el.setAttribute("preload","metadata");el.setAttribute("playsinline","");
      el.setAttribute("style","display:block;max-width:100%;height:auto");
    }
    if(el.tagName==="IMG"){
      // Les dimensions et le placement doivent survivre à l'enregistrement,
      // à l'aperçu élève et à l'export PDF.
      if(!el.style.maxWidth)el.style.maxWidth="100%";
      if(!el.style.height&&!el.style.width)el.style.height="auto";
    }
  });
  return root.innerHTML;
}
 function normalize(source){
  const chapters=Array.isArray(source?.chapitres)?source.chapitres:[];
  const seen=new Set();
  function unique(value){
   let id=validId(value);
   while(seen.has(id)){id=uid()}
   seen.add(id);return id;
  }
  return {chapitres:chapters.slice(0,100).map(ch=>{
   const titreHtml=rich(ch?.titreHtml,ch?.titre),objectifHtml=rich(ch?.objectifHtml,ch?.objectif);
   return {
    id:unique(ch?.id),titre:plain(titreHtml).slice(0,180),objectif:plain(objectifHtml).slice(0,1200),
    titreHtml,objectifHtml,germoir:rich(ch?.germoir),germoirPdf:pdfUrl(ch?.germoirPdf),
    schema:rich(ch?.schema),schemaPdf:pdfUrl(ch?.schemaPdf),memo:rich(ch?.memo),memoPdf:pdfUrl(ch?.memoPdf),
    evaluationPdf:pdfUrl(ch?.evaluationPdf),vocabulaire:(Array.isArray(ch?.vocabulaire)?ch.vocabulaire:[]).filter(v=>v?.mot&&v?.definition).map(v=>({mot:String(v.mot),definition:String(v.definition)})),
    competences:(Array.isArray(ch?.competences)?ch.competences:[]).filter(v=>v?.nom).map(v=>({nom:String(v.nom).slice(0,200),training:String(v.training||""),specific:Array.isArray(v.specific)?v.specific:[],exercices:Array.isArray(v.exercices)?v.exercices:[]})),
    seances:(Array.isArray(ch?.seances)?ch.seances:[]).slice(0,100).map(se=>{
      const titreHtml=rich(se?.titreHtml,se?.titre),problemeHtml=rich(se?.problemeHtml,se?.probleme);
      const raw=Array.isArray(se?.blocs)?se.blocs:(Array.isArray(se?.activites)?se.activites:[]).map(a=>({...a,type:"atelier"}));
      const blocs=raw.slice(0,100).flatMap(b=>{
       if(b?.type==="atelier"){
        const docId=text(b.docId,60);
        return UUID.test(docId)?[{id:unique(b.id),type:"atelier",docId,title:text(b.title,200)}]:[];
       }
       if(!["activite","correction","bilan"].includes(b?.type))return [];
       const digital=digitalOfBlock(b);
       if(digital)return [{id:unique(b.id),type:"activite",digital_id:digital.id,texte:digitalHtml(digital.id),pdf:""}];
       return [{id:unique(b.id),type:b.type,texte:rich(b.texte),pdf:pdfUrl(b.pdf)}];
      });
      return {id:unique(se?.id),titre:plain(titreHtml).slice(0,180),probleme:plain(problemeHtml).slice(0,1200),titreHtml,problemeHtml,blocs,
       activites:blocs.filter(b=>b.type==="atelier").map(({id,docId,title})=>({id,docId,title}))};
    })
   };
  })};
 }
 function flatten(content,niveau){
  const data=normalize(content);
  const items=[];
  for(const [chapterIndex,ch] of data.chapitres.entries()){
   for(const [sessionIndex,se] of ch.seances.entries()){
    const parentUid='trame-session:'+se.id;
    const session={uid:parentUid,type:'trame-session',niveau,chapterTitle:'📚 Trame · '+(ch.titre||'Chapitre'),
      sessionTitle:se.titre||'Séance',chapterId:ch.id,sessionId:se.id,
      problem:se.probleme,chapterIndex:800000+chapterIndex,sessionIndex,activities:se.activites.map(a=>({
       uid:'trame-activity:'+se.id+':'+a.docId,type:'trame-activity',niveau,docId:a.docId,
       chapterTitle:'📚 Trame · '+(ch.titre||'Chapitre'),sessionTitle:a.title||'Activité de l’atelier',
       parentSessionTitle:se.titre||'Séance',sessionUid:parentUid,chapterIndex:800000+chapterIndex,sessionIndex
      }))};
    items.push(session,...session.activities);
   }
  }
  return items;
 }
 function levelForClass(className){
  const name=String(className||'');
  return LEVELS.find(level=>name.startsWith(level))||null;
 }
 function findChapter(content,id){
  return normalize(content).chapitres.find(ch=>ch.id===id)||null;
 }
 function findSession(content,id){
  for(const ch of normalize(content).chapitres){
   const se=ch.seances.find(s=>s.id===id);
   if(se)return {chapter:ch,session:se};
  }
  return null;
 }
 function escapeHtml(value){
  return String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
 }
 function entriesForSession(se,className,includeActivities){
  const groups={activites:[],corrections:[],bilans:[]};
  const code=CLASS_CODES[className];
  if(!code)throw new Error('Code du cahier absent pour '+className+'.');
  const blocks=Array.isArray(se.blocs)?se.blocs:(se.activites||[]).map(a=>({...a,type:"atelier"}));
  blocks.forEach((b,i)=>{
   if(b.type==="atelier"){
    if(!includeActivities)return;
    groups.activites.push({date:"",ordre:i,atelier_document_id:b.docId,pdf:"",
     texte:'<a href="./fiche.html?code='+encodeURIComponent(code)+'&doc='+encodeURIComponent(b.docId)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(b.title||"Activité")+' — Ouvrir la fiche ↗</a>'});
   }else if(digitalOfBlock(b)){
    const a=digitalOfBlock(b);
    // Le lien natif n’est copié que vers les classes autorisées. Le
    // service existant continue de gérer ouverture, fermeture et réponses.
    if(a.classes.includes(className))groups.activites.push({date:"",ordre:i,pdf:"",atelier_document_id:null,texte:digitalHtml(a.id)});
   }else if(["activite","correction","bilan"].includes(b.type)){
    const key={activite:"activites",correction:"corrections",bilan:"bilans"}[b.type];
    const texte=rich(b.texte),pdf=pdfUrl(b.pdf);
    if(texte||pdf)groups[key].push({date:"",ordre:i,texte,pdf,atelier_document_id:null});
   }
  });
  return groups;
 }
 function toCahierSession(se,className,includeActivities=false){
  return {trame_ref:se.id,planning_uid:uid(),titre:rich(se.titreHtml,se.titre||"Séance")||"Séance",problematique:rich(se.problemeHtml,se.probleme),...entriesForSession(se,className,includeActivities)};
 }
 function toCahierChapter(ch,className,includeActivities=false){
  return {trame_ref:ch.id,archive:false,titre:rich(ch.titreHtml,ch.titre||"Chapitre")||"Chapitre",problematique:rich(ch.objectifHtml,ch.objectif),
   germoir:rich(ch.germoir),germoirPdf:pdfUrl(ch.germoirPdf),schema:rich(ch.schema),schemaPdf:pdfUrl(ch.schemaPdf),
   memo:rich(ch.memo),memoPdf:pdfUrl(ch.memoPdf),evaluationPdf:pdfUrl(ch.evaluationPdf),vocabulaire:JSON.parse(JSON.stringify(ch.vocabulaire||[])),competences:JSON.parse(JSON.stringify(ch.competences||[])),
   seances:(ch.seances||[]).map(se=>toCahierSession(se,className,includeActivities))};
 }
 // Ajoute une copie et ne normalise jamais les anciens chapitres : leurs données restent intactes.
 async function appendChapter(sb,ch,className,{includeActivities=true,hidden=true}={}){
  if(!CLASS_CODES[className])throw new Error("Classe inconnue.");
  if(!UUID.test(String(ch?.id||"")))throw new Error("Chapitre modèle invalide.");
  const {data:row,error}=await sb.from("Cahier").select("id,contenu").eq("classe",className).maybeSingle();
  if(error)throw error;
  const old=row?.contenu??null;
  let parsed=typeof old==="string"?JSON.parse(old):old;
  if(parsed===null)parsed={chapitres:[]};
  if(Array.isArray(parsed))parsed={chapitres:parsed};
  if(!parsed||typeof parsed!=="object"||!Array.isArray(parsed.chapitres))throw new Error("Structure du cahier inconnue : aucun changement effectué.");
  if(parsed.chapitres.some(c=>c?.trame_ref===ch.id))return {status:"exists",className};
  const chapter=toCahierChapter(ch,className,includeActivities);chapter.archive=!!hidden;
  const next={...parsed,chapitres:[...parsed.chapitres,chapter]};
  if(row?.id!=null){
    const payload=typeof old==="string"?JSON.stringify(next):next;
    const {data,error}=await sb.rpc("svt_cahier_cas_v1",{p_id:row.id,p_original:old,p_nouveau:payload});
    if(error)throw error;
    if(!Array.isArray(data)||!data[0]?.cahier_id)throw new Error("Le cahier a changé entre-temps. Rien n’a été écrasé ; réessaie.");
  }else{
    const {data,error}=await sb.from("Cahier").insert({classe:className,contenu:next}).select("id").maybeSingle();
    if(error)throw error;
    if(!data?.id)throw new Error("Création du cahier refusée.");
  }
  return {status:"added",className,hidden:!!hidden};
 }
 async function read(sb,userId,niveau){
  if(!LEVELS.includes(niveau))throw new Error('Niveau inconnu.');
  const {data,error}=await sb.from('svt_trames').select('contenu,version,updated_at')
   .eq('owner_id',userId).eq('niveau',niveau).maybeSingle();
  if(error)throw error;
  return {data:normalize(data?.contenu),version:data?.version||0,exists:!!data};
 }
 async function save(sb,userId,niveau,content,version){
  if(!LEVELS.includes(niveau))throw new Error('Niveau inconnu.');
  const contenu=normalize(content);
  if(version===0){
   const {data,error}=await sb.from('svt_trames')
    .insert({owner_id:userId,niveau,contenu,version:1,updated_at:new Date().toISOString()})
    .select('version').maybeSingle();
   if(error)throw error;
   if(data?.version!==1)throw new Error('La trame n’a pas été enregistrée.');
   return 1;
  }
  const {data,error}=await sb.from('svt_trames')
   .update({contenu,version:version+1,updated_at:new Date().toISOString()})
   .eq('owner_id',userId).eq('niveau',niveau).eq('version',version)
   .select('version').maybeSingle();
  if(error)throw error;
  if(!data)throw new Error('La trame a été modifiée dans un autre onglet. Aucune donnée distante écrasée : recharge après avoir conservé tes modifications.');
  return data.version;
 }
 return {LEVELS,CLASS_CODES,DIGITAL_ACTIVITIES,getDigitalActivity,digitalFromUrl,digitalHtml,digitalOfBlock,digitalActivities,unavailableDigital,normalize,flatten,uid,levelForClass,findChapter,findSession,toCahierChapter,toCahierSession,read,save,escapeHtml,sanitizeRichHtml,plain,pdfUrl,appendChapter};
});
