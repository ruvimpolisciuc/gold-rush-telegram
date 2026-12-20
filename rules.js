import {PLAYER_MAX4943,playerXP4943,levelInfo,XP_BOOST_MAX4945,XP_BOOST_PRICE4945,xpMultiplier4945,xpEarned4945} from './progress4945.js?v=4945-release1';
export {PLAYER_MAX4943,playerXP4943,xpMultiplier4945,xpEarned4945};
import {petRateMilli4935} from './pets4935.js?v=4936-release1';
import {mineIncomeUnits4933} from './mine4925.js?v=4961-cardbalance1';
const cases = {
  wood: { name: 'Деревянный сундук',nameEn:'Wooden Chest', image: 'pixel_chest.webp', cost: 50, coinChance:12, coinPrize:1, bonusBase: 5, min: 1, max: 3 },
  gold: { name: 'Золотой сундук',nameEn:'Golden Chest', image: 'pixel_golden_chest.webp', cost: 145, coinChance:18, coinPrize:2, bonusBase: 15, min: 4, max: 9 },
  myth: { name: 'Мифический сундук',nameEn:'Mythic Chest', image: 'pixel_mythic_chest.webp', cost: 490, coinChance:25, coinPrize:4, bonusBase: 50, min: 18, max: 30 },
  obsidian: { name: 'Обсидиановый сундук',nameEn:'Obsidian Chest', image: 'pixel_lava_chest.webp', cost: 1550, coinChance:35, coinPrize:10, bonusBase: 150, min: 72, max: 96 }
};
const upgrades = {
  duo: { cap:120, name:'ДВА КАСАНИЯ', desc:'Навсегда. Касайся монеты двумя пальцами одновременно, чтобы удвоить токины и коины за касание.', base:120, scale:1, icon:'icon_1_fist' },
  tap: { cap:1000000, name: 'СИЛЬНЫЙ КУЛАК', desc: '+0,01 токинов за уровень. Серия не умножает бонус.', base: 1, scale: 1, icon: 'icon_1_fist' },
  auto: { limit:500, cap:450, name: 'АВТОДОБЫЧА IIWII', desc: 'От 0,10 токинов в секунду. Каждый следующий уровень добавляет 0,01.', base: 32, stepTenths: 6, icon: 'icon_2_robot' },
  rhythm: { limit:1000, cap:450, name: 'ЗАПАС РИТМА', desc: 'Даёт больше времени между нажатиями. Цена следующих уровней растёт, эффект постепенно замедляется.', base: 1.5, stepTenths: 2, icon: 'icon_3_rhythm' },
  magnet: { limit:10, cap:600, name: 'МАГНИТ КОИНОВ', desc: 'От 0,3% до 1% за 10 уровней. Коин гарантирован за 250 попыток в серии.', base: 18, scale: 1.5, icon: 'icon_4_magnet' },
  epic: { limit:500, cap:450, name: 'ЭПИЧЕСКОЕ НАЖАТИЕ', desc: '+0,02 токинов за уровень. Серия умножает бонус.', base: 5, stepTenths: 7, icon: 'icon_5_press' },
  xpBoost4945: {limit:XP_BOOST_MAX4945,cap:XP_BOOST_PRICE4945,base:XP_BOOST_PRICE4945,scale:1,name:'ОПЫТ МАЙНИНГА',desc:'+30% XP за ступень, до ×4. Цена фиксированная.',icon:'mining-xp-4958'}
};
const skins = {
  luck: { name: 'Удача',nameEn:'Luck', image: 'skins/luck', level: 1, cost: 0, glow: 'skins/luck-glow.gif', glint: 'skins/luck-glint.gif' },
  silver: { name: 'Серебро',nameEn:'Silver', image: 'coin_02_silver', level: 1, cost: 0 },
  copper: { name: 'Медь',nameEn:'Copper', image: 'coin_03_copper', level: 4, cost: 1 },
  gold: { name: 'Золото',nameEn:'Gold', image: 'coin_01_gold', level: 5, cost: 1 },
  emerald: { name: 'Изумруд',nameEn:'Emerald', image: 'coin_04_emerald', level: 6, cost: 1 },
  ice: { name: 'Лёд',nameEn:'Ice', image: 'coin_05_ice', level: 7, cost: 1 },
  rose: { name: 'Роза',nameEn:'Rose', image: 'coin_08_rose', level: 8, cost: 1 },
  iron: { name: 'Сталь',nameEn:'Steel', image: 'coin_09_iron', level: 9, cost: 1 },
  lava: { name: 'Лава',nameEn:'Lava', image: 'coin_07_lava', level: 10, cost: 1 },
  mythic: { name: 'Мифический',nameEn:'Mythic', image: 'coin_06_mythic', level: 11, cost: 1 },
  holo: { name: 'Голограмма',nameEn:'Holographic', image: 'coin_10_holo', level: 12, cost: 1 },
  newyear: { name: 'Новый год 2027',nameEn:'New Year 2027', image: 'coin_11_newyear', event: true }
};
const defaults = () => ({
  economy:29, progress4945:true, petStarter4936:false, cents:0, coins: 0, gems: 0, clicks: 0, xp: 0, levels: { duo:0, tap: 0, auto: 0, epic: 0, rhythm: 0, magnet: 0, xpBoost4945:0 },
  hearts: 0, heartAttempts: 0, ownedSkins: { luck: true, silver: true }, activeSkin: "luck",
  inventory: Object.fromEntries(Object.keys(cases).map(key => [key, 0])), lastSave: Date.now()
});

