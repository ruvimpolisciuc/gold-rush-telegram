// Shared, authoritative pet catalogue. Rates are integer thousandths of a token per second.
export const PET_PRICE4935=100,PET_REFUND4935=99;
export const petTiers4935=Object.freeze([
 {name:'Обычный',nameEn:'Common',color:'#aeb5c1',milli:5,weight:500},
 {name:'Необычный',nameEn:'Uncommon',color:'#78d99d',milli:15,weight:250},
 {name:'Редкий',nameEn:'Rare',color:'#72b6ff',milli:40,weight:150},
 {name:'Эпический',nameEn:'Epic',color:'#bd8aff',milli:80,weight:70},
 {name:'Легендарный',nameEn:'Legendary',color:'#ffd383',milli:150,weight:25},
 {name:'Мифический',nameEn:'Mythic',color:'#ff839d',milli:300,weight:5}
].map(Object.freeze));
// id, Russian and English names, body silhouette, coat, shadow, highlight, pattern
const groups=[
 [
 ['beagle','Бигль','Beagle','dog','#c5945f','#714538','#f5e2c8','saddle'],
 ['dachshund','Такса','Dachshund','longdog','#a96b42','#62342d','#e5b680','plain'],
 ['pug','Мопс','Pug','pug','#d1ab7c','#765c50','#f5d6a4','mask'],
 ['labrador','Лабрадор','Labrador','dog','#d5aa68','#9e7044','#ffe5b6','plain'],
 ['ginger','Рыжий кот','Ginger cat','cat','#e8a05b','#aa603e','#ffe0b0','stripe'],
 ['graycat','Серый кот','Gray cat','cat','#9b9aa9','#62637e','#e4deeb','stripe'],
 ['blackcat','Чёрный кот','Black cat','cat','#51485e','#30283f','#afa3bd','plain'],
 ['grayrabbit','Серый кролик','Gray rabbit','rabbit','#a79aa8','#746372','#e9d7d8','plain'],
 ['hamster','Хомяк','Hamster','rodent','#d8a36e','#9e674b','#fff0ca','patch'],
 ['guineapig','Морская свинка','Guinea pig','guinea','#b77e57','#6e4840','#f6e1c6','patch'],
 ['duck','Утка','Duck','duck','#d9bd74','#a08a4e','#fff2b8','mallard'],
 ['frog','Лягушка','Frog','frog','#93cd52','#43935b','#def59b','plain']
 ],[
 ['corgi','Корги','Corgi','longdog','#e1a361','#af7548','#fff0db','blaze'],
 ['shiba','Сиба-ину','Shiba Inu','shiba','#d98b48','#a45b38','#ffe5bc','blaze'],
 ['jackrussell','Джек-рассел','Jack Russell','dog','#e9ddcd','#a17b63','#fff8e7','patch'],
 ['siamese','Сиамская кошка','Siamese cat','cat','#ddc8b0','#8f6966','#fff0d1','mask'],
 ['british','Британская кошка','British Shorthair','roundcat','#939bb2','#5c647f','#d7dbe7','plain'],
 ['whiterabbit','Белый кролик','White rabbit','rabbit','#f2e3e4','#bb9eaa','#fff9ef','plain'],
 ['chinchilla','Шиншилла','Chinchilla','rodent','#9ca6bc','#626d8b','#e2e3ed','plain'],
 ['goose','Гусь','Goose','goose','#f2e5d4','#b7adbb','#fff9dd','plain'],
 ['hedgehog','Ёж','Hedgehog','hedgehog','#9e744f','#614838','#e4caa1','plain'],
 ['turtle','Черепаха','Turtle','turtle','#749661','#496953','#c8cf7c','plain']
 ],[
 ['husky','Хаски','Husky','wolf','#a3b2c5','#576781','#f2eee4','blaze'],
 ['dalmatian','Далматин','Dalmatian','dog','#f1e7dc','#514456','#fff7e8','spots'],
 ['collie','Бордер-колли','Border Collie','wolf','#62556a','#3d324d','#f4e9d4','blaze'],
 ['mainecoon','Мейн-кун','Maine Coon','fluffycat','#b88f68','#785b51','#f0d5b7','stripe'],
 ['bengal','Бенгальская кошка','Bengal cat','cat','#dfa75e','#80503b','#ffe4ae','spots'],
 ['fox','Лиса','Fox','fox','#de7744','#9a4633','#f8d8a0','blaze'],
 ['raccoon','Енот','Raccoon','raccoon','#a6a0aa','#665d76','#e7dbd9','mask'],
 ['owl','Сова','Owl','owl','#b38a64','#755442','#efcea4','plain'],
 ['otter','Выдра','Otter','otter','#ad7b56','#6e4b3e','#e8d1a9','plain']
 ],[
 ['samoyed','Самоед','Samoyed','fluffydog','#f0e4d6','#b6a4ad','#fff9e9','plain'],
 ['shepherd','Овчарка','German Shepherd','wolf','#c39360','#5e484a','#f4c98c','saddle'],
 ['persian','Персидская кошка','Persian cat','fluffycat','#e2c9b8','#a48c9b','#fff3dd','plain'],
 ['caracal','Каракал','Caracal','lynx','#cd9864','#966249','#f4dbaf','plain'],
 ['fennec','Фенек','Fennec fox','fennec','#edc58e','#b48c62','#fff1cf','blaze'],
 ['panda','Панда','Panda','bear','#eee2d2','#514356','#fff9ee','mask'],
 ['parrot','Попугай ара','Macaw','parrot','#df644a','#943e4b','#ffd36d','plain'],
 ['penguin','Пингвин','Penguin','penguin','#77839a','#404758','#f2e8d8','plain']
 ],[
 ['wolf','Волк','Wolf','wolf','#8f8c9c','#505264','#d3ccd1','plain'],
 ['lynx','Рысь','Lynx','lynx','#c29a70','#805e50','#eed7b6','spots'],
 ['redpanda','Красная панда','Red panda','raccoon','#c77a49','#754353','#ffe1bc','blaze'],
 ['snowowl','Полярная сова','Snowy owl','owl','#f1e8dd','#9f9eaf','#fffdf1','spots'],
 ['alpaca','Альпака','Alpaca','alpaca','#e4ccb2','#ab8d87','#fff2d6','plain'],
 ['tiger','Тигрёнок','Tiger cub','bigcat','#e2a052','#8e5542','#ffedc9','stripe']
 ],[
 ['snowleopard','Снежный барс','Snow leopard','bigcat','#bbc4d0','#66738b','#f5f0e8','spots'],
 ['arcticfox','Песец','Arctic fox','fox','#efe7e6','#aaabc1','#fffdf5','blaze'],
 ['lion','Лев','Lion','lion','#d8a65e','#946039','#ffe4ae','plain'],
 ['panther','Чёрная пантера','Black panther','bigcat','#55465e','#322942','#aa8eb5','spots'],
 ['whitetiger','Белый тигр','White tiger','bigcat','#e9e5e3','#645d78','#fff7ed','stripe']
 ]
];
export const pets4935=Object.freeze(Object.fromEntries([['starter',Object.freeze({key:'starter',name:'Собака Иви',nameEn:"IIWII’s dog",tier:0,body:'starter'})],...groups.flatMap((list,tier)=>list.map(([key,name,nameEn,body,coat,shade,light,pattern])=>[key,Object.freeze({key,name,nameEn,tier,body,coat,shade,light,pattern})]))]));
export const petPool4935=Object.freeze(Object.keys(pets4935).filter(k=>k!=='starter'));
// Old accounts keep a dog they already unlocked under the previous IIWII rule.
export function starterUnlocked4936(s){
 return !!s.mine4925&&(s.mine4925.depth>=1||s.petStarter4936===true||(s.petStarter4936===undefined&&s.mine4925.robot>=1));
}
export function petRateText4936(m,lang='ru-RU'){
 return (m/1000).toLocaleString(lang,{minimumFractionDigits:3,maximumFractionDigits:3});
}
export function ownsPet4935(s,key){
 return typeof key==='string'&&Object.hasOwn(pets4935,key)&&(key==='starter'?starterUnlocked4936(s):s.pets4935?.[key]===true);
}
export function equippedPet4935(s){return s.mine4925?(ownsPet4935(s,s.activePet4935)?s.activePet4935:ownsPet4935(s,'starter')?'starter':null):null}
export function petRateMilli4935(s){const k=equippedPet4935(s);return k?petTiers4935[pets4935[k].tier].milli:0}
export function drawPetKey4935(random){
 let roll=random(1000),tier=0;
 for(;tier<petTiers4935.length-1;tier++){if(roll<petTiers4935[tier].weight)break;roll-=petTiers4935[tier].weight}
 const pool=groups[tier];return pool[random(pool.length)][0];
}
