// Dimensions in floor axes, height, preferred screen anchor.
const models={
 sofa:[37,16,23,72,136],chair:[20,17,26,171,163],bench:[29,13,17,86,204],pouf:[15,14,12,153,203],
 shelf38:[26,10,42,38,137],bed38:[39,22,22,207,166],hearth:[32,12,34,150,113],
 desk:[32,14,24,73,125],table:[23,16,17,109,163],cabinet:[25,13,23,224,143],
 clock:[12,9,39,112,101],radio:[20,10,18,58,204],aquarium:[27,14,21,197,196],
 tent:[23,18,23,94,215],lamp38:[11,11,33,50,153],lantern:[10,10,19,135,207],
 plant:[15,14,29,178,124],cactus:[10,10,19,116,119],bouquet:[11,10,18,43,182],
 cake:[10,10,11,163,194],flowers:[10,9,15,194,143],gems:[12,9,13,85,178],
 globe:[9,9,14,124,127],books:[13,9,9,27,155],presents:[17,11,12,96,135],
 tree:[26,25,53,91,116],pet38:[14,11,14,127,202]
};
export function model41(k,v){return models[v?.kind||v?.group||k]}
export function plan41(keys,items,positions){
 const out={},taken=[];
 const list=keys.filter(k=>model41(k,items[k])&&positions[k]?.shelf===undefined);
 list.sort((a,b)=>Number(!!positions[b])-Number(!!positions[a])||model41(b,items[b])[2]-model41(a,items[a])[2]||a.localeCompare(b));
 for(const k of list){
  const [w,d,h,u,v]=model41(k,items[k]),r=(w+d)/2;
  const goal=positions[k]||{x:u,y:v};
  if(positions[k]){out[k]={...goal,r,h};taken.push(out[k]);continue}
  let best=Infinity,choice;
  for(let x=8+Math.ceil(r);x<=248-r;x+=3){
   const y0=Math.ceil(86+.38*(Math.abs(x-128)+r)+d*.32);
   const y1=242-.64*Math.max(0,Math.abs(x-128)+r-51);
   for(let y=y0;y<=y1;y+=3){
    let score=(x-goal.x)**2+1.35*(y-goal.y)**2;
    if(score>=best)continue;
    for(const a of taken){
     const dx=r+a.r+2-Math.abs(a.x-x);
     const dy=(y>a.y?h:a.h)+4-Math.abs(a.y-y);
     if(dx>0&&dy>0)score+=dx*dy*28+1200;
    }
    if(score<best){best=score;choice={x,y,r,h}}
   }
  }
  out[k]=choice;taken.push(choice);
 }
 return out;
}
export function paint41(canvas,key,v,turn=0,occupied=false){
 const [W,D,H]=model41(key,v),k=v.kind||v.group||key;
 const width=W+D+2,height=H+.38*(W+D)+2;
 canvas.width=Math.ceil(width*4);canvas.height=Math.ceil(height*4);
 const c=canvas.getContext('2d');
 c.scale(4,4);c.lineJoin='round';c.lineCap='round';
 const flip=turn%2,back=turn>=2;
 const P=(x,y,z)=>[1+(flip?W-x+y:D+x-y),height-1-.38*(W+D)+.38*(x+y)-z];
 const [light,base,deep]=[['#ffd9cb','#f58d89','#bd5660'],['#dcf2cf','#80c8ac','#418880'],['#dce1ff','#9d9be5','#695698'],['#fff3bf','#f7be62','#be7149']][v.tone??({chairHoney:3,chairSky:2,bed38:2,books:1,plant:1}[key]||0)];
 const dark='#733d39',cream='#fff3d5',wood='#d78b59',honey='#ffcc87',walnut='#a9563d',gold='#ffda63';
 function poly(ps,col,stroke=dark,line=.45){
  c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
 }
 function box(x,y,z,w,d,h,top=honey,front=wood,side=walnut){
  const a=P(x,y,z+h),b=P(x+w,y,z+h),e=P(x+w,y+d,z+h),f=P(x,y+d,z+h),g=P(x+w,y+d,z);
  poly([b,e,g,P(x+w,y,z)],side);poly([f,e,g,P(x,y+d,z)],front);poly([a,b,e,f],top);
  c.strokeStyle='#fff9cc90';c.lineWidth=.45;c.beginPath();c.moveTo(...f);c.lineTo(...e);c.stroke();
 }
 function dot(x,y,z,r,col,ry=r){
  const [a,b]=P(x,y,z);c.beginPath();c.ellipse(a,b,r,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();c.strokeStyle=dark;c.lineWidth=.38;c.stroke()
 }
 function glow(x,y,z,r){
  const [a,b]=P(x,y,z),g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'#fffabcab');g.addColorStop(1,'#fff17600');c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2)
 }
 // Sofa texture atlas: fixed 256x256 regions, mapped onto projected faces.
 const atlasRegions={back:[8,8,240,64],seat:[8,80,240,64],left:[8,152,56,56],right:[72,152,56,56],pillow:[136,152,112,56],base:[8,216,176,32],feet:[192,216,56,32]};
 let atlas=null;
 if(key==='sofa40_1'){
  atlas=document.createElement('canvas');atlas.width=atlas.height=256;
  const t=atlas.getContext('2d');
  for(const [name,[x,y,w,h]] of Object.entries(atlasRegions)){
   t.fillStyle=name==='feet'?'#60402b':name==='pillow'?'#d5b37a':'#397d70';t.fillRect(x,y,w,h);
   for(let j=0;j<h;j+=4)for(let i=0;i<w;i+=4){
    t.fillStyle=(i+j)%8===0?'#ffffff18':'#00000012';t.fillRect(x+i,y+j,2,2);
   }
   t.strokeStyle='#d9c68b';t.lineWidth=2;t.strokeRect(x+3,y+3,w-6,h-6);
  }
 }
 function texturedFace(ps,region,shade){
  const [sx,sy,sw,sh]=atlasRegions[region],a=ps[0],b=ps[1],d=ps[3];
  c.save();c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
  c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);
  c.imageSmoothingEnabled=false;c.drawImage(atlas,sx,sy,sw,sh,0,0,1,1);
  if(shade){c.fillStyle=shade;c.fillRect(0,0,1,1)}c.restore();
  c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.strokeStyle='#254b43';c.lineWidth=.45;c.stroke();
 }
 function fabric(region,x,y,z,w,d,h){
  if(!atlas){soft(x,y,z,w,d,h);return}
  const a=P(x,y,z+h),b=P(x+w,y,z+h),e=P(x+w,y+d,z+h),f=P(x,y+d,z+h),g=P(x+w,y+d,z);
  texturedFace([b,e,g,P(x+w,y,z)],region,'#00000035');
  texturedFace([f,e,g,P(x,y+d,z)],region,'#00000018');
  texturedFace([a,b,e,f],region,'#ffffff12');
 }
 const feet=()=>{for(const y of [1,D-3])for(const x of [1,W-3])box(x,y,0,2,2,5)};
 const soft=(x,y,z,w,d,h)=>box(x,y,z,w,d,h,light,base,deep);
 const cup=(x,y,z)=>{dot(x+1.6,y,z+1.4,.95,gold);box(x-1,y-1,z,2,2,2,cream,cream,honey);dot(x,y,z+2,.86,walnut,.36)};
 const bloom=(x,y,z)=>{for(let i=-1;i<=1;i++){dot(x+i*1.8,y,z+2,1.5,'#74ac71',2);dot(x+i*2,y,z+4-Math.abs(i),1.45,i?base:gold)}};
 if(key==='sofa40_1'){
  // Rounded upholstered geometry built from projected cross sections.
  function cushion(x,y,z,w,d,h,r,colors){
   const ring=(zz,inset)=>{const p=[];const rr=Math.max(.3,r-inset);for(const [cx,cy,start] of [[x+w-r,y+r,-90],[x+w-r,y+d-r,0],[x+r,y+d-r,90],[x+r,y+r,180]])for(let i=0;i<=6;i++){const a=(start+i*15)*Math.PI/180;p.push(P(cx+rr*Math.cos(a),cy+rr*Math.sin(a),zz))}return p};
   const low=ring(z,.65),mid=ring(z+h*.22,0),upper=ring(z+h*.78,0),top=ring(z+h,.65);
   for(const [a,b,col] of [[low,mid,colors[2]],[mid,upper,colors[1]],[upper,top,colors[0]]]){
    const faces=a.map((p,i)=>[p,a[(i+1)%a.length],b[(i+1)%a.length],b[i]]);
    faces.sort((p,q)=>p.reduce((s,v)=>s+v[1],0)-q.reduce((s,v)=>s+v[1],0));
    for(const f of faces){
     poly(f,col,null);
     c.save();c.beginPath();f.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.clip();
     const xs=f.map(p=>p[0]),ys=f.map(p=>p[1]);
     for(let yy=Math.floor(Math.min(...ys)*4);yy<Math.max(...ys)*4;yy++)for(let xx=Math.floor(Math.min(...xs)*4);xx<Math.max(...xs)*4;xx++){
      c.fillStyle=((xx*17+yy*31)%7<3)?'#102f351c':'#e1e4c510';c.fillRect(xx/4,yy/4,.25,.25);
     }c.restore();
    }
   }
   poly(top,colors[0],null);
   c.save();c.beginPath();top.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.clip();
   for(let i=0;i<w;i+=3)for(let j=0;j<d;j+=3)if((i+j)%6===0)poly([P(x+i,y+j,z+h),P(x+i+3,y+j,z+h),P(x+i+3,y+j+3,z+h),P(x+i,y+j+3,z+h)],'#b0c8b53b',null);
   const xs=top.map(p=>p[0]),ys=top.map(p=>p[1]);
   for(let yy=Math.floor(Math.min(...ys)*4);yy<Math.max(...ys)*4;yy++)for(let xx=Math.floor(Math.min(...xs)*4);xx<Math.max(...xs)*4;xx++){
    c.fillStyle=(xx+yy)%2?'#163b4026':'#d5e2ca20';c.fillRect(xx/4,yy/4,.25,.25);
   }
   c.restore();
   c.beginPath();top.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.strokeStyle='#385d5b';c.lineWidth=.42;c.stroke();
  }
  const teal=['#568f8b','#39736f','#284d50'],pale=['#77a6a0','#528681','#365d60'];
  for(const x of [2,W-4])for(const y of [2,D-4]){box(x,y,0,2,2,4,'#dca36a','#a96937','#774324');box(x-.35,y-.35,3,2.7,2.7,1.5,'#efba7c','#bb8047','#86522e')}
  cushion(0,0,4,W,D,4,2,teal);
  if(!back)cushion(1,0,7,W-2,5,15,2,teal);
  for(let i=0;i<3;i++){const w=(W-8)/3,x=4+i*w;cushion(x,5,8,w-.25,D-6,4,1.3,pale);if(!back)cushion(x,3,12,w-.25,4,10,1.5,pale)}
  for(const x of [0,W-4])cushion(x,3,8,4,D-3,8,1.8,teal);
  if(back)cushion(1,D-5,7,W-2,5,15,2,teal);
  return {width,height};
 }
 if(['sofa','chair','bench','pouf'].includes(k)){
  feet();fabric('base',0,0,3,W,D,5);
  if(k==='chair'||k==='sofa'){
   fabric('back',0,0,7,W,4,H-8);
   const count=k==='chair'?1:3,unit=(W-5)/count;
   for(let i=0;i<count;i++){
    const x=2.5+i*unit;
    fabric('back',x,2,8,unit,4,H-8);dot(x+unit/2,6,H-6,.85,gold);
    if(atlas)fabric('seat',x,6,7,unit,D-6,4);else box(x,6,7,unit,D-6,4,cream,light,base);
   }
   for(const x of [0,W-4])fabric(x?'right':'left',x,3,7,4,D-3,9);
   if(atlas)fabric('pillow',5,6,11,7,3,6);else box(5,6,11,7,3,6,cream,cream,honey);dot(8.5,9,14,1.5,base);
   if(count===3)fabric('pillow',W-13,6,11,7,3,6);
   if(back)fabric('back',0,D-3,6,W,3,H-7);
  }else{soft(0,0,7,W,D,4);for(let i=4;i<W;i+=6)dot(i,D/2,11,.7,gold,.4)}
 }else if(k==='bed38'){
  feet();box(0,0,3,W,D,5);box(1,1,8,W-2,D-2,4,cream,cream,honey);
  box(0,0,5,3,D,16);box(3,3,12,8,D-6,3,cream,cream,light);
  soft(12,0,11,W-13,D,3);soft(12,D-2,6,W-13,2,7);
  for(let i=14;i<W-2;i+=5)box(i,0,14,1,D,.3,cream,cream,light);
  box(W-3,0,4,3,D,back?17:7);
 }else if(['table','desk','cabinet','shelf38','radio','aquarium','hearth'].includes(k)){
  if(k==='hearth')box(0,0,0,W,D,3.5,'#ffce92','#bc7757','#894c40');
  else feet();
  let z=({table:12,desk:15,radio:16,aquarium:19})[k]||H-2;
  if(k==='shelf38'){
   box(0,0,3,W,1,z-3);
   for(const x of [0,W-2])box(x,0,3,2,D,z-3);
   for(let i=0;i<4;i++){
    box(0,0,3+i*9,W,D,1.5);
    for(let j=0;j<7;j++)box(2+3*j,2,4.5+i*9,2.7,7,4+(i+j)%4,cream,[base,'#81b7a1',gold,'#bb7b8f'][j%4],wood)
   }
  }else if(k==='table'||k==='desk'){
   for(const x of [1,W-3])for(const y of [1,D-3])box(x,y,2,2,2,z-2);
   box(1,1,z-5,W-2,D-2,4,cream,base,deep);dot(W/2,D-1,z-3,.75,gold)
  }else{
   box(1,1,3,W-2,D-2,z-3,honey,k==='hearth'?'#efaa7c':base,k==='hearth'?'#a55a44':deep);
   if(k==='hearth'){
    for(let j=0;j<7;j++)for(let i=j%2?-3:0;i<30;i+=6){
      const a=1+Math.max(0,i),b=1+Math.min(30,i+6),h=3.5+j*4;
      poly([P(a,D,h),P(b,D,h),P(b,D,h+4),P(a,D,h+4)],(i+j)%3?'#de8d64':'#efad7a','#995339',.27);
    }
    if(!back){
      const arch=(r,z,col)=>{
        const path=[P(16-r,D,z),P(16+r,D,z)];
        for(let i=0;i<=24;i++)path.push(P(16+r*Math.cos(i*Math.PI/24),D,15+r*Math.sin(i*Math.PI/24)));
        poly(path,col,'#723e36',.38);
      };
      arch(12,3.5,'#ffcb8a');arch(10.6,4,'#783830');arch(10,4.6,'#301b2c');
      for(let i=1;i<12;i++){
        const a=i*Math.PI/12;
        c.beginPath();c.moveTo(...P(16+10.6*Math.cos(a),D,15+10.6*Math.sin(a)));
        c.lineTo(...P(16+12*Math.cos(a),D,15+12*Math.sin(a)));c.strokeStyle='#92503e';c.stroke();
      }
      for(let i=0;i<3;i++)poly([P(8+i,D,5+i),P(24-i,D,5+i),P(23-i,D,6+i),P(9+i,D,6+i)],i===1?'#a34826':'#643323');
      dot(W/2,D,29,1.35,gold);
    }
   }else if(k==='cabinet'){
    for(let j=0;j<3;j++){box(2,D-1,4+j*5.5,W-4,1,5,cream,light,base);dot(W/2,D,6+j*5.5,1,gold)}
   }else if(k==='radio'){
    for(let i=3;i<11;i+=2)box(i,D-1,5,1,.5,8,honey,walnut,wood);
    dot(15,D,10,2.6,cream);dot(15,D,10,1,gold)
   }else{
    box(2,2,5,W-4,D-3,z-7,'#ccffff','#69cfdb','#5493ab');
    for(let i=0;i<3;i++){dot(6+i*7,D,9+i%2*3,2,'#ff9840',1.25);dot(7+i*7,D,9+i%2*3,.4,dark)}
   }
  }
  if(back&&k!=='table'&&k!=='hearth')box(1,D-2,3,W-2,2,z-3);
  box(0,0,z-1,W,D,2,cream,honey,wood);
  if(!occupied&&(k==='desk'||k==='table')){cup(W*.7,D*.6,z+1);box(4,4,z+1,7,5,1,light,base,deep)}
 }else if(k==='clock'){
  box(1,1,0,W-2,D-2,H-6);box(0,0,0,W,D,3);box(5,D-2,11,1,1,14);dot(6,D,10,3,gold);
  dot(6,5,31,7,base);dot(6,5,31,5.7,cream);box(6,5,31,.6,.5,4);box(3,5,31,3,.5,.6)
 }else if(k==='tent'){
  box(0,0,0,W,D,13);const tip=P(W/2,D,23);
  poly([P(0,D,13),tip,P(W,D,13)],light);poly([tip,P(W/2,0,23),P(W,0,13),P(W,D,13)],base);
  dot(W/2,D,6,5,deep,6);soft(5,D-5,0,13,5,2)
 }else if(k==='lamp38'||k==='lantern'){
  dot(5,5,2,5,honey,2);box(4,4,2,2,2,H-7);
  box(0,0,H-12,10,10,8,cream,gold,honey);dot(5,5,H-3,1.5,gold);glow(5,5,H-8,9)
 }else if(['plant','bouquet','flowers','cactus'].includes(k)){
  const m=W/2;soft(m-3,m-3,0,6,6,6);box(m-4,m-4,6,8,8,2,cream,honey,wood);
  if(k==='plant'||k==='cactus'){
   box(m-1,m-1,8,2,2,H-12,light,'#658f60','#34775b');
   for(let j=-2;j<=2;j++)dot(m+j*2,m,H-7-Math.abs(j)*3,2.4,j%2?'#87c36f':'#41956e',4.5)
  }else bloom(m,m,8)
 }else if(k==='globe'){box(0,0,0,9,9,3);dot(4,4,8,5,'#9cdce3');dot(3,4,10,1.5,cream)}
 else if(k==='gems'){for(let j=0;j<3;j++)box(j*3,2,0,3,4,[7,11,5][j],cream,['#a990eb','#49d2e3','#8be9b5'][j],deep)}
 else if(k==='books'){for(let i=0;i<3;i++)box(i%2,0,i*2,12,9,2,[base,honey,light][i],cream,deep)}
 else if(k==='cake'){soft(0,0,0,10,10,6);box(0,0,6,10,10,1,cream,cream,honey);dot(5,5,9,2,'#ff5579')}
 else if(k==='presents'){soft(0,0,0,10,10,9);box(4,0,0,2,10,10,gold,gold,honey);box(10,4,0,7,7,6,cream,'#77c5ac',deep)}
 return {width,height};
}
