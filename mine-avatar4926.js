import {CART_CYCLE4930,MINE_SHIFT4949} from './mine-motion4949.js?v=4956-ground1';
import {clothesMarkup} from './outfit.js?v=4936-release1';
import {miningLook4926,progressLook4928} from './closet2.js?v=4936-release1';
import {furnishings} from './rules.js?v=4961-cardbalance1';
import {mineSpec4925,drawPick4925} from './mine4925.js?v=4961-cardbalance1';
export function robotLook4926(level,manual={}){
 return miningLook4926(level,manual);
}
// Existing accounts retain the exact outfit chosen before the mining overhaul.
export const appearanceMode4927=mode=>['classic','level','base'].includes(mode)?mode:'classic';
export function equippedLook4927(level,manual={},mode='classic'){
 if(mode==='progress')return progressLook4928(level);
 mode=appearanceMode4927(mode);
 return miningLook4926(mode==='level'?level:0,mode==='base'?{}:manual);
}
export function shellPaint4927(key,mode='classic',level=0){
 if(mode==='progress'&&level>10){const a=mineSpec4925('robot',level);return {paint:'hsl('+a.hue+' 40% 42%)',edge:a.accent}}
 const p=mode==='base'?furnishings.lilac:furnishings[key];
 return p?.paint&&p?.edge?p:furnishings.lilac;
}
const pickImages=new Map();
export function pickImage4926(level){
 if(pickImages.has(level))return pickImages.get(level);
 if(typeof document==='undefined')return '';
 const c=document.createElement('canvas');c.width=80;c.height=80;drawPick4925(c.getContext('2d'),level,40,34,1,0);
 const url=c.toDataURL('image/png');pickImages.set(level,url);return url;
}
export function avatarMarkup4926(level=0,manual={},pick=0,{work=false,appearance='progress',shellColor}={}){
 const look=equippedLook4927(level,manual,appearance),spec=mineSpec4925('pick',pick),paint=shellPaint4927(shellColor,appearance,level);
 const pickStyle=' data-texture="yes" style="background-image:url('+pickImage4926(pick)+')"';
 return '<span class="mineDroid4926" data-hat="'+(look[0]?'yes':'no')+'" data-mining="'+(work?'on':'off')+'" data-mood="idle" data-rig4929="yes" data-stage="'+level+'" style="--suit-glow:'+mineSpec4925('robot',level).accent+';--suit-strength:'+Math.min(8,level/12)+'px;--ore:'+spec.accent+';--body31:'+paint.paint+';--edge31:'+paint.edge+'"><span class="robotBody"><span class="mineCostume4926">'+clothesMarkup(look,true)+'</span><span class="companion-face"><i class="antenna"></i><span class="screen"><i class="eye"></i><i class="eye"></i><i class="mouth"></i></span></span><i class="arm4928 left"><i class="forearm4929"><i class="hand4929"></i></i></i><i class="arm4928 right"><i class="forearm4929"><i class="hand4929"><i class="pick"'+pickStyle+'></i></i></i></i><i class="boot"></i><i class="boot"></i><i class="helmet"></i><i class="dust"></i><i class="sweat"></i><i class="spark"></i></span></span>';
}
export function createAvatar4926(level,manual,pick,work=false,appearance='progress',shellColor){
 const el=document.createElement('span');el.className='mineAvatarWrap4926';el.setAttribute('aria-hidden','true');
 el.innerHTML=avatarMarkup4926(level,manual,pick,{work,appearance,shellColor});return el;
}
// A grounded schedule of mining, walking, rest, searching, dancing and celebrations.
export function mineMotion4926(now,level=0,blastAge=Infinity){
 if(blastAge>=0&&blastAge<1750)return {mode:'blast',x:59,mood:'excited'};
 const segment=Math.floor(now/6500),p=(now%6500)/6500,k=(segment+level)%8;
 const modes=['mine','walk','mine','scan','mine','dance','rest','mine'];
 return {mode:modes[k],x:k===1?59+18*Math.sin(Math.PI*2*p):59,mood:k===6?'sleep':k===5?'excited':k===3?'alert':'happy'};
}