export const bonus42=s=>s.levels.tap;
function clickPower(state) {
  return 5 + 2*Math.min(500,state.levels.epic)+bonus42(state); // cents
}
function originalUpgradePrice(state, key) {
  const { base, scale, stepTenths, cap } = upgrades[key];
  if(key==='tap'){
    const n=state.levels.tap;
    return Math.min(cap*10,10+2*n+Math.floor(n*n/200))/10;
  }
  if(stepTenths)return Math.min(cap*10,base*10+state.levels[key]*stepTenths)/10;
  return Math.min(upgrades[key].cap, Math.ceil(base * scale ** state.levels[key]));
}
function upgradePrice(state,key){if(key==='xpBoost4945')return XP_BOOST_PRICE4945;const tenths=Math.round(originalUpgradePrice(state,key)*10);return key==='duo'?Math.ceil(tenths*7/100):Math.max(.1,Math.round(tenths*7/10)/10);}
const comboWindow = state => 420 + 280 * Math.min(1000,state.levels.rhythm) / (Math.min(1000,state.levels.rhythm) + 8);
export const COMBO_15_4942=50,COMBO_2_4942=100;
const comboMultiplier = combo => combo >= COMBO_2_4942 ? 2 : combo >= COMBO_15_4942 ? 1.5 : 1;
// Player level (XP), not the separately calculated mining depth.
export function levelRewards4942(from,to){
 const start=Math.max(2,from+1),end=Math.min(PLAYER_MAX4943,Math.max(from,to));
 let tokens=0;
 for(let n=start;n<=Math.min(end,11);n++)tokens+=10*(n-1);
 tokens+=Math.max(0,end-Math.max(11,start-1))*100;
 return {tokens,koins:Math.max(0,end-start+1)};
}
// Alternate rounding within a streak so balances stay integral across batches.
export function perks498(key){
 const rank=tiers.indexOf(skins[key]?.tier)+1;
 if(skins[key]?.mineCard)return {tap:0,auto:[0,2,4,6,8,12,15][rank],rush:0,myth:false};
 return {tap:[0,1,2,3,5,8,15][rank],auto:[0,0,1,2,3,5,10][rank],rush:rank===6?8:rank===5?5:0,myth:rank===6};
}
export function advance498(s,now){
 const p=perks498(s.activeSkin);
 if(!p.rush||now<(s.rushEnd||0))return;
 s.charge498=(s.charge498||0)+1;
 if(s.charge498>=200){s.charge498=0;s.rushEnd=now+p.rush*1000;s.rushKey=s.activeSkin}
}
function tapReward(state, combo, offset=0, now=Date.now(),meter=null) {
  const value = (clickPower(state)-bonus42(state))*comboMultiplier(combo)+bonus42(state,offset);
  const earned=value*incomeFactor43(state,now);
  const base=combo%2?Math.ceil(earned):Math.floor(earned);
  const p=perks498(state.activeSkin);
  if(!p.tap)return base;
  const rush=state.rushKey===state.activeSkin&&now<state.rushEnd;
  const units=base*(100+p.tap)*(rush?2:1)+(meter?.fraction498||0);
  if(meter)meter.fraction498=units%100;
  return Math.floor(units/100);
}
const heartGuarantee = state => 250;
const heartChance = state => Math.min(100,30+7*state.levels.magnet)/10000*(perks498(state.activeSkin).myth?1.1:1);
const holidayStart = Date.parse('2026-12-31T00:00:00+02:00');
const holidayEnd = Date.parse('2027-01-01T00:00:00+02:00');
const holidayPhase = now => now < holidayStart ? 'upcoming' : now < holidayEnd ? 'open' : 'ended';
export { cases,upgrades,skins,defaults,clickPower,levelInfo,upgradePrice,comboWindow,comboMultiplier,tapReward,heartGuarantee,heartChance,holidayStart,holidayEnd,holidayPhase };

