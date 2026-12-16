import {spriteCell4918,spriteMeta4918} from './furniture-meta4918.js?v=4918-release1';
// True 3D furniture, rendered offline in all four directions. Static images are served
// by GitHub Pages; neither the worker nor the phone has to render a 3D scene.
let sheet4917=null;
const tinted4917=new Map();
export const furnitureReady4916=typeof Image!=='undefined'?new Promise(resolve=>{
 const image=new Image();
 image.onload=()=>{sheet4917=image;resolve(true)};
 image.onerror=()=>resolve(false);
 image.src=new URL('./assets/furniture/room3d-1-4918.webp',import.meta.url).href;
}):Promise.resolve(false);
function tint4917(kind,turn,tone,row,w,h){
 const key=kind+':'+turn+':'+tone;
 if(tinted4917.has(key))return tinted4917.get(key);
 const tile=document.createElement('canvas');tile.width=w;tile.height=h;
 const c=tile.getContext('2d');
 c.drawImage(sheet4917,turn*spriteCell4918+Math.floor((spriteCell4918-w)/2),row*spriteCell4918+spriteCell4918-2-h,w,h,0,0,w,h);
 const data=c.getImageData(0,0,w,h),d=data.data;
 const pal=({0:[1.13,.54,.62],2:[.69,.69,1.15],3:[1.28,.91,.39]})[tone];
 const wood=({0:[1.12,.83,.83],2:[.78,.78,1.05],3:[1.1,1.03,.77]})[tone];
 for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;
   const r=d[i],g=d[i+1],b=d[i+2],ch=Math.max(r,g,b)-Math.min(r,g,b);
   if(b>r*1.14&&g>r*1.15&&ch>25){
     const l=.299*r+.587*g+.114*b;
     for(let j=0;j<3;j++)d[i+j]=l*pal[j]+(pal[j]>1?23:5);
   }else if(['table','desk','cabinet','radio','clock'].includes(kind)&&r>g*1.17&&g>b*1.14&&ch>30){
     for(let j=0;j<3;j++)d[i+j]*=wood[j];
   }
 }
 c.putImageData(data,0,0);
 if(tinted4917.size>=96)tinted4917.delete(tinted4917.keys().next().value);
 tinted4917.set(key,tile);return tile;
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
// The room floor uses the same .38 slope as the orthographic sprite camera.
// Transform projected footpoints into two perpendicular floor axes to test real footprints.
const slope4918=.38, grid4918=6;
const toGrid4918=(x,y)=>({u:(x+(y-82)/slope4918)/2,v:((y-82)/slope4918-x)/2});
const toScreen4918=(u,v)=>({x:u-v,y:82+(u+v)*slope4918});
export function footprint4918(key,items,pos,turn=0){
 const model=model41(key,items[key]);if(!model||!pos||pos.shelf!==undefined||items[key]?.group==='pet38'||items[key]?.group==='rug')return null;
 const [w,d,h]=model,wu=turn%2?d:w,wv=turn%2?w:d;
 const center=toGrid4918(pos.x,pos.y-(wu+wv)*slope4918/2);
 return {...center,wu,wv,x:pos.x,y:pos.y,r:(w+d)/2,h};
}
export const overlap4918=(a,b)=>!!a&&!!b&&Math.abs(a.u-b.u)<(a.wu+b.wu)/2+1&&Math.abs(a.v-b.v)<(a.wv+b.wv)/2+1;
function fits4918(f){
 if(!f)return false;
 for(const du of [-f.wu/2,f.wu/2])for(const dv of [-f.wv/2,f.wv/2]){
   const {x,y}=toScreen4918(f.u+du,f.v+dv),d=Math.abs(x-128);
   if(x<5||x>251||y<86+d*slope4918||y>247-Math.max(0,d-49)*.60)return false;
 }
 return true;
}
const candidateFloor4918=[];
for(let u=0;u<370;u+=grid4918)for(let v=-130;v<250;v+=grid4918){
 const p=toScreen4918(u,v);
 if(p.x>=10&&p.x<=246&&p.y>=90&&p.y<=247)candidateFloor4918.push(p);
}
export function snapPlacement4918(key,items,goal,occupied,turn=0,maxDistance=Infinity,allowExact=false,visualPenalty=false){
 if(!footprint4918(key,items,goal,turn))return {x:goal.x,y:goal.y};
 let result=null,best=Infinity;
 const check=(p)=>{
  const dist=(p.x-goal.x)**2+(p.y-goal.y)**2;
  if(dist>maxDistance**2||dist>=best)return;
  const f=footprint4918(key,items,p,turn);
  if(!fits4918(f)||occupied.some(a=>overlap4918(f,a)))return;
  let score=dist;
  if(visualPenalty)for(const a of occupied){
   const dx=f.r+a.r-Math.abs(f.x-a.x),dy=(f.y>a.y?f.h:a.h)-Math.abs(f.y-a.y);
   if(dx>0&&dy>0)score+=dx*dy*1.9;
  }
  if(score<best){best=score;result={x:Math.round(p.x),y:Math.round(p.y)}}
 };
 if(allowExact){check(goal);if(result)return result}
 for(const p of candidateFloor4918)check(p);
 return result;
}
export function plan41(keys,items,positions,turns={}){
 const out={},taken=[];
 const list=keys.filter(k=>model41(k,items[k])&&positions[k]?.shelf===undefined);
 list.sort((a,b)=>Number(!!positions[b])-Number(!!positions[a])||model41(b,items[b])[2]-model41(a,items[a])[2]||a.localeCompare(b));
 for(const k of list){
  const [w,d,h,x,y]=model41(k,items[k]),r=(w+d)/2,goal=positions[k]||{x,y};
  const point=snapPlacement4918(k,items,goal,taken,turns[k]||0,Infinity,!!positions[k],!positions[k]);
  // A very full room can have no empty cell. Preserve the saved item rather than silently removing it.
  out[k]={...(point||{x:Math.max(r+5,Math.min(251-r,goal.x)),y:Math.max(104+Math.abs(goal.x-128)*.38,Math.min(238,goal.y))}),r,h};
  const f=footprint4918(k,items,out[k],turns[k]||0);
  if(f)taken.push(f);
 }
 return out;
}
export function paint41(canvas,key,v,turn=0,occupied=false){
 const k=v?.kind||v?.group||key,model=model41(key,v);
 const [W,D,H]=model||([k==='rug'?70:33,k==='rug'?30:9,k==='rug'?1:26]);
 const width=W+D+2,height=H+.38*(W+D)+2;
 canvas.width=Math.ceil(width*4);canvas.height=Math.ceil(height*4);
 const c=canvas.getContext('2d'),m=spriteMeta4918[k];
 if(!m)return {width,height};
 const tone=v?.tone??({chairWine:0,chairSky:1,chairHoney:3,rugBlue:1,rugPine:1,rugLilac:2}[key]??1);
 if(!sheet4917)return {width,height};
 const [row,w,h]=m,scale=Math.min(canvas.width/w,canvas.height/h),dw=w*scale,dh=h*scale;
 c.imageSmoothingEnabled=true;
 turn=((turn%4)+4)%4;
 if(tone!==1&&[0,2,3].includes(tone)&&typeof document!=='undefined'){
   c.drawImage(tint4917(k,turn,tone,row,w,h),(canvas.width-dw)/2,canvas.height-dh,dw,dh);
 }else{
   c.drawImage(sheet4917,turn*spriteCell4918+Math.floor((spriteCell4918-w)/2),row*spriteCell4918+spriteCell4918-2-h,w,h,(canvas.width-dw)/2,canvas.height-dh,dw,dh);
 }
 return {width,height};
}

export function fireBounds4917(width,height,turn){const [,w,h]=spriteMeta4918.hearth,scale=Math.min(width/w,height/h),dw=w*scale,dh=h*scale,x=(width-dw)/2,y=height-dh;const p=turn===1?[[.45,.58],[.78,.46],[.45,.82]]:[[.24,.47],[.56,.58],[.24,.73]];return p.map(([a,b])=>[x+a*dw,y+b*dh]);}
