// A 256-unit cutaway. Keep the ledger's normalized placement ranges.
// Extend the original coordinate intervals without moving existing saves.
function projectX(key,b,x){
 const side=x<128?-1:1,near=Math.min(x,256-x);
 if(key==='view39'){
   if(near<66)return x;
   return 128+side*(37+Math.abs(x-128)*.32);
 }
 if(key.startsWith('art:')){
   const offset=near<23?near*25/23:25+(near-23)*.6;
   return side<0?offset:256-offset;
 }
 const edge=5+b.w*.33;
 if(near<b.left){
   const offset=2+(edge-2)*near/b.left;
   return side<0?offset:256-offset;
 }
 return edge+(x-b.left)/(b.right-b.left)*(256-2*edge);
}
export function floor40(key,b,x,y){
 if(b.door)return {x,y:82+Math.abs(x-128)*.38};
 const px=projectX(key,b,x),dist=Math.abs(px-128);
 const window=key==='view39',wall=key.startsWith('art:');
 if(window||wall){
   const base=window?74+Math.min(62,Math.abs(x-128))*.12+Math.max(0,dist-57)*.38:85+Math.max(0,dist-103)*.38;
   const high=window?34:20;
   return {x:px,y:y<b.top?high+(base-high)*y/b.top:base+(y-b.top)*(window?.55:.37)};
 }
 const rug=b.w===156,top=92+dist*.38+(rug?42:0);
 const low=246-Math.max(0,Math.min(dist,123-b.w*.33)+b.w*.23-51)*.64;
 const end=256+Math.min(9,Math.floor(b.h*.16));
 return {x:px,y:y>b.bottom?low+(end-low)*(y-b.bottom)/80:top+(y-b.top)/(b.bottom-b.top)*(low-top)};
}
function nearest40(lo,hi,value,at){
 const start=lo;
 while(lo<hi){
   const mid=(lo+hi)>>1;
   if(at(mid)<value)lo=mid+1;else hi=mid;
 }
 return lo>start&&Math.abs(at(lo-1)-value)<Math.abs(at(lo)-value)?lo-1:lo;
}
export function unproject40(key,b,x,y){
 if(b.door)return {x:Math.max(0,Math.min(256,Math.round(x))),y:153};
 const wall=key.startsWith('art:'),vertical=wall||key==='view39';
 const u=nearest40(wall&&x>=128?221:0,wall&&x<128?35:256,x,n=>projectX(key,b,n));
 const v=nearest40(vertical?0:b.top,vertical?b.bottom:b.bottom+80,y,n=>floor40(key,b,u,n).y);
 return {x:u,y:v};
}