// Новые облики добавляй в нужный список items. Не меняй ключи старых обликов.
export const chestPrice = 25;
export const mineCardPrice4961 = 50;
export const skinRebate497={coinChance:55,coinPrize:chestPrice};
export function chestCoins497(box,roll){
 return roll<box.coinChance?box.coinPrize:0;
}
export const renamePrice={hearts:20,gems:35};
export const tiers = [
  {label:'Обычный', weight:500, color:'#d7cedb', items:{common :'Закат'}},
  {label:'Необычный',weight:250,color:'#7ae3a4',items:{uncommon :'Сабля'}},
  {label:'Редкий',weight:150,color:'#83c7ff',items:{rare :'Стрекоза'}},
  {label:'Эпический',weight:70,color:'#dc9cff',items:{epic :'Феникс'}},
  {label:'Легендарный',weight:25,color:'#ffd069',items:{legendary :'Огненное солнце'}},
  {label:'Мифический',weight:5,color:'#ff838a',items:{eye :'Око'}}
];
for (const tier of tiers) for (const [id,name] of Object.entries(tier.items)) {
  if (Object.hasOwn(skins,id)) throw Error('Повтор ключа '+id);
  skins[id]={name,nameEn:({common:'Sunset',uncommon:'Saber',rare:'Dragonfly',epic:'Phoenix',legendary:'Fiery Sun',eye:'Eye'})[id],image:'skins/'+id,tier};
}
// Per thousand. Split the middle two Treasure tiers equally and merge the next two.
export const royalWeights = {venom:500, frost:200, ember:200, eclipse:95, royal:5};
export const royalCards = Object.keys(royalWeights);
export function royalForRoll(roll) {
  for (const id of royalCards) if ((roll-=royalWeights[id])<0) return id;
  throw Error('Проверь сумму весов Royal Chest');
}
for(const [key,tint,rays] of [
  ['ember','#ff7325',15],['frost','#75e4ff',6],['venom','#76ff59',9],
  ['eclipse','#ca86ff',8],['royal','#ffd359',16]
]){
  const image='royal/'+key;
  skins[key]={name:({ember:'Уголёк',frost:'Мороз',venom:'Яд',eclipse:'Затмение',royal:'Корона'})[key],nameEn:key[0].toUpperCase()+key.slice(1),image,tier:tiers[3],card:true,tint,rays,glow:image+'.gif',glint:image+'.gif'};
}
skins.royal.tier=tiers[5];
// A separate skin pack, using the same rarity, duplicate, supply and market rules.
export const mineCardWeights4960={};
export const mineCards4960=[];
for(const [id,name,nameEn,tier,weight] of [
 ['mole','Крот','Mole',0,250],['hamster','Хомяк','Hamster',0,250],
 ['dog','Пёс','Dog',1,125],['cat','Кот','Cat',1,125],
 ['badger','Барсук','Badger',2,75],['owl','Сова','Owl',2,75],
 ['fox','Лиса','Fox',3,35],['raven','Ворон','Raven',3,35],
 ['bear','Медведь','Bear',4,25],['dragon','Дракон','Dragon',5,5]
]){
 const key='minecard_'+id,image='minecards/'+id;
 mineCards4960.push(key);mineCardWeights4960[key]=weight;
 skins[key]={name,nameEn,image,tier:tiers[tier],mineCard:true,glow:image+'.webp',glint:image+'.webp'};
}
for(const skin of Object.values(skins))if(skin.tier===tiers[5])skin.limit=450;
skins.dawn={name:'Первый луч',nameEn:'First Ray',image:'skins/dawn',tier:tiers[4],personal:true,cost:150,gems:250};
export function tierForRoll(roll) {
  for (const tier of tiers) if ((roll-=tier.weight)<0) return tier;
  throw Error('Проверь сумму весов');
}

