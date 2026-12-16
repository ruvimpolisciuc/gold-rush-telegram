import {clothesMarkup} from './outfit.js?v=4928-release1';
import {miningLook4926,progressLook4928} from './closet2.js?v=4928-release1';
import {furnishings} from './rules.js?v=4928-release1';
import {mineSpec4925,drawPick4925} from './mine4925.js?v=4928-release1';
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
 const pickStyle=pick>0?' data-texture="yes" style="background-image:url('+pickImage4926(pick)+')"':'';
 return '<span class="mineDroid4926" data-hat="'+(look[0]?'yes':'no')+'" data-mining="'+(work?'on':'off')+'" data-mood="idle" data-stage="'+level+'" style="--suit-glow:'+mineSpec4925('robot',level).accent+';--suit-strength:'+Math.min(8,level/12)+'px;--ore:'+spec.accent+';--body31:'+paint.paint+';--edge31:'+paint.edge+'"><span class="robotBody"><span class="mineCostume4926">'+clothesMarkup(look,true)+'</span><span class="companion-face"><i class="antenna"></i><span class="screen"><i class="eye"></i><i class="eye"></i><i class="mouth"></i></span></span><i class="arm4928 left"></i><i class="arm4928 right"></i><i class="boot"></i><i class="boot"></i><i class="helmet"></i><i class="pick"'+pickStyle+'></i><i class="dust"></i><i class="sweat"></i><i class="spark"></i></span></span>';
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
