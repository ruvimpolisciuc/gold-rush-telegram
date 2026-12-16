import {clothesMarkup} from './outfit.js?v=4926-release1';
import {miningLook4926} from './closet2.js?v=4926-release1';
import {mineSpec4925,drawPick4925} from './mine4925.js?v=4926-release1';
export function robotLook4926(level,manual={}){
 return miningLook4926(level,manual);
}
const pickImages=new Map();
export function pickImage4926(level){
 if(pickImages.has(level))return pickImages.get(level);
 if(typeof document==='undefined')return '';
 const c=document.createElement('canvas');c.width=80;c.height=80;drawPick4925(c.getContext('2d'),level,40,34,1,0);
 const url=c.toDataURL('image/png');pickImages.set(level,url);return url;
}
export function avatarMarkup4926(level=0,manual={},pick=0,{work=false}={}){
 const look=robotLook4926(level,manual),spec=mineSpec4925('pick',pick);
 return '<span class="mineDroid4926" data-hat="'+(look[0]?'yes':'no')+'" data-mining="'+(work?'on':'off')+'" data-mood="idle" style="--ore:'+spec.accent+'"><span class="robotBody"><span class="mineCostume4926">'+clothesMarkup(look,true)+'</span><span class="companion-face"><i class="antenna"></i><span class="screen"><i class="eye"></i><i class="eye"></i><i class="mouth"></i></span></span><i class="boot"></i><i class="boot"></i><i class="helmet"></i><i class="pick" data-texture="yes" style="background-image:url('+pickImage4926(pick)+')"></i><i class="dust"></i><i class="sweat"></i><i class="spark"></i></span></span>';
}
export function createAvatar4926(level,manual,pick,work=false){
 const el=document.createElement('span');el.className='mineAvatarWrap4926';el.setAttribute('aria-hidden','true');
 el.innerHTML=avatarMarkup4926(level,manual,pick,{work});return el;
}
// A grounded schedule of mining, walking, rest, searching, dancing and celebrations.
export function mineMotion4926(now,level=0,blastAge=Infinity){
 if(blastAge>=0&&blastAge<1750)return {mode:'blast',x:59,mood:'excited'};
 const segment=Math.floor(now/6500),p=(now%6500)/6500,k=(segment+level)%8;
 const modes=['mine','walk','mine','scan','mine','dance','rest','mine'];
 return {mode:modes[k],x:k===1?59+18*Math.sin(Math.PI*2*p):59,mood:k===6?'sleep':k===5?'excited':k===3?'alert':'happy'};
}
