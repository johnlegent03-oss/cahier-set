/* QCU mémorisation — module indépendant.
   Ne modifie pas evaluations.js ni le QCU historique.
   QR permanent = Eleves.id ; une attribution distincte est créée par sujet. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
  const client = () => window.sb || (typeof sb !== "undefined" ? sb : null);
  const localDateISO = () => {
    const d=new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  };
  function termForDate(value){
    if(typeof window.SVT_periodForDate==="function"){
      const p=window.SVT_periodForDate(value);
      return p==="year"?null:Number(p.slice(1));
    }
    const s=String(value||"").slice(0,10);
    const m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if(!m)return null;
    const month=Number(m[2]),day=Number(m[3]);
    if((month===9)||(month===10)||(month===11&&day<=20))return 1;
    if((month===11&&day>=21)||(month===12)||(month===1)||(month===2&&day<=12))return 2;
    if((month===2&&day>=13)||(month>=3&&month<=6))return 3;
    return null;
  }
  function termLabel(term){
    return term ? `Trimestre ${term}` : "hors période trimestrielle";
  }
  const levels = ["6e","5e","4e","3e"];
  const QCU_MIN=4,QCU_MAX=20;
  const qcuCount=()=>Number($("qmSubjectCount")?.value);
  const validCount=n=>Number.isInteger(n)&&n>=QCU_MIN&&n<=QCU_MAX;
  let questions = [];
  let sessionQuestionPool = [];
  let students = [];
  let permanentStudents = [];
  let subjects = [];
  let preparedSubjects = [];
  let qcuView = "management";
  let session = null;
  let qrPromise = null;
  let camera = null;
  let currentScan = null;
  let scanTimer = null;
  let scanBusy = false;
  let scanSaving=false,scanCandidate=null,scanGeneration=0;
  const scanSaved=new Set(),scanCompleted=new Set();
  let scanPanelAnchor=null,cameraStarting=false;
  let scanCanvas = null;
  let scanContext = null;
  let qrPreviewCanvas=null,qrPreviewContext=null,scanFrameNumber=0;
  function setScanStatus(message){
    const el=$("qmScanStatus");
    if(el&&el.textContent!==message)el.textContent=message;
  }
  let savedMemos = [];
  let editingMemoId = null;
  let assigningMemo = null;
  let qcuImportPreview = null;
function standardSeatPlan(ids=[]){
  const seats=Array.from({length:36},(_,i)=>i%9===4?"#":"");
  let n=0;for(let i=0;i<seats.length;i++)if(seats[i]!=="#"&&n<ids.length)seats[i]=String(ids[n++]);
  return {rows:4,cols:9,seats,template:"4-allee-4"};
}

function fixedAisle(plan,i){return plan?.template==="4-allee-4"&&i%9===4;}

function seatGridColumns(plan,min=88){return plan.template==="4-allee-4"?`repeat(4,minmax(${min}px,1fr)) minmax(25px,0.35fr) repeat(4,minmax(${min}px,1fr))`:`repeat(${plan.cols},minmax(${min}px,1fr))`;}

function seatKey(classe){return "svt-qcu-plan-v1:"+window.qcuMemoUserId+":"+classe;}

function normalizePlan(p,roster){
  if(!p||!Number.isInteger(p.rows)||!Number.isInteger(p.cols)||p.rows<1||p.rows>12||p.cols<1||p.cols>12||!Array.isArray(p.seats)||p.seats.length!==p.rows*p.cols)return null;
  const ids=new Set(roster.map(st=>String(st.id))),seen=new Set();
  const fixed=p.template==="4-allee-4"&&p.rows===4&&p.cols===9;
  return {rows:p.rows,cols:p.cols,...(fixed?{template:"4-allee-4"}:{}),seats:p.seats.map((v,i)=>{if(fixed&&i%9===4)return "#";if(v==="#")return "#";if(typeof v!=="string"||!ids.has(v)||seen.has(v))return "";seen.add(v);return v;})};
}

// Keep the legacy key intact: it is the original local backup.
function localSeatPlan(classe,roster,suffix=""){
  try{return normalizePlan(JSON.parse(localStorage.getItem(seatKey(classe)+suffix)||"null"),roster);}catch(e){return null;}
}
function cacheSeatPlan(classe,plan,suffix=":cloud"){
  try{localStorage.setItem(seatKey(classe)+suffix,JSON.stringify(plan));return true;}catch(e){return false;}
}
function clearSeatDraft(classe){
  try{localStorage.removeItem(seatKey(classe)+":draft");}catch(e){}
}
function seatError(e){return e?.message||String(e);}
async function migrateLocalSeatPlans(){
  const owner=window.qcuMemoUserId,prefix="svt-qcu-plan-v1:"+owner+":",rows=[];
  if(!owner)return;
  try{
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(!key?.startsWith(prefix)||key.endsWith(":cloud")||key.endsWith(":draft"))continue;
      const classe=key.slice(prefix.length),raw=JSON.parse(localStorage.getItem(key)||"null");
      if(!classe||!Array.isArray(raw?.seats))continue;
      const roster=raw.seats.filter(v=>typeof v==="string"&&v&&v!=="#").map(id=>({id}));
      const plan=normalizePlan(raw,roster);
      if(plan)rows.push({owner_id:owner,classe,plan});
    }
    // Never replace a plan that another computer has already saved.
    if(rows.length){
      const {error}=await client().from("qcu_seating_plans").upsert(rows,{onConflict:"owner_id,classe",ignoreDuplicates:true});
      if(error)throw error;
    }
  }catch(e){console.warn("Plans QCU : migration locale non terminée",seatError(e));}
}
async function readSeatPlan(classe,roster){
  const legacy=localSeatPlan(classe,roster),cached=localSeatPlan(classe,roster,":cloud"),owner=window.qcuMemoUserId;
  try{
    if(!owner)throw Error("Compte professeur non identifié.");
    const db=client();
    let result=await db.from("qcu_seating_plans").select("plan,updated_at").eq("owner_id",owner).eq("classe",classe).maybeSingle();
    if(result.error)throw result.error;
    if(!result.data&&legacy){
      const {error}=await db.from("qcu_seating_plans").upsert({owner_id:owner,classe,plan:legacy},{onConflict:"owner_id,classe",ignoreDuplicates:true});
      if(error)throw error;
      result=await db.from("qcu_seating_plans").select("plan,updated_at").eq("owner_id",owner).eq("classe",classe).maybeSingle();
      if(result.error)throw result.error;
      if(!result.data)throw Error("Migration non confirmée.");
    }
    const plan=result.data?normalizePlan(result.data.plan,roster):null;
    if(result.data&&!plan)throw Error("Plan distant invalide.");
    if(plan)cacheSeatPlan(classe,plan);
    return {plan,synced:true,message:plan?"Plan synchronisé avec Supabase.":"Aucun plan enregistré dans Supabase."};
  }catch(e){
    return {plan:cached||legacy,synced:false,message:"Supabase indisponible : "+seatError(e)+". "+(cached||legacy?"Copie locale de secours affichée.":"Aucune copie locale disponible.")};
  }
}
async function saveSeatPlan(classe,plan){
  const owner=window.qcuMemoUserId;
  const draftSaved=cacheSeatPlan(classe,plan,":draft");
  try{
    if(!owner)throw Error("Compte professeur non identifié.");
    const {data,error}=await client().from("qcu_seating_plans").upsert({owner_id:owner,classe,plan,updated_at:new Date().toISOString()},{onConflict:"owner_id,classe"}).select("plan").single();
    if(error)throw error;
    if(!data?.plan)throw Error("Enregistrement non confirmé.");
    cacheSeatPlan(classe,data.plan);
    clearSeatDraft(classe);
    return {synced:true,message:"Plan enregistré et synchronisé sur tous tes appareils."};
  }catch(e){
    return {synced:false,message:"Synchronisation impossible : "+seatError(e)+". "+(draftSaved?"Brouillon conservé dans ce navigateur ; clique à nouveau sur Enregistrer pour réessayer.":"Sauvegarde locale impossible : exporte le plan avant de fermer.")};
  }
}

function completePlan(p,roster){
  return !!p&&roster.every(st=>p.seats.includes(String(st.id)));
}

function seatEdges(p){
  const edges=[];
  for(let r=0;r<p.rows;r++)for(let c=0;c<p.cols;c++){
    const i=r*p.cols+c,a=p.seats[i];if(!a||a==="#")continue;
    for(const [dr,dc] of [[0,1],[1,0]]){const nr=r+dr,nc=c+dc;if(nr>=p.rows||nc>=p.cols)continue;const b=p.seats[nr*p.cols+nc];if(b&&b!=="#")edges.push([a,b]);}
  }
  return edges;
}

function seatRitualPicks(roster,sets,plan,history=new Map()){
  if(!completePlan(plan,roster))throw Error("Le plan de classe doit contenir tous les élèves.");
  return solveRitualPicks(roster,sets,history,seatEdges(plan));
}

async function openSeatEditor(){
  if($("qmSeatEditor"))return;
  const db=client(),{data,error}=await db.from("Eleves").select("classe").order("classe");
  if(error)return alert("Impossible de charger les classes : "+error.message);
  const classes=[...new Set((data||[]).map(x=>String(x.classe||"").trim()).filter(Boolean))];
  const d=document.createElement("dialog");d.id="qmSeatEditor";d.style.cssText="width:min(1050px,96vw);max-height:92vh;padding:20px;border:1px solid #bbb;border-radius:12px;background:white;color:#172033";
  d.innerHTML=`<h2 style="margin-top:0">Plans de classe</h2><p>Un plan réutilisable par classe. Choisis un élève puis clique sur une place ; clique sur deux places pour échanger leurs occupants. Une allée sépare les voisins.</p><label>Classe <select id="qmSeatClass"><option value="">Choisir</option>${classes.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("")}</select></label><div id="qmSeatBody"></div><p id="qmSeatMsg" aria-live="polite"></p><button id="qmSeatClose" type="button">Fermer</button>`;
  document.body.appendChild(d);d.showModal();
  let roster=[],plan=null,classe="",dirty=false,selected=null,place=null,loading=false,saving=false;
  const body=$("qmSeatBody"),msg=$("qmSeatMsg"),sel=$("qmSeatClass");
  const canLeave=()=>!loading&&!saving&&(!dirty||confirm("Le plan comporte des modifications non synchronisées. Fermer sans les envoyer à Supabase ?"));
  function redraw(){
    if(!plan)return;
    const names=new Map(roster.map(st=>[String(st.id),`${st.prenom||""} ${st.nom||""}`.trim()]));
    const unplaced=roster.filter(st=>!plan.seats.includes(String(st.id)));
    body.innerHTML=`<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin:12px 0"><button id="qmSeatStandard" type="button">Modèle salle : 4 + allée + 4</button><button id="qmSeatCustom" type="button" ${plan.template?"":"disabled"}>Disposition personnalisée</button><label>Rangées <input id="qmSeatRows" ${plan.template?"disabled":""} type="number" min="1" max="12" value="${plan.rows}" style="width:65px"></label><label>Colonnes <input id="qmSeatCols" ${plan.template?"disabled":""} type="number" min="1" max="12" value="${plan.cols}" style="width:65px"></label><button id="qmSeatResize" ${plan.template?"disabled":""}>Adapter la salle</button><button id="qmSeatFill">Placer les élèves restants</button><button id="qmSeatSave" class="primary">Enregistrer le plan</button></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0"><button id="qmSeatEmpty" ${selected===""?'aria-pressed="true"':""}>Libérer une place</button><button id="qmSeatAisle" ${selected==="#"?'aria-pressed="true"':""}>Créer une allée / neutraliser</button><button id="qmSeatSwap">Déplacer / échanger</button><button id="qmSeatExport">Exporter le plan</button><label>Importer <input id="qmSeatImport" type="file" accept=".json,application/json" style="max-width:200px"></label></div><p>${plan.template?"4 rangées · 32 places · allée centrale fixe. ":""}<strong>${roster.length-unplaced.length}/${roster.length} élèves placés.</strong> ${plan.template&&roster.length>32?"Effectif supérieur à 32 : passe en disposition personnalisée pour ajouter des places.":""} ${selected!==null?"Sélection : "+esc(selected==="#"?"allée":selected===""?"place vide":names.get(selected)||"") : place!==null?"Choisis la place de destination.":"Choisis un élève ou une place."}</p><div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">${roster.map(st=>{const id=String(st.id),placed=plan.seats.includes(id);return `<button data-seat-student="${esc(id)}" aria-pressed="${selected===id}" style="border:1px solid ${selected===id?"#1d4ed8":"#bbb"};background:${selected===id?"#dbeafe":placed?"#e8f1e8":"#fff4cf"};color:#172033">${esc(names.get(id))}${placed?" ✓":""}</button>`;}).join("")}</div><div style="text-align:center;background:#e2e8f0;border-radius:6px;padding:8px;margin:12px 0;font-weight:bold">TABLEAU / BUREAU</div><div style="overflow-x:auto"><div style="display:grid;grid-template-columns:${seatGridColumns(plan)};gap:7px;min-width:${plan.template?800:plan.cols*95}px">${plan.seats.map((v,i)=>`<button data-seat-index="${i}" ${fixedAisle(plan,i)?"disabled aria-label=\"Allée centrale\"":""} style="min-height:62px;padding:5px;white-space:normal;color:#172033;border:2px ${v==="#"?"dashed":"solid"} ${place===i?"#2563eb":"#cbd5e1"};background:${v==="#"?"#e2e8f0":v?"#e0f2fe":"#fff"}"><small>${fixedAisle(plan,i)?"":Math.floor(i/plan.cols)+1+"."+(plan.template&&i%9>4?i%9:i%plan.cols+1)}</small><div>${esc(v==="#"?"Allée":v?names.get(v):"Libre")}</div></button>`).join("")}</div></div>`;
    body.querySelectorAll("[data-seat-student]").forEach(b=>b.onclick=()=>{selected=b.dataset.seatStudent;place=null;redraw();});
    $("qmSeatEmpty").onclick=()=>{selected="";place=null;redraw();};
    $("qmSeatAisle").onclick=()=>{selected="#";place=null;redraw();};
    $("qmSeatSwap").onclick=()=>{selected=null;place=null;redraw();};
    body.querySelectorAll("[data-seat-index]").forEach(b=>b.onclick=()=>{
      const i=Number(b.dataset.seatIndex);
      if(fixedAisle(plan,i))return;
      if(selected!==null){
        const old=plan.seats.indexOf(selected);
        if(selected&&selected!=="#"&&old>=0&&old!==i)plan.seats[old]=plan.seats[i]==="#"?"":plan.seats[i];
        plan.seats[i]=selected;selected=null;place=null;dirty=true;
      }else if(place===null){place=i;}else{[plan.seats[place],plan.seats[i]]=[plan.seats[i],plan.seats[place]];place=null;dirty=true;}
      redraw();
    });
    $("qmSeatStandard").onclick=()=>{
      if(plan.template==="4-allee-4")return;
      const ids=plan.seats.filter(v=>v&&v!=="#");
      if(ids.length&&!confirm("Appliquer le modèle 4 + allée + 4 ? Les élèves déjà placés seront conservés dans leur ordre de lecture, dans la limite de 32 places."))return;
      plan=standardSeatPlan(ids);selected=null;place=null;dirty=true;redraw();
    };
    $("qmSeatCustom").onclick=()=>{if(!plan.template)return;delete plan.template;selected=null;place=null;dirty=true;redraw();};
    $("qmSeatResize").onclick=()=>{
      if(plan.template)return;
      const rows=Number($("qmSeatRows").value),cols=Number($("qmSeatCols").value);
      if(!Number.isInteger(rows)||!Number.isInteger(cols)||rows<1||cols<1||rows>12||cols>12)return alert("Choisis entre 1 et 12 rangées et colonnes.");
      const next=Array(rows*cols).fill("");
      for(let r=0;r<Math.min(rows,plan.rows);r++)for(let c=0;c<Math.min(cols,plan.cols);c++)next[r*cols+c]=plan.seats[r*plan.cols+c];
      if(plan.seats.some(v=>v&&v!=="#"&&!next.includes(v))&&!confirm("Certains élèves seront replacés dans la liste des élèves non placés. Continuer ?"))return;
      plan={rows,cols,seats:next};place=null;dirty=true;redraw();
    };
    $("qmSeatFill").onclick=()=>{for(const st of unplaced){const i=plan.seats.indexOf("");if(i<0)break;plan.seats[i]=String(st.id);}dirty=true;redraw();};
    $("qmSeatSave").onclick=async()=>{
      if(saving||loading)return;
      saving=true;sel.disabled=true;body.querySelectorAll("button,input").forEach(el=>el.disabled=true);
      msg.textContent="Synchronisation avec Supabase…";
      try{
        const result=await saveSeatPlan(classe,plan);
        dirty=!result.synced;
        msg.textContent=result.message+(result.synced&&!completePlan(plan,roster)?" Certains élèves restent à placer.":"");
      }finally{saving=false;sel.disabled=false;redraw();}
    };
    $("qmSeatExport").onclick=()=>{
      const url=URL.createObjectURL(new Blob([JSON.stringify({classe,plan},null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="plan-classe-"+classe.replace(/[^a-z0-9_-]/gi,"_")+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
    $("qmSeatImport").onchange=async e=>{
      const file=e.target.files?.[0];if(!file)return;
      try{const raw=JSON.parse(await file.text());if(raw.classe!==classe)throw Error("Ce fichier correspond à une autre classe.");const next=normalizePlan(raw.plan,roster);if(!next)throw Error("Format de plan invalide.");if(!canLeave())return;plan=next;dirty=true;selected=null;place=null;redraw();msg.textContent="Plan importé. Enregistre-le pour le réutiliser.";}catch(err){msg.textContent="Import impossible : "+err.message;}
    };
  }
  sel.onchange=async()=>{
    if(!canLeave()){sel.value=classe;return;}
    const next=sel.value;loading=true;sel.disabled=true;body.innerHTML="";msg.textContent="Chargement…";dirty=false;selected=null;place=null;plan=null;classe=next;
    if(!next){sel.disabled=false;loading=false;msg.textContent="";return;}
    try{
      const {data,error}=await db.from("Eleves").select("id,nom,prenom,classe").eq("classe",next).order("nom").order("prenom");
      if(error)throw error;if(!d.isConnected)return;
      roster=data||[];const result=await readSeatPlan(next,roster);
      if(!d.isConnected)return;
      const draft=localSeatPlan(next,roster,":draft");
      plan=draft||result.plan||standardSeatPlan();dirty=!!draft;redraw();
      msg.textContent=draft?"Brouillon local non synchronisé récupéré. Enregistre-le pour le transférer à Supabase. "+result.message:result.message;
    }catch(e){msg.textContent="Chargement impossible : "+e.message;}finally{loading=false;sel.disabled=false;}
  };
  $("qmSeatClose").onclick=()=>{if(canLeave())d.close();};
  d.addEventListener("cancel",e=>{if(!canLeave())e.preventDefault();});
  d.addEventListener("close",()=>d.remove(),{once:true});
  const initial=document.querySelector("#qmClassChoices input:checked")?.value||$("qmCorrectionClass")?.value||$("qmPermanentClass")?.value||"";
  if(classes.includes(initial)){sel.value=initial;sel.onchange();}
}

function seatProjection(plan,rows,students,subjects,colors){
  const map=new Map(students.map(st=>[String(st.id),st])),attrs=new Map(rows.map(a=>[String(a.eleve_id),a]));
  return `<p style="text-align:center;background:#e2e8f0;padding:7px;border-radius:5px;font-weight:bold">TABLEAU / BUREAU</p><div style="overflow-x:auto"><div style="display:grid;grid-template-columns:${seatGridColumns(plan,75)};gap:7px">${plan.seats.map(id=>{
    const st=map.get(id),a=attrs.get(id),i=subjects.findIndex(sub=>String(sub.id)===String(a?.sujet_id));
    if(!st||!a||a.statut==="absent"||i<0)return id==="#"?`<div aria-label="Allée" style="min-height:48px"></div>`:`<div style="min-height:48px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:7px"></div>`;
    return `<div style="text-align:center;padding:5px;background:${colors[i%colors.length]};border-radius:7px;color:#172033"><strong style="font-size:clamp(19px,3vw,38px)">Sujet ${esc(subjects[i].code)}</strong><div style="font-size:clamp(12px,1.4vw,21px)">${esc(st.prenom)} ${esc(st.nom)}</div></div>`;
  }).join("")}</div></div>`;
}

// A subject is identified by its five questions, not its session-specific ID/code/order.
function ritualSubjectKeys(set){
  if(set.length!==5)return [];
  const keys=[];
  if(set.every(q=>q.id!=null&&String(q.id)!==""))
    keys.push("ids:"+JSON.stringify(set.map(q=>String(q.id)).sort()));
  const texts=set.map(q=>String(q.question_text||"").normalize("NFC").trim().replace(/\s+/g," ").toLowerCase());
  if(texts.every(Boolean))keys.push("texts:"+JSON.stringify(texts.sort()));
  return keys;
}
function ritualPicks(roster,sets,history=new Map()){
  return solveRitualPicks(roster,sets,history,[]);
}
function solveRitualPicks(roster,sets,history,edges){
  const ids=roster.map(st=>String(st.id)),n=sets.length;
  if(!n)throw Error("Aucun sujet disponible.");
  const keys=sets.map(ritualSubjectKeys);
  const neighbors=new Map(ids.map(id=>[id,[]]));
  for(const [a,b] of edges){if(neighbors.has(a)&&neighbors.has(b)){neighbors.get(a).push(b);neighbors.get(b).push(a);}}
  const same=keys.map((k,i)=>keys.map((other,j)=>i===j||k.some(x=>other.includes(x))));
  const choices=new Map(ids.map(id=>{
    const seen=history.get(id)||new Map();
    return [id,shuffle(Array.from({length:n},(_,i)=>i)).filter(i=>!keys[i].some(k=>seen.subjectKeys?.has(k))).map(i=>({i,score:sets[i].reduce((sum,q)=>sum+(seen.get(String(q.id))||0),0)}))];
  }));
  const exhausted=ids.filter(id=>!choices.get(id).length).length;
  if(exhausted)throw Error(exhausted+" élève(s) ont déjà rencontré tous les sujets proposés. Génère d’autres sujets ou enrichis la banque.");
  const min=Math.floor(ids.length/n),max=Math.ceil(ids.length/n);
  // First try balanced quotas; relax only balance, never novelty or adjacency.
  function search(balanced,protectLast){
    const out=new Map(),used=Array(n).fill(0);
    let nodes=0;
    // Quand il reste deux sujets, réserver aussi une dernière séance sans voisins identiques.
    const last=(id,i)=>choices.get(id).find(x=>x.i!==i).i;
    const available=id=>choices.get(id).filter(({i})=>(!balanced||used[i]<max)&&!neighbors.get(id).some(z=>{
      if(!out.has(z))return false;
      const j=out.get(z);
      return same[i][j]||(protectLast&&choices.get(id).length===2&&choices.get(z).length===2&&same[last(id,i)][last(z,j)]);
    }));
    function visit(){
      if(++nodes>25000)return false;
      const left=ids.length-out.size;
      if(balanced&&used.reduce((sum,c)=>sum+Math.max(0,min-c),0)>left)return false;
      if(!left)return true;
      let id=null,options=null;
      for(const x of ids)if(!out.has(x)){
        const list=available(x);
        if(!list.length)return false;
        if(!options||list.length<options.length||(list.length===options.length&&neighbors.get(x).length>neighbors.get(id).length)){id=x;options=list;}
      }
      const next=history.get(id)?.lastCode%n;
      options.sort((a,b)=>Number(b.i===next)-Number(a.i===next)||a.score-b.score||used[a.i]-used[b.i]);
      for(const {i} of options){
        out.set(id,i);used[i]++;
        if(visit())return true;
        out.delete(id);used[i]--;
        if(nodes>25000)break;
      }
      return false;
    }
    return visit()?out:null;
  }
  const picks=search(true,true)||search(false,true)||search(false,false);
  if(!picks)throw Error("Aucune répartition sans sujet déjà rencontré ni voisin identique trouvée. Génère d’autres sujets ou augmente leur nombre.");
  return picks;
}

// Les anciennes séances n'ont pas de clé étrangère vers le mémo.
function memoTitle(s){
  return (s.titre||"Mémorisation").trim().replace(/(?:\s+[–—-]\s*rituel)+$/iu,"").normalize("NFC");
}
function memoScope(s){
  const year=Number(s.date_qcu.slice(0,4))-(Number(s.date_qcu.slice(5,7))<9?1:0);
  return JSON.stringify([year,s.niveau,memoTitle(s)]);
}
function memoSignature(subs,qs){
  const parts=[...subs].sort((a,b)=>Number(a.code)-Number(b.code)).map(sub=>{
    const rows=qs.filter(q=>String(q.sujet_id)===String(sub.id)).sort((a,b)=>a.position-b.position);
    if(rows.length!==5||rows.some(q=>!q.question_id&&!q.question_text_snapshot))return null;
    return [String(sub.code),rows.map(q=>q.question_id||q.question_text_snapshot)];
  });
  return parts.length&&parts.every(Boolean)?JSON.stringify(parts):null;
}
async function ritualHistory(classe,date,source=null,signature=null){
  const db=client(),user=window.qcuMemoUserId,history=new Map();
  const sessions=[];
  for(let offset=0;;offset+=500){
    const {data:ses,error:se}=await db.from("qcu_sessions").select("id,titre,niveau,date_qcu").eq("created_by",user).eq("classe",classe).lte("date_qcu",source?"9999-12-31":date).order("date_qcu").order("id").range(offset,offset+499);
    if(se)throw se;sessions.push(...(ses||[]));if(!ses||ses.length<500)break;
  }
  for(const x of sessions){
    if(source&&memoScope(source)!==memoScope(x))continue;
    let subs;
    if(source){
      const res=await db.from("qcu_sujets").select("id,code").eq("session_id",x.id);
      if(res.error)throw res.error;
      subs=res.data||[];
      if(!subs.length)continue;
    }
    const {data:all,error:ae}=await db.from("qcu_attributions").select("eleve_id,sujet_id,statut").eq("session_id",x.id);
    if(ae)throw ae;if(!all?.length)continue;
    const counts=new Map();
    for(const a of all){const k=String(a.eleve_id);counts.set(k,(counts.get(k)||0)+1);}
    // A single assigned subject also counts if its paper has not yet been scanned.
    // Old multi-subject sessions only count corrected work, never absences.
    const attrs=all.filter(a=>a.statut==="corrige"||(a.statut==="attribue"&&counts.get(String(a.eleve_id))===1));
    if(!attrs.length)continue;
    const {data:qs,error:qe}=await db.from("qcu_sujet_questions").select("sujet_id,question_id,question_text_snapshot,position").in("sujet_id",subs?subs.map(s=>s.id):[...new Set(attrs.map(a=>a.sujet_id))]);
    if(qe)throw qe;
    if(source&&memoSignature(subs,qs||[])!==signature)continue;
    const bySubject=new Map();
    for(const q of qs||[]){const k=String(q.sujet_id);if(!bySubject.has(k))bySubject.set(k,[]);bySubject.get(k).push({id:q.question_id,question_text:q.question_text_snapshot});}
    for(const a of attrs){
      const k=String(a.eleve_id);
      if(!history.has(k)){const seen=new Map();seen.subjectKeys=new Set();history.set(k,seen);}
      const seen=history.get(k),set=bySubject.get(String(a.sujet_id))||[];
      if(subs)seen.lastCode=Number(subs.find(s=>String(s.id)===String(a.sujet_id))?.code);
      for(const key of ritualSubjectKeys(set))seen.subjectKeys.add(key);
      for(const q of set)if(q.id!=null){const id=String(q.id);seen.set(id,(seen.get(id)||0)+1);}
    }
  }
  return history;
}

function uniqueRitual(rows,roster,subs){
  const counts=new Map(),valid=new Set(subs.map(s=>String(s.id)));
  for(const a of rows){if(!valid.has(String(a.sujet_id)))return false;const k=String(a.eleve_id);counts.set(k,(counts.get(k)||0)+1);}
  return subs.length>=4&&counts.size>0&&[...counts.values()].every(n=>n===1);
}

async function ritualRows(){
  const sid=session?.id;if(!sid)return [];
  const {data,error}=await client().from("qcu_attributions").select("id,eleve_id,sujet_id,statut").eq("session_id",sid);
  if(error)throw error;if(session?.id!==sid)throw Error("La session a changé.");return data||[];
}

function clearRitual(){
  if($("qmContinueMemo"))$("qmContinueMemo").hidden=true;
  $("qmRitualProjection")?.close();
  if($("qmRitualButton")){$("qmRitualButton").disabled=true;$("qmRitualButton").title="Sélectionne une classe puis une mémorisation.";}
  if(session)session.ritual=false;
  stopCamera();currentScan=null;resetScanTracking();
  if($("qmReview"))$("qmReview").innerHTML="";
  if($("qmSubjectRoster"))$("qmSubjectRoster").innerHTML="";
}

async function renderRitualRoster(){
  const sid=session?.id,host=$("qmSubjectRoster");if(!host||!session?.ritual)return;
  try{
    const rows=await ritualRows(),map=new Map(rows.map(a=>[String(a.eleve_id),a]));if(session?.id!==sid)return;
    host.innerHTML=`<h4>Attributions du rituel · ${rows.filter(a=>a.statut==="corrige").length} corrigée(s)</h4><p class="muted">Le QR identifie le sujet. Tu peux modifier les attributions avant le scan.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:6px">${students.map(st=>{
      const a=map.get(String(st.id));if(!a)return `<div style="padding:8px;border:1px solid #ddd;border-radius:8px"><strong>${esc(st.prenom)} ${esc(st.nom)}</strong><p>Non attribué à cette session.</p></div>`;
      return `<div style="border:1px solid #ddd;border-radius:8px;padding:8px"><strong>${esc(st.prenom)} ${esc(st.nom)}</strong><select aria-label="Sujet" data-ritual-sub="${esc(a.id)}" ${a.statut!=="attribue"||camera||currentScan?"disabled":""}>${subjects.map(sub=>`<option value="${esc(sub.id)}" ${String(sub.id)===String(a.sujet_id)?"selected":""}>Sujet ${esc(sub.code)}</option>`).join("")}</select><select aria-label="Présence" data-ritual-status="${esc(a.id)}" ${a.statut==="corrige"||camera||currentScan?"disabled":""}><option value="attribue" ${a.statut==="attribue"?"selected":""}>Présent</option><option value="absent" ${a.statut==="absent"?"selected":""}>Absent</option>${a.statut==="corrige"?'<option value="corrige" selected>Corrigé</option>':""}</select>${paperButton(a)}</div>`;
    }).join("")}</div>`;
    bindPaperRoster(host,rows);
    const edit=async(id,patch)=>{
      const a=rows.find(x=>String(x.id)===id);if(!a||session?.id!==sid||camera||currentScan||a.statut==="corrige")return;
      try{
        const {data:ans,error:ae}=await client().from("qcu_reponses").select("attribution_id").eq("attribution_id",id).limit(1);
        if(ae)throw ae;if(ans?.length)throw Error("Des réponses existent déjà.");
        const {data,error}=await client().from("qcu_attributions").update(patch).eq("id",id).eq("session_id",sid).eq("statut",a.statut).select("id").maybeSingle();
        if(error||!data)throw Error(error?.message||"Attribution modifiée entre-temps.");
      }catch(e){alert("Modification impossible : "+e.message);}
      await renderRitualRoster();
    };
    host.querySelectorAll("[data-ritual-sub]").forEach(el=>el.onchange=()=>edit(el.dataset.ritualSub,{sujet_id:el.value}));
    host.querySelectorAll("[data-ritual-status]").forEach(el=>el.onchange=()=>edit(el.dataset.ritualStatus,{statut:el.value}));
  }catch(e){host.textContent="Impossible de charger les attributions : "+e.message;}
}

function ritualSnapshot(subs,questions){
  return subs.map(sub=>{
    const list=questions.filter(q=>String(q.sujet_id)===String(sub.id)).sort((a,b)=>a.position-b.position);
    if(list.length!==5||list.some((q,i)=>Number(q.position)!==i+1||!q.question_text_snapshot||!q.options_snapshot||!["A","B","C","D"].includes(String(q.correct_option_snapshot).toUpperCase())))throw Error("Le sujet "+sub.code+" ne contient pas cinq questions et corrigés valides. Regénère les sujets depuis la banque.");
    return list.map(q=>({id:q.question_id||null,chapitre:q.chapitre_snapshot,question_text:q.question_text_snapshot,options:q.options_snapshot,correct_option:String(q.correct_option_snapshot).toUpperCase()}));
  });
}


// Préparer une rotation complète avant d'écrire la première séance.
function planRotation(roster,n,seen,edges,count){
  const ids=roster.map(s=>String(s.id)),codes=Array.from({length:n},(_,i)=>i);
  const neighbors=new Map(ids.map(id=>[id,[]]));
  for(const [a,b] of edges)if(neighbors.has(a)&&neighbors.has(b)){neighbors.get(a).push(b);neighbors.get(b).push(a);}
  const left=id=>codes.filter(i=>!seen.get(id)?.has(i));
  if(!count)return [];
  if(ids.every(id=>left(id).length===n)){
    const first=solveRitualPicks(roster,codes.map(()=>[]),new Map(),edges);
    return Array.from({length:count},(_,d)=>new Map(ids.map(id=>[id,(first.get(id)+d)%n])));
  }
  // Couplage entre sujets et dates pour chaque élève, avec plusieurs ordres de placement.
  let best=null,loss=Infinity;
  for(let trial=0;trial<32;trial++){
    const days=Array.from({length:count},()=>new Map()),loads=days.map(()=>codes.map(()=>0));
    const order=shuffle(ids).sort((a,b)=>left(a).length-left(b).length||neighbors.get(b).length-neighbors.get(a).length);
    let ok=true;
    for(const id of order){
      const available=shuffle(left(id)),placed=new Map();
      const options=days.map((day,d)=>available.filter(i=>!neighbors.get(id).some(z=>day.get(z)===i)).sort((a,b)=>loads[d][a]-loads[d][b]));
      function match(d,visited){
        for(const i of [...options[d]].sort((a,b)=>Number(placed.has(a))-Number(placed.has(b)))){
          if(visited.has(i))continue;
          visited.add(i);
          if(!placed.has(i)||match(placed.get(i),visited)){placed.set(i,d);return true;}
        }
        return false;
      }
      for(let d=0;d<count&&placed.size<available.length;d++)match(d,new Set());
      if(placed.size<Math.min(count,available.length)){ok=false;break;}
      for(const [i,d] of placed){days[d].set(id,i);loads[d][i]++;}
    }
    if(!ok||days.some(day=>!day.size))continue;
    // Échanger deux dates d'un même élève seulement si cela améliore les effectifs.
    for(const id of order)for(let a=0;a<count;a++)for(let b=a+1;b<count;b++){
      const i=days[a].get(id),j=days[b].get(id);
      if(i==null||j==null||loads[a][i]+loads[b][j]<=loads[a][j]+loads[b][i]+2)continue;
      if(neighbors.get(id).some(z=>days[a].get(z)===j||days[b].get(z)===i))continue;
      days[a].set(id,j);days[b].set(id,i);
      loads[a][i]--;loads[b][j]--;loads[a][j]++;loads[b][i]++;
    }
    const cost=loads.flat().reduce((s,k)=>s+k*k,0);
    if(cost<loss){best=days;loss=cost;}
    if(loads.every(row=>Math.max(...row)-Math.min(...row)<=1))break;
  }
  if(!best)throw Error("Aucune rotation complète trouvée avec cette répartition. Modifie le plan ou décoche la séparation des voisins.");
  return best;
}
const planDate=d=>new Date(d+"T12:00:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
function distributionHtml(model,days,bySubject=false){
  const {roster,classe,title,n}=model,cols=n<=8?2:n<=15?3:4;
  const ordered=[...days].sort((a,b)=>a.date.localeCompare(b.date)||a.number-b.number);
  const label=(day,i,list)=>`<section><h2>Sujet ${i+1}<small>× ${list.length}</small></h2><span class="qcu-label-meta">${esc(classe)} · ${esc(new Date(day.date+"T12:00:00").toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric"}))}</span>${list.map(st=>`<div><i></i>${esc(st.prenom)} ${esc(st.nom)}</div>`).join("")}</section>`;
  const pages=bySubject?Array.from({length:n},(_,i)=>`<article class="qcu-subject-page" data-cols="${cols}"><header><span>RITUEL QCU · ${esc(classe)}</span><span>${esc(title)}</span></header>
    <h1>Sujet ${i+1} · Listes par date</h1><p>Découpe et empile les listes dans l’ordre des dates, la première au-dessus.</p>
    <main>${ordered.map(day=>label(day,i,roster.filter(st=>day.picks.get(String(st.id))===i))).join("")}</main></article>`).join(""):days.map(day=>{
    const groups=Array.from({length:n},(_,i)=>roster.filter(st=>day.picks.get(String(st.id))===i));
    return `<article><header><span>RITUEL QCU · ${esc(classe)}</span><span>${esc(title)} · ${day.number>n?"Rattrapage "+(day.number-n):"Séance "+day.number+"/"+n}</span></header>
    <h1>${esc(planDate(day.date))}</h1><p>Coche chaque élève servi. Rends au professeur les sujets non distribués.</p>
    <main>${groups.map((list,i)=>label(day,i,list)).join("")}</main>
    <footer><b>${groups.flat().length} exemplaires à distribuer</b><span>Référent(e) _______________________</span></footer></article>`;
  }).join("");
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Distribution · ${esc(classe)} · ${esc(title)}</title>
  <style>@page{size:A4 portrait;margin:11mm}*{box-sizing:border-box}body{margin:0;color:#163d34;font:12pt Arial,sans-serif}
  article{break-after:page}article:last-child{break-after:auto}header,footer,h2{display:flex;align-items:center;justify-content:space-between;gap:6px}
  header{border-top:5px solid #185342;padding-top:4mm;font-weight:bold}h1{font-size:23pt;margin:5mm 0 2mm}h1:first-letter{text-transform:uppercase}
  p{margin:2mm 0 6mm}main{display:grid;grid-template-columns:repeat(${cols},1fr);gap:3mm}
  section{border:1px solid #8aaba0;border-radius:3mm;overflow:hidden;break-inside:avoid}
  .qcu-subject-page main{grid-auto-rows:1fr}
  h2{margin:0;padding:2mm 3mm;font-size:13pt;background:#e8f3ec;border-bottom:1px solid #8aaba0}small{font-size:10pt}
  .qcu-label-meta{display:block;padding:1mm 3mm;border-bottom:1px solid #d5e0dc;font-size:10pt;font-weight:bold;color:#163d34;line-height:1.15}
  div{display:flex;gap:2mm;align-items:center;padding:1.55mm 3mm;color:#162721;font-size:${n>8?10:12}pt;overflow-wrap:anywhere}
  i{border:1px solid #52675d;flex:0 0 3.5mm;height:3.5mm}footer{margin-top:5mm;border-top:1px solid;padding-top:3mm;font-size:10pt}
  @media screen{body{max-width:188mm;margin:10mm auto}article{margin-bottom:20mm}}</style><body>${pages}</body></html>`;
}
function printDistribution(model,days,bySubject=false){
  const w=window.open("","_blank");
  if(!w)throw Error("Autorise les fenêtres pour imprimer les listes.");
  w.document.write(distributionHtml(model,days,bySubject));w.document.close();
  // Une pile par sujet, avec des étiquettes de même hauteur et sans coupure entre deux pages.
  if(bySubject)for(const page of w.document.querySelectorAll(".qcu-subject-page")){
    page.style.width="187mm";
    const grid=page.querySelector("main"),cards=[...grid.children];
    if(!cards.length)continue;
    const height=Math.ceil(Math.max(...cards.map(card=>card.getBoundingClientRect().height)));
    const gap=parseFloat(w.getComputedStyle(grid).rowGap)||0;
    const overhead=page.offsetHeight-grid.offsetHeight;
    const rows=Math.max(1,Math.floor((1010-overhead+gap)/(height+gap)));
    const perPage=rows*Number(page.dataset.cols);
    for(const card of cards)card.style.minHeight=height+"px";
    let last=page;
    for(let i=perPage;i<cards.length;i+=perPage){
      const continuation=page.cloneNode(true);
      continuation.querySelector("main").replaceChildren(...cards.slice(i,i+perPage));
      last.after(continuation);last=continuation;
    }
  }
  for(const page of w.document.querySelectorAll("article")){
    page.style.width="187mm";
    if(page.offsetHeight>1020)page.style.zoom=String(1010/page.offsetHeight);
  }
  w.focus();w.print();
}
async function planData(query){
  const {data,error}=await query;if(error)throw error;return data||[];
}
async function planSnapshot(classe,source){
  const db=client(),owner=window.qcuMemoUserId,today=localDateISO();
  const [roster,sessions,calendar]=await Promise.all([
    planData(db.from("Eleves").select("id,nom,prenom").eq("classe",classe).order("nom").order("prenom")),
    planData(db.from("qcu_sessions").select("id,titre,niveau,date_qcu,chapitres").eq("created_by",owner).eq("classe",classe).order("date_qcu")),
    db.from("planning_session_occurrences").select("session_date,status").eq("owner_id",owner).eq("class_name",classe).gte("session_date",today).eq("status","planned").order("session_date")
  ]);
  if(!roster.length)throw Error("Classe vide.");
  const seat=await readSeatPlan(classe,roster),title=memoTitle(source),days=[],seen=new Map(),occupied=new Set();
  let sets=source.contenu,signature;
  if(sets){
    if(!validMemoContent(sets))throw Error("Sujets incomplets.");
    signature=JSON.stringify(sets.map((set,i)=>[String(i+1),set.map(q=>q.id||q.question_text)]));
  }
  const candidates=sessions.filter(s=>memoScope(s)===memoScope(source));
  const records=[];
  for(const s of candidates){
    const subs=(await planData(db.from("qcu_sujets").select("id,code").eq("session_id",s.id))).sort((a,b)=>a.code-b.code);
    if(!subs.length)continue;
    const qs=await planData(db.from("qcu_sujet_questions").select("sujet_id,question_id,chapitre_snapshot,position,question_text_snapshot,options_snapshot,correct_option_snapshot").in("sujet_id",subs.map(x=>x.id)));
    const sig=memoSignature(subs,qs);
    if(s.id===source.id&&!sets){sets=ritualSnapshot(subs,qs);signature=sig;}
    records.push({s,subs,sig});
  }
  if(!signature||!validMemoContent(sets))throw Error("Mémo introuvable ou incomplet.");
  const n=sets.length;
  const keys=new Set();
  for(const set of sets)for(const key of ritualSubjectKeys(set)){
    if(keys.has(key))throw Error("Deux sujets reprennent les mêmes cinq questions. Vérifie le mémo avant de le programmer.");
    keys.add(key);
  }
  for(const {s,subs,sig} of records){
    if(sig!==signature)continue;
    const attrs=await planData(db.from("qcu_attributions").select("eleve_id,sujet_id,statut").eq("session_id",s.id));
    const single=uniqueRitual(attrs,roster,subs),picks=new Map();
    for(const a of attrs){
      const id=String(a.eleve_id),i=subs.findIndex(sub=>sub.id===a.sujet_id);
      if(i<0)throw Error("Sujet inconnu dans les attributions.");
      if(single)picks.set(id,i);
      if(a.statut==="corrige"||single&&a.statut==="attribue"){
        if(!seen.has(id))seen.set(id,new Set());
        seen.get(id).add(i);
      }
    }
    if(single){
      occupied.add(s.date_qcu);
      days.push({date:s.date_qcu,id:s.id,picks,number:days.length+1,done:attrs.filter(a=>a.statut==="corrige").length,abs:attrs.filter(a=>a.statut==="absent").length});
    }
  }
  const remaining=Math.max(...roster.map(st=>n-(seen.get(String(st.id))?.size||0)));
  const count=Math.min(remaining,Math.max(1,n-days.length));
  const last=days.at(-1)?.date||"";
  const dates=[...new Set((calendar.data||[]).map(o=>o.session_date).filter(d=>d>last&&termForDate(d)&&memoScope({...source,date_qcu:d})===memoScope(source)))];
  const stamp=JSON.stringify([dates,roster,days.map(d=>[d.id,d.date,[...d.picks].sort(),d.done,d.abs]),[...seen].map(([id,v])=>[id,[...v].sort()]).sort(),seat.plan,signature]);
  return {source,title,classe,roster,n,sets,days,seen,seat,dates,count,remaining,occupied,stamp};
}

function initPlanner(){
  const classes=$("qmPlanClass"),select=$("qmPlanMemo"),host=$("qmPlanBody"),msg=$("qmPlanMsg"),field=$("qmPlanField");
  const owner=window.qcuMemoUserId,db=client();
  let sources=[],model,preview=[];
  classes.innerHTML=$("qmCorrectionClass").innerHTML;
  async function busy(fn){
    if(field.disabled)return;
    field.disabled=true;msg.textContent="Chargement…";
    try{await fn();if(msg.textContent==="Chargement…")msg.textContent="";}
    catch(e){msg.textContent=e.message||String(e);}
    finally{field.disabled=false;}
  }
  classes.onchange=()=>busy(async()=>{
    const c=classes.value;host.innerHTML="";model=null;select.innerHTML='<option value="">Choisir un mémo</option>';
    if(!c)return;
    const rows=await planData(db.from("qcu_sessions").select("id,titre,niveau,date_qcu,chapitres").eq("created_by",owner).eq("classe",c).order("date_qcu",{ascending:false}));
    const bank=await planData(db.from("qcu_memos").select("id,nom,niveau,chapitres,contenu").eq("created_by",owner).eq("niveau",quickLevel(c)).order("updated_at",{ascending:false}));
    sources=[...rows,...bank.map(m=>({...m,titre:m.nom,date_qcu:localDateISO()}))];
    select.innerHTML+=sources.map((s,i)=>`<option value="${i}">${esc(s.titre)} · ${s.contenu?"Banque":esc(s.date_qcu)}</option>`).join("");
    msg.textContent="Choisis le mémo d’origine ou l’une de ses séances. Les dates déjà attribuées seront conservées.";
  });
  async function reload(){
    preview=[];host.innerHTML="";model=null;
    if(!select.value){msg.textContent="Sélectionne un mémo.";return;}
    model=await planSnapshot(classes.value,sources[Number(select.value)]);
    render();
  }
  select.onchange=()=>busy(reload);
  $("qmPlanRefresh").onclick=()=>busy(reload);
  function render(){
    const {title,days,n,seat,roster,count,remaining,dates}=model;
    const hasPlan=completePlan(seat.plan,roster);
    host.innerHTML=`<h3>${esc(title)} · ${n} sujets · ${roster.length} élèves</h3>
      ${days.length?`<button type="button" data-print="all">Imprimer toutes les listes par sujet</button>
      ${days.map((d,i)=>`<div class="qmpLine"><b>${d.number>n?"Rattrapage":d.number+"/"+n} · ${esc(planDate(d.date))}</b>
      <span>${d.done||d.abs?d.done+" corrigé(s) · "+d.abs+" absent(s)":d.date<localDateISO()?"À vérifier":"Programmée"}</span>
      <button type="button" data-print="${i}">Imprimer</button>
      ${!d.done&&!d.abs&&d.date>=localDateISO()?`<button type="button" data-edit="${i}">Modifier la date</button>`:""}</div>`).join("")}`:""}
      ${!count?"<p>Tous les sujets sont attribués. Signale les absences dans les résultats puis actualise pour préparer le rattrapage.</p>":`
      <h3>${days.length>=n?"Rattrapage facultatif":"Séances à préparer"}</h3>
      <p>${dates.length?"Dates proposées d’après les cours du planning. Vérifie les vacances, sorties et changements de cours.":"Aucun cours disponible dans le planning. Indique les dates ci-dessous."} ${remaining>count?"Les sujets restant à faire pourront être repris en rattrapage.":""}</p>
      <label><input style="width:auto" type="checkbox" id="qmPlanSeats" ${hasPlan?"checked":"disabled"}> Séparer les voisins · ${hasPlan?(seat.synced?"plan synchronisé":"copie locale à vérifier"):"plan absent ou incomplet"}</label>
      ${Array.from({length:count},(_,i)=>`<div class="qmpLine"><label>${days.length>=n?"Rattrapage":"Séance "+(days.length+i+1)+"/"+n} <input type="date" data-day="${i}" value="${dates[i]||""}" min="${localDateISO()}"></label><span>${dates[i]?"Planning":"Date à préciser"}</span></div>`).join("")}
      <button type="button" data-generate>Préparer les attributions</button><div id="qmPlanPreview"></div>`}`;
  }
  function checkDate(date){
    if(!date||!termForDate(date)||date<localDateISO()||memoScope({...model.source,date_qcu:date})!==memoScope(model.source))throw Error("Choisis des dates valides de cette année scolaire, à partir d’aujourd’hui.");
    if(model.occupied.has(date))throw Error("Cette date est déjà prise pour ce mémo.");
  }
  host.oninput=()=>{preview=[];if($("qmPlanPreview"))$("qmPlanPreview").innerHTML="";};
  host.onclick=ev=>{
    const button=ev.target.closest("button");if(!button||!model)return;
    const a=button.dataset,{days,n,roster,classe,sets,source,seat,seen,count}=model;
    busy(async()=>{
      if(a.print!=null)return printDistribution(model,a.print==="all"?days:[days[Number(a.print)]],a.print==="all");
      if(a.edit!=null){
        const d=days[Number(a.edit)];
        button.parentNode.insertAdjacentHTML("beforeend",`<label>Nouvelle date <input type="date" value="${d.date}"></label><button type="button" data-move="${a.edit}">Enregistrer la date</button>`);
        button.remove();msg.textContent="Après modification, réimprime les listes concernées.";return;
      }
      if(a.move!=null){
        const d=days[Number(a.move)],date=button.parentNode.querySelector("input").value;
        if(date===d.date)return render();
        checkDate(date);
        if((await planSnapshot(classe,source)).stamp!==model.stamp)throw Error("Les données ont changé. Actualise avant de continuer.");
        const changed=await planData(db.from("qcu_sessions").update({date_qcu:date,trimestre:termForDate(date)}).eq("id",d.id).eq("created_by",owner).eq("date_qcu",d.date).select("id"));
        if(!changed.length)throw Error("Date non modifiée. Actualise les séances.");
        for(const [i,s] of sources.entries())if(s.id===d.id){
          s.date_qcu=date;select.options[i+1].textContent=s.titre+" · "+date;
        }
        await reload();msg.textContent="Date modifiée. Réimprime les listes concernées.";return;
      }
      if(a.generate!=null){
        const input=[...host.querySelectorAll("[data-day]")].map(el=>el.value);
        let last=days.at(-1)?.date||"";
        for(const date of input){checkDate(date);if(date<=last)throw Error("Indique des dates différentes dans l’ordre, après la dernière séance.");last=date;}
        const edges=$("qmPlanSeats").checked?seatEdges(seat.plan):[];
        const rotation=planRotation(roster,n,seen,edges,count);
        preview=rotation.map((picks,i)=>({picks,date:input[i],number:days.length+i+1}));
        $("qmPlanPreview").innerHTML=preview.map(day=>`<details style="margin:12px 0"><summary>${esc(planDate(day.date))} · ${day.picks.size} sujets à distribuer</summary>${sets.map((_,j)=>`<p><b>Sujet ${j+1}</b> · ${roster.filter(st=>day.picks.get(String(st.id))===j).map(st=>esc(st.prenom+" "+st.nom)).join(", ")||"—"}</p>`).join("")}</details>`).join("")+`<button class="primary" type="button" data-save>Enregistrer ${count} séance(s)</button>`;
        msg.textContent="Vérifie les répartitions puis enregistre pour activer le scanner et l’impression.";return;
      }
      if(a.save!=null&&preview.length){
        if((await planSnapshot(classe,source)).stamp!==model.stamp)throw Error("Attributions, classe ou plan modifiés. Actualise avant d’enregistrer.");
        let saved=0;
        try{
          for(const d of preview){
            msg.textContent="Enregistrement de la séance "+(saved+1)+" sur "+count+"…";
            const result=await createSessionForClass(classe,roster.filter(st=>d.picks.has(String(st.id))),sets,source.niveau,source.chapitres,d.date,termForDate(d.date),model.title+" – rituel",d.picks);
            if(result.error)throw Error(result.error);
            saved++;
          }
        }finally{preview=[];await reload();}
        msg.textContent=saved+" séance(s) enregistrée(s). Tu peux imprimer les listes.";
      }
    });
  };
}

async function prepareExistingRitual(){
  if(!session||!subjects.length||!students.length||$("qmRitualSetup"))return;
  if(camera||currentScan)return alert("Termine le scan en cours et arrête la caméra avant de lancer un nouveau rituel.");
  const source={...session},roster=[...students],subs=[...subjects],seatResult=await readSeatPlan(source.classe,roster),plan=seatResult.plan,hasPlan=completePlan(plan,roster);
  if(session?.id!==source.id||$("qmRitualSetup"))return;
  const d=document.createElement("dialog");d.id="qmRitualSetup";d.style.cssText="width:min(620px,94vw);border:1px solid #bbb;border-radius:12px;padding:20px;background:white;color:#172033";
  d.innerHTML=`<h2 style="margin-top:0">Lancer le rituel · ${esc(source.classe)}</h2><p><strong>${esc(memoTitle(source))}</strong> · Chaque élève reçoit un sujet encore à faire. Les résultats rejoignent le même tableau. Les copies en attente restent réservées, les sujets manqués pour absence restent disponibles.</p><label style="display:block;margin:12px 0">Date du rituel <input id="qmRitualDate" type="date" value="${esc(localDateISO())}"></label><label style="display:block;margin:12px 0">Répartition <select id="qmRitualMode"><option value="balanced">Équilibrée</option><option value="history">Questions les moins rencontrées</option><option value="seating" ${hasPlan?"selected":"disabled"}>Selon le plan de classe</option></select></label><p class="muted">${hasPlan?esc(seatResult.synced?"Le plan de classe synchronisé sera utilisé pour séparer les voisins.":seatResult.message+" Vérifie qu’elle est à jour."):"Aucun plan complet enregistré : tu peux en créer un dans Plans de classe."}</p><p id="qmRitualSetupMsg" aria-live="polite"></p><button id="qmRitualSetupGo" class="primary" type="button">Lancer la séance et projeter</button> <button id="qmRitualSetupClose" type="button">Annuler</button>`;
  document.body.appendChild(d);d.showModal();
  const go=$("qmRitualSetupGo"),close=$("qmRitualSetupClose"),msg=$("qmRitualSetupMsg");
  let busy=false;close.onclick=()=>d.close();d.addEventListener("cancel",e=>{if(busy)e.preventDefault();});d.addEventListener("close",()=>d.remove(),{once:true});
  go.onclick=async()=>{
    const date=$("qmRitualDate").value,term=termForDate(date),mode=$("qmRitualMode").value;
    if(!date||!term){msg.textContent="Sélectionne une date comprise dans un trimestre.";return;}
    if(session?.id!==source.id){msg.textContent="La session sélectionnée a changé.";return;}
    busy=true;go.disabled=true;close.disabled=true;msg.textContent="Préparation du rituel…";
    try{
      const db=client();
      const {data:qs,error}=await db.from("qcu_sujet_questions").select("sujet_id,question_id,chapitre_snapshot,position,question_text_snapshot,options_snapshot,correct_option_snapshot").in("sujet_id",subs.map(x=>x.id));
      if(error)throw error;
      const sets=ritualSnapshot(subs,qs||[]);
      if(!validMemoContent(sets))throw Error("Les sujets de la session sont incomplets.");
      const signature=memoSignature(subs,qs);
      if(!signature||memoScope(source)!==memoScope({...source,date_qcu:date}))throw Error("Vérifie les sujets et l’année scolaire du mémo.");
      const history=await ritualHistory(source.classe,date,source,signature);
      const active=roster.filter(st=>sets.some(set=>!ritualSubjectKeys(set).some(k=>history.get(String(st.id))?.subjectKeys.has(k))));
      if(!active.length)throw Error("Tous les sujets ont déjà été attribués. Vérifie les copies en attente et les absences.");
      if(mode==="balanced")for(const seen of history.values())seen.clear();
      const picks=solveRitualPicks(active,sets,history,mode==="seating"?seatEdges(plan):[]);
      const res=await createSessionForClass(source.classe,active,sets,source.niveau,source.chapitres,date,term,memoTitle(source)+" – rituel",picks);
      if(res.error)throw Error(res.error);
      d.close();
      $("qmCorrectionClass").value=source.classe;await loadCorrectionSessions();
      $("qmCorrectionMemo").value=res.session.id;await loadCorrectionSubjects();
      if($("qmQuickClass")?.value===source.classe){
        await quickLoadClass(res.session.id);
        $("qmQuickSession").onchange();
      }
      if(session?.ritual)await projectRitual();else $("qmCorrectionMsg").textContent="Rituel créé, mais les attributions n’ont pas pu être chargées. Sélectionne de nouveau la session.";
    }catch(e){if(d.isConnected)msg.textContent="Création impossible : "+e.message;else if($("qmCorrectionMsg"))$("qmCorrectionMsg").textContent=e.message;}
    finally{busy=false;if(d.isConnected){go.disabled=false;close.disabled=false;}}
  };
}

async function launchRitual(){
  if(!session||!subjects.length||!students.length)return alert("Sélectionne d’abord une classe et une mémorisation dans Correction des mémorisations.");
  if(session.ritual)return projectRitual();
  return prepareExistingRitual();
}

async function projectRitual(){
  if(!session?.ritual||$("qmRitualProjection"))return;
  try{
    const sourceId=session.id,seatResult=await readSeatPlan(session.classe,students);
    if(session?.id!==sourceId||$("qmRitualProjection"))return;
    const rows=await ritualRows(),map=new Map(students.map(st=>[String(st.id),st])),colors=["#dbeafe","#dcfce7","#fef3c7","#f3e8ff","#ffedd5","#cffafe","#fce7f3","#e2e8f0"];
    const d=document.createElement("dialog");d.id="qmRitualProjection";d.style.cssText="width:98vw;height:96vh;max-width:none;max-height:none;border:0;border-radius:12px;background:white;color:#172033;padding:18px;box-sizing:border-box";
    d.innerHTML=`<header style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><h2 style="margin:0;font-size:clamp(24px,3vw,44px)">Rituel QCU · ${esc(session.classe)}</h2><p style="font-size:clamp(16px,2vw,26px)">Prenez votre sujet et préparez votre carte individuelle.</p></div><div style="text-align:center"><div id="qmRitualClock" style="font-size:clamp(32px,5vw,70px);font-weight:bold;font-variant-numeric:tabular-nums">03:00</div><button id="qmRitualStart">Démarrer</button> <button id="qmRitualReset">Réinitialiser</button></div></header><div id="qmProjectionGroups" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(${subjects.length>8?130:190}px,1fr));gap:10px;margin:14px 0">${subjects.map((sub,i)=>{
      const list=rows.filter(a=>a.statut!=="absent"&&String(a.sujet_id)===String(sub.id)).map(a=>map.get(String(a.eleve_id))).filter(Boolean).sort((a,b)=>String(a.prenom).localeCompare(String(b.prenom),"fr")||String(a.nom).localeCompare(String(b.nom),"fr"));
      return `<section style="background:${colors[i%colors.length]};padding:10px;border-radius:10px;text-align:center;color:#172033"><h3 style="font-size:clamp(22px,3vw,40px);margin:0 0 5px">Sujet ${esc(sub.code)}</h3>${list.map(st=>`<div style="font-size:clamp(16px,2vw,26px);line-height:1.25">${esc(st.prenom)} ${esc(st.nom)}</div>`).join("")||"—"}</section>`;
    }).join("")}</div><div id="qmProjectionSeats" hidden></div><button id="qmProjectionToggle" type="button" hidden>Afficher le plan de classe</button> <button id="qmRitualFull">Plein écran</button> <button id="qmRitualScan">Passer au scan</button> <button id="qmRitualClose">Fermer</button>`;
    document.body.appendChild(d);
    const plan=seatResult.plan;
    if(!seatResult.synced&&plan){const warning=document.createElement("p");warning.textContent=seatResult.message;d.insertBefore(warning,$("qmProjectionSeats"));}
    if(completePlan(plan,students)){const group=$("qmProjectionGroups"),seat=$("qmProjectionSeats"),toggle=$("qmProjectionToggle");seat.innerHTML=seatProjection(plan,rows,students,subjects,colors);toggle.hidden=false;toggle.onclick=()=>{seat.hidden=!seat.hidden;group.style.display=seat.hidden?"grid":"none";toggle.textContent=seat.hidden?"Afficher le plan de classe":"Afficher les groupes de sujets";};}
    let remaining=180,end=0,timer=null;
    const clock=$("qmRitualClock"),start=$("qmRitualStart");
    const show=()=>{clock.textContent=String(Math.floor(remaining/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0");};
    const pause=()=>{if(timer!==null)clearInterval(timer);timer=null;start.textContent=remaining?"Reprendre":"Terminé";};
    const tick=()=>{remaining=Math.max(0,Math.ceil((end-Date.now())/1000));show();if(!remaining){pause();clock.textContent="Temps écoulé";start.disabled=true;}};
    start.onclick=()=>{if(timer!==null){tick();pause();return;}if(!remaining)return;end=Date.now()+remaining*1000;start.textContent="Pause";timer=setInterval(tick,200);};
    $("qmRitualReset").onclick=()=>{pause();remaining=180;start.disabled=false;start.textContent="Démarrer";show();};
    $("qmRitualFull").onclick=()=>{if(document.fullscreenElement===d)document.exitFullscreen?.();else d.requestFullscreen?.().catch(()=>{});};
    $("qmRitualClose").onclick=()=>d.close();
    $("qmRitualScan").onclick=async()=>{if(document.fullscreenElement===d)await document.exitFullscreen?.().catch(()=>{});d.close();await startCamera();};
    d.addEventListener("close",()=>{pause();if(document.fullscreenElement===d)document.exitFullscreen?.().catch(()=>{});d.remove();},{once:true});
    d.showModal();
  }catch(e){alert("Projection impossible : "+e.message);}
}


  function addCard() {
    const main = document.querySelector("main#content");
    if (!main || $("qcuMemoHomeCard")) return;
    const section = main.querySelector('section[aria-labelledby="homeEvaluate"]');
    const grid = section?.querySelector(".grid");
    if (!grid) return;
    const card = document.createElement("article");
    card.className = "card"; card.id = "qcuMemoHomeCard";
    card.innerHTML = `<span class="tag">Mémorisation active</span>
      <h3>QCU — Gestion</h3>
      <p class="muted">Questions par niveau et chapitre, sujets modulables et suivi individuel.</p>
      <button class="primary" type="button" id="qcuMemoOpen">Ouvrir le module</button> <button type="button" id="qcuSeatOpen">Plans de classe</button>`;
    grid.appendChild(card);
    $("qcuMemoOpen").onclick = ()=>open();
    $("qcuSeatOpen").onclick = async ()=>{await open();if($("qmSeatManager"))await openSeatEditor();};
    const daily=document.createElement("article");
    daily.className="card";daily.id="qcuRitualHomeCard";
    daily.innerHTML='<span class="tag">Début de cours</span><h3>Rituel QCU / Scanner</h3><p class="muted">Générer le QCU du jour, projeter les sujets et scanner les fiches.</p><button class="primary" type="button" id="qcuRitualOpen">Ouvrir le rituel</button>';
    grid.appendChild(daily);
    $("qcuRitualOpen").onclick=()=>open("ritual");
  }


  let quickRevision=0,quickBusy=false;
  function quickPrefs(classe){try{return JSON.parse(localStorage.getItem("qcu-quick:"+window.qcuMemoUserId+":"+classe)||"{}")||{};}catch{return {};}}
  function quickLevel(classe){return levels.find(l=>String(classe).toLowerCase().startsWith(l))||"";}
  function setupMobileTransfer(){
    const activate=$("qmMobileActivate"),recover=$("qmMobileRecover"),note=$("qmMobileNote");
    let timer=null,working=false,active="",until=0,total=0;
    async function transfer(start,auto=false){
      if(working||!note.isConnected)return;
      const id=auto?active:$("qmQuickSession").value;
      if(!id)return;
      const label=$("qmQuickClass").value+" · "+$("qmQuickSession").selectedOptions[0].textContent;
      if(auto&&($("qmQuickSession").value!==id||Date.now()>until)){
        clearInterval(timer);active="";note.textContent="Suivi interrompu. Sélectionne la séance et récupère les copies restantes.";return;
      }
      if(auto&&document.hidden)return;
      if(camera||currentScan||scanSaving){note.textContent="Arrête la caméra de cet appareil avant la récupération.";return;}
      working=true;activate.disabled=recover.disabled=true;
      try{
        if(start){
          const {data,error}=await client().rpc("qcu_mobile_activate",{p_session:id});
          if(error)throw error;
          if(data?.status!=="ready")throw Error("Aucun compte scanner associé.");
          clearInterval(timer);active=id;total=0;until=Date.now()+7200000;
          timer=setInterval(()=>{
            if(!note.isConnected){clearInterval(timer);return;}
            transfer(false,true);
          },8000);
        }
        const {data,error}=await client().rpc("qcu_mobile_drain",{p_session:id});
        if(error||!data)throw error||Error("Récupération non confirmée.");
        if(active===id)total+=data.imported;
        note.textContent=label+" · "+(active===id?"Suivi actif · "+total+" copie(s) intégrée(s) depuis l’activation":data.imported+" copie(s) intégrée(s)")+" · "+data.remaining+" en attente."+(data.blocked?" Vérifie les absences, les corrigés et les réponses existantes.":"");
        if(data.imported&&session?.id===id&&!camera&&!currentScan)await loadSubjectRoster();
      }catch(e){note.textContent=label+" · "+(active===id?"Récupération à vérifier. ":"")+(e.message||String(e));}
      finally{working=false;activate.disabled=recover.disabled=!$("qmQuickSession")?.value;}
    }
    activate.onclick=()=>transfer(true);
    recover.onclick=()=>transfer(false);
  }

  function quickButtons(){
    const ready=!!$("qmQuickSession")?.value&&!quickBusy;
    for(const id of ["qmQuickNext","qmQuickPrint","qmQuickProject","qmQuickScan","qmMobileActivate","qmMobileRecover"])if($(id))$(id).disabled=!ready;
    $("qmQuickCreate").disabled=quickBusy||!$("qmQuickClass").value||!$("qmQuickChapters").querySelector("input:checked");
  }
  function quickLock(busy){
    quickBusy=busy;$("qmQuickFields").disabled=busy;
    $("qmQuickSession").disabled=busy||$("qmQuickSession").options.length<=1;
    quickButtons();
  }
  async function quickLoadClass(preferId=""){
    const revision=++quickRevision,classe=$("qmQuickClass").value,level=quickLevel(classe),host=$("qmQuickChapters"),sel=$("qmQuickSession"),msg=$("qmQuickMsg");
    host.textContent="";sel.innerHTML='<option value="">Choisir une session</option>';sel.disabled=true;quickButtons();
    if(!level){msg.textContent="Choisis une classe.";return;}
    msg.textContent="Chargement…";
    const db=client();
    const [bank,recent]=await Promise.all([
      db.from("qcu_questions").select("chapitre").eq("created_by",window.qcuMemoUserId).eq("niveau",level).eq("active",true).order("chapitre"),
      db.from("qcu_sessions").select("id,titre,date_qcu,chapitres").eq("created_by",window.qcuMemoUserId).eq("classe",classe).order("date_qcu",{ascending:false})
    ]);
    if(revision!==quickRevision||!host.isConnected)return;
    const today=localDateISO(),prefs=quickPrefs(classe),latest=recent.data?.find(s=>s.date_qcu<=today);
    const current=(recent.data||[]).filter(s=>s.date_qcu===today);
    const rituals=current.filter(s=>memoTitle(s)!==s.titre);
    const matches=rituals.length?rituals:current;
    const chapters=[...new Set((bank.data||[]).map(q=>Number(q.chapitre)).filter(Number.isInteger))].sort((a,b)=>a-b);
    const chosen=new Set((prefs.chapters||latest?.chapitres||[]).map(Number));
    if(!chosen.size&&chapters.length)chosen.add(chapters[chapters.length-1]);
    host.innerHTML=bank.error?"Banque indisponible.":chapters.length?chapters.map(n=>'<label class="qmm-chapter-option"><input type="checkbox" value="'+n+'" '+(chosen.has(n)?"checked":"")+'><span>Chap. '+n+'</span></label>').join(""):"Aucune question disponible.";
    $("qmQuickCount").value=validCount(Number(prefs.count))?String(prefs.count):"4";
    $("qmQuickMode").value=["seating","history","balanced"].includes(prefs.mode)?prefs.mode:"seating";
    const rows=[...(recent.data||[])];
    if(preferId&&!rows.some(x=>String(x.id)===String(preferId))){
      const {data}=await db.from("qcu_sessions").select("id,titre,date_qcu").eq("id",preferId).eq("created_by",window.qcuMemoUserId).maybeSingle();
      if(revision!==quickRevision||!host.isConnected)return;
      if(data)rows.unshift(data);
    }
    sel.innerHTML='<option value="">Choisir une session</option>'+rows.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.date_qcu||"")+' · '+esc(x.titre||"QCU")+'</option>').join("");
    if(preferId&&[...sel.options].some(o=>o.value===String(preferId)))sel.value=String(preferId);else if(matches.length===1)sel.value=String(matches[0].id);else if(matches.length>1)sel.value="";else if(prefs.lastSession&&rows.some(x=>x.date_qcu<=today&&String(x.id)===String(prefs.lastSession)))sel.value=String(prefs.lastSession);else if(latest)sel.value=String(latest.id);
    sel.disabled=quickBusy||!rows.length;
    msg.textContent=bank.error||recent.error?"Chargement incomplet : "+(bank.error?.message||recent.error?.message):!preferId&&matches.length>1?"Plusieurs séances aujourd’hui. Choisis celle à scanner.":!preferId&&matches.length===1?"Séance du jour · "+classe:"Prêt · "+classe;
    quickButtons();
  }
  async function initQuick(){
    const sel=$("qmQuickClass");if(!sel)return;sel.innerHTML=$("qmCorrectionClass").innerHTML;
    let last="";try{last=localStorage.getItem("qcu-quick-last:"+window.qcuMemoUserId)||"";}catch{}
    if([...sel.options].some(o=>o.value===last))sel.value=last;
    if(sel.value)await quickLoadClass();
  }
  async function quickCreate(){
    if(quickBusy)return;
    const classe=$("qmQuickClass").value,level=quickLevel(classe),date=localDateISO(),term=termForDate(date);
    const chapters=[...$("qmQuickChapters").querySelectorAll("input:checked")].map(x=>Number(x.value));
    const count=Number($("qmQuickCount").value),mode=$("qmQuickMode").value,msg=$("qmQuickMsg");
    if(!level||!chapters.length||!term||!validCount(count)){msg.textContent="Vérifie la classe, les chapitres, la date et le nombre de sujets (4 à 20).";return;}
    quickLock(true);msg.textContent="Génération d'un nouveau QCU…";
    try{
      const db=client();
      const [bank,roster]=await Promise.all([
        db.from("qcu_questions").select("*").eq("created_by",window.qcuMemoUserId).eq("niveau",level).in("chapitre",chapters).eq("active",true),
        db.from("Eleves").select("id,nom,prenom,classe").eq("classe",classe).order("nom").order("prenom")
      ]);
      if(bank.error||roster.error)throw bank.error||roster.error;
      if(!roster.data?.length)throw Error("Aucun élève dans cette classe.");
      let sets,picks;
      let plan=null,actualMode=mode,notice="";
      if(mode==="seating"){
        const result=await readSeatPlan(classe,roster.data);
        if(completePlan(result.plan,roster.data)&&result.synced)plan=result.plan;
        else {actualMode="history";notice=" · Plan synchronisé indisponible : répartition selon l’historique.";}
      }
      const history=actualMode==="balanced"?new Map():await ritualHistory(classe,date);
      // Fresh subjects can be regenerated before any database write if a draw is impossible.
      let lastError;
      for(let attempt=0;attempt<10;attempt++){
        sets=balancedSubjects(shuffle(bank.data||[]),count);
        try{picks=plan?seatRitualPicks(roster.data,sets,plan,history):ritualPicks(roster.data,sets,history);break;}
        catch(e){lastError=e;}
      }
      if(!picks)throw lastError||Error("Aucune attribution possible.");
      if(roster.data.some(st=>!Number.isInteger(picks.get(String(st.id)))))throw Error("Attribution incomplète.");
      const title="QCU · "+date.split("-").reverse().join("/")+" · Chap. "+chapters.join(", ");
      const result=await createSessionForClass(classe,roster.data,sets,level,chapters,date,term,title,picks);
      if(result.error)throw Error(result.error);
      try{localStorage.setItem("qcu-quick:"+window.qcuMemoUserId+":"+classe,JSON.stringify({chapters,count,mode,lastSession:result.session.id}));}catch{}
      await quickLoadClass(result.session.id);
      msg.textContent="QCU créé : "+count+" sujets · "+roster.data.length+" élèves"+notice;
    }catch(e){msg.textContent="Création impossible : "+(e.message||e);}
    finally{quickLock(false);}
  }
  async function quickActivate(action){
    if(quickBusy)return;
    const classe=$("qmQuickClass").value,id=$("qmQuickSession").value,msg=$("qmQuickMsg");
    if(!id)return;
    const printWindow=action==="print"?window.open("","_blank"):null;
    if(action==="print"&&!printWindow){msg.textContent="Autorise les fenêtres pop-up pour imprimer.";return;}
    quickLock(true);msg.textContent="Ouverture de la session…";
    try{
      if(String(session?.id)!==id||!students.length||!session?.ritual||!subjects.every(x=>x.id&&x.code)){
        $("qmCorrectionClass").value=classe;
        await loadCorrectionSessions();
        const select=$("qmCorrectionMemo");
        if(![...select.options].some(o=>o.value===id))throw Error("Session introuvable.");
        select.value=id;await loadCorrectionSubjects();
      }
      if(String(session?.id)!==id||!students.length||!subjects.length)throw Error("Session introuvable ou incomplète.");
      if(action==="print"){
        const {data,error}=await client().from("qcu_sujet_questions").select("sujet_id,question_id,chapitre_snapshot,position,question_text_snapshot,options_snapshot,correct_option_snapshot").in("sujet_id",subjects.map(x=>x.id));
        if(error)throw error;
        exportSubjectsPdf(ritualSnapshot(subjects,data||[]),session.titre,session.niveau,session.chapitres||[],printWindow);
      }else if(action==="next")await prepareExistingRitual();
      else if(!session.ritual){
        $("qmCorrectionMsg").scrollIntoView({block:"center"});
        throw Error("Ancienne session à sujets multiples : choisis le sujet dans la gestion avancée.");
      }else if(action==="project")await projectRitual();
      else if(action==="scan")await startCamera();
      msg.textContent="Session sélectionnée · "+classe+" · "+(session.date_qcu||"");
    }catch(e){if(printWindow&&!printWindow.closed)printWindow.close();msg.textContent=e.message||String(e);}
    finally{quickLock(false);}
  }
  async function open(mode="management") {
    if (typeof correctionAllowLeave === "function" && !correctionAllowLeave()) return;
    const db = client();
    if (!db) return alert("Connexion Supabase introuvable.");
    const { data: auth } = await db.auth.getUser();
    if (!auth?.user) return alert("Connecte-toi à ton espace professeur.");
    window.qcuMemoUserId = auth.user.id;
    await migrateLocalSeatPlans();
    const host = $("content");
    if (!host) return;
    session=null;stopCamera();students=[];subjects=[];preparedSubjects=[];editingMemoId=null;assigningMemo=null;qcuImportPreview=null;
    qcuView=mode==="ritual"?"ritual":"management";
    if (typeof saveEvalNav === "function") saveEvalNav({view:"qcuMemo"});
    host.innerHTML = `
      <button type="button" onclick="home()">← Accueil</button>
      <section class="hero" style="margin-top:14px">
        <span class="eyebrow">Mémorisation active</span><h2>${qcuView==="ritual"?"Rituel QCU / Scanner":"QCU — Gestion"}</h2>
        <p>${qcuView==="ritual"?"Prépare le rituel du jour, projette les attributions et scanne les fiches.":"Prépare les sujets, gère les fiches élèves et consulte les résultats."}</p><small class="muted">Interface QCU · v2</small>
      </section>
      <style>@import url(svt-fonts.css);
        #content .qmm-module [hidden]{display:none!important}
        .qmpLine{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #dfe9e3}.qmpLine b,.qmpLine label{margin-right:auto}#qmPlanField{border:0;min-width:0;padding:0}#qmPlanField button{margin:6px 0}#qmPlanMsg{font-weight:bold}#qmTabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:16px 0}
        #qmTabs button{min-height:48px;white-space:normal;border:1px solid #cbd9d0;border-radius:10px;padding:10px;background:var(--card,#fff);color:var(--text,#203c30);font-weight:700;cursor:pointer}
        #qmTabs button[aria-selected="true"]{background:#285c45;color:white;border-color:#285c45}
        #qmTabs button:focus-visible{outline:2px solid #497cac;outline-offset:3px}
        @media(max-width:680px){#qmTabs{grid-template-columns:repeat(2,minmax(0,1fr))}}
        #content .qmm-module label{display:block;min-width:0;margin:0}
        #content .qmm-module input:not([type=checkbox]):not([type=radio]),#content .qmm-module select,#content .qmm-module textarea{display:block;width:100%;max-width:100%;min-width:0;box-sizing:border-box;margin-top:5px}
        #content .qmm-module .qmm-fields{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;align-items:end}
        #content .qmm-module .qmm-upload{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin-top:12px}
        #content .qmm-module .qmm-options{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
        #content .qmm-module .qmm-options label{display:flex;align-items:center;gap:6px}
        #content .qmm-module .qmm-options input{flex:1;min-width:0}
        #content .qmm-module .qmm-radio{display:grid;grid-template-columns:24px minmax(0,1fr);gap:8px;align-items:start;margin-top:8px}
        #content .qmm-module .qmm-chapter-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
        #content .qmm-module .qmm-chapter-option{display:grid!important;grid-template-columns:22px minmax(0,1fr);align-items:center;justify-items:start;gap:8px;padding:9px 12px;border:1px solid #d8ddcf;border-radius:8px;min-width:0}
        #content .qmm-module .qmm-chapter-option input[type=checkbox]{width:16px!important;height:16px!important;margin:0!important;justify-self:center}
        #content .qmm-module .qmm-chapter-option span{display:block;white-space:nowrap}
        #content .qmm-module .qmm-radio input{margin:4px 0 0}
        #content .qmm-module .qmm-radio label{line-height:1.45}
        @media(max-width:760px){#content .qmm-module .qmm-fields{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:480px){#content .qmm-module .qmm-fields,#content .qmm-module .qmm-options{grid-template-columns:1fr}}
        body:has(#qmScanPanel.qm-scanning){overflow:hidden}
        .card:has(#qmScanPanel.qm-scanning){transform:none!important;overflow:visible!important}
        #qmScanPanel.qm-scanning{display:block;position:fixed;inset:0;width:100%;height:100%;height:100dvh;padding:0;overflow:hidden;background:#080d10;color:#fff;isolation:isolate;z-index:2147483640}
        #qmScanPanel.qm-scanning #qmVideo{position:absolute;inset:0;width:100%;height:100%;max-width:none!important;max-height:none;object-fit:cover;z-index:0;border-radius:0!important;margin:0!important;background:#080d10!important}
        #qmScanPanel.qm-scanning #qmScanTop{position:absolute;z-index:2;top:0;left:0;right:0;padding:max(12px,env(safe-area-inset-top)) 12px 12px;background:linear-gradient(#000d,transparent);display:grid;gap:6px;color:#fff}
        #qmScanPanel.qm-scanning #qmScanBottom{position:absolute;z-index:2;bottom:0;left:0;right:0;padding:14px 12px max(16px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#000e 30%);display:grid;gap:8px;max-height:70%;overflow:auto}
        #qmScanPanel.qm-scanning #qmScanStatus{color:#e6edf0;text-align:center;font-size:14px;line-height:1.35;margin:0}
        #qmScanPanel.qm-scanning #qmScanLast{color:#b4f0c9;text-align:center;background:#143b27dd;padding:8px;border-radius:9px;margin:0;min-height:0}
        #qmScanPanel.qm-scanning #qmScanLast:empty,#qmScanPanel.qm-scanning #qmReview:empty,#qmScanPanel [hidden]{display:none!important}
        #qmScanPanel.qm-scanning #qmCapture{justify-self:center;min-height:52px;padding:10px 24px;border-radius:30px;background:#fff;color:#172033}
        #qmScanPanel.qm-scanning #qmReview:not(:empty){background:white;color:#172033;padding:10px;border-radius:10px;max-height:50dvh;overflow:auto}
        #qmScanPanel.qm-scanning #qmCameraStop{margin-left:auto;background:#fff;color:#172033}
        #qmScanPanel.qm-scanning:has(#qmReview:not(:empty)) #qmCapture{display:none}
        #qmScanPanel.qm-scanning #qmScanCount{font-size:15px}
        #qmScanPanel.qm-scanning input[type=checkbox]{width:18px;height:18px;margin:0;flex:none}
        #qmQuickFields{border:0;margin:0;padding:0;min-width:0}
        #qmQuickActions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}
        #qmQuickActions button{min-height:48px}
        @media(max-width:600px){#qmQuickActions{grid-template-columns:1fr 1fr}#qmQuickScan{min-height:56px;font-size:18px}}
        #qmScanPanel button{min-height:42px}
        #qmScanPanel .qm-answer-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
        #qmScanPanel .qm-answer-grid select{padding:5px 2px;font-size:16px;min-height:40px}
        #qmScanPanel .qm-answer-grid label{font-size:13px;text-align:center}
        #qmScanPanel #qmReview h3{margin:4px 0;font-size:17px}
        #qmScanPanel p{margin:6px 0}
        #qmScanLast{font-weight:600;color:#17643a;min-height:1.5em}
      </style>
      <div class="qmm-module" id="qmModule">
       <div id="qmTabs" role="tablist" aria-label="Gestion des QCU" ${qcuView==="ritual"?'hidden style="display:none!important"':''}>
         <button type="button" id="qmTabGenerate" role="tab" aria-controls="qmPanelGenerate" aria-selected="true">Générer les sujets</button>
         <button type="button" id="qmTabBank" role="tab" aria-controls="qmPanelBank" aria-selected="false" tabindex="-1">Banque de questions</button>
         <button type="button" id="qmTabQr" role="tab" aria-controls="qmPanelQr" aria-selected="false" tabindex="-1">QR codes élèves</button>
         <button type="button" id="qmTabPlan" role="tab" aria-controls="qmPanelPlan" aria-selected="false" tabindex="-1">Planification des rituels</button>
         <button type="button" id="qmTabResults" role="tab" aria-controls="qmPanelResults" aria-selected="false" tabindex="-1">Résultats</button>
       </div>
       <section id="qmPanelPlan" role="tabpanel" aria-labelledby="qmTabPlan" hidden style="display:none!important">
        <h3>Planification des rituels</h3><p>Prépare les séances du mémo puis imprime les listes datées, par sujet pour les pochettes ou par séance.</p>
        <fieldset id="qmPlanField"><div class="qmpLine"><label>Classe<select id="qmPlanClass"></select></label>
        <label>Mémo ou séance de départ<select id="qmPlanMemo"><option value="">Choisir une classe</option></select></label>
        <button type="button" id="qmPlanRefresh">Actualiser</button></div><div id="qmPlanBody"></div></fieldset><p role="status" id="qmPlanMsg"></p>
      </section>
      <section id="qmDailyPanel" class="card" style="padding:16px;margin-top:14px;cursor:default;${qcuView==="ritual"?'':'display:none!important'}" ${qcuView==="ritual"?'':'hidden'}>
         <h3 style="margin-top:0">Rituel du jour</h3>
         <fieldset id="qmQuickFields">
           <label>Classe<select id="qmQuickClass"><option value="">Chargement…</option></select></label>
         <div style="border-top:1px solid #d5e4de;margin-top:16px;padding-top:12px">
           <label>Reprendre une session<select id="qmQuickSession" disabled><option value="">Choisir une classe</option></select></label>
           <div id="qmQuickActions"><button id="qmQuickNext" type="button" disabled>Séance suivante du mémo</button><button id="qmQuickPrint" type="button" disabled>Imprimer</button><button id="qmQuickProject" type="button" disabled>Projeter</button><button id="qmQuickScan" class="primary" type="button" disabled>📷 Scanner</button></div>
           <div style="padding:12px;border:1px solid #cadccf;border-radius:12px;margin:12px 0">
           <strong>Scanner sur téléphone</strong>
           <p class="muted">Active la séance sélectionnée pour 2 h. Sur le téléphone, ouvre « Scanner QCU » dans l’espace professeur. Laisse cet onglet visible pour intégrer les copies automatiquement.</p>
           <button type="button" class="primary" id="qmMobileActivate" disabled>Activer le téléphone</button>
           <button type="button" id="qmMobileRecover" disabled>Récupérer les copies</button>
           <p id="qmMobileNote" role="status">Après une interruption, sélectionne la même séance et récupère les copies.</p></div>
           <p id="qmQuickMsg" class="muted" aria-live="polite">Choisis une classe.</p>
         </div>
           <div style="border-top:1px solid #d5e4de;margin-top:12px;padding-top:12px"><strong>Nouveau QCU</strong></div>
           <div style="margin:12px 0"><strong>Chapitres à réviser</strong><div id="qmQuickChapters" class="qmm-chapter-grid" style="margin-top:6px"></div></div>
           <div class="qmm-fields" style="grid-template-columns:minmax(85px,1fr) minmax(0,2fr)">
             <label>Sujets<input id="qmQuickCount" type="number" min="4" max="20" value="4"></label>
             <label>Répartition<select id="qmQuickMode"><option value="seating">Plan de classe + sujets inédits si disponible</option><option value="history">Historique · sujets inédits</option><option value="balanced">Équilibrée</option></select></label>
           </div>
           <button class="primary" id="qmQuickCreate" type="button" disabled style="width:100%;margin-top:12px;min-height:48px">Générer un nouveau QCU</button>
         </fieldset>

       </section>
      <section id="qmPanelBank" role="tabpanel" aria-labelledby="qmTabBank" hidden style="display:none!important">
      <section class="card" style="padding:18px;margin-top:14px">
        <h3>Importer la banque de questions</h3>
        <p class="muted">Prépare tes questions dans Excel, puis importe le fichier CSV. La saisie manuelle des questions n'est pas nécessaire.</p>
        <div class="qmm-fields" style="grid-template-columns:repeat(2,minmax(0,1fr))">
          <label>Niveau<select id="qmLevel">${levels.map(x=>`<option>${x}</option>`).join("")}</select></label>
          <label>Chapitre<input id="qmChapter" type="number" min="1" value="1"></label>
        </div>
        <label class="qmm-upload">Importer un fichier CSV (colonnes : niveau, chapitre, question, A, B, C, D, correcte)
          <input id="qmCsv" type="file" accept=".csv,text/csv">
        </label>
        <p id="qmBankMsg" class="muted" aria-live="polite"></p>
        <div id="qmBankList"></div>
      </section>
      </section>
      <section id="qmPanelGenerate" role="tabpanel" aria-labelledby="qmTabGenerate" ${qcuView==="ritual"?'hidden style="display:none!important"':''}>
      <section class="card" style="padding:18px;margin-top:14px">
        <h3>Générer des sujets</h3>
        <div class="qmm-fields">
          <label>Niveau<select id="qmSessionLevel">${levels.map(x=>`<option>${x}</option>`).join("")}</select></label>
          <label>Titre<input id="qmTitle" value="Mémorisation active"></label>
           <label>Nombre de sujets (4 à 20)<input id="qmSubjectCount" type="number" min="4" max="20" value="8" step="1"></label>
        </div>
        <p class="muted" style="margin:8px 0 0">Aucune classe n'est nécessaire à cette étape : enregistre les sujets, puis attribue-les aux classes selon le mode choisi.</p>
        <div style="margin-top:10px">
          <strong>Chapitres à inclure</strong>
          <p class="muted" style="margin:4px 0 8px">Tu peux cocher plusieurs chapitres. Les questions sont réparties entre les chapitres sélectionnés pour composer des sujets équilibrés.</p>
          <div id="qmChapterChoices" class="qmm-chapter-grid"></div>
        </div>
        <div style="margin-top:12px;padding:12px;border:1px solid #ddd;border-radius:9px">
          <strong>Mode de génération</strong>
          <div class="qmm-radio"><input type="radio" name="qmGenerationMode" value="auto" checked><label>Génération automatique équilibrée entre les chapitres, avec limitation des répétitions.</label></div>
          <div class="qmm-radio"><input type="radio" name="qmGenerationMode" value="custom"><label>Génération personnalisée : je choisis les questions communes et celles propres à chaque sujet.</label></div>
        </div>
        <p class="muted">Chaque sujet comporte cinq questions. Une question commune apparaît sur tous les sujets ; une question spécifique apparaît sur les sujets cochés.</p>
        <button class="primary" id="qmCreate">Charger les questions et préparer les sujets</button>
        <div id="qmSessionMsg" class="muted" aria-live="polite"></div>
        <div id="qmCustomPicker"></div>
        <div id="qmSubjects"></div>
      </section>
      <section class="card" style="padding:18px;margin-top:14px">
        <h3>Mémorisations enregistrées</h3>
        <p class="muted">Enregistre les sujets préparés pour les réutiliser, les modifier ou les attribuer à plusieurs classes. Une attribution crée une session indépendante par classe.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <input id="qmMemoName" placeholder="Nom de la mémorisation (ex. Mémo 1 – 6e)" style="flex:1;min-width:220px">
          <button class="primary" id="qmMemoSave" type="button" disabled>Enregistrer les sujets préparés</button>
          <button id="qmMemoCancel" type="button" style="display:none">Annuler la modification</button>
        </div>
        <p id="qmMemoMsg" class="muted" aria-live="polite"></p>
        <div id="qmMemoList"></div>
        <div id="qmMemoAssign" style="display:none;margin-top:12px;padding:12px;border:1px solid #bbb;border-radius:10px">
          <h4 id="qmAssignTitle">Attribuer aux classes</h4>
          <p class="muted">Sélectionne une ou plusieurs classes. Chaque classe recevra sa propre session, ses propres fiches et ses propres résultats.</p>
          <div id="qmClassChoices" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:6px"></div>
          <label style="display:block;margin-top:12px">Date de réalisation du QCU
            <input type="date" id="qmQcuDate" style="display:block;max-width:220px;margin-top:5px">
          </label>
          <label style="margin:12px 0">Mode d’attribution<select id="qmAssignmentMode"><option value="balanced">Rituel : un sujet par élève, répartition équilibrée</option><option value="history">Rituel : priorité aux questions moins rencontrées</option><option value="seating">Rituel : selon le plan de classe (voisins différents + historique)</option><option value="all">Historique : tous les sujets pour chaque élève</option></select></label><button id="qmSeatFromAssign" type="button">Gérer les plans de classe</button><p class="muted" id="qmAutoTerm">Le trimestre sera déterminé à partir de la date de réalisation du QCU.</p>
          <button class="primary" id="qmMemoAssignGo" type="button">Créer les sessions pour les classes sélectionnées</button>
          <button id="qmMemoAssignCancel" type="button">Fermer</button>
          <p id="qmAssignMsg" class="muted" aria-live="polite"></p>
        </div>
      </section>
      </section>
      <section id="qmPanelQr" role="tabpanel" aria-labelledby="qmTabQr" hidden style="display:none!important">
      <section class="card" style="padding:18px;margin-top:14px">
        <h3>Fiches élèves permanentes</h3><button id="qmSeatManager" type="button">Plans de classe</button>
        <p class="muted">Génère une seule fois les fiches de tous les élèves d'une classe. Le QR code identifie définitivement l'élève et ne dépend d'aucune mémorisation : conserve et plastifie sa fiche pour toute l'année.</p>
        <div class="qmm-fields" style="grid-template-columns:minmax(180px,1fr) auto;align-items:end">
          <label>Classe<select id="qmPermanentClass"><option value="">Chargement des classes…</option></select></label>
          <button class="primary" id="qmPrint" type="button" disabled>Générer les QR codes et grilles de la classe</button>
        </div>
        <p id="qmPermanentMsg" class="muted" aria-live="polite"></p>
        <div id="qmSheets"></div>
      </section>
      </section>
      <section id="qmPanelResults" role="tabpanel" aria-labelledby="qmTabResults" ${qcuView==="ritual"?'':'hidden style="display:none!important"'}>
        <section id="qmSessionControls" class="card" style="padding:18px;margin-top:14px">
          <h3>${qcuView==="ritual"?"Session à corriger":"Gestion des sessions et import de résultats"}</h3>
          <p class="muted">${qcuView==="ritual"?"Sélectionne la classe et la mémorisation.":"Consulte les attributions, gère les absences ou importe d’anciens résultats."}</p>
          <div class="qmm-fields" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">
            <label>Classe<select id="qmCorrectionClass"><option value="">Choisir une classe</option></select></label>
            <label>Mémorisation<select id="qmCorrectionMemo" disabled><option value="">Choisir une mémorisation</option></select></label>
            <button id="qmDeleteSession" type="button" disabled ${qcuView==="ritual"?"hidden":""} style="align-self:end;color:#a12622;border:1px solid #c66">Supprimer la session sélectionnée</button>
            <label>Sujet<select id="qmCorrectionSubject" disabled><option value="">Choisir un sujet</option></select></label>
          </div>
          <p id="qmCorrectionMsg" class="muted" aria-live="polite"></p><button class="primary" id="qmRitualButton" type="button" ${qcuView==="ritual"?"":"hidden"} title="Sélectionne une classe puis une mémorisation." disabled>Lancer le rituel / projeter les sujets</button> <button type="button" id="qmContinueMemo" hidden>Séance suivante du mémo</button>
          <div id="qmSubjectRoster" style="margin:10px 0"></div>
          <section id="qmOldImport" ${qcuView==="ritual"?"hidden":""} style="margin:12px 0;padding:14px;border:1px solid #c8d2df;border-radius:10px;background:#f8fafc">
            <h4 style="margin-top:0">Importer les résultats d'un ancien questionnaire</h4>
            <p class="muted">L'import des anciens fichiers concerne les sujets 1 à 4 uniquement (Nom, Sujet 1, Sujet 2, Sujet 3, Sujet 4). Pour les autres sujets, utilise le scanner ou la saisie papier.</p>
            <label>Fichier de résultats (.xlsx ou .csv)<input id="qmResultsFile" type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" disabled></label>
            <p class="muted" style="margin:8px 0 4px">Corrigé des quatre sujets — modifiable pour chaque import :</p>
            <div class="qmm-fields">
              <label>Sujet 1<input id="qmImportKey1" placeholder="Chargé depuis la mémorisation" autocomplete="off"></label>
              <label>Sujet 2<input id="qmImportKey2" placeholder="Chargé depuis la mémorisation" autocomplete="off"></label>
              <label>Sujet 3<input id="qmImportKey3" placeholder="Chargé depuis la mémorisation" autocomplete="off"></label>
              <label>Sujet 4<input id="qmImportKey4" placeholder="Chargé depuis la mémorisation" autocomplete="off"></label>
            </div>
            <label style="display:flex;align-items:center;gap:8px;margin-top:10px"><input id="qmImportReplace" type="checkbox"> Remplacer les résultats déjà enregistrés pour les élèves/sujets concernés</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              <button id="qmImportPreviewBtn" type="button" disabled>Analyser le fichier</button>
              <button id="qmImportConfirmBtn" class="primary" type="button" disabled>Importer les résultats</button>
            </div>
            <p id="qmImportMsg" class="muted" aria-live="polite"></p>
            <div id="qmImportPreviewHost"></div>
          </section>
          <div id="qmScanPanel" ${qcuView==="ritual"?"":"hidden"}><div id="qmScanTop"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <strong id="qmScanCount">Scanner QCU</strong><button id="qmCameraStart" type="button" disabled>Activer la caméra</button>
            <button id="qmCameraStop" type="button" disabled>Terminer</button>
          </div>
          <label style="display:flex;align-items:center;gap:6px;font-size:14px"><input id="qmAutoSave" type="checkbox" checked> Enregistrement automatique</label>
          </div>
          <video id="qmVideo" playsinline muted autoplay style="display:none;width:100%;max-width:600px;background:#111;margin-top:10px;border-radius:10px"></video>
          <div id="qmScanBottom"><p id="qmScanLast" role="status" aria-live="polite"></p>
          <p id="qmScanStatus" class="muted" aria-live="polite">Après activation, place une fiche entière dans le cadre : la lecture se déclenchera automatiquement.</p>
          <div id="qmReview"></div>
          <button id="qmCapture" type="button" disabled>Scanner manuellement</button></div></div>
      </section>
      <section id="qmResultsSummary" class="card" style="padding:18px;margin-top:14px" ${qcuView==="ritual"?"hidden":""}>
        <h3>Résultats et bilans</h3>
        <p class="muted">Consulte les résultats de tous les sujets, puis le bilan cumulatif des connaissances par chapitre sur l'année.</p>
        <div class="qmm-fields" style="grid-template-columns:minmax(180px,1fr) auto;align-items:end">
          <label>Classe<select id="qmResultsClass"><option value="">Choisir une classe</option></select></label>
          <button class="primary" id="qmResultsLoad" type="button">Afficher les résultats</button>
        </div>
        <p id="qmResultsMsg" class="muted" aria-live="polite"></p>
        <div id="qmResultsHost"></div>
        <div style="border-top:1px solid #ddd;margin-top:18px;padding-top:14px">
          <h3>Statistiques des questions</h3>
          <p class="muted">Fréquence d'apparition de chaque question dans les sujets préparés : vue cumulée par mémorisation et détail par session.</p>
          <button id="qmQuestionStatsLoad" type="button">Calculer les fréquences des questions</button>
          <p id="qmQuestionStatsMsg" class="muted" aria-live="polite"></p>
          <div id="qmQuestionStatsHost"></div>
        </div>
      </section>
      </section>
      </div>`;
    const ritual=qcuView==="ritual";
    if(!ritual)$("qmPanelResults").prepend($("qmResultsSummary"));
    $("qmQuickClass").onchange=()=>{try{localStorage.setItem("qcu-quick-last:"+window.qcuMemoUserId,$("qmQuickClass").value);}catch{}quickLoadClass();};
    $("qmQuickChapters").onchange=quickButtons;
    $("qmQuickSession").onchange=()=>{const classe=$("qmQuickClass").value;try{localStorage.setItem("qcu-quick:"+window.qcuMemoUserId+":"+classe,JSON.stringify({...quickPrefs(classe),lastSession:$("qmQuickSession").value}));}catch{}quickButtons();};
    $("qmQuickCreate").onclick=quickCreate;
    $("qmQuickNext").onclick=()=>quickActivate("next");
    $("qmQuickPrint").onclick=()=>quickActivate("print");
    $("qmQuickProject").onclick=()=>quickActivate("project");
    $("qmQuickScan").onclick=()=>quickActivate("scan");
    if(ritual)setupMobileTransfer();
    $("qmCsv").onchange = importCsv;
    $("qmCreate").onclick = prepareSubjects;
    $("qmMemoSave").onclick = saveMemo;
    $("qmMemoCancel").onclick = cancelMemoEdit;
    $("qmMemoAssignCancel").onclick = closeMemoAssign;
    $("qmQcuDate").onchange = updateQcuDateTerm;
    $("qmMemoAssignGo").onclick = assignMemoToClasses;
    $("qmRitualButton").onclick = launchRitual;
    $("qmContinueMemo").onclick=prepareExistingRitual;
    $("qmSeatManager").onclick = openSeatEditor;
    $("qmSeatFromAssign").onclick = openSeatEditor;
    $("qmPrint").onclick = printSheets;
    $("qmPermanentClass").onchange = loadPermanentRoster;
    $("qmCorrectionClass").onchange = loadCorrectionSessions;
    $("qmCorrectionMemo").onchange = loadCorrectionSubjects;
    $("qmDeleteSession").onclick = deleteSelectedSession;
    $("qmCorrectionSubject").onchange = activateCorrectionScanner;
    $("qmResultsFile").onchange = handleResultsImportFile;
    $("qmImportPreviewBtn").onclick = buildResultsImportPreview;
    $("qmImportConfirmBtn").onclick = confirmResultsImport;
    $("qmImportReplace").onchange = () => { if(qcuImportPreview) renderResultsImportPreview(); };
    $("qmCameraStart").onclick = startCamera;
    $("qmCameraStop").onclick = stopCamera;
    $("qmCapture").onclick = captureQr;
    $("qmAutoSave").onchange=()=>{scanCandidate=null;};
    $("qmResultsLoad").onclick = loadResults;
    $("qmQuestionStatsLoad").onclick = loadQuestionStats;
    $("qmLevel").onchange = loadBank;
    $("qmChapter").onchange = loadBank;
    $("qmSessionLevel").onchange = async () => {
      $("qmLevel").value = $("qmSessionLevel").value;
      await loadBank();
      await loadSessionChapters();
    };
    const names=["Generate","Bank","Qr","Plan","Results"],loaded=new Set();
    const loadTab=async name=>{
      if(loaded.has(name))return;
      loaded.add(name);
      try{
        if(name==="Generate")await Promise.all([loadSessionChapters(),loadMemos()]);
        if(name==="Bank")await loadBank();
        if(name==="Qr")await loadPermanentClasses();
        if(name==="Results")await loadResultsClasses();
      }catch(e){loaded.delete(name);console.error(e);}
    };
    const activateTab=async(name,focus=false)=>{
      for(const key of names){
        const selected=key===name,b=$("qmTab"+key),p=$("qmPanel"+key);
        b.setAttribute("aria-selected",String(selected));b.tabIndex=selected?0:-1;p.hidden=!selected;
        if(selected)p.style.removeProperty("display");else p.style.setProperty("display","none","important");
      }
      if(focus)$("qmTab"+name).focus();
      await loadTab(name);
    };
    for(const [i,name] of names.entries()){
      const tab=$("qmTab"+name);
      tab.onclick=()=>activateTab(name);
      tab.onkeydown=e=>{
        let next=null;
        if(e.key==="ArrowRight")next=names[(i+1)%names.length];
        if(e.key==="ArrowLeft")next=names[(i+names.length-1)%names.length];
        if(e.key==="Home")next=names[0];
        if(e.key==="End")next=names[names.length-1];
        if(next){e.preventDefault();activateTab(next,true);}
      };
    }
    if(ritual){await loadCorrectionClasses();await initQuick();}
    else {await Promise.all([activateTab("Generate"),loadCorrectionClasses()]);initPlanner();}
  }

  async function loadBank() {
    const db = client(), level = $("qmLevel")?.value, chapter = Number($("qmChapter")?.value);
    if (!db || !level || !Number.isInteger(chapter)) return;
    $("qmBankMsg").textContent = "Chargement…";
    const {data,error} = await db.from("qcu_questions")
      .select("id,niveau,chapitre,question_text,options,correct_option,active")
      .eq("created_by",window.qcuMemoUserId).eq("niveau",level).eq("chapitre",chapter)
      .eq("active",true).order("created_at");
    if (error) { $("qmBankMsg").textContent = "Erreur : "+error.message; return; }
    questions = data || [];
    $("qmBankMsg").textContent = `${questions.length} question(s) active(s) pour ${level}, chapitre ${chapter}.`;
    $("qmBankList").innerHTML = questions.map((q,i)=>`<details style="padding:8px;border-bottom:1px solid #ddd">
      <summary>${i+1}. ${esc(q.question_text)}</summary>
      <p>${["A","B","C","D"].map(k=>`${k}. ${esc(q.options?.[k]||"")}`).join(" · ")}</p>
      <small>Bonne réponse : ${esc(q.correct_option)}</small>
      <button type="button" data-qdel="${esc(q.id)}">Désactiver</button></details>`).join("");
    $("qmBankList").querySelectorAll("[data-qdel]").forEach(b=>b.onclick=()=>deactivateQuestion(b.dataset.qdel));
  }

  async function addQuestion() {
    const options = Object.fromEntries(["A","B","C","D"].map(k=>[k,$("qmOpt"+k).value.trim()]));
    const text = $("qmText").value.trim(), correct = $("qmCorrect").value;
    if (!text || Object.values(options).some(v=>!v)) return alert("Complète la question et les quatre propositions.");
    const row = {created_by:window.qcuMemoUserId,niveau:$("qmLevel").value,chapitre:Number($("qmChapter").value),
      question_text:text,options,correct_option:correct,active:true};
    const {error} = await client().from("qcu_questions").insert(row);
    if(error) return alert("Ajout impossible : "+error.message);
    $("qmText").value="";["A","B","C","D"].forEach(k=>$("qmOpt"+k).value="");
    await loadBank();
  }
  async function deactivateQuestion(id) {
    if(!confirm("Désactiver cette question ? Les sujets déjà créés conservent leur copie.")) return;
    const {error}=await client().from("qcu_questions").update({active:false}).eq("id",id).eq("created_by",window.qcuMemoUserId);
    if(error) alert(error.message); else loadBank();
  }
  function parseCsvLine(line, delimiter) {
    const out=[]; let s="", quoted=false;
    for(let i=0;i<line.length;i++){
      const c=line[i];
      if(c==='"' && line[i+1]==='"' && quoted){s+='"';i++;}
      else if(c==='"') quoted=!quoted;
      else if(c===delimiter && !quoted){out.push(s);s="";}
      else s+=c;
    }
    out.push(s); return out.map(x=>x.trim());
  }
  async function importCsv(ev) {
    const file=ev.target.files?.[0]; if(!file)return;
    try {
      const raw=(await file.text()).replace(/^\uFEFF/,"");
      const lines=raw.split(/\r?\n/).filter(x=>x.trim());
      if(!lines.length) return alert("Le fichier CSV est vide.");

      // Excel en français exporte généralement avec des points-virgules.
      // On repère la ligne d'en-tête même si Excel a ajouté une première ligne vide.
      let headerLine=-1, delimiter=";";
      for(let i=0;i<Math.min(lines.length,8);i++){
        const sem=parseCsvLine(lines[i],";").map(x=>x.toLowerCase());
        const comma=parseCsvLine(lines[i],",").map(x=>x.toLowerCase());
        const hasHeader=a=>["niveau","chapitre","question","a","b","c","d"].every(k=>a.includes(k));
        if(hasHeader(sem)){headerLine=i;delimiter=";";break;}
        if(hasHeader(comma)){headerLine=i;delimiter=",";break;}
      }
      if(headerLine<0) return alert("En-têtes non reconnus. Attendu : Niveau ; Chapitre ; Question ; A ; B ; C ; D ; Correcte.");
      const headers=parseCsvLine(lines[headerLine],delimiter).map(x=>x.toLowerCase());
      const index=(...names)=>headers.findIndex(h=>names.includes(h));
      const cols={level:index("niveau"),chapter:index("chapitre"),question:index("question"),A:index("a"),B:index("b"),C:index("c"),D:index("d"),correct:index("correcte","correct","bonne réponse","bonne reponse")};
      if(Object.values(cols).some(v=>v<0))return alert("Colonnes attendues : niveau, chapitre, question, A, B, C, D, correcte.");

      const rows=[]; let lastLevel="", lastChapter="";
      for(let lineNo=headerLine+1;lineNo<lines.length;lineNo++){
        const v=parseCsvLine(lines[lineNo],delimiter);
        if(v.every(x=>!x)) continue;
        // Les cellules Niveau et Chapitre peuvent être laissées vides après la première question :
        // on reprend alors les dernières valeurs renseignées (format courant d'Excel).
        if(v[cols.level]) lastLevel=v[cols.level];
        if(v[cols.chapter]) lastChapter=v[cols.chapter];
        const level=lastLevel, chapter=Number(lastChapter), q=v[cols.question];
        const options={A:v[cols.A],B:v[cols.B],C:v[cols.C],D:v[cols.D]};
        const correct=(v[cols.correct]||"").toUpperCase();
        if(!levels.includes(level)||!Number.isInteger(chapter)||chapter<1||!q||
           Object.values(options).some(x=>!x)||!["A","B","C","D"].includes(correct)){
          return alert(`Import annulé : ligne ${lineNo+1} invalide. Vérifie le niveau, le chapitre, la question, les quatre propositions et la bonne réponse.`);
        }
        rows.push({created_by:window.qcuMemoUserId,niveau:level,chapitre:chapter,question_text:q,options,correct_option:correct,active:true});
      }
      if(!rows.length)return alert("Aucune question exploitable trouvée dans le fichier.");
      const {error}=await client().from("qcu_questions").insert(rows);
      if(error)alert("Import impossible : "+error.message);
      else {
        alert(`${rows.length} questions importées avec succès.`);
        if($("qmLevel"))$("qmLevel").value=rows[0].niveau;
        if($("qmChapter"))$("qmChapter").value=String(rows[0].chapitre);
        await loadBank();
      }
    } catch(err) {
      alert("Lecture du CSV impossible : "+(err.message||err));
    } finally {
      ev.target.value="";
    }
  }

  async function loadSessionChapters(selected = []) {
    const host = $("qmChapterChoices");
    if (!host) return;
    const level = $("qmSessionLevel")?.value;
    const {data, error} = await client().from("qcu_questions")
      .select("chapitre").eq("created_by", window.qcuMemoUserId)
      .eq("niveau", level).eq("active", true).order("chapitre");
    if (error) {
      host.innerHTML = `<p class="muted">Impossible de charger les chapitres : ${esc(error.message)}</p>`;
      return;
    }
    const chapters = [...new Set((data || []).map(x => Number(x.chapitre)).filter(Number.isInteger))]
      .sort((a,b) => a-b);
    if (!chapters.length) {
      host.innerHTML = '<p class="muted">Aucun chapitre avec des questions actives pour ce niveau.</p>';
      return;
    }
    const wanted = new Set((selected || []).map(Number));
    host.innerHTML = chapters.map(n => `<label class="qmm-chapter-option">
      <input type="checkbox" class="qm-chapter-choice" value="${n}" ${wanted.has(n) ? "checked" : ""}> <span>Chapitre ${n}</span></label>`).join("");
  }

  function selectedSessionChapters() {
    return [...document.querySelectorAll("#qmChapterChoices .qm-chapter-choice:checked")]
      .map(el => Number(el.value)).filter(Number.isInteger).sort((a,b)=>a-b);
  }

  function shuffle(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  // Tirage équilibré : cinq questions distinctes par sujet, chapitres variés,
  // nombre total de sujets réglable et refus des compositions identiques.
  function enoughDifferentSubjects(n,count){
    if(n<5)return false;
    let comb=1;
    for(let k=1;k<=5;k++){comb=comb*(n-k+1)/k;if(comb>=count)return true;}
    return comb>=count;
  }
  function balancedSubjects(pool,count,fixed=[]){
    const bank=[...new Map(pool.map(q=>[String(q.id),q])).values()];
    if(!validCount(count))throw Error("Choisis un nombre entier de sujets entre 4 et 20.");
    if(!enoughDifferentSubjects(bank.length,count))throw Error("Pas assez de questions pour créer autant de sujets différents. Ajoute des questions ou réduis le nombre de sujets.");
    const questionUses=new Map(),chapterUses=new Map(),signatures=new Set(),out=[];
    for(let i=0;i<count;i++){
      const mandatory=[...new Map((fixed[i]||[]).map(q=>[String(q.id),q])).values()];
      if(mandatory.length>5)throw Error(`Le sujet ${i+1} a plus de cinq questions imposées.`);
      let candidate=null;
      for(let attempt=0;attempt<200&&!candidate;attempt++){
        const picked=[...mandatory],ids=new Set(picked.map(q=>String(q.id)));
        while(picked.length<5){
          const chapterInSubject=new Map();
          for(const q of picked){const key=String(q.chapitre??"?");chapterInSubject.set(key,(chapterInSubject.get(key)||0)+1);}
          let best=null,bestScore=Infinity;
          for(const q of bank){
            const id=String(q.id);if(ids.has(id))continue;
            const chapter=String(q.chapitre??"?");
            const score=(chapterInSubject.get(chapter)||0)*1000
              +(chapterUses.get(chapter)||0)*50+(questionUses.get(id)||0)*3
              +Math.random()*Math.min(200,20+attempt*2);
            if(score<bestScore){bestScore=score;best=q;}
          }
          if(!best)break;
          picked.push(best);ids.add(String(best.id));
        }
        if(picked.length!==5)break;
        const sig=picked.map(q=>String(q.id)).sort().join("|");
        if(signatures.has(sig))continue;
        signatures.add(sig);candidate=shuffle(picked);
      }
      if(!candidate)throw Error(`Impossible de créer ${count} sujets tous différents avec les contraintes choisies. Ajoute des questions ou diminue les contraintes.`);
      out.push(candidate);
      for(const q of candidate){
        const id=String(q.id),chapter=String(q.chapitre??"?");
        questionUses.set(id,(questionUses.get(id)||0)+1);
        chapterUses.set(chapter,(chapterUses.get(chapter)||0)+1);
      }
    }
    return out;
  }

  function renderPreparedSubjects() {
    const host = $("qmSubjects");
    $("qmMemoSave").disabled = !validMemoContent(preparedSubjects);
    const chapterTotals=new Map();
    for(const arr of preparedSubjects)for(const q of arr)if(q.chapitre!=null){
      const chapter=Number(q.chapitre);
      chapterTotals.set(chapter,(chapterTotals.get(chapter)||0)+1);
    }
    host.innerHTML = `
      <p class="muted" style="margin:12px 0">Déplace une question sur une autre pour la réordonner ou l’échanger entre deux sujets. Chaque sujet conserve cinq questions.</p>
      ${chapterTotals.size?`<p class="muted"><strong>Répartition :</strong> ${[...chapterTotals.entries()].sort((a,b)=>a[0]-b[0]).map(([c,n])=>`Chapitre ${esc(c)} : ${n} question(s)`).join(" · ")}</p>`:""}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">
        ${preparedSubjects.map((arr,i)=>`<article data-qm-subject="${i}" style="border:1px solid #bbb;border-radius:10px;padding:10px;margin:0;min-width:0">
          <h4 style="margin:4px 0 10px">Sujet ${i+1}</h4>
           <small class="muted">${[...new Set(arr.map(q=>q.chapitre).filter(Boolean))].sort((a,b)=>a-b).map(c=>`Chap. ${esc(c)}`).join(" · ")}</small>
          <ol style="padding-left:28px;margin:0">${arr.map((q,j)=>`<li draggable="true" data-qm-subject="${i}" data-qm-question="${j}" style="padding:8px 6px;margin:5px 0;border:1px solid #ddd;border-radius:7px;background:var(--card-bg, #fff);cursor:grab;touch-action:pan-y">
            <span>${esc(q.question_text)}</span>
            <small style="display:block;color:var(--muted,#666);margin-top:4px">Chapitre ${esc(q.chapitre??"?")} · Glisser pour échanger</small>
          </li>`).join("")}</ol>
        </article>`).join("")}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 8px">
        <button type="button" id="qmExportSubjects">Exporter les ${preparedSubjects.length} sujets en PDF</button>
      </div>
      <p class="muted">Les sujets sont prêts. Enregistre-les dans la banque, puis utilise « Attribuer aux classes » pour créer les sessions et les fiches élèves.</p>`;
    const exportButton = $("qmExportSubjects");
    if (exportButton) exportButton.addEventListener("click", ()=>exportSubjectsPdf());

    host.querySelectorAll("li[draggable='true']").forEach(item => {
      item.addEventListener("dragstart", ev => {
        ev.dataTransfer.effectAllowed = "move";
        ev.dataTransfer.setData("text/plain", `${item.dataset.qmSubject}:${item.dataset.qmQuestion}`);
        item.style.opacity = ".45";
      });
      item.addEventListener("dragend", () => { item.style.opacity = "1"; });
      item.addEventListener("dragover", ev => {
        ev.preventDefault();
        ev.dataTransfer.dropEffect = "move";
        item.style.outline = "2px dashed #4386b5";
      });
      item.addEventListener("dragleave", () => { item.style.outline = ""; });
      item.addEventListener("drop", ev => {
        ev.preventDefault();
        item.style.outline = "";
        const raw = ev.dataTransfer.getData("text/plain");
        const [fromSubject, fromQuestion] = raw.split(":").map(Number);
        const toSubject = Number(item.dataset.qmSubject);
        const toQuestion = Number(item.dataset.qmQuestion);
        if (![fromSubject,fromQuestion,toSubject,toQuestion].every(Number.isInteger)) return;
        if (!preparedSubjects[fromSubject] || !preparedSubjects[toSubject] ||
            !preparedSubjects[fromSubject][fromQuestion] || !preparedSubjects[toSubject][toQuestion]) return;
        if (fromSubject === toSubject && fromQuestion === toQuestion) return;

        if (fromSubject === toSubject) {
          const [moved] = preparedSubjects[fromSubject].splice(fromQuestion,1);
          preparedSubjects[toSubject].splice(toQuestion,0,moved);
        } else {
          const incoming=preparedSubjects[toSubject][toQuestion],outgoing=preparedSubjects[fromSubject][fromQuestion];
          if(preparedSubjects[fromSubject].some((q,j)=>j!==fromQuestion&&String(q.id)===String(incoming.id)) ||
             preparedSubjects[toSubject].some((q,j)=>j!==toQuestion&&String(q.id)===String(outgoing.id))){
            alert("Échange refusé : une question ne peut pas figurer deux fois dans un même sujet.");
            return;
          }
          [preparedSubjects[fromSubject][fromQuestion],preparedSubjects[toSubject][toQuestion]]=[incoming,outgoing];
        }
        renderPreparedSubjects();
      });
    });
  }

  function exportSubjectsPdf(sets=preparedSubjects,customTitle=null,customLevel=null,customChapters=null,printWindow=null) {
    if (!validMemoContent(sets)) {
      return alert("Prépare d'abord des sujets de cinq questions.");
    }
    const title = customTitle || $("qmTitle")?.value.trim() || "Mémorisation active";
    const level = customLevel || $("qmSessionLevel")?.value || "";
    const chapters = customChapters || selectedSessionChapters();
    const pages = sets.map((arr, i) => `<article class="subject-page">
      <header><div><h1>${esc(title)}</h1><p>${esc(level)} · ${chapters.length ? `Chapitres ${chapters.join(", ")}` : ""}</p></div><strong>SUJET ${i+1}</strong></header>
      <ol>${arr.map(q => `<li><p>${esc(q.question_text)}</p><ul>${["A","B","C","D"].map(k => `<li><b>${k}.</b> ${esc(q.options?.[k] ?? "")}</li>`).join("")}</ul></li>`).join("")}</ol>
    </article>`).join("");
    const w = printWindow || window.open("", "_blank");
    if (!w) return alert("Autorise les fenêtres pop-up pour exporter les sujets.");
    w.document.open();
    w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(title)} — Sujets</title><style>@import url(svt-fonts.css);
      @page{size:A4;margin:16mm}*{box-sizing:border-box}body{font:11pt Nunito,Arial,sans-serif;color:#111;margin:0}
      .subject-page{page-break-after:always;break-after:page;min-height:260mm}.subject-page:last-child{page-break-after:auto;break-after:auto}
      header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #333;padding-bottom:8mm;margin-bottom:8mm;gap:10mm}
      h1{font-size:19pt;margin:0 0 4mm}header p{margin:0;color:#555}header strong{font-size:17pt;white-space:nowrap}
      ol{padding-left:8mm;margin:0}ol>li{padding-left:2mm;margin:0 0 8mm;break-inside:avoid}
      ol>li>p{font-weight:600;margin:0 0 3mm;line-height:1.4}ul{list-style:none;padding:0;margin:0 0 0 3mm}
      ul li{margin:2mm 0;line-height:1.35} @media screen{body{background:#eee}.subject-page{background:white;width:210mm;min-height:297mm;margin:12px auto;padding:16mm;box-shadow:0 1px 8px #bbb}}
    </style></head><body>${pages}<script>window.addEventListener('load',()=>{setTimeout(()=>window.print(),350)});<\/script></body></html>`);
    w.document.close();
  }

  function memoSnapshot() {
    return preparedSubjects.map((arr,i)=>arr.map((q,j)=>({
      id:q.id ?? null, question_text:q.question_text, options:q.options, chapitre:Number(q.chapitre)||null,
      correct_option:q.correct_option, position:j+1, subject:i+1
    })));
  }
  function validMemoContent(content) {
    return Array.isArray(content) && validCount(content.length) && content.every(a=>Array.isArray(a)&&a.length===5&&a.every(q=>q&&typeof q.question_text==="string"&&q.options&&typeof q.correct_option==="string"));
  }
  async function loadMemos() {
    const {data,error}=await client().from("qcu_memos").select("id,nom,niveau,chapitres,contenu,created_at,updated_at").eq("created_by",window.qcuMemoUserId).order("updated_at",{ascending:false});
    if(error){$("qmMemoMsg").textContent="Banque de mémorisations indisponible : "+error.message+". Vérifie que le script SQL a été exécuté.";return;}
    savedMemos=data||[]; renderMemos();
  }
  function renderMemos() {
    const host=$("qmMemoList"); if(!host)return;
    if(!savedMemos.length){host.innerHTML='<p class="muted">Aucune mémorisation enregistrée pour le moment.</p>';return;}
    host.innerHTML=savedMemos.map(m=>`<article style="border:1px solid #ddd;border-radius:9px;padding:10px;margin:8px 0">
      <strong>${esc(m.nom)}</strong> <span class="muted">· ${esc(m.niveau)} · ${esc((m.chapitres||[]).join(", "))} · ${esc(m.contenu?.length||0)} sujets / ${esc((m.contenu?.length||0)*5)} questions</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
        <button type="button" data-memo-open="${esc(m.id)}">Ouvrir / modifier</button>
        <button type="button" data-memo-duplicate="${esc(m.id)}">Dupliquer</button>
        <button type="button" data-memo-assign="${esc(m.id)}">Attribuer aux classes</button>
        <button type="button" data-memo-delete="${esc(m.id)}">Supprimer</button>
      </div></article>`).join("");
    host.querySelectorAll("[data-memo-open]").forEach(b=>b.onclick=()=>openMemo(b.dataset.memoOpen));
    host.querySelectorAll("[data-memo-duplicate]").forEach(b=>b.onclick=()=>duplicateMemo(b.dataset.memoDuplicate));
    host.querySelectorAll("[data-memo-assign]").forEach(b=>b.onclick=()=>showMemoAssign(b.dataset.memoAssign));
    host.querySelectorAll("[data-memo-delete]").forEach(b=>b.onclick=()=>deleteMemo(b.dataset.memoDelete));
  }
  async function saveMemo() {
    if(!validMemoContent(preparedSubjects))return alert("Prépare d'abord des sujets de cinq questions.");
    const nom=$("qmMemoName").value.trim(); if(!nom)return alert("Donne un nom à cette mémorisation.");
    const chapters=selectedSessionChapters();
    if(!chapters.length)return alert("Sélectionne au moins un chapitre pour cette mémorisation.");
    const row={created_by:window.qcuMemoUserId,nom,niveau:$("qmSessionLevel").value,chapitres:chapters,contenu:memoSnapshot(),updated_at:new Date().toISOString()};
    let result;
    if(editingMemoId) result=await client().from("qcu_memos").update(row).eq("id",editingMemoId).eq("created_by",window.qcuMemoUserId);
    else result=await client().from("qcu_memos").insert(row);
    if(result.error)return alert("Enregistrement impossible : "+result.error.message);
    $("qmMemoMsg").textContent=editingMemoId?"Modifications enregistrées.":"Mémorisation ajoutée à la banque.";
    editingMemoId=null;$("qmMemoName").value="";$("qmMemoCancel").style.display="none";$("qmMemoSave").textContent="Enregistrer les sujets préparés";
    await loadMemos();
  }
  function cancelMemoEdit(){editingMemoId=null;$("qmMemoName").value="";$("qmMemoCancel").style.display="none";$("qmMemoSave").textContent="Enregistrer les sujets préparés";$("qmMemoMsg").textContent="Modification annulée.";}
  async function openMemo(id) {
    const m=savedMemos.find(x=>x.id===id);if(!m)return;
    if(!validMemoContent(m.contenu))return alert("Le contenu de cette mémorisation est incomplet ou incompatible.");
    preparedSubjects=m.contenu.map(a=>a.map(q=>({...q})));
     $("qmSubjectCount").value=String(preparedSubjects.length);
    $("qmSessionLevel").value=m.niveau;$("qmLevel").value=m.niveau;
    if(m.chapitres?.length)$("qmChapter").value=m.chapitres[0];
    await loadSessionChapters(m.chapitres || [Number($("qmChapter").value)]);
    $("qmMemoName").value=m.nom;editingMemoId=m.id;
    $("qmMemoCancel").style.display="inline-block";$("qmMemoSave").textContent="Enregistrer les modifications";
    $("qmCustomPicker").innerHTML="";renderPreparedSubjects();
    $("qmSessionMsg").textContent="Mémorisation chargée. Tu peux déplacer les questions puis enregistrer les modifications ou l'attribuer aux classes.";
    $("qmMemoMsg").textContent="Tu modifies une copie de travail : l'original ne change qu'après avoir cliqué sur Enregistrer les modifications.";
  }
  async function duplicateMemo(id) {
    const m=savedMemos.find(x=>x.id===id);if(!m)return;
    const name=prompt("Nom de la copie :",m.nom+" (copie)");if(!name?.trim())return;
    const {error}=await client().from("qcu_memos").insert({created_by:window.qcuMemoUserId,nom:name.trim(),niveau:m.niveau,chapitres:m.chapitres||[],contenu:m.contenu});
    if(error)return alert("Duplication impossible : "+error.message);
    await loadMemos();
  }
  async function deleteMemo(id) {
    const m=savedMemos.find(x=>x.id===id);if(!m||!confirm(`Supprimer définitivement « ${m.nom} » ? Les sessions déjà créées ne seront pas supprimées.`))return;
    const {error}=await client().from("qcu_memos").delete().eq("id",id).eq("created_by",window.qcuMemoUserId);
    if(error)return alert("Suppression impossible : "+error.message);
    await loadMemos();
  }
  async function showMemoAssign(id) {
    const m=savedMemos.find(x=>x.id===id);if(!m)return;
    if(!validMemoContent(m.contenu))return alert("Contenu de mémorisation invalide.");
    assigningMemo=m;$("qmAssignTitle").textContent="Attribuer « "+m.nom+" » aux classes";
    $("qmQcuDate").value=localDateISO();
    updateQcuDateTerm();
    $("qmAssignMsg").textContent="Chargement des classes…";$("qmMemoAssign").style.display="block";
    const {data,error}=await client().from("Eleves").select("classe").order("classe");
    if(error){$("qmAssignMsg").textContent="Impossible de charger les classes : "+error.message;return;}
    const classes=[...new Set((data||[]).map(x=>(x.classe||"").trim()).filter(c=>c && c.toLowerCase().startsWith(m.niveau.toLowerCase())))].sort((a,b)=>a.localeCompare(b,"fr",{numeric:true}));
    if(!classes.length){$("qmClassChoices").innerHTML="";$("qmAssignMsg").textContent="Aucune classe trouvée dans la table Eleves.";return;}
    $("qmClassChoices").innerHTML=classes.map((c,i)=>`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" value="${esc(c)}" id="qmClassPick${i}"> ${esc(c)}</label>`).join("");
    $("qmAssignMsg").textContent=`${classes.length} classe(s) disponibles.`;
  }
  function updateQcuDateTerm(){
    const date=$("qmQcuDate")?.value||"";
    const term=termForDate(date);
    $("qmAutoTerm").textContent=date
      ? `Date du QCU : ${date} · ${termLabel(term)}`
      : "Choisis la date à laquelle le QCU a réellement été réalisé.";
  }
  function closeMemoAssign(){assigningMemo=null;$("qmMemoAssign").style.display="none";}
  async function assignMemoToClasses() {
    const m=assigningMemo;if(!m)return;
    const chosen=[...$("qmClassChoices").querySelectorAll("input:checked")].map(x=>x.value);
    if(!chosen.length)return alert("Sélectionne au moins une classe.");
    const qcuDate=$("qmQcuDate")?.value||"";
    const qcuTerm=termForDate(qcuDate);
    if(!qcuDate)return alert("Indique la date de réalisation du QCU.");
    if(!qcuTerm)return alert("La date choisie est en dehors des trois trimestres définis.");
    const mode=$("qmAssignmentMode").value;
    const btn=$("qmMemoAssignGo");btn.disabled=true;$("qmAssignMsg").textContent="Préparation des sessions…";
    const rosters=[];
    for(const classe of chosen){const {data,error}=await client().from("Eleves").select("id,nom,prenom,classe").eq("classe",classe).order("nom").order("prenom");if(error){$("qmAssignMsg").textContent=`Erreur pour ${classe} : ${error.message}`;btn.disabled=false;return;}if(!data?.length){$("qmAssignMsg").textContent=`Aucun élève trouvé pour ${classe}. Aucune session créée.`;btn.disabled=false;return;}rosters.push({classe,students:data});}
    if(mode==="seating"){
      for(const r of rosters){
        const result=await readSeatPlan(r.classe,r.students);r.plan=result.plan;
        if(!completePlan(r.plan,r.students)){$("qmAssignMsg").textContent="Plan de classe incomplet ou absent pour "+r.classe+". "+result.message+" Ouvre « Gérer les plans de classe ». Aucune session créée.";btn.disabled=false;return;}
        if(!result.synced&&!confirm(r.classe+" : "+result.message+" Utiliser cette copie locale pour le rituel ?")){$("qmAssignMsg").textContent="Attribution annulée. Aucune session créée.";btn.disabled=false;return;}
      }
    }
    const done=[],failed=[],created=[];
    for(const r of rosters){
      try{
        const history=["history","seating"].includes(mode)?await ritualHistory(r.classe,qcuDate):new Map();
        const picks=mode==="all"?null:mode==="seating"?seatRitualPicks(r.students,m.contenu,r.plan,history):ritualPicks(r.students,m.contenu,history);
        const res=await createSessionForClass(r.classe,r.students,m.contenu,m.niveau,m.chapitres,qcuDate,qcuTerm,m.nom,picks);
        if(res.error)failed.push(r.classe+" : "+res.error);else {done.push(r.classe);created.push(res.session);}
      }catch(e){failed.push(r.classe+" : "+e.message);}
    }
    $("qmAssignMsg").textContent=`Sessions créées : ${done.join(", ")||"aucune"}. ${failed.length?"Échecs : "+failed.join(" ; "):"Toutes les classes ont été traitées."}`;
    btn.disabled=false;
    if(done.length){
      await loadCorrectionClasses();
      if(created.length===1){$("qmCorrectionClass").value=created[0].classe;await loadCorrectionSessions();$("qmCorrectionMemo").value=created[0].id;await loadCorrectionSubjects();}
      alert("Sessions créées pour : "+done.join(", ")+". Les cartes individuelles permanentes restent utilisables.");
    }
  }

  function renderCustomQuestionPicker() {
    const host = $("qmCustomPicker");
    if (!host) return;
    host.innerHTML = `
      <div style="margin-top:12px;padding:12px;border:1px solid #4386b5;border-radius:10px">
        <h4 style="margin:0 0 6px">Composer les ${qcuCount()} sujets</h4>
        <p class="muted">Pour chaque question, coche « Commune » pour l'imposer à tous les sujets, ou coche les sujets concernés. Laisse les autres cases vides pour que le logiciel tire les questions au sort.</p>
        <div style="overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;min-width:620px">
            <thead><tr><th style="text-align:left;padding:6px">Question</th><th>Commune</th>${Array.from({length:qcuCount()},(_,i)=>`<th>Sujet ${i+1}</th>`).join("")}</tr></thead>
            <tbody>${sessionQuestionPool.map((q,i)=>`<tr style="border-top:1px solid #ddd">
              <td style="padding:7px;min-width:260px">Chap. ${esc(q.chapitre)} · ${esc(q.question_text)}</td>
              <td style="text-align:center"><input type="checkbox" class="qm-force-common" data-q-index="${i}" aria-label="Question commune"></td>
              ${Array.from({length:qcuCount()},(_,j)=>`<td style="text-align:center;min-width:55px"><input type="checkbox" class="qm-force-subject" data-q-index="${i}" data-subject="${j}" aria-label="Imposer au sujet ${j+1}"></td>`).join("")}
            </tr>`).join("")}</tbody>
          </table>
        </div>
        <p id="qmCustomStatus" class="muted" aria-live="polite"></p>
        <button type="button" class="primary" id="qmComposeCustom">Générer les ${qcuCount()} sujets avec ma sélection</button>
      </div>`;
    host.querySelectorAll('.qm-force-common').forEach(el=>el.addEventListener('change',()=>{
      if(el.checked) host.querySelectorAll(`.qm-force-subject[data-q-index="${el.dataset.qIndex}"]`).forEach(x=>x.checked=false);
    }));
    host.querySelectorAll('.qm-force-subject').forEach(el=>el.addEventListener('change',()=>{
      if(el.checked){const common=host.querySelector(`.qm-force-common[data-q-index="${el.dataset.qIndex}"]`);if(common)common.checked=false;}
    }));
    $("qmComposeCustom").onclick = composeCustomSubjects;
  }

  function composeCustomSubjects() {
    const host=$("qmCustomPicker"),count=qcuCount();
    const commonIndexes=[...host.querySelectorAll(".qm-force-common:checked")].map(x=>Number(x.dataset.qIndex));
    const fixed=Array.from({length:count},(_,i)=>{
      const specific=[...host.querySelectorAll(`.qm-force-subject[data-subject="${i}"]:checked`)].map(x=>Number(x.dataset.qIndex));
      return [...new Set([...commonIndexes,...specific])].map(j=>sessionQuestionPool[j]).filter(Boolean);
    });
    const tooMany=fixed.findIndex(a=>a.length>5);
    if(tooMany>=0){$("qmCustomStatus").textContent=`Le sujet ${tooMany+1} comporte plus de cinq questions imposées.`;return;}
    try{preparedSubjects=balancedSubjects(sessionQuestionPool,count,fixed);}
    catch(error){$("qmCustomStatus").textContent=error.message;return;}
    host.innerHTML='<p class="muted">Sujets personnalisés générés. Tu peux réorganiser les questions ci-dessous.</p>';
    renderPreparedSubjects();
    $("qmSessionMsg").textContent=`${count} sujets personnalisés générés, avec ${commonIndexes.length} question(s) commune(s) et un complément réparti entre les chapitres.`;
  }

  async function prepareSubjects() {
    const db=client(), level=$("qmSessionLevel").value, chapters=selectedSessionChapters();
    if(!validCount(qcuCount()))return alert("Choisis un nombre entier de sujets entre 4 et 20.");
    if(!chapters.length)return alert("Sélectionne au moins un chapitre.");
    if(level!==$("qmLevel").value)return alert("Le niveau de la banque et celui de la session doivent être identiques.");
    const {data:qs,error:qe}=await db.from("qcu_questions").select("*").eq("created_by",window.qcuMemoUserId)
      .eq("niveau",level).in("chapitre",chapters).eq("active",true);
    if(qe)return alert(qe.message);
    if((qs||[]).length<5)return alert(`Il faut au moins 5 questions actives différentes au total dans les chapitres sélectionnés pour composer un sujet de cinq questions. Il y en a ${(qs||[]).length}.`);
    sessionQuestionPool=qs||[];
    if(!enoughDifferentSubjects(new Set(sessionQuestionPool.map(q=>String(q.id))).size,qcuCount()))
      return alert("Impossible de composer autant de sujets différents. Ajoute des questions à la banque ou diminue le nombre de sujets.");
    preparedSubjects=[];$("qmMemoSave").disabled=true;
    const mode=document.querySelector('input[name="qmGenerationMode"]:checked')?.value||"auto";
    $("qmSubjects").innerHTML="";
    if(mode==="custom"){
      renderCustomQuestionPicker();
      $("qmSessionMsg").textContent=`Chapitres ${chapters.join(", ")} · ${sessionQuestionPool.length} questions disponibles. Sélectionne les questions à imposer, puis génère les sujets.`;
      return;
    }
    $("qmCustomPicker").innerHTML="";
    const pool=shuffle(sessionQuestionPool);
    try{preparedSubjects=balancedSubjects(pool,qcuCount());}
    catch(error){$("qmSessionMsg").textContent=error.message;return;}
    renderPreparedSubjects();
    $("qmSessionMsg").textContent=`Chapitres ${chapters.join(", ")} · ${sessionQuestionPool.length} questions disponibles. Réorganise les questions si nécessaire, puis enregistre les sujets dans la banque.`;
  }

  async function createSessionForClass(classe, roster, memoSubjects, level, chapters, date_qcu, term, title, picks=null) {
    const db=client(),user=window.qcuMemoUserId;
    if(!validMemoContent(memoSubjects))return {error:"La mémorisation est invalide : vérifie le nombre de sujets et les cinq questions de chacun."};
    const automaticTerm=termForDate(date_qcu);
    if(!automaticTerm)return {error:"La date du QCU est en dehors des trois trimestres définis."};
    if(Number(term)!==automaticTerm)return {error:"Le trimestre ne correspond pas à la date du QCU."};
    const {data:s,error:se}=await db.from("qcu_sessions").insert({created_by:user,classe,trimestre:automaticTerm,titre:title,date_qcu,statut:"brouillon",niveau:level,chapitres:chapters||[]}).select().single();
    if(se)return {error:se.message};
    const subjectIds=[];
    for(let i=0;i<memoSubjects.length;i++){
      const code=String(i+1);
      const {data:sub,error}=await db.from("qcu_sujets").insert({created_by:user,session_id:s.id,code,titre:"Sujet "+code}).select().single();
      if(error)return {error:`${error.message} (session ${classe} déjà créée)`};
      subjectIds.push(sub.id);
      const rows=memoSubjects[i].map((q,j)=>({created_by:user,sujet_id:sub.id,question_id:q.id||null,chapitre_snapshot:Number(q.chapitre)||null,position:j+1,question_text_snapshot:q.question_text,options_snapshot:q.options,correct_option_snapshot:q.correct_option}));
      const {error:qe}=await db.from("qcu_sujet_questions").insert(rows);
      if(qe)return {error:`${qe.message} (session ${classe} partiellement créée)`};
    }
    const attrs=[];
    for(const student of roster)for(let i=0;i<memoSubjects.length;i++)if(!picks||picks.get(String(student.id))===i)attrs.push({created_by:user,session_id:s.id,sujet_id:subjectIds[i],eleve_id:student.id,classe,statut:"attribue"});
    const {error:ae}=await db.from("qcu_attributions").insert(attrs);
    if(ae)return {error:`${ae.message} (sujets créés mais attributions non terminées pour ${classe})`};
    return {session:s};
  }

  function ensureQr() {
    if(window.QRCode)return Promise.resolve();
    if(qrPromise)return qrPromise;
    qrPromise=new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
      s.onload=()=>window.QRCode?resolve():reject(Error("Librairie QR indisponible"));s.onerror=()=>reject(Error("Impossible de charger la librairie QR"));document.head.appendChild(s);});
    return qrPromise;
  }
  async function loadPermanentClasses() {
    const select=$("qmPermanentClass");
    if(!select)return;
    const {data,error}=await client().from("Eleves").select("classe").order("classe");
    if(error){select.innerHTML='<option value="">Erreur de chargement</option>';$("qmPermanentMsg").textContent="Impossible de charger les classes : "+error.message;return;}
    const classes=[...new Set((data||[]).map(x=>(x.classe||"").trim()).filter(Boolean))]
      .sort((a,b)=>a.localeCompare(b,"fr",{numeric:true}));
    select.innerHTML='<option value="">Choisir une classe</option>'+classes.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
    $("qmPrint").disabled=true;
    $("qmPermanentMsg").textContent=classes.length?`${classes.length} classe(s) disponible(s). Sélectionne une classe pour générer les fiches permanentes.`:"Aucune classe trouvée dans la table Eleves.";
  }

  async function loadPermanentRoster() {
    const classe=$("qmPermanentClass").value;
    $("qmSheets").innerHTML="";
    $("qmPrint").disabled=!classe;
    if(!classe){permanentStudents=[];$("qmPermanentMsg").textContent="";return;}
    $("qmPermanentMsg").textContent=`Chargement des élèves de ${classe}…`;
    const {data,error}=await client().from("Eleves").select("id,nom,prenom,classe")
      .eq("classe",classe).order("nom").order("prenom");
    if(error){permanentStudents=[];$("qmPrint").disabled=true;$("qmPermanentMsg").textContent="Erreur : "+error.message;return;}
    permanentStudents=data||[];
    $("qmPermanentMsg").textContent=permanentStudents.length
      ? `${permanentStudents.length} élève(s) trouvé(s) pour ${classe}. Les QR codes sont permanents : tu peux réimprimer les fiches en cas de perte.`
      : `Aucun élève trouvé pour ${classe}.`;
    $("qmPrint").disabled=!permanentStudents.length;
  }

  async function printSheets() {
    if(!permanentStudents.length)return alert("Sélectionne d'abord une classe.");
    try{await ensureQr();}catch(e){return alert(e.message);}
    // 2 fiches grand format par page A4 : 18 × 13 cm, adaptées aux boîtes.
    const chunks=[];
    for(let i=0;i<permanentStudents.length;i+=2)chunks.push(permanentStudents.slice(i,i+2));
    const pages=chunks.map(group=>`<section class="print-page">${group.map(st=>`<article class="sheet">
      <svg class="omr-markers" viewBox="0 0 1800 1300" aria-hidden="true">
        <rect x="19" y="19" width="22" height="22" fill="#000"/>
        <rect x="1759" y="19" width="22" height="22" fill="#000"/>
        <rect x="1759" y="1259" width="22" height="22" fill="#000"/>
        <rect x="19" y="1259" width="22" height="22" fill="#000"/>
      </svg>
      <div class="head">
        <div class="identity"><h2>FICHE-RÉPONSE</h2><p class="student"><b>${esc(st.prenom)} ${esc(st.nom)}</b></p><p class="class">${esc(st.classe)}</p></div>
        <div class="qr" data-student="${esc(st.id)}"></div>
      </div>
      <div class="subject-line"><b>Sujet :</b><span>____________</span></div>
      <table><thead><tr><th>Q</th>${["A","B","C","D"].map(x=>`<th>${x}</th>`).join("")}</tr></thead>
      <tbody>${[1,2,3,4,5].map(n=>`<tr><th>${n}</th>${[1,2,3,4].map(()=>"<td><i></i></td>").join("")}</tr>`).join("")}</tbody></table>
    </article>`).join("")}</section>`).join("");
    const classe=$("qmPermanentClass").value;
    const w=window.open("","_blank");if(!w)return alert("Autorise les fenêtres pop-up pour imprimer.");
    w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Fiches permanentes — ${esc(classe)}</title><style>@import url(svt-fonts.css);
      @page{size:A4 portrait;margin:7mm}
      *{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
      html,body{margin:0;padding:0;font:7pt Nunito,Arial,sans-serif;color:#111}
      .print-page{width:196mm;height:283mm;display:grid;grid-template-columns:180mm;grid-template-rows:repeat(2,130mm);gap:5mm;justify-content:center;align-content:center;page-break-after:always;break-after:page;overflow:hidden}
      .print-page:last-child{page-break-after:auto;break-after:auto}
      .sheet{width:180mm;height:130mm;border:0.35mm solid #555;border-radius:1.2mm;padding:2mm 2.5mm;overflow:hidden;display:flex;flex-direction:column;position:relative;break-inside:avoid}
      .omr-markers{position:absolute;inset:0;width:100%;height:100%;z-index:10;pointer-events:none;overflow:visible}
      .omr-markers rect{fill:#000!important;stroke:none!important}
      @media print{
        html,body,.print-page,.sheet,.omr-markers{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
        .omr-markers rect{fill:#000!important;opacity:1!important}
      }
      .head{height:36mm;min-height:36mm;display:flex;justify-content:space-between;align-items:flex-start;gap:2mm}
      .identity{min-width:0;flex:1;padding-top:2mm;padding-left:8mm}h2{font-size:15pt;letter-spacing:.3pt;margin:0 0 1mm}.student{font-size:16pt;margin:0 0 .5mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.class{font-size:13pt;margin:0}
      .qr{width:24mm;height:24mm;flex:0 0 24mm;margin-right:6mm;margin-top:1mm}.qr img,.qr canvas{width:24mm!important;height:24mm!important;display:block}
      .subject-line{height:13mm;min-height:13mm;display:flex;align-items:center;justify-content:flex-start;gap:10mm;font-size:14pt;margin:0 0 1mm}.subject-line span{white-space:nowrap}
      table{width:100%;height:62mm;border-collapse:collapse;table-layout:fixed;margin:0}
      th,td{border:.25mm solid #333;text-align:center;padding:0;height:10mm}th{font-size:14pt;font-weight:700}th:first-child{width:26mm}
      td i{display:inline-block;width:7mm;height:7mm;border:.6mm solid #111;border-radius:50%;vertical-align:middle}
    </style></head><body>${pages}<script>
      window.onload=()=>{document.querySelectorAll('.qr').forEach(el=>new QRCode(el,{text:el.dataset.student,width:220,height:220,correctLevel:QRCode.CorrectLevel.M}));setTimeout(()=>window.print(),1000)};
    <\/script><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"><\/script></body></html>`);
    w.document.close();
  }
  async function ensureJsQr() {
    if (window.jsQR) return;
    if (window.qmJsQrPromise) return window.qmJsQrPromise;
    window.qmJsQrPromise = new Promise((resolve,reject)=>{
      const s=document.createElement("script");
      s.src="https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js";
      s.onload=()=>window.jsQR?resolve():reject(Error("La librairie de lecture QR n'a pas pu démarrer."));
      s.onerror=()=>reject(Error("Impossible de charger la librairie de lecture QR."));
      document.head.appendChild(s);
    });
    return window.qmJsQrPromise;
  }
  function scanKey(studentId,sid=session?.id,code=session?.selectedSubjectCode){
    return JSON.stringify([String(sid),String(code),String(studentId)]);
  }
  function confidentScan(scan){
    return scan?.answers?.length===5&&scan.answers.every(a=>["A","B","C","D"].includes(a))&&scan.confidence?.length===5&&scan.confidence.every(c=>c==="bonne")&&Array.isArray(scan.ambiguous)&&scan.ambiguous.length===0;
  }
  function matchingScan(scan,now=Date.now()){
    const key=JSON.stringify([scan.sessionId,scan.attributionId,scan.answers]);
    const matched=scanCandidate?.key===key&&now-scanCandidate.time<=5000;
    scanCandidate={key,time:now};
    return matched;
  }
  function resetScanTracking(){
    scanSaved.clear();scanCompleted.clear();scanCandidate=null;
    if($("qmScanLast"))$("qmScanLast").textContent="";
    if($("qmScanCount"))$("qmScanCount").textContent="Scanner QCU";
  }
  async function startCamera() {
    if(camera||scanSaving||cameraStarting)return;
    cameraStarting=true;
    const generation=scanGeneration;
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw Error("La caméra nécessite une connexion sécurisée HTTPS et un navigateur compatible.");
      if(!session || !$("qmCorrectionSubject").value)throw Error("Sélectionne d'abord la classe, la mémorisation et le sujet à corriger.");
      const panel=$("qmScanPanel");
      scanPanelAnchor=document.createComment("qcu-camera-anchor");
      panel.before(scanPanelAnchor);document.body.appendChild(panel);
      panel.classList.add("qm-scanning");
      $("qmCameraStart").hidden=true;$("qmCameraStop").disabled=false;
      setScanStatus("Préparation de la caméra…");
      const stream=await navigator.mediaDevices.getUserMedia({
        audio:false,
        video:{
          facingMode:{ideal:"environment"},
          width:{ideal:1920},height:{ideal:1080},
          frameRate:{ideal:24,max:30}
        }
      });
      if(generation!==scanGeneration){stream.getTracks().forEach(t=>t.stop());return;}
      camera=stream;
      await ensureJsQr();
      if(generation!==scanGeneration)return;
      const video=$("qmVideo");
      video.setAttribute("playsinline","");
      video.muted=true;
      video.srcObject=camera;
      video.style.display="block";
      await video.play();
      if(generation!==scanGeneration)return;
      scanCanvas=document.createElement("canvas");
      scanContext=scanCanvas.getContext("2d",{willReadFrequently:true});
      scanCandidate=null;scanFrameNumber=0;
      $("qmScanPanel").classList.add("qm-scanning");
      $("qmCameraStop").disabled=false;
      $("qmCapture").disabled=!!currentScan;
      $("qmCameraStart").hidden=true;$("qmCameraStart").disabled=true;
      $("qmScanCount").textContent="Scanner · "+session.classe+" · "+scanCompleted.size+" enregistrée(s)";
      $("qmScanStatus").textContent="Caméra active : présente une fiche entière avec ses quatre repères noirs visibles. Le QR code et les réponses seront analysés automatiquement.";
      scheduleQrScan(100);
    }catch(e){
      if(generation!==scanGeneration)return;
      stopCamera();
      if($("qmScanStatus"))$("qmScanStatus").textContent=e.message||"Impossible d'activer la caméra.";
      alert("Caméra inaccessible : "+(e.message||e));
    }finally{cameraStarting=false;}
  }
  function stopCamera(){
    if(scanTimer!==null){clearTimeout(scanTimer);scanTimer=null;}
    if(camera)camera.getTracks().forEach(t=>t.stop());
    camera=null;scanGeneration++;scanCandidate=null;scanBusy=false;scanCanvas=null;scanContext=null;qrPreviewCanvas=null;qrPreviewContext=null;scanFrameNumber=0;
    const panel=$("qmScanPanel");panel?.classList.remove("qm-scanning");
    if(scanPanelAnchor){if(scanPanelAnchor.isConnected&&panel)scanPanelAnchor.replaceWith(panel);else panel?.remove();scanPanelAnchor=null;}
    if($("qmCameraStart"))$("qmCameraStart").hidden=false;
    if($("qmVideo")){$("qmVideo").pause();$("qmVideo").srcObject=null;$("qmVideo").style.display="none";}
    if($("qmCameraStop"))$("qmCameraStop").disabled=true;
    if($("qmCapture"))$("qmCapture").disabled=true;
    if($("qmCameraStart"))$("qmCameraStart").disabled=!students.length;
    if($("qmScanStatus"))$("qmScanStatus").textContent="Caméra arrêtée.";
    if(session&&$("qmSubjectRoster"))loadSubjectRoster();
  }
  function scheduleQrScan(delay=320){
    if(!camera || scanTimer!==null)return;
    scanTimer=setTimeout(runQrScan,delay);
  }
  function visibleCameraFrame(video){
    const vw=video.videoWidth,vh=video.videoHeight;
    const box=video.getBoundingClientRect(),aspect=box.width>0&&box.height>0?box.width/box.height:vw/vh;
    const w=Math.min(vw,Math.max(1,Math.round(vh*aspect))),h=Math.min(vh,Math.max(1,Math.round(vw/aspect)));
    return {x:(vw-w)/2,y:(vh-h)/2,w,h};
  }
  async function runQrScan(){
    scanTimer=null;
    const video=$("qmVideo");
    if(!camera || !video || !video.videoWidth)return scheduleQrScan(400);
    if(scanBusy || scanSaving || currentScan)return scheduleQrScan(400);
    try{
      const frame=visibleCameraFrame(video);
      if(!scanCanvas || scanCanvas.width!==frame.w || scanCanvas.height!==frame.h){
        scanCanvas=document.createElement("canvas");
        scanCanvas.width=frame.w;scanCanvas.height=frame.h;
        scanContext=scanCanvas.getContext("2d",{willReadFrequently:true});
      }
      scanContext.drawImage(video,frame.x,frame.y,frame.w,frame.h,0,0,frame.w,frame.h);
      // Recherche légère sur la même image, sans lire les millions de pixels natifs à chaque passage.
      const w=scanCanvas.width,h=scanCanvas.height,ratio=Math.min(1,1280/Math.max(w,h));
      const pw=Math.max(1,Math.round(w*ratio)),ph=Math.max(1,Math.round(h*ratio));
      if(!qrPreviewCanvas){qrPreviewCanvas=document.createElement("canvas");qrPreviewContext=qrPreviewCanvas.getContext("2d",{willReadFrequently:true});}
      if(qrPreviewCanvas.width!==pw||qrPreviewCanvas.height!==ph){qrPreviewCanvas.width=pw;qrPreviewCanvas.height=ph;}
      qrPreviewContext.drawImage(scanCanvas,0,0,pw,ph);
      const small=qrPreviewContext.getImageData(0,0,pw,ph);
      let qr=window.jsQR(small.data,pw,ph,{inversionAttempts:"dontInvert"}),sheet=null,image=null;
      scanFrameNumber++;
      if(qr?.data){
        // Reprojeter les coins dans l'image native : les ronds restent analysés en haute définition.
        const location={};
        for(const [key,p] of Object.entries(qr.location||{}))location[key]={x:p.x*w/pw,y:p.y*h/ph};
        qr={...qr,location};
        image=scanContext.getImageData(0,0,w,h);
      }else if(scanCandidate||scanFrameNumber%3===0){
        // Conserver régulièrement le chemin complet (QR difficiles / fiches plastifiées).
        image=scanContext.getImageData(0,0,w,h);
        ({qr,sheet}=readQcuFrame(image));
      }
      if(qr?.data){
        scanBusy=true;
        await processQrCapture(image,qr,true,sheet);
      }else{
        scanCandidate=null;
        setScanStatus("En attente d'une fiche… Garde les quatre repères noirs, le QR code et les réponses dans le cadre.");
      }
    }catch(e){
      if($("qmScanStatus"))$("qmScanStatus").textContent=e.message||"Lecture impossible. Replace la fiche et réessaie.";
    }finally{
      scanBusy=false;
      scheduleQrScan(currentScan?500:240);
    }
  }
  async function captureQr(){
    const video=$("qmVideo");if(!video?.videoWidth)return;
    if(scanBusy||scanSaving||currentScan)return;
    scanBusy=true;scanCandidate=null;
    try{
      await ensureJsQr();
      const frame=visibleCameraFrame(video),canvas=document.createElement("canvas");canvas.width=frame.w;canvas.height=frame.h;
      const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.drawImage(video,frame.x,frame.y,frame.w,frame.h,0,0,frame.w,frame.h);
      const image=ctx.getImageData(0,0,canvas.width,canvas.height);
      const {qr,sheet}=readQcuFrame(image);
      if(!qr?.data)throw Error("QR non détecté. Cadre la fiche entière, QR code et tableau compris.");
      scanBusy=true;
      await processQrCapture(image,qr,false,sheet);
    }catch(e){alert(e.message||"Lecture impossible.");}
    finally{scanBusy=false;}
  }
  async function processQrCapture(image,qr,automatic,sheet){
    try{
      const studentId=qr.data.trim(),generation=scanGeneration;
      if(!session || !$("qmCorrectionSubject").value)throw Error("Sélectionne d'abord la classe, la mémorisation et le sujet à corriger.");
      const st=students.find(s=>String(s.id)===studentId);
      if(!st)throw Error("Ce QR code ne correspond pas à un élève de la classe sélectionnée.");
      const sid=session.id,key=scanKey(studentId,sid);
      if(automatic&&scanSaved.has(key)){scanCandidate=null;setScanStatus("Fiche déjà enregistrée. Présente la suivante.");return;}
      if(automatic)setScanStatus("Fiche détectée : lecture des cinq lignes…");
      let subject=subjects.find(x=>String(x.code)===String(session.selectedSubjectCode));
      let query=client().from("qcu_attributions").select("id,sujet_id,statut").eq("session_id",sid).eq("eleve_id",studentId);
      if(!session.ritual){if(!subject)throw Error("Le sujet sélectionné est introuvable.");query=query.eq("sujet_id",subject.id);}
      const {data:attendance,error:attendanceError}=await query.single();
      if(session?.id!==sid||generation!==scanGeneration)return;
      if(session.ritual&&attendance){subject=subjects.find(x=>String(x.id)===String(attendance.sujet_id));if(!subject)throw Error("Le sujet attribué est introuvable.");}
      if(attendanceError||!attendance)throw Error("Attribution introuvable : "+(attendanceError?.message||"aucune attribution"));
      if(attendance.statut==="corrige"){
        scanCandidate=null;
        if(automatic){scanSaved.add(key);$("qmScanStatus").textContent="Fiche déjà enregistrée. Présente la suivante.";return;}
        if(!confirm("Cette fiche est déjà corrigée. Remplacer ses réponses ?"))return;
      }
      if(attendance?.statut==="absent")throw Error("Cet élève est indiqué absent pour ce sujet. Modifie son statut avant de scanner ses réponses.");
      const detected=detectBubbleAnswers(image,qr,sheet);
      const scan={studentId,sessionId:sid,subjectCode:String(subject.code),subjectId:subject.id,attributionId:attendance.id,answers:detected.answers,confidence:detected.confidence,ambiguous:detected.ambiguous,scores:detected.scores,key,allowReplace:!automatic&&attendance.statut==="corrige"};
      if(automatic&&$("qmAutoSave")?.checked&&confidentScan(scan)){
        if(!matchingScan(scan)){$("qmScanStatus").textContent="Cinq réponses détectées. Maintiens la fiche un instant pour confirmer.";return;}
        scanCandidate=null;currentScan=scan;
        await saveAttempt(true);
      }else{
        scanCandidate=null;currentScan=scan;renderAnswerReview();
        $("qmScanStatus").textContent="Vérification manuelle : "+st.prenom+" "+st.nom+".";
      }
    }catch(e){
      scanCandidate=null;
      if(automatic){
        if($("qmScanStatus"))$("qmScanStatus").textContent=(e.message||"Lecture impossible.")+" Replace la fiche pour continuer.";
      }else throw e;
    }
  }

  // Transforme les coordonnées normalisées du QR vers l'image grâce à ses quatre coins.
  // Les positions sont calibrées sur la fiche permanente actuelle (QR en haut à droite,
  // grille de 5 lignes et 4 colonnes en dessous/à gauche).
  function solveLinearSystem(A,b){
    const n=b.length, M=A.map((r,i)=>r.concat([b[i]]));
    for(let c=0;c<n;c++){
      let pivot=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[pivot][c]))pivot=r;
      if(Math.abs(M[pivot][c])<1e-10)throw Error("Perspective de la fiche impossible à calculer.");
      [M[c],M[pivot]]=[M[pivot],M[c]];const d=M[c][c];for(let j=c;j<=n;j++)M[c][j]/=d;
      for(let r=0;r<n;r++)if(r!==c){const f=M[r][c];for(let j=c;j<=n;j++)M[r][j]-=f*M[c][j];}
    }
    return M.map(r=>r[n]);
  }
  function homographyFromQr(qr){
    const loc=qr.location, src=[loc.topLeftCorner,loc.topRightCorner,loc.bottomRightCorner,loc.bottomLeftCorner];
    if(src.some(p=>!p))throw Error("Les coins du QR code n'ont pas pu être localisés.");
    const dst=[[0,0],[1,0],[1,1],[0,1]], A=[],b=[];
    for(let i=0;i<4;i++){
      const [x,y]=dst[i], X=src[i].x,Y=src[i].y;
      A.push([x,y,1,0,0,0,-x*X,-y*X]);b.push(X);
      A.push([0,0,0,x,y,1,-x*Y,-y*Y]);b.push(Y);
    }
    const h=solveLinearSystem(A,b);return (x,y)=>{const d=h[6]*x+h[7]*y+1;return {x:(h[0]*x+h[1]*y+h[2])/d,y:(h[3]*x+h[4]*y+h[5])/d};};
  }
  // Lecture optique par quatre repères : redressement de perspective, puis mesure
  // du noircissement au centre de chaque bulle par rapport au papier environnant.
  function locateQcuSheet(image,qr){
    const w=image.width,h=image.height,data=image.data;
    const scale=Math.max(1,Math.ceil(Math.max(w,h)/2400));
    const sw=Math.floor(w/scale),sh=Math.floor(h/scale),gray=new Uint8Array(sw*sh);
    for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const k=(Math.min(h-1,y*scale)*w+Math.min(w-1,x*scale))*4;gray[y*sw+x]=(data[k]*77+data[k+1]*150+data[k+2]*29)>>8;}
    const iw=sw+1,integ=new Float64Array(iw*(sh+1));
    for(let y=0;y<sh;y++){let row=0;for(let x=0;x<sw;x++){row+=gray[y*sw+x];integ[(y+1)*iw+x+1]=integ[y*iw+x+1]+row;}}
    const rad=Math.max(5,Math.round(Math.min(sw,sh)/90)),mask=new Uint8Array(sw*sh);
    for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const x0=Math.max(0,x-rad),x1=Math.min(sw,x+rad+1),y0=Math.max(0,y-rad),y1=Math.min(sh,y+rad+1);const sum=integ[y1*iw+x1]-integ[y0*iw+x1]-integ[y1*iw+x0]+integ[y0*iw+x0];const mean=sum/((x1-x0)*(y1-y0));if(gray[y*sw+x]<Math.min(160,mean*.68))mask[y*sw+x]=1;}
    const blobs=[],stack=new Int32Array(sw*sh);
    for(let i=0;i<mask.length;i++){if(mask[i]!==1)continue;let sp=0;stack[sp++]=i;mask[i]=2;let area=0,sx=0,sy=0,minX=sw,maxX=0,minY=sh,maxY=0;while(sp){const j=stack[--sp],x=j%sw,y=(j-x)/sw;area++;sx+=x;sy+=y;if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;const ns=[x>0?j-1:-1,x<sw-1?j+1:-1,y>0?j-sw:-1,y<sh-1?j+sw:-1];for(const n of ns)if(n>=0&&mask[n]===1){mask[n]=2;stack[sp++]=n;}}const bw=maxX-minX+1,bh=maxY-minY+1;if(area<6||area>sw*sh*.001||bw<3||bh<3||bw/bh<.55||bw/bh>1.8||area/(bw*bh)<.53)continue;blobs.push({x:(sx/area+.5)*scale,y:(sy/area+.5)*scale,area});}
    const qp=qr?.location?[qr.location.topLeftCorner,qr.location.topRightCorner,qr.location.bottomRightCorner,qr.location.bottomLeftCorner]:null; const qc=qp?{x:qp.reduce((s,p)=>s+p.x,0)/4,y:qp.reduce((s,p)=>s+p.y,0)/4}:null; const qsize=qp?qp.reduce((s,p,i)=>s+Math.hypot(p.x-qp[(i+1)%4].x,p.y-qp[(i+1)%4].y),0)/4:0; const cand=blobs.filter(p=>!qc||(Math.hypot(p.x-qc.x,p.y-qc.y)>qsize*.8&&Math.sqrt(p.area)*scale<qsize*.24)).sort((a,b)=>b.area-a.area).slice(0,40);if(cand.length<4)throw Error('Les quatre repères noirs ne sont pas visibles. Cadre toute la fiche et garde ses quatre coins dégagés.');
    const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);let chosen=null,chosenScore=Infinity;
    for(let a=0;a<cand.length-3;a++)for(let b=a+1;b<cand.length-2;b++)for(let c=b+1;c<cand.length-1;c++)for(let d=c+1;d<cand.length;d++){
      const pts=[cand[a],cand[b],cand[c],cand[d]],areas=pts.map(p=>p.area);if(Math.max(...areas)/Math.min(...areas)>3.4)continue;
      const tl=pts.reduce((m,p)=>p.x+p.y<m.x+m.y?p:m),br=pts.reduce((m,p)=>p.x+p.y>m.x+m.y?p:m),tr=pts.reduce((m,p)=>p.x-p.y>m.x-m.y?p:m),bl=pts.find(p=>p!==tl&&p!==br&&p!==tr);if(!bl||new Set([tl,tr,br,bl]).size!==4)continue;
      const top=dist(tl,tr),bottom=dist(bl,br),left=dist(tl,bl),right=dist(tr,br),ratio=(top+bottom)/(left+right);const width=(top+bottom)/2,height=(left+right)/2,markerWidth=Math.sqrt(areas.reduce((s,v)=>s+v,0)/4)*scale;if(ratio<.95||ratio>1.85||width<Math.min(w,h)*.30||height<Math.min(w,h)*.22||markerWidth/width<.004||markerWidth/width>.026)continue;let qrPenalty=0;if(qc){const expected={x:tr.x+(tl.x-tr.x)*.10+(br.x-tr.x)*.12,y:tr.y+(tl.y-tr.y)*.10+(br.y-tr.y)*.12};if(dist(qc,expected)>width*.17||qsize/width<.065||qsize/width>.24)continue;qrPenalty=4*dist(qc,expected)/width;}if(Math.max(top,bottom)/Math.min(top,bottom)>1.55||Math.max(left,right)/Math.min(left,right)>1.55)continue;
      const score=Math.abs(Math.log(ratio/(180/130)))+Math.abs(Math.log(top/bottom))+Math.abs(Math.log(left/right))+(Math.max(...areas)/Math.min(...areas)-1)*.12+qrPenalty+.25*Math.abs(Math.log(markerWidth/width/.011));if(score<chosenScore){chosenScore=score;chosen=[tl,tr,br,bl];}
    }
    if(!chosen)throw Error('Impossible de retrouver les quatre coins. Pose la fiche à plat et cadre-la entièrement.');
    const src=[[3,3],[177,3],[177,127],[3,127]],dst=chosen.map(p=>[p.x,p.y]),A=[],B=[];
    for(let i=0;i<4;i++){const [x,y]=src[i],[u,v]=dst[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);B.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);B.push(v);}
    const M=A.map((r,i)=>r.concat(B[i]));for(let col=0;col<8;col++){let pivot=col;for(let r=col+1;r<8;r++)if(Math.abs(M[r][col])>Math.abs(M[pivot][col]))pivot=r;if(Math.abs(M[pivot][col])<1e-10)throw Error('Perspective trop déformée. Reprends la photo au-dessus de la fiche.');[M[col],M[pivot]]=[M[pivot],M[col]];const z=M[col][col];for(let j=col;j<=8;j++)M[col][j]/=z;for(let r=0;r<8;r++)if(r!==col){const f=M[r][col];for(let j=col;j<=8;j++)M[r][j]-=f*M[col][j];}}
    const H=M.map(r=>r[8]).concat(1),project=(x,y)=>{const z=H[6]*x+H[7]*y+1;return{x:(H[0]*x+H[1]*y+H[2])/z,y:(H[3]*x+H[4]*y+H[5])/z};};
    const grayAt=(x,y)=>{const ix=Math.round(x),iy=Math.round(y);if(ix<0||iy<0||ix>=w||iy>=h)return 255;const k=(iy*w+ix)*4;return(data[k]*77+data[k+1]*150+data[k+2]*29)/256;};
    const W=720,T=520,rect=new Uint8Array(W*T);
    for(let y=0;y<T;y++)for(let x=0;x<W;x++){const p=project(x/4,y/4);rect[y*W+x]=grayAt(p.x,p.y);}
    return {rect,W,T};
  }
  function qcuReadRectQr(sheet){
    // Agrandir en niveaux de gris avant le seuillage : évite de perdre
    // les petits modules du QR sur les photos de fiches plastifiées.
    const {rect,W}=sheet,x0=580,cw=120,ch=118,z=3,pad=36,uw=cw*z,uh=ch*z;
    const samples=new Uint8Array(uw*uh),hist=new Uint32Array(256);
    for(let y=0;y<uh;y++)for(let x=0;x<uw;x++){
      const fx=Math.max(0,Math.min(cw-1,(x+.5)/z-.5)),fy=Math.max(0,Math.min(ch-1,(y+.5)/z-.5));
      const ix=Math.floor(fx),iy=Math.floor(fy),jx=Math.min(cw-1,ix+1),jy=Math.min(ch-1,iy+1),dx=fx-ix,dy=fy-iy;
      const v=Math.round((rect[iy*W+x0+ix]*(1-dx)+rect[iy*W+x0+jx]*dx)*(1-dy)+(rect[jy*W+x0+ix]*(1-dx)+rect[jy*W+x0+jx]*dx)*dy);
      samples[y*uw+x]=v;hist[v]++;
    }
    const total=uw*uh;let sum=0;for(let i=0;i<256;i++)sum+=i*hist[i];
    let weight=0,part=0,best=-1,threshold=128;
    for(let i=0;i<255;i++){weight+=hist[i];part+=i*hist[i];if(!weight||weight===total)continue;const delta=part/weight-(sum-part)/(total-weight),v=weight*(total-weight)*delta*delta;if(v>best){best=v;threshold=i;}}
    const ww=uw+pad*2,hh=uh+pad*2,rgba=new Uint8ClampedArray(ww*hh*4);rgba.fill(255);
    for(const offset of [0,12,-12]){
      for(let y=0;y<uh;y++)for(let x=0;x<uw;x++){const v=samples[y*uw+x]<=threshold+offset?0:255,k=((y+pad)*ww+x+pad)*4;rgba[k]=rgba[k+1]=rgba[k+2]=v;}
      const qr=window.jsQR(rgba,ww,hh,{inversionAttempts:"dontInvert"});if(qr?.data)return qr;
    }
    return null;
  }
  function detectBubbleAnswers(image,qr,sheet){
    const {rect,W,T}=sheet||locateQcuSheet(image,qr);
    const at=(x,y)=>rect[Math.max(0,Math.min(T-1,Math.round(y)))*W+Math.max(0,Math.min(W-1,Math.round(x)))];
    const horizontal=new Float64Array(T),vertical=new Float64Array(W);
    for(let y=180;y<490;y++){let sum=0;for(let x=30;x<690;x+=2)sum+=((at(x,y-5)+at(x,y+5))/2-at(x,y));horizontal[y]=sum/330;}
    let ys=null,hs=-Infinity;
    for(let first=190;first<=240;first++)for(let step=37;step<=46;step+=.25){
      let score=0;const lines=[];
      for(let i=0;i<7;i++){const p=Math.round(first+i*step);let v=-Infinity,k=p;for(let j=p-2;j<=p+2;j++)if(j>=180&&j<490&&horizontal[j]>v){v=horizontal[j];k=j;}lines.push(k);score+=v;}
      if(score>hs){hs=score;ys=lines;}
    }
    if(!ys||ys.some((p,i)=>i&&p<=ys[i-1]+30)||hs/7<7||ys.filter(p=>horizontal[p]>5).length<6)throw Error("Le tableau de réponses n’a pas été localisé avec assez de précision. Réessaie avec la fiche bien éclairée.");
    const xs=[];let vs=-Infinity;
    for(let x=70;x<716;x++){let sum=0,n=0;for(let y=ys[0]+5;y<ys[6]-5;y+=2){sum+=((at(x-5,y)+at(x+5,y))/2-at(x,y));n++;}vertical[x]=sum/n;}
    for(let first=94;first<=126;first++)for(let step=144;step<=158;step++){
      const lines=[];let score=0;
      for(let i=0;i<5;i++){const p=first+i*step;let v=-Infinity,k=p;for(let j=p-3;j<=p+3;j++)if(j>=70&&j<716&&vertical[j]>v){v=vertical[j];k=j;}lines.push(k);score+=v;}
      if(score>vs){vs=score;xs.splice(0,5,...lines);}
    }
    if(xs.length!==5||vs/5<5||xs.filter(p=>vertical[p]>3).length<4)throw Error("Les colonnes du tableau ne sont pas assez visibles. Évite les reflets et recadre.");
    const answers=[],confidence=[],ambiguous=[],scores=[];
    for(let r=0;r<5;r++){
      const row=[],contrastRow=[],cy=(ys[r+1]+ys[r+2])/2;
      for(let c=0;c<4;c++){
        const cx=(xs[c]+xs[c+1])/2,inner=[],outer=[];
        for(let dy=-19;dy<=19;dy++)for(let dx=-19;dx<=19;dx++){const d=Math.hypot(dx,dy);if(d<=8)inner.push(at(cx+dx,cy+dy));else if(d>=17&&d<=19&&Math.abs(dy)<=12)outer.push(at(cx+dx,cy+dy));}
        outer.sort((a,b)=>a-b);const paper=outer[Math.floor(outer.length*.65)];
        const diff=inner.map(v=>Math.max(0,paper-v)),fill=diff.filter(v=>v>=Math.max(25,paper*.15)).length/inner.length;
        const darkness=diff.reduce((a,b)=>a+b,0)/diff.length;
        row.push(Math.round(fill*100));contrastRow.push(darkness);
      }
      scores.push(row);
      const order=row.map((v,i)=>({v,i,d:contrastRow[i]})).sort((a,b)=>b.v-a.v||b.d-a.d),a=order[0],b=order[1];
      if(a.v<20||a.d<14){answers.push("");confidence.push("vide");}
      else if(b.v>=25&&b.v>=a.v*.65){answers.push("");confidence.push("ambiguë");ambiguous.push(r+1);}
      else{answers.push("ABCD"[a.i]);const good=a.v>=60&&a.d>=32&&b.v<25;confidence.push(good?"bonne":"à vérifier");if(!good)ambiguous.push(r+1);}
    }
    return {answers,confidence,ambiguous,scores,method:"repères + tableau détecté"};
  }
  function readQcuFrame(image){
    const qr=window.jsQR(image.data,image.width,image.height,{inversionAttempts:"attemptBoth"});
    if(qr?.data)return {qr,sheet:null};
    try{const sheet=locateQcuSheet(image,null),fixed=qcuReadRectQr(sheet);if(fixed?.data)return {qr:fixed,sheet};}catch(e){}
    return {qr:null,sheet:null};
  }

  async function loadResultsClasses(){
    const sel=$("qmResultsClass"); if(!sel)return;
    const {data,error}=await client().from("Eleves").select("classe").order("classe");
    if(error){sel.innerHTML='<option value="">Erreur de chargement</option>';$("qmResultsMsg").textContent="Impossible de charger les classes : "+error.message;return;}
    const classes=[...new Set((data||[]).map(x=>(x.classe||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"fr",{numeric:true}));
    sel.innerHTML='<option value="">Choisir une classe</option>'+classes.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
  }
  const pct20=(correct,total)=>total?Math.round((correct/total)*2000)/100: null;
  function scoreLabel(correct,total){return total?`${correct}/${total} · ${String(pct20(correct,total)).replace(".",",")}/20`:"Non évalué";}
  // Un groupe de 20 sujets peut produire plus de 1000 réponses.
  // Pagination explicite pour éviter une moyenne fausse à cause de la
  // limite par défaut de l'API Supabase.
  async function allQcuResponses(db,subjectIds){
    const output=[],step=800;
    for(let offset=0;;offset+=step){
      const {data,error}=await db.from("qcu_reponses")
        .select("attribution_id,sujet_question_id,is_correct")
        .in("sujet_id",subjectIds)
        .order("attribution_id").order("sujet_question_id")
        .range(offset,offset+step-1);
      if(error)return {data:null,error};
      output.push(...(data||[]));
      if((data||[]).length<step)return {data:output,error:null};
    }
  }

  async function loadResults(keepOpen=false){
    const host=$("qmResultsHost"), msg=$("qmResultsMsg"), classe=$("qmResultsClass").value, db=client();
    const expanded=keepOpen===true?new Set([...host.querySelectorAll("details[data-memo-id][open]")].map(el=>el.dataset.memoId)):new Set();
    host.innerHTML=""; if(!classe){msg.textContent="Choisis une classe pour afficher ses résultats.";return;}
    msg.textContent="Calcul des résultats…";
    const {data:sessions,error:se}=await db.from("qcu_sessions").select("id,titre,niveau,trimestre,date_qcu,chapitres").eq("created_by",window.qcuMemoUserId).eq("classe",classe).order("date_qcu",{ascending:true});
    if(se){msg.textContent="Erreur de chargement des mémorisations : "+se.message;return;}
    if(!sessions?.length){msg.textContent=`Aucune mémorisation attribuée à ${classe}.`;return;}
    const {data:roster,error:re}=await db.from("Eleves").select("id,nom,prenom,classe").eq("classe",classe).order("nom").order("prenom");
    if(re){msg.textContent="Erreur de chargement des élèves : "+re.message;return;}
    const names=new Map((roster||[]).map(st=>[String(st.id),`${st.prenom||""} ${st.nom||""}`.trim()]));
    const allChapterRows=[],groups=new Map(),paperItems=new Map(); let html="";
    for(const ses of sessions){
      const {data:subs,error:sue}=await db.from("qcu_sujets").select("id,code").eq("session_id",ses.id).order("code");
      if(sue){msg.textContent="Erreur de lecture des sujets : "+sue.message;return;}
      const orderedSubjects=(subs||[]).sort((a,b)=>Number(a.code)-Number(b.code));
       const subjectIds=orderedSubjects.map(x=>x.id); if(!subjectIds.length)continue;
      const [{data:attrs,error:ae},{data:sqs,error:qe}]=await Promise.all([
        db.from("qcu_attributions").select("id,eleve_id,sujet_id,statut").eq("session_id",ses.id),
        db.from("qcu_sujet_questions").select("id,sujet_id,question_id,chapitre_snapshot,position,question_text_snapshot").in("sujet_id",subjectIds)
      ]);
      if(ae||qe){msg.textContent="Erreur de lecture des attributions ou questions : "+(ae?.message||qe?.message);return;}
      const {data:answers,error:ansErr}=(attrs||[]).length
        ?await allQcuResponses(db,subjectIds):{data:[],error:null};
      if(ansErr){msg.textContent="Erreur de lecture des réponses : "+ansErr.message;return;}
      const bankIds=[...new Set((sqs||[]).map(q=>q.question_id).filter(Boolean))];
      let bank=[];
      if(bankIds.length){const br=await db.from("qcu_questions").select("id,chapitre").in("id",bankIds);if(br.error){msg.textContent="Impossible de retrouver les chapitres des questions : "+br.error.message;return;}bank=br.data||[];}
      const chapterByQuestion=new Map(bank.map(q=>[String(q.id),Number(q.chapitre)]));
      const signature=memoSignature(orderedSubjects,sqs||[]);
      const key=signature?memoScope(ses)+signature:ses.id;
      if(!groups.has(key))groups.set(key,{ses,orderedSubjects,dates:new Set(),cells:new Map(),duplicates:0});
      const group=groups.get(key);
      const answersByKey=new Map((answers||[]).map(a=>[a.attribution_id+"|"+a.sujet_question_id,a]));
      const codes=new Map(orderedSubjects.map(s=>[String(s.id),s.code]));
      const single=uniqueRitual(attrs||[],roster,orderedSubjects);
      if(!single&&memoTitle(ses)===ses.titre)group.ses=ses;
      if(single||(attrs||[]).some(a=>a.statut==="corrige"))group.dates.add(ses.date_qcu);
      for(const a of attrs||[]){
        const slot=a.eleve_id+"|"+codes.get(String(a.sujet_id));
        const rows=[];
        if(a.statut==="corrige")for(const q of sqs||[]){
          if(String(q.sujet_id)!==String(a.sujet_id))continue;
          const ans=answersByKey.get(a.id+"|"+q.id);
          if(ans?.is_correct==null)continue;
          rows.push({studentId:String(a.eleve_id),chapter:Number(q.chapitre_snapshot)||chapterByQuestion.get(String(q.question_id))||null,correct:Number(ans.is_correct===true),total:1});
        }
        const rank=rows.length?4:a.statut==="absent"?3:single?(ses.date_qcu>localDateISO()?1.5:2):1;
        const old=group.cells.get(slot);
        if(old?.rows.length&&rows.length)group.duplicates++;
        if(!old||rank>=old.rank)group.cells.set(slot,{rank,rows,a,ses});
      }
    }
    for(const {ses,orderedSubjects,dates,cells,duplicates} of groups.values()){
      const studentRows=(roster||[]).map(st=>{
        let c=0,t=0,done=0;
        const labels=orderedSubjects.map(sub=>{
          const cell=cells.get(st.id+"|"+sub.code);
          if(!cell)return "—";
          if(!cell.rows.length&&[2,3].includes(cell.rank)&&cell.ses.date_qcu<=localDateISO()&&["attribue","absent"].includes(cell.a.statut)){
            paperItems.set(String(cell.a.id),{a:cell.a,ses:cell.ses,classe,name:names.get(String(st.id)),code:sub.code});
            return {button:paperButton(cell.a,cell.rank===3?"ABS":"À corriger")};
          }
          if(!cell.rows.length)return cell.rank===3?"ABS":cell.rank===2?"À corriger":cell.rank===1.5?"Prévu":"—";
          const sc=cell.rows.reduce((n,r)=>n+r.correct,0);
          allChapterRows.push(...cell.rows);
          c+=sc;t+=cell.rows.length;done++;
          return scoreLabel(sc,cell.rows.length);
        });
        return {st,cells:labels,c,t,done};
      });
      html+=`<details data-memo-id="${esc(ses.id)}"${expanded.has(String(ses.id))?" open":""} style="margin:12px 0;border:1px solid #ddd;border-radius:9px;padding:10px"><summary style="cursor:pointer"><strong>${esc(memoTitle(ses))}</strong> · ${esc(ses.niveau||"")} · T${esc(termForDate(ses.date_qcu)||"—")} · ${dates.size} séance(s)</summary><p class="muted">${[...dates].map(d=>esc(d.split("-").reverse().join("/"))).join(" · ")}</p>
        <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;margin-top:10px;font-size:.92em"><thead><tr><th style="text-align:left">Élève</th>${orderedSubjects.map(sub=>`<th>Sujet ${esc(sub.code)}</th>`).join("")}<th>Corrigés</th><th>Total des ${orderedSubjects.length} sujets</th></tr></thead><tbody>
        ${studentRows.map(r=>`<tr><td style="padding:6px;border-top:1px solid #ddd">${esc(names.get(String(r.st.id))||r.st.id)}</td>${r.cells.map(v=>`<td style="padding:6px;border-top:1px solid #ddd;text-align:center">${v.button||esc(v)}</td>`).join("")}<td style="text-align:center">${r.done}/${orderedSubjects.length}</td><td style="padding:6px;border-top:1px solid #ddd;text-align:center"><strong>${r.t?esc(scoreLabel(r.c,r.t)):"Non évalué"}</strong></td></tr>`).join("")}
        </tbody></table></div><p class="muted">— = à faire · ABS = absent. Le total ne tient compte que des réponses évaluées. ${duplicates?duplicates+" doublon(s) corrigé(s) : seule la dernière correction par sujet est comptée dans ce bilan.":""}</p></details>`;
    }
    if(!html){msg.textContent="Aucun sujet exploitable n'a été trouvé.";return;}
    const chapters=[...new Set(allChapterRows.map(x=>x.chapter).filter(Number.isFinite))].sort((a,b)=>a-b);
    const chapterTotals=new Map();
    for(const r of allChapterRows){if(!Number.isFinite(r.chapter))continue;const key=`${r.studentId}|${r.chapter}`;const v=chapterTotals.get(key)||{studentId:r.studentId,chapter:r.chapter,correct:0,total:0};v.correct+=r.correct;v.total+=r.total;chapterTotals.set(key,v);}
    const chapterHtml=chapters.length?`<section style="margin-top:18px"><h3>Bilan cumulatif par chapitre — ${esc(classe)}</h3><p class="muted">Les résultats se cumulent sur toutes les mémorisations de l'année. Seules les réponses effectivement corrigées sont prises en compte ; les absences et sujets non réalisés ne valent pas zéro.</p><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.92em"><thead><tr><th style="text-align:left">Élève</th>${chapters.map(c=>`<th>Chap. ${c}</th>`).join("")}<th>Total</th></tr></thead><tbody>${(roster||[]).map(st=>{let c=0,t=0;const cells=chapters.map(ch=>{const v=chapterTotals.get(`${st.id}|${ch}`);if(!v)return "—";c+=v.correct;t+=v.total;return scoreLabel(v.correct,v.total);});return `<tr><td style="padding:6px;border-top:1px solid #ddd">${esc(names.get(String(st.id))||st.id)}</td>${cells.map(v=>`<td style="padding:6px;border-top:1px solid #ddd;text-align:center">${esc(v)}</td>`).join("")}<td style="padding:6px;border-top:1px solid #ddd;text-align:center"><strong>${t?esc(scoreLabel(c,t)):"Non évalué"}</strong></td></tr>`;}).join("")}</tbody></table></div></section>`:`<p class="muted">Aucun résultat par chapitre n'est encore disponible.</p>`;
    host.innerHTML=(paperItems.size?"<p>Copie papier sans carte ? Clique sur <b>À corriger</b> ou <b>ABS</b> pour saisir les réponses de l’élève.</p>":"")+html+chapterHtml;
    host.onclick=e=>{
      const btn=e.target.closest("[data-paper]");
      if(btn)openPaper(paperItems.get(btn.dataset.paper));
    };
    msg.textContent=`Bilan chargé pour ${classe} : ${groups.size} mémorisation(s), ${roster?.length||0} élève(s).`;
  }

  async function loadQuestionStats(){
    const msg=$("qmQuestionStatsMsg"),host=$("qmQuestionStatsHost"),classe=$("qmResultsClass").value,db=client();
    host.innerHTML="";
    if(!classe){msg.textContent="Choisis d'abord une classe.";return;}
    msg.textContent="Calcul des fréquences…";
    const {data:sessions,error:se}=await db.from("qcu_sessions").select("id,titre,niveau,trimestre,date_qcu").eq("created_by",window.qcuMemoUserId).eq("classe",classe).order("date_qcu",{ascending:true});
    if(se){msg.textContent="Erreur de chargement des sessions : "+se.message;return;}
    if(!sessions?.length){msg.textContent="Aucune session trouvée pour cette classe.";return;}
    const sessionData=[];const allQuestionIds=new Set();
    for(const ses of sessions){
      const {data:subs,error:sue}=await db.from("qcu_sujets").select("id,code").eq("session_id",ses.id).order("code");
      if(sue){msg.textContent="Erreur de lecture des sujets : "+sue.message;return;}
      const ids=(subs||[]).map(x=>x.id);if(!ids.length)continue;
      const {data:rows,error:qe}=await db.from("qcu_sujet_questions").select("id,sujet_id,question_id,position,chapitre_snapshot").in("sujet_id",ids).order("position");
      if(qe){msg.textContent="Erreur de lecture des questions : "+qe.message;return;}
      for(const r of (rows||[]))if(r.question_id)allQuestionIds.add(String(r.question_id));
      sessionData.push({session:ses,subjects:subs||[],rows:rows||[]});
    }
    const qids=[...allQuestionIds];let bank=[];
    if(qids.length){const {data,error}=await db.from("qcu_questions").select("id,question_text,niveau,chapitre").in("id",qids);if(error){msg.textContent="Impossible de charger les intitulés des questions : "+error.message;return;}bank=data||[];}
    const questionById=new Map(bank.map(q=>[String(q.id),q]));
    const groups=new Map();
    for(const item of sessionData){
      const ses=item.session;const key=[ses.titre||"Mémorisation",ses.niveau||"",termForDate(ses.date_qcu)||""].join("|");
      if(!groups.has(key))groups.set(key,{title:ses.titre||"Mémorisation",level:ses.niveau||"",term:termForDate(ses.date_qcu)||"",sessions:[],counts:new Map()});
      const g=groups.get(key),perSession=new Map();
      for(const row of item.rows){
        if(!row.question_id)continue;
        const qid=String(row.question_id);perSession.set(qid,(perSession.get(qid)||0)+1);
        const bySubject=g.counts.get(qid)||new Map();const sub=item.subjects.find(x=>String(x.id)===String(row.sujet_id));const code=String(sub?.code||"?");bySubject.set(code,(bySubject.get(code)||0)+1);g.counts.set(qid,bySubject);
      }
      g.sessions.push({date:ses.date_qcu||"Date inconnue",perSession,subjects:item.subjects});
    }
    if(!groups.size){msg.textContent="Aucune question trouvée dans les sujets de cette classe.";return;}
    const fmt=(n)=>n===0?"—":String(n);
    let html="";
    for(const g of groups.values()){
      const codes=[...new Set(g.sessions.flatMap(x=>x.subjects.map(s=>String(s.code))))].sort((a,b)=>a.localeCompare(b,"fr",{numeric:true}));
      const rows=[...g.counts.entries()].sort((a,b)=>{
        const qa=questionById.get(a[0]),qb=questionById.get(b[0]);return (Number(qa?.chapitre)||0)-(Number(qb?.chapitre)||0)||String(qa?.question_text||"").localeCompare(String(qb?.question_text||""),"fr");
      });
      html+=`<section style="margin:14px 0;padding:12px;border:1px solid #ddd;border-radius:10px"><h4>${esc(g.title)} · ${esc(g.level)} · T${esc(g.term)}</h4><p class="muted">${g.sessions.length} session(s) cumulée(s). Une apparition correspond à une question placée dans un sujet, indépendamment du nombre d'élèves.</p><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.9em"><thead><tr><th style="text-align:left">Question</th>${codes.map(c=>`<th>Sujet ${esc(c)}</th>`).join("")}<th>Total</th></tr></thead><tbody>${rows.map(([qid,counts])=>{const q=questionById.get(qid),total=[...counts.values()].reduce((a,b)=>a+b,0);return `<tr><td style="padding:7px;border-top:1px solid #ddd;min-width:220px">${esc(q?.question_text||"Question indisponible")}${q?.chapitre?`<small class="muted"> · Chapitre ${esc(q.chapitre)}</small>`:""}</td>${codes.map(c=>`<td style="padding:7px;border-top:1px solid #ddd;text-align:center">${fmt(counts.get(c)||0)}</td>`).join("")}<td style="padding:7px;border-top:1px solid #ddd;text-align:center"><strong>${total}</strong></td></tr>`;}).join("")}</tbody></table></div><details style="margin-top:10px"><summary>Détail par session</summary>${g.sessions.map((ss,i)=>`<p style="margin:7px 0"><strong>Session ${i+1}</strong> · ${esc(ss.date)} : ${[...ss.perSession.values()].reduce((a,b)=>a+b,0)} apparition(s)</p>`).join("")}</details></section>`;
    }
    host.innerHTML=html;
    msg.textContent=`Statistiques calculées pour ${classe} : ${allQuestionIds.size} question(s) distincte(s), ${sessionData.length} session(s).`;
  }



  async function deleteSelectedSession(){
    const id=$("qmCorrectionMemo").value;
    if(!id){alert("Sélectionne d'abord une session à supprimer.");return;}
    const selected=$("qmCorrectionMemo").selectedOptions?.[0];
    const label=selected?.textContent||"cette session";
    const ok=confirm(`Supprimer définitivement ${label} ?\n\nCette opération supprimera aussi les attributions, les réponses, les sujets et les questions copiées dans les sujets. Les questions originales de la banque seront conservées. Cette suppression est irréversible.`);
    if(!ok)return;
    const btn=$("qmDeleteSession");btn.disabled=true;$("qmCorrectionMsg").textContent="Suppression de la session et de ses données…";
    const db=client();
    try{
      const {data:subs,error:subErr}=await db.from("qcu_sujets").select("id").eq("session_id",id);
      if(subErr)throw subErr;
      const subjectIds=(subs||[]).map(x=>x.id);
      const {data:attrs,error:attrErr}=await db.from("qcu_attributions").select("id").eq("session_id",id);
      if(attrErr)throw attrErr;
      const attributionIds=(attrs||[]).map(x=>x.id);
      if(attributionIds.length){
        // Les réponses référencent éventuellement les scans : supprimer d'abord les réponses,
        // puis les lignes de scan, avant les attributions qui les portent.
        const {error:deleteResponsesErr}=await db.from("qcu_reponses").delete().in("attribution_id",attributionIds);
        if(deleteResponsesErr)throw deleteResponsesErr;
        const {error:deleteScansErr}=await db.from("qcu_scans").delete().in("attribution_id",attributionIds);
        if(deleteScansErr)throw deleteScansErr;
      }
      const {error:deleteAttrErr}=await db.from("qcu_attributions").delete().eq("session_id",id);
      if(deleteAttrErr)throw deleteAttrErr;
      if(subjectIds.length){const {error}=await db.from("qcu_sujet_questions").delete().in("sujet_id",subjectIds);if(error)throw error;}
      const {error:deleteSubsErr}=await db.from("qcu_sujets").delete().eq("session_id",id);
      if(deleteSubsErr)throw deleteSubsErr;
      const {error:deleteSessionErr}=await db.from("qcu_sessions").delete().eq("id",id).eq("created_by",window.qcuMemoUserId);
      if(deleteSessionErr)throw deleteSessionErr;
      session=null;students=[];$("qmCorrectionSubject").innerHTML='<option value="">Choisir un sujet</option>';$("qmCorrectionSubject").disabled=true;$("qmSubjectRoster").innerHTML="";$("qmReview").innerHTML="";
      await loadCorrectionSessions();
      $("qmCorrectionMsg").textContent="Session supprimée avec ses résultats et ses sujets. Les questions originales sont conservées.";
    }catch(error){
      $("qmCorrectionMsg").textContent="La suppression n'a pas pu être terminée : "+(error?.message||String(error))+". Certaines étapes ont éventuellement déjà été effectuées ; vérifie les données avant de recommencer.";
      btn.disabled=!$("qmCorrectionMemo").value;
    }
  }

  async function loadCorrectionClasses(){
    const sel=$("qmCorrectionClass");if(!sel)return;
    const {data,error}=await client().from("Eleves").select("classe").order("classe");
    if(error){$("qmCorrectionMsg").textContent="Chargement des classes impossible : "+error.message;return;}
    const classes=[...new Set((data||[]).map(x=>(x.classe||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"fr",{numeric:true}));
    sel.innerHTML='<option value="">Choisir une classe</option>'+classes.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
  }
  async function loadCorrectionSessions(){
    clearRitual();
    const classe=$("qmCorrectionClass").value,sel=$("qmCorrectionMemo");session=null;students=[];$("qmDeleteSession").disabled=true;
    $("qmCorrectionSubject").innerHTML='<option value="">Choisir un sujet</option>';
    $("qmCorrectionSubject").disabled=true;sel.disabled=true;sel.innerHTML='<option value="">Chargement…</option>';
    if(!classe){sel.innerHTML='<option value="">Choisir une mémorisation</option>';return;}
    const {data,error}=await client().from("qcu_sessions").select("id,classe,titre,niveau,trimestre,date_qcu").eq("created_by",window.qcuMemoUserId).eq("classe",classe).order("date_qcu",{ascending:false});
    if(error){sel.innerHTML='<option value="">Erreur</option>';$("qmCorrectionMsg").textContent="Impossible de charger les mémorisations : "+error.message;return;}
    sel.innerHTML='<option value="">Choisir une mémorisation</option>'+(data||[]).map(x=>`<option value="${esc(x.id)}">${esc(x.titre||"Mémorisation")} · ${esc(x.niveau||"")} · T${esc(termForDate(x.date_qcu)||"—")} · ${esc(x.date_qcu||"")}</option>`).join("");sel.disabled=!(data||[]).length;
    $("qmCorrectionMsg").textContent=(data||[]).length?`${data.length} mémorisation(s) trouvée(s) pour ${classe}.`:`Aucune mémorisation attribuée à ${classe}.`;
  }
  async function loadImportKeysForSelectedSession() {
    const db=client();
    const fields=[1,2,3,4].map(n=>$("qmImportKey"+n));
    fields.forEach(el=>{el.value="";el.placeholder="Chargement du corrigé…";});
    const subjectRows=[];
    for(let n=1;n<=4;n++){
      const sub=subjects.find(x=>String(x.code)===String(n));
      if(!sub)throw new Error(`Le sujet ${n} est absent de cette mémorisation.`);
      let {data:questions,error}=await db.from("qcu_sujet_questions")
        .select("id,question_id,position,question_text_snapshot,options_snapshot,correct_option_snapshot,chapitre_snapshot")
        .eq("sujet_id",sub.id).order("position");
      if(error)throw error;
      if((questions||[]).length!==5){
        // Certaines anciennes sessions ne possèdent pas leurs instantanés de questions.
        // On les restaure uniquement depuis une mémorisation enregistrée qui correspond exactement.
        const {data:memos,error:me}=await db.from("qcu_memos")
          .select("id,nom,niveau,chapitres,contenu,updated_at")
          .eq("created_by",window.qcuMemoUserId)
          .eq("nom",session.titre)
          .eq("niveau",session.niveau);
        if(me)throw me;
        const sameChapters=m=>(m.chapitres||[]).map(Number).sort((a,b)=>a-b).join(",");
        const matches=(memos||[]).filter(m=>sameChapters(m)===sameChapters({chapitres:session.chapitres||[]}));
        if(matches.length!==1)throw new Error(`Le sujet ${n} ne contient que ${(questions||[]).length} question(s). ${matches.length===0?"Aucune mémorisation enregistrée ne correspond exactement au titre, au niveau et aux chapitres de cette session.":"Plusieurs mémorisations correspondent à cette session : impossible de choisir le corrigé automatiquement."}`);
        const memo=matches[0],content=memo.contenu;
        if(!Array.isArray(content)||content.length!==4||!Array.isArray(content[n-1])||content[n-1].length!==5)
          throw new Error(`La mémorisation « ${memo.nom} » ne contient pas cinq questions valides pour le sujet ${n}.`);
        const snapshot=content[n-1];
        if(snapshot.some(q=>!q||!q.id||!q.question_text||!q.options||!["A","B","C","D"].includes(String(q.correct_option||"").toUpperCase())))
          throw new Error(`Le sujet ${n} de la mémorisation enregistrée ne contient pas toutes les informations nécessaires pour restaurer ses questions.`);
        const rows=snapshot.map((q,j)=>({
          created_by:window.qcuMemoUserId,sujet_id:sub.id,question_id:q.id,
          chapitre_snapshot:Number(q.chapitre)||null,position:j+1,
          question_text_snapshot:q.question_text,options_snapshot:q.options,
          correct_option_snapshot:String(q.correct_option).toUpperCase()
        }));
        const {error:insertError}=await db.from("qcu_sujet_questions").insert(rows);
        if(insertError)throw new Error(`Restauration des questions du sujet ${n} impossible : ${insertError.message}`);
        const reread=await db.from("qcu_sujet_questions")
          .select("id,question_id,position,question_text_snapshot,options_snapshot,correct_option_snapshot,chapitre_snapshot")
          .eq("sujet_id",sub.id).order("position");
        if(reread.error)throw reread.error;
        questions=reread.data||[];
      }
      if((questions||[]).length!==5)throw new Error(`Le sujet ${n} doit contenir cinq questions (actuellement ${(questions||[]).length}).`);
      subjectRows.push({subject:sub,questions});
      fields[n-1].value=questions.map(q=>String(q.correct_option_snapshot||"").toUpperCase()).join(" ");
      fields[n-1].placeholder="A B C D…";
    }
    return subjectRows;
  }

  async function loadCorrectionSubjects(){
    clearRitual();
    const id=$("qmCorrectionMemo").value,sel=$("qmCorrectionSubject");session=null;students=[];$("qmDeleteSession").disabled=true;sel.disabled=true;sel.innerHTML='<option value="">Chargement…</option>';
    if(!id){sel.innerHTML='<option value="">Choisir un sujet</option>';$("qmCorrectionMsg").textContent="Sélectionne une mémorisation pour activer le rituel.";return;}
    const db=client();const [sr,rr]=await Promise.all([
      db.from("qcu_sessions").select("*").eq("id",id).eq("created_by",window.qcuMemoUserId).single(),
      db.from("qcu_sujets").select("id,code").eq("session_id",id).order("code")
    ]);
    if(sr.error||rr.error){sel.innerHTML='<option value="">Erreur de chargement</option>';$("qmCorrectionMsg").textContent=sr.error?.message||rr.error?.message;return;}
    session=sr.data;subjects=(rr.data||[]).sort((a,b)=>Number(a.code)-Number(b.code));sel.innerHTML='<option value="">Choisir un sujet</option>'+subjects.map(x=>`<option value="${esc(x.code)}">Sujet ${esc(x.code)}</option>`).join("");sel.disabled=!subjects.length;
    // La suppression concerne la session sélectionnée, pas le choix du sujet.
    $("qmDeleteSession").disabled=false;
    qcuImportPreview=null;$("qmResultsFile").disabled=!subjects.length;$("qmImportPreviewBtn").disabled=true;$("qmImportConfirmBtn").disabled=true;$("qmImportPreviewHost").innerHTML="";$("qmImportMsg").textContent="";
    const {data,error}=await db.from("Eleves").select("id,nom,prenom,classe").eq("classe",session.classe).order("nom").order("prenom");
    if(error){$("qmCorrectionMsg").textContent="Impossible de charger les élèves : "+error.message;return;}
    students=data||[];$("qmCameraStart").disabled=true;$("qmCapture").disabled=true;
    try{session.ritual=uniqueRitual(await ritualRows(),students,subjects);}catch(e){$("qmCorrectionMsg").textContent="Impossible de vérifier les attributions : "+e.message;sel.disabled=true;return;}
    $("qmContinueMemo").hidden=qcuView!=="ritual"||!session.ritual||!students.length;
    $("qmRitualButton").textContent=session.ritual?"Projeter cette séance":"Séance suivante du mémo";
    $("qmRitualButton").disabled=!students.length||!subjects.length;$("qmRitualButton").title=session.ritual?"Projeter les sujets attribués":"Créer un rituel avec les sujets de cette session, sans modifier les anciennes notes.";
    if(session.ritual){
      sel.innerHTML='<option value="auto">Automatique (QR élève)</option>';sel.value="auto";session.selectedSubjectCode="auto";
      $("qmRitualButton").disabled=false;$("qmCameraStart").disabled=!students.length;$("qmResultsFile").disabled=true;
      $("qmCorrectionMsg").textContent=students.length+" élève(s) · un sujet par élève."+(qcuView==="ritual"?" Lance la projection ou active le scanner.":" Consulte les attributions ci-dessous.");
      await renderRitualRoster();return;
    }
    $("qmCorrectionMsg").textContent=`${students.length} élève(s) chargés pour ${session.classe}. Session à sujets multiples : choisis le sujet pour afficher les attributions.`;
    await loadSubjectRoster();
  }
  function normalizeImportName(value){
    return String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("fr").replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
  }
  function parseImportAnswers(value){
    const raw=String(value??"").replace(/[\u200B-\u200D\uFEFF]/g,"").replace(/\u00A0/g," ").trim();
    if(!raw)return {kind:"empty",answers:[]};
    const normalized=raw.toLocaleUpperCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim();
    if(/^(ABSENT|ABSENTE|ABS)$/.test(normalized))return {kind:"absent",answers:[]};
    if(/^(NON EVALUE|NE|N E)$/.test(normalized))return {kind:"not_evaluated",answers:[]};
    const answers=raw.toLocaleUpperCase("fr").match(/[ABCD]/g)||[];
    if(answers.length!==5 || raw.replace(/[ABCD\s,;|\-]/gi,"")!=="")return {kind:"invalid",answers};
    return {kind:"answers",answers};
  }
  async function ensureXlsxLibrary(){
    if(window.XLSX)return;
    if(window.qcuXlsxLoading)return window.qcuXlsxLoading;
    window.qcuXlsxLoading=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
      script.onload=()=>window.XLSX?resolve():reject(new Error("La bibliothèque Excel n'a pas pu être initialisée."));
      script.onerror=()=>reject(new Error("Impossible de charger le lecteur Excel. Vérifie ta connexion internet puis réessaie."));
      document.head.appendChild(script);
    });
    return window.qcuXlsxLoading;
  }
  async function readResultsImportFile(file){
    const ext=(file.name.split(".").pop()||"").toLowerCase();
    let rows=[];
    if(ext==="xlsx"){
      await ensureXlsxLibrary();
      const bytes=await file.arrayBuffer();
      const wb=window.XLSX.read(bytes,{type:"array"});
      const ws=wb.Sheets[wb.SheetNames[0]];
      rows=window.XLSX.utils.sheet_to_json(ws,{header:1,defval:"",raw:false});
    }else if(ext==="csv"){
      const raw=(await file.text()).replace(/^\uFEFF/,"");
      const lines=raw.split(/\r?\n/).filter(x=>x.trim());
      if(!lines.length)throw new Error("Le fichier CSV est vide.");
      const first=lines.slice(0,5);
      const delimiter=first.some(x=>x.includes(";"))?";":",";
      rows=lines.map(line=>parseCsvLine(line,delimiter));
    }else throw new Error("Format non pris en charge. Utilise un fichier .xlsx ou .csv exporté depuis Numbers.");
    const normHeader=x=>normalizeImportName(x).replace(/ /g,"");
    let headerIndex=-1,headers=[];
    for(let i=0;i<Math.min(rows.length,8);i++){
      const h=(rows[i]||[]).map(normHeader);
      const hasName=h.some(x=>["nom","eleve","nomprenom","eleve(s)"].includes(x));
      const hasSubjects=[1,2,3,4].every(n=>h.some(x=>["sujet"+n,"sujet"+n+"reponses","sujet"+n+"réponses"].includes(x)));
      if(hasName&&hasSubjects){headerIndex=i;headers=h;break;}
    }
    if(headerIndex<0)throw new Error("En-têtes non reconnus. Il faut une colonne Nom et quatre colonnes Sujet 1, Sujet 2, Sujet 3 et Sujet 4.");
    const find=(...names)=>headers.findIndex(h=>names.includes(h));
    const nameCol=find("nom","eleve","nomprenom");
    const subjectCols=[1,2,3,4].map(n=>find("sujet"+n,"sujet"+n+"reponses"));
    const result=[];
    for(let i=headerIndex+1;i<rows.length;i++){
      const row=rows[i]||[],name=String(row[nameCol]??"").trim();
      if(!name)continue;
      result.push({line:i+1,name,values:subjectCols.map(c=>row[c]??"")});
    }
    if(!result.length)throw new Error("Aucune ligne d'élève n'a été trouvée dans le fichier.");
    return result;
  }
  async function handleResultsImportFile(ev){
    const file=ev.target.files?.[0];qcuImportPreview=null;
    $("qmImportPreviewBtn").disabled=!file||!session||!students.length;
    $("qmImportConfirmBtn").disabled=true;$("qmImportPreviewHost").innerHTML="";
    $("qmImportMsg").textContent=file?`Fichier sélectionné : ${file.name}. Clique sur « Analyser le fichier » pour vérifier les correspondances.`:"";
  }
  function renderResultsImportPreview(){
    const host=$("qmImportPreviewHost");if(!host||!qcuImportPreview)return;
    const replace=$("qmImportReplace").checked;
    const rows=qcuImportPreview.rows;
    const counts={ok:0,absent:0,notEvaluated:0,unmatched:0,invalid:0,existing:0};
    rows.forEach(r=>{
      if(r.status==="unmatched")counts.unmatched++;
      else if(r.status==="invalid")counts.invalid++;
      else {
        if(r.subjects.some(x=>x.kind==="answers"))counts.ok++;
        counts.absent+=r.subjects.filter(x=>x.kind==="absent").length;
        counts.notEvaluated+=r.subjects.filter(x=>x.kind==="not_evaluated").length;
        if(r.subjects.some(x=>x.hasExisting)&&!replace)counts.existing++;
      }
    });
    host.innerHTML=`<div style="margin:10px 0;padding:10px;background:#fff;border:1px solid #ddd;border-radius:8px"><strong>Aperçu de l'import</strong><p>${rows.length} élève(s) · ${counts.ok} ligne(s) avec réponses · ${counts.absent} absence(s) de sujet · ${counts.notEvaluated} sujet(s) non évalué(s) · ${counts.unmatched} élève(s) non reconnu(s) · ${counts.invalid} ligne(s) à corriger.</p>${counts.existing?`<p style="color:#9a5b00">${counts.existing} résultat(s) existent déjà et seront ignorés. Coche l'option de remplacement si tu souhaites les écraser.</p>`:""}<div style="max-height:300px;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:.88em"><thead><tr><th>Élève du fichier</th><th>Correspondance</th><th>Sujet 1</th><th>Sujet 2</th><th>Sujet 3</th><th>Sujet 4</th></tr></thead><tbody>${rows.map(r=>`<tr style="border-top:1px solid #ddd"><td>${esc(r.name)}</td><td>${esc(r.student?`${r.student.prenom||""} ${r.student.nom||""}`.trim():r.status==="unmatched"?"Non reconnu":"—")}</td>${r.subjects.map(x=>`<td>${esc(x.label)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
    const canImport=counts.unmatched===0&&counts.invalid===0&&(counts.ok>0||counts.absent>0);
    $("qmImportConfirmBtn").disabled=!canImport;
    $("qmImportMsg").textContent=canImport?"Vérifie l'aperçu puis valide l'import. Les lignes NON ÉVALUÉ restent inchangées.":"Corrige les élèves ou les réponses signalés avant de pouvoir importer.";
  }
  async function buildResultsImportPreview(){
    const file=$("qmResultsFile").files?.[0];
    if(!file||!session||!students.length)return $("qmImportMsg").textContent="Choisis d'abord une classe et une mémorisation, puis un fichier.";
    const btn=$("qmImportPreviewBtn");btn.disabled=true;$("qmImportMsg").textContent="Lecture du fichier et vérification des élèves…";
    try{
      const rawRows=await readResultsImportFile(file);
      const studentMap=new Map();
      for(const st of students){
        const candidates=[`${st.nom||""} ${st.prenom||""}`,`${st.prenom||""} ${st.nom||""}`].map(normalizeImportName).filter(Boolean);
        for(const key of candidates){if(!studentMap.has(key))studentMap.set(key,[]);studentMap.get(key).push(st);}
      }
      const subjectRows=await loadImportKeysForSelectedSession();
      const keys=[1,2,3,4].map(n=>parseImportAnswers($("qmImportKey"+n).value));
      if(keys.some(k=>k.kind!=="answers"||k.answers.length!==5))throw new Error("Le corrigé chargé depuis la mémorisation doit contenir exactement cinq lettres A, B, C ou D par sujet. Vérifie les quatre champs.");
      // Les questions et leurs identifiants proviennent des sujets de la session ;
      // les corrigés affichés sont préremplis depuis leurs instantanés, jamais depuis un niveau fixe.

      const rows=[];
      for(const source of rawRows){
        let matches=studentMap.get(normalizeImportName(source.name))||[];
        // Certains anciens exports abrègent le nom de famille (ex. « ARENAS H. »)
        // ou ajoutent un second élément au prénom : on tente alors une correspondance
        // prudente sur le prénom exact et le début du nom, uniquement si elle est unique.
        if(!matches.length){
          const sourceNorm=normalizeImportName(source.name),sourceWords=sourceNorm.split(" ");
          matches=students.filter(st=>{
            const first=normalizeImportName(st.prenom),last=normalizeImportName(st.nom).split(" ")[0];
            return first&&last&&sourceWords.includes(first)&&sourceWords[0]===last;
          });
        }
        const student=matches.length===1?matches[0]:null;
        const subjectsPreview=source.values.map((value,i)=>{
          const parsed=parseImportAnswers(value);
          if(parsed.kind==="answers"){
            const score=parsed.answers.reduce((sum,a,j)=>sum+(a===keys[i].answers[j]?1:0),0);
            return {kind:"answers",answers:parsed.answers,score,label:`${score}/5`};
          }
          if(parsed.kind==="absent")return {kind:"absent",label:"Absent"};
          if(parsed.kind==="not_evaluated")return {kind:"not_evaluated",label:"Non évalué"};
          return {kind:parsed.kind,label:parsed.kind==="empty"?"Vide":"Réponses invalides"};
        });
        let status=!student?"unmatched":subjectsPreview.some(x=>x.kind==="invalid"||x.kind==="empty")?"invalid":
          subjectsPreview.every(x=>x.kind==="absent"||x.kind==="not_evaluated")?"not_evaluated":"ok";
        if(matches.length>1)status="unmatched";
        rows.push({line:source.line,name:source.name,student,status,subjects:subjectsPreview});
      }
      const studentIds=rows.filter(r=>r.student).map(r=>r.student.id);
      const existingByStudentSubject=new Set();
      if(studentIds.length){
        const subjectIds=subjectRows.map(x=>x.subject.id);
        const {data:attrs,error:ae}=await client().from("qcu_attributions").select("id,eleve_id,sujet_id").eq("session_id",session.id).in("eleve_id",studentIds).in("sujet_id",subjectIds);
        if(ae)throw ae;
        const attrIds=(attrs||[]).map(a=>a.id);
        if(attrIds.length){const {data:responses,error:re}=await client().from("qcu_reponses").select("attribution_id").in("attribution_id",attrIds);if(re)throw re;
          const responseAttrIds=new Set((responses||[]).map(x=>String(x.attribution_id)));
          for(const a of (attrs||[]))if(responseAttrIds.has(String(a.id)))existingByStudentSubject.add(`${a.eleve_id}|${a.sujet_id}`);
        }
      }
      for(const row of rows){
        if(!row.student)continue;
        row.subjects.forEach((sp,i)=>{const sub=subjectRows[i].subject;sp.hasExisting=existingByStudentSubject.has(`${row.student.id}|${sub.id}`);});
      }
      qcuImportPreview={rows,subjectRows,keys};renderResultsImportPreview();
    }catch(error){$("qmImportMsg").textContent="Analyse impossible : "+(error?.message||String(error));qcuImportPreview=null;$("qmImportConfirmBtn").disabled=true;}
    finally{btn.disabled=false;}
  }
  async function confirmResultsImport(){
    if(!qcuImportPreview||!session)return;
    const replace=$("qmImportReplace").checked;
    const btn=$("qmImportConfirmBtn");btn.disabled=true;$("qmImportPreviewBtn").disabled=true;
    const db=client(),user=window.qcuMemoUserId;let imported=0,absences=0,skipped=0,errors=[];
    try{
      for(const row of qcuImportPreview.rows){
        if(!row.student){skipped++;continue;}
        for(let i=0;i<4;i++){
          const sp=row.subjects[i],sub=qcuImportPreview.subjectRows[i];
          if(sp.kind==="not_evaluated"){skipped++;continue;}
          const {data:attr,error:ae}=await db.from("qcu_attributions").select("id,statut").eq("session_id",session.id).eq("sujet_id",sub.subject.id).eq("eleve_id",row.student.id).maybeSingle();
          if(ae){errors.push(`${row.name}, sujet ${i+1} : ${ae.message}`);continue;}
          if(!attr){errors.push(`${row.name}, sujet ${i+1} : attribution introuvable`);continue;}
          if(sp.kind==="absent"){
            // Une absence neutralise toute ancienne correction de cette attribution.
            // Les lignes restent conservées, mais ne peuvent plus entrer dans les moyennes.
            const {error:responseError}=await db.from("qcu_reponses")
              .update({is_correct:null,statut:"sans_reponse",verification_manuelle:false,reviewed_by:null,reviewed_at:null})
              .eq("attribution_id",attr.id);
            if(responseError){errors.push(`${row.name}, sujet ${i+1} : impossible de neutraliser les anciennes réponses (${responseError.message})`);continue;}
            const {error}=await db.from("qcu_attributions").update({statut:"absent"}).eq("id",attr.id);
            if(error)errors.push(`${row.name}, sujet ${i+1} : ${error.message}`);else absences++;
            continue;
          }
          if(sp.kind!=="answers"){skipped++;continue;}
          if(sp.hasExisting&&!replace){skipped++;continue;}
          const now=new Date().toISOString();
          const answerRows=sub.questions.map((q,j)=>({created_by:user,attribution_id:attr.id,sujet_id:sub.subject.id,sujet_question_id:q.id,scan_id:null,selected_options:[sp.answers[j]],statut:sp.answers[j]===qcuImportPreview.keys[i].answers[j]?"correct":"incorrect",is_correct:sp.answers[j]===qcuImportPreview.keys[i].answers[j],verification_manuelle:true,reviewed_by:user,reviewed_at:now}));
          const {error:upErr}=await db.from("qcu_reponses").upsert(answerRows,{onConflict:"attribution_id,sujet_question_id"});
          if(upErr){errors.push(`${row.name}, sujet ${i+1} : ${upErr.message}`);continue;}
          const {error:atErr}=await db.from("qcu_attributions").update({statut:"corrige"}).eq("id",attr.id);
          if(atErr){errors.push(`${row.name}, sujet ${i+1} : réponses enregistrées mais statut non actualisé (${atErr.message})`);continue;}
          imported++;
        }
      }
      await loadSubjectRoster();
      $("qmImportMsg").textContent=`Import terminé : ${imported} sujet(s) importé(s), ${absences} absence(s) enregistrée(s), ${skipped} élément(s) ignoré(s). ${errors.length?`${errors.length} erreur(s) : ${errors.slice(0,4).join(" ; ")}`:"Aucune erreur."}`;
      if(errors.length)console.error("Erreurs import QCU",errors);
      $("qmImportConfirmBtn").disabled=true;
    }catch(error){$("qmImportMsg").textContent="Import interrompu : "+(error?.message||String(error));btn.disabled=false;}
    finally{$("qmImportPreviewBtn").disabled=false;}
  }

  async function activateCorrectionScanner(){
    const code=$("qmCorrectionSubject").value;
    if(camera)stopCamera();currentScan=null;resetScanTracking();$("qmReview").innerHTML="";
    if(session&&code){session.selectedSubjectCode=code;$("qmCameraStart").disabled=!students.length;await loadSubjectRoster();}
  }

  async function loadSubjectRoster(){
    const host=$("qmSubjectRoster"), code=$("qmCorrectionSubject").value;
    if(!host)return;
    if(!session||!code||!students.length){host.innerHTML="";return;}
    if(session.ritual)return renderRitualRoster();
    const db=client(), subject=subjects.find(x=>String(x.code)===String(code));
    if(!subject){host.textContent="Sujet introuvable.";return;}
    const {data,error}=await db.from("qcu_attributions").select("id,eleve_id,statut")
      .eq("session_id",session.id).eq("sujet_id",subject.id);
    if(error){host.textContent="Impossible de charger les statuts : "+error.message;return;}
    const byStudent=new Map((data||[]).map(x=>[String(x.eleve_id),x]));
    host.innerHTML=`<h4>Suivi des élèves — sujet ${esc(code)}</h4>
      <p class="muted">Tu peux signaler une absence pour ce sujet uniquement. L'élève pourra réaliser les autres sujets normalement.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:6px">${students.map(st=>{
        const a=byStudent.get(String(st.id));const absent=a?.statut==="absent";
        return `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;border:1px solid #ddd;border-radius:7px;padding:7px">
          <span>${esc(st.prenom)} ${esc(st.nom)}</span><select ${a?.statut==="corrige"?"disabled":""} data-qm-attendance="${esc(st.id)}" aria-label="Statut de ${esc(st.prenom)} ${esc(st.nom)}">
            <option value="present" ${!absent?"selected":""}>${a?.statut==="corrige"?"Corrigé":"À évaluer / présent"}</option><option value="absent" ${absent?"selected":""}>Absent</option>
          </select>${paperButton(a)}</div>`;
      }).join("")}</div>`;
    bindPaperRoster(host,data||[],subject);
    host.querySelectorAll("[data-qm-attendance]").forEach(sel=>sel.addEventListener("change",()=>setSubjectAttendance(sel.dataset.qmAttendance,sel.value)));
  }

  async function setSubjectAttendance(studentId,status){
    const subject=subjects.find(x=>String(x.code)===String(session?.selectedSubjectCode));
    if(!session||!subject)return;
    const {data,error}=await client().from("qcu_attributions").update({statut:status==="absent"?"absent":"attribue"})
      .eq("session_id",session.id).eq("sujet_id",subject.id).eq("eleve_id",studentId).select("id").maybeSingle();
    if(error){alert("Impossible d'enregistrer le statut : "+error.message);await loadSubjectRoster();return;}
    if(status==="absent"&&currentScan?.studentId===String(studentId)){currentScan=null;$("qmReview").innerHTML="";}
  }

  function answerRows(questions,answers,user,attributionId,subjectId,automatic){
      return questions.map((q,i)=>({created_by:user,attribution_id:attributionId,sujet_id:subjectId,sujet_question_id:q.id,
        scan_id:null,selected_options:answers[i]?[answers[i]]:[],statut:!answers[i]?"sans_reponse":answers[i]===q.correct_option_snapshot?"correct":"incorrect",
        is_correct:answers[i]?answers[i]===q.correct_option_snapshot:null,verification_manuelle:!automatic,reviewed_by:automatic?null:user,reviewed_at:automatic?null:new Date().toISOString()}));
  }
  async function saveNewAnswers(db,rows,attributionId){
        const {error}=await db.from("qcu_reponses").upsert(rows,{onConflict:"attribution_id,sujet_question_id",ignoreDuplicates:true});
        if(error)throw error;
        const check=await db.from("qcu_reponses").select("sujet_question_id,selected_options,is_correct").eq("attribution_id",attributionId);
        if(check.error)throw check.error;
        const actual=new Map((check.data||[]).map(x=>[String(x.sujet_question_id),x]));
        if(actual.size!==5||!rows.every(x=>{const y=actual.get(String(x.sujet_question_id));return y&&JSON.stringify(x.selected_options)===JSON.stringify(y.selected_options)&&x.is_correct===y.is_correct;}))throw Error("Des réponses différentes existent déjà. Vérifie la fiche avant de les remplacer.");
  }
  function paperButton(a,label="Saisir la copie papier"){
    return a&&["attribue","absent"].includes(a.statut)?`<button type="button" data-paper="${esc(a.id)}" title="Saisir la copie papier" style="padding:6px 9px;margin:4px 0;white-space:nowrap">${esc(label)}</button>`:"";
  }
  async function savePaper(item,answers,confirmPresence){
    const {a,ses}=item,db=client(),user=window.qcuMemoUserId,subjectId=a.sujet_id;
    if(answers.length!==5||answers.some(v=>!["A","B","C","D","-"].includes(v))||answers.every(v=>v==="-"))throw Error("Renseigne les cinq choix avec au moins une réponse.");
    if(a.statut==="absent"&&!confirmPresence)throw Error("Confirme la présence de l’élève.");
    const [attr,qs]=await Promise.all([
      db.from("qcu_attributions").select("id,statut").eq("session_id",ses.id).eq("eleve_id",a.eleve_id).eq("sujet_id",subjectId).eq("id",a.id).single(),
      db.from("qcu_sujet_questions").select("id,position,correct_option_snapshot").eq("sujet_id",subjectId).order("position")
    ]);
    if(attr.error||qs.error)throw attr.error||qs.error;
    if(!attr.data||attr.data.statut!==a.statut||!["attribue","absent"].includes(attr.data.statut))throw Error("Attribution modifiée ou déjà corrigée. Actualise les résultats.");
    if(qs.data?.length!==5||qs.data.some((q,i)=>Number(q.position)!==i+1||!["A","B","C","D"].includes(q.correct_option_snapshot)))throw Error("Corrigé incomplet ou invalide.");
    const rows=answerRows(qs.data,answers.map(v=>v==="-"?"":v),user,a.id,subjectId,false);
    const existing=await db.from("qcu_reponses").select("sujet_question_id").eq("attribution_id",a.id);
    if(existing.error)throw existing.error;
    if(existing.data?.length&&existing.data.length!==5)throw Error("Des réponses partielles existent déjà. Vérifie la copie avant toute modification.");
    await saveNewAnswers(db,rows,a.id);
    const update=await db.from("qcu_attributions").update({statut:"corrige"}).eq("id",a.id).eq("sujet_id",subjectId).eq("statut",a.statut).select("id").maybeSingle();
    if(update.error||!update.data)throw update.error||Error("Réponses écrites mais statut non confirmé. Actualise et vérifie la copie.");
    return scoreLabel(rows.filter(r=>r.is_correct===true).length,rows.filter(r=>r.is_correct!==null).length);
  }

  function openPaper(item){
    if(!item||$("qmPaper"))return;
    if(camera||scanSaving||currentScan)return alert("Termine le scan et arrête la caméra avant la saisie papier.");
    const {a,ses,name,code,classe}=item,absent=a.statut==="absent";
    const d=document.createElement("dialog");d.id="qmPaper";
    d.style.cssText="width:min(500px,94vw);box-sizing:border-box;border:1px solid #aebfb7;border-radius:16px;padding:20px;color:#18392c;background:white";
    d.innerHTML=`<h2 style="margin:0">Copie papier · Sujet ${esc(code)}</h2>
      <p><b>${esc(name)} · ${esc(classe)}</b><br>${esc(memoTitle(ses))} · ${esc(planDate(ses.date_qcu))}</p>
      <form><fieldset style="border:0;padding:0;margin:0;min-width:0"><legend>Recopie les réponses de l’élève.</legend>
      <style>#qmPaper label{display:flex;align-items:center;justify-content:center;cursor:pointer}#qmPaper input[type=radio]{position:absolute;opacity:0;width:1px;height:1px}#qmPaper span{display:block;width:100%;text-align:center;padding:10px 0;border:1px solid #becfc4;border-radius:8px}#qmPaper input:checked+span{background:#215d46;color:white;font-weight:bold}#qmPaper input:focus-visible+span{outline:2px solid #1877ac}</style>
      ${[1,2,3,4,5].map(n=>`<div role="group" aria-label="Question ${n}" style="display:grid;grid-template-columns:30px repeat(4,1fr) 1.5fr;gap:5px;align-items:center;margin:8px 0"><b>Q${n}</b>${["A","B","C","D","-"].map(v=>`<label><input type="radio" name="q${n}" value="${v}" required><span>${v==="-"?"Vide":v}</span></label>`).join("")}</div>`).join("")}
      <small>« Vide » exclut la question du calcul, comme sur une carte scannée.</small>
      ${absent?'<label style="margin:12px 0;gap:10px"><input type="checkbox" name="present" required>Je confirme que cet élève a participé. La correction remplacera l’absence.</label>':""}
      <p role="status" aria-live="polite"></p><button type="submit" class="primary">Enregistrer la copie</button> <button type="button">Annuler</button></fieldset></form>`;
    document.body.appendChild(d);
    const form=d.querySelector("form"),field=form.querySelector("fieldset"),msg=form.querySelector("p");
    d.oncancel=e=>{if(field.disabled)e.preventDefault();};
    d.onclose=()=>d.remove();
    form.querySelector('[type=button]').onclick=()=>d.close();
    form.onsubmit=async e=>{
      e.preventDefault();if(field.disabled)return;
      const data=new FormData(form),answers=[1,2,3,4,5].map(n=>data.get("q"+n));
      field.disabled=true;msg.textContent="Enregistrement…";
      let score;
      try{score=await savePaper(item,answers,data.has("present"));}
      catch(err){field.disabled=false;msg.textContent=err.message||String(err);return;}
      d.close();
      const notice="Copie enregistrée · "+name+" · "+score;
      if(session?.id===ses.id){$("qmCorrectionMsg").textContent=notice;await loadSubjectRoster();}
      if($("qmResultsClass")?.value===classe&&$("qmResultsHost")?.innerHTML){
        await loadResults(true);
        if($("qmResultsMsg"))$("qmResultsMsg").textContent=notice+" · "+$("qmResultsMsg").textContent;
      }
    };
    d.showModal();
  }
  function bindPaperRoster(host,attrs,subject){
    const ses=session;
    host.onclick=e=>{
      const btn=e.target.closest("[data-paper]");if(!btn||session!==ses)return;
      const a=attrs.find(x=>String(x.id)===btn.dataset.paper);
      if(!a)return;
      const sub=subject||subjects.find(s=>String(s.id)===String(a.sujet_id)),st=students.find(s=>String(s.id)===String(a.eleve_id));
      if(st&&sub)openPaper({a:{...a,sujet_id:sub.id},ses,classe:ses.classe,name:st.prenom+" "+st.nom,code:sub.code});
    };
  }

  function renderAnswerReview(errorMessage="") {
    const st=students.find(s=>String(s.id)===currentScan.studentId), selected=currentScan.subjectCode||$("qmCorrectionSubject").value;
    const quality=currentScan.confidence.map((v,i)=>v==="vide"?`Q${i+1} vide`:v==="ambiguë"?`Q${i+1} ambiguë`:v==="à vérifier"?`Q${i+1} à vérifier`:null).filter(Boolean);
    $("qmCapture").disabled=true;
    $("qmReview").innerHTML=`<h3>Réponses détectées — ${esc(st.prenom)} ${esc(st.nom)}</h3>
      <p><b>Sujet sélectionné :</b> ${esc(selected)}</p>
      ${quality.length?`<p style="color:#9a5b00">À vérifier : ${quality.join(", ")}. Corrige les cases si nécessaire.</p>`:'<p style="color:#287447">Les cinq réponses ont été détectées. Vérifie-les avant enregistrement.</p>'}
      <div class="qm-answer-grid">${[1,2,3,4,5].map((n,i)=>`<label style="${currentScan.confidence[i]!=="bonne"?"background:#fff1ce;border-radius:5px":""}">Q${n}<select aria-label="Question ${n}" data-qm-answer="${n}"><option value="">—</option>${["A","B","C","D"].map(v=>`<option ${currentScan.answers[i]===v?"selected":""}>${v}</option>`).join("")}</select></label>`).join("")}</div>
      <details style="margin:10px 0"><summary>Diagnostic du scanner — remplissage des ronds</summary><p class="muted">Pourcentage du centre du rond détecté comme marqué. Valeurs indicatives, à confirmer visuellement.</p><table style="width:100%;text-align:center"><thead><tr><th>Q</th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>${(currentScan.scores||[]).map((row,i)=>`<tr><th>${i+1}</th>${row.map((v,j)=>`<td style="${currentScan.answers[i]==="ABCD"[j]?"font-weight:bold;color:#287447":""}">${v}%</td>`).join("")}</tr>`).join("")}</tbody></table></details>
      <button type="button" id="qmRetryScan">Reprendre le scan</button>
      <button class="primary" id="qmSaveAttempt">Enregistrer les réponses</button><p id="qmSaveMsg" class="muted"></p>`;
    $("qmSaveMsg").textContent=errorMessage;
    $("qmSaveAttempt").onclick=()=>saveAttempt(false);
    $("qmRetryScan").onclick=()=>{if(scanSaving)return;currentScan=null;scanCandidate=null;$("qmReview").innerHTML="";$("qmCapture").disabled=!camera;if($("qmScanStatus"))$("qmScanStatus").textContent="Présente de nouveau la fiche.";};
  }
  async function saveAttempt(automatic=false) {
    if(scanSaving)return;
    const db=client(),user=window.qcuMemoUserId,scan=currentScan,st=students.find(s=>String(s.id)===scan?.studentId);
    if(!session||!scan||!st||String(session.id)!==String(scan.sessionId))return;
    if(automatic&&!confidentScan(scan))return renderAnswerReview();
    const answers=automatic?[...scan.answers]:[...$("qmReview").querySelectorAll("[data-qm-answer]")].map(x=>x.value);
    if(answers.length!==5||answers.some(a=>!["","A","B","C","D"].includes(a)))return renderAnswerReview("Réponses invalides.");
    scan.answers=answers;scanSaving=true;
    for(const id of ["qmSaveAttempt","qmRetryScan","qmCameraStop","qmCapture"])if($(id))$(id).disabled=true;
    $("qmScanStatus").textContent="Enregistrement de "+st.prenom+" "+st.nom+"…";
    if($("qmSaveMsg"))$("qmSaveMsg").textContent="Enregistrement…";
    try{
      const subjectId=scan.subjectId;
      const [attr,qs]=await Promise.all([
        db.from("qcu_attributions").select("id,sujet_id,statut").eq("session_id",scan.sessionId).eq("eleve_id",st.id).eq("sujet_id",subjectId).eq("id",scan.attributionId).single(),
        db.from("qcu_sujet_questions").select("id,position,correct_option_snapshot").eq("sujet_id",subjectId).order("position")
      ]);
      if(attr.error||qs.error)throw attr.error||qs.error;
      if(!attr.data||attr.data.statut==="absent")throw Error("Attribution absente ou invalide.");
      if(attr.data.statut==="corrige"&&!scan.allowReplace)throw Error("Fiche déjà corrigée. Reprends le scan manuellement pour la modifier.");
      if(qs.data?.length!==5||qs.data.some((q,i)=>Number(q.position)!==i+1||!["A","B","C","D"].includes(q.correct_option_snapshot)))throw Error("Le corrigé du sujet est incomplet ou invalide.");
      if(session?.id!==scan.sessionId||currentScan!==scan)throw Error("La session a changé.");
      const rows=answerRows(qs.data,answers,user,attr.data.id,subjectId,automatic);
      if(automatic){
        await saveNewAnswers(db,rows,attr.data.id);
      }else{
        const {error}=await db.from("qcu_reponses").upsert(rows,{onConflict:"attribution_id,sujet_question_id"});
        if(error)throw error;
      }
      const updated=await db.from("qcu_attributions").update({statut:"corrige"}).eq("id",attr.data.id).eq("statut",attr.data.statut).select("id").maybeSingle();
      if(updated.error||!updated.data)throw updated.error||Error("Réponses écrites mais statut non confirmé. Vérifie la fiche.");
      const score=rows.filter(x=>x.is_correct===true).length;
      scanSaved.add(scan.key);scanCompleted.add(scan.key);currentScan=null;scanCandidate=null;
      if($("qmReview"))$("qmReview").innerHTML="";
      if($("qmScanLast"))$("qmScanLast").textContent="✓ "+st.prenom+" "+st.nom+" · "+score+"/5 · enregistré";
      if($("qmScanCount"))$("qmScanCount").textContent="Scanner · "+session.classe+" · "+scanCompleted.size+" enregistrée(s)";
      if($("qmScanStatus"))$("qmScanStatus").textContent="Présente la fiche suivante.";
      if(!camera)await loadSubjectRoster();
      if(navigator.vibrate)navigator.vibrate(70);
    }catch(e){
      if(currentScan===scan&&$("qmReview")){
        renderAnswerReview("Enregistrement non confirmé : "+(e.message||e)+". Vérifie puis réessaie.");
        $("qmScanStatus").textContent="Enregistrement non confirmé. La lecture suivante est suspendue.";
      }
    }finally{
      scanSaving=false;
      if($("qmCameraStop"))$("qmCameraStop").disabled=!camera;
      if($("qmCapture"))$("qmCapture").disabled=!camera||!!currentScan;
      for(const id of ["qmSaveAttempt","qmRetryScan"])if($(id))$(id).disabled=false;
    }
  }

  if(document.documentElement?.hasAttribute?.("data-qcu-reader")){
    window.qcuReader={readQcuFrame,detectBubbleAnswers,confidentScan,ensureJsQr};
    return;
  }
  window.openQcuMemo=open;
  window.addEventListener("pagehide",stopCamera);

  // L'espace professeur peut être construit après le chargement initial
  // (connexion asynchrone). On surveille donc l'arrivée de l'onglet
  // « Évaluer » et on ajoute la carte dès que son conteneur existe.
  function watchHome() {
    addCard();
    if (!document.documentElement || window.qcuMemoHomeObserver) return;
    const observer = new MutationObserver(() => {
      if (!$("qcuMemoHomeCard") && document.getElementById("homeEvaluate")) addCard();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    window.qcuMemoHomeObserver = observer;
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", watchHome, { once: true });
  } else {
    watchHome();
  }
})();