export function room40(canvas,color,pattern,floor){
 const stamp=[color,pattern,floor].join();
 if(canvas.dataset.paint===stamp)return;
 canvas.dataset.paint=stamp;
 const c=canvas.getContext('2d');
 c.clearRect(0,0,512,512);
 const p=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const boards=({...{"wood450": ["#fffaf1", "#ffffff"], "wood451": ["#ecdbbb", "#ffebcd"], "wood452": ["#9dc9bf", "#bfe7dc"], "wood453": ["#c78f99", "#edb5be"], "wood454": ["#62748e", "#879cb7"], "wood455": ["#683c40", "#865355"], "wood456": ["#28223e", "#423958"], "wood457": ["#14141d", "#30303a"]},ash38:['#d3c6be','#eee0cb'],walnut38:['#c88465','#dfaa81'],oak38:['#edbd80','#ffda9d'],smoke38:['#b49392','#cbaaa2']})[floor]||['#f4ca91','#ffe2ac'];
 for(let x=0;x<512;x++){
   const d=Math.abs(x-256),top=10+Math.round(d*.38),seam=top+152,end=512;
   p(x,0,1,seam+2,color);
   if(x<256)p(x,0,1,seam,'#e27a7c29');
   p(x,0,1,seam-7,color?.startsWith?.("#1")?"#fff4d608":"#fff4d616");
   if(d<12)p(x,0,1,seam-43,'rgba(44,23,48,'+(.12*(1-d/12))+')');
   if(pattern!=='plain')for(let j=-7;j<5;j++){
     const n=(x+12*(j%2))%24;
     const y=top+16+j*20;
     const a=Math.abs(n-12);
     if(pattern==='roses'||pattern==='daisy'){
       if(a<=4)p(x,y-(a>2?1:3),1,a>2?3:6,pattern==='daisy'?'#fffef1ae':'#dc758858');
       if(a<=1)p(x,y-1,1,3,'#df9c57ab');
       if(n===12)p(x,y+3,1,5,'#537b5b66');
       if(a>=1&&a<5)p(x,y+6-a/2,1,2,'#69986372');
     }
     if(pattern==='lace'){
       p(x,y+a*.68,1,2,'#fffaf7aa');p(x,y-a*.68,1,1,'#5d71a04a');
       if(a<2)p(x,y-2,1,4,'#7089c166');
     }
     if(pattern==='stars'&&n>=9&&n<=15)p(x,y-Math.max(0,3-Math.abs(n-12)),1,n===12?7:1,'#6d416825');
     if(pattern==='dots'&&n<3)p(x,y,1,3,'#753b5924');
     if(['leaves','sprigs'].includes(pattern)&&n<9)p(x,y-Math.abs(n-4),1,3,'#542c511b');
   }
   p(x,seam-40,1,33,'#fff1ce9c');
   const panel=d%36;
   if(panel<4||panel>32)p(x,seam-36,1,26,'#a35a402b');
   if(panel===4||panel===33)p(x,seam-36,1,26,'#fff8dcbe');
   p(x,seam-43,1,5,'#ad655455');p(x,seam-43,1,2,'#fff5d6');
   p(x,seam-38,1,2,'#773e3836');p(x,seam-11,1,2,'#fff6df');
   p(x,seam-8,1,10,'#fff1ce9c');p(x,seam,1,2,'#40213645');
   p(x,seam+2,1,end-seam,boards[0]);
   for(let y=seam+2;y<end;y++){
     const u=y+x*.38,v=y-x*.38,row=Math.floor(u/21),a=u%21,b=(v+row*37+780)%78;
     const tint=(row+Math.floor((v+row*37+780)/78))%3;
     if(a<1||b<1)p(x,y,1,1,'#823f3524');
     else if(a<2||b<2)p(x,y,1,1,'#fff4cb58');
     else{
       if(tint===0)p(x,y,1,1,boards[1]);
       if(tint===1)p(x,y,1,1,'#fff3d51c');
       const grain=a+1.5*Math.sin(b*.12+row)+.7*Math.sin(b*.24);
       if(grain%5<.85&&b>6&&b<69)p(x,y,1,1,'#95491a18');
       if((row+Math.floor(v/78))%4===0&&Math.abs((a-10)**2+((b-37)/2.3)**2-10)<4)p(x,y,1,1,'#92462541');
     }
   }
   p(x,seam+2,1,8,'#4c1f3728');
 }
 for(let i=0;i<2;i++)for(let j=0;j<224;j++){
   const x=32+j+i*224,y=21+Math.abs(x-256)*.38+Math.sin(j/224*Math.PI)*18;
   p(x,y,1,2,'#6e4054');
   if(j%28===10){
     const g=c.createRadialGradient(x,y+5,0,x,y+5,19);g.addColorStop(0,'#ffce65dd');g.addColorStop(1,'#ffcd5700');
     p(x-19,y-14,38,38,g);p(x-2,y,4,6,'#9d6244');p(x-3,y+3,6,6,'#ffea83');p(x-2,y+4,4,4,'#fffde0');
   }
 }

 for(const x of [115,256,425]){
   const y=31+Math.abs(x-256)*.38;
   const g=c.createRadialGradient(x,y+34,2,x,y+34,93);
   g.addColorStop(0,'#fff09dac');g.addColorStop(1,'#ffbc5800');
   p(x-93,y-59,186,186,g);
   if(x===256){
    p(255,0,2,57,'#8b583e');p(249,52,14,6,'#bf703b');
    for(let j=-10;j<=10;j++){const a=Math.round(Math.sqrt(100-j*j));p(x-a,66+j,2*a,1,'#fff4b9')}
   }
 }
}
