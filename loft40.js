// A 256-unit cutaway. Keep the ledger's normalized placement ranges.
export function floor40(key,b,x,y){
 const size=.66,wall=key.startsWith('art:');
 if(key==='view39'){
   const side=x<128?-1:1;
   return {x:128+side*(37+Math.abs(x-128)*.32),y:74+Math.abs(x-128)*.12+(y-123)*.55};
 }
 if(wall)return {x:x<128?25+(x-23)*.6:231-(233-x)*.6,y:85+(y-56)*.37};
 const edge=5+b.w*size/2,px=edge+(x-b.left)/(b.right-b.left)*(256-2*edge);
 const dist=Math.abs(px-128),top=92+dist*.38,low=246-Math.max(0,dist+b.w*.23-51)*.64;
 const rug=b.w===156;
 return {x:px,y:(rug?top+42:top)+(y-b.top)/(b.bottom-b.top)*(low-top-(rug?42:0))};
}
export function unproject40(key,b,x,y){
 const clamp=(a,min,max)=>Math.max(min,Math.min(max,Math.round(a)));
 let u;
 if(key==='view39')u=x<128?128-Math.max(1,(128-x-37)/.32):128+Math.max(0,(x-165)/.32);
 else if(key.startsWith('art:'))u=x<128?clamp(23+(x-25)/.6,23,35):clamp(233-(231-x)/.6,221,233);
 else {const edge=5+b.w*.33;u=b.left+(x-edge)*(b.right-b.left)/(256-2*edge)}
 u=clamp(u,b.left,b.right);
 const a=floor40(key,b,u,b.top).y,z=floor40(key,b,u,b.bottom).y;
 return {x:u,y:clamp(b.top+(y-a)/(z-a)*(b.bottom-b.top),b.top,b.bottom)};
}

export function room40(canvas,color,pattern,floor){
 const stamp=[color,pattern,floor].join();
 if(canvas.dataset.paint===stamp)return;
 canvas.dataset.paint=stamp;
 const c=canvas.getContext('2d');
 c.clearRect(0,0,512,512);
 const p=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const edge='#4c2639';
 const boards=({ash38:['#d3c6be','#eee0cb'],walnut38:['#945640','#b87754'],oak38:['#edbd80','#ffda9d'],smoke38:['#554451','#756271']})[floor]||['#ca855d','#f1b47a'];
 for(let x=6;x<506;x++){
   const d=Math.abs(x-256),top=10+Math.round(d*.38),seam=top+152,end=490-Math.round(Math.max(0,d-103)*.64);
   p(x,top-4,1,end-top+21,edge);
   p(x,top,1,152,color);p(x,top,1,5,'#db866d');p(x,top,1,2,'#ffe4bc');
   if(x<256)p(x,top+5,1,147,'#69265124');
   if(pattern!=='plain')for(let j=0;j<6;j++){
     const n=(x+12*(j%2))%24;
     const y=top+14+j*21;
     if(pattern==='stars'&&n>=9&&n<=15)p(x,y-Math.max(0,3-Math.abs(n-12)),1,n===12?7:1,'#6d416825');
     if(pattern==='dots'&&n<3)p(x,y,1,3,'#753b5924');
     if(['leaves','sprigs'].includes(pattern)&&n<9)p(x,y-Math.abs(n-4),1,3,'#542c511b');
   }
   p(x,seam-28,1,28,'#7d3f501c');p(x,seam-30,1,2,'#fff3c598');
   p(x,seam-8,1,10,'#965443');p(x,seam-7,1,2,'#ffca93');
   p(x,seam+2,1,end-seam,boards[0]);
   for(let y=seam+2;y<end;y++){
     const u=y+x*.38,v=y-x*.38,row=Math.floor(u/19),a=u%19,b=(v+row*53)%112;
     const tint=(row+Math.floor((v+row*53)/112))%3;
     if(a<1||b<1)p(x,y,1,1,'#461b293d');
     else if(a<2||b<2)p(x,y,1,1,'#fff4cb58');
     else if(tint===0)p(x,y,1,1,boards[1]);
     else if(Math.floor(a+2*Math.sin(v*.09))%7===0)p(x,y,1,1,'#48191f0b');
   }
   p(x,seam+2,1,8,'#4c1f3728');p(x,end,1,13,'#995242');p(x,end,1,3,'#ffca83');p(x,end+9,1,3,'#753341');
 }
 for(const x of [7,253,498]){
   const y=x===253?9:103;
   p(x,y,7,156,'#a96050');p(x+1,y,3,153,'#ffc394');
 }
 for(let i=0;i<2;i++)for(let j=0;j<224;j++){
   const x=32+j+i*224,y=21+Math.abs(x-256)*.38+Math.sin(j/224*Math.PI)*18;
   p(x,y,1,2,'#6e4054');
   if(j%28===10){
     const g=c.createRadialGradient(x,y+5,0,x,y+5,19);g.addColorStop(0,'#ffce65dd');g.addColorStop(1,'#ffcd5700');
     p(x-19,y-14,38,38,g);p(x-2,y,4,6,'#9d6244');p(x-3,y+3,6,6,'#ffea83');p(x-2,y+4,4,4,'#fffde0');
   }
 }
}

