// Subtle, bottom-anchored motion driven by vertical scrolling, not the game loop.
export function dockScrollDirection4963(previous,current){
 const delta=current-previous;
 return delta>=3?'down':delta<=-3?'up':'';
}
export function initDockMotion4963(dock){
 if(!dock)return;
 const shell=dock.closest('#gameShell');
 if(!shell)return;
 const root=document.scrollingElement||document.documentElement;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const last=new WeakMap();
 const read=node=>Math.max(0,Math.min(node.scrollTop,Math.max(0,node.scrollHeight-node.clientHeight)));
 last.set(root,read(root));
 let idle=0,ignoreUntil=0;
 const rest=()=>{
  clearTimeout(idle);idle=0;
  delete dock.dataset.scrollMotion4963;
 };
 const onScroll=event=>{
  const node=event.target===document?root:event.target;
  if(node!==root&&(!(node instanceof HTMLElement)||!shell.contains(node)))return;
  const current=read(node),previous=last.get(node)??0;
  if(shell.hidden||shell.dataset.developer==='yes'||reduced.matches||performance.now()<ignoreUntil){
   last.set(node,current);return;
  }
  const direction=dockScrollDirection4963(previous,current);
  if(!direction)return;
  last.set(node,current);
  if(dock.dataset.scrollMotion4963!==direction)dock.dataset.scrollMotion4963=direction;
  clearTimeout(idle);idle=setTimeout(rest,280);
 };
 document.addEventListener('scroll',onScroll,{capture:true,passive:true});
 // Ignore the automatic scroll-to-top when changing game tabs.
 dock.addEventListener('click',event=>{
  if(!event.target.closest('button[data-tab]'))return;
  ignoreUntil=performance.now()+220;rest();
 },true);
 reduced.addEventListener?.('change',rest);
}
if(typeof document!=='undefined')initDockMotion4963(document.getElementById('dock28'));