// Only eligible attempts consume a draw. The ledger owns the cursor.
export function rollHeart(s) {
  if (!s.heartCursor) return false;
  let x = s.heartCursor;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  s.heartCursor = x >>> 0;
  if (++s.heartAttempts >= heartGuarantee(s) || s.heartCursor / 4294967296 < heartChance(s)) {
    s.heartAttempts = 0;
    return true;
  }
  return false;
}

export {closet,slots} from './closet2.js?v=4936-release1';

// Cosmetic purchases only. Prices are whole coins.
export const furnishings = {
  lilac:{name:'Сирень',paint:'#8059ac',edge:'#c19ae9',cost:0},
  mint:{name:'Мята',paint:'#188579',edge:'#80ffcf',cost:350},
  berry:{name:'Вишня',paint:'#ae3455',edge:'#ff98ac',cost:600},
  gold:{name:'Золото',paint:'#c47820',edge:'#ffe488',cost:1200},
  sparks:{name:'Светлячки',cost:450},
  gems:{name:'Кристаллы',cost:900},
  oakDoor:{group:'door',section:'window',name:'Дверь «Мёд»',cost:1150},
  sageDoor:{group:'door',section:'window',name:'Дверь «Шалфей»',cost:1750},
  moonDoor:{group:'door',section:'window',name:'Дверь «Ночной сад»',cost:2400},
  loftPane:{group:'window',name:'Окно «Лофт»',cost:1450},
  ivoryPane:{group:'window',name:'Окно «Слоновая кость»',cost:1600},
  clearPane:{group:'window',name:'Безрамное окно',cost:1900},
  horizonPane:{group:'window',name:'Безрамная панорама',cost:2700},
  panorama:{group:'window',name:'Панорамное окно',cost:0},
  arch:{group:'window',name:'Арочное окно',cost:0},
  cottage:{group:'window',name:'Окно с переплётом',cost:0},
  aurora:{name:'Северное сияние',cost:1800}
};