// One synchronized pose scheduler for the main mine and the IIWII workshop.
// Positions meet at every segment boundary, including the end of the cycle.
// All coordinates are relative to the floor; no server-time or network dependency.
export const MINE_CYCLE4929=CART_CYCLE4930;
const smooth4929=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const lerp4929=(a,b,t)=>a+(b-a)*smooth4929(t);
export function mineMotion4929(now,still=false,depth=1){
 const t=((now%MINE_CYCLE4929)+MINE_CYCLE4929)%MINE_CYCLE4929;
 let mode,x,dir,elapsed,mood,walkDuration=2500,walkStart=0;
 const underground=depth>0,{digStart,digEnd,clearEnd,loadStart,loadEnd,dockEnd}=MINE_SHIFT4949;
 if(still){mode='rest';x=.46;dir=-1;elapsed=0;mood='idle'}
 else if(t<digStart){mode='walk';walkStart=.46;x=lerp4929(.46,.27,t/digStart);dir=-1;elapsed=t;mood='happy';walkDuration=digStart}
 else if(t<digEnd){
  x=.27;dir=-1;
  if(underground&&t<digEnd-1250){mode='mine';elapsed=t-digStart;mood='happy'}
  else if(underground){mode='gather';elapsed=t-(digEnd-1250);mood='happy'}
  else if(t<digStart+3300){mode='scan';elapsed=t-digStart;mood='alert'}
  else if(t<digStart+5400){mode='gather';elapsed=t-digStart-3300;mood='happy'}
  else if(t<digEnd-1800){mode='inspect';elapsed=t-digStart-5400;mood='calm'}
  else{mode='salute';elapsed=t-(digEnd-1800);mood='calm'}
 }
 else if(t<clearEnd){mode='walk';walkStart=.27;x=lerp4929(.27,.46,(t-digEnd)/(clearEnd-digEnd));dir=1;elapsed=t-digEnd;mood='happy';walkDuration=clearEnd-digEnd}
 else if(t<loadStart){
  x=.46;dir=-1;
  if(t<clearEnd+1800){mode='inspect';elapsed=t-clearEnd;mood='alert'}
  else{mode='scan';elapsed=t-clearEnd-1800;mood='calm'}
 }
 else if(t<loadEnd){
  const a=t-loadStart,b=loadEnd-loadStart;
  if(!underground){mode=a<1700?'gather':'inspect';x=.46;dir=-1;elapsed=a<1700?a:a-1700;mood='calm'}
  else if(a<650){mode='walk';walkStart=.46;x=lerp4929(.46,.34,a/650);dir=-1;elapsed=a;walkDuration=650;mood='happy'}
  else if(a<b-800){mode='load';x=.34;dir=-1;elapsed=a-650;mood='happy'}
  else{mode='walk';walkStart=.34;x=lerp4929(.34,.46,(a-b+800)/800);dir=1;elapsed=a-b+800;walkDuration=800;mood='happy'}
 }
 else if(t<dockEnd){mode=t<loadEnd+3000?'scan':'salute';x=.46;dir=1;elapsed=t<loadEnd+3000?t-loadEnd:t-loadEnd-3000;mood='calm'}
 else {mode='rest';x=.46;dir=-1;elapsed=t-dockEnd;mood='calm'}
 const pose={mode,x,dir,elapsed,mood,left:12,right:-12,elbowL:0,elbowR:0,lean:0,lift:0,footL:0,footR:0,dust:0,scatter:0};
 if(mode==='walk'){
  // Walk frames advance by world distance, not wall clock; slowing near the
  // ore or cart slows the stepping too, rather than making the feet slide.
  pose.walkDistance=Math.abs(x-walkStart)*320;
  const p=elapsed*Math.PI*2/520,step=Math.sin(p),fade=Math.min(1,elapsed/240,(walkDuration-elapsed)/240);
  pose.left=12+25*step*fade;pose.right=-12-25*step*fade;pose.elbowL=-12;pose.elbowR=12;
  pose.footL=-Math.max(0,step)*3.5*fade;pose.footR=-Math.max(0,-step)*3.5*fade;pose.lean=2.5*step*fade;pose.lift=-Math.abs(step)*1.6*fade;
 }else if(mode==='mine'){
  const p=(elapsed%1250)/1250;
  // Slow wind-up, fast downstroke, brief impact, then recover before repeating.
  const angle=p<.35?lerp4929(-30,-153,p/.35):p<.56?lerp4929(-153,-64,(p-.35)/.21):p<.67?-64:lerp4929(-64,-30,(p-.67)/.33);
  pose.right=angle;pose.elbowR=p<.35?18*Math.sin(p/.35*Math.PI):0;pose.left=20+18*Math.sin(p*Math.PI);pose.elbowL=-18;
  pose.lean=p<.35?-3*Math.sin(p/.35*Math.PI):p<.67?3*Math.sin((p-.35)/.32*Math.PI):0;
  pose.dust=p>=.56&&p<.86?1-(p-.56)/.30:0;pose.scatter=p>=.56?Math.min(1,(p-.56)/.30):0;
 }else if(mode==='scan'){
  pose.lean=2*Math.sin(elapsed*.002);pose.left=19+5*Math.sin(elapsed*.003);pose.elbowL=-8;pose.right=-14;
 }else if(mode==='rest'){
  pose.lean=2*Math.sin(elapsed*.003);pose.left=8;pose.right=-8;
 }else if(mode==='cheer'){
  const fade=Math.sin(Math.PI*elapsed/2000);pose.left=12+130*fade;pose.right=-12-130*fade;pose.lift=-4*Math.max(0,Math.sin(elapsed*.012))*fade;
 }else{pose.left=12+10*Math.sin(elapsed*.003);pose.right=-12+10*Math.sin(elapsed*.003);pose.lean=2*Math.sin(elapsed*.003)}
 // Blend joint angles into and out of each work/inspection phase, so the
 // walking rig, mining rig and idle rig cannot snap to competing poses.
 const duration=mode==='mine'?digEnd-digStart-1250:mode==='scan'?(t<digEnd?digEnd-digStart:t<loadStart?loadStart-clearEnd:t<loadEnd?loadEnd-loadStart:dockEnd-loadEnd):0;
 if(duration>0){
  const fade=Math.min(1,elapsed/180,(duration-elapsed)/180);
  for(const [key,neutral] of [['left',12],['right',-12],['elbowL',0],['elbowR',0],['lean',0]])pose[key]=neutral+(pose[key]-neutral)*fade;
 }
 // Rotation of a 36px sprite about its feet must never carry a foot below the floor.
 pose.lift-=Math.abs(Math.sin(pose.lean*Math.PI/180))*18;
 return pose;
}
export function applyMinePose4929(el,p,{mood=p.mood,prop=false}={}){
 const mode=prop?'prop':p.mode,dir=p.dir<0?'left':'right';
 const data={rig4929:'yes',motion:mode,dir,mood,mining:mode==='mine'?'on':'off',moving:mode==='walk'?'walk':'no',rest:mode==='rest'?'on':'off'};
 for(const [k,v] of Object.entries(data))if(el.dataset[k]!==v)el.dataset[k]=v;
 for(const [k,v] of Object.entries({'--facing4929':p.dir,'--lean4929':p.lean+'deg','--lift4929':p.lift+'px','--armL4929':p.left+'deg','--armR4929':p.right+'deg','--elbowL4929':p.elbowL+'deg','--elbowR4929':p.elbowR+'deg','--footL4929':p.footL+'px','--footR4929':p.footR+'px','--dust4929':p.dust,'--scatter4929':(p.scatter*10)+'px'})){const value=String(v);if(el.style.getPropertyValue?.(k)!==value)el.style.setProperty(k,value);}
}
