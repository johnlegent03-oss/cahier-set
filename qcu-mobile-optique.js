/* Moteur optique extrait de qcu-memorisation.js ; cartes existantes compatibles. */
(()=>{'use strict';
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


window.QcuMobileOptique=Object.freeze({readQcuFrame,detectBubbleAnswers});
})();
