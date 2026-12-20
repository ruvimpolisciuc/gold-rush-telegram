// Sell-to-earn economy. All prices and mining progress are stored in integer cents/microunits.
import {newIndustry4968,industryTier,industryCapacity,industryUsed,industryWear,industryAction4968} from './industry4968.js';
import {mineCents4925} from './mine4925.js';
export const ORE_PRICES4970=Object.freeze([[25,50],[300,500],[800,1200],[2000,3000],[4500,6500]].map(Object.freeze));
export const ORE_PROGRESS4970=1000000;
export const oreCardBonus4970=(auto,isCard)=>isCard?Math.max(0,Math.min(15,Number(auto)||0))*3:0;
export const orePetBonus4970=milli=>Math.max(0,Math.min(300,Number(milli)||0))/10;
export const oreSetBonus4970=w=>5*Math.floor(Math.min(w.bag,w.tool)/3);
export const orePaused4970=(w,m)=>!w||industryUsed(w)>=industryCapacity(w)||w.wear<industryWear(industryTier(m.depth));
export const orePrice4970=ore=>ORE_PRICES4970[Math.floor(ore/2)][ore%2];
export const refinedPrice4970=tier=>2*(ORE_PRICES4970[tier][0]+ORE_PRICES4970[tier][1]);
export const oreSaleValue4970=w=>w.raw.reduce((sum,n,i)=>sum+n*orePrice4970(i),0);
// A deliberately lower base efficiency than direct token income, with a soft
// speed ceiling so high-level accounts do not fill the starter bag in seconds.
// Equipped cards and pets multiply the physical ore rate, never the prices.
export function oreRate4970(w,m,cardBonus=0,petMilli=0){
 if(!w||!m)return 0;
 const [a,b]=ORE_PRICES4970[industryTier(m.depth)];
 const target=mineCents4925(m,0)*.45*(1+(w.tool*2+oreSetBonus4970(w))/100)/((a+b)/2);
 return target/(1+target/.3)*(1+cardBonus/100)*(1+orePetBonus4970(petMilli)/100);
}
export function migrateOre4970(state){
 if(!state.mine4925||state.oreEconomy4970)return false;
 state.industry4968??=newIndustry4968();
 const w=state.industry4968;w.sector=-1;w.mode='auto';w.work=0;
 state.oreEconomy4970=true;return true;
}
export function accrueOre4970(w,m,seconds,cardBonus,petMilli,roll=()=>false){
 if(orePaused4970(w,m)){if(w)w.work=0;return 0}
 const tier=industryTier(m.depth),wear=industryWear(tier);
 const max=Math.min(industryCapacity(w)-industryUsed(w),Math.floor(w.wear/wear));
 const rate=Math.max(1,Math.round(oreRate4970(w,m,cardBonus,petMilli)*ORE_PROGRESS4970));
 const elapsed=Math.min(Math.max(0,Math.floor(seconds)),Math.ceil((max*ORE_PROGRESS4970-w.work)/rate));
 let progress=w.work+elapsed*rate;
 const count=Math.min(max,Math.floor(progress/ORE_PROGRESS4970));
 for(let i=0;i<count;i++){
   w.raw[tier*2+(w.total%2)]++;w.total++;w.wear-=wear;
   if(roll()){w.finds++;w.discoveries[tier]=true;if(w.refined[tier]<9999)w.refined[tier]++}
 }
 progress-=count*ORE_PROGRESS4970;
 w.work=orePaused4970(w,m)?0:Math.max(0,Math.min(ORE_PROGRESS4970-1,progress));
 return count;
}
export function oreAction4970(w,m,input,requireThat){
 const kind=input.kind;
 if(kind==='sell'){
   const ore=input.ore;
   requireThat(ore===undefined||(Number.isInteger(ore)&&ore>=0&&ore<10),'Неизвестная руда.');
   let cents=0,sold=0;
   for(let i=0;i<10;i++)if(ore===undefined||ore===i){const n=w.raw[i];cents+=n*orePrice4970(i);sold+=n;w.raw[i]=0}
   requireThat(sold>0,'Рюкзак пуст.');
   return {kind,cents,sold};
 }
 if(kind==='sellRefined'){
   const t=input.tier;requireThat(Number.isInteger(t)&&t>=0&&t<5,'Неизвестный материал.');
   const sold=w.refined[t];requireThat(sold>0,'Нет обработанного материала.');
   w.refined[t]=0;return {kind,cents:sold*refinedPrice4970(t),sold};
 }
 requireThat(['repair','smelt','bag','tool'].includes(kind),'Добыча доступна только на текущей глубине; токины начисляются за продажу.');
 return industryAction4968(w,m,input,requireThat);
}
