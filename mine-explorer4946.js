import {liftPose4948,drawLift4948} from './mine-lift4948.js?v=4956-ground1';
// Native free vertical scrolling: browser supplies touch inertia, but no snapping.
// Only neighboring cave canvases are kept in memory, even at 100 floors.
export const MINE_FLOORS4946=101;
const clamp=n=>Math.max(0,Math.min(MINE_FLOORS4946-1,Math.round(Number(n)||0)));
export function visibleMineFloors4946(scrollTop,height,radius=2){
 const selected=clamp(height>0?scrollTop/height:0);
 return {selected,floors:Array.from({length:Math.min(100,selected+radius)-Math.max(0,selected-radius)+1},(_,i)=>Math.max(0,selected-radius)+i)};
}
export function createMineExplorer4946({viewport,active,up,down,back,readout,draw,changed,still,animate,forwardOnly=false,raf=requestAnimationFrame}){
 let real=-1,selected=0,account='',height=0,queued=false,needsPosition=true,fx=null,fxDepth=-1,lastFX=-Infinity,lift=null,liftY=-Infinity,liftStamp='';
 const base=()=>forwardOnly?Math.max(0,real):0;
 const doc=viewport.ownerDocument,floors=[],pool=[],rendered=new Map();
 for(let i=0;i<MINE_FLOORS4946;i++){
  const floor=doc.createElement('div');floor.className='mineFloor4946';floor.dataset.depth=String(i);floor.style.backgroundPosition=(i%11*10)+'% '+(Math.floor(i/11)/9*100)+'%';floor.setAttribute('aria-hidden','true');viewport.append(floor);floors.push(floor);
 }
 function getCanvas(){
  if(pool.length)return pool.pop();
  const c=doc.createElement('canvas');c.width=640;c.height=360;c.setAttribute('aria-hidden','true');return c;
 }
 function paintNear(n){
  const wanted=new Set(visibleMineFloors4946(n,1).floors.filter(i=>i!==real&&i>=base()));
  for(const [i,c] of rendered)if(!wanted.has(i)){c.remove();rendered.delete(i);pool.push(c)}
  for(const i of wanted)if(!rendered.has(i)){
    const c=getCanvas(),ctx=c.getContext('2d');ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,320,180);
    draw(ctx,i);floors[i].append(c);rendered.set(i,c);
  }
 }
 function status(n){
  selected=n;
  const isReal=n===real;
  up.disabled=n<=base();down.disabled=n>=MINE_FLOORS4946-1;
  back.hidden=isReal;
  const en=Boolean(doc.documentElement.lang==='en');
  readout.textContent=isReal?(en?'Current mine':'Текущая шахта'):n>real?(en?'Preview':'Предпросмотр'):(en?'Explored floor':'Открытая глубина');
  readout.dataset.locked=String(n>real);
  changed(n);
 }
 function updateScroll(){
  queued=false;
  if(real<0)return;
  if(!viewport.clientHeight){needsPosition=true;return}
  const h=viewport.clientHeight;
  // A resize changes every snap point; keep the same floor visible.
  if(needsPosition||height!==h){const position=needsPosition||!height?selected-base():viewport.scrollTop/height;height=h;needsPosition=false;viewport.scrollTop=position*h}
  const n=clamp(base()+visibleMineFloors4946(viewport.scrollTop,h).selected);
  paintNear(n);if(n!==selected)status(n);
 }
 function schedule(){if(!queued){queued=true;raf(updateScroll)}}
 function go(n,smooth=true){
  n=Math.max(base(),clamp(n));smooth=smooth&&Math.abs(n-selected)<=3;selected=n;paintNear(n);status(n);
  const h=viewport.clientHeight;
  if(!h){needsPosition=true;return}
  height=h;needsPosition=false;
  viewport.scrollTo({top:(n-base())*h,behavior:smooth&&!still()?'smooth':'auto'});
 }
 viewport.addEventListener('scroll',schedule,{passive:true});
 viewport.addEventListener('keydown',e=>{
  // Keep keys and buttons accessible; do not alter outside-page scrolling.
  if(e.target!==viewport)return;
  const n=e.key==='ArrowDown'||e.key==='PageDown'?selected+1:e.key==='ArrowUp'||e.key==='PageUp'?selected-1:e.key==='Home'?0:e.key==='End'?100:null;
  if(n===null)return;e.preventDefault();go(n);
 });
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(schedule).observe(viewport);
 up.onclick=()=>go(selected-1);down.onclick=()=>go(selected+1);back.onclick=()=>go(real);
 function setDepth(depth,key){
  const n=clamp(depth);
  if(real===n&&key===account){if(needsPosition)schedule();return}
  const first=real<0||key!==account;
  if(real>=0)floors[real].setAttribute('aria-hidden','true');
  account=key;real=n;
  if(forwardOnly)for(let i=0;i<floors.length;i++)floors[i].hidden=i<real;
  floors[real].removeAttribute('aria-hidden');
  // Remove a static canvas before moving the live mine onto this depth.
  const prior=rendered.get(real);if(prior){prior.remove();rendered.delete(real);pool.push(prior)}
  floors[real].append(active);
  go(real,!first);schedule();
 }
 function paintEffects(now,reduced=false){
  if(!animate||real<0||!viewport.clientHeight)return;
  if(reduced){if(fx){fx.remove();fx=null;fxDepth=-1}return}
  if(!fx){fx=doc.createElement('canvas');fx.width=320;fx.height=180;fx.className='mineFX4947';fx.setAttribute('aria-hidden','true')}
  if(fxDepth!==selected){fxDepth=selected;floors[selected].append(fx);lastFX=-Infinity}
  if(now-lastFX<65)return;lastFX=now;animate(fx.getContext('2d'),selected,now,false);
 }
 function paintLift(now,reduced=false){
  const h=viewport.clientHeight,w=viewport.clientWidth;if(real<0||!h||!w)return;
  const pose=liftPose4948(now,real,reduced),spriteHeight=w*.092*35/28;
  const y=(pose.depth-base()+140/180)*h-spriteHeight;
  if(y+spriteHeight<viewport.scrollTop||y>viewport.scrollTop+h){if(lift)lift.hidden=true;return}
  if(!lift){lift=doc.createElement('canvas');lift.width=28;lift.height=35;lift.setAttribute('aria-hidden','true');lift.className='mineLift4948';viewport.append(lift)}
  lift.hidden=false;
  const stamp=pose.gate+':'+pose.loaded;if(stamp!==liftStamp){liftStamp=stamp;drawLift4948(lift.getContext('2d'),pose)}
  if(Math.abs(y-liftY)>.3){liftY=y;lift.style.top=y+'px'}
 }
 function invalidate(){for(const c of rendered.values()){c.remove();pool.push(c)}rendered.clear();if(real>=0)paintNear(selected)}
 return {setDepth,invalidate,paintEffects,paintLift,refresh:()=>{if(real>=0){status(selected);schedule()}},selected:()=>selected};
}
