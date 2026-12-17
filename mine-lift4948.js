// Purely decorative, one lift for all opened floors. No server operations.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export function liftPose4948(now,depth,still=false){
 const max=clamp(Math.floor(Number(depth)||0),0,100);
 if(!max||still)return {depth:still?max:0,moving:false,direction:0};
 const hold=2200,travel=Math.max(3000,max*550),cycle=2*(hold+travel),t=((now%cycle)+cycle)%cycle;
 if(t<hold)return {depth:0,moving:false,direction:0};
 if(t<hold+travel)return {depth:max*ease((t-hold)/travel),moving:true,direction:1};
 if(t<2*hold+travel)return {depth:max,moving:false,direction:0};
 return {depth:max*(1-ease((t-2*hold-travel)/travel)),moving:true,direction:-1};
}
// A separate 28x35 pixel sprite, sized to fit the empty shaft in the approved artwork.
export function drawLift4948(c){
 c.clearRect(0,0,28,35);
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 // Suspension hook, rim and cabin shell.
 r(11,0,6,4,'#352527');r(12,1,4,2,'#e2b47c');r(10,3,8,3,'#524441');
 r(2,5,24,28,'#201b1a');r(0,7,28,3,'#332923');r(2,6,24,2,'#b58b59');
 r(3,9,22,21,'#69452d');r(4,10,20,18,'#805934');
 for(let x=5;x<24;x+=4){r(x,10,2,18,'#98693e');r(x+2,10,1,18,'#4d3426')}
 r(5,12,18,12,'#392a24');r(6,13,16,10,'#4f3728');
 // Cross-braced wooden gates with riveted steel shoulders.
 for(let i=0;i<16;i++){r(6+i,13+Math.floor(i*.62),2,1,'#a17146');r(6+i,23-Math.floor(i*.62),2,1,'#bb8a4f')}
 for(const x of [2,23]){r(x,8,3,23,'#57524f');r(x,8,1,23,'#b4aaa0');r(x+1,11,1,1,'#f7dfad');r(x+1,27,1,1,'#e1cba5')}
 r(1,30,26,3,'#312a28');r(2,30,24,1,'#c7a989');r(3,33,22,2,'#4d4140');
 r(11,7,6,6,'#44332b');r(12,8,4,4,'#e4aa50');r(13,9,2,2,'#fff0a6');
}
