import {drawPickAsset4950,drawElf4950,elfIdlePose4950} from './elf4950.js?v=4952-release1';
import {levelInfo,playerXP4943} from './progress4945.js?v=4945-release1';
import {drawPickParticles4933} from './mine-life4930.js?v=4952-release1';
import {drawPanoramaArt4947,loadMinePreview4947} from './mine-art4948.js?v=4948-release1';
// GOLD RUSH — deterministic mine levels and original pixel-art visual system.
// Same progression math on the client and on the authoritative ledger.
export const MINE_MAX4925=100, MAX_DYNAMITE4925=50, COMBO_TAPS4925=100;
const cap=(n,max=MINE_MAX4925)=>Math.min(max,Math.max(0,Number.isSafeInteger(n)?n:0));
const regions=[
 ['Timber Vein',30,28],['Copper Cavern',17,59],['Amethyst Hollow',277,63],['Glacier Vault',196,66],
 ['Ember Rift',5,77],['Emerald Grotto',150,58],['Golden Citadel',43,80],['Obsidian Abyss',252,58],
 ['Astral Nexus',220,79],['Crown of Eternity',49,91]
];
const alloys=['Flint','Bronze','Iron','Steel','Deepforge','Jade','Aurum','Obsidian','Mithril','Eternal'];
const tools=['Scout','Ridge','Fang','Twin','Anchor','Crescent','Breaker','Vortex','Comet','Crown'];
const suits=['Prospector','Leather Miner','Copper Gear','Iron Gear','Cave Ranger','Emerald Gear','Golden Gear','Obsidian Gear','Ancient Elf','Mythic Miner'];
const marks=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
const regionsRu=['Деревянная жила','Медная пещера','Аметистовая полость','Ледяное хранилище','Огненный разлом','Изумрудный грот','Золотая цитадель','Обсидиановая бездна','Звёздное ядро','Корона вечности'];
const suitsRu=['Старатель','Кожаный комплект','Медное снаряжение','Железное снаряжение','Горный следопыт','Изумрудный комплект','Золотой комплект','Обсидиановый комплект','Древний эльф','Мифический шахтёр'];
const alloysRu=['Кремень','Бронза','Железо','Сталь','Горный сплав','Нефрит','Золото','Обсидиан','Мифрил','Вечный сплав'];
const toolsRu=['Разведчик','Гребень','Клык','Двойник','Якорь','Полумесяц','Дробитель','Вихрь','Комета','Корона'];
export function mineSpec4925(kind,level){
 level=cap(level);
 const tier=Math.max(0,Math.floor((level-1)/10)),variant=level?(level-1)%10:0;
 const region=regions[tier], hue=(region[1]+(variant-4)*2.4+360)%360;
 const nameEn=level===0?({depth:'First Shaft',robot:'Starter Prospector',pick:'Starter Pick'}[kind]):
 kind==='depth'?region[0]+' '+marks[variant]:kind==='robot'?suits[tier]+' '+marks[variant]:alloys[tier]+' '+tools[variant];
 const name=level===0?({depth:'Начальная шахта',robot:'Начальный старатель',pick:'Простая кирка'}[kind]):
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
// Balanced progression: the first seven purchases grow by 35%,
// followed by a controlled linear tail so the 100-level economy stays playable.
// Store the curve in integer millionths of a token, preserving the existing
// 25-units-per-cent ledger format (one microtoken = 1/400 ledger unit).
export const MINE_UNITS_PER_CENT4933=25;
export const mineBonusMicros4955=level=>{
 level=cap(level);
 if(!level)return 0;
 return Math.round(10000*1.35**Math.min(6,level-1))+250*Math.max(0,level-7);
};
const mineTotalMicros4955=[0];
for(let n=1;n<=MINE_MAX4925;n++)mineTotalMicros4955.push(mineTotalMicros4955[n-1]+mineBonusMicros4955(n));
export function mineIncomeUnits4933(m,skinAuto=0,manualCents=5){
 const base=10000+mineTotalMicros4955[cap(m?.depth)]+mineTotalMicros4955[cap(m?.robot)]+Math.floor(cap(m?.legacy,500)/2)*400;
 const skin=Math.max(0,Math.min(10,Number(skinAuto)||0));
 // Keep the existing rule: skin bonuses apply to base/mine/robot, not the pick.
 const micros=Math.round(base*(100+skin)/100)+mineTotalMicros4955[cap(m?.pick)];
 return micros/400;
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
// All main, profile and upgrade images are windows into the new panorama.
export const loadMineArt4926=loadMinePreview4947;
export const drawTexturedMine4926=drawPanoramaArt4947;
export function drawMine4925(c,level){return drawPanoramaArt4947(c,level)}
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
 if(drawPickAsset4950(c,level,x,y,scale,angle))return;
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
 if(drawElf4950(c,level,pick,x,y,scale*.67,elfIdlePose4950(),t))return;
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

