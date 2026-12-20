import {CART_CYCLE4930,MINE_RAIL4949,MINE_SHIFT4949,mineFloorRatio4956} from './mine-motion4949.js?v=4956-ground1';
export {CART_CYCLE4930,MINE_RAIL4949,MINE_SHIFT4949} from './mine-motion4949.js?v=4956-ground1';
// Original mine props, shared by the mining screen and IIWII's workshop.
// Cosmetic only: no account fields, timers on the server or reward mutations.
import {drawPet4935} from './pet-art4935.js?v=4936-release1';
import {liftPose4948,drawLift4948} from './mine-lift4948.js?v=4956-ground1';
import {animal38} from './studio38.js?v=4936-release1';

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
 ['crystal',158,1],['beacon',145,.38]
];
// One additional visible fitting/ornament at each depth. Ten installations, each
// developed further on successive floors. Previously earned fittings never vanish.
export function mineDetailPlan4930(depth){
 const n=limit(depth);
 return stations.map(([kind,x,y],i)=>({kind,x,y,grade:n>i?1+Math.floor((n-1-i)/10):0})).filter(p=>p.grade);
}
export const hasMineDog4930=depth=>limit(depth)>=1;
// An independent, continuous pet routine; no miner position, pose or cart
// phase is used. Keep the whole sprite inside the walkable foreground.
const petHash4957=(n)=>{
 n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);
 return ((n^(n>>>16))>>>0)/4294967296;
};
export function petMotion4957(now,key,depth,still=false){
 const underground=Number(depth)>0,lo=underground?.39:.12,hi=.74;
 let seed=101+limit(depth)*127;
 for(const ch of String(key))seed=Math.imul(seed,31)+ch.charCodeAt(0)|0;
 const random=(i,salt)=>petHash4957(seed+Math.imul(i,0x9e3779b1)+salt);
 const point=i=>lo+(hi-lo)*(.08+.84*random(i,31));
 const time=Math.max(0,Number(now)||0)/1000+random(0,71)*11;
 const duration=7+random(0,91)*4,i=Math.floor(time/duration),age=time-i*duration;
 const from=point(i),to=point(i+1),dir=to>=from?1:-1;
 const trip=1.8+Math.abs(to-from)*11;
 const moving=age<trip,p=Math.min(1,age/trip),ease=p*p*(3-2*p);
 if(still)return {x:point(0),facing:point(1)>=point(0)?1:-1,mode:'rest',t:5};
 const look=!moving&&age>trip+.65&&age<trip+2.1&&random(i,51)>.37;
 const mode=moving?'walk':look?'look':'rest';
 // The existing sprite sheets use 0–5 walking and 5–10 idle.
 // Frogs jump while travelling and stay settled during rest.
 const t=moving?time%4: key==='frog'?5.3:5+time%4;
 return {x:from+(to-from)*ease,facing:look?-dir:dir,mode,t};
}
// The latest installed fixture is a large, conspicuous silhouette on the middle wall.
export function mineFeaturePlan4945(depth){
 const n=limit(depth);if(!n)return null;
 return {variant:(n-1)%10,tier:Math.floor((n-1)/10),x:n%2?82:221,y:54+(n%3)*7};
}
// Half-unit strokes produce crisp one-pixel details on the 640px scenery.
const fine=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,Math.max(.5,Math.round(w*2)/2),Math.max(.5,Math.round(h*2)/2))};
const dot=(c,x,y,col)=>fine(c,x,y,.5,.5,col);
export function drawMineDetails4930(c,depth,floor=140,accent=38){
 c.save();
 const edge='#291b2c',grain='#b1805d',wood='#633c36',shadow='#412739',brass='#d5a66b';
 const box=(x,y,w,h,color,hi,lo)=>{fine(c,x,y,w,h,edge);fine(c,x+.5,y+.5,w-1,h-1,color);fine(c,x+.5,y+.5,w-1,.5,hi);fine(c,x+w-1,y+1,.5,h-1,lo);fine(c,x+1,y+h-1,w-2,.5,lo)};
 const bolt=(x,y)=>{fine(c,x,y,1.5,1.5,shadow);dot(c,x,y,'#f5d8a4');dot(c,x+.5,y+.5,brass)};
 const timber=(x,y,w,h)=>{
   box(x,y,w,h,wood,'#c38c60','#372235');
   for(let k=1;k<w-1;k+=1.5){const off=(k*5+y)%7;fine(c,x+k,y+1+off,.5,Math.max(.5,h-3-off),k%3===1?'#995b48':'#52353a')}
   for(let k=3;k<h-3;k+=9){fine(c,x+.5,y+k,w-1,.5,'#a77757');fine(c,x+2,y+k+1,2,1,'#774939')}
 };
 const band=(x,y,w,h,metal,light)=>{box(x,y,w,h,metal,light,'#573743');bolt(x+1,y+1);bolt(x+w-2.5,y+h-2.5)};
 for(let x=0;x<320;x+=12){
  fine(c,x,floor-4,8,3,'#47303d');fine(c,x+1,floor-4,7,.5,'#9b725c');dot(c,x+2,floor-3,'#e8c0a1');dot(c,x+6,floor-3,'#b38a79');
 }
 fine(c,0,floor-5,320,.5,'#c3a6a0');fine(c,0,floor-4.5,320,.5,'#735b68');fine(c,0,floor-2,320,.5,'#392b39');
 for(const d of mineDetailPlan4930(depth)){
  const x=d.x,y=Math.round(floor*d.y),g=d.grade;
  const metal=hue(accent+10,Math.min(72,32+g*4),34+g*2),light=hue(accent+12,Math.min(94,58+g*3),59+g*2);
  const glow=(r,col,dy=-8)=>{const a=c.createRadialGradient(x,y+dy,1,x,y+dy,r);a.addColorStop(0,col);a.addColorStop(1,'#0000');c.fillStyle=a;c.fillRect(x-r,y+dy-r,r*2,r*2)};
  if(d.kind==='lantern'||d.kind==='lamp'){
   const w=d.kind==='lamp'?11:13;
   for(let q=0;q<y-17;q+=3){fine(c,x-1,q,2,2.5,edge);fine(c,x-.5,q+.5,1,1,brass);dot(c,x+.5,q+2,'#8f655b')}
   glow(22+g*1.3,'#ffb66b66');
   box(x-w/2-1,y-17,w+2,2.5,metal,light,shadow);box(x-w/2,y-14.5,w,13,'#63403c',brass,edge);
   fine(c,x-w/2+1.5,y-13,w-3,10,'#cc7549');fine(c,x-w/2+2,y-12.5,w-4,9,'#ffb766');
   fine(c,x-2,y-12,4,8,'#ffe6a1');fine(c,x-1,y-10,2,5,'#fff7d0');fine(c,x-w/2+1,y-14,1,12,'#805446');fine(c,x+w/2-2,y-14,1,12,'#ffe0a3');
   band(x-w/2-1,y-1.5,w+2,2.5,metal,light);bolt(x-w/2,y-16);bolt(x+w/2-1.5,y-16);
  }else if(d.kind==='ore'||d.kind==='crystal'){
   const h=12+g*1.25;
   for(let i=0;i<5;i++){
    const xx=x+(i-2)*5,yy=y-4-(i%2),sz=h*(.46+(i===2?.54:i%2*.25));
    gem(c,xx,yy,sz,metal,light);fine(c,xx-.5,yy-sz*.66,.5,sz*.48,'#ffe6bc');dot(c,xx+1,yy-sz*.35,'#fff5d6');
   }
   for(let i=0;i<6;i++){const xx=x-13+i*5;fine(c,xx,y-5+(i%2),3,1.5,shadow);dot(c,xx+1,y-5+(i%2),light)}
  }else if(d.kind==='crate'||d.kind==='cabinet'){
   const w=d.kind==='crate'?24:20,hh=d.kind==='crate'?14:26,top=y-hh-5;
   box(x-w/2,top,w,hh,wood,grain,edge);
   for(let j=0;j<hh-3;j+=3){fine(c,x-w/2+1,top+j+1,w-2,.5,grain);fine(c,x-w/2+1,top+j+2.5,w-2,.5,'#4c2e37');fine(c,x-w/2+3+(j%6),top+j+2,5,.5,'#895341')}
   for(const a of [-w/2+2,w/2-5])band(x+a,top+.5,3,hh-1,metal,light);
   band(x-w/2-1,top-1,w+2,3,metal,light);
   if(d.kind==='crate'){for(let i=0;i<4;i++)gem(c,x-8+i*5.5,top-1,5+(i%3)*2,metal,light)}
   else{box(x-5,top+5,10,8,'#35273a',metal,edge);fine(c,x-4,top+6,8,2,'#b88459');band(x-3,top+16,6,3,metal,light);for(let k=0;k<3;k++)bolt(x-4+k*3,top+22)}
  }else if(d.kind==='support'){
   timber(x-4.5,y-13,9,floor-y+8);timber(x-15,y-16,30,5);
   shape(c,[[x-4,y-9],[x-4,y+5],[x-15,y-9],[x-12,y-11]],edge);shape(c,[[x-4.5,y-7],[x-4.5,y+2],[x-12,y-8],[x-10,y-9]],wood);
   shape(c,[[x+4,y-9],[x+4,y+5],[x+15,y-9],[x+12,y-11]],edge);shape(c,[[x+4.5,y-7],[x+4.5,y+2],[x+12,y-8],[x+10,y-9]],grain);
   for(let j=0;j<3;j++)band(x-5.5,y+4+j*13,11,3,metal,light);
   for(const dx of [-12,-6,6,12])bolt(x+dx,y-15);
  }else if(d.kind==='winch'){
   timber(x-15,y-18,30,5);band(x-12,y-13,24,3,metal,light);
   for(const ax of [-9,9]){box(x+ax-2,y-10,4,25,wood,grain,shadow);bolt(x+ax-.5,y-7);bolt(x+ax-.5,y+10)}
   const cy=y+1;
   for(let k=0;k<12;k++){const a=k*Math.PI/6;fine(c,x+Math.cos(a)*9-1,cy+Math.sin(a)*9-1,2,2,edge)}
   c.fillStyle=edge;c.beginPath();c.arc(x,cy,9.5,0,Math.PI*2);c.fill();c.fillStyle=metal;c.beginPath();c.arc(x,cy,8,0,Math.PI*2);c.fill();
   c.fillStyle=shadow;c.beginPath();c.arc(x,cy,5.7,0,Math.PI*2);c.fill();
   for(let k=0;k<8;k++){const a=k*Math.PI/4;fine(c,x+Math.cos(a)*6-1,cy+Math.sin(a)*6-1,2,2,light)}
   band(x-2,cy-2,4,4,metal,light);fine(c,x+8,cy+3,1.5,floor-cy-13,edge);fine(c,x+8.5,cy+3,.5,floor-cy-13,grain);
   band(x+5,floor-12,8,5,metal,light);
  }else if(d.kind==='pipes'){
   for(const dx of [-8,0]){
    box(x+dx,y-13,5,floor-y+8,metal,light,shadow);fine(c,x+dx+1,y-12,1,floor-y+6,light);
    for(let j=0;j<3;j++)band(x+dx-1,y+j*13,7,3,metal,light);
   }
   band(x-10,y-15,19,4,metal,light);box(x-1,y+12,9,7,shadow,metal,edge);bolt(x+2,y+14);
  }else{
   glow(21+g*1.3,hue(accent,80,53)+'',-8);box(x-9,y-15,18,17,metal,light,edge);box(x-6,y-12,12,12,shadow,metal,edge);
   gem(c,x,y-1,11,metal,light);for(const dx of [-7,6]){bolt(x+dx,y-13);bolt(x+dx,y-1)}
  }
  // Every grade adds a fitted, riveted plate to the installation.
  if(g>1){
   const count=g-1,w=Math.min(12,count*2.4),sx=Math.max(2,Math.min(318-w,x-w/2)),sy=Math.max(3,y-(d.kind==='cabinet'?35:23));
   for(let k=0;k<count;k++){const xx=sx+(k%5)*2.4,yy=sy+Math.floor(k/5)*2.8;fine(c,xx,yy,2.2,2.4,edge);fine(c,xx+.4,yy+.4,1.4,1.6,metal);dot(c,xx+.5,yy+.5,light)}
  }
 }
 // A distinct large installation every floor, not just a few tiny rivets.
 const feature=mineFeaturePlan4945(depth);
 if(feature){
  const {variant:v,tier:t,x}=feature,y=Math.round(floor*feature.y/140),metal=hue(accent+18,44+t*3,39+t*2),light=hue(accent+19,68+t*2,70),dark='#291d2d',warm='#ffd895';
  const plate=(dx,dy,w,h)=>box(x+dx,y+dy,w,h,metal,light,dark);
  const rod=(dx,dy,w,h)=>band(x+dx,y+dy,w,h,metal,light);
  const gl=c.createRadialGradient(x,y+9,2,x,y+9,30);
  gl.addColorStop(0,hue(accent,75,50).replace('hsl(','hsla(').replace('%)','% / 0.26)'));gl.addColorStop(1,'#0000');c.fillStyle=gl;c.fillRect(x-30,y-20,60,60);
  // Carved wall recess and bolted brackets tie equipment into the cave, not the air.
  shape(c,[[x-23,y+1],[x-18,y-8],[x-6,y-11],[x+7,y-10],[x+20,y-5],[x+24,y+8],[x+22,y+22],[x+12,y+28],[x-13,y+28],[x-23,y+18]],'#211326b8');
  for(const [dx,dy,w,h] of [[-22,2,4,12],[-19,-6,10,3],[-8,-10,12,2],[9,-7,12,3],[20,5,3,12],[-20,20,10,3],[9,25,11,2]])fine(c,x+dx,y+dy,w,h,'#5f3d56a6');
  if(v===0||v===4||v===5){for(let q=0;q<y-10;q+=4){fine(c,x-.8,q,1.6,2.5,edge);dot(c,x-.4,q+.5,brass)}}
  else if(v!==1&&v!==8){rod(-20,-5,3,29);rod(17,-5,3,29);bolt(x-19,y-3);bolt(x+18,y-3);bolt(x-19,y+20);bolt(x+18,y+20)}
  if(v===0){ // triple-lamp assembly
   rod(-16,-7,32,4);for(const dx of [-11,0,11]){rod(dx-1,-3,2,7);plate(dx-5,4,10,14);fine(c,x+dx-3,y+6,6,9,'#ffc26d');fine(c,x+dx-1,y+7,2,6,'#fff0c9')}
  }else if(v===1){ // rich exposed ore seam
   for(let i=0;i<6;i++)gem(c,x-15+i*6,y+20-(i%3)*3,12+(i%3)*3,metal,light);
   rod(-17,20,35,3);
  }else if(v===2){ // storage rack with full crates
   plate(-18,-4,36,28);for(let row=0;row<2;row++)for(let col=0;col<3;col++){const xx=-15+col*10,yy=-1+row*12;box(x+xx,y+yy,9,10,wood,grain,edge);fine(c,x+xx+2,y+yy+3,5,2,warm)}
  }else if(v===3){ // double reinforced cross-bracing
   timber(x-16,y-6,7,29);timber(x+9,y-6,7,29);rod(-17,-7,34,5);shape(c,[[x-9,y+2],[x-5,y+1],[x+10,y+18],[x+8,y+22]],light);shape(c,[[x+9,y+2],[x+5,y+1],[x-10,y+18],[x-8,y+22]],metal);rod(-17,20,34,4);
  }else if(v===4){ // rotating hoist, gear and load chain
   plate(-18,-6,36,7);for(let k=0;k<12;k++){const a=k*Math.PI/6;fine(c,x+Math.cos(a)*12-2,y+10+Math.sin(a)*12-2,4,4,light)}
   c.fillStyle=dark;c.beginPath();c.arc(x,y+10,11,0,Math.PI*2);c.fill();c.fillStyle=metal;c.beginPath();c.arc(x,y+10,7,0,Math.PI*2);c.fill();plate(-3,7,6,6);rod(13,5,3,20);
  }else if(v===5){ // hanging industrial floodlight
   rod(-2,-10,4,12);plate(-15,0,30,6);plate(-12,5,24,13);fine(c,x-9,y+7,18,8,'#eea650');fine(c,x-6,y+8,12,5,'#fff3c3');rod(-16,18,32,4);
   shape(c,[[x-11,y+22],[x+11,y+22],[x+19,y+35],[x-19,y+35]],'#ffd66d26');
  }else if(v===6){ // coolant pipes and pressure gauge
   for(const dx of [-14,3]){rod(dx,-5,7,28);rod(dx-2,1,11,4);rod(dx-2,17,11,4)}
   plate(-12,-6,25,6);plate(-5,5,15,13);fine(c,x-2,y+8,9,7,'#f1d6a5');fine(c,x+1,y+9,1,5,dark);
  }else if(v===7){ // equipment cabinet
   plate(-17,-6,34,30);plate(-14,-3,13,24);plate(1,-3,13,24);for(let j=0;j<4;j++){fine(c,x-11,y+1+j*4,7,1,dark);fine(c,x+4,y+1+j*4,7,1,dark)}rod(-3,9,2,6);rod(1,9,2,6);
  }else if(v===8){ // crystalline extractor
   rod(-18,20,36,5);for(let i=0;i<5;i++)gem(c,x-14+i*7,y+22,17+(i===2?10:0),metal,light);fine(c,x-1,y-3,2,4,'#fff2c9');fine(c,x-3,y-1,6,1,'#fff2c9');
  }else{ // powered beacon
   plate(-18,-5,36,29);plate(-11,-1,22,21);gem(c,x,y+19,22,metal,light);for(const dx of [-14,13]){fine(c,x+dx,y-2,2,22,warm);bolt(x+dx,y+22)}
  }
  // Material reinforcement grows with biome; the large shape changes on every upgrade.
  for(let k=0;k<=t;k++){fine(c,x-16+k*3.3,y+27,2.6,2.5,light);dot(c,x-15.5+k*3.3,y+27.5,warm)}
 }
 c.restore();
}

