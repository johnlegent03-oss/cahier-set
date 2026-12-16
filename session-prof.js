// Session des espaces professeur. La décision d'accès reste prise par Supabase.
(()=>{
  "use strict";
  const key="sb-"+new URL(SUPABASE_URL).hostname.split(".")[0]+"-auth-token";
  const trustedKey="svt-mfa-v1:"+key;
  const tab=window.sessionStorage;
  let timer=0,activeId="",end=0;
  function claims(raw){
    try{
      const payload=JSON.parse(raw).access_token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
      return JSON.parse(atob(payload));
    }catch{return {};}
  }
  function stored(){
    try{
      const r=JSON.parse(localStorage.getItem(trustedKey));
      if(!r)return null;
      const c=claims(r.raw);
      if(!r.id||c.session_id!==r.id||c.aal!=="aal2"||!Number.isFinite(r.end)||r.end<=Date.now()){
        localStorage.removeItem(trustedKey);return null;
      }
      return r;
    }catch{return null;}
  }
  function forget(){
    try{localStorage.removeItem(trustedKey);}catch{}
  }
  function expire(){
    const current=tab.getItem(key)||stored()?.raw;
    if(current&&claims(current).session_id!==activeId)return;
    const r=stored();
    if(r?.id===activeId)forget();
    tab.removeItem(key);
    // Masquer aussi les résultats déjà affichés si l'onglet est resté ouvert.
    document.documentElement.style.visibility="hidden";
    location.reload();
  }
  function arm(id,deadline){
    if(id===activeId&&end===deadline)return;
    clearTimeout(timer);activeId=id;end=deadline;
    timer=setTimeout(expire,Math.max(0,deadline-Date.now()));
  }
  function check(){
    if(activeId&&Date.now()>=end)expire();
  }
  window.addEventListener("pageshow",check);
  document.addEventListener("visibilitychange",check);
  window.addEventListener("storage",e=>{
    if((e.key===trustedKey||e.key===null)&&activeId&&!tab.getItem(key)&&stored()?.id!==activeId){
      document.documentElement.style.visibility="hidden";location.reload();
    }
  });
  const storage={
    getItem(k){
      const value=tab.getItem(k);
      if(k!==key||value)return value;
      const r=stored();if(!r)return null;
      arm(r.id,r.end);return r.raw;
    },
    setItem(k,raw){
      if(k!==key)return tab.setItem(k,raw);
      const c=claims(raw),r=stored();
      if(r&&c.session_id===r.id&&c.aal==="aal2"){
        try{
          localStorage.setItem(trustedKey,JSON.stringify({...r,raw}));
          tab.removeItem(k);arm(r.id,r.end);return;
        }catch{forget();}
      }
      tab.setItem(k,raw);
      if(r)forget();
      if(activeId!==c.session_id){clearTimeout(timer);activeId="";end=0;}
    },
    removeItem(k){
      tab.removeItem(k);
      if(k===key){clearTimeout(timer);activeId="";end=0;forget();}
    }
  };
  function validated(windowInfo,optIn){
    const raw=storage.getItem(key),c=claims(raw);
    if(!c.session_id||c.aal!=="aal2"||!windowInfo?.valid)throw Error("Validation expirée. Reconnecte-toi.");
    const remaining=windowInfo.until_ms-windowInfo.now_ms;
    if(!Number.isFinite(remaining)||remaining<=0||remaining>604800000)throw Error("Durée de session incorrecte.");
    const r=stored();
    const deadline=Math.min(Date.now()+remaining,r?.id===c.session_id?r.end:Infinity);
    arm(c.session_id,deadline);
    if(optIn){
      try{
        localStorage.setItem(trustedKey,JSON.stringify({id:c.session_id,end:deadline,raw}));
        if(stored()?.id!==c.session_id)throw Error();
        tab.removeItem(key);
      }catch{forget();return false;}
    }
    return stored()?.id===c.session_id;
  }
  window.svtSession={storage,validated};
})();
