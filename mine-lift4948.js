import {CART_CYCLE4930,MINE_SHIFT4949} from './mine-motion4949.js?v=4949-release1';
// Purely decorative, one lift for all opened floors. No server operations.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
// Synchronize the lower landing with a cart delivery. At very deep floors
// the dock acts as a buffer between lift trips; no cart ever enters the shaft.
export function liftSchedule4949(depth){
 const max=clamp(Math.floor(Number(depth)||0),0,100),travel=Math.max(3000,max*550);
 const {dockStart,dockEnd}=MINE_SHIFT4949;
 const arrival=dockStart+Math.max(0,Math.ceil((travel+2200-dockStart)/CART_CYCLE4930))*CART_CYCLE4930;
 const departure=arrival+(dockEnd-dockStart)+1500;
 return {max,travel,arrival,departure,start:arrival-travel,finish:departure+travel,cycle:Math.ceil((departure+travel+2200)/CART_CYCLE4930)*CART_CYCLE4930};
}
export function liftPose4948(now,depth,still=false){
 const {max,travel,arrival,departure,start,finish,cycle}=liftSchedule4949(depth);
 const pose=(depth,moving,direction,gate=0,loaded=false)=>({depth,moving,direction,gate,loaded});
 if(!max||still)return pose(still?max:0,false,0,4,false);
 const t=((now%cycle)+cycle)%cycle;
 // Smooth acceleration and braking at stations only, with a steady middle speed.
 const distance=p=>{const f=Math.min(.24,650/travel),u=clamp(p,0,1),den=1-f;return u<f?u*u/(2*f*den):u>1-f?1-(1-u)*(1-u)/(2*f*den):(u-f/2)/den};
 const gate=(age,left)=>Math.min(4,Math.floor(Math.max(0,Math.min(age,left))/150));
 if(t<start)return pose(0,false,0,gate(t+800,start-t),false);
 if(t<arrival)return pose(max*distance((t-start)/travel),true,1);
 if(t<departure)return pose(max,false,0,gate(t-arrival,departure-t),t>=arrival+1800);
 if(t<finish)return pose(max*(1-distance((t-departure)/travel)),true,-1,0,true);
 return pose(0,false,0,gate(t-finish,cycle-t+800),t<finish+1000);
}
// A separate 28x35 pixel sprite, sized to fit the empty shaft in the approved artwork.
export function drawLift4948(c,pose={gate:0,loaded:false}){
 c.clearRect(0,0,28,35);
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 // Suspension hook, rim and cabin shell.
 r(11,0,6,4,'#352527');r(12,1,4,2,'#e2b47c');r(10,3,8,3,'#524441');
 r(2,5,24,28,'#201b1a');r(0,7,28,3,'#332923');r(2,6,24,2,'#b58b59');
 r(3,9,22,21,'#69452d');r(4,10,20,18,'#805934');
 for(let x=5;x<24;x+=4){r(x,10,2,18,'#98693e');r(x+2,10,1,18,'#4d3426')}
 r(5,12,18,12,'#392a24');r(6,13,16,10,'#4f3728');
 // Cross-braced wooden gates with riveted steel shoulders.
 if(pose.loaded){
  for(const [x,y] of [[8,21],[12,19],[16,21]]){r(x,y,5,4,'#6c4a30');r(x+1,y-1,3,2,'#b7975d');r(x+1,y,1,1,'#efd39b')}
 }
 const opening=Math.min(8,Math.max(0,pose.gate*2));
 for(let i=0;i<16;i++){
  if(i>=8-opening&&i<8+opening)continue;
  r(6+i,13+Math.floor(i*.62),2,1,'#a17146');r(6+i,23-Math.floor(i*.62),2,1,'#bb8a4f');
 }
 for(const x of [2,23]){r(x,8,3,23,'#57524f');r(x,8,1,23,'#b4aaa0');r(x+1,11,1,1,'#f7dfad');r(x+1,27,1,1,'#e1cba5')}
 r(1,30,26,3,'#312a28');r(2,30,24,1,'#c7a989');r(3,33,22,2,'#4d4140');
 r(11,7,6,6,'#44332b');r(12,8,4,4,'#e4aa50');r(13,9,2,2,'#fff0a6');
}
