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
 const edge='#84413f';
 const boards=({...{"wood450": ["#fffaf1", "#ffffff"], "wood451": ["#ecdbbb", "#ffebcd"], "wood452": ["#9dc9bf", "#bfe7dc"], "wood453": ["#c78f99", "#edb5be"], "wood454": ["#62748e", "#879cb7"], "wood455": ["#683c40", "#865355"], "wood456": ["#28223e", "#423958"], "wood457": ["#14141d", "#30303a"]},ash38:['#d3c6be','#eee0cb'],walnut38:['#c88465','#dfaa81'],oak38:['#edbd80','#ffda9d'],smoke38:['#b49392','#cbaaa2']})[floor]||['#f4ca91','#ffe2ac'];
 for(let x=6;x<506;x++){
   const d=Math.abs(x-256),top=10+Math.round(d*.38),seam=top+152,end=490-Math.round(Math.max(0,d-103)*.64);
   p(x,top-4,1,end-top+21,edge);
   p(x,top,1,152,color);p(x,top,1,5,'#db866d');p(x,top,1,2,'#ffe4bc');
   if(x<256)p(x,top+5,1,147,'#e27a7c29');
   p(x,top+5,1,140,color?.startsWith?.("#1")?"#fff4d608":"#fff4d616");
   if(pattern!=='plain')for(let j=0;j<5;j++){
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
   p(x,seam-8,1,10,'#965443');p(x,seam-7,1,2,'#ffca93');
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

 for(const x of [115,256,425]){
   const y=31+Math.abs(x-256)*.38;
   const g=c.createRadialGradient(x,y+34,2,x,y+34,93);
   g.addColorStop(0,'#fff09dac');g.addColorStop(1,'#ffbc5800');
   p(x-93,y-42,186,156,g);
   if(x===256){
    p(255,14,2,43,'#8b583e');p(249,52,14,6,'#bf703b');
    for(let j=-10;j<=10;j++){const a=Math.round(Math.sqrt(100-j*j));p(x-a,66+j,2*a,1,'#fff4b9')}
   }
 }
}
