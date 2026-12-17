// A single deterministic 18,180-unit underground world. Each canvas is a
// window into that world; no full-height bitmap, asset downloads or server state.
export const PANORAMA_W4947=320,PANORAMA_H4947=180;
const H=PANORAMA_H4947,W=PANORAMA_W4947;
const palettes=[
 // shadow, distant stone, mid stone, near stone, ore, lamp
 ['#190b24','#37183e','#552744','#844052','#e8a45c','#ffc984'],
 ['#22101e','#442434','#784238','#a65b42','#eb9a56','#ffcb82'],
 ['#190f30','#35234d','#55366d','#8864a0','#c79afa','#f0bcff'],
 ['#102031','#24425b','#3d687d','#77a3ba','#92e7f2','#d2f9ff'],
 ['#250e1e','#4a2130','#733038','#a64a3b','#ff7440','#ffd27c'],
 ['#0d2225','#203e39','#3d6550','#6a9e72','#72e3a4','#c8ffe0'],
 ['#251a19','#49382c','#7d5a36','#b69151','#f2c55f','#fff1ab'],
 ['#130e24','#2e253d','#453653','#756181','#ad88e7','#dbbcff'],
 ['#0e1830','#242e55','#394a76','#6287b5','#82daff','#b7e5ff'],
 ['#25162e','#48334c','#745064','#bd856c','#f9ce7b','#fff2ca']
].map(a=>a.map(x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)]));
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const smooth=t=>t*t*(3-2*t);
const rgb=(a,delta=0)=>'rgb('+a.map(v=>Math.max(0,Math.min(255,Math.round(v+delta)))).join(',')+')';
function colors(y){
 const n=Math.max(0,Math.min(99,y/H)),p=Math.max(0,(n-7)/10),i=Math.min(9,Math.floor(p)),t=smooth(Math.min(1,Math.max(0,(p-i)*2.2)));
 return palettes[i].map((a,k)=>mix(a,palettes[Math.min(9,i+1)][k],t));
}
function hash(x,y,s=0){let t=(Math.imul(x|0,0x1f123bb5)^Math.imul(y|0,0x5f356495)^Math.imul(s+1,0x6c8e9cf5))|0;t=Math.imul(t^(t>>>16),0x45d9f3b);t=Math.imul(t^(t>>>16),0x45d9f3b);return ((t^(t>>>16))>>>0)/4294967296}
const tile=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,Math.max(.5,Math.round(w*2)/2),Math.max(.5,Math.round(h*2)/2))};
function poly(c,pts,color){c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(Math.round(x*2)/2,Math.round(y*2)/2):c.moveTo(Math.round(x*2)/2,Math.round(y*2)/2));c.closePath();c.fill()}
const loop=(min,max,step,pad,fn)=>{for(let i=Math.floor((min-pad)/step);i<=Math.floor((max+pad)/step);i++)fn(i,i*step)};
const wall=(y,side,layer)=>{
 const q=y*(side?1:-1);
 const width=[93,48,20][layer]+Math.sin(q*.012+side)*[32,22,11][layer]+Math.sin(q*.047+3*side)*[16,10,6][layer]+Math.sin(q*.12+layer)*[7,5,3][layer];
 return side?W-width:width;
};
function glow(c,x,y,r,col,strength=.35){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col.map(Math.round).join(',')+','+strength+')');g.addColorStop(.45,'rgba('+col.map(Math.round).join(',')+','+(strength*.28)+')');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function facets(c,x,y,w,h,p,s,layer){
 const r=k=>hash(s,k,layer+13),v=(r(1)-.5)*22,top=y+r(2)*4,mid=x+w*(.33+r(3)*.35);
 const a=[[x+2,top+4],[x+w*.29,top],[x+w*.77,top+1],[x+w-1,top+6],[x+w-3,y+h-4],[x+w*.65,y+h],[x+4,y+h-2],[x,y+h*.48]];
 poly(c,a,rgb(p,v-12));
 poly(c,[[x+2,top+4],[x+w*.29,top],[x+w*.77,top+1],[mid,y+h*.44],[x+4,y+h-2],[x,y+h*.48]],rgb(p,v+4));
 poly(c,[[x+w*.77,top+1],[x+w-1,top+6],[x+w-3,y+h-4],[mid,y+h*.44]],rgb(p,v-23));
 // Dark fissure shelves, angled lighter ridges and contrast inside each stone.
 const led=y+h*.24,ledge=x+w*.62;
 poly(c,[[x+2,led],[x+w*.31,led-2],[ledge,led+2],[mid,y+h*.44],[x+6,led+4]],rgb(p,v+13));
 poly(c,[[x+6,led+4],[mid,y+h*.44],[x+w*.52,y+h*.63],[x+3,y+h*.57]],rgb(p,v-7));
 poly(c,[[mid,y+h*.44],[x+w*.72,y+h*.52],[x+w*.84,y+h*.72],[x+w*.52,y+h*.63]],rgb(p,v-15));

 poly(c,[[x+4,y+h-2],[mid,y+h*.44],[x+w-3,y+h-4],[x+w*.65,y+h]],rgb(p,v-5));
 // An irregular collection of smaller chipped facets, not flat polygon fills.
 for(let j=0;j<(layer===2?36:layer===1?23:12);j++){
  const xx=x+3+r(9+j*4)*(w-7),yy=y+4+r(10+j*4)*(h-8);
  const shade=(j%3===0?-19:j%3===1?15:5),len=1+r(11+j*4)*4;
  tile(c,xx,yy,len,.5+r(12+j*4)*1.5,rgb(p,v+shade));
  if(layer>0&&j%3===1)tile(c,xx+.5,yy+.8,len*.62,.5,rgb(p,v-9));
 }
 if(layer>0){
  const k=x+w*.38,cy=y+h*.48;
  poly(c,[[k,cy-5],[k+2,cy-3],[k+1,cy],[k+5,cy+3],[k+4,cy+7],[k+2,cy+4],[k-.7,cy]],rgb(p,v-25));
  tile(c,k+2,cy-2,1.5,.5,rgb(p,v+16));
  for(let j=0;j<4;j++){const xx=x+w*.15+r(40+j)*w*.62,yy=y+h*.21+r(46+j)*h*.55;tile(c,xx,yy,.5,.5,rgb(p,v+24))}
 }
 if(layer===2){tile(c,x+w*.29,top+1,w*.26,.5,rgb(p,v+22));tile(c,mid,y+h*.44,1,2,rgb(p,v+15))}
}
function crystal(c,x,y,h,col,seed){
 const w=h*(.25+hash(seed,2)*.17),tip=x+(hash(seed,3)-.5)*w;
 poly(c,[[x-w,y],[x-w*.86,y-h*.65],[tip,y-h],[x+w*.73,y-h*.55],[x+w,y]],rgb(col,-71));
 poly(c,[[x-w*.75,y-1],[x-w*.7,y-h*.65],[tip,y-h+1],[x,y-1]],rgb(col,-20));
 poly(c,[[tip,y-h+1],[x+w*.61,y-h*.55],[x+w*.76,y-1],[x,y-1]],rgb(col,-42));
 poly(c,[[x-w*.7,y-h*.65],[tip,y-h+1],[x+1,y-h*.36],[x-2,y-h*.43]],rgb(col,34));
 tile(c,x-1,y-h*.49,.7,h*.24,rgb(col,62));
}
function lantern(c,x,y,hook,col){
 for(let k=hook;k<y-7;k+=3){tile(c,x-.8,k,1.6,2.5,'#2a1e2d');tile(c,x-.3,k+.4,.65,1.3,'#a78b69')}
 glow(c,x,y,33,col,.54);tile(c,x-7,y-9,14,17,'#1e1522');tile(c,x-6,y-8,12,15,'#82644e');tile(c,x-4.5,y-6.5,9,12,rgb(col,-53));tile(c,x-3.5,y-5.5,7,10,rgb(col,13));tile(c,x-1.5,y-4.5,3,8,'#fff2cd');tile(c,x-5,y-7,1,13,'#c8a57e');tile(c,x+4,y-7,1,13,'#554249');tile(c,x-7.5,y-9.5,15,2,'#c7a37a');tile(c,x-7.5,y+6.5,15,2,'#ac8865');
}
function beam(c,x,y,w,h,color,metal=false){
 tile(c,x-1,y-1,w+2,h+2,'#1b1520');tile(c,x,y,w,h,rgb(color,-23));
 tile(c,x+.7,y+.7,w-1.4,1,rgb(color,20));tile(c,x+.7,y+1.5,1,h-2.5,rgb(color,8));
 tile(c,x+w-1.5,y+1.5,.7,h-2.5,rgb(color,-49));
 for(let q=3;q<h-3;q+=metal?9:5){tile(c,x+2,y+q,w-3,.5,rgb(color,metal?-4:-12));if(metal)tile(c,x+2,y+q,1,1,rgb(color,39))}
}
function gear(c,x,y,r,col,phase=0){
 for(let i=0;i<12;i++){const a=i*Math.PI/6+phase;tile(c,x+Math.cos(a)*r-1.5,y+Math.sin(a)*r-1.5,3,3,rgb(col,-5))}
 c.fillStyle='#211824';c.beginPath();c.arc(x,y,r-1,0,Math.PI*2);c.fill();
 c.strokeStyle=rgb(col,-18);c.lineWidth=2.5;c.beginPath();c.arc(x,y,r-3,0,Math.PI*2);c.stroke();
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5+phase;c.strokeStyle=rgb(col,4);c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*(r-4),y+Math.sin(a)*(r-4));c.stroke()}
 tile(c,x-2,y-2,4,4,rgb(col,22));tile(c,x-.5,y-.5,1,1,'#301f2b')
}
export function panoramaFeature4947(depth){
 const n=Math.max(0,Math.min(100,Math.floor(depth)||0)),side=n%2;
 return {depth:n,lamps:[{x:88+Math.round(hash(n,12)*37),y:53+Math.round(hash(n,23)*11)},{x:214+Math.round(hash(n,17)*32),y:44+Math.round(hash(n,25)*21)}],machine:n?Math.min(5,Math.floor((n-1)/17)):-1,variant:Math.floor(hash(n,99)*6),x:side?225:95,span:20+Math.floor(hash(n,14)*22)};
}
function station(c,n,origin,p){
 const f=panoramaFeature4947(n),ore=p[4],light=p[5],metal=mix(p[3],[151,122,100],.56),y=origin+140;
 // Natural overhangs support the lantern rails. Their shape and overhang length
 // change with world depth; the central drop remains open.
 for(let side=0;side<2;side++){
  const anchor=side?W:0,sgn=side?-1:1,reach=72+hash(n,side,76)*66,yy=origin+16+hash(n,side,78)*12;
  const pts=[[anchor,yy-9],[anchor+sgn*reach,yy-7],[anchor+sgn*(reach+9),yy+2],[anchor+sgn*(reach-8),yy+7],[anchor+sgn*(reach-29),yy+4],[anchor+sgn*(reach-43),yy+13],[anchor+sgn*(reach-60),yy+7],[anchor,yy+21]];
  poly(c,pts,rgb(p[2],-7));
  poly(c,[[anchor,yy-9],[anchor+sgn*reach,yy-7],[anchor+sgn*(reach+9),yy+2],[anchor+sgn*(reach-26),yy+1],[anchor,yy+7]],rgb(p[3],-21));
  for(let i=0;i<7;i++){
   const x=anchor+sgn*(12+i*(reach-17)/7),z=yy+4+(i%3)*2,hh=6+hash(n,i,side+92)*22;
   poly(c,[[x-6,z],[x+5,z-3],[x+3,z+hh*.65],[x,z+hh],[x-2,z+hh*.52]],rgb(p[2],-11));
   poly(c,[[x-6,z],[x+1,z],[x,z+hh],[x-2,z+hh*.52]],rgb(p[3],-17));
  }
  for(let i=0;i<36;i++){const xx=anchor+sgn*(hash(n,i,side+115)*reach),zz=yy-5+hash(n,i,side+116)*8;tile(c,xx,zz,1+hash(n,i,side+118)*4,.5,rgb(p[3],-5-(i%3)*13))}
 }

 // Continuous winding shaft behind the work terraces; platform is embedded in rock.
 for(let i=0;i<7;i++){
  const x=37+i*40+hash(n,i,17)*12,h=13+hash(n,i,20)*15;
  poly(c,[[x-16,y+2],[x-12,y+8],[x+9,y+h],[x+19,y+4],[x+21,y-1]],rgb(p[2],-7));
  poly(c,[[x-16,y+2],[x-12,y+8],[x+4,y+12],[x+21,y-1]],rgb(p[3],-20));
 }
 // Rail support spans the cavern (not the boundary of a tile).
 poly(c,[[0,y-3],[W,y-3],[W,y+4],[296,y+8],[265,y+6],[236,y+12],[174,y+8],[115,y+13],[52,y+7],[0,y+11]],rgb(p[2],-12));
 // Stone sleepers and chipped ledges below the rail retain fine pixel accents.
 for(let i=0;i<80;i++){
  const x=hash(n,i,85)*W,yy=y+1+hash(n,i,86)*5;
  tile(c,x,yy,1+hash(n,i,87)*7,.5+hash(n,i,88),rgb(p[3],-12-(i%4)*8));
 }
 tile(c,0,y-4,W,2,rgb(p[3],-10));
 for(let i=0;i<W;i+=11){tile(c,i,y-6,8,4,'#48313a');tile(c,i+1,y-6,6,1,rgb(metal,0));tile(c,i+2,y-5,1,1,'#dcc49b')}
 tile(c,0,y-5,W,.8,'#b7a79b');tile(c,0,y-3,W,1,'#6d6568');tile(c,0,y-1,W,.8,rgb(metal,17));
 // Seamless continuous hoist shaft is rendered separately. Local lamps actually hang
 // from a cross-member, never floating in the middle of the cave.
 for(const l of f.lamps){
  const x=l.x,ly=origin+l.y,hook=origin+24+Math.round(hash(n,x)*4);
  beam(c,x-12,hook-2,24,3,metal,true);lantern(c,x,ly,hook,light);
 }
 // Recessed adit and equipment placed on the work terrace, distinct coordinates every level.
 const ax=n%2?45:260,ay=y-54-(n%4)*2,aw=30+f.span*.25;
 poly(c,[[ax-aw/2-6,y-3],[ax-aw/2-6,ay+13],[ax-aw/2+2,ay],[ax+aw/2-2,ay],[ax+aw/2+6,ay+13],[ax+aw/2+6,y-3]],rgb(p[2],4));
 poly(c,[[ax-aw/2,y-4],[ax-aw/2,ay+13],[ax-aw/2+8,ay+5],[ax+aw/2-8,ay+5],[ax+aw/2,ay+13],[ax+aw/2,y-4]],'#160f1c');
 for(let j=0;j<3;j++){const xx=ax-aw/2+4+j*(aw-8)/3;tile(c,xx,y-8,1,4,rgb(p[3],-17))}
 glow(c,ax,ay+19,21,light,.18);
 // Equipment is mounted to ground/wall. Each material era has a different workstation.
 const x=f.x,by=y-5,w=f.span;
 if(n>0){
  if(f.machine===0){ // early ore sorting table and hand-operated hoist
   beam(c,x-w/2,by-19,w,5,metal);beam(c,x-w/2+2,by-14,4,14,metal);beam(c,x+w/2-6,by-14,4,14,metal);
   for(let k=0;k<4;k++)crystal(c,x-w/3+k*w/5,by-20,4+hash(n,k,32)*7,ore,n*13+k);
  }else if(f.machine===1){ // copper crusher and drive
   beam(c,x-w/2,by-31,w,31,metal,true);tile(c,x-w/2+4,by-27,w-8,14,'#211926');gear(c,x-5,by-20,8,metal);gear(c,x+8,by-15,6,metal);
   tile(c,x-w/2+4,by-7,w-8,2,rgb(ore,-10));
  }else if(f.machine===2){ // suspended ore conveyor
   beam(c,x-w/2,by-30,w+8,9,metal,true);tile(c,x-w/2+2,by-28,w+4,4,'#322831');
   for(let v=0;v<w;v+=5)tile(c,x-w/2+3+v,by-27,3,1,rgb(metal,31));
   beam(c,x-w/2+1,by-21,4,21,metal,true);beam(c,x+w/2+3,by-21,4,21,metal,true);
   for(let k=0;k<3;k++)crystal(c,x-w/3+k*w/3,by-31,6+hash(n,k,42)*6,ore,n+k);
  }else if(f.machine===3){ // smelter or crystal reactor
   beam(c,x-w/2,by-38,w,38,metal,true);
   glow(c,x,by-22,26,ore,.3);tile(c,x-8,by-30,16,20,'#221827');tile(c,x-6,by-28,12,16,rgb(ore,-32));tile(c,x-3,by-26,6,12,rgb(ore,35));
   for(const a of [-w/2+4,w/2-8])beam(c,x+a,by-52,4,17,metal,true);
  }else{ // high-tier ore refinery: tall core, copper pipes, pressure lights
   beam(c,x-w/2,by-44,w,44,metal,true);tile(c,x-10,by-39,20,29,'#191725');
   glow(c,x,by-24,32,ore,.25);crystal(c,x,by-12,24,ore,n);gear(c,x-w/2+5,by-8,5,metal);gear(c,x+w/2-5,by-8,5,metal);
   for(const a of [-w/2-4,w/2+1]){beam(c,x+a,by-49,4,49,metal,true);tile(c,x+a-1,by-35,6,3,rgb(metal,14))}
  }
 }
 if(n>0){
  // Every upgrade has a visibly distinct fitted addition.
  const q=f.variant,dx=x+(n%2?1:-1)*(w/2+7);
  if(q===0){beam(c,dx-4,by-12,8,12,metal,true);tile(c,dx-2,by-10,4,2,rgb(ore,5))}
  else if(q===1){beam(c,dx-3,by-26,6,26,metal,true);tile(c,dx-4,by-19,8,3,rgb(metal,20))}
  else if(q===2){beam(c,dx-6,by-9,12,9,metal);for(let k=0;k<3;k++)tile(c,dx-4+k*3,by-7,2,5,rgb(metal,-40))}
  else if(q===3){beam(c,dx-5,by-17,10,17,metal,true);gear(c,dx,by-10,4.5,metal)}
  else if(q===4){beam(c,dx-5,by-11,10,11,metal);crystal(c,dx,by-11,7,ore,n)}
  else {beam(c,dx-4,by-19,8,19,metal,true);tile(c,dx-2,by-16,4,5,'#201724');tile(c,dx-1,by-15,2,2,rgb(light,0))}
 }
 // Geology changes by region, with floor-specific natural formations.
 const tier=Math.min(9,Math.max(0,Math.floor((n-1)/10))),geo=n%2?24:293,dir=n%2?1:-1;
 const baseY=y-7,rockH=21+hash(n,44)*21;
 if(tier===0||tier===1){
  // Fractured ore vein follows a diagonal fault in the wall.
  for(let k=0;k<8;k++){const xx=geo+dir*(k*2.7+hash(n,k,129)*4),yy=baseY-rockH+k*2.8;tile(c,xx,yy,3.2+hash(n,k,130)*4,1.6+hash(n,k,131)*2,rgb(ore,-34));tile(c,xx+.4,yy+.3,1.6,.7,rgb(ore,25))}
 }else if(tier===2||tier===3||tier===7||tier===8||tier===9){
  glow(c,geo,baseY-rockH*.5,34,ore,.26);
  for(let k=0;k<5;k++)crystal(c,geo+dir*k*7,baseY-(k%2)*2,12+hash(n,k,133)*rockH*(k===2?1:.6),ore,n*17+k);
  if(tier===3){for(let k=0;k<7;k++){const xx=geo+dir*(k*5),yy=origin+35+(k%3)*5;poly(c,[[xx-3,yy],[xx+4,yy],[xx+1,yy+10+hash(n,k,132)*17]],rgb(ore,-16));tile(c,xx,yy,1,5,rgb(ore,35))}}
 }else if(tier===4){
  // Glowing lava crevice and black basalt plates.
  glow(c,geo,baseY-8,40,ore,.36);
  for(let k=0;k<6;k++){const xx=geo+dir*k*6,yy=baseY-2-(k%3)*4;tile(c,xx-5,yy,9,2,'#ff8b4b');tile(c,xx-4,yy+.4,5,.6,'#ffe098');for(let j=0;j<3;j++)tile(c,xx+hash(n,k*3+j,134)*5,yy-3-j*6,1,1,'#e9a464')}
 }else if(tier===5){
  for(let k=0;k<7;k++){const xx=geo+dir*k*5,hh=7+hash(n,k,141)*19;tile(c,xx,baseY-hh,1,hh,'#4c8051');for(let j=0;j<3;j++){const yy=baseY-hh+3+j*4;poly(c,[[xx,yy],[xx-4,yy-4],[xx-5,yy+1],[xx,yy+2]],rgb(ore,-30));poly(c,[[xx,yy],[xx+5,yy-3],[xx+4,yy+2],[xx,yy+3]],rgb(ore,-10))}}
 }else if(tier===6){
  for(let k=0;k<7;k++){const xx=geo+dir*k*5,yy=baseY-3-(k%2)*6;poly(c,[[xx-4,yy],[xx-3,yy-8],[xx+2,yy-10],[xx+5,yy-6],[xx+4,yy]],rgb(ore,-24));tile(c,xx-2,yy-7,4,1,rgb(ore,30));tile(c,xx+2,yy-6,1,4,rgb(ore,-45))}
 }
 // Detailed ore veins and debris, their silhouette and location vary with every depth.
 for(let k=0;k<8;k++){
  const side=k%2,xx=side?271+hash(n,k,31)*38:8+hash(n,k,31)*54,hh=5+hash(n,k,41)*(9+n/8);
  if(k===0||k===1)glow(c,xx,y-6,18+hh*.4,ore,.20);
  crystal(c,xx,y-6-(k%3),hh,ore,n*23+k);
 }
 // A small diegetic numbered marker set into the rock.
 // Small distinctive mineral formations and buried pockets in the rear wall.
 const outcropX=n%3===0?48:n%3===1?63:254,oy=origin+86+hash(n,622)*16;
 const outSize=6+Math.floor(n/10)+hash(n,623)*8;
 glow(c,outcropX,oy,18+outSize,ore,.12);
 for(let k=0;k<3;k++)crystal(c,outcropX+(k-1)*6,oy+2+(k%2)*3,outSize*(.5+k*.22),ore,n*7+k);
 const signX=151+Math.round((hash(n,333)-.5)*12),sy=origin+115;
 beam(c,signX-12,sy-7,24,14,metal,true);tile(c,signX-10,sy-5,20,10,'#241e2b');
 c.fillStyle='#ecd4b5';c.font='bold 7px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(String(n).padStart(2,'0'),signX,sy+.5);
}
// Render a window in global coordinates. Overlapping rock geometry is painted in
// a stable global order, so neighboring tiles have matching boundaries.
export function drawPanoramaWindow4947(c,start,height=H){
 c.save();c.beginPath();c.rect(0,0,W,height);c.clip();c.translate(0,-start);c.imageSmoothingEnabled=false;
 const end=start+height;
 // Broad horizontally layered atmospheric depth.
 loop(start,end,6,6,(i,y)=>{
  const p=colors(y);tile(c,0,y,W,6,rgb(p[0]));
  for(let x=0;x<W;x+=8){const d=Math.abs(x-160)/160,shadow=(Math.sin(y*.009+x*.024)+Math.sin(y*.031-x*.045))*2;tile(c,x,y,8,6,rgb(mix(p[0],p[1],.10+d*.25),shadow))}
 });
 // Subtle silhouettes in the distant rock, across the central cavity.
 loop(start,end,48,125,(i,y)=>{
  const p=colors(y),x=75+hash(i,82)*180,len=45+hash(i,83)*55,w=7+hash(i,84)*22;
  poly(c,[[x-w,y-12],[x+w,y-12],[x+w*.45,y+len*.45],[x+w*.9,y+len],[x-w*.45,y+len+6],[x-w*.6,y+len*.36]],rgb(mix(p[0],p[1],.50),-4));
  poly(c,[[x-w,y-12],[x-w*.1,y-10],[x-w*.25,y+len*.44],[x-w*.45,y+len+6],[x-w*.6,y+len*.36]],rgb(mix(p[0],p[1],.64),-3));
 });
 // Distant rock ribs and shadowed recesses.
 for(let layer=0;layer<3;layer++){
  for(let side=0;side<2;side++){
   const step=layer===0?18:layer===1?12:8;
   loop(start,end,step,step,(i,y)=>{
    const p=colors(y+step/2),a=wall(y,side,layer),b=wall(y+step,side,layer),fixed=side?W:0;
    poly(c,[[fixed,y],[a,y],[b,y+step],[fixed,y+step]],rgb(p[layer+1],(hash(i,side,layer)-.5)*(layer===0?4:8)));
   });
   const sy=layer===0?34:layer===1?23:17,sx=layer===0?38:layer===1?25:17;
   loop(start,end,sy,sy*2,(row,y)=>{
    const p=colors(y+sy*.5),edge=wall(y+sy*.5,side,layer),width=side?W-edge:edge;
    for(let j=0;j<Math.ceil((width+sx)/sx);j++){
     const shift=(hash(row,j,layer+8)-.5)*9,x=side?W-(j+1)*sx+shift:j*sx+shift;
     const ww=sx+4+hash(row,j,31)*7,hh=sy+4+hash(row,j,41)*7;
     if(side?x+ww>edge+3:x<edge-3)facets(c,x,y-3,ww,hh,p[layer+1],row*29+j+side*997,layer);
    }
   });
  }
 }
 // Vertical cable rails in the distant lift passage continue through all seams.
 const shaftX=301;
 loop(start,end,12,12,(i,y)=>{
  const p=colors(y);tile(c,shaftX-9,y,18,12,'#201b27');tile(c,shaftX-9,y,2,12,rgb(p[2],-8));tile(c,shaftX+7,y,2,12,rgb(p[2],-8));
  for(const x of [shaftX-5,shaftX+4]){tile(c,x,y,1.5,12,'#68555a');tile(c,x+.4,y,0.5,12,'#b29a84')}
  tile(c,shaftX-5,y+3,10,1.5,'#665054');tile(c,shaftX-4,y+3,8,.5,'#b1977f');
 });
 // Global rock fragments, ore pockets and crack paths carry across tile boundaries.
 loop(start,end,19,25,(i,y)=>{
  const p=colors(y),side=hash(i,4)<.5?0:1,x=side?W-12-hash(i,5)*24:12+hash(i,5)*24,sz=4+hash(i,6)*10;
  if(hash(i,7)>.44){glow(c,x,y,sz*1.5,p[4],.12);crystal(c,x,y,sz,p[4],i)}
  else {poly(c,[[x-7,y-4],[x+1,y-2],[x+5,y+4],[x+1,y+2],[x-1,y-1]],rgb(p[0],-2));tile(c,x+3,y+3,2,.5,rgb(p[3],6))}
 });
 loop(start,end,H,20,(n,y)=>{if(n>=0&&n<=100)station(c,n,y,colors(y+90))});
 c.restore();
}
export function drawPanorama4947(c,depth,floor=140){
 const n=Math.max(0,Math.min(100,Math.round(Number(depth)||0)));
 drawPanoramaWindow4947(c,n*H+140-floor,H);
}

