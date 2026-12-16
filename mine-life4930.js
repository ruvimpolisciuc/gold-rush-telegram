// Original mine props, shared by the mining screen and IIWII's workshop.
// Cosmetic only: no account fields, timers on the server or reward mutations.
import {animal38} from './studio38.js?v=4930-release1';

const limit=n=>Math.max(0,Math.min(100,Math.floor(Number(n)||0)));
const hue=(h,s,l)=>'hsl('+h+' '+s+'% '+l+'%)';
const px=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
function shape(c,points,col){c.fillStyle=col;c.beginPath();for(let i=0;i<points.length;i++)i?c.lineTo(...points[i]):c.moveTo(...points[i]);c.closePath();c.fill()}
function gem(c,x,y,s,color,bright){
 shape(c,[[x-s*.45,y],[x-s*.45,y-s*.63],[x,y-s],[x+s*.5,y-s*.6],[x+s*.5,y]],'#38243c');
 shape(c,[[x-s*.34,y-1],[x-s*.34,y-s*.63],[x,y-s+1],[x,y-1]],color);
 shape(c,[[x,y-s+1],[x+s*.4,y-s*.6],[x,y-1]],bright);
 px(c,x-1,y-s*.57,1,s*.35,'#fff2c9');
}
const stations=[
 ['lantern',110,.32],['ore',20,1],['crate',280,1],['support',45,.58],
 ['winch',243,.39],['lamp',193,.26],['pipes',307,.48],['cabinet',72,.96],
 ['crystal',158,.91],['beacon',145,.38]
];
// One additional visible fitting/ornament at each depth. Ten installations, each
// developed further on successive floors. Previously earned fittings never vanish.
export function mineDetailPlan4930(depth){
 const n=limit(depth);
 return stations.map(([kind,x,y],i)=>({kind,x,y,grade:n>i?1+Math.floor((n-1-i)/10):0})).filter(p=>p.grade);
}
export const hasMineDog4930=robot=>limit(robot)>=1;
export const dogTarget4930=(robotX,direction=1)=>Math.max(.07,Math.min(.93,robotX-(direction<0?-.125:.125)));
export function drawMineDetails4930(c,depth,floor=140,accent=38){
 c.save();
 // A slim track on the ledge, behind the characters.
 for(let x=0;x<320;x+=12){px(c,x,floor-4,8,3,'#553543');px(c,x+1,floor-4,7,1,'#a06c51')}
 px(c,0,floor-5,320,1,'#aa8c85');px(c,0,floor-2,320,1,'#392b39');
 for(const d of mineDetailPlan4930(depth)){
  const x=d.x,y=Math.round(floor*d.y),g=d.grade;
  const metal=hue(accent+10,35+g*4,32+g*3),light=hue(accent+12,65+g*2,59+g*2),dark='#3a2436',wood='#76503c';
  const glow=(r,col)=>{const a=c.createRadialGradient(x,y-8,1,x,y-8,r);a.addColorStop(0,col);a.addColorStop(1,'#0000');c.fillStyle=a;c.fillRect(x-r,y-8-r,r*2,r*2)};
  if(d.kind==='lantern'||d.kind==='lamp'){
   px(c,x-1,0,2,y-15,dark);px(c,x-2,y-16,4,3,metal);
   glow(18+g*2,'#ffae5f55');px(c,x-6,y-15,12,15,dark);px(c,x-4,y-13,8,10,'#d88b45');px(c,x-2,y-12,4,8,'#fff0a4');
   px(c,x-7,y-16,14,2,light);px(c,x-7,y-1,14,2,metal);
  }else if(d.kind==='ore'||d.kind==='crystal'){
   const height=12+g*1.8;
   for(let i=0;i<3;i++)gem(c,x+(i-1)*7,y-5,height-(i===1?0:4),metal,light);
  }else if(d.kind==='crate'||d.kind==='cabinet'){
   px(c,x-11,y-17,22,13,dark);px(c,x-10,y-16,20,11,wood);px(c,x-10,y-16,20,2,light);px(c,x-8,y-13,16,3,metal);
   for(const a of [-9,7])px(c,x+a,y-15,2,10,dark);
   if(d.kind==='crate')for(let i=0;i<3;i++)gem(c,x+(i-1)*6,y-17,7+i%2*3,metal,light);
   else{px(c,x-2,y-12,4,3,light);px(c,x-11,y-19,22,3,metal)}
  }else if(d.kind==='support'){
   px(c,x-5,y-14,10,floor-y+11,dark);px(c,x-3,y-14,6,floor-y+10,wood);
   px(c,x-12,y-15,24,5,wood);px(c,x-12,y-15,24,1,light);
   for(let i=0;i<3;i++){px(c,x-3,y+i*9,6,2,metal)}
   shape(c,[[x-3,y-9],[x-3,y-3],[x-12,y-13],[x-8,y-13]],wood);
  }else if(d.kind==='winch'){
   px(c,x-12,y-15,24,5,wood);px(c,x-8,y-10,16,18,dark);
   for(let i=0;i<4;i++)px(c,x-6,y-9+i*4,12,3,metal);
   px(c,x+5,y-1,2,floor-y-8,dark);px(c,x+3,floor-12,6,5,light);
   px(c,x-10,y+4,20,3,metal);
  }else if(d.kind==='pipes'){
   for(const dx of [-8,0]){px(c,x+dx,y-12,5,floor-y+8,dark);px(c,x+dx+1,y-12,3,floor-y+8,metal);for(let i=0;i<3;i++)px(c,x+dx-1,y+i*8,7,2,light)}
   px(c,x-10,y-14,19,4,metal);
  }else{ // A glowing survey beacon in the wall.
   glow(16+g*2,hue(accent,80,53)+'');px(c,x-9,y-14,18,16,dark);px(c,x-7,y-12,14,12,metal);
   gem(c,x,y-2,11,metal,light);px(c,x-10,y-15,20,2,light);
  }
  // One persistent, high-contrast mineral inlay per refinement. A new one
  // is visible on every level, including after changing the mine biome.
  if(g>1){
   for(let i=0;i<g-1;i++){
    const col=i%5,row=Math.floor(i/5),dx=Math.max(3,Math.min(315,x-11+col*5)),dy=Math.max(4,y-29)+row*6;
    px(c,dx-1,dy-1,5,5,dark);px(c,dx,dy,3,3,light);px(c,dx,dy,1,1,'#fff1d0');
   }
  }
 }
 c.restore();
}

