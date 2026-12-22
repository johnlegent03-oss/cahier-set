window.SVTCompte=(()=>{
 const key='svtSessionEleve',get=()=>sessionStorage.getItem(key);
 let timer;
 async function call(action,params={}){
  const token=get();
  const res=await fetch(SUPABASE_URL+'/functions/v1/student-accounts',{method:'POST',headers:{apikey:SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json'},body:JSON.stringify({...params,action,token}),keepalive:action==='logout'});
  const j=await res.json();
  if(!res.ok||!j.ok){
   if(res.status===401&&action!=='login'&&token===get()){sessionStorage.removeItem(key);location.replace('eleve.html?v=priorites4')}
   throw Error(j.error||'Connexion impossible.');
  }
  return j;
 }
 function exit(){
  call('logout').catch(()=>{});sessionStorage.removeItem(key);
  document.body.replaceChildren();location.replace('eleve.html?v=priorites4');
 }
 function touch(){
  if(!get())return;
  clearTimeout(timer);
  sessionStorage.setItem(key+'time',Date.now());
  timer=setTimeout(exit,20*60000);
 }
 function check(){if(get()&&Date.now()-Number(sessionStorage.getItem(key+'time'))>=20*60000)exit()}
 for(const e of ['pointerdown','keydown','scroll'])addEventListener(e,()=>{check();touch()},{passive:true});
 addEventListener('pageshow',e=>{if(e.persisted)location.reload();else check()});
 document.addEventListener('visibilitychange',check);
 if(get()){check();touch()}
 return {call,get,exit,async login(code){const j=await call('login',{code});sessionStorage.setItem(key,j.token);touch()}};
})();
