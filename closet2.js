// Stable slot + item keys. New items must be appended within a slot.
export const slots=['Головные уборы','На шею','Очки','За спиной','Свечение'];
const names=[
'Кепка|Панама|Помпон|Цилиндр|Берет|Шляпа шерифа|Бандана|Поварской колпак|Уши кота|Каска|Заячьи уши|Пиратская треуголка|Шлем викинга|Грибочек|Волшебник|Капитан|Корона льда|Нимб|Рога дракона|Золотая корона',
'Галстук|Бабочка|Шарф|Бусы|Шейный платок|Матроска|Наушники|Бейдж|Бант|Колокольчик|Медаль|Звёздный кулон|Роза|Лисья манишка|Цепочка|Амулет луны|Кристалл|Орден солнца|Пламя|Алмазное сердце',
'Круглые очки|Квадраты|Монокль|Одноглазый Джо|Авиаторы|Кошачий взгляд|Два цвета|Маска ниндзя|Снежные очки|Очки учёного|Детектив|Прицел|Сердечки|Пиксельный хит|Кибервизор|Молнии|Звёзды|Лазер|Голограмма|Золотая маска',
'Рюкзак|Плащ|Флажок|Воздушный шар|Росток|Свиток|Ракета|Зонт|Пчелиные крылья|Пара фонарей|Паруса|Летучая мышь|Лепестки|Пропеллер|Перья|Ледяные шипы|Крылья феи|Два спутника|Крылья дракона|Феникс',
'Лунный свет|Зелёная дымка|Неоновый пульс|Коралловый круг|Сиреневый туман|Светлячки|Золотая пыль|Падающий снег|Весенний дождь|Розовые искры|Звёздная ночь|Орбита|Затмение|Северное сияние|Кольца Сатурна|Гроза|Рубиновый огонь|Ледяная буря|Галактика|Солнечная вспышка'];
const colors='ee5966 4bdac1 ff8873 889eff d099ff ffc05f 77ef95 fff1c9 e48bdc ffad3c 9de4ff a9a1e9 ff729f ff5155 6dc5ff 75e6db 7ce5ff fff2a0 ff6e3a ffd350'.split(' ');
export const closet=names.flatMap((line,slot)=>line.split('|').map((name,n)=>{
 const currency=n<15?'gems':'hearts';
 const price=(n<8?6*(n+1):n<15?60+15*(n-8):[8,15,25,40,55][n-15])*(slot===4?2:1);
 return {key:'wear'+slot+'_'+n,slot,n,name,currency,price,color:'#'+(slot===4?['d7eaff','50ff93','38daff','ff8960','ce81ff','97ffa8','ffca39','a5d9ff','42d6ff','ff75d7','c5a7ff','66e7f3','b586ff','3effbc','f483bc','86aaff','ff422e','7cefff','be6fff','ffb62b'][n]:colors[n])};
}));

for(const [theme,parts] of [
 ['#ffd866',['Корона рассвета','Сердце солнца','Взор грифона','Крылья грифона','Солнечный венец']],
 ['#75eeff',['Диадема льда','Звезда севера','Ледяная маска','Мантия метели','Полярный круг']]
]){
 const n=theme==='#ffd866'?20:21;
 parts.forEach((name,slot)=>closet.push({key:'wear'+slot+'_'+n,n,slot,name,
   legendary:true,color:theme,currency:'hearts',price:[125,90,95,135,150][slot]}));
}

const collections33=[
 ['#ef4d58','#62b597','Колпак Санты|Зимний шарфик|Очки с инеем|Мешок подарков|Первый снег'],
 ['#ffa47a','#db486f','Лисьи ушки|Бант сакуры|Розовые линзы|Лисьи хвосты|Лепестки сакуры'],
 ['#9a8dff','#5fe5fb','Шляпа астролога|Лунный камень|Визор кометы|Звёздный плащ|Созвездие'],
 ['#54c493','#ffd878','Венок друида|Лист клевера|Лесной монокль|Крылья стрекозы|Летний лес'],
 ['#55cff5','#3364ac','Бескозырка|Морской узел|Очки ныряльщика|Плавники|Пузырьки'],
 ['#f4b548','#e05b3b','Шляпа пилота|Шёлковый платок|Очки пилота|Медный дирижабль|Золотые искры']
];
collections33.forEach(([color,accent,line],theme)=>line.split('|').forEach((name,slot)=>{
 const n=22+theme;
 closet.push({key:'wear'+slot+'_'+n,n,slot,name,color,accent,theme,
   currency:slot>=3?'hearts':'gems',price:slot>=3?18+7*theme:45+20*theme+8*slot});
}));

