/* Remédiation optique : QCU ciblés, points des indicateurs de qualité uniquement. */
(()=>{
'use strict';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const variant=s=>/ulis/.test(norm(s))?'ulis':/amenag/.test(norm(s))?'amenage':'standard';
const fmt=n=>Number(n.toFixed(2)).toLocaleString('fr-FR');
const node=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e;};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function button(parent,t,fn){const b=node('button',t);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){alert(e.message||String(e));}finally{b.disabled=false;}};parent.append(b);return b;}
const bank=()=>window.remediationScanBank||{};
const booklet=v=>({standard:'A',amenage:'B',ulis:'C'}[v]);
function selectItems(r,cap,limit,strategy,shared=new Map()){
 if(r.excluded)return r;
 const target=Math.min(cap,Math.max(0,20-r.initial)),v=variant(r.subject);
 const groups=[];
 for(const q of r.questions){
  const templates=bank()[v]?.[q.number]||[],items=[],used=new Set();
  for(const it of q.missed){
   const parts=it.label.split(' — ');if(!/^qualite du travail$/.test(norm(parts[0])))continue;
   const label=norm(parts.slice(1).join(' — '));
   const matches=templates.filter(t=>new RegExp(t.match,'i').test(label));
   if(matches.length!==1||used.has(matches[0]))continue;
   const t=matches[0];used.add(t);items.push({id:it.id,key:q.key,number:q.number,points:it.points,code:q.number+'.'+(templates.indexOf(t)+1),booklet:booklet(v),question:t.question,options:t.options,answer:t.answer});
  }
  if(items.length)groups.push({rate:q.rate,number:q.number,items,loss:items.reduce((s,i)=>s+i.points,0)});
 }
 groups.sort((a,b)=>strategy==='mastery'?a.rate-b.rate||b.loss-a.loss:b.loss-a.loss||a.rate-b.rate||a.number-b.number);
 let points=0;const items=[];
 for(const g of groups.slice(0,limit)){if(points>=target-1e-8)break;items.push(...g.items);points+=g.loss;}
 const shuffled=items.map(it=>{
  const key=it.booklet+'-'+it.code;
  if(!shared.has(key)){
   const options=it.options.map((text,index)=>({text,correct:index===it.answer}));
   for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}
   shared.set(key,{options:options.map(o=>o.text),answer:options.findIndex(o=>o.correct)});
  }
  return {...it,...shared.get(key)};
 });
 const pages=[];for(let i=0;i<shuffled.length;i+=22)pages.push({token:crypto.randomUUID(),layout:3,booklet:booklet(v),items:shuffled.slice(i,i+22)});
 return {sid:r.sid,evId:r.evId,subject:r.subject,initial:r.initial,correctionId:r.correctionId,potential:Math.min(target,points),pages};
}
function gain(p,cap){return Math.max(0,Math.min(cap,20-p.initial,p.potential,p.pages.reduce((s,page)=>s+page.items.reduce((a,it,i)=>a+(page.answers?.[i]===it.answer?it.points:0),0),0)));}
const ready=p=>p.pages?.length>0&&p.pages.every(x=>Array.isArray(x.answers));
const libs=new Map();
function script(url,test){if(test())return Promise.resolve();if(!libs.has(url))libs.set(url,new Promise((resolve,reject)=>{const s=node('script');s.src=url;s.onload=()=>test()?resolve():reject(Error('Bibliothèque non chargée'));s.onerror=()=>reject(Error('Bibliothèque indisponible'));document.head.append(s);}).catch(e=>{libs.delete(url);throw e;}));return libs.get(url);}
const qrWrite=()=>script('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',()=>!!window.QRCode);
const qrRead=()=>script('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js',()=>!!window.jsQR);
const geo={qr:30,start:34,step:20,markers:[[172,30],[4,242],[172,242]],xs:[5,90,5,90],ys:[7,7,13,13]};
const geoFor=page=>page.layout===2?{...geo,step:25,ys:[10,10,18,18]}:geo;
async function printLegacy(w,plans,names,cl){
 await qrWrite();
 const pages=plans.flatMap(p=>p.pages.map((page,index)=>{
  const h=node('div');new QRCode(h,{text:'SVT-RSCAN:'+page.token,width:300,height:300,correctLevel:QRCode.CorrectLevel.M});
  const src=h.querySelector('canvas')?.toDataURL();if(!src)throw Error('QR impossible à générer.');
  const layout=geoFor(page);
  const items=page.items.map((it,i)=>{
   const y=layout.start+i*layout.step;
   return '<div class="question" style="top:'+y+'mm">'+esc(i+1)+'. '+esc(it.question)+'</div>'+it.options.map((o,j)=>'<div class="bubble" style="left:'+(layout.xs[j]-2.1)+'mm;top:'+(y+layout.ys[j]-2.1)+'mm"></div><div class="option" style="left:'+(layout.xs[j]+4)+'mm;top:'+(y+layout.ys[j]-2.5)+'mm">'+esc(o)+'</div>').join('');
  }).join('');
  const markers=geo.markers.map(([x,y])=>'<div class="mark" style="left:'+(x-2.5)+'mm;top:'+(y-2.5)+'mm"></div>').join('');
  return '<article><img class="qr" src="'+src+'"><div class="heading"><h1>Remédiation – Sciences</h1><p>'+esc(names.get(p.sid)||p.sid)+' · '+esc(cl)+' · '+(index+1)+'/'+p.pages.length+'</p><p>Remplir entièrement UNE case par question, au stylo noir. Ne rien écrire sur les repères noirs.</p></div>'+markers+items+'</article>';
 }));
 w.document.open();w.document.write('<!doctype html><html lang="fr"><meta charset="utf-8"><title>Fiches autocorrectives</title><style>@import url(svt-fonts.css);@page{size:A4;margin:12mm}*{box-sizing:border-box}body{margin:0;font:11pt Nunito,Arial,sans-serif;color:#000}article{position:relative;width:180mm;height:250mm;break-after:page;break-inside:avoid}article:last-child{break-after:auto}.qr{position:absolute;width:30mm;height:30mm;left:0;top:0}.heading{position:absolute;left:36mm;top:0;right:0}.heading h1{font-size:18pt;margin:0 0 3mm}.heading p{margin:2mm 0;font-size:10.5pt}.question{position:absolute;left:2mm;width:175mm;font-weight:bold;line-height:1.05;font-size:10.5pt}.bubble{position:absolute;width:4.2mm;height:4.2mm;border:1px solid #000;border-radius:50%}.option{position:absolute;width:78mm;font-size:10pt;line-height:1.05}.mark{position:absolute;width:5mm;height:5mm;background:#000;print-color-adjust:exact;-webkit-print-color-adjust:exact}</style><body>'+pages.join('')+'</body></html>');w.document.close();await Promise.all(Array.from(w.document.images).map(i=>i.decode().catch(()=>{})));w.focus();w.print();
}
const compact={qr:20,markers:[[84,20],[2,81],[84,81]],radius:1.15};
function compactPosition(i,j){return [16+44*Math.floor(i/11)+7*j,28+4.8*(i%11)];}
function qrImage(token){
 const h=node('div');new QRCode(h,{text:'SVT-RSCAN:'+token,width:300,height:300,correctLevel:QRCode.CorrectLevel.M});
 const src=h.querySelector('canvas')?.toDataURL();if(!src)throw Error('QR impossible à générer.');return src;
}
async function printPlans(w,plans,names,cl){
 const flat=plans.flatMap(p=>p.pages.map((page,i)=>({p,page,i})));
 if(flat.every(x=>x.page.layout!==3))return printLegacy(w,plans,names,cl);
 if(flat.some(x=>x.page.layout!==3))throw Error('Séries de formats différents : imprimer séparément.');
 await qrWrite();
 const cards=flat.map(({p,page,i})=>{
  const markers=compact.markers.map(([x,y])=>'<div class="mark" style="left:'+(x+4-1.8)+'mm;top:'+(y+3-1.8)+'mm"></div>').join('');
  const headers=Array.from({length:Math.ceil(page.items.length/11)},(_,col)=>{
   const count=Math.max(...page.items.slice(col*11,col*11+11).map(it=>it.options.length));
   return ['A','B','C','D'].slice(0,count).map((t,j)=>'<span class="letter" style="left:'+(4+compactPosition(col*11,j)[0]-1.8)+'mm;top:25.5mm">'+t+'</span>').join('');
  }).join('');
  const rows=page.items.map((it,k)=>{
   const y=compactPosition(k,0)[1]+3,x=4+44*Math.floor(k/11);
   return '<div class="code" style="left:'+x+'mm;top:'+(y-1.8)+'mm">'+esc(it.code)+'</div>'+it.options.map((_,j)=>'<div class="bubble" style="left:'+(4+compactPosition(k,j)[0]-1.75)+'mm;top:'+(y-1.75)+'mm"></div>').join('');
  }).join('');
  return '<article><img class="qr" src="'+qrImage(page.token)+'"><div class="heading"><strong>'+esc(names.get(p.sid)||p.sid)+'</strong><div>'+esc(cl)+' · Livret '+esc(page.booklet)+' · '+(i+1)+'/'+p.pages.length+'</div><div>Noircir une case par ligne.</div><div>Utiliser les codes du livret.</div></div>'+markers+headers+rows+'</article>';
 });
 const sheets=[];for(let i=0;i<cards.length;i+=6)sheets.push('<section class="sheet">'+cards.slice(i,i+6).join('')+'</section>');
 w.document.open();w.document.write('<!doctype html><html lang="fr"><meta charset="utf-8"><title>Cartes de remédiation – 6 par A4</title><style>@import url(svt-fonts.css);@page{size:A4 portrait;margin:10mm}*{box-sizing:border-box}html,body{margin:0;padding:0;font:9pt Nunito,Arial,sans-serif;color:#000;background:#fff}.sheet{display:grid;grid-template-columns:94mm 94mm;grid-template-rows:repeat(3,90mm);gap:2mm;width:190mm;height:274mm;margin:0 auto;break-after:page;page-break-after:always;break-inside:avoid;page-break-inside:avoid;align-content:start;justify-content:center;background:#fff}.sheet:last-child{break-after:auto;page-break-after:auto}article{position:relative;width:94mm;height:90mm;border:.25mm dashed #777;overflow:hidden;break-inside:avoid;background:#fff}@media print{html,body{background:#fff!important;margin:0!important;padding:0!important}body>*:not(.sheet){display:none!important}.sheet{box-shadow:none!important}}.qr{position:absolute;left:4mm;top:3mm;width:20mm;height:20mm;image-rendering:pixelated}.heading{position:absolute;left:28mm;top:3mm;width:56mm;font-size:8.5pt;line-height:1.25;overflow-wrap:anywhere}.heading strong{display:block;font-size:10pt;margin-bottom:1mm}.code{position:absolute;width:12mm;font-weight:bold;font-size:9pt;line-height:3.6mm}.letter{position:absolute;width:3.6mm;text-align:center;font-size:7.5pt;font-weight:bold}.bubble{position:absolute;border:.25mm solid #000;width:3.5mm;height:3.5mm;border-radius:50%}.mark{position:absolute;width:3.6mm;height:3.6mm;background:#000;print-color-adjust:exact;-webkit-print-color-adjust:exact}</style><body>'+sheets.join('')+'</body></html>');w.document.close();await Promise.all(Array.from(w.document.images).map(i=>i.decode().catch(()=>{})));w.focus();w.print();
}
function showBooklets(w,plans){
 const sets=new Map();
 for(const p of plans)for(const pg of p.pages||[]){if(pg.layout!==3)continue;for(const it of pg.items){
  if(!sets.has(it.booklet))sets.set(it.booklet,new Map());const m=sets.get(it.booklet),old=m.get(it.code);
  if(old&&JSON.stringify(old.options)!==JSON.stringify(it.options))throw Error('Choix incompatibles dans un même livret.');
  m.set(it.code,it);
 }}
 if(!sets.size)throw Error('Génère une nouvelle série compacte.');
 const themes={A:['La masse','Le volume','Les conversions','La proportionnalité','Calculer la masse du pétrole','Comprendre la marée noire'],B:['La masse','Le volume','Les conversions','La proportionnalité','Calculer la masse du pétrole','Comprendre la marée noire'],C:['Masse et volume','Unité de masse','Unités de volume','Les conversions','Les multiplicateurs','Calculer une masse','Les mélanges','La miscibilité','Comparer les masses','Expliquer la superposition']};
 const books=[...sets].sort(([a],[b])=>a.localeCompare(b));
 const content=books.map(([name,m])=>{
  const sorted=[...m.values()].sort((a,b)=>a.code.localeCompare(b.code,'fr',{numeric:true}));
  const groups=new Map();
  for(const it of sorted){const q=Number(it.number)||Number(String(it.code).split('.')[0]);if(!groups.has(q))groups.set(q,[]);groups.get(q).push(it);}
  const index=[...groups].map(([q,items])=>'<a href="#livret-'+esc(name)+'-theme-'+q+'">'+esc(themes[name]?.[q-1]||'Exercices')+' <small>('+esc(items.map(it=>it.code).join(' · '))+')</small></a>').join('');
  return '<section class="book" data-book="'+esc(name)+'"><header><h1>Remédiation – Livret '+esc(name)+'</h1><div class="instructions"><b>1.</b> Regarde les numéros sur ta carte. <b>2.</b> Cherche ces numéros dans ce livret. <b>3.</b> Calcule au brouillon, puis noircis une seule lettre par numéro.</div></header><nav class="index" aria-label="Sommaire">'+index+'</nav>'+[...groups].map(([q,items])=>'<div class="theme" id="livret-'+esc(name)+'-theme-'+q+'"><h2>'+esc(themes[name]?.[q-1]||'Exercices')+'</h2>'+items.map(it=>'<article class="exercise" data-code="'+esc(it.code)+'"><div class="question"><span class="code">'+esc(it.code)+'</span><h3>'+esc(it.question)+'</h3></div><div class="options">'+it.options.map((o,j)=>'<div class="choice"><b>'+String.fromCharCode(65+j)+'</b><span>'+esc(o)+'</span></div>').join('')+'</div></article>').join('')+'</div>').join('')+'</section>';
 }).join('');
 const tabs=books.map(([name],i)=>'<button type="button" data-tab="'+esc(name)+'" aria-pressed="'+(i===0)+'">Livret '+esc(name)+'</button>').join('');
 const controls='<div class="bar"><div class="toolbar">'+tabs+'<button type="button" id="projection">Une question à la fois</button><button type="button" id="printBook">Imprimer ce livret</button><button type="button" id="printAll">Imprimer tous les livrets</button></div><div class="toolbar"><label for="jump">Numéro sur la carte :</label><select id="jump"></select><button type="button" id="prev">← Précédente</button><button type="button" id="next">Suivante →</button><span id="counter" aria-live="polite"></span></div></div>';
 const script='<script>(function(){var books=Array.from(document.querySelectorAll(".book")),tabs=Array.from(document.querySelectorAll("[data-tab]")),active=books[0],single=false,pos=0,jump=document.getElementById("jump"),counter=document.getElementById("counter"),projection=document.getElementById("projection"),prev=document.getElementById("prev"),next=document.getElementById("next");function items(){return Array.from(active.querySelectorAll(".exercise"));}function sync(){var list=items();pos=Math.max(0,Math.min(pos,list.length-1));books.forEach(function(b){b.classList.toggle("selected",b===active);b.classList.toggle("single",single);b.querySelectorAll(".exercise").forEach(function(x){x.classList.toggle("current",x===list[pos]);});b.querySelectorAll(".theme").forEach(function(t){t.classList.toggle("current-theme",!!t.querySelector(".exercise.current"));});});tabs.forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.tab===active.dataset.book));});jump.replaceChildren();list.forEach(function(x,i){var o=document.createElement("option");o.value=String(i);o.textContent=x.dataset.code;jump.appendChild(o);});jump.value=String(pos);counter.textContent=(pos+1)+" / "+list.length;prev.disabled=pos===0;next.disabled=pos===list.length-1;projection.textContent=single?"Afficher toutes les questions":"Une question à la fois";}function go(i){pos=i;sync();if(!single)items()[pos].scrollIntoView({block:"start"});}tabs.forEach(function(b){b.onclick=function(){active=books.find(function(x){return x.dataset.book===b.dataset.tab;});pos=0;sync();window.scrollTo(0,0);};});jump.onchange=function(){go(Number(jump.value));};prev.onclick=function(){go(pos-1);};next.onclick=function(){go(pos+1);};projection.onclick=function(){single=!single;sync();window.scrollTo(0,0);};document.getElementById("printBook").onclick=function(){document.body.classList.remove("print-all");window.print();};document.getElementById("printAll").onclick=function(){document.body.classList.add("print-all");window.print();};window.addEventListener("afterprint",function(){document.body.classList.remove("print-all");});sync();})();<\/script>';
 const css='@page{size:A4;margin:10mm}*{box-sizing:border-box}html{scroll-padding-top:110px}body{font:15px Nunito,Arial,sans-serif;margin:0 auto;max-width:1040px;padding:12px 24px;color:#18241c;background:#fff}h1{font-size:28px;margin:12px 0}h2{font-size:20px;margin:0 0 12px;padding:8px 12px;background:#e8f0e8;border-left:5px solid #426849}h3{font-size:19px;line-height:1.35;margin:0;font-weight:600}.instructions{line-height:1.6;background:#f5f6f4;border:1px solid #d5ded5;padding:10px 14px}.instructions b{color:#365b3b}.index{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 18px}.index a{color:#284e30;text-decoration:none;border:1px solid #c4d3c5;border-radius:5px;padding:7px 10px}.index small{display:block}.theme{margin:18px 0}.exercise{border:1px solid #d0d6d0;border-radius:6px;padding:12px;margin:8px 0 12px;break-inside:avoid;scroll-margin-top:110px}.question{display:flex;align-items:flex-start;gap:12px}.code{background:#fff;border:2px solid #426849;color:#284e30;font-size:22px;font-weight:bold;min-width:52px;text-align:center;line-height:1.2;padding:4px 7px;border-radius:5px;flex:none}.options{display:grid;grid-template-columns:1fr 1fr;gap:7px 16px;margin:12px 0 0 64px}.choice{display:flex;gap:9px;align-items:flex-start;font-size:17px;line-height:1.35}.choice b{border:1px solid #8e9a90;border-radius:3px;min-width:24px;text-align:center;padding:1px 4px}.bar{position:sticky;top:0;background:#fff;border-bottom:1px solid #ccc;padding:8px 0;z-index:2}.toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:3px 0}.toolbar button,.toolbar select{font:inherit;padding:7px 10px;border:1px solid #9ca79e;background:#fff;border-radius:5px;color:#18241c}.toolbar button[aria-pressed="true"]{background:#426849;color:white}.toolbar button:disabled{opacity:.4}.book{display:none}.book.selected{display:block}.single .index,.single .theme:not(.current-theme),.single .exercise:not(.current){display:none}.single h3{font-size:30px}.single .choice{font-size:25px}.single .options{grid-template-columns:1fr;gap:14px}.single .exercise{padding:24px}.single .code{font-size:28px}.single .instructions{display:none}@media(max-width:620px){body{padding:8px 12px}.options{grid-template-columns:1fr;margin-left:0}.single .choice{font-size:19px}}@media print{html,body{margin:0;padding:0;max-width:none;color:#000;background:#fff;font-size:11pt}.bar{display:none!important}.book{display:none!important}.book.selected,.print-all .book{display:block!important}.print-all .book+.book{break-before:page}.index{display:none!important}.theme,.single .theme,.single .theme:not(.current-theme),.single .exercise,.single .exercise:not(.current){display:block!important}.single .instructions{display:block!important}h1{font-size:16pt;margin:0 0 3mm}h2{font-size:12pt;border-left:2pt solid #555;margin:4mm 0 2mm;padding:1.5mm 2mm;background:white;break-after:avoid}.theme{margin:2mm 0}.instructions{font-size:10pt;padding:2mm;line-height:1.3;background:white}.exercise,.single .exercise{padding:2mm 3mm;margin:2mm 0;border:1px solid #aaa;border-radius:0}.question{gap:3mm}h3,.single h3{font-size:11pt;line-height:1.25}.code,.single .code{min-width:11mm;font-size:12pt;border:1px solid #333;border-radius:0;padding:1mm;color:#000}.options,.single .options{grid-template-columns:1fr 1fr;gap:1mm 3mm;margin:2mm 0 0 14mm}.choice,.single .choice{font-size:10.5pt;line-height:1.25}.choice b{min-width:5mm;padding:0 1mm;border:0}header{break-after:avoid}}';
 w.document.open();w.document.write('<!doctype html><html lang="fr"><meta charset="utf-8"><title>Livrets de remédiation</title><style>@import url(svt-fonts.css);'+css+'</style><body>'+controls+content+script+'</body></html>');w.document.close();w.focus();
}
function decode(canvas,qrOverride){
 const g=canvas.getContext('2d',{willReadFrequently:true}),img=g.getImageData(0,0,canvas.width,canvas.height),qr=qrOverride||window.jsQR(img.data,img.width,img.height,{inversionAttempts:'attemptBoth'});
 if(!qr||!qr.data.startsWith('SVT-RSCAN:'))throw Error('QR de remédiation introuvable.');
 const {topLeftCorner:tl,topRightCorner:tr,bottomLeftCorner:bl,bottomRightCorner:br}=qr.location;
 return {token:qr.data.slice(10),read(page){
 const geom=page.layout===3?compact:geo;
 const a=(tr.x-tl.x)/geom.qr,b=(tr.y-tl.y)/geom.qr,c=(bl.x-tl.x)/geom.qr,d=(bl.y-tl.y)/geom.qr;
 const pxPerMm=Math.min(Math.hypot(a,b),Math.hypot(c,d));
 if(pxPerMm<4||Math.hypot(br.x-tr.x-bl.x+tl.x,br.y-tr.y-bl.y+tl.y)>pxPerMm*1.2)throw Error('Image trop petite ou déformée : scanner la fiche bien à plat.');
 function ratio(x,y,r){
  let dark=0,n=0;for(let j=-r;j<=r+0.001;j+=0.23)for(let i=-r;i<=r+0.001;i+=0.23){if(i*i+j*j>r*r)continue;const xx=Math.round(tl.x+a*(x+i)+c*(y+j)),yy=Math.round(tl.y+b*(x+i)+d*(y+j));if(xx<0||yy<0||xx>=img.width||yy>=img.height)throw Error('Fiche coupée.');const k=(yy*img.width+xx)*4;dark+=(img.data[k]+img.data[k+1]+img.data[k+2])/3<125?1:0;n++;}return dark/n;
 }
 if(geom.markers.some(([x,y])=>ratio(x,y,page.layout===3?1:1.3)<0.85))throw Error('Repères mal alignés : vérifier la page entière et le contraste.');
  const layout=geoFor(page);
  return page.items.map((it,i)=>{
   const y=layout.start+i*layout.step,values=it.options.map((_,j)=>page.layout===3?ratio(...compactPosition(i,j),compact.radius):ratio(layout.xs[j],y+layout.ys[j],1.45));
   const filled=values.map((v,j)=>v>=0.62?j:-1).filter(j=>j>=0);
   if(values.some(v=>v>0.19&&v<0.62))throw Error('Marque incertaine à la ligne '+(i+1)+'. Refaire le scan ou faire remplir la case plus nettement.');
   return filled.length===1?filled[0]:-1; // vide ou réponses multiples : pas de point
  });
 }};
}
function findQRs(canvas){
 const g=canvas.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,canvas.width,canvas.height);
 const found=[];
 // Détecter successivement tous les QR de la feuille en masquant uniquement le code déjà lu.
 for(let i=0;i<12;i++){
  const qr=window.jsQR(im.data,im.width,im.height,{inversionAttempts:'attemptBoth'});if(!qr)break;
  if(qr.data.startsWith('SVT-RSCAN:'))found.push(qr);
  const corners=[qr.location.topLeftCorner,qr.location.topRightCorner,qr.location.bottomLeftCorner,qr.location.bottomRightCorner];
  const minX=Math.max(0,Math.floor(Math.min(...corners.map(p=>p.x))-6)),maxX=Math.min(im.width-1,Math.ceil(Math.max(...corners.map(p=>p.x))+6));
  const minY=Math.max(0,Math.floor(Math.min(...corners.map(p=>p.y))-6)),maxY=Math.min(im.height-1,Math.ceil(Math.max(...corners.map(p=>p.y))+6));
  for(let y=minY;y<=maxY;y++)im.data.fill(255,(y*im.width+minX)*4,(y*im.width+maxX+1)*4);
 }
 return found;
}
async function imageCanvas(file){
 const url=URL.createObjectURL(file);
 try{const im=new Image();im.src=url;await im.decode();const c=node('canvas');const s=Math.min(1,3500/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c;}finally{URL.revokeObjectURL(url);}
}
async function* pages(file){
 if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){
  const pdfjs=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
  const pdf=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
  try{for(let i=1;i<=pdf.numPages;i++){const p=await pdf.getPage(i),v=p.getViewport({scale:2.5}),c=node('canvas');c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;yield {canvas:c,name:file.name+' p.'+i};p.cleanup();}}finally{await pdf.destroy();}
 }else yield {canvas:await imageCanvas(file),name:file.name};
}
window.openRemediationScan=async function({panel,rows,names,cl,cap,limit,strategy,store,load}){
 panel.querySelector('#remediationScan')?.remove();const box=node('section');box.id='remediationScan';box.style.cssText='border:2px solid #426849;border-radius:10px;padding:14px;margin:12px 0;background:#fff';
 panel.append(box);box.append(node('h3','Remédiation à scanner – correction automatique'),node('p','Seuls les indicateurs de qualité évaluables par QCU sont repris. Les points de rédaction, d’autonomie et de justification libre ne sont pas récupérés par ce mode. La note proposée reste séparée de la note initiale.'));
 button(box,'Fermer',()=>box.remove());const status=node('p','Chargement…');box.append(status);
 let session=await load();status.textContent='Plafond et nombre de questions : paramètres choisis au-dessus. Les élèves sans copie ou sans indicateur compatible sont exclus.';
 const actions=node('div');actions.className='row';box.append(actions);const view=node('div');box.append(view);
 button(actions,'Générer les fiches autocorrectives',async()=>{
  if(session?.plans?.some(p=>p.pages?.some(pg=>pg.answers))&&!confirm('Remplacer cette série et ses résultats de scan ?'))return;
  const shared=new Map();
  const next={version:3,cap:Number(cap.value),limit:Number(limit.value),strategy:strategy.value,plans:rows.map(r=>selectItems(r,Number(cap.value),Number(limit.value),strategy.value,shared))};
  // Numéros entiers continus à l'intérieur de chaque livret, triés par thème.
  const byBook=new Map();
  for(const p of next.plans)for(const pg of p.pages||[])for(const it of pg.items){
   if(!byBook.has(it.booklet))byBook.set(it.booklet,new Set());byBook.get(it.booklet).add(it.code);
  }
  const numbering=new Map([...byBook].map(([book,codes])=>[book,new Map([...codes].sort((a,b)=>a.localeCompare(b,'fr',{numeric:true})).map((code,i)=>[code,String(i+1)]))]));
  for(const p of next.plans)for(const pg of p.pages||[]){
   pg.items.forEach(it=>{it.code=numbering.get(it.booklet).get(it.code);});
   pg.items.sort((a,b)=>Number(a.code)-Number(b.code));
  }
  await store(next);session=next;render();
 });
 function render(){
  view.replaceChildren();if(!session){view.append(node('p','Aucune série générée.'));return;}
  const eligible=session.plans.filter(p=>p.pages?.length);
  const checks=new Map();const table=node('table');table.className='mastery-table';const header=node('tr');['Imprimer','Élève','Note initiale','Points récupérables','Scan','Note proposée'].forEach(t=>header.append(node('th',t)));table.append(header);
  for(const p of session.plans){const tr=node('tr'),td=()=>{const x=node('td');tr.append(x);return x;};const ch=node('input');ch.type='checkbox';ch.checked=!!p.pages?.length&&!ready(p);ch.disabled=!p.pages?.length;td().append(ch);checks.set(p.sid,ch);
   td().textContent=(names.get(p.sid)||p.sid)+(p.subject?' · '+p.subject:'');
   td().textContent=p.excluded?'—':fmt(p.initial)+'/20';td().textContent=p.excluded?'—':'+'+fmt(p.potential);
   td().textContent=p.excluded||(!p.pages.length?'Aucun point compatible':p.pages.filter(pg=>pg.answers).length+'/'+p.pages.length+' page(s)');
   td().textContent=ready(p)?fmt(p.initial+gain(p,session.cap))+'/20':'—';table.append(tr);}
  const compactMode=session.version===3;
  const cardCount=eligible.reduce((n,p)=>n+p.pages.length,0);
  view.append(node('p',eligible.length+' fiche(s) élève · '+eligible.filter(ready).length+' corrigée(s).'+(compactMode?' · '+cardCount+' carte(s) = '+Math.ceil(cardCount/6)+' feuille(s) A4 à six cartes.':'')));
  if(compactMode){view.append(node('p','Les cartes portent uniquement les codes et les cases A–D. Les énoncés sont dans les livrets communs, à projeter ou à imprimer. Les choix sont identiques dans chaque livret de cette série.'));button(view,'Afficher / imprimer les livrets de questions',()=>{const w=window.open('','_blank');if(!w)throw Error('Autorise les fenêtres surgissantes.');try{showBooklets(w,eligible);}catch(e){w.close();throw e;}});}
  button(view,compactMode?'Imprimer les cartes sélectionnées (6 par A4)':'Imprimer les fiches sélectionnées',async()=>{
   const chosen=eligible.filter(p=>checks.get(p.sid)?.checked);if(!chosen.length)throw Error('Sélectionne au moins un élève.');
   const w=window.open('','_blank');if(!w)throw Error('Autorise les fenêtres surgissantes.');try{await printPlans(w,chosen,names,cl);}catch(e){w.close();throw e;}
  });
  const label=node('label',' Scanner les cartes ou les A4 entières (PDF multipage ou images) : '),file=node('input');file.type='file';file.multiple=true;file.accept='image/*,application/pdf,.pdf';label.append(file);view.append(label);
  const log=node('div');view.append(log);
  file.onchange=async()=>{const files=[...file.files];file.disabled=true;const messages=[];let count=0;try{
   await qrRead();
   // Recharge le plan enregistré, évite d'écraser un scan précédent.
   const current=await load();if(!current)throw Error('Série introuvable.');session=current;
   const next=JSON.parse(JSON.stringify(session));
   const map=new Map(next.plans.flatMap(p=>(p.pages||[]).map(pg=>[pg.token,{p,pg}])));
   for(const f of files){try{for await(const part of pages(f)){try{
    const codes=findQRs(part.canvas);if(!codes.length)throw Error('Aucun QR de remédiation détecté.');
    for(const qr of codes){try{
     const scan=decode(part.canvas,qr),entry=map.get(scan.token);if(!entry)throw Error('QR hors série.');
     if(entry.pg.answers){messages.push(part.name+' : déjà corrigée, ignorée.');continue;}
     entry.pg.answers=scan.read(entry.pg);entry.pg.scannedAt=new Date().toISOString();count++;messages.push(part.name+' : '+(names.get(entry.p.sid)||entry.p.sid)+' — OK.');
    }catch(e){messages.push(part.name+' : '+e.message);}}
   }catch(e){messages.push(part.name+' : '+e.message);}}}catch(e){messages.push(f.name+' : '+e.message);}}
   if(count){await store(next);session=next;}
   render();const report=node('div');report.append(node('strong',count+' page(s) enregistrée(s).'));for(const t of messages)report.append(node('p',t));view.prepend(report);
  }catch(e){log.textContent=e.message;}finally{file.value='';file.disabled=false;}};
  const scroll=node('div');scroll.style.overflowX='auto';scroll.append(table);view.append(scroll);
 }
 render();
};
window.remediationScanTest={selectItems,gain,decode,findQRs,compactPosition};
})();