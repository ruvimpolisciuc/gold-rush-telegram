// Original modular pixel-art elf and 101 pick models. Two compact shared
// texture atlases; all movement is a local canvas rig, never a server timer.
export const ELF_ATLAS4950={w:64,h:72,parts:9,tiers:10};
export const PICK_ATLAS4950={w:64,h:80,cols:10,levels:101};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),levelOf=n=>clamp(Math.floor(Number(n)||0),0,100);
const palettes=[
 ['#736545','#c39b5c','#8a6b43'],['#916740','#d6bb83','#754834'],['#a66b45','#efad74','#683824'],
 ['#727b85','#c6d2cb','#424b52'],['#58756b','#b4b293','#303f39'],['#355c47','#82c395','#254837'],
 ['#83662f','#f8cf78','#50432b'],['#34313f','#a5a3c4','#26222c'],['#365870','#96ccea','#263847'],
 ['#684c79','#ffe0a0','#3d304d']
];
export function elfLook4950(level){level=levelOf(level);const tier=Math.max(0,Math.floor((level-1)/10)),variant=level?(level-1)%10:0;
 return {level,tier,variant,features:level?variant+1:0,cloak:tier>=4||tier===3&&variant>=7,pack:tier>=1||variant>=5,palette:palettes[tier]};
}
export function pickTile4950(level){const n=levelOf(level);return {x:n%10*64,y:Math.floor(n/10)*80,w:64,h:80}}
let art={elf:null,pick:null},loading;
function readImage(file){
 if(typeof Image==='undefined')return Promise.resolve(null);
 return new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>resolve(null);i.src=new URL('./assets/'+file,import.meta.url).href});
}
export function loadElfArt4950(){
 if(!loading)loading=Promise.all([readImage('elf-outfits-4950.webp'),readImage('elf-picks-4950.webp')]).then(([elf,pick])=>{if(elf)art.elf=elf;if(pick)art.pick=pick;return !!(art.elf&&art.pick)});
 return loading;
}
// Useful for deterministic asset verification in a serverless test harness.
export function installElfArt4950(elf,pick){art={elf,pick};}
const partWH=[[64,63],[64,41],[52,66],[25,46],[30,39],[29,45],[29,48],[42,45],[57,58]];
function part(c,tier,i,x,y,w,h){
 const [sw,sh]=partWH[i];
 c.drawImage(art.elf,i*64+Math.floor((64-sw)/2),tier*72+Math.floor((72-sh)/2),sw,sh,x,y,w,h);
}
const rect=(c,x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
const angle=d=>d*Math.PI/180;
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t));
export function drawPickAsset4950(c,level,x,y,scale=1,rotation=0,{grip=false}={}){
 if(!art.pick)return false;
 const a=pickTile4950(level);c.save();c.translate(x,y);c.rotate(rotation);c.scale(scale,scale);
 // All shafts have the same grip pivot. No pick changes size or floats away.
 c.drawImage(art.pick,a.x,a.y,a.w,a.h,-32,grip?-61:-40,64,80);c.restore();return true;
}
export function elfIdlePose4950(dir=-1){return {mode:'rest',dir,elapsed:0,lean:0,lift:0,mood:'calm',right:-12,left:12,elbowL:0,elbowR:0,dust:0};}
function toolAngle(p){
 if(p.mode!=='mine')return .12;
 const q=(p.elapsed%1250)/1250;
 if(q<.35)return .12+1.05*smooth(q/.35);
 if(q<.56)return 1.17-3.20*smooth((q-.35)/.21);
 if(q<.67)return -2.03;
 return -2.03+2.15*smooth((q-.67)/.33);
}
// Grounded, jointed human anatomy. Each joint rotates about its anatomical
// attachment, carrying the current clothing and pickaxe along with it.
export function drawElf4950(c,level,pick,x,y,scale=1,pose=elfIdlePose4950(),now=0){
 if(!art.elf||!art.pick)return false;
 const look=elfLook4950(level),{tier,features,cloak,pack,palette:[cloth,trim,dark]}=look;
 const move=pose.mode==='walk',mine=pose.mode==='mine',loading=pose.mode==='load',rest=pose.mode==='rest';
 const phase=move?Math.sin(pose.elapsed*Math.PI*2/520):0,settle=mine?Math.sin(pose.elapsed*Math.PI/1250):0;
 c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));c.scale(scale*(pose.dir===1?-1:1),scale);
 const bob=move?Math.abs(phase)*1.7:mine?Math.max(0,settle)*.6:loading?-2*Math.abs(Math.sin(pose.elapsed*.006)):Math.sin(now/700)*.22;
 c.fillStyle='#110c0a52';c.beginPath();c.ellipse(0,1,15,2.3,0,0,Math.PI*2);c.fill();
 function leg(x,step,far){
  c.save();if(far)c.globalAlpha=.76;
  const a=move?angle(step*28):angle(far?-4:4),bend=move?angle(Math.max(0,step)*-24):0;
  // Keep boot sole above the floor even at full stride.
  const hip=-27-Math.max(0,Math.sin(a)*2),end=hip+13*Math.cos(a)+15*Math.cos(a+bend),raise=Math.max(0,end);
  c.translate(x,hip-raise);c.rotate(a);part(c,tier,5,-6,-2,12,15);
  if(features>=6)rect(c,-5,8,6,2,trim);
  c.translate(0,13);c.rotate(bend);part(c,tier,6,-8,-1,14,16);
  if(features>=8)rect(c,-6,6,10,1,trim);
  c.restore();
 }
 leg(-6,-phase,true);leg(7,phase,false);
 c.save();c.translate(0,-26-bob);c.rotate(angle(clamp(pose.lean||0,-7,7))*(pose.dir===1?-1:1));c.translate(0,26);
 const farArmAngle=mine?angle(28+12*Math.sin(pose.elapsed*Math.PI/625)):angle(move?-phase*24:13);
 function arm(sx,rot,bend,withTool,far){
  c.save();if(far)c.globalAlpha=.82;
  c.translate(sx,-48);c.rotate(rot);
  part(c,tier,3,-5,-3,11,17);
  if(features>=3)rect(c,-5,1,11,3,dark);
  if(features>=4)rect(c,-5,1,11,1,trim);
  c.translate(0,12);c.rotate(bend);
  if(withTool){
   // Keep the tool outside the torso; hand grips the precise shaft pivot.
   drawPickAsset4950(c,pick,-3,12,.48,toolAngle(pose)-rot-bend,{grip:true});
  }
  part(c,tier,4,-7,-2,14,16);
  if(loading&&!far&&Math.sin(pose.elapsed*.009)>-.35){rect(c,-9,10,6,4,'#584537');rect(c,-8,9,4,3,'#b59a70');rect(c,-6,9,2,1,'#f1d59d')}
  if(features>=5){rect(c,-5,7,8,3,dark);rect(c,-5,7,8,1,trim)}
  c.restore();
 }
 arm(11,-farArmAngle,angle(12),false,true);
 if(pack)part(c,tier,7,8,-46,18,23);
 if(loading)drawPickAsset4950(c,pick,13,-39,.40,-.48,{grip:true});
 part(c,tier,2,cloak?-15:-13,-53,cloak?32:28,34);
 if(features>=1){rect(c,6,-34,3,3,dark);rect(c,7,-33,1,1,trim)}
 if(features>=2){rect(c,-6,-50,7,2,cloth);rect(c,-6,-50,7,1,trim)}
 if(features>=7)for(let i=0;i<3;i++)rect(c,4+i*2,-39,1,2,trim);
 if(features>=9){rect(c,-10,-23,3,2,trim);rect(c,8,-23,3,2,trim)}
 if(features>=10){rect(c,6,-42,4,4,dark);rect(c,7,-41,2,2,trim)}
 const nearAngle=mine?angle(-pose.right):loading?angle(25+65*smooth((Math.sin(pose.elapsed*.009)+1)/2)):angle(move?phase*12+42:43);
 arm(-10,nearAngle,angle(mine?Math.max(-28,-pose.elbowR||0):-10),!loading,false);
 const tilt=mine?Math.sin(pose.elapsed*.005)*1.5:pose.mode==='scan'?Math.sin(pose.elapsed*.002)*2:0;
 c.save();c.translate(0,-51);c.rotate(angle(tilt));c.translate(0,51);
 part(c,0,0,-17,-80,34,34);
 part(c,tier,1,-20,-86,39,25);
 if(features>=2){rect(c,7,-70,9,2,trim);rect(c,11,-71,3,1,trim)}
 if(features>=6){rect(c,12,-73,3,3,dark);rect(c,13,-72,1,1,trim)}
 // Occasional blink is drawn over the two eyes rather than replacing the face.
 if(now>0&&now%4300<100){rect(c,-10,-65,4,1,'#69402b');rect(c,-4,-65,5,1,'#69402b')}
 c.restore();
 // Lantern and the rare tool have a tiny handful of pixel glints, no heavy filters.
 if(now>0){const light=.5+.5*Math.sin(now/700);c.globalAlpha=.26+light*.2;rect(c,-13,-80,3,2,'#fff6c2');c.globalAlpha=1}
 if(pick>=81&&now>0){for(let k=0;k<(pick>=91?4:2);k++){const a=now*.002+k*2.4,r=5+k*2;c.globalAlpha=.3+.45*Math.abs(Math.sin(a));rect(c,-15+Math.cos(a)*r,-47+Math.sin(a)*r,1,1,pick>=91?'#fff1ad':'#a9dcff')}c.globalAlpha=1}
 c.restore();c.restore();return true;
}
const canvasStamp=new WeakMap();
export function paintElfCanvas4950(canvas,level,pick,pose=elfIdlePose4950(),now=0){
 if(!canvas)return false;
 const stamp=[level,pick,pose.mode,pose.dir,pose.elapsed,now?Math.floor(now/33):0].join(':');
 if(canvasStamp.get(canvas)===stamp)return true;
 const c=canvas.getContext('2d');
 if(!art.elf||!art.pick)return false;
 c.clearRect(0,0,canvas.width,canvas.height);c.imageSmoothingEnabled=false;
 const s=Math.min(canvas.width/128,canvas.height/108);
 const drawn=drawElf4950(c,level,pick,canvas.width/2,canvas.height-3,s,pose,now);
 if(drawn)canvasStamp.set(canvas,stamp);return drawn;
}
export function createElfCanvas4950(level,pick,{dir=-1}={}){
 const c=document.createElement('canvas');c.width=192;c.height=162;c.className='elfSprite4950';c.setAttribute('aria-hidden','true');
 const pose=elfIdlePose4950(dir);
 if(!paintElfCanvas4950(c,level,pick,pose,0))loadElfArt4950().then(ok=>{if(ok)paintElfCanvas4950(c,level,pick,pose,0)});
 return c;
}
