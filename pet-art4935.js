// Original hand-built pixel sprites. Integer coordinates, layered shading and animated legs/tails.
import {pets4935} from './pets4935.js?v=4935-release1';
import {animal38} from './studio38.js?v=4935-release1';
export function drawPet4935(c,key,t=5){
 const a=pets4935[key];c.clearRect(0,0,52,36);if(!a)return;
 if(key==='starter'){animal38(c,'dog38',t);return}
 const body=a.body,B=a.coat,D=a.shade,L=a.light,I='#382438',P='#d9989d',eye='#fff0c9';
 const p=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const blob=(x,y,w,h,color)=>{p(x+2,y,w-4,h,color);p(x,y+2,w,h-4,color);p(x+1,y+1,w-2,h-2,color)};
 const box=(x,y,w,h)=>{blob(x,y,w,h,I);blob(x+1,y+1,w-2,h-2,D);blob(x+1,y+1,w-2,h-4,B);p(x+3,y+2,Math.max(2,w-7),1,L)};
 const blink=t%4<.13,step=Math.floor(t*5)%2,walk=t%10<5;
 const wag=Math.round(Math.sin(t*8)*2);
 p(8,32,36,2,'#251b3280');c.save();c.translate(0,walk?step:0);
 const legs=(xs,y,h=6)=>xs.forEach((x,i)=>{const d=walk&&(i+step)%2?1:0;p(x,y+d,5,h-d,I);p(x+1,y+d,3,h-1-d,D);p(x+1,y+h-2,4,1,L)});
 const eyes=(x,y,wide=8)=>{for(const z of [x,x+wide]){p(z,y,2,blink?1:3,I);if(!blink)p(z,y,1,1,eye)}};
 const muzzle=(x,y,w=10)=>{blob(x,y,w,5,L);p(x+Math.floor(w/2),y,3,2,I);p(x+Math.floor(w/2)+1,y+2,1,2,D)};
 const tail=(x,y,length=10,thick=4,curve=1)=>{for(let j=0;j<length;j++){const yy=y-Math.floor(j*curve)+Math.round(wag*j/length);p(x-j,yy,thick+2,thick+1,I);p(x-j+1,yy+1,thick,thick-1,j>length*.66?L:D)}};
 const ears=(x,y,kind)=>{for(const z of [x,x+12]){
   if(kind==='flop'){box(z-2,y+4,7,12);p(z,y+7,3,7,D)}
   else if(kind==='round'){blob(z,y+1,7,8,I);blob(z+1,y+2,5,6,D);p(z+2,y+3,3,3,P)}
   else {const h=kind==='tall'?11:kind==='tuft'?9:7;p(z,y+4-h,4,2,I);p(z,y+5-h,6,h+1,I);p(z+1,y+6-h,4,h-1,B);p(z+2,y+7-h,2,Math.max(2,h-4),P);if(kind==='tuft')p(z+1,y+2-h,2,3,I)}
 }};
 const markings=(x,y,w,h)=>{
  if(a.pattern==='stripe')for(let i=0;i<4;i++){p(x+3+i*5,y,2,4+(i%2)*3,D);p(x+4+i*5,y+1,1,5,D)}
  if(a.pattern==='spots')for(let i=0;i<7;i++){const xx=x+2+(i*7)%Math.max(3,w-4),yy=y+1+(i*3)%Math.max(3,h-3);p(xx,yy,2,2,D);p(xx+1,yy+1,2,1,D)}
  if(a.pattern==='saddle')blob(x+2,y,Math.max(8,w-8),Math.min(8,h),D);
  if(a.pattern==='patch')blob(x+3,y+2,8,Math.min(7,h-1),L);
  if(a.pattern==='blaze')p(x+w-6,y+2,4,h-2,L);
 };
 if(body==='frog'){c.restore();animal38(c,'frog38',t);return}
 if(['duck','goose','owl','parrot','penguin'].includes(body)){
   const goose=body==='goose',owl=body==='owl',parrot=body==='parrot',penguin=body==='penguin';
   const x=owl?17:penguin?18:10,y=owl?13:penguin?15:19,w=owl?23:penguin?19:28;
   for(const z of [x+5,x+w-8]){p(z,29,4,3,I);p(z,30,7,2,'#e69b4f')}
   if(parrot){tail(13,26,7,5,-.65);p(7,27,8,3,'#5b91b4')}
   box(x,y,w,12);
   blob(x+3,y+3,w-9,6,parrot?'#58a4b0':penguin?L:D);p(x+5,y+4,w-14,1,L);
   if(goose){box(30,8,8,17);box(29,4,13,11);eyes(36,7,3);p(41,10,8,3,'#e6a44d')}
   else if(owl){box(16,6,24,18);blob(18,10,9,10,L);blob(29,10,9,10,L);eyes(22,13,10);p(27,17,4,3,'#db9c51');p(24,25,2,2,D);p(31,24,2,2,D);markings(19,24,18,5)}
   else if(penguin){box(20,6,17,14);blob(23,11,12,9,L);eyes(25,13,7);p(29,16,6,3,'#efb34d');blob(23,20,12,9,L)}
   else {box(28,11,15,14);if(body==='duck'){blob(29,12,13,8,'#4e9272');p(29,19,12,2,L)}else {blob(31,13,10,8,L);p(34,13,6,3,'#8650a2')}eyes(34,15,5);p(41,18,8,4,'#e9a14a');p(46,20,3,3,D)}
 }else if(body==='turtle'){
  legs([13,22,33],26,5);tail(11,26,6,2,.2);box(9,15,31,15);blob(11,12,25,16,D);blob(14,14,19,12,B);for(const x of [15,24]){p(x,16,6,5,L);p(x+3,21,5,3,D)}box(34,21,12,9);eyes(39,24,3);
 }else if(body==='hedgehog'){
  legs([15,29],26,5);box(9,17,30,13);for(let i=0;i<12;i++){const x=9+i*2,y=14+(i%3);p(x,y,2,7,i%2?D:I);p(x,y,1,2,L)}blob(29,20,16,11,L);eyes(35,23,4);p(44,25,3,3,I);
 }else if(body==='alpaca'){
  legs([13,20,30,35],25,7);tail(12,20,5,4,.7);box(10,16,27,13);for(let i=0;i<5;i++)blob(11+i*5,15+(i%2),8,9,B);box(30,6,9,19);ears(27,5,'point');box(27,5,18,12);eyes(32,9,8);muzzle(36,12,9);
 }else if(['rodent','guinea','rabbit','bear'].includes(body)){
  const rabbit=body==='rabbit',bear=body==='bear',guinea=body==='guinea';
  const x=guinea?9:bear?11:13,y=guinea?16:16,w=guinea?31:bear?25:23;
  if(rabbit||body==='rodent')blob(x-4,y+9,8,7,L);
  legs([x+5,x+w-8],26,6);box(x,y,w,15);markings(x+3,y+1,w-5,9);
  const hx=bear?24:guinea?26:26,hy=rabbit?10:bear?9:12;
  if(rabbit){for(const z of [hx+1,hx+9]){box(z,1,6,13);p(z+2,3,2,9,P)}}
  else ears(hx-1,hy-5,'round');
  box(hx,hy,18,bear?17:15);if(a.pattern==='mask'){blob(hx+2,hy+4,6,7,D);blob(hx+11,hy+4,6,7,D)}
  eyes(hx+5,hy+5,8);muzzle(hx+8,hy+9,8);
 }else{
  const cat=['cat','roundcat','fluffycat','lynx','bigcat','lion'].includes(body),long=body==='longdog'||body==='otter',fox=['fox','fennec','raccoon'].includes(body),wolf=body==='wolf',fluffy=body==='fluffydog'||body==='fluffycat',big=body==='bigcat'||body==='lion';
  const x=long?7:10,y=long?19:big?16:15,w=long?30:big?29:26,h=long?10:14;
  tail(x+1,y+4,body==='lynx'?5:cat?10:fox?9:body==='shiba'?6:8,fox?7:fluffy?6:3,body==='otter'?.1:cat?1.1:.65);
  legs([x+5,x+11,x+w-9,x+w-4],y+h-4,long?5:7);box(x,y,w,h);
  if(fluffy)for(let i=0;i<5;i++)blob(x+i*5,y+1+(i%2),8,8,B);
  markings(x+1,y+1,w-3,h-2);
  const hx=body==='pug'?25:body==='otter'?28:25,hy=long?12:big?8:9;
  let ear=cat||wolf||fox||body==='shiba'||body==='fluffydog'?'point':'flop';
  if(body==='lynx')ear='tuft';if(body==='fennec')ear='tall';if(body==='pug'||body==='lion'||body==='otter'||body==='raccoon')ear='round';
  if(body==='lion'){blob(hx-4,hy-1,24,22,D);for(let i=0;i<5;i++)p(hx-3+i*4,hy+17,3,4,D)}
  ears(hx-1,hy,ear);box(hx,hy,19,16);
  if(ear==='flop'){p(hx-2,hy+2,5,11,I);p(hx-1,hy+3,4,10,D);p(hx+17,hy+2,5,10,D)}
  if(a.pattern==='blaze'){p(hx+7,hy+1,4,7,L);p(hx+4,hy+9,13,5,L)}
  if(a.pattern==='mask'){blob(hx+2,hy+5,7,6,D);blob(hx+12,hy+5,6,6,D)}
  if(a.pattern==='stripe'){p(hx+5,hy+2,2,4,D);p(hx+10,hy+2,2,3,D)}
  eyes(hx+5,hy+6,8);muzzle(hx+8,hy+10,body==='pug'?9:10);
  if(cat){for(const z of [hx+4,hx+17])p(z,hy+12,3,1,L)}
  if(fox||wolf){p(hx+17,hy+10,5,4,L);p(hx+20,hy+10,2,2,I)}
  if(body==='raccoon')for(let i=0;i<3;i++)p(x-i*3,y+3-i*2,2,5,B);
  if(!cat&&ear==='flop'&&walk)p(hx+12,hy+14,2,2,P);
 }
 c.restore();
}
export function drawPetChest4935(c){
 c.clearRect(0,0,52,36);const p=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 p(5,32,42,2,'#21142b99');p(7,10,38,23,'#382438');p(9,6,34,12,'#382438');p(10,8,32,12,'#b28a62');p(9,17,34,14,'#674557');p(11,19,30,10,'#8c5963');
 for(const x of [11,37]){p(x,9,4,20,'#e4ae63');p(x,10,1,18,'#ffe6a6')}
 p(8,16,36,3,'#a77149');p(9,16,34,1,'#ffcf83');p(19,14,14,14,'#533b48');p(20,15,12,12,'#f0bf73');
 for(const [x,y] of [[22,18],[25,17],[28,18]])p(x,y,2,2,'#6f4651');p(24,21,5,3,'#6f4651');p(23,23,7,1,'#6f4651');
 p(9,29,34,2,'#cf9554');p(11,8,22,1,'#fff0b4');
}
