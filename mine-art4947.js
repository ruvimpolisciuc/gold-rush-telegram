// Compact static WebP atlas tiles generated from a single continuous world.
// The tiny overview lives in CSS and one Image; high-res groups are loaded by
// the explorer only after it settles. They never touch the game API.
export const MINE_TILE4947=Object.freeze({w:480,h:270,group:10,cols:5,previewW:96,previewH:54,previewCols:11,previewRows:10,maxGroups:3});
const clamp=n=>Math.max(0,Math.min(100,Math.round(Number(n)||0)));
export function panoramaTile4947(depth,preview=false){
 const n=clamp(depth),i=preview?n:n%10,cols=preview?11:5,w=preview?96:480,h=preview?54:270;
 return {group:Math.floor(n/10),x:i%cols*w,y:Math.floor(i/cols)*h,w,h};
}
const atlasUrl=group=>new URL('./assets/mine-panorama-'+(group===-1?'preview':'group-'+group)+'-4947.webp',import.meta.url).href;
let preview=null,previewPromise=null,clock=0;
const groups=new Map(),listeners=new Set();
export function subscribePanorama4947(fn){listeners.add(fn);return()=>listeners.delete(fn)}
function emit(group){for(const fn of listeners){try{fn(group)}catch(e){console.error(e)}}}
function loadImage(url){
 if(typeof Image==='undefined')return Promise.resolve(null);
 return new Promise(resolve=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=url});
}
export function loadMinePreview4947(){
 if(!previewPromise)previewPromise=loadImage(atlasUrl(-1)).then(img=>{preview=img;if(img)emit(-1);return !!img});
 return previewPromise;
}
function trim(){
 while(groups.size>MINE_TILE4947.maxGroups){
  const victim=[...groups].sort((a,b)=>a[1].last-b[1].last)[0];
  groups.delete(victim[0]);
 }
}
function request(group){
 if(typeof Image==='undefined'||group<0||group>10)return;
 let a=groups.get(group);if(a){a.last=++clock;return}
 a={last:++clock,image:null};groups.set(group,a);trim();
 loadImage(atlasUrl(group)).then(img=>{
  if(groups.get(group)!==a)return;
  if(!img){groups.delete(group);return}
  a.image=img;emit(group);
 });
}
export function focusPanorama4947(depth){
 const n=clamp(depth),group=Math.floor(n/10);
 loadMinePreview4947();request(group);
 if(n%10<=1&&group>0)request(group-1);
 if(n%10>=8&&group<10)request(group+1);
 // Keep the active group newest when a neighbor is prefetched.
 if(groups.has(group))groups.get(group).last=++clock;
}
function drawTile(c,depth,sy,sh,dy,dh){
 const n=clamp(depth),group=Math.floor(n/10),hi=groups.get(group),img=hi?.image||preview;
 if(!img)return false;
 const t=panoramaTile4947(n,!hi?.image);
 const scale=t.h/180;
 c.drawImage(img,t.x,t.y+sy*scale,t.w,sh*scale,0,dy,320,dh);
 return true;
}
export function drawPanoramaArt4947(c,depth,floor=140){
 c.clearRect(0,0,320,180);c.imageSmoothingEnabled=false;
 const n=clamp(depth),offset=Math.max(0,Math.min(179,140-floor));
 if(!offset)return drawTile(c,n,0,180,0,180);
 const drawn=drawTile(c,n,offset,180-offset,0,180-offset);
 // The mining tab crops the same world higher up; use the next slice for the
 // bottom of the window rather than scaling or stretching the environment.
 if(n<100)drawTile(c,n+1,0,offset,180-offset,offset);
 else drawTile(c,n,180-offset,offset,180-offset,offset);
 return drawn;
}
