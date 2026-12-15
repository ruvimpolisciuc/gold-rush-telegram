// Approved textile and furniture-reference swatches. No generated checkerboard atlas.
let materials4916=null;
const tinted4916=new Map();
export const furnitureReady4916=typeof Image==='undefined'?Promise.resolve(false):new Promise(resolve=>{
 const image=new Image();
 image.onload=()=>{materials4916=image;resolve(true)};
 image.onerror=()=>resolve(false);
 image.src=new URL('./assets/furniture/materials-4916.webp',import.meta.url).href;
});
function material4916(index,color){
 if(!materials4916||typeof document==='undefined')return null;
 const id=index+':'+color;if(tinted4916.has(id))return tinted4916.get(id);
 const tile=document.createElement('canvas');tile.width=tile.height=64;
 const c=tile.getContext('2d');c.drawImage(materials4916,index*64,0,64,64,0,0,64,64);
 if(color){
   // Keep the photographed weave and grain, adapting to the existing furniture colour variants.
   const pixels=c.getImageData(0,0,64,64),d=pixels.data,hex=color.slice(1);
   const rgb=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16));
   let mean=0;for(let i=0;i<d.length;i+=4)mean+=(d[i]*.299+d[i+1]*.587+d[i+2]*.114);
   mean/=4096;
   for(let i=0;i<d.length;i+=4){const l=(d[i]*.299+d[i+1]*.587+d[i+2]*.114-mean)*.83;
     for(let n=0;n<3;n++)d[i+n]=Math.max(0,Math.min(255,rgb[n]+l))}
   c.putImageData(pixels,0,0);
 }
 tinted4916.set(id,tile);return tile;
}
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
  out[k]=choice||{x:Math.max(25,Math.min(231,goal.x)),y:Math.max(112,Math.min(220,goal.y)),r,h};taken.push(out[k]);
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
  const faces=[[b,e,g,P(x+w,y,z)],[f,e,g,P(x,y+d,z)],[a,b,e,f]];
  const palette=[side,front,top];
  for(let i=0;i<3;i++){
    const color=palette[i];
    poly(faces[i],color);
    if([wood,honey,walnut,'#a67a53','#755033','#523923','#b68b60'].includes(color)&&materials4916){
      texturedFace(faces[i],material4916(5,color),null,dark);
    }
  }
  c.strokeStyle='#fff9cc90';c.lineWidth=.45;c.beginPath();c.moveTo(...f);c.lineTo(...e);c.stroke();
 }
 function dot(x,y,z,r,col,ry=r){
  const [a,b]=P(x,y,z);c.beginPath();c.ellipse(a,b,r,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();c.strokeStyle=dark;c.lineWidth=.38;c.stroke()
 }
 function glow(x,y,z,r){
  const [a,b]=P(x,y,z),g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'#fffabcab');g.addColorStop(1,'#fff17600');c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2)
 }
 // Every visible face uses the same projected geometry, including rotation.
 const atlas=materials4916;
 function texturedFace(ps,tile,shade,stroke=deep){
  if(!tile)return;
  const a=ps[0],b=ps[1],d=ps[3];
  c.save();c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
  c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);
  c.imageSmoothingEnabled=false;c.drawImage(tile,0,0,1,1);
  if(shade){c.fillStyle=shade;c.fillRect(0,0,1,1)}c.restore();
  c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.strokeStyle=stroke;c.lineWidth=.45;c.stroke();
 }
 function fabric(region,x,y,z,w,d,h){
  const pattern=k==='bed38'||k==='chair'||k==='pouf'?1:v.tone===3?4:0;
  const tile=material4916(region==='pillow'?2:pattern,region==='pillow'?cream:base);
  if(!tile){box(x,y,z,w,d,h,light,base,deep);return}
  const a=P(x,y,z+h),b=P(x+w,y,z+h),e=P(x+w,y+d,z+h),f=P(x,y+d,z+h),g=P(x+w,y+d,z);
  texturedFace([b,e,g,P(x+w,y,z)],tile,'#00000035');
  texturedFace([f,e,g,P(x,y+d,z)],tile,'#00000018');
  texturedFace([a,b,e,f],tile,'#ffffff12');
 }
 const feet=()=>{for(const y of [1,D-3])for(const x of [1,W-3])box(x,y,0,2,2,5)};
 const soft=(x,y,z,w,d,h)=>box(x,y,z,w,d,h,light,base,deep);
 const cup=(x,y,z)=>{dot(x+1.6,y,z+1.4,.95,gold);box(x-1,y-1,z,2,2,2,cream,cream,honey);dot(x,y,z+2,.86,walnut,.36)};
 const bloom=(x,y,z)=>{for(let i=-1;i<=1;i++){dot(x+i*1.8,y,z+2,1.5,'#74ac71',2);dot(x+i*2,y,z+4-Math.abs(i),1.45,i?base:gold)}};
 if(['sofa','chair','bench','pouf'].includes(k)){
  feet();box(0,0,3,W,D,3,'#a67a53','#755033','#523923');fabric('base',0,0,6,W,D,2);
  if(k==='chair'||k==='sofa'){
   fabric('back',0,0,8,W,4,H-8);
   const count=k==='chair'?1:3,unit=(W-5)/count;
   for(let i=0;i<count;i++){
    const x=2.5+i*unit;
    fabric('back',x,2,8,unit,4,H-8);dot(x+unit/2,6,H-6,.85,gold);
    if(atlas)fabric('seat',x+.3,6,8,unit-.6,D-6,4);else box(x,6,7,unit,D-6,4,cream,light,base);
   }
   for(const x of [0,W-4])fabric(x?'right':'left',x,3,7,4,D-3,9);
   if(atlas)fabric('pillow',5,6,11,7,3,6);else box(5,6,11,7,3,6,cream,cream,honey);dot(8.5,9,14,1.5,base);
   if(count===3)fabric('pillow',W-13,6,11,7,3,6);
   if(back)fabric('back',0,D-3,6,W,3,H-7);
  }else{fabric('seat',0,0,8,W,D,4);for(let i=4;i<W;i+=6)dot(i,D/2,11,.7,gold,.4)}
 }else if(k==='bed38'){
  feet();box(0,0,3,W,D,5);box(1,1,8,W-2,D-2,4,cream,cream,honey);
  box(0,0,5,3,D,16);box(3,3,12,8,D-6,3,cream,cream,light);
  fabric('seat',12,0,11,W-13,D,3);fabric('seat',12,D-2,6,W-13,2,7);box(3,2,12,7,(D-5)/2,3,cream,cream,honey);box(3,D/2+1,12,7,(D-5)/2,3,cream,cream,honey);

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
   box(1,1,z-5,W-2,D-2,3,'#b68b60','#755033','#523923');dot(W/2,D-1,z-3,.75,gold)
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