export const pickHasParticles4933=level=>limit(level)>=61||(limit(level)>=21&&limit(level)%10>=6);
export function drawPickParticles4933(c,level,x,y,time,accent,scale=1,opacity=1){
 if(!pickHasParticles4933(level))return;
 c.save();const n=level>=81?8:level>=61?6:4;
 for(let i=0;i<n;i++){
  const p=((time*.001*(.55+i*.035)+i/n)%1+1)%1,a=i*2.39996+time*.00045,r=(10+18*p)*scale;
  const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.7-6*scale;
  c.globalAlpha=Math.max(.15,Math.sin(p*Math.PI))*.85*opacity;
  const l=(i%3===0?2:1)*scale;
  fine(c,xx-l,yy,2*l+.5,.6*scale,hue(accent+25,92,80));fine(c,xx,yy-l,.6*scale,2*l+.5,'#fff2c4');
 }
 c.restore();
}

const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function cartMotion4930(now,still=false){
 const {left,right}=MINE_RAIL4949,{clearEnd,loadStart,loadEnd,dockStart,dockEnd}=MINE_SHIFT4949;
 if(still)return {visible:true,x:right,dir:1,rolling:false,loaded:false,cargo:0,phase:'parked'};
 const t=((now%CART_CYCLE4930)+CART_CYCLE4930)%CART_CYCLE4930;
 const pose=(x,dir,rolling,cargo,phase)=>({visible:true,x,dir,rolling,cargo,loaded:cargo>0,phase});
 if(t<clearEnd)return pose(right,1,false,0,'dock');
 if(t<loadStart)return pose(right+(left-right)*ease((t-clearEnd)/(loadStart-clearEnd)),-1,true,0,'arrival');
 if(t<loadEnd)return pose(left,1,false,Math.floor(5*ease((t-loadStart)/(loadEnd-loadStart))+1e-7),'stop');
 if(t<dockStart)return pose(left+(right-left)*ease((t-loadEnd)/(dockStart-loadEnd)),1,true,5,'departure');
 if(t<dockEnd)return pose(right,1,false,Math.ceil(5*(1-ease((t-dockStart)/(dockEnd-dockStart)))-1e-7),'unload');
 return pose(right,1,false,0,'dock');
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
 if(pose.loaded){for(let i=0;i<(pose.cargo??5);i++)gem(c,-16+i*8,-29,6+(i%3)*4,hue(accent+i*5,48,36),hue(accent+i*5,78,67))}
 px(c,pose.dir===1?21:-27,-16,6,3,steel);
 c.restore();
}
export function createMineLife4930(canvas,floorRatio,showLift=false){
 const ctx=canvas.getContext('2d'),dog=document.createElement('canvas');dog.width=52;dog.height=36;
 const dc=dog.getContext('2d');
 let size=null,petStamp='',liftSprite=null,liftStamp='';
 const cart=document.createElement('canvas');cart.width=64;cart.height=52;
 const wagon=cart.getContext('2d');let cartStamp='';
 // Only the tiny sprite is cached; its position, roaming pet and particles stay animated.
 function paintCart(ride,floor,accent){
  if(!ride.visible)return;
  // Four symmetric wheel spokes; 32 phases over a quarter turn are sub-pixel accurate.
  const wheel=Math.round(ride.x*52/(Math.PI/2)*32)%32;
  const stamp=[ride.cargo,ride.dir,accent,wheel].join(':');
  if(stamp!==cartStamp){cartStamp=stamp;wagon.clearRect(0,0,64,52);
   drawCart4930(wagon,32,44,{...ride,x:wheel/32*(Math.PI/2)/52},accent)}
  ctx.drawImage(cart,Math.round(ride.x*320)-26,floor-2-36,52,42);
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const logicalH=Math.max(1,Math.round(320*h/w));if(canvas.width!==320)canvas.width=320;if(canvas.height!==logicalH)canvas.height=logicalH;
  size={w,h,logicalH};
 }
 const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;observer?.observe(canvas);
 function paint(now,m,robotX,pose,still=false,accent=38,pickHue=accent,petKey=hasMineDog4930(m.depth)?'starter':null){
  if(!size)resize();if(!size)return;
  const actualFloor=m.depth===0?floorRatio+(mineFloorRatio4956(0,showLift)-mineFloorRatio4956(1,showLift)):floorRatio;
  const floor=Math.round(size.logicalH*actualFloor);
  ctx.clearRect(0,0,320,size.logicalH);ctx.imageSmoothingEnabled=false;
  const ride=cartMotion4930(now,still);if(m.depth>0)paintCart(ride,floor,accent);
  if(showLift){
   const lift=liftPose4948(now,m.depth,still),w=320*.092,h=w*35/28,y=floor+(lift.depth-m.depth)*size.logicalH*1.4-h;
   if(y+h>0&&y<size.logicalH){
    if(!liftSprite){liftSprite=document.createElement('canvas');liftSprite.width=28;liftSprite.height=35;}
    const stamp=lift.gate+':'+lift.loaded;
    if(stamp!==liftStamp){liftStamp=stamp;drawLift4948(liftSprite.getContext('2d'),lift)}
    ctx.drawImage(liftSprite,320*.86,y,w,h);
   }
  }
  // Lanterns and machinery are animated by the selected panorama floor overlay.
  if(m.depth>0&&!still&&pose.mode==='mine'&&pose.dust>0){
   const x=robotX*320+pose.dir*24,y=floor-15,r=Number(pose.scatter)||0;
   ctx.save();ctx.globalAlpha=pose.dust;
   for(let i=0;i<4;i++){
    ctx.fillStyle=i%2?'#ffd690':'#c39b79';
    ctx.fillRect(Math.round(x+pose.dir*(5+i*3+r*9)),Math.round(y-i*2-r*9+9*r*r),i===0?2:1,2);
   }
   ctx.restore();
   drawPickParticles4933(ctx,m.pick,x,y,now,pickHue,.65,.85);
  }
  if(!petKey)return;
  const {x:petX,t,facing}=petMotion4957(now,petKey,m.depth,still);
  // Keep all animation phases. Most consecutive frames have identical pixel poses.
  const walking=t%10<5;
  let spriteStamp;
  if(petKey==='starter'){
   const tail=Math.sin(t*6);
   spriteStamp=[petKey,walking,Math.floor(t*4)%2,t%4<.14,walking?0:Math.round(Math.sin(t*3)),
    ...Array.from({length:12},(_,i)=>Math.round(i*.4*tail))].join(':');
  }else if(petKey==='frog'){spriteStamp=petKey+':'+t}
  else spriteStamp=[petKey,walking,Math.floor(t*5)%2,t%4<.13,Math.round(Math.sin(t*8)*2)].join(':');
  if(spriteStamp!==petStamp){petStamp=spriteStamp;if(petKey==='starter')animal38(dc,'dog38',t);else drawPet4935(dc,petKey,t);}
  const w=Math.min(40,34*320/size.w),h=w*36/52;
  ctx.save();ctx.translate(petX*320,floor-1);ctx.scale(facing,1);
  ctx.drawImage(dog,-w/2,-h*34/36,w,h);ctx.restore();
 }
 return {paint,resize,destroy:()=>observer?.disconnect()};
}
export function profileDog4930(petKey='starter'){
 const dog=document.createElement('canvas');dog.className='mineProfileDog4930';dog.width=52;dog.height=36;dog.setAttribute('aria-hidden','true');
 drawPet4935(dog.getContext('2d'),petKey,5);return dog;
}