// One small raster overlay for the selected floor. No network or state mutations.
export function drawPanoramaEffects4947(c,n,now,still=false){
 c.clearRect(0,0,W,H);if(still)return;
 const f=panoramaFeature4947(n),p=colors(n*H+90),metal=mix(p[3],[151,122,100],.56),ore=p[4],x=f.x,by=135,w=f.span;
 for(const a of f.lamps){
  const alpha=.16+.12*Math.sin(now*.004+a.x);
  c.globalAlpha=alpha;tile(c,a.x-1.5,a.y-4.5,3,8,'#ffffff');c.globalAlpha=1;
 }
 const phase=now*.0015;
 if(f.machine===1){tile(c,x-w/2+4,by-27,w-8,14,'#211926');gear(c,x-5,by-20,8,metal,phase);gear(c,x+8,by-15,6,metal,-phase*1.33)}
 if(f.machine===2){tile(c,x-w/2+2,by-28,w+4,4,'#322831');for(let v=0;v<w;v+=5)tile(c,x-w/2+3+(v+now*.015)%w,by-27,3,1,rgb(metal,31))}
 if(f.machine>=3){c.globalAlpha=.15+.12*Math.sin(now*.003);glow(c,x,by-25,24,ore,.5);c.globalAlpha=1;for(let i=0;i<4;i++){let t=(now*.0008+i*.24)%1;tile(c,x+(i-1.5)*3,by-29-t*17,1,1,rgb(ore,35));}}
 // Gentle dust or mineral motes drifting within the working pocket.
 for(let i=0;i<5;i++){const q=(now*.00011+hash(n,i,111))%1,xx=90+hash(n,i,112)*140+Math.sin(q*6.28+i)*5,yy=72+q*55;c.globalAlpha=Math.sin(q*Math.PI)*.38;tile(c,xx,yy,.7,.7,rgb(p[5],6))}
 c.globalAlpha=1;
}
