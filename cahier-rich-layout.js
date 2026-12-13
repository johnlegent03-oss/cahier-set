/* Affichage du cahier : conserver le placement enregistré par le professeur. */
(function(){
 'use strict';
 const candidates='.rich-output';
 const active=new WeakMap();
 const css=document.createElement('style');
 css.textContent=`
 .svt-positioned-view{position:relative;max-width:100%;min-width:0;overflow:auto;isolation:isolate;box-sizing:border-box}
 .svt-positioned-surface{position:relative;box-sizing:border-box;display:flow-root;max-width:none;line-height:1.55;min-height:0}
 .svt-positioned-surface img{display:block;vertical-align:middle;box-sizing:border-box;object-fit:contain;max-width:100%;height:auto;margin:4px 0}
 .svt-positioned-surface [data-rich-text-box]{box-sizing:border-box}
 .svt-positioned-surface [data-rich-text-input]{white-space:pre-wrap}
 .svt-positioned-surface table{display:table!important;width:auto;max-width:100%;overflow:visible}
 @media screen{.svt-positioned-view{overscroll-behavior-x:contain}}
 `;
 document.head.append(css);
 const pixel=v=>/^\d+(?:\.\d+)?px$/i.test(v||'')?parseFloat(v):0;
 function mount(root){
   if(active.has(root)||root.closest('#printArea')||root.closest('.rich-editor'))return;
   const floating=[...root.querySelectorAll('img[style],div[style],span[style]')].filter(e=>e.style.position==='absolute');
   if(!floating.length)return;
   const viewport=document.createElement('div'),surface=document.createElement('div');
   viewport.className='svt-positioned-view';surface.className='svt-positioned-surface';
   while(root.firstChild)surface.append(root.firstChild);
   viewport.append(surface);root.append(viewport);
   surface.querySelectorAll('[contenteditable],[tabindex]').forEach(e=>{e.removeAttribute('contenteditable');e.removeAttribute('tabindex');});
   const anchors=floating.filter(e=>{let p=e.parentElement;while(p&&p!==surface){if(p.style.position&&p.style.position!=='static')return false;p=p.parentElement;}return p===surface;});
   let frame=0,observer;
   function refresh(){
     frame=0;
     if(!root.isConnected){observer?.disconnect();return;}
     const available=viewport.clientWidth;if(!available)return;
     // Les coordonnées en pixels sont celles de la surface professeur.
     // Ne jamais réordonner les objets lorsque l'écran devient plus étroit.
     let width=available;
     for(const e of anchors){
       const left=pixel(e.style.left),w=pixel(e.style.width)||pixel(e.getAttribute('width')+'px')||Math.min(e.naturalWidth||0,Math.max(available-left,0));
       width=Math.max(width,left+w+12);
     }
     width=Math.ceil(width);
     if(surface.style.width!==width+'px')surface.style.width=width+'px';
     let height=0;
     for(const e of anchors){
       if(!e.getClientRects().length)continue;
       height=Math.max(height,e.offsetTop+e.offsetHeight+12);
     }
     const min=Math.ceil(height)+'px';
     if(surface.style.minHeight!==min)surface.style.minHeight=min;
   }
   function schedule(){if(!frame)frame=requestAnimationFrame(refresh);}
   active.set(root,{schedule,disconnect:()=>observer?.disconnect()});
   if(typeof ResizeObserver==='function'){observer=new ResizeObserver(schedule);observer.observe(viewport);observer.observe(surface);floating.forEach(e=>observer.observe(e));}
   surface.querySelectorAll('img').forEach(e=>{e.addEventListener('load',schedule);e.addEventListener('error',schedule);});
   schedule();
 }
 function scan(node){if(node.nodeType!==1)return;if(node.matches(candidates))mount(node);node.querySelectorAll(candidates).forEach(mount);}
 function start(){scan(document.body);new MutationObserver(records=>{for(const r of records){for(const node of r.addedNodes)scan(node);for(const node of r.removedNodes){if(node.nodeType!==1)continue;const roots=[...(node.matches(candidates)?[node]:[]),...node.querySelectorAll(candidates)];for(const root of roots)if(!root.isConnected)active.get(root)?.disconnect();}}}).observe(document.body,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