export const CART_CYCLE4930=31000;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function cartMotion4930(now,still=false){
 if(still)return {visible:true,x:.18,dir:1,rolling:false,loaded:true,phase:'parked'};
 const t=((now%CART_CYCLE4930)+CART_CYCLE4930)%CART_CYCLE4930;
 if(t<4400)return {visible:true,x:1.14-.96*ease(t/4400),dir:-1,rolling:true,loaded:false,phase:'arrival'};
 if(t<7100)return {visible:true,x:.18,dir:1,rolling:false,loaded:t>=5850,phase:'stop'};
 if(t<11700)return {visible:true,x:.18+.96*ease((t-7100)/4600),dir:1,rolling:true,loaded:true,phase:'departure'};
 return {visible:false,x:1.14,dir:1,rolling:false,loaded:true,phase:'away'};
}
// Wooden ore wagon with bronze rim, riveted steel chassis and rotating spokes.
export function drawCart4930(c,x,y,pose,accent=38){
 if(!pose.visible)return;
 c.save();c.translate(Math.round(x),Math.round(y));
 const edge='#291b2d',steel='#59434c',wood='#85523e',highlight='#d5a06a';
 px(c,-21,-4,42,3,'#25162d77');
 for(const a of [-14,14]){
  c.fillStyle=edge;c.beginPath();c.arc(a,-5,5,0,Math.PI*2);c.fill();
  c.fillStyle=steel;c.beginPath();c.arc(a,-5,3.5,0,Math.PI*2);c.fill();
  c.strokeStyle='#bd9380';c.lineWidth=1;const r=pose.x*52;
  for(let i=0;i<4;i++){const k=r+i*Math.PI/2;c.beginPath();c.moveTo(a,-5);c.lineTo(a+Math.cos(k)*3.2,-5+Math.sin(k)*3.2);c.stroke()}
  px(c,a-1,-6,2,2,highlight);
 }
 px(c,-19,-12,38,4,edge);px(c,-17,-11,34,2,steel);
 shape(c,[[-23,-28],[23,-28],[19,-12],[-19,-12]],edge);
 shape(c,[[-21,-26],[21,-26],[17,-14],[-17,-14]],wood);
 for(let i=0;i<3;i++){px(c,-19+i,-25+i*4,38-i*2,1,highlight);px(c,-18+i,-22+i*4,36-i*2,1,'#603b37')}
 for(const a of [-14,10]){px(c,a,-26,4,13,steel);px(c,a+1,-25,1,10,'#9d7880');px(c,a+1,-23,2,2,highlight);px(c,a+1,-16,2,2,highlight)}
 px(c,-24,-29,48,4,edge);px(c,-22,-28,44,2,highlight);px(c,-21,-26,42,1,'#b6774e');
 if(pose.loaded){for(let i=0;i<5;i++)gem(c,-16+i*8,-29,6+(i%3)*4,hue(accent+i*5,48,36),hue(accent+i*5,78,67))}
 px(c,pose.dir===1?21:-27,-16,6,3,steel);
 c.restore();
}
export function createMineLife4930(canvas,floorRatio){
 const ctx=canvas.getContext('2d'),dog=document.createElement('canvas');dog.width=52;dog.height=36;
 const dc=dog.getContext('2d');
 let size=null,follower=null,last=-Infinity;
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const logicalH=Math.max(1,Math.round(320*h/w));if(canvas.width!==320)canvas.width=320;if(canvas.height!==logicalH)canvas.height=logicalH;
  size={w,h,logicalH};
 }
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(canvas);
 function paint(now,m,robotX,pose,still=false,accent=38){
  if(!size)resize();if(!size)return;
  const floor=Math.round(size.logicalH*floorRatio);
  ctx.clearRect(0,0,320,size.logicalH);ctx.imageSmoothingEnabled=false;
  const ride=cartMotion4930(now,still);drawCart4930(ctx,ride.x*320,floor-4,ride,accent);
  // Small moving shimmer on the latest settings, not on every rock.
  if(!still&&m.depth>=1){
   const recent=mineDetailPlan4930(m.depth);
   for(const d of recent.filter(d=>['lamp','lantern','beacon','crystal'].includes(d.kind))){
    const a=.18+.22*(1+Math.sin(now*.003+d.x));
    ctx.globalAlpha=a;px(ctx,d.x-1,floor*d.y-10,3,3,'#fff0a6');
   }
   ctx.globalAlpha=1;
  }
  const target=dogTarget4930(robotX,pose.dir);
  if(follower===null||now-last>1000||still)follower=target;
  else follower+=(target-follower)*Math.min(1,Math.max(0,now-last)/150);
  last=now;
  if(!hasMineDog4930(m.robot))return;
  const move=pose.mode==='walk'||Math.abs(follower-target)>.018,t=still?5:move?(now/1000)%4:5+(now/1000)%4;
  const facing=move&&Math.abs(target-follower)>.001?(target<follower?-1:1):(robotX<follower?-1:1);
  animal38(dc,'dog38',t);
  const w=36*320/size.w,h=w*36/52;
  ctx.save();ctx.translate(follower*320,floor-1);ctx.scale(facing,1);
  ctx.drawImage(dog,-w/2,-h*34/36,w,h);ctx.restore();
 }
 return {paint,resize};
}
export function profileDog4930(){
 const dog=document.createElement('canvas');dog.className='mineProfileDog4930';dog.width=52;dog.height=36;dog.setAttribute('aria-hidden','true');
 animal38(dog.getContext('2d'),'dog38',5);return dog;
}