for(const [key,name,paint,edge] of [
 ['sky','Небо','#367dc7','#9adaff'],['rose','Сакура','#e575ac','#ffd2ed'],
 ['plum','Слива','#713570','#f89edf'],['ice','Лёд','#96b9ce','#eeffff'],
 ['night','Графит','#393447','#9389a6'],['jade','Нефрит','#146852','#60e4a2'],
 ['peach','Персик','#c86b45','#ffbd86'],['lime','Лайм','#6d9c26','#dbff73'],
 ['ocean','Океан','#284892','#64a9ff'],['flame','Пламя','#cb3723','#ffa759'],
 ['lemon','Лимон','#d4ad21','#fff68f'],['cocoa','Какао','#714433','#da9e73']
])furnishings[key]={name,paint,edge,cost:500};
Object.assign(furnishings,{
 tree:{name:'Новогодняя ёлка',cost:1200},presents:{name:'Подарки',cost:300},
 flowers:{name:'Вазон с маками',cost:280},books:{name:'Стопка книг',cost:180},
 cat:{name:'Кот',group:'pet38',cost:850},
 goose38:{name:'Гусь',group:'pet38',cost:650},frog38:{name:'Лягушка',group:'pet38',cost:350},dog38:{name:'Пёс',group:'pet38',cost:850},
 bed38:{name:'Кровать',cost:1100},shelf38:{name:'Книжный шкаф',cost:750},lamp38:{name:'Торшер',cost:320},
 wood450:{name:"Снег",group:"floor",cost:0},wood451:{name:"Лён",group:"floor",cost:0},wood452:{name:"Лагуна",group:"floor",cost:0},wood453:{name:"Пыльная роза",group:"floor",cost:0},wood454:{name:"Гроза",group:"floor",cost:0},wood455:{name:"Махагон",group:"floor",cost:0},wood456:{name:"Глубокий индиго",group:"floor",cost:0},wood457:{name:"Уголь",group:"floor",cost:0},
 walnut38:{name:'Орех',group:'floor',cost:0},ash38:{name:'Ясень',group:'floor',cost:0},oak38:{name:'Светлый дуб',group:'floor',cost:0},smoke38:{name:'Графит',group:'floor',cost:0},globe:{name:'Снежный шар',cost:480},
 rugBlue:{name:'Лунный круг',group:'rug',cost:700},
 rugPine:{name:'Лесная звезда',group:'rug',cost:700},
 rugLilac:{name:'Цветок сирени',group:'rug',cost:750},
 chairWine:{name:'Кресло «Бархат»',group:'chair',cost:950},
 chairSky:{name:'Кресло «Лазурь»',group:'chair',cost:950},
 chairHoney:{name:'Кресло «Мёд»',group:'chair',cost:1000}
});

furnishings.hearth={name:'Камин с живым огнём',cost:0};
export const wallpapers={
 lilac:['Сирень','#f5dfed','roses'], mint:['Мята','#cce5da','leaves'],
 honey:['Ваниль','#fae9c9','stars'],peach:['Персик','#ffdaca','roses'],
 sky:['Утро','#d3e5f4','stars'],rose:['Пион','#f1d4df','leaves'],
 linen:['Лён','#ece2d9','plain']
};
export function roomSkins(key){
 if(typeof key!=='string'||!Object.hasOwn(skins,key))return [];
 const s=skins[key];
 if(s.cost>0)return ['rug','ornaments'];
 if(s.tier&&!s.personal)return ['frame','ornaments'];
 return [];
}
// Centre, baseline, sprite width and height in room pixels.
const furnitureBoxes={
 chair:[42,177,72,68],hearth:[216,156,76,80],tree:[58,153,114,120],
 books:[211,193,32,25],flowers:[161,156,26,25],pet38:[197,221,52,36],bed38:[62,194,86,54],shelf38:[32,155,54,72],lamp38:[170,159,32,60],
 globe:[132,156,22,25],presents:[68,179,40,28],gems:[107,157,24,22],
 rug:[128,232,156,63],art:[32,85,46,54]
};
export function roomBounds(key){
 if(furnishings[key]?.group==='ceiling4915')return {fixed:true,x:128,y:34,w:66,h:42,left:128,right:128,top:34,bottom:34};
 if(furnishings[key]?.group==='door')return {door:true,x:206,y:153,w:50,h:100,left:18,right:238,top:153,bottom:153};
 if(key==='view39')return {x:128,y:128,w:128,h:120,left:66,right:190,top:123,bottom:137};
 const group=key.startsWith('art:')?'art':key==='coinRug'?'rug':furnishings[key]?.group||key;
 if(!Object.hasOwn(furnitureBoxes,group))return null;
 const [x,y,w,h]=furnitureBoxes[group],wall=group==='art';
 return {x,y,w,h,left:w/2,right:256-w/2,top:wall?h+2:group==='rug'?218:153,bottom:wall?139:group==='rug'?253:244};
}

