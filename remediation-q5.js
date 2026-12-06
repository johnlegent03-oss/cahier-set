/* Remédiation Q5 — pilote, aucune écriture dans les corrections initiales. */
(() => {
  'use strict';
  const baseOpen=window.openIndicatorReport, baseBuild=window.buildIndicatorReport;
  if(typeof baseOpen!=='function'||typeof baseBuild!=='function')return;
  const TABLE='evaluation_remediation_q5';
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const number=s=>{const t=String(s??'').trim().replace(/\s/g,'').replace(',','.');return /^\d+(?:\.\d+)?$/.test(t)?Number(t):null;};
  const isPilot=(q,cl)=>q.question===5&&!q.transversal&&/^6/.test(cl)&&norm(q.subject).includes('maree noire')&&!/ulis|amenag/.test(norm(q.subject));
  let capture=null, ticket=0;
  window.buildIndicatorReport=function(...args){
    const result=baseBuild.apply(this,args);
    if(capture)capture.data={args,result};
    return result;
  };
  window.openIndicatorReport=async function(...args){
    const seq=++ticket, state={};capture=state;
    try{await baseOpen.apply(this,args);}finally{if(capture===state)capture=null;}
    if(seq!==ticket||!state.data)return;
    const root=document.getElementById('indicatorReportPrint');
    if(!root)return;
    const [evals,students,corrections,assignments,opts]=state.data.args;
    const cl=String(args[1]||root.querySelector('.eyebrow')?.textContent||'').trim();
    const table=root.querySelector('table.mastery-table');
    if(!table)return;
    const rows=Array.from(table.tBodies[0]?.rows||[]);
    state.data.result.questions.forEach((q,i)=>{
      if(!isPilot(q,cl)||!rows[i])return;
      const matches=evals.filter(e=>e.titre===q.subject&&(!opts?.subjectId||String(e.id)===String(opts.subjectId)));
      if(matches.length!==1)return;
      const ev=matches[0];
      const button=document.createElement('button');
      button.type='button';button.textContent='↻ Remédiation Q5';button.style.margin='6px 0 0';
      button.addEventListener('click',()=>{
        const candidates=students.flatMap(st=>{
          const aliasKeys=person=>new Set([studentDisplayName(person),person.nom+' '+person.prenom,person.prenom+' '+person.nom].map(indicatorNameKey).filter(Boolean));
          const own=aliasKeys(st);
          const unambiguous=corrections.filter(c=>c.eleve_id||!own.has(indicatorNameKey(c.eleve))||students.filter(other=>aliasKeys(other).has(indicatorNameKey(c.eleve))).length===1);
          const single=baseBuild(evals,[st],unambiguous,assignments,{subjectId:String(ev.id)});
          const found=single.questions.filter(x=>x.question===q.question&&x.competence===q.competence&&x.subject===q.subject&&x.copies===1);
          return found.length===1?[{st,ratio:found[0].ratioSum}]:[];
        });
        openPanel({ev,q,cl,candidates,back:args}).catch(e=>alert(e.message));
      });
      rows[i].cells[rows[i].cells.length-1].append(document.createElement('br'),button);
    });
  };
  const loads=new Map();
  function loadScript(url,test){
    if(test())return Promise.resolve();
    if(!loads.has(url))loads.set(url,new Promise((resolve,reject)=>{
      const s=document.createElement('script');s.src=url;s.onload=()=>test()?resolve():reject(Error('Librairie indisponible'));s.onerror=()=>reject(Error('Chargement impossible : '+url));document.head.append(s);
    }).catch(e=>{loads.delete(url);throw e;}));
    return loads.get(url);
  }
  const qrLib=()=>loadScript('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',()=>!!window.QRCode);
  const qrRead=()=>loadScript('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js',()=>!!window.jsQR);
  const ocrLib=()=>loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js',()=>!!window.Tesseract);
  function node(tag,txt){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e;}
  function action(parent,txt,fn){const b=node('button',txt);b.type='button';b.addEventListener('click',async()=>{b.disabled=true;try{await fn();}catch(e){alert(e.message||String(e));}finally{b.disabled=false;}});parent.append(b);return b;}
  async function openPanel(ctx){
    const {ev,q,cl,candidates,back}=ctx;
    const key='Q5:'+q.competence;
    const host=document.getElementById('indicatorReportPrint');
    if(!host)return;
    host.querySelector('#remediationQ5')?.remove();
    const panel=node('section');panel.id='remediationQ5';panel.style.cssText='border:2px solid #426849;padding:16px;margin:16px 0;border-radius:10px;background:#fffdf3';
    host.insertBefore(panel,host.querySelector('h3')||null);
    panel.append(node('h3','Remédiation — '+ev.titre+' · Question 5'),node('p','Exercice pilote : 25 m³, conversion en litres et calcul de la masse. Les résultats restent distincts des notes.'));
    action(panel,'Fermer',()=>panel.remove());
    const status=node('p','Chargement…');panel.append(status);
    const query=()=>sb.from(TABLE).select('*').eq('evaluation_id',String(ev.id)).eq('classe',cl).eq('question_key',key).order('created_at',{ascending:false});
    let saved=[];
    async function refresh(){const r=await query();if(r.error)throw Error(r.error.message);saved=r.data||[];}
    try{await refresh();}catch(e){status.textContent='Stockage indisponible : exécuter remediation-q5.sql dans Supabase SQL Editor, puis actualiser. '+e.message;return;}
    status.textContent='Sélection automatique : élèves ayant obtenu moins de 100 % à la question. Les copies absentes ou non exploitables sont exclues.';
    const names=new Map(candidates.map(c=>[String(c.st.id),studentDisplayName(c.st)]));
    const choices=node('div');choices.style.cssText='max-height:260px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4px';
    const selected=[];
    candidates.forEach(c=>{
      const label=node('label'),check=node('input');check.type='checkbox';check.checked=c.ratio<0.999999;
      label.append(check,document.createTextNode(' '+studentDisplayName(c.st)+' ('+Math.round(c.ratio*100)+' %)'));choices.append(label);selected.push({check,c});
    });
    panel.append(choices);
    const controls=node('div');controls.className='row';panel.append(controls);
    action(controls,'Tout sélectionner',()=>selected.forEach(x=>x.check.checked=true));
    action(controls,'Imprimer les fiches sélectionnées',async()=>{
      const items=selected.filter(x=>x.check.checked).map(x=>x.c);
      if(!items.length)throw Error('Sélectionne au moins un élève.');
      const win=window.open('','_blank');if(!win)throw Error('Autorise les fenêtres surgissantes pour imprimer.');
      try{
        await qrLib();
        const rows=items.map(c=>({id:crypto.randomUUID(),evaluation_id:String(ev.id),question_key:key,classe:cl,student_id:String(c.st.id),before_ratio:c.ratio}));
        const inserted=await sb.from(TABLE).insert(rows).select('*');if(inserted.error)throw Error(inserted.error.message);
        await printSheets(win,inserted.data,names);
        await refresh();renderHistory();
      }catch(e){win.close();throw e;}
    });
    const scanLabel=node('label','Scanner une fiche (photo ou image, une fiche à la fois) : ');
    const input=node('input');input.type='file';input.accept='image/*';scanLabel.append(input);panel.append(scanLabel);
    const result=node('div');panel.append(result);
    input.addEventListener('change',async()=>{
      const file=input.files?.[0];input.value='';if(!file)return;
      input.disabled=true;result.replaceChildren(node('p','Lecture du QR code…'));
      try{
        await refresh();await qrRead();
        const bitmap=await createImageBitmap(file);
        const canvas=node('canvas');const scale=Math.min(1,2600/Math.max(bitmap.width,bitmap.height));
        canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
        const g=canvas.getContext('2d',{willReadFrequently:true});g.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
        const im=g.getImageData(0,0,canvas.width,canvas.height);
        const qr=window.jsQR(im.data,im.width,im.height,{inversionAttempts:'attemptBoth'});
        if(!qr||!qr.data.startsWith('SVT-R5:'))throw Error('QR de remédiation non détecté. Photographier la fiche à plat, sans reflet.');
        const row=saved.find(r=>r.id===qr.data.slice(7));if(!row)throw Error('Cette fiche ne correspond pas au sujet et à la classe ouverts.');
        const crops=[crop(canvas,qr.location,0),crop(canvas,qr.location,16)];
        result.replaceChildren(node('p','Élève identifié : '+(names.get(row.student_id)||row.student_id)));
        const form=editor(result,row,crops);
        const details=node('details');details.append(node('summary','Afficher la fiche entière pour vérifier le raisonnement'));
        canvas.style.cssText='display:block;max-width:100%;width:550px;margin:8px 0';details.append(canvas);result.append(details);
        const progress=node('p','Reconnaissance expérimentale des chiffres…');result.append(progress);
        try{
          await ocrLib();
          const worker=await window.Tesseract.createWorker('eng',1,{workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/worker.min.js'});
          try{
            await worker.setParameters({tessedit_char_whitelist:'0123456789',tessedit_pageseg_mode:'7'});
            for(let i=0;i<2;i++){
              const out=await worker.recognize(crops[i]);
              const t=String(out.data.text||'').trim().replace(/\s/g,'');
              if(!form.fields[i].value&&/^\d+$/.test(t)&&Number(out.data.confidence)>35)form.fields[i].value=t;
            }
            form.update();progress.textContent='Vérifie les deux nombres sur les images avant de valider. Le moteur peut confondre les chiffres manuscrits.';
          }finally{await worker.terminate();}
        }catch(e){progress.textContent='Reconnaissance indisponible : saisis les chiffres à partir des images. '+e.message;}
      }catch(e){result.replaceChildren(node('p',e.message));}finally{input.disabled=false;}
    });
    const history=node('div');panel.append(history);
    function editor(parent,row,crops=[]){
      const wrap=node('div');wrap.style.cssText='border:1px solid #b5c3aa;padding:12px;margin:10px 0';parent.append(wrap);
      const fields=['Volume (L)','Masse (kg)'].map((title,i)=>{
        const line=node('div');line.style.margin='8px 0';wrap.append(line,node('br'));
        if(crops[i]){crops[i].style.cssText='display:block;max-width:100%;width:280px;border:1px solid #bbb';line.append(crops[i]);}
        const label=node('label',title+' : '),field=node('input');field.type='text';field.inputMode='numeric';field.value=(i?row.masse:row.volume)||'';label.append(field);line.append(label);return field;
      });
      const reasoning=node('select');[['','À vérifier'],['yes','Proportionnalité justifiée'],['no','Proportionnalité non justifiée']].forEach(([v,t])=>{const opt=node('option',t);opt.value=v;reasoning.append(opt);});reasoning.value=row.reasoning===null?'':row.reasoning?'yes':'no';
      wrap.append(node('label','Raisonnement : '),reasoning);
      const feedback=node('p');wrap.append(feedback);
      function update(){feedback.textContent=fields.map((f,i)=>!f.value.trim()?'Non renseigné':number(f.value)===[25000,20000][i]?'Correct':'Incorrect').join(' · ');}
      fields.forEach(f=>f.addEventListener('input',update));update();
      action(wrap,'Confirmer et enregistrer',async()=>{
        if(fields.some(f=>!f.value.trim())||!reasoning.value)throw Error('Saisir les deux réponses (ou « vide » si aucune) et vérifier le raisonnement.');
        const {error,data}=await sb.from(TABLE).update({volume:fields[0].value.trim(),masse:fields[1].value.trim(),reasoning:reasoning.value==='yes',confirmed_at:new Date().toISOString()}).eq('id',row.id).select('id').single();
        if(error||!data)throw Error(error?.message||'Enregistrement non confirmé');await refresh();renderHistory();feedback.textContent='Résultat enregistré, note initiale inchangée.';
      });
      return {fields,update};
    }
    function renderHistory(){
      history.replaceChildren(node('h4','Suivi des remédiations'));
      const latest=new Map();
      saved.filter(r=>r.confirmed_at).forEach(r=>{if(!latest.has(r.student_id))latest.set(r.student_id,r);});
      const paired=[...latest.values()],before=paired.filter(r=>Number(r.before_ratio)>=0.999999).length,after=paired.filter(r=>number(r.volume)===25000&&number(r.masse)===20000&&r.reasoning===true).length;
      history.append(node('p',paired.length?'Réussite complète parmi les mêmes '+paired.length+' élève(s) : '+before+'/'+paired.length+' avant → '+after+'/'+paired.length+' après (exercices différents, comparaison indicative).':'Aucun résultat confirmé.'));
      saved.forEach(r=>{
        const line=node('div');line.className='row';line.style.margin='5px 0';
        line.append(node('span',(names.get(r.student_id)||r.student_id)+' · '+new Date(r.created_at).toLocaleString('fr-FR')+' · '+(r.confirmed_at?'Corrigé':'À corriger')));
        const edit=node('div');
        action(line,'Saisir / modifier',()=>{edit.replaceChildren();editor(edit,r);});
        action(line,'Réimprimer',async()=>{const w=window.open('','_blank');if(!w)throw Error('Autorise les fenêtres surgissantes.');try{await qrLib();await printSheets(w,[r],names);}catch(e){w.close();throw e;}});
        history.append(line,edit);
      });
    }
    renderHistory();
  }
  function crop(source,loc,y){
    // QR imprimé à 24 mm ; repérage affine local, photo à plat recommandée.
    const tl=loc.topLeftCorner,tr=loc.topRightCorner,bl=loc.bottomLeftCorner;
    const a=(tr.x-tl.x)/24,b=(tr.y-tl.y)/24,c=(bl.x-tl.x)/24,d=(bl.y-tl.y)/24;
    const det=a*d-b*c;if(Math.abs(det)<0.01)throw Error('Repérage de la fiche impossible.');
    const s=9,x=90.5,yy=y+1.5;
    const out=node('canvas');out.width=60*s;out.height=11*s;
    const g=out.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,out.width,out.height);
    g.setTransform(s*d/det,-s*b/det,-s*c/det,s*a/det,s*((c*tl.y-d*tl.x)/det-x),s*((b*tl.x-a*tl.y)/det-yy));
    g.drawImage(source,0,0);return out;
  }
  async function printSheets(w,rows,names){
    const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const html=rows.map(r=>{
      const holder=node('div');new window.QRCode(holder,{text:'SVT-R5:'+r.id,width:256,height:256,correctLevel:window.QRCode.CorrectLevel.M});
      const image=holder.querySelector('canvas')?.toDataURL();if(!image)throw Error('Génération du QR impossible.');
      return '<article><h2>Remédiation — La marée noire</h2><p><strong>'+escape(names.get(r.student_id)||r.student_id)+'</strong> · '+escape(r.classe)+' · Chapitre 3, question 5</p><p>Le volume total de pétrole déversé est de 25 m³.</p><p><b>1.</b> Convertir ce volume en litres. Indication : 1 m³ = 1 000 L.</p><p>Calcul : ...........................................................................................</p><p><b>2.</b> Sachant qu’un litre de pétrole possède une masse de 0,8 kg, calculer la masse totale de pétrole déversé en kilogrammes à l’aide du tableau de proportionnalité.</p><p>Indique les deux valeurs demandées dans le tableau, en écrivant lisiblement et sans espace entre les chiffres.</p><div class="anchor"><img src="'+image+'" alt="QR"><span class="lab l1">Volume (L)</span><span class="lab l2">Masse (kg)</span><span class="given l1">1</span><span class="given l2">0,8</span><div class="ans a1"></div><div class="ans a2"></div></div><p>Calcul : ...........................................................................................</p><p>Phrase de réponse : ...........................................................................</p></article>';
    }).join('');
    w.document.open();w.document.write('<!doctype html><html lang="fr"><meta charset="utf-8"><title>Remédiation Q5</title><style>@import url(svt-fonts.css);@page{size:A4;margin:10mm}*{box-sizing:border-box}body{font:11pt Nunito,Arial,sans-serif;color:#000;margin:0}article{height:136mm;padding:5mm 4mm;break-inside:avoid;border-bottom:1px dashed #555;overflow:hidden}article:nth-child(2n){break-after:page}h2{font-size:15pt;margin:0 0 3mm}p{margin:2.2mm 0;line-height:1.25}.anchor{position:relative;width:160mm;height:34mm;margin:3mm 0 3mm 4mm}.anchor img{position:absolute;left:0;top:0;width:24mm;height:24mm;image-rendering:pixelated}.lab,.given{position:absolute;display:flex;align-items:center;justify-content:center;height:14mm;border:1px solid #000;font-size:11pt}.lab{left:32mm;width:35mm}.given{left:67mm;width:22mm;border-left:0}.l1{top:0}.l2{top:16mm}.ans{position:absolute;left:89mm;width:63mm;height:14mm;border:1px solid #000;border-left:0}.a1{top:0}.a2{top:16mm}</style><body>'+html+'</body></html>');w.document.close();await Promise.all(Array.from(w.document.images).map(i=>i.decode().catch(()=>{})));w.focus();w.print();
  }
})();