const cases = {
  wood: { name: 'Деревянный', image: 'pixel_chest.webp', cost: 1999, bonusBase: 100, min: 1, max: 20 },
  gold: { name: 'Золотой', image: 'pixel_golden_chest.webp', cost: 4556, bonusBase: 1000, min: 1, max: 50 },
  myth: { name: 'Мифический', image: 'pixel_mythic_chest.webp', cost: 7889, bonusBase: 5000, min: 100, max: 1000 },
  obsidian: { name: 'Обсидиановый', image: 'pixel_lava_chest.webp', cost: 20450, bonusBase: 8000, min: 500, max: 5000 }
};
const upgrades = {
  tap: { name: 'СИЛЬНЫЙ КЛИК', desc: '+1 монета за нажатие', base: 5, scale: 1.65, icon: 'icon_1_fist' },
  auto: { name: 'АВТОДОБЫЧА IIWII', desc: '+1 монета в секунду. Кирка меняется с уровнем.', base: 12, scale: 1.8, icon: 'icon_2_robot' },
  rhythm: { name: 'ЗАПАС РИТМА', desc: 'Даёт больше времени между кликами. Цена следующих уровней растёт, эффект постепенно замедляется.', base: 9, scale: 1.65, icon: 'icon_3_rhythm' },
  magnet: { name: 'МАГНИТ СЕРДЕЦ', desc: 'Повышает шанс сердца в быстрой серии и сокращает путь до гарантированной награды.', base: 14, scale: 1.7, icon: 'icon_4_magnet' },
  epic: { name: 'ЭПИЧЕСКОЕ НАЖАТИЕ', desc: '+5 монет за нажатие', base: 25, scale: 2, icon: 'icon_5_press' }
};
const skins = {
  silver: { name: 'Серебряная', image: 'coin_02_silver', level: 1, cost: 0 },
  copper: { name: 'Медная', image: 'coin_03_copper', level: 4, cost: 15 },
  gold: { name: 'Золотая', image: 'coin_01_gold', level: 5, cost: 22 },
  emerald: { name: 'Изумрудная', image: 'coin_04_emerald', level: 6, cost: 30 },
  ice: { name: 'Ледяная', image: 'coin_05_ice', level: 7, cost: 40 },
  rose: { name: 'Розовая', image: 'coin_08_rose', level: 8, cost: 50 },
  iron: { name: 'Стальная', image: 'coin_09_iron', level: 9, cost: 60 },
  lava: { name: 'Лавовая', image: 'coin_07_lava', level: 10, cost: 75 },
  mythic: { name: 'Мифическая', image: 'coin_06_mythic', level: 11, cost: 90 },
  holo: { name: 'Голографическая', image: 'coin_10_holo', level: 12, cost: 105 },
  newyear: { name: 'Новогодняя 2027', image: 'coin_11_newyear', event: true }
};
const defaults = () => ({
  coins: 0, gems: 0, clicks: 0, xp: 0, levels: { tap: 0, auto: 0, epic: 0, rhythm: 0, magnet: 0 },
  hearts: 0, heartAttempts: 0, ownedSkins: { silver: true }, activeSkin: "silver",
  inventory: Object.fromEntries(Object.keys(cases).map(key => [key, 0])), lastSave: Date.now()
});

function clickPower(state) {
  return 1 + state.levels.tap + 5 * state.levels.epic;
}
function levelInfo(state) {
  let level = 1, remain = state.xp, need = 50;
  while (remain >= need) {
    remain -= need;
    level++;
    need = Math.floor(50 * 1.2 ** (level - 1));
  }
  return { level, remain, need };
}
function upgradePrice(state, key) {
  const { base, scale } = upgrades[key];
  return Math.min(1000000, Math.ceil(base * scale ** state.levels[key]));
}
const comboWindow = state => 420 + 280 * state.levels.rhythm / (state.levels.rhythm + 8);
const comboMultiplier = combo => combo >= 60 ? 2.5 : combo >= 20 ? 2 : 1;
// Alternate rounding within a streak so balances stay integral across batches.
function tapReward(state, combo) {
  const value = clickPower(state) * comboMultiplier(combo);
  return combo % 2 ? Math.ceil(value) : Math.floor(value);
}
const heartGuarantee = state => Math.ceil(16 + 12 / (1 + state.levels.magnet / 5));
const heartChance = state => .065 + .135 * state.levels.magnet / (state.levels.magnet + 10);
const holidayStart = Date.parse('2026-12-31T00:00:00+02:00');
const holidayEnd = Date.parse('2027-01-01T00:00:00+02:00');
const holidayPhase = now => now < holidayStart ? 'upcoming' : now < holidayEnd ? 'open' : 'ended';
export { cases,upgrades,skins,defaults,clickPower,levelInfo,upgradePrice,comboWindow,comboMultiplier,tapReward,heartGuarantee,heartChance,holidayStart,holidayEnd,holidayPhase };

// Новые облики добавляй в нужный список items. Не меняй ключи старых обликов.
export const chestPrice = 100;
export const tiers = [
  {label:'Обычный', weight:500, color:'#d7cedb', items:{common:'Закат'}},
  {label:'Необычный',weight:250,color:'#7ae3a4',items:{uncommon:'Сабля'}},
  {label:'Редкий',weight:150,color:'#83c7ff',items:{rare:'Стрекоза'}},
  {label:'Эпический',weight:70,color:'#dc9cff',items:{epic:'Феникс'}},
  {label:'Легендарный',weight:25,color:'#ffd069',items:{legendary:'Огненное солнце'}},
  {label:'Мифический',weight:5,color:'#ff838a',items:{eye:'Око'}}
];
for (const tier of tiers) for (const [id,name] of Object.entries(tier.items)) {
  if (Object.hasOwn(skins,id)) throw Error('Повтор ключа '+id);
  skins[id]={name,image:'skins/'+id,tier};
}
skins.legendary.limit=100;
skins.dawn={name:'Первый луч',image:'skins/dawn',tier:tiers[4],personal:true,cost:100,gems:20000};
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

export {closet,slots} from './closet2.js';
