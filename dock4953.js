// One fixed eight-column dock, with an independent icon row and label row.
// The active section is mapped independently from any secondary chest tabs.
export const dockPage4953=page=>page==='owned'?'cases':page;
export function dockFit4953(available,natural){
 return natural>0&&available>0?Math.min(1,Math.max(.01,(available-.6)/natural)):1;
}
export function setDockActive4953(dock,page){
 const current=dockPage4953(page);
 for(const button of dock.querySelectorAll('button[data-tab]')){
  const active=button.dataset.tab===current;
  button.classList.toggle('active',active);
  if(active)button.setAttribute('aria-current','page');
  else button.removeAttribute('aria-current');
 }
}
export function initDock4953(dock){
 if(!dock)return;
 let scheduled=false;
 const fit=()=>{
  scheduled=false;if(!dock.clientWidth)return;
  for(const slot of dock.querySelectorAll('.dockCaption4953')){
   const text=slot.firstElementChild;
   if(!text)continue;
   // Keep the same font height/baseline. Compress only horizontally, and
   // only when the measured translated text would otherwise be clipped.
   const scale=dockFit4953(slot.clientWidth,text.scrollWidth);
   text.style.setProperty('--dock-fit',String(Math.round(scale*1000)/1000));
  }
 };
 const queue=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(fit)}};
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(queue).observe(dock);
 else window.addEventListener('resize',queue,{passive:true});
 if(typeof MutationObserver!=='undefined')new MutationObserver(queue).observe(dock,{subtree:true,characterData:true,childList:true});
 document.fonts?.ready.then(queue);
 queue();
}
