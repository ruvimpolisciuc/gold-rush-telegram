import {levelInfo,playerXP4943} from './progress4945.js?v=4945-release1';
import {drawMineDetails4930,drawPickParticles4933} from './mine-life4930.js?v=4945-release1';
// GOLD RUSH — deterministic mine levels and original pixel-art visual system.
// Same progression math on the client and on the authoritative ledger.
export const MINE_MAX4925=100, MAX_DYNAMITE4925=50, COMBO_TAPS4925=100;
const cap=(n,max=MINE_MAX4925)=>Math.min(max,Math.max(0,Number.isSafeInteger(n)?n:0));
const regions=[
 ['Timber Vein',30,28],['Copper Cavern',17,59],['Amethyst Hollow',277,63],['Glacier Vault',196,66],
 ['Ember Rift',5,77],['Emerald Grotto',150,58],['Golden Citadel',43,80],['Obsidian Abyss',252,58],
 ['Astral Nexus',220,79],['Crown of Eternity',49,91]
];
const alloys=['Ashwood','Bronze','Iron','Cobalt','Ruby','Jade','Aurum','Obsidian','Astral','Eternal'];
const tools=['Scout','Ridge','Fang','Twin','Anchor','Crescent','Breaker','Vortex','Comet','Crown'];
const suits=['Prospector','Copper Guard','Crystal Knight','Frost Runner','Ember Sentinel','Jade Warden','Golden Marshal','Void Keeper','Astral Architect','Eternal Sovereign'];
const marks=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
const regionsRu=['Деревянная жила','Медная пещера','Аметистовая полость','Ледяное хранилище','Огненный разлом','Изумрудный грот','Золотая цитадель','Обсидиановая бездна','Звёздное ядро','Корона вечности'];
const suitsRu=['Старатель','Медный страж','Кристальный рыцарь','Северный следопыт','Страж магмы','Нефритовый хранитель','Золотой маршал','Хранитель бездны','Звёздный архитектор','Владыка вечности'];
const alloysRu=['Ясень','Бронза','Железо','Кобальт','Рубин','Нефрит','Золото','Обсидиан','Звёздный сплав','Вечный сплав'];
const toolsRu=['Разведчик','Гребень','Клык','Двойник','Якорь','Полумесяц','Дробитель','Вихрь','Комета','Корона'];
export function mineSpec4925(kind,level){
 level=cap(level);
 const tier=Math.max(0,Math.floor((level-1)/10)),variant=level?(level-1)%10:0;
 const region=regions[tier], hue=(region[1]+(variant-4)*2.4+360)%360;
 const nameEn=level===0?({depth:'First Shaft',robot:'IIWII Scout',pick:'Starter Pick'}[kind]):
 kind==='depth'?region[0]+' '+marks[variant]:kind==='robot'?suits[tier]+' '+marks[variant]:alloys[tier]+' '+tools[variant];
 const name=level===0?({depth:'Начальная шахта',robot:'Иви — разведчик',pick:'Простая кирка'}[kind]):
 kind==='depth'?regionsRu[tier]+' '+marks[variant]:kind==='robot'?suitsRu[tier]+' '+marks[variant]:alloysRu[tier]+' · '+toolsRu[variant];
 // Accessible start; a progressively steeper curve prevents all 100 upgrades becoming instant.
 const cost=level===0?0:Math.ceil((18+12*level+2.7*level*level+.075*level**3)*(1+tier*.10)*({depth:1,robot:.74,pick:.87}[kind]));
 return {kind,level,tier,variant,name,nameEn,hue,saturation:region[2],cost,
  bonus:kind==='depth'?4:kind==='robot'?2:level,accent:'hsl('+hue+' '+region[2]+'% 67%)'};
}
export const miningLevel4925=s=>levelInfo(s).level;
export const miningXP4925=level=>playerXP4943(level);
export function newMine4925(s={}){
 const old=cap(s.levels?.auto,500);
 // Every former auto upgrade is retained in at least its old base income.
 const robot=Math.min(100,old);
 return {robot,depth:0,pick:0,dynamite:0,charge:0,legacy:Math.max(0,(old?9+old:0)-10-robot*2),revision:0};
}
// Historical rate is retained only for compensation of retired dynamite.
export function mineBase4925(m){
 return 10+cap(m?.depth)*10+cap(m?.robot)*2+cap(m?.legacy,500);
}
function legacyMineCents4925(m,skinAuto=0){
 return Math.max(10,Math.floor(mineBase4925(m)*(100+cap(m?.pick)+Math.max(0,Math.min(10,Number(skinAuto)||0)))/100));
}
// Fixed point: one unit = 1/25 cent = 0.0004 clicks. All accrual is integer.
export const MINE_UNITS_PER_CENT4933=25;
export function mineIncomeUnits4933(m,skinAuto=0,manualCents=5){
 const tap=Math.max(5,Math.min(1000005,Number(manualCents)||5));
 // At most half of a single unboosted manual tap per second, never over 0.25 clicks/s.
 const ceiling=Math.min(625,Math.floor(tap*25/2)),base=25;
 const raw=(base+cap(m?.depth)*4+cap(m?.robot)*2+Math.floor(cap(m?.legacy,500)/2))*
   (100+cap(m?.pick)*.5+Math.max(0,Math.min(10,Number(skinAuto)||0)))/100;
 const extra=Math.max(0,raw-base),headroom=ceiling-base;
 return Math.min(ceiling,base+Math.floor(headroom*extra/(headroom+extra)));
}
export function mineCents4925(m,skinAuto=0,manualCents=5){
 return mineIncomeUnits4933(m,skinAuto,manualCents)/MINE_UNITS_PER_CENT4933;
}
export const dynamitePrice4925=m=>Math.ceil(legacyMineCents4925(m,10)*60/100)+10;
export function blastReward4925(m,skinAuto=0){
 const superCombo=cap(m?.charge,COMBO_TAPS4925)===COMBO_TAPS4925;
 return {superCombo,cents:legacyMineCents4925(m,skinAuto)*(superCombo?120:30)};
}
export const mineCatalog4925=kind=>Array.from({length:100},(_,i)=>mineSpec4925(kind,i+1));
function rng(seed){let a=(seed+1)>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
const hs=(h,s,l)=>'hsl('+((h%360+360)%360)+' '+s+'% '+l+'%)';
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()}
function crystal(c,x,y,size,hue,variant=0){
 const w=Math.max(3,Math.round(size*.42)),h=Math.round(size);
 poly(c,[[x-w,y],[x-w,y-h*.56],[x,y-h],[x+w,y-h*.52],[x+w,y]],hs(hue,76,26));
 poly(c,[[x-w,y-h*.56],[x,y-h],[x,y],[x-w,y]],hs(hue,78,48));
 poly(c,[[x,y-h],[x+w,y-h*.52],[x,y]],hs(hue,95,72));
 rect(c,x-1,y-h*.51,1,h*.32,hs(hue,90,90));
 if(variant>4)rect(c,x-w-2,y-h*.48,1,2,'#fff1cc');
}
export const MINE_W4925=320,MINE_H4925=180;
// Raster cave atlas, loaded once in the client. Every level uses a full detailed
// environment plus its own ore, light and infrastructure overlays.
let mineAssets4926={base:null,atlas:null},artLoad4926=null;
export function setMineAssets4926(assets){mineAssets4926={...mineAssets4926,...assets};}
export function loadMineArt4926(){
 if(artLoad4926)return artLoad4926;
 if(typeof Image==='undefined')return Promise.resolve(false);
 const load=src=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=src});
 artLoad4926=Promise.all([load(new URL('./assets/mine.png',import.meta.url).href),load(new URL('./assets/mine-atlas-4926.webp',import.meta.url).href)]).then(([base,atlas])=>{setMineAssets4926({base,atlas});return !!base});
 return artLoad4926;
}
export function drawTexturedMine4926(c,level,floor=140){
 const {tier,hue}=mineSpec4925('depth',level),{base,atlas}=mineAssets4926;
 const img=tier>0&&atlas?atlas:base;
 if(!img)return false;
 let sx=0,sy=0,sw=img.naturalWidth||img.width,sh=img.naturalHeight||img.height,ground=.5;
 if(img===atlas){
   const index=tier-1,col=index%3,row=Math.floor(index/3),w=sw,h=sh;
   const x1=Math.round(col*w/3)+1,x2=Math.round((col+1)*w/3)-1;
   const y1=Math.round(row*h/3)+1,y2=Math.round((row+1)*h/3)-1;
   sx=x1;sy=y1;sw=x2-x1;sh=y2-y1;ground=.56;
 }
 const gy=Math.round(sh*ground);
 c.clearRect(0,0,320,180);c.imageSmoothingEnabled=true;
 // Align every tile to one consistent walkable surface; retain the abyss below.
 c.drawImage(img,sx,sy,sw,gy,0,0,320,floor);
 c.drawImage(img,sx,sy+gy,sw,sh-gy,0,floor,320,180-floor);
 // Upgrades add permanent, increasingly elaborate props to the original cave.
 drawMineDetails4930(c,level,floor,hue);
 return true;
}
export function drawMine4925(c,level){
 if(drawTexturedMine4926(c,level))return;
 const {tier,variant,hue,saturation}=mineSpec4925('depth',level),r=rng(433+level*701),h=hue,s=saturation;
 c.clearRect(0,0,320,180);c.imageSmoothingEnabled=false;
 // Layered cave, deep tunnel, hand-drawn pixel formations, structure and foreground.
 const grad=c.createLinearGradient(0,0,0,180);grad.addColorStop(0,hs(h,Math.min(s,48),12));grad.addColorStop(.58,hs(h,s*.5,6));grad.addColorStop(1,hs(h,s*.65,15));c.fillStyle=grad;c.fillRect(0,0,320,180);
 for(let layer=0;layer<3;layer++){
   const color=hs(h+layer*12,Math.min(s,55),12+layer*5);
   let points=[[0,0],[320,0]],y=28+layer*7;
   for(let x=320;x>=0;x-=8){const cave=Math.sin(x*.022+layer*1.9+variant)*8;points.push([x,y+cave+r()*14])}
   poly(c,points,color);
   points=[[0,180],[320,180]];
   for(let x=320;x>=0;x-=8)points.push([x,145-layer*5+r()*12+Math.sin(x*.04+variant)*5]);
   poly(c,points,color);
 }
 // Distant pillars and uneven cliff shelves: the silhouette changes every floor.
 for(let i=0;i<5+tier;i++){
   const x=Math.floor(r()*320),w=12+r()*30,top=25+r()*40;
   poly(c,[[x-w,0],[x+w,0],[x+w*.55,top],[x+2,top+17],[x-w*.2,top-2]],hs(h+10,Math.min(s,50),14+r()*8));
 }
 for(let i=0;i<52+tier*8;i++){
   const x=Math.floor(r()*320),y=r()<.5?Math.floor(r()*34):145+Math.floor(r()*35);
   rect(c,x,y,3+r()*9,2+r()*4,hs(h+r()*18,Math.min(s,50),15+r()*14));
 }
 const floor=140;
 rect(c,0,floor,320,6,hs(h,38,29));rect(c,0,floor+7,320,3,hs(h,30,9));
 for(let x=0;x<320;x+=9+variant%3){rect(c,x,floor,7,2,hs(h,46,40));rect(c,x+1,floor+4,2,3,hs(h,40,13))}
 // Mine elevator arch, split-level tracks and lamps upgrade their material every region.
 const beam=hs(h+17,Math.min(s,52),28+tier*2),gold=hs(h,Math.min(s+10,96),53+tier*2);
 const left=17+variant*2,w=66+tier*2,top=60-tier*2;
 rect(c,left-5,top-7,w+10,floor-top+6,hs(h,40,5));
 poly(c,[[left,top],[left+9,top-10],[left+w-9,top-10],[left+w,top],[left+w,floor],[left,floor]],hs(h,35,10));
 rect(c,left-4,top,8,floor-top,beam);rect(c,left+w-4,top,8,floor-top,beam);
 rect(c,left-4,top-5,w+8,8,beam);rect(c,left-4,top-5,w+8,2,gold);
 for(let j=0;j<5;j++){rect(c,left-2,top+j*16,3,2,gold);rect(c,left+w-1,top+j*16,3,2,gold)}
 rect(c,left+9,top+12,w-18,4,hs(h,45,16));
 for(let y=top+20;y<floor;y+=10)rect(c,left+13,y,w-26,1,hs(h,38,16));
 for(let x=left+8;x<left+w-4;x+=12)rect(c,x,top+12,2,floor-top-12,hs(h,38,20));
 // Hanging lanterns, lift cable, track and cart.
 for(let n=0;n<2+Math.floor(tier/2);n++){
   const x=left+13+n*36+(variant%3)*2,y=48+(n%2)*12;
   rect(c,x,0,1,y,hs(h,24,24));const g=c.createRadialGradient(x,y,1,x,y,20+tier*2);g.addColorStop(0,hs(h+18,85,58));g.addColorStop(1,'#0000');c.globalAlpha=.35;c.fillStyle=g;c.fillRect(x-36,y-36,72,72);c.globalAlpha=1;
   rect(c,x-3,y-4,7,8,'#452b26');rect(c,x-1,y-2,3,4,hs(h+18,98,82));
 }
 for(let x=0;x<320;x+=18){rect(c,x,151,10,3,beam);rect(c,x+3,160,10,3,beam)}
 rect(c,0,150,320,2,hs(h,20,52));rect(c,0,159,320,2,hs(h,20,42));
 // A new biome changes the actual architecture, not just the palette.
 const rx=224,ry=91;
 if(tier===0){ // timber scaffold and hand winch
   for(const x of [226,270]){rect(c,x,87,5,53,'#573922');rect(c,x+1,87,2,53,'#896345')}
   rect(c,217,83,62,6,'#986741');poly(c,[[230,87],[236,87],[270,118],[270,125]],'#583820');
   c.strokeStyle='#b98c55';c.lineWidth=3;c.beginPath();c.arc(249,107,11,0,Math.PI*2);c.stroke();rect(c,247,95,4,24,'#aa7950');
 }else if(tier===1){ // Copper smelter and pipes
   rect(c,237,91,38,43, '#4a2524');rect(c,241,95,30,34,'#a45836');rect(c,246,106,20,18,'#382432');rect(c,250,110,12,11,'#ff9f51');
   for(const x of [240,268]){rect(c,x,69,6,27,'#8f5034');rect(c,x,67,10,4,'#db9670')}
 }else if(tier===2){ // amethyst forest
   for(let i=0;i<4;i++)crystal(c,219+i*21,136,30+variant*2+i*9,h+i*6,variant);
 }else if(tier===3){ // glaciers, blue ice bridges
   poly(c,[[212,56],[226,116],[243,77],[251,131],[271,51],[293,57],[294,135],[215,135]],'#24526f');
   for(let i=0;i<5;i++)poly(c,[[213+i*18,62],[225+i*18,59],[219+i*18,99+variant*2]],hs(h,76,70));
   rect(c,210,133,100,5,'#73c4dd');
 }else if(tier===4){ // volcanic fissure with basalt machinery
   poly(c,[[206,139],[223,121],[242,137],[263,119],[285,135],[310,122],[320,139]],'#5e2530');
   for(let i=0;i<6;i++){rect(c,213+i*18,131-i%2*3,12,3,'#ff9c41');rect(c,216+i*18,131-i%2*3,7,1,'#fff1a1')}
   for(let i=0;i<4;i++)poly(c,[[227+i*19,106],[233+i*19,81-variant],[239+i*19,106]],'#9c4936');
 }else if(tier===5){ // jade subterranean garden
   for(let i=0;i<5;i++){const x=214+i*19;rect(c,x,84+i%2*14,3,54-i%2*14,'#286a4c');for(let j=0;j<4;j++)poly(c,[[x,89+j*9],[x-9,83+j*9],[x-7,92+j*9]],hs(h+10,72,48+j*4))}
   for(let i=0;i<4;i++)crystal(c,220+i*24,139,21+i*7,h,variant);
 }else if(tier===6){ // golden citadel with stepped columns
   for(let i=0;i<3;i++){const x=215+i*34;rect(c,x,56,13,84,'#674322');rect(c,x+3,61,7,74,'#c9973d');rect(c,x-4,52,21,6,'#ffe19a');rect(c,x-4,134,21,6,'#b58131')}
   poly(c,[[208,51],[256,30],[307,51]],'#8c622b');rect(c,211,49,94,3,'#fbe3a0');
 }else if(tier===7){ // obsidian vault
   for(let i=0;i<5;i++)poly(c,[[210+i*19,137],[217+i*19,61+i%2*14],[226+i*19,46+variant],[233+i*19,137]],hs(h+10,39,20+i*3));
   for(let i=0;i<4;i++)rect(c,224+i*22,74+i%2*9,4,32,hs(h+18,93,65));
 }else if(tier===8){ // astral observatory with celestial mechanisms
   for(let radius of [18,31,45]){c.strokeStyle=hs(h+radius,78,62);c.lineWidth=1;c.beginPath();c.ellipse(252,86,radius,radius*.63,-.35,0,Math.PI*2);c.stroke()}
   for(let i=0;i<18;i++){const x=210+r()*102,y=37+r()*92;rect(c,x,y,1+i%2,1+i%2,'#d5edff')}
 }else{ // eternal palace: stairs, banners, and golden pillars
   for(const x of [210,289]){rect(c,x,48,15,90,'#7b4b22');rect(c,x+3,52,9,81,'#f4c863');rect(c,x-4,43,23,5,'#fff0bc');rect(c,x-4,132,23,6,'#d29b43')}
   poly(c,[[226,55],[287,55],[287,103],[257,117],[226,103]],'#7e2446');
   poly(c,[[237,76],[246,83],[256,64],[266,83],[276,76],[270,96],[242,96]],'#ffe6a0');
   for(let stair=0;stair<4;stair++)rect(c,227-stair*4,123+stair*4,59+stair*8,3,'#d3a95e');
 }
 // Each stage has an individual vein map, crystal silhouette and new foreground layer.
 for(let i=0;i<4+tier+Math.floor(variant/2);i++){
   const x=i%2?270+r()*40:92+r()*55,y=139-r()*13,size=8+tier*2+r()*12;
   crystal(c,x,y,size,h+((i%3)-1)*18,variant);
 }
 for(let i=0;i<5+tier*3;i++){const x=100+r()*220,y=58+r()*69;rect(c,x,y,1+(r()>.75),1,hs(h+30,s,38+r()*20))}
 if(tier>=3){ // lit machinery, ore pipes and layered brass trim
   rect(c,313,32,4,101,beam);rect(c,299,31,18,4,gold);rect(c,307,110,10,7,beam);rect(c,307,111,8,2,gold);
   for(let n=0;n<tier-2;n++){rect(c,260+n*8,24,3,31+n*3,beam);rect(c,259+n*8,52+n*3,5,3,gold)}
 }
 if(tier>=6){
   const gx=240,gy=82;for(let i=0;i<8+variant;i++){const a=i*Math.PI*2/(8+variant);const x=gx+Math.cos(a)*(29+tier),y=gy+Math.sin(a)*21;rect(c,x,y,3,3,hs(h+25,90,76));}
   const g=c.createRadialGradient(gx,gy,2,gx,gy,42);g.addColorStop(0,hs(h,90,70));g.addColorStop(1,'#0000');c.globalAlpha=.30;c.fillStyle=g;c.fillRect(gx-42,gy-42,84,84);c.globalAlpha=1;
   poly(c,[[gx-11,gy-10],[gx,gy-26],[gx+11,gy-10],[gx,gy+22]],hs(h,78,36));poly(c,[[gx,gy-26],[gx+11,gy-10],[gx,gy+22]],hs(h,94,77));
 }
 if(tier===9){ // monumental crown gateway at the deepest 10 levels
   rect(c,9,top-13,w+23,4,gold);
   for(let i=0;i<5;i++)poly(c,[[left-4+i*(w/4),top-12],[left+1+i*(w/4),top-22-variant],[left+6+i*(w/4),top-12]],hs(h,95,73));
   for(let i=0;i<18+variant;i++){const x=r()*320,y=30+r()*104;rect(c,x,y,1,1,'#fef0c4')}
 }
 // Different visible strata mark every depth.
 for(let row=0;row<3;row++)for(let i=0;i<9+variant;i++){
   const x=Math.floor(r()*320),y=169+row*4;rect(c,x,y,3+variant%4,1,hs(h+row*15,s,23+variant*2));
 }
 drawMineDetails4930(c,level,floor,hue);
}
function pickHead(c,v,h,t){
 const edge=hs(h,42,14),metal=hs(h,Math.min(92,34+t*6),44+t*2),mid=hs(h+4,Math.min(95,42+t*5),57+t*2),shine=hs(h+12,80,82),dark=hs(h-9,48,28+t);
 const w=22+v%5*1.6,rise=3+Math.floor(v/2)*1.1,tip=3+(v%3)*3,spike=v%5===4?7:0;
 const left=[[-w-3,-6+tip],[-w-4,-10-rise],[-w+3,-17-rise-spike],[-9,-15-rise],[-4,-13-rise]];
 const right=[[4,-13-rise],[9,-15-rise],[w-3,-17-rise-spike],[w+4,-10-rise],[w+3,-6+tip]];
 poly(c,[...left,...right,[w-4,-5],[8,-9],[-8,-9],[-w+4,-5]],edge);
 poly(c,[[-w-1,-6+tip],[-w-2,-10-rise],[-w+4,-16-rise-spike],[-9,-14-rise],[-4,-12-rise],[4,-12-rise],[9,-14-rise],[w-4,-16-rise-spike],[w+2,-10-rise],[w+1,-6+tip],[w-5,-6],[7,-10],[-7,-10],[-w+5,-6]],metal);
 poly(c,[[-w-2,-10-rise],[-w+4,-16-rise-spike],[-9,-14-rise],[-4,-12-rise],[4,-12-rise],[9,-14-rise],[w-4,-16-rise-spike],[w+2,-10-rise],[w-5,-12-rise],[9,-11-rise],[0,-10-rise],[-9,-11-rise],[-w+5,-12-rise]],mid);
 poly(c,[[-w-1,-7+tip],[-w+5,-11-rise],[-9,-11-rise],[-5,-9],[-w+5,-6]],dark);
 poly(c,[[w+1,-7+tip],[w-5,-11-rise],[9,-11-rise],[5,-9],[w-5,-6]],dark);
 for(const d of [-1,1]){
  const x=d*(w-5);rect(c,x-1,-15-rise-spike,2,2,shine);rect(c,x-3,-12-rise,5,1,shine);
  for(let j=0;j<4;j++){const a=d*(9+j*3);rect(c,a,-12-rise+(j%2),1,1,hs(h+8,68,70));rect(c,a,-10-rise+(j%2),1,1,dark)}
  if(v%2===1)poly(c,[[d*w,-10-rise],[d*(w+5),-7],[d*(w-3),7+tip],[d*(w-4),-5]],mid);
  if(t>=2){poly(c,[[d*14,-13-rise],[d*18,-16-rise],[d*22,-13-rise],[d*18,-10-rise]],dark);poly(c,[[d*15,-13-rise],[d*18,-15-rise],[d*21,-13-rise],[d*18,-11-rise]],shine)}
  if(t>=5){rect(c,d*11-1,-9,3,2,edge);rect(c,d*11-1,-9,2,1,shine)}
 }
 rect(c,-5,-16-rise,10,10+rise,edge);rect(c,-4,-15-rise,8,8+rise,mid);rect(c,-3,-14-rise,2,6+rise,shine);rect(c,2,-13-rise,2,5+rise,dark);
 for(const dx of [-3,2]){rect(c,dx,-10,2,2,edge);rect(c,dx,-10,1,1,shine)}
 if(t>=4){crystal(c,0,-15,8+t*.8,h+25,v);rect(c,-1,-18-rise,2,2,'#fff2ce')}
 if(t>=7){poly(c,[[-7,-19-rise],[-3,-24-rise],[0,-21-rise],[3,-24-rise],[7,-19-rise],[5,-16-rise],[-5,-16-rise]],edge);rect(c,-4,-19-rise,8,2,shine)}
}
export function drawPick4925(c,level,x=32,y=32,scale=1,angle=-.65){
 const {tier,variant,hue}=mineSpec4925('pick',level);
 c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(angle);
 const wood=hs(27+variant*2,45,37+tier*2),hi=hs(36+variant*2,55,64+tier),shade='#412936';
 poly(c,[[-4,-9],[4,-9],[4,24],[3,30],[-3,30],[-4,24]],'#211827');
 rect(c,-3,-8,6,34,wood);rect(c,-2,-7,1,32,hi);rect(c,2,-7,1,32,shade);
 for(let j=0;j<8;j++){rect(c,-1+(j%2),-4+j*4,1,2,j%2?hi:shade)}
 const grip=hs(hue+12,40+Math.min(45,tier*4),31+tier*2),gripHi=hs(hue+15,65,55+tier*2);
 rect(c,-4,10,8,15,'#2b1f29');rect(c,-3,11,6,13,grip);
 for(let j=0;j<6;j++){rect(c,-3,11+j*2,6,1,gripHi);rect(c,-2,12+j*2,4,1,'#312333')}
 for(const yy of [7,25]){rect(c,-4,yy,8,3,'#2a2030');rect(c,-3,yy,6,2,hs(hue+10,78,65));rect(c,-3,yy,1,1,'#ffe6b1')}
 rect(c,-3,28,6,2,hs(hue,65,44));pickHead(c,variant,hue,tier);
 c.restore();
}
export function drawRobot4925(c,level,pick=0,x=190,y=140,scale=1,t=0,work=true){
 const {tier,variant,hue,saturation}=mineSpec4925('robot',level),h=hue,edge=hs(h,saturation,29),body=level?hs(h,saturation,48):'#9868bd',light=level?hs(h,saturation,73):'#d4aff9';
 const bob=work?Math.round(Math.sin(t*.005)*1.2):0;
 c.save();c.translate(x,y+bob);c.scale(scale,scale);
 c.globalAlpha=.35;rect(c,-15,0,30,3,'#0a0710');c.globalAlpha=1;
 if(tier>=1){
  const glow=c.createRadialGradient(0,-18,3,0,-18,20+tier*3);glow.addColorStop(0,hs(h,90,66));glow.addColorStop(1,'#0000');c.globalAlpha=.19+tier*.035;c.fillStyle=glow;c.fillRect(-48,-66,96,90);c.globalAlpha=1;
 }
 if(tier>=4){ // modular cape, armor and wings
   const spread=14+tier*2+variant%3;
   poly(c,[[-12,-30],[-spread,-37],[-spread+4,-19],[-spread+1,-9],[-12,-6]],hs(h+25,77,24));
   poly(c,[[12,-30],[spread,-37],[spread-4,-19],[spread-1,-9],[12,-6]],hs(h+25,77,24));
   for(let j=0;j<2+Math.floor(tier/2);j++){rect(c,-spread+3+j*2,-32+j*3,5,2,light);rect(c,spread-8-j*2,-32+j*3,5,2,light)}
 }
 rect(c,-13,-12,10,12,edge);rect(c,3,-12,10,12,edge);rect(c,-14,-4,12,4,light);rect(c,3,-4,12,4,light);
 rect(c,-19,-32,38,24,'#171022');rect(c,-17,-33,34,25,edge);rect(c,-15,-31,30,21,body);rect(c,-15,-31,30,3,light);rect(c,-13,-27,26,13,'#1a132f');
 rect(c,-10,-25,5,5,level?hs(h+40,94,84):'#f6ddff');rect(c,5,-25,5,5,level?hs(h+40,94,84):'#f6ddff');rect(c,-3,-18,6,2,light);
 rect(c,-2,-39,4,6,edge);rect(c,-4,-42,8,4,light);
 if(level){
   const hat=variant%5;
   rect(c,-16,-35,32,5,edge);rect(c,-13,-35,26,2,light);
   poly(c,[[-12,-36],[-10,-41-hat],[10,-41-hat],[12,-36]],body);
   rect(c,-4,-40-hat,8,4,light);
   for(let i=0;i<1+variant%4;i++)rect(c,-12+i*6,-12,3,2,light);
 }
 if(tier===1){rect(c,-18,-35,36,5,'#8f583c');rect(c,-7,-38,14,5,'#deae74')}
 if(tier===2){for(const x of [-15,15])crystal(c,x,-35,11+variant%4,h+15,variant)}
 if(tier===3){rect(c,-18,-10,36,5,'#bceaff');rect(c,-17,-5,4,6,'#65a8d7')}
 if(tier===4){for(const x of [-23,23])poly(c,[[x-5,-26],[x,-43-variant%3],[x+5,-26]],'#ff9b43')}
 if(tier===5){for(let j=0;j<3;j++){poly(c,[[-19,-24+j*6],[-26,-29+j*6],[-25,-20+j*6]],'#7cf5b0');poly(c,[[19,-24+j*6],[26,-29+j*6],[25,-20+j*6]],'#7cf5b0')}}
 if(tier===6){rect(c,-19,-32,38,4,'#ffdd89');rect(c,-18,-13,36,2,'#ffdb81')}
 if(tier===7){poly(c,[[-17,-35],[-27,-48],[-12,-44],[-9,-35]],'#a482ec');poly(c,[[17,-35],[27,-48],[12,-44],[9,-35]],'#a482ec')}
 if(tier>=8){c.strokeStyle=hs(h+30,94,77);c.lineWidth=1;c.beginPath();c.ellipse(0,-48,19+variant%4,5,0,0,Math.PI*2);c.stroke()}
 if(tier>=2){rect(c,-22,-25,6,8,edge);rect(c,16,-25,6,8,edge);rect(c,-21,-25,5,2,light);rect(c,17,-25,5,2,light)}
 if(tier>=6){for(let i=0;i<3+variant%3;i++)poly(c,[[-13+i*6,-36],[-10+i*6,-49-tier],[-7+i*6,-36]],hs(h,94,72));}
 if(tier>=8){for(let i=0;i<8+variant;i++){const a=i*Math.PI*2/(8+variant)+t*.001;const r=23+variant%4;rect(c,Math.cos(a)*r,-21+Math.sin(a)*r,2,2,hs(h+40,90,83))}}
 const swing=work?-.35+Math.sin(t*.007)*.85:-.7;
 drawPick4925(c,pick,24,-18,.72,swing);
 c.restore();
}
export function drawMiningFX4925(c,t,level,blastAge=-1,superCombo=false){
 const {hue,tier}=mineSpec4925('depth',level),r=rng(117+level*53);
 for(let i=0;i<5+tier;i++){
   const p=((t*.025+i*13)%57)/57;const x=215+p*(13+r()*28),y=122-p*(13+r()*16);
   c.globalAlpha=(1-p)*.8;rect(c,x,y,1+(tier>4),1+(tier>4),hs(hue+30,94,80));
 }
 c.globalAlpha=1;
 if(blastAge>=0&&blastAge<1550){
   const p=blastAge/1550;
   c.globalAlpha=(1-p)*.7;
   const cx=236,cy=130,rad=7+p*(superCombo?100:55);
   c.strokeStyle=superCombo?'#ffedaa':'#ff9b43';c.lineWidth=2;c.beginPath();c.arc(cx,cy,rad,0,Math.PI*2);c.stroke();
   for(let i=0;i<(superCombo?38:22);i++){const a=r()*Math.PI*2,d=(12+r()*65)*p;rect(c,cx+Math.cos(a)*d,cy+Math.sin(a)*d+30*p*p,2+r()*3,2+r()*2,i%3?'#ffba59':'#fff4ad')}
   c.globalAlpha=1;
 }
}
export function drawMiningIcon4925(c,kind,level,time=0){
 c.clearRect(0,0,c.canvas.width,c.canvas.height);c.imageSmoothingEnabled=false;
 if(kind==='depth'){
   c.save();c.scale(c.canvas.width/320,c.canvas.height/180);drawMine4925(c,level);c.restore();
 }else if(kind==='pick'){const x=c.canvas.width/2,y=c.canvas.height/2,z=Math.min(c.canvas.width,c.canvas.height)/88;drawPick4925(c,level,x,y,z,-.72);drawPickParticles4933(c,level,x-z*12,y-z*15,time,mineSpec4925('pick',level).hue,z);}
 else drawRobot4925(c,level,level,c.canvas.width*.44,c.canvas.height*.80,Math.min(c.canvas.width,c.canvas.height)/68,0,false);
}