// Ten unique mythic wearables and two animated auras; stable keys do not overwrite old purchases.
for(const [n,name,color,accent,slot] of [
 [28,'Корона затмения','#7d5eff','#fff0a0',0],[29,'Шлем феникса','#ff694d','#ffdb65',0],
 [30,'Диадема глубин','#20bdb2','#baefff',0],[31,'Рога грозы','#79a4ff','#f1faff',0],[32,'Венец звёзд','#db82ff','#fff1f6',0],
 [28,'Крылья затмения','#7d5eff','#fff0a0',3],[29,'Плащ феникса','#ff694d','#ffdb65',3],
 [30,'Панцирь глубин','#20bdb2','#baefff',3],[31,'Крылья грозы','#79a4ff','#f1faff',3],[32,'Мантия галактики','#db82ff','#fff1f6',3],
 [28,'Мифическое сияние · Сверхновая','#ff9f55','#fff2c0',4],[29,'Мифическое сияние · Туманность','#9968ff','#94eaff',4]
]){
 closet.push({key:'wear'+slot+'_'+n,n,slot,name,color,accent,mythic:true,isNew:true,currency:'hearts',price:slot===4?180:150+5*(n-28)});
}

// 4.9.26: stable, independent outfit keys — ten themed collections.
const mineCollections4926=[
 ['#d69c60','#ffe2a4','Каска разведчика|Латунный жетон|Очки старателя|Походный ранец|Янтарные искры'],
 ['#d17d50','#ffe2a7','Медный шлем|Медаль рудокопа|Медные очки|Механический ранец|Медный ореол'],
 ['#ad75ea','#eacaff','Корона аметиста|Аметистовый кулон|Аметистовый визор|Кристальные крылья|Аметистовый вихрь'],
 ['#6cbff0','#d6fbff','Диадема ледника|Северный амулет|Ледяной визор|Крылья ледника|Ледяные звёзды'],
 ['#ef7851','#ffdab0','Шлем магмы|Амулет пламени|Огненный визор|Крылья магмы|Огненное кольцо'],
 ['#60cf9d','#e6ffc3','Венец изумруда|Изумрудный медальон|Зелёные линзы|Крылья изумруда|Зелёное сияние'],
 ['#f6c25e','#fff1bc','Корона цитадели|Золотой орден|Золотой визор|Крылья цитадели|Золотой венец'],
 ['#8b75d4','#dfbfff','Обсидиановый шлем|Амулет бездны|Обсидиановый визор|Крылья бездны|Фиолетовая орбита'],
 ['#76aafb','#e1f7ff','Астральная корона|Кулон созвездия|Астральные очки|Астральные крылья|Созвездие глубин'],
 ['#ffd37b','#f7bac8','Корона вечности|Королевский орден|Рубиновая маска|Королевские крылья|Сияние вечности']
];
mineCollections4926.forEach(([color,accent,names],tier)=>names.split('|').forEach((name,slot)=>{
 const n=33+tier;
 closet.push({key:'wear'+slot+'_'+n,n,slot,name,color,accent,miningTheme:tier,isNew:true,
 currency:slot===0||slot===3||slot===4?'hearts':'gems',price:slot===0||slot===3||slot===4?Math.min(180,20+tier*16+slot*3):Math.min(300,45+tier*30)});
}));
// Automatic mining progression look; manually equipped items always win.
// Stage 0 is the familiar undecorated purple IIWII.
export function miningLook4926(level=0,manual={}){
 const result={};
 if(Number.isInteger(level)&&level>0){
  const tier=Math.min(9,Math.floor((level-1)/10)),stage=(level-1)%10+1,n=33+tier;
  const previous=tier?32+tier:null;
  for(const [slot,unlock] of [[0,1],[1,3],[2,5],[3,7],[4,9]]){
   if(stage>=unlock)result[slot]='wear'+slot+'_'+n;
   else if(previous!==null)result[slot]='wear'+slot+'_'+previous;
  }
  // A distinct alternate accessory on the even stages, followed by a full set.
  if(stage===9)result[4]="wear4_"+(15+tier%5);
  if(stage%2===0&&stage!==10){
   const slot=[1,2,3,4][stage/2-1];result[slot]='wear'+slot+'_'+(15+(tier+stage)%5);
  }
 }
 for(const item of closet)if(manual?.[item.slot]===item.key)result[item.slot]=item.key;
 return result;
}

// A progression set is never mixed with another tier or a purchased accessory.
export function progressLook4928(level=0){
 const result={};if(!Number.isInteger(level)||level<=0)return result;
 const tier=Math.min(9,Math.floor((level-1)/10)),stage=(level-1)%10+1,n=33+tier;
 for(const [slot,unlock] of [[0,1],[1,3],[2,5],[3,7],[4,9]])if(tier>0||stage>=unlock)result[slot]='wear'+slot+'_'+n;
 return result;
}
