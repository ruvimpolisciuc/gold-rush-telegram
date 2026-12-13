export function furniture38(key,c){
 const p=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const wood=(x,y,w,h)=>{
  p(x,y,w,h,'#462538');p(x+1,y+1,w-2,h-3,'#905039');p(x+1,y+1,w-2,2,'#ffcf81');
  p(x+2,y+3,2,h-5,'#cc7951');p(x+w-4,y+3,2,h-5,'#713849');
 };
 if(key==='bed38'){
  wood(1,5,32,48);wood(4,1,26,24);wood(8,5,18,16);
  wood(72,37,8,16);wood(4,31,80,16);
  p(6,23,76,12,'#cab4cf');p(7,22,73,7,'#fff3d8');
  p(8,16,19,9,'#ddc6d8');p(10,14,15,8,'#ffffe6');
  p(28,20,54,20,'#483461');p(28,20,52,8,'#9888de');p(28,28,52,10,'#6754ab');
  for(let x=33;x<80;x+=10){p(x,30,2,6,'#ffc473');p(x-2,32,6,2,'#ffeec4')}
  p(26,19,7,21,'#d2c1ff');p(26,19,7,4,'#fff2eb');wood(78,26,7,20);
 }else if(key==='shelf38'){
  wood(2,4,50,67);p(7,9,40,56,'#432039');
  for(let y=24;y<=64;y+=20){
   for(let x=8;x<45;x+=6){let h=10+(x*y+x)%7;
    p(x,y-h,5,h,['#c35a51','#64ab99','#e2af5d','#8867ba','#6489af'][(x+y)%5]);p(x,y-h+2,5,1,'#ffe5af');p(x,y-h,1,h,'#ffffff44')}
   wood(5,y,44,5);
  }wood(0,0,54,7);
 }else if(key==='lamp38'){
  wood(4,54,24,5);wood(13,15,6,40);
  for(let y=0;y<20;y++){let x=8-(y>>2);p(x,y,32-x*2,1,'#b55b39');p(x+2,y,28-x*2,1,'#ffc45c');p(13,y,7,1,'#fff0a2')}
  p(3,19,26,2,'#8a423a');p(24,21,1,12,'#955130');p(23,32,3,4,'#ffb232');
 }
}
export function animal38(c,k,t){
 const g=k==='goose38',f=k==='frog38',cat=k==='cat';
 c.clearRect(0,0,52,36);c.save();
 const p=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const pace=Math.floor(t*4)%2,walk=t%10<5,blink=t%4<.14;
 const ink='#382438',cream='#fff0cd',base=g?'#fffaea':f?'#93cd52':cat?'#ef9448':'#c27a48',dark=g?'#c5c4db':f?'#43935b':cat?'#a65239':'#763d32';
 p(10,32,32,2,'#33203955');
 const hop=f?Math.round(10*Math.max(0,Math.sin(t*3))):0;
 c.translate(0,-hop+(walk?pace:Math.round(Math.sin(t*3))));
 if(f){
  p(11,23,29,9,ink);p(12,23,27,7,dark);
  p(15,17,22,12,ink);p(16,18,20,10,base);p(19,25,14,5,'#def59b');
  for(const x of [15,29]){p(x,13,8,8,ink);p(x+1,14,6,7,base);p(x+3,16,3,blink?1:4,ink);p(x,29,7,3,base)}
  p(23,22,7,1,ink);
 }else{
  for(const x of [16,29])p(x,26,4,walk&&pace===(x%2)?5:7,g?'#f49227':dark);
  if(!g)for(let i=0;i<12;i++)p(12-i,22-i+Math.round(i*.4*Math.sin(t*6)),4,4,i>8?cream:dark);
  p(9,15,26,14,ink);p(10,16,24,12,dark);p(10,16,23,9,base);
  if(g){p(29,6,7,19,base);p(12,18,14,7,dark);p(10,16+pace,15,6,cream)}
  else{p(16,16,3,5,dark);p(22,16,3,4,dark)}
  c.translate(0,g?-7:0);
  if(cat)for(const x of [25,37]){p(x,4,6,7,ink);p(x+1,6,4,4,'#ffaf8e')}
  p(24,9,19,14,ink);p(25,10,17,12,base);p(27,10,12,2,'#ffffff55');
  if(!g&&!cat){p(22,10,6,12,dark);p(40,10,5,11,dark);p(34,10,4,9,cream)}
  for(const x of [30,39])p(x,14,2,blink?1:3,ink);
  if(g)p(41,17,9,4,'#ff9d25');
  else{p(32,18,8,4,cream);p(35,18,3,2,ink);if(!cat)p(35,21,3,2+pace,'#ff8788')}
 }
 c.restore();
}
export function village38(rect,l,w,t,night,s){
 for(let y=99;y<114;y++){
  rect(l,y,w,1,s===3?'#c4daea':night?'#384778':'#628fba');
  for(let j=0;j<5;j++)rect(l+(y*17+j*19+Math.floor(t*3))%w,y,4,1,'#fff6cd66');
 }
 for(const x of [l+9,l+w-30]){
  rect(x,89,22,13,'#562d38');rect(x+1,90,20,11,'#a95d44');
  for(let i=0;i<10;i++)rect(x-2+i,90-i,26-i*2,1,i>6&&s===3?'#ffefef':'#522944');
  rect(x+16,80,3,7,'#763e40');
  for(let j=0;j<4;j++)rect(x+16+Math.round(Math.sin(t+j)*2),79-((Math.floor(t*3)+j*4)%16),3,2,'#fff3eb88');
  for(let i=0;i<3;i++)rect(x+3+i*6,93,3,5,night?'#ffd06a':'#483e65');
  rect(x-2,101,26,2,s===3?'#fff4eb':'#443853');
 }
}
