// Complete hand-drawn elf poses: no detached or rotating limbs.
// Frames, tool art and clothing grades are local and share compact atlases.
export const ELF_ATLAS4950={w:128,h:120,cols:8,frames:16,tiers:10,floor:117};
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
 if(!loading)loading=Promise.all([readImage('elf-frames-4952.webp'),readImage('elf-picks-4950.webp')]).then(([elf,pick])=>{if(elf)art.elf=elf;if(pick)art.pick=pick;return !!(art.elf&&art.pick)});
 return loading;
}
// Useful for deterministic asset verification in a serverless test harness.
export function installElfArt4950(elf,pick){art={elf,pick};}
export function drawPickAsset4950(c,level,x,y,scale=1,rotation=0,{grip=false}={}){
 if(!art.pick)return false;
 const a=pickTile4950(level);c.save();c.translate(x,y);c.rotate(rotation);c.scale(scale,scale);
 // All shafts have the same grip pivot. No pick changes size or floats away.
 c.drawImage(art.pick,a.x,a.y,a.w,a.h,-32,grip?-61:-40,64,80);c.restore();return true;
}
export function elfIdlePose4950(dir=-1){return {mode:'rest',dir,elapsed:0,lean:0,lift:0,mood:'calm',right:-12,left:12,elbowL:0,elbowR:0,dust:0};}
// Each pose is a complete sprite. The guide points were measured from the
// actual art, including the existing two-handed rod, not estimated from joints.
const FRAME_META4951=[{"vest":[71.1,69.7],"hand":[51.6,78.7],"pin":[68,68]},{"vest":[71.8,68.8],"hand":[52.0,77.5],"pin":[71,66]},{"vest":[64.07,68.47],"hand":[82.47,74.73],"pin":[68,69]},{"vest":[63.93,68.47],"hand":[81.8,74.87],"pin":[67,66]},{"vest":[74.1,68.9],"tip":[43.5,59.9],"base":[63.9,88.7],"pin":[72,66]},{"vest":[70.6,68.8],"tip":[46.6,44.5],"base":[35.5,68.5],"pin":[67,73]},{"vest":[72.3,72.0],"tip":[71.1,29.1],"base":[44.1,46.2],"pin":[73,65]},{"vest":[77.8,70.5],"tip":[32.2,102.3],"base":[57.4,82.8],"pin":[77,66]},{"vest":[59.7,80.8],"pin":[60,81]},{"vest":[78.4,78.8],"pin":[73,81]},{"vest":[72.0,67.0],"pin":[71,65]},{"vest":[60.9,67.9],"pin":[62,73]},{"vest":[63.93,68.33],"hand":[81.53,74.6],"pin":[68,68]},{"vest":[64.8,68.33],"hand":[79.33,77.4],"pin":[68,67]},{"vest":[71.6,65.8],"pin":[70,63]},{"vest":[74.1,65.1],"pin":[71,65]}];
export function elfFrame4951(pose){
 const t=Math.max(0,Number(pose.elapsed)||0);
 if(pose.mode==='walk'){
  const phase=Number.isFinite(pose.walkDistance)?Math.floor(Math.max(0,pose.walkDistance)/5):Math.floor(t/125);
  return [2,3,12,13][phase%4];
 }
 if(pose.mode==='mine'){
  const p=(t%1250)/1250;
  return p<.15?4:p<.34?5:p<.56?6:p<.73?7:4;
 }
 if(pose.mode==='load'){
  // The last phase extends both hands toward the cart before returning to idle.
  return t<240?8:t<510?9:t<930?10:t<1300?11:14;
 }
 // Full-body poses: crouch, lift a stone, inspect it, look around,
 // and salute / check the lamp. Each frame has the same planted boot line.
 if(pose.mode==='gather'){const p=t%2100;return p<240?14:p<670?8:p<1120?9:p<1650?10:14;}
 if(pose.mode==='inspect'){const p=t%2100;return p<300?14:p<1050?10:p<1550?15:14;}
 if(pose.mode==='salute'){const p=t%1800;return p<260?14:p<1250?15:14;}
 if(pose.mode==='scan'){const p=t%3200;return p<650?14:p<1600?15:p<2300?14:0;}
 return t%2800<1450?0:1;
}
export function elfFrameGeometry4951(level,pose){
 const look=elfLook4950(level),frame=elfFrame4951(pose),index=look.tier*16+frame;
 // The new walk frames explicitly face RIGHT (nose and boot toes). Mirror
 // exactly once for leftward travel; the two-handed swing is toward the left.
 const flip=pose.mode==='mine'?pose.dir===1:pose.dir!==1;
 return {frame,look,flip,sx:(index%8)*128,sy:Math.floor(index/8)*120,...FRAME_META4951[frame]};
}
function drawHeadOnRod(c,pick,tip,base){
 const a=pickTile4950(pick),dx=tip[0]-base[0],dy=tip[1]-base[1],length=Math.hypot(dx,dy)||1;
 // Preserve the original two closed fists and shaft underneath the blade.
 // Put the metal socket exactly on the illustrated tip of the shaft.
 const impact=dy>0,k=impact?.45:.53,rot=Math.atan2(dx,-dy);
 c.save();c.translate(tip[0]-dx/length*1.1,tip[1]-dy/length*1.1);c.rotate(rot);c.scale(k,k);
 c.drawImage(art.pick,a.x,a.y,64,26,-32,-12,64,26);c.restore();
}
export function drawElf4950(c,level,pick,x,y,scale=1,pose=elfIdlePose4950(),now=0){
 if(!art.elf||!art.pick)return false;
 const f=elfFrameGeometry4951(level,pose);
 c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));
 c.scale(scale*(f.flip?-1:1),scale);c.translate(-64,-117);
 // Stable floor and hip anchor. Tool is behind the closed fist while walking
 // and resting, so neither the arm nor the far hand can vanish behind it.
 if(f.hand)drawPickAsset4950(c,pick,f.hand[0],f.hand[1],.54,pose.mode==='walk'?.34:-.46,{grip:true});
 // When both hands are occupied, set the equipped tool down beside the boots
 // rather than making it disappear. The shaft rests on the same floor.
 else if(!f.tip)drawPickAsset4950(c,pick,102,95,.50,.12);
 c.drawImage(art.elf,f.sx,f.sy,128,120,0,0,128,120);
 if(f.tip)drawHeadOnRod(c,pick,f.tip,f.base);
 // Small rank-specific embroidered pin, measured on cloth, not added to skin.
 if(f.pin&&f.look.features){
  const [px,py]=f.pin,feature=f.look.features;
  c.fillStyle=f.look.palette[2];c.fillRect(px,py,2,2);
  c.fillStyle=f.look.palette[1];c.fillRect(px,py,1,1);
  if(feature>=4)c.fillRect(px+1,py+1,1,1);
  if(feature>=7)c.fillRect(px-1,py,1,1);
  if(feature>=9){c.fillStyle='#ffedb8';c.fillRect(px,py-1,1,1)}
 }
 // Small sparks only on the actual equipped blade, synchronized with impact.
 if(f.tip&&pick>=61&&now>0&&pose.dust>0){
  const [px,py]=f.tip,n=pick>=91?4:pick>=81?3:2;
  for(let i=0;i<n;i++){const p=(now*.002+i*.38)%1,a=i*2.4+now*.0005;
   c.globalAlpha=(1-p)*pose.dust;c.fillStyle=pick>=91?'#ffe7a2':pick>=81?'#aff0ff':'#fff3bf';
   c.fillRect(Math.round(px+Math.cos(a)*p*12),Math.round(py+Math.sin(a)*p*8),1,1)}
  c.globalAlpha=1;
 }
 c.restore();return true;
}
const canvasStamp=new WeakMap();
export function paintElfCanvas4950(canvas,level,pick,pose=elfIdlePose4950(),now=0){
 if(!canvas)return false;
 const stamp=[level,pick,pose.mode,pose.dir,elfFrame4951(pose),pick>=61&&pose.dust>0?Math.floor(now/80):0].join(':');
 if(canvasStamp.get(canvas)===stamp)return true;
 const c=canvas.getContext('2d');
 if(!art.elf||!art.pick)return false;
 c.clearRect(0,0,canvas.width,canvas.height);c.imageSmoothingEnabled=false;
 const s=Math.min(canvas.width/128,canvas.height/120);
 const drawn=drawElf4950(c,level,pick,canvas.width/2,canvas.height-1,s,pose,now);
 if(drawn)canvasStamp.set(canvas,stamp);return drawn;
}
export function createElfCanvas4950(level,pick,{dir=-1}={}){
 const c=document.createElement('canvas');c.width=192;c.height=162;c.className='elfSprite4950';c.setAttribute('aria-hidden','true');
 const pose=elfIdlePose4950(dir);
 if(!paintElfCanvas4950(c,level,pick,pose,0))loadElfArt4950().then(ok=>{if(ok)paintElfCanvas4950(c,level,pick,pose,0)});
 return c;
}