export const autoCents=10, offlineLimit48=86400;
export const rate42=s=>s.oreEconomy4970?0:s.mine4925?(mineIncomeUnits4933(s.mine4925,perks498(s.activeSkin).auto,clickPower(s))+petRateMilli4935(s)*2.5)/5:s.levels.auto?(45+5*Math.min(s.levels.auto,500))*(100+perks498(s.activeSkin).auto)/100:0;
export function autoUnits43(s,sec,now=s.lastSave+sec*1000){
 if(s.oreEconomy4970)return 0;
 if(s.mine4925){
  // Accrue integer microtokens first, then convert to existing ledger units.
  const perSecond=Math.round((mineIncomeUnits4933(s.mine4925,perks498(s.activeSkin).auto,clickPower(s))+petRateMilli4935(s)*2.5)*400);
  return (sec*perSecond+Math.round((s.units43??0)*400))/400;
 }
 const end=(s.meal42??s.lastSave)+(s.fed42??70)*360000;
 const hungry=Math.max(0,Math.min(sec,Math.floor((now-end)/1000)));
 return (sec*5-hungry)*rate42(s)+(s.units43??(s.fifth42||0)*5);
}
export const auto42=(s,sec,now)=>Math.floor(autoUnits43(s,sec,now)/25);
export const incomeFactor43=(s,now)=>s.mine4925?1:fullness42(s,now)>0?1:.8;
export const food42={apple:['Яблоко',300,20],soup:['Суп',720,55],pie:['Пирог',1200,100]};
export const fullness42=(s,now)=>Math.max(0,(s.fed42??70)-Math.floor(Math.max(0,now-(s.meal42??s.lastSave??now))/360000));
export const surface42=k=>['hearth','shelf38'].includes(furnishings[k]?.copyOf||k)||['table','desk','cabinet','radio','bench','pouf'].includes(furnishings[k]?.kind);
export const small42=k=>['books','flowers','gems','globe','presents'].includes(furnishings[k]?.copyOf||k)||['bouquet','cake','cactus','lantern'].includes(furnishings[k]?.kind);
export function exchange(key){
 if(!Object.hasOwn(skins,key)||skins[key].personal)return 0;
 if(skins[key].card)return {venom:12,frost:22,ember:22,eclipse:36}[key]||0;
 return [10,20,35,50][tiers.indexOf(skins[key].tier)]||0;
}
export const tradable=k=>Object.hasOwn(skins,k)&&!skins[k].personal&&tiers.indexOf(skins[k].tier)>=4;
export const frameX=x=>Math.max(18,Math.min(238,x));
export function nearestFrame4916(x,center,others=[],fallback=32){
 let best=fallback,dist=Infinity;
 for(let n=18;n<=238;n++){
   if(Math.abs(n-center)<55||others.some(p=>Math.abs(n-p)<25))continue;
   const d=Math.abs(x-n);
   if(d<dist){dist=d;best=n}
 }
 return best;
}

