// Independent, additive ore economy. No changes to the existing token rates.
export const INDUSTRY_TIERS=Object.freeze([
 {min:0,ru:'Камень и уголь',en:'Stone & coal',ore:['Камень','Уголь'],oreEn:['Stone','Coal'],refined:'Каменный блок',refinedEn:'Stone block',colors:['#9a9ba4','#514d60']},
 {min:21,ru:'Медь и железо',en:'Copper & iron',ore:['Медь','Железо'],oreEn:['Copper','Iron'],refined:'Сплав',refinedEn:'Alloy',colors:['#d4895b','#a8b6c2']},
 {min:41,ru:'Серебро и золото',en:'Silver & gold',ore:['Серебро','Золото'],oreEn:['Silver','Gold'],refined:'Драгоценный слиток',refinedEn:'Precious ingot',colors:['#c7d3ec','#f4c456']},
 {min:61,ru:'Рубины и изумруды',en:'Rubies & emeralds',ore:['Рубиновая руда','Изумрудная руда'],oreEn:['Ruby ore','Emerald ore'],refined:'Самоцвет',refinedEn:'Gemstone',colors:['#ea6173','#5ad8ac']},
 {min:81,ru:'Кристаллы и мистическая руда',en:'Crystals & mystic ore',ore:['Кристалл','Мистическая руда'],oreEn:['Crystal','Mystic ore'],refined:'Мистический сплав',refinedEn:'Mystic alloy',colors:['#a293ff','#54d2f9']}
]);
export const INDUSTRY_MAX=10;
export const industryTier=depth=>Math.min(4,Math.max(0,Math.floor((Math.max(1,Number(depth)||1)-1)/20)));
export const industryActiveTier=(w,m)=>Number.isInteger(w.sector)&&w.sector>=0?Math.min(w.sector,industryTier(m.depth)):industryTier(m.depth);
export const industryCapacity=w=>40+20*w.bag;
export const industryDurability=w=>100+20*w.tool;
export const industryUsed=w=>w.raw.reduce((a,b)=>a+b,0);
export const industryHardness=t=>90+45*t;
export const industryWear=t=>1+Math.floor(t/2);
export const industryRefined=w=>w.refined.reduce((a,b)=>a+b,0);
export const industryBagCost=w=>2+2*w.bag;
export const industryToolCost=w=>3+2*w.tool;
export const industryContractReward=t=>12*(t+1);
export const industryModes=['balanced','manual','auto'];
export function newIndustry4968(){
 return {raw:Array(10).fill(0),refined:Array(5).fill(0),bag:0,tool:0,wear:100,work:0,total:0,mode:'balanced',sector:-1,finds:0,discoveries:Array(5).fill(false),orders:0};
}
const integer=(n,max)=>Number.isSafeInteger(n)?Math.max(0,Math.min(max,n)):0;
// Uses only accepted taps or server-calculated offline seconds. The capacity
// bounds the loop even after a full day away. Unused progress cannot accumulate
// in a full bag or while the pick needs repair.
export function mineIndustry4968(w,m,amount,kind,roll=()=>false){
 const tier=industryActiveTier(w,m),hard=industryHardness(tier),wear=industryWear(tier);
 const capacity=industryCapacity(w),used=industryUsed(w);
 if(used>=capacity||w.wear<wear){w.work=0;return 0}
 const mode=w.mode==='balanced'?2:w.mode===kind?3:1;
 const kit=1+Math.floor(Math.min(w.bag,w.tool)/3);
 const skill=kind==='auto'?1+Math.floor(integer(m.robot,100)/20):1+Math.floor(integer(m.pick,100)/25);
 const points=integer(amount,86400)*mode*(skill+Math.floor(w.tool/3))*kit;
 let work=Math.min(Number.MAX_SAFE_INTEGER,w.work+points);
 const count=Math.min(Math.floor(work/hard),capacity-used,Math.floor(w.wear/wear));
 for(let n=0;n<count;n++){
   const ore=tier*2+(w.total%2);w.raw[ore]++;w.total++;w.wear-=wear;
   if(roll()){
     w.finds++;w.discoveries[tier]=true;
     if(w.refined[tier]<9999)w.refined[tier]++;
   }
 }
 work-=count*hard;w.work=industryUsed(w)>=capacity||w.wear<wear?0:Math.min(work,hard-1);
 return count;
}
function spend(array,amount){
 for(let i=0;i<array.length&&amount>0;i++){const n=Math.min(array[i],amount);array[i]-=n;amount-=n}
}
// Require callback is supplied by the authoritative ledger; all costs and rewards
// are derived here, never from client-provided balances, prices or quantities.
export function industryAction4968(w,m,input,requireThat){
 const kind=input.kind,tier=input.tier;
 const checkTier=()=>requireThat(Number.isInteger(tier)&&tier>=0&&tier<5,'Неизвестный материал.');
 switch(kind){
 case 'mode':
   requireThat(industryModes.includes(input.mode),'Выбери специализацию.');
   w.mode=input.mode;return {kind};
 case 'sector':
   requireThat(Number.isInteger(tier)&&tier>=-1&&tier<=industryTier(m.depth),'Эта зона ещё не открыта.');
   w.sector=tier;w.work=0;return {kind,tier};
 case 'repair':{
   const max=industryDurability(w);
   requireThat(w.wear<max,'Кирка уже отремонтирована.');
   if(industryUsed(w)>=4){spend(w.raw,4);w.wear=max}
   else {requireThat(w.wear<industryWear(industryActiveTier(w,m)),'Для ремонта нужно 4 руды.');w.wear=Math.ceil(max/4)}
   return {kind};
 }
 case 'smelt':
   checkTier();
   requireThat(w.raw[2*tier]>=2&&w.raw[2*tier+1]>=2&&w.refined[tier]<9999,'Нужно по 2 единицы каждой руды.');
   w.raw[2*tier]-=2;w.raw[2*tier+1]-=2;w.refined[tier]++;return {kind,tier};
 case 'bag':
 case 'tool':{
   const cost=kind==='bag'?industryBagCost(w):industryToolCost(w);
   requireThat(w[kind]<INDUSTRY_MAX&&industryRefined(w)>=cost,'Недостаточно материалов или достигнут максимум.');
   spend(w.refined,cost);w[kind]++;
   if(kind==='tool')w.wear=Math.min(industryDurability(w),w.wear+20);
   return {kind,level:w[kind]};
 }
 case 'contract':
   checkTier();
   requireThat(w.refined[tier]>=3,'Для заказа нужно 3 обработанных материала.');
   w.refined[tier]-=3;w.orders++;return {kind,tier,tokens:industryContractReward(tier)};
 default:
   requireThat(false,'Неизвестное действие мастерской.');
 }
}
