(()=>{
const labels=['Relecture','Surlignage','Fiche','Carte mentale','Cartes mémoire','Feuille blanche']
function install(){
 const dash=document.querySelector('#ppDashboard')
 if(!dash)return
 const ref=dash.querySelector('[data-ppq-launch]')||dash.querySelector('button[onclick*="openPPCouncil"]')
 if(!ref||dash.querySelector('#laboPP')||(typeof ppClass!=='undefined'&&ppClass&&ppClass!=='6e3'))return
 const b=document.createElement('button');b.id='laboPP';b.className=ref.className;b.textContent='Apprendre à apprendre · 6e3';ref.after(b)
 b.onclick=()=>openLabo(dash)
}
function openLabo(dash){
 document.querySelector('#laboSuivi')?.remove()
 const box=document.createElement('section');box.id='laboSuivi';dash.prepend(box)
 box.innerHTML=`<style>#laboSuivi{padding:18px;border:1px solid #a6c5ba;background:white;color:#163f38;border-radius:16px;margin:12px 0;max-width:100%;grid-column:1/-1}#laboSuivi table{width:100%;border-collapse:collapse;font-size:14px}#laboSuivi td,#laboSuivi th{padding:9px;border:1px solid #ceded5;color:#163f38;background:white;text-align:center;white-space:nowrap}#laboSuivi th,#laboSuivi tfoot td{background:#e2f1e9;font-weight:bold}#laboSuivi button{margin:5px}</style>
 <h2>Apprendre à apprendre · 6e3</h2><p>Chaque case indique le score autoévalué sur 20, puis la prévision entre parenthèses. Les moyennes portent sur les séances terminées. Les résultats mesurent la mémorisation immédiate.</p>
 <a href="methodes.html" target="_blank" rel="noopener">Ouvrir l’activité élève</a>
 <button type="button">Actualiser</button><button type="button">Afficher les codes</button><button type="button">Fermer</button>
 <p role="status"></p><div style="overflow:auto;max-height:65vh"></div>`
 const [refresh,toggle,close]=box.querySelectorAll('button'),status=box.querySelector('[role=status]'),out=box.lastElementChild
 let show=false
 close.onclick=()=>box.remove();toggle.onclick=()=>{show=!show;load()};refresh.onclick=()=>load()
 async function load(){
 out.replaceChildren();status.textContent='Chargement…';refresh.disabled=toggle.disabled=true
 toggle.textContent=show?'Masquer les codes':'Afficher les codes'
 try{
 const {data,error}=await sb.rpc('labo_6e3_prof',{p_codes:show})
 if(error||!data)throw Error()
 const table=document.createElement('table')
 function row(parent,values,tag='td'){let tr=parent.insertRow();values.forEach(x=>{let cell=document.createElement(tag);cell.textContent=x;tr.append(cell)})}
 row(table.createTHead(),['N°','Élève',...(show?['Code personnel']:[]),...labels,'Séances'],'th')
 const body=table.createTBody(),scores=labels.map(()=>[])
 for(const r of data){
 const cells=labels.map((_,i)=>{const a=r.bilans.find(x=>x.methode===i);if(!a)return '—';scores[i].push(a.score);return a.score+' ('+a.prevision+')'})
 row(body,[r.numero,r.nom,...(show?[r.code]:[]),...cells,r.bilans.length+'/6'])
 }
 row(table.createTFoot(),['','Moyenne /20',...(show?['']:[]),...scores.map(arr=>arr.length?(arr.reduce((a,b)=>a+b,0)/arr.length).toFixed(1).replace('.',',')+' · n='+arr.length:'—'),''])
 out.append(table);status.textContent=data.length+' élèves · '+data.filter(r=>r.bilans.length===6).length+' parcours terminés'+(show?' · Codes confidentiels, ne pas projeter.':'')
 }catch{status.textContent='Accès réservé au professeur principal de 6e3. Vérifie ta double authentification puis actualise.'}
 finally{refresh.disabled=toggle.disabled=false}
 }
 load();box.scrollIntoView({block:'start'})
}
new MutationObserver(install).observe(document.body,{childList:true,subtree:true});install()
})()