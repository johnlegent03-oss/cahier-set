// Supabase Edge Function: student-accounts
// Déploiement : supabase functions deploy student-accounts --no-verify-jwt
// Les appels professeur sont authentifiés explicitement avec un JWT utilisateur.
// Les appels élève présentent un jeton de session, vérifié par son hash.
// Aucune clé secrète ne doit être placée dans le navigateur.

import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
"Pragma": "no-cache",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });

const url = Deno.env.get("SUPABASE_URL")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY")!;
if (!url || !anonKey || !serviceKey) {
  console.error("Configuration Supabase incomplète : URL, clé publique ou clé secrète absente.");
}

const admin = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = "";
  bytes.forEach((b) => binary += String.fromCharCode(b));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function requireProfessor(req: Request) {
  const auth = req.headers.get("Authorization") || "";

  if (!auth.startsWith("Bearer ")) {
    throw new Error("AUTH_REQUIRED");
  }

  const jwt = auth.slice(7).trim();

  const userClient = createClient(url, anonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  // Vérification de l'identité.
  const {
    data: { user },
    error,
  } = await userClient.auth.getUser(jwt);

  if (error || !user) {
    throw new Error("AUTH_REQUIRED");
  }

  // Vérification cryptographique du JWT.
  const { data: verified, error: claimsError } =
    await userClient.auth.getClaims(jwt);

  if (
    claimsError ||
    !verified?.claims ||
    verified.claims.sub !== user.id ||
    verified.claims.role !== "authenticated"
  ) {
    throw new Error("AUTH_REQUIRED");
  }

  // Double authentification obligatoire.
  if (verified.claims.aal !== "aal2") {
    throw new Error("MFA_REQUIRED");
  }

  // Vérification des droits professeur.
  const { data: access, error: accessError } =
    await admin
      .from("professor_access")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

  if (accessError || !access) {
    throw new Error("PROFESSOR_REQUIRED");
  }

  return user;
}

async function studentAccess(record:{student_id:string}){
  const { data: student, error: studentError } = await admin
    .from("Eleves").select("id,nom,prenom,classe").eq("id", record.student_id).maybeSingle();
  if (studentError || !student) throw new Error("ELEVE_INTROUVABLE");

  // Seules les corrections reliées par l'UUID exact sont récupérées.
  const { data: corrections, error: correctionError } = await admin
    .from("EvaluationCorrections")
    .select("id,evaluation_id,resultat,created_at")
    .eq("eleve_id", student.id).order("created_at", { ascending: false });
  if (correctionError) throw new Error("LECTURE_EVALUATIONS_IMPOSSIBLE");

  const evaluationIds = [...new Set((corrections || []).map((c) => c.evaluation_id))];
  let evaluations: any[] = [];
  if (evaluationIds.length) {
    const { data, error: evalError } = await admin.from("Evaluations")
      .select("id,titre,classe,total,criteres,exercices,created_at")
      .in("id", evaluationIds);
    if (evalError) throw new Error("LECTURE_GRILLES_IMPOSSIBLE");
    evaluations = data || [];
  }
  const byId = new Map(evaluations.map((e) => [e.id, e]));
  const personalCorrections = (corrections || []).map((c) => ({
    ...c,
    evaluation: byId.get(c.evaluation_id) || null,
  })).filter((c) => c.evaluation);

  const { data: cahier, error: cahierError } = await admin.from("Cahier")
    .select("classe,contenu,created_at").eq("classe", student.classe)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (cahierError) throw new Error("LECTURE_CAHIER_IMPOSSIBLE");

  return {
    student: { nom: student.nom, prenom: student.prenom, classe: student.classe },
    cahier: cahier?.contenu ?? null,
    corrections: personalCorrections,
    // Les compétences sont calculées dans l'interface à partir des résultats réellement enregistrés.
  };
}

// Seules les pièces HTML des activités du cahier publié de la classe sont proposées.
async function classDocuments(raw:any) {
  if(typeof raw==="string"){try{raw=JSON.parse(raw)}catch{return []}}
  const chapters=Array.isArray(raw)?raw:raw?.chapitres;
  if(!Array.isArray(chapters))return [];
  const docs=new Map();
  let chapter=0;
  for(const ch of chapters){
    if(!ch||ch.archive===true)continue;
    chapter++;
    const lessons=ch.seances||ch.sessions;
    if(!Array.isArray(lessons))continue;
    for(const [index,s] of lessons.entries()){
      if(!s)continue;
      const files=Array.isArray(s.activites)?s.activites.map((e:any)=>e?.pdf||e?.pdfUrl||e?.document):[];
      files.push(s.pdfActivite||s.pdf_activite||s.activityPdf||s.pdf||s.document);
      for(const src of files){
        if(typeof src!=="string"||!src.trim())continue;
        let u:URL;
        try{u=new URL(src)}catch{continue}
        if(u.origin!==new URL(url).origin||u.username||u.password||!/^\/storage\/v1\/object\/public\/documents\/.+\.html?$/i.test(u.pathname))continue;
        const key="html:"+await sha256(u.pathname);
        if(!docs.has(key))docs.set(key,{key,src:u.href,chapter,lesson:index+1});
      }
    }
  }
  return [...docs.values()];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }

  if (req.method !== "POST") {
    return json({ error: "Méthode non autorisée." }, 405);
  }

  try {
    const body = await req.json();
    const action = String(body?.action || "");

    const ok=(x={})=>json({ok:true,...x});
    const denied=()=>json({error:"Code incorrect ou session terminée."},401);
    const db=async(q:any)=>{const {data,error}=await q;if(error)throw Error("DB");return data};
    const accounts=()=>admin.from("svt_accounts");
    const sessions=()=>admin.from("svt_sessions");
    const runs=()=>admin.from("svt_activity_runs");
    const assignedTo=(c:string)=>c==="6e3"?"lumeon":["3e2","3e3"].includes(c)?"medilab":null;
    const available=async(c:string,a:string)=>{
      if(assignedTo(c)!==a)return false;
      const setting=await db(admin.from("svt_activity_settings").select("enabled").eq("classe",c).eq("activity",a).maybeSingle());
      return setting?.enabled!==false;
    };
    const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    if(action==="login"){
      const ip=req.headers.get("cf-connecting-ip")||req.headers.get("x-forwarded-for")?.split(",").pop()?.trim()||"shared";
      if(!await db(admin.rpc("svt_login_allow",{k:await sha256(ip)})))return json({error:"Trop d’essais. Réessaie dans cinq minutes."},429);
      const code=String(body.code||"").toUpperCase().replace(/[\s-]/g,"");
      if(code.length!==12)return denied();
      const hash=await sha256(code);
      const a=await db(accounts().select("student_id").eq("code_hash",hash).maybeSingle());
      if(!a)return denied();
      const token=randomToken();
      await db(sessions().upsert({student_id:a.student_id,digest:await sha256(token),code_version:hash,expires:new Date(Date.now()+90*60000).toISOString()},{onConflict:"student_id"}));
      return ok({token});
    }
    if(["logout","portal","load","save","document-status"].includes(action)){
      const digest=await sha256(String(body.token||""));
      if(action==="logout"){await db(sessions().delete().eq("digest",digest));return ok()}
      const session=await db(sessions().select("student_id,code_version,svt_accounts(code_hash)").eq("digest",digest).gt("expires",new Date().toISOString()).maybeSingle());
      if(!session||session.code_version!==session.svt_accounts?.code_hash)return denied();
      const id=session.student_id;
      const activity=body.activity==="medilab"?"medilab":"lumeon";
      const mine=()=>runs().select("attempt,revision,state,score").eq("student_id",id).eq("activity",activity).order("attempt",{ascending:false});
      if(action==="portal"){
        const data=await studentAccess(session);
        const docs=await classDocuments(data.cahier);
        const states=docs.length?await db(runs().select("activity,state").eq("student_id",id).like("activity","html:%").eq("attempt",1)):[];
        const documents=docs.map(d=>({...d,status:states.find((x:any)=>x.activity===d.key)?.state?.status||"new"}));
        const medilab=await available(data.student.classe,"medilab")?await db(runs().select("attempt,score").eq("student_id",id).eq("activity","medilab").order("attempt",{ascending:false}).limit(1)):null;
        return ok({data:{...data,documents,medilab,runs:await available(data.student.classe,"lumeon")?await db(runs().select("attempt,revision,state,score").eq("student_id",id).eq("activity","lumeon").order("attempt",{ascending:false})):null}});
      }
      if(action==="document-status"){
        if(!["started","done"].includes(body.status)||!/^html:[0-9a-f]{64}$/.test(body.key))return json({error:"Statut invalide."},400);
        const student=await db(admin.from("Eleves").select("classe").eq("id",id).single());
        const notebook=await db(admin.from("Cahier").select("contenu").eq("classe",student.classe).order("created_at",{ascending:false}).limit(1).maybeSingle());
        const docs=await classDocuments(notebook?.contenu);
        if(!docs.some(d=>d.key===body.key))return json({error:"Activité non attribuée."},403);
        await db(runs().upsert({student_id:id,activity:body.key,attempt:1,state:{status:body.status},updated_at:new Date().toISOString()},{onConflict:"student_id,activity,attempt"}));
        return ok();
      }
      const st=await db(admin.from("Eleves").select("classe").eq("id",id).single());
      if(body.activity!==activity||!await available(st.classe,activity))return json({error:"Cette activité est fermée pour ta classe. Les réponses déjà enregistrées sont conservées."},403);
      const last=(await db(mine().limit(1)))[0];
      if(action==="load")return ok({last,seed:parseInt(id.slice(0,4),16)%6});
      const {state,attempt,revision}=body;
      const lab=activity==="medilab";
      if(lab){
        const invalid=()=>json({error:"Brouillon MÉDILAB invalide."},400);
        const integer=(n:any,hi:number)=>Number.isInteger(n)&&n>=0&&n<=hi;
        const indices=(v:any,n:number)=>Array.isArray(v)&&v.length<=n&&new Set(v).size===v.length&&v.every(x=>integer(x,n-1));
        if(!integer(state?.max,6)||!integer(state.step,Math.min(state.max,5))||!["virtuel","réel"].includes(state.mode)||JSON.stringify(state).length>12000||
          !indices(state.tips,6)||!indices(state.order,4)||state.order.length!==4||!indices(state.hits,2)||!indices(state.seen,7)||
          !integer(state.slide,1)||!integer(state.t,6)||!integer(state.focus,100)||!integer(state.p,3)||![1,2].includes(state.z)||
          ![state.x,state.y].every(n=>Number.isFinite(n)&&Math.abs(n)<=100)||!state.errors||Object.values(state.errors).some(n=>!integer(n,100000))||
          ["hyp","real","role","why","pus","end"].some(k=>state[k]!==undefined&&(typeof state[k]!=="string"||state[k].length>800)))return invalid();
        const written=(k:string)=>(state[k]||"").trim().length>=12;
        const valid=[written("hyp"),state.agent===1&&state.preuve===2&&state.infection===0,
          (state.mode==="virtuel"?state.hits.length===2:state.called===true&&written("real"))&&state.up===1&&state.delta===0&&written("role"),
          state.seen.length===7&&["2","2","0","1"].every((v,i)=>state["s"+i]===v)&&written("why"),
          state.order.join("")==="0123"&&written("pus"),written("end")];
        if(state.max===6&&!valid.every(Boolean))return invalid();
      }else if(!Number.isInteger(state?.step)||state.step<1||state.step>7||!Number.isInteger(state.m)||state.m<0||state.m>5||!state.data||JSON.stringify(state).length>60000)return json({error:"Brouillon invalide ou trop long."},400);
      const conflict=()=>json({error:"Tentative déjà modifiée. Recharge la page."},409);
      const score=lab?(state.max===6?6:null):state.step===7?[[2],[2],[2],[2],[1,1],[1,2,2],[2,2,1]].reduce((t,row,i)=>t+row.reduce((n,w,j)=>n+(state.data["p"+i+j]?w:0),0),0):null;
      const patch={state,score,updated_at:new Date().toISOString()};
      if(!revision){
        if(attempt!==(last?.attempt||0)+1||(last&&last.score===null)||attempt>50)return conflict();
        await db(runs().insert({...patch,student_id:id,activity,attempt}));
        return ok({revision:1});
      }
      if(!last||last.attempt!==attempt||last.revision!==revision||last.score!==null)return conflict();
      const updated=await db(runs().update({...patch,revision:revision+1}).eq("student_id",id).eq("activity",activity).eq("attempt",attempt).eq("revision",revision).select("revision"));
      return updated.length?ok({revision:revision+1}):conflict();
    }
    const prof=await requireProfessor(req);
    const classe=String(body.classe||"");
    const students=await db(admin.from("Eleves").select("id,nom,prenom,classe").eq("classe",classe).order("nom").order("prenom"));
    const ids=students.map((s:any)=>s.id);
    if(!ids.length)return json({error:"Classe introuvable."},400);
    if(action==="activity-access"||action==="activity-review"){
      const assigned=assignedTo(classe);
      if(!assigned||assigned!==body.activity)return json({error:"Activité non attribuée à cette classe."},400);
      if(action==="activity-access"){
        if(typeof body.enabled!=="boolean")return json({error:"État invalide."},400);
        await db(admin.from("svt_activity_settings").upsert({classe,activity:assigned,enabled:body.enabled,updated_at:new Date().toISOString()},{onConflict:"classe,activity"}));
        return ok({enabled:body.enabled});
      }
      const enabled=await available(classe,assigned);
      const results=await db(runs().select("student_id,attempt,score,state,updated_at").eq("activity",assigned).in("student_id",ids).order("attempt",{ascending:false}));
      return ok({enabled,students:students.map((s:any)=>({nom:s.nom,prenom:s.prenom,runs:results.filter((r:any)=>r.student_id===s.id).map(({student_id,...rest}:any)=>rest)}))});
    }
    if(action==="list"){
      const active=await db(accounts().select("student_id").in("student_id",ids));
      const assigned=classe==="6e3"?"lumeon":["3e2","3e3"].includes(classe)?"medilab":null;
      const results=assigned?await db(runs().select("student_id,attempt,score,state,updated_at").eq("activity",assigned).in("student_id",ids).order("attempt")):[];
      return ok({students:students.map((s:any)=>({...s,active:active.some((a:any)=>a.student_id===s.id),runs:results.filter((a:any)=>a.student_id===s.id)}))});
    }
    if(action==="disable"&&ids.includes(body.id)){
      await db(accounts().delete().eq("student_id",body.id));return ok();
    }
    if(action==="issue"||action==="reset"){
      const batch=action==="issue";
      const selected=batch?students:students.filter((s:any)=>s.id===body.id);
      if(!selected.length)return json({error:"Élève inconnu."},400);
      const codes=new Map();
      const rows=await Promise.all(selected.map(async(s:any)=>{
        const code=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>alphabet[b%32]).join("");
        codes.set(s.id,code.match(/.{4}/g)?.join("-"));
        return {student_id:s.id,code_hash:await sha256(code),issued_at:new Date().toISOString(),created_by:prof.id};
      }));
      const made=await db(accounts().upsert(rows,{onConflict:"student_id",ignoreDuplicates:batch}).select("student_id"));
      return ok({codes:made.map((a:any)=>({id:a.student_id,code:codes.get(a.student_id)}))});
    }
    return json({error:"Action inconnue."},400);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur serveur.";

    const status =
      message === "AUTH_REQUIRED" ? 401 :
      message === "MFA_REQUIRED" ? 403 :
      message === "PROFESSOR_REQUIRED" ? 403 :
      message.startsWith("QR_") ? 401 :
      500;

    if (status === 500) {
      console.error("student-accounts: erreur interne");
    }

    return json({
      error:
        message === "MFA_REQUIRED"
          ? "Double authentification obligatoire."
          : status === 401
            ? "Accès expiré ou code invalide."
            : status === 403
              ? "Accès professeur requis."
              : "Une erreur serveur est survenue."
    }, status);
  }
});