// Three coordinated fabric and wood finishes for each studio piece.
const collections40=[
 ['sofa','Диван',3600,80,52,181,186,'soft','Отдыхает на диване'],
 ['pouf','Пуф',600,40,30,155,210,'soft','Сидит на пуфе'],
 ['bench','Банкетка',1250,66,35,86,197,'soft','Отдыхает'],
 ['table','Чайный стол',990,64,43,120,193,'wood','Пьёт чай'],
 ['desk','Письменный стол',2100,74,55,63,163,'wood','Рисует'],
 ['cabinet','Комод',1750,60,56,185,159,'wood','Складывает одежду'],
 ['plant','Пальма',380,44,64,158,158,'garden','Поливает пальму'],
 ['bouquet','Букет',180,38,43,84,172,'garden','Любуется цветами'],
 ['cactus','Кактус',120,36,46,213,185,'garden','Ухаживает за кактусом'],
 ['aquarium','Аквариум',4500,66,52,131,160,'things','Кормит рыбок'],
 ['clock','Часы',1350,40,80,99,157,'things','Сверяет время'],
 ['radio','Радиола',2200,56,47,176,198,'things','Слушает музыку'],
 ['cake','Торт',300,42,37,118,207,'things','Угощается'],
 ['lantern','Фонарь',290,30,42,71,193,'things','Зажигает фонарь'],
 ['tent','Домик питомца',1950,64,54,206,207,'soft','Играет в прятки']
];
for(const [kind,name,cost,w,h,x,y,section,activity] of collections40){
 ['Роза','Шалфей','Черника'].forEach((title,tone)=>{
   const key=kind+'40_'+tone;
   furnishings[key]={name:name+' · '+title,cost,kind,tone,section,activity};
   furnitureBoxes[key]=[x,y,w,h];
 });
}
Object.assign(wallpapers,{"wall450": ["Снег", "#fffaf1", "lace"], "wall451": ["Лён", "#ecdbbb", "dots"], "wall452": ["Лагуна", "#9dc9bf", "sprigs"], "wall453": ["Пыльная роза", "#c78f99", "daisy"], "wall454": ["Гроза", "#62748e", "stars"], "wall455": ["Махагон", "#683c40", "plain"], "wall456": ["Глубокий индиго", "#28223e", "stars"], "wall457": ["Уголь", "#14141d", "dots"]});
Object.assign(wallpapers,{butter:['Мёд','#ffdfac','stars'],sage:['Шалфей','#c4d5b5','sprigs'],blush:['Зефир','#ffd3d1','dots'],dusk:['Сумерки','#9897bf','stars']});

Object.assign(wallpapers,{meadow43:['Ромашки','#d9e9c9','daisy'],porcelain43:['Фарфор','#dceafa','lace'],apricot43:['Абрикос','#fff0c9','roses']});

// Whole-coin room prices. Free starter pieces and finishes stay available.
const roomPrices={
 mint:220,berry:480,gold:2400,sparks:360,gems:1100,aurora:3200,
 tree:1800,presents:240,flowers:160,books:90,cat:1200,dog38:1200,goose38:750,frog38:420,
 bed38:2800,shelf38:1650,lamp38:540,globe:650,rugBlue:580,rugPine:720,rugLilac:890,
 chairWine:1950,chairSky:1950,chairHoney:2150
};
for(const [key,item] of Object.entries(furnishings)){
 if(Object.hasOwn(roomPrices,key))item.cost=roomPrices[key];
 else if(item.paint&&item.cost)item.cost=450;
}

// Independent instances: four of each purchasable floor piece. Old item keys stay intact.
for(const [key,item] of Object.entries(furnishings)){
 if(!item.cost||item.paint||item.group&&!['chair'].includes(item.group)||!roomBounds(key)||['tree','hearth','sparks','aurora'].includes(key))continue;
 const original=roomBounds(key);
 for(let n=2;n<=4;n++){
   const copy=key+'Copy4915_'+n;
   furnishings[copy]={...item,group:undefined,kind:item.kind||item.group||key,copyOf:key,previousCopy:n===2?key:key+'Copy4915_'+(n-1),name:item.name+' · копия '+n,section:item.section||'decor',tone:item.tone??({chairHoney:3,chairSky:2,bed38:2,books:1}[key]||0)};
   furnitureBoxes[copy]=[original.x,original.y,original.w,original.h];
 }
}
for(const [key,name,cost,tone] of [['chandelier4915Gold','Люстра «Янтарь»',650,0],['chandelier4915Crystal','Люстра «Кристалл»',1150,1],['chandelier4915Moon','Люстра «Луна»',1800,2]]){
 furnishings[key]={name,cost,tone,kind:'chandelier4915',group:'ceiling4915',section:'decor'};
 furnitureBoxes.ceiling4915=[128,34,66,42];
}