export function draw40(c,{kind:k,tone},w,h){
 const [a,b,d]=[['#fca8a3','#c5586a','#803453'],['#a2d4ad','#468980','#255461'],['#afa7fa','#7663c4','#42316f']][tone];
 const ink='#412335',gold='#ffcc67',ivory='#fff1cd',wood='#ad5a3f',green='#408463';
 const p=(x,y,W,H,col)=>{c.fillStyle=col;c.fillRect(x,y,W,H)};
 const box=(x,y,W,H,col)=>{
   p(x,y,W,H,ink);p(x+1,y+1,W-2,H-2,col);p(x+1,y+1,W-2,1,'#fff5cd99');p(x+1,y+H-3,W-2,2,'#38153047');p(x+W-3,y+2,2,H-4,'#3d173138');
 };
 const dot=(x,y,r,col)=>{for(let i=-r;i<=r;i++){let q=Math.round(Math.sqrt(r*r-i*i));p(x-q,y+i,2*q+1,1,col)}};
 const x=w>>1;
 function feet(){for(let j of [6,w-12])box(j,h-11,6,11,wood)}
 function cup(X,Y){p(X+7,Y+1,3,4,gold);box(X,Y,8,7,ivory);p(X+2,Y+1,4,1,wood)}
 function pillow(X,Y){box(X,Y,14,13,ivory);dot(X+6,Y+6,4,b);p(X+5,Y+5,3,3,gold)}
 if(['sofa','bench','pouf'].includes(k)){
   feet();
   if(k==='sofa'){
     box(5,4,w-10,32,d);
     for(let i=0;i<3;i++){box(7+i*22,6,22,24,b);dot(17+i*22,16,2,gold)}
   }
   box(3,h-19,w-6,14,d);box(1,h-23,w-2,12,a);
   for(let i=8;i<w-6;i+=9)p(i,h-10,2,2,gold);
   if(k!=='pouf')for(let j of [0,w-10])box(j,h-30,10,22,b);
   if(k==='sofa'){pillow(12,18);pillow(w-26,18)}
   else if(k==='bench')pillow(x-7,2);
   else p(10,11,18,2,ivory);
 }else if(['desk','table','cabinet'].includes(k)){
   feet();const y=k==='cabinet'?13:h-29;
   box(5,y+6,w-10,h-y-12,wood);
   if(k==='cabinet')for(let j=0;j<3;j++){box(6,y+6+10*j,w-12,11,j===1?a:b);p(x-3,y+10+10*j,6,2,gold)}
   else{p(12,y+14,w-24,h-y-20,'#623545');c.clearRect(13,y+15,w-26,h-y-21);box(12,y+6,w-24,9,b);p(x-3,y+9,6,2,gold)}
   box(0,y,w,8,'#f0aa70');p(6,y+2,w-12,2,ivory);cup(w-18,y-5);
   if(k==='desk'){box(6,4,27,24,wood);box(9,7,21,17,a);p(11,18,17,4,green);dot(22,12,3,gold);p(35,21,14,6,ivory)}
   if(k==='table'){box(13,6,17,12,b);p(10,7,6,3,a);p(18,3,7,3,gold)}
 }else if(['plant','bouquet','cactus'].includes(k)){
   if(k==='cactus'){box(x-5,4,11,29,green);box(5,12,7,12,green);p(10,19,6,5,green);dot(x+4,6,4,a);dot(x+4,6,1,gold)}
   else for(let i=-2;i<=2;i++){
     const top=7+Math.abs(i)*5;
     for(let y=top;y<h-10;y++){
       const X=x+Math.round(i*6*(h-10-y)/(h-10-top));p(X,y,2,1,green);
       if(y<top+14){const n=Math.round(Math.sin((y-top)*.22)*4);p(X-n,y,n,1,'#346444');p(X+1,y,n,1,'#88bb5f')}
     }
     if(k==='bouquet'){dot(x+i*6,top,5,i%2?b:a);dot(x+i*6,top,2,gold)}
   }
   box(x-10,h-16,20,16,b);box(x-12,h-18,24,6,a);p(x-8,h-8,16,2,gold);
 }else if(k==='aquarium'){
   feet();box(2,4,w-4,39,d);box(5,9,w-10,29,'#4bbaca');p(6,11,w-12,4,'#a5efdf');
   for(let i=0;i<8;i++){dot(9+i*7,35,2,a);p(10+i*6,17+i%4,1,2,ivory)}
   for(const [X,Y] of [[16,21],[39,27]]){p(X-4,Y-3,4,7,gold);dot(X+3,Y,4,'#ff8541');p(X+5,Y-1,2,2,ink)}
   box(0,1,w,7,b);box(1,38,w-2,8,b);
 }else if(k==='clock'){
   box(6,14,28,63,d);box(10,32,20,39,wood);p(19,34,2,22,gold);dot(20,57,6,gold);
   dot(x,18,18,ink);dot(x,18,16,b);dot(x,18,13,ivory);p(x,9,2,11,ink);p(x,18,8,2,ink);dot(x,19,2,gold);box(2,72,36,8,b);
 }else if(k==='radio'){
   feet();box(1,10,54,30,b);box(5,14,24,22,d);
   for(let j=8;j<28;j+=4)p(j,16,1,17,a);
   box(31,15,20,8,ivory);p(42,16,2,5,wood);dot(36,30,4,gold);dot(47,30,4,gold);box(12,3,30,8,d);
 }else if(k==='cake'){
   box(1,30,w-2,6,gold);box(4,16,w-8,16,b);box(3,13,w-6,8,ivory);
   for(let j=8;j<w-4;j+=8){dot(j,12,3,a);dot(j,9,2,'#c8314e')}p(x,4,2,8,b);dot(x,3,2,gold);
 }else if(k==='lantern'){
   dot(x,8,6,d);dot(x,8,4,ivory);box(4,12,22,26,b);box(7,15,16,19,gold);p(12,17,6,14,ivory);box(1,9,28,7,a);box(2,36,26,6,d);
 }else{
   box(6,20,52,33,b);
   for(let j=0;j<29;j++){p(x-j,1+j,j*2+1,1,d);p(x-j,1+j,j,1,a)}
   dot(x,36,12,ink);p(x-12,36,25,15,ink);box(12,46,40,7,a);dot(x,18,4,gold);
 }
}
