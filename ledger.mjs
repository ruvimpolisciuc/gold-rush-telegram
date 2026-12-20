import {migrateProgress4945,xpEarned4945} from './progress4945.js';
import {PET_PRICE4935,PET_REFUND4935,pets4935,ownsPet4935,equippedPet4935,petRateMilli4935,drawPetKey4935} from './pets4935.js';
import {MINE_MAX4925,MAX_DYNAMITE4925,COMBO_TAPS4925,newMine4925,miningLevel4925,mineSpec4925,mineCents4925,dynamitePrice4925,blastReward4925} from './mine4925.js';
import {newIndustry4968} from './industry4968.js';
import {migrateOre4970,accrueOre4970,oreAction4970,oreCardBonus4970,oreRate4970} from './ore-economy4970.js';
import {createMarket} from './market.mjs';
import { createHash, randomBytes, createHmac, timingSafeEqual, randomUUID, randomInt } from 'node:crypto';
import {
  perks498,advance498,chestCoins497,skinRebate497,offlineLimit48,autoUnits43,food42,fullness42,surface42,small42, frameX, roomBounds, roomSkins, wallpapers, furnishings, cases, upgrades, skins, closet, renamePrice, chestPrice, mineCardPrice4961, tierForRoll, defaults, tapReward, clickPower, levelInfo, levelRewards4942, PLAYER_MAX4943, playerXP4943, upgradePrice, comboWindow,
  rollHeart, holidayPhase
} from './rules.js';

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
// Level rewards are queued, never paid directly; all callers share the same rule.
function queueLevelRewards4943(state,from,to,now){
  const reward=levelRewards4942(from,to);
  if(reward.koins){
    state.levelMail4942??=[];
    for(let level=from+1;level<=to;level++)state.levelMail4942.push({level,tokens:levelRewards4942(level-1,level).tokens,koins:1,at:now});
  }
  return reward;
}
export function requireThat(valid, message, status = 400) {
  if (!valid) throw new ApiError(status, message);
}

export function telegramIdentity(initData, token, now = Date.now()) {
  const fields = new URLSearchParams(initData);
  const hash = fields.get('hash');
  const invalid = 'Открой игру заново из меню бота Telegram.';
  requireThat(new Set(fields.keys()).size === fields.size && /^[a-f0-9]{64}$/i.test(hash ?? ''), invalid, 401);
  fields.delete('hash');
  fields.sort();
  const signedText = [...fields].map(([key, value]) => key + '=' + value).join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(token).digest();
  const expected = createHmac('sha256', secret).update(signedText).digest();
  requireThat(timingSafeEqual(Buffer.from(hash, 'hex'), expected), invalid, 401);
  const age = now / 1000 - Number(fields.get('auth_date'));
  requireThat(age >= -30 && age <= 12 * 3600, invalid, 401);
  let user;
  try { user = JSON.parse(fields.get('user')); } catch {}
  requireThat(Number.isSafeInteger(user?.id) && user.id > 0, invalid, 401);
  return String(user.id);
}

const isCount = count => Number.isSafeInteger(count) && count > 0;
function addCoins(state, amount) {
  const cents=(state.cents||0)+amount;
  const balance = state.coins + Math.floor(cents/100);
  state.cents=cents%100;
  requireThat(Number.isSafeInteger(balance) && balance >= 0, 'Превышен допустимый баланс.');
  state.coins = balance;
}
function earned4915(state,key,value) {
  const stats=state.earned4915??={gold:0,rubies:0,koins:0};
  stats[key]=Math.min(Number.MAX_SAFE_INTEGER,(stats[key]||0)+Math.max(0,Math.round(value)));
}
const publicIdPattern = /^GR-[A-F0-9]{16}$/;
const requestIdPattern = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;

// Only the persisted identity resolved from verified Telegram data grants this privilege.
const developerId = 'GR-7A65C97213AD45D4';
const testId='TEST-ROOM-36';
const unlimited = row => row.public_id === testId;
const snapshot = (row,state) => ({...state,release4915:true,chestBatch4923:true,chestPurchase4924:true,mineFeature4925:true,petFeature4935:true,levels:{...state.levels,
  epic:Math.min(500,state.levels.epic),auto:Math.min(500,state.levels.auto),rhythm:Math.min(1000,state.levels.rhythm)},canTest:row.public_id===developerId||unlimited(row),testMode:unlimited(row),unlimited:unlimited(row)});
function applyAction(player, input, now) {
  const free=unlimited(player);
  const state = player.state;
  const { type, key, count, counts, gaps } = input;
  if(state.mine4925){
    requireThat(!['feed42','wallpaper','displaySkin','save43','layout41','turn39','placeExisting4917','moveFurniture','decorate'].includes(type),'Дом IIWII закрыт. Открой шахту.',409);
    requireThat(!(['upgrade','upgrade35'].includes(type)&&key==='auto'),'Улучшай IIWII в шахте.',409);
  }
  // A drag fixes the other visible items at their current floor coordinates.
  if((type==='moveFurniture'||type==='decorate'||type==='save43')&&state.auto41!==false&&input.anchors){
    state.fixed42??={};
    for(const [k,p] of Object.entries(input.anchors)){
      if(!Object.hasOwn(furnishings,k)||!state.decorOn?.[k]||state.manual41?.[k]||k===key)continue;
      if(Number.isInteger(p?.x)&&Number.isInteger(p.y)&&p.x>=8&&p.x<=248&&p.y>=85&&p.y<=246)
        state.fixed42[k]={x:p.x,y:p.y};
    }
  }
  switch (type) {
    case 'sync':
      return {};
    case 'tapMinute':
    case 'tap': {
      const doubles=input.doubles || [];
      requireThat(Array.isArray(doubles) && (!doubles.length || (state.levels.duo===1 && doubles.length<=gaps?.length && doubles.every((v,i)=>Number.isInteger(v)&&v>=0&&v<gaps.length&&(!i||v>doubles[i-1])))), 'Проверь улучшение для двух пальцев.');
      const pairs=new Set(doubles);
      const minute = type === 'tapMinute';
      const tail = minute ? input.tail : 0;
      requireThat(Number.isInteger(tail) && tail >= 0 && tail <= 60000, 'Неверное время серии.');
      requireThat(Array.isArray(gaps) && gaps.length >= 1 && gaps.length <= (minute ? 1300 : 100) &&
        gaps.every(gap => Number.isInteger(gap) && gap >= 0 && gap <= (minute?5001:1000)), 'Неверная серия нажатий.');
      const elapsed = Math.max(0, now - player.tap.at);
      // Client timings distribute the server's elapsed time, never create extra credit.
      const span = minute ? gaps.slice(1).reduce((sum, gap) => sum + gap, 0) : 0;
      const budget = Math.min(elapsed, minute ? 61000 : elapsed);
      const idle = Math.min(tail, budget);
      let remaining = Math.min(span, budget - idle);
      const refill = ms => { player.tap.credit = Math.min(22, player.tap.credit + ms / 55); };
      refill(budget - idle - remaining);
      let coins = 0, hearts = 0, accepted = 0;
      let continuing = elapsed - idle - remaining + (player.tap.tail || 0) <= 1400;
      for (const [index, gap] of gaps.entries()) {
        if (minute && index) {
          const step = Math.min(remaining, gap);
          refill(step);
          remaining -= step;
        }
        if (gap < 48 || player.tap.credit < 1) continue;
        player.tap.credit--;
        const at=Math.max(player.tap.last498||0,now-idle-remaining);
        player.tap.last498=at;
        let keep=continuing&&gap<=comboWindow(state);
        if(!keep&&gap<=5000&&player.tap.combo>=6&&perks498(state.activeSkin).myth&&at>=(state.guard498||0)&&at-(player.tap.acceptedAt||0)<=5000){
          keep=true;state.guard498=at+60000;
        }
        player.tap.acceptedAt=at;
        player.tap.combo=keep?player.tap.combo+1:1;
        continuing = true;
        const factor=pairs.has(index)?2:1;
        coins += factor*tapReward(state, player.tap.combo,accepted,at,state);
        advance498(state,at);
        if (player.tap.combo >= 6 && rollHeart(state)) hearts+=factor;
        accepted++;
      }
      refill(idle);
      player.tap.at = Math.max(now, player.tap.at);
      player.tap.tail = idle;
      addCoins(state, coins);
      earned4915(state,'gold',coins);earned4915(state,'koins',hearts);
      delete state.charges42;
      state.clicks += accepted;
      // Manual taps still pay tokens; only the automatic mine produces ore.
      const from=levelInfo(state).level;
      const earnedXP=xpEarned4945(state,accepted);state.xp+=earnedXP.xp;state.xpRemainder4945=earnedXP.remainder;
      const to=levelInfo(state).level, reward=queueLevelRewards4943(state,from,to,now);
      requireThat(Number.isSafeInteger(state.hearts+hearts),'Превышен допустимый баланс.');
      state.hearts += hearts;
      return { accepted, hearts, coins, combo: player.tap.combo, ...(reward.koins?{levelReward4942:{from,to,...reward}}:{}) };
    }
    case 'industryAction4968': {
      requireThat(state.mine4925&&state.industry4968,'Сначала открой шахту.',409);
      requireThat(state.oreEconomy4970,'Обнови игру.',409);
      const result=oreAction4970(state.industry4968,state.mine4925,input,requireThat);
      if(result.cents){addCoins(state,result.cents);earned4915(state,'gold',result.cents);}
      return result;
    }
    case 'mineAction4925': {
      const m=state.mine4925;
      requireThat(m,'Обнови игру и открой шахту.',409);
      requireThat(Number.isSafeInteger(input.revision)&&input.revision===m.revision,'Прогресс шахты изменился. Обнови игру.',409);
      const kind=input.kind;
      let result;
      if(['robot','depth','pick'].includes(kind)){
        const next=m[kind]+1;
        requireThat(next<=MINE_MAX4925&&input.level===next,'Выбери следующее улучшение.',409);
        if(kind==='depth')requireThat(next<=miningLevel4925(state),'Нужен соответствующий уровень майнинга.');
        const cost=mineSpec4925(kind,next).cost;
        requireThat(input.price===cost,'Цена изменилась. Обнови игру.',409);
        requireThat(free||state.coins>=cost,'Недостаточно токинов.');
        if(!free)state.coins-=cost;
        m[kind]=next;result={kind,level:next,spent:free?0:cost};
        if(kind==='depth'&&state.oreEconomy4970&&state.industry4968)state.industry4968.work=0;
        if(kind==='depth'&&next===1)state.petStarter4936=true;
      }else requireThat(false,'Выбери улучшение шахты.');
      m.revision++;return result;
    }
    case 'nickname': {
      const name = input.name;
      requireThat(typeof name==='string' && /^[а-яёa-z0-9_]{3,16}$/iu.test(name),
        'Имя от 3 до 16 букв, цифр или знаков подчёркивания.');
      requireThat(name!==state.nickname,'Ты уже выбрал это имя.');
      const paid=Boolean(state.nickname);
      requireThat(input.previous===(state.nickname || '') && (!paid || input.confirm===true),
        'Проверь имя и подтверди смену ещё раз.',409);
      if(paid){
        requireThat(free || (state.hearts>=renamePrice.hearts && state.gems>=renamePrice.gems), 'Нужно 20 коинов и 35 рубинов.');
        if(!free) state.hearts-=renamePrice.hearts;
        if(!free) state.gems=Math.round((state.gems-renamePrice.gems)*10)/10;
      }
      state.nickname=name;
      if(!paid&&typeof input.publicName==='boolean')state.public4915=input.publicName;
      return {paid};
    }
    case 'public4915':
      requireThat(typeof input.on==='boolean','Выбери видимость имени.');
      state.public4915=input.on;return {};
    case 'skip44':
      state.noTips44=true;
      return {};
    case 'setTips4934':
      requireThat(typeof input.enabled==='boolean','Некорректная настройка обучения.');
      state.noTips44=!input.enabled;
      return {enabled:!state.noTips44};
    case 'feed42': {
      requireThat(Object.hasOwn(food42,key),'Выбери еду.');
      const [,cost,gain]=food42[key],before=fullness42(state,now);
      requireThat(input.price===cost,'Цена изменилась. Обнови игру.');
      requireThat(before<100||input.force===true,'Я уже сыт!');
      requireThat(free||state.coins>=cost,'Недостаточно токинов.');
      if(!free)state.coins-=cost;
      state.meals44=(state.meals44||0)+1;state.meal42=now;state.fed42=Math.min(100,before+gain);
      return {fullness:state.fed42};
    }
    case 'gold411':
      requireThat(false,'Обмен коинов на токины отключён.',409);
      break;
    case 'rubies411': {
      requireThat(Number.isSafeInteger(count)&&count>0,'Введи целое количество коинов больше нуля.');
      requireThat(free||state.hearts>=count,'Недостаточно коинов.');
      const total=Math.round(state.gems*10)+count*30;
      requireThat(Number.isSafeInteger(total),'Слишком большой баланс.');
      if(!free){state.hearts-=count;state.gems=total/10;earned4915(state,'rubies',count*30)}
      return {gems:count*3};
    }
    case 'upgrade35':
    case 'upgrade': {
      requireThat(Object.hasOwn(upgrades, key), 'Улучшение не найдено.');
      const price = upgradePrice(state, key);
      if(key==='duo'){
        requireThat(!state.levels.duo,'Уже куплено.');
        requireThat(free || (state.hearts>=price), 'Недостаточно коинов.');
        if(!free) state.hearts-=price;
        state.levels.duo=1;
        return {};
      }
      const batch=count===undefined?1:count;
      requireThat(Number.isSafeInteger(batch)&&batch>=1&&batch<=25,'Выбери от 1 до 25 уровней.');
      let bought=0;
      while(bought<batch&&state.levels[key]<(upgrades[key].limit??Number.MAX_SAFE_INTEGER)){
        const amount=upgradePrice(state,key);
        if(!free&&state.gems<amount)break;
        if(!free)state.gems=(Math.round(state.gems*10)-Math.round(amount*10))/10;
        if(key==='tap')delete state.charges42;
        state.levels[key]++;bought++;
      }
      requireThat(bought>0,'Недостаточно рубинов или достигнут максимум.');
      return {bought};
    }
    case 'buyCases': {
      requireThat(Object.hasOwn(cases, key) && isCount(count) && count<=100 && Number.isSafeInteger(cases[key].cost * count),
        'Укажи целое количество сундуков.');
      const cost = cases[key].cost * count;
      requireThat(free || (state.coins >= cost), 'Недостаточно токинов.');
      if(!free) state.coins -= cost;
      requireThat(Number.isSafeInteger(state.inventory[key]+count),'Слишком много сундуков.');
      state.inventory[key] += count;
      return { count,spent:free?0:cost,currency:'clicks' };
    }
    case 'openCases': {
      requireThat(counts && typeof counts === 'object' && !Array.isArray(counts), 'Выбери сундуки.');
      let total = 0, gems = 0, bonus = 0, koins=0;
      const drops=[];
      for (const [kind, quantity] of Object.entries(counts)) {
        requireThat(Object.hasOwn(cases, kind) && Number.isSafeInteger(quantity) && quantity >= 0 &&
          quantity <= state.inventory[kind], 'У тебя нет такого количества сундуков.');
        total += quantity;
      }
      requireThat(total > 0 && total <= 100, 'За один раз можно открыть от 1 до 100 сундуков.');
      const myth=perks498(state.activeSkin).myth;
      let carry=state.rubyCarry498||0;
      for (const [kind, quantity] of Object.entries(counts)) {
        const { bonusBase, min, max } = cases[kind];
        for (let i = 0; i < quantity; i++) {
          let rubies=randomInt(min, max + 1);
          const coins=chestCoins497(cases[kind],randomInt(100));
          const clicks=randomInt(100)<8?Math.floor(bonusBase*(.3+randomInt(10000)/10000)):0;
          if(myth){const extra=carry+rubies;rubies+=Math.floor(extra/20);carry=extra%20}
          gems+=rubies;koins+=coins;bonus+=clicks;
          drops.push({kind,gems:rubies,bonus:clicks,koins:coins});
        }
        state.inventory[kind] -= quantity;
      }
      if(myth)state.rubyCarry498=carry;
      state.gems = (Math.round(state.gems*10)+gems*10)/10;
      addCoins(state, bonus*100);
      state.hearts+=koins;
      earned4915(state,'gold',bonus*100);earned4915(state,'rubies',gems*10);earned4915(state,'koins',koins);
      return { total, gems, bonus, koins, drops };
    }
    case 'buyPetChest4935': {
      requireThat(state.mine4925,'Сначала открой шахту.',409);
      requireThat(isCount(count)&&count<=100,'Выбери от 1 до 100 сундуков.');
      const price=count*PET_PRICE4935;
      requireThat(free||Math.round(state.gems*10)>=price*10,'Недостаточно рубинов.');
      if(!free)state.gems=(Math.round(state.gems*10)-price*10)/10;
      state.petChests4935=(state.petChests4935||0)+count;
      requireThat(Number.isSafeInteger(state.petChests4935),'Слишком много сундуков.');
      return {count,spent:free?0:price,currency:'rubies'};
    }
    case 'equipPet4935': {
      requireThat(state.mine4925&&ownsPet4935(state,key),'Этот питомец недоступен.');
      state.activePet4935=key;return {key};
    }
    case 'buyMineCardChest':
    case 'buyRoyalChest':
    case 'buySkinChest': {
      const n=count===undefined?1:count;
      requireThat(isCount(n)&&n<=100,'Выбери от 1 до 100 сундуков.');
      const price=type==='buyMineCardChest'?mineCardPrice4961:chestPrice;
      requireThat(free || state.hearts>=price*n,'Недостаточно коинов.');
      if(!free)state.hearts-=price*n;
      const stock=type==='buyMineCardChest'?'mineCardPacks4960':type==='buyRoyalChest'?'royalChests':'skinChests';
      state[stock]=(state[stock]||0)+n;
      requireThat(Number.isSafeInteger(state[stock]),'Слишком много сундуков.');
      return {count:n,spent:free?0:price*n,currency:'koins'};
    }
    case 'wallpaper': {
      requireThat(typeof key==='string'&&Object.hasOwn(wallpapers,key),'Нет таких обоев.');
      state.wallpaper=key;
      return {};
    }
    case 'displaySkin': {
      const slot=input.slot;
      requireThat(['rug','frame','ornaments'].includes(slot),'Нет такого места.');
      const allowed=roomSkins(key);
      requireThat(state.ownedSkins[key]===true && allowed.includes(slot),'Этот скин недоступен.');
      if(slot==='rug'){
        state.decorOn??={};
        for(const k of Object.keys(state.decorOn))if(furnishings[k]?.group==='rug')delete state.decorOn[k];
        state.coinRug=state.coinRug===key?'':key;
      }else{
        if(slot==='ornaments')requireThat(state.decorOn?.tree,'Сначала поставь ёлку.');
        const items=state[slot]??=[];
        if(items.includes(key))state[slot]=items.filter(k=>k!==key);
        else{
          requireThat(items.length<(slot==='frame'?4:6),'Сначала сними одно украшение.');
          if(slot==='frame'){
            state.placement??={};
            const used=items.map(id=>state.placement['art:'+id]?.x??32);
            const center=state.placement.view39?.x??128;
            const x=[25,231,68,188,45,211,90,166].find(x=>Math.abs(center-x)>=55&&used.every(v=>Math.abs(v-x)>=25))??32;
            requireThat(Math.abs(center-x)>=55&&used.every(v=>Math.abs(v-x)>=25),'Сдвинь окно, чтобы освободить стену.');
            state.placement['art:'+key]={x,y:66};
          }
          items.push(key);
        }
      }
      return {};
    }
    case 'save43': {
      state.saved43=now;
      return {saved:true};
    }
    case 'layout41': {
      requireThat(typeof input.auto==='boolean','Выбери расстановку.');
      state.auto41=input.auto;
      state.manual41={};state.fixed42={};
      if(input.auto&&input.reorient4918===true)state.turns39={};
      return {};
    }
    case 'turn39': {
      requireThat(typeof key==='string'&&Object.hasOwn(furnishings,key)&&roomBounds(key)&&state.decorOn?.[key]&&furnishings[key].group!=='pet38'&&!roomBounds(key).fixed,'Выбери установленную мебель.');
      state.turns39??={};
      state.turns39[key]=((state.turns39[key]||0)+1)%4;
      return {};
    }
    case 'placeExisting4917': {
      requireThat(typeof key==='string'&&roomBounds(key)&&Number.isInteger(input.turns)&&input.turns>=0&&input.turns<4,'Проверь место предмета.');
      const enabled=key==='view39'?true:key==='coinRug'?state.coinRug:key.startsWith('art:')?state.frame?.includes(key.slice(4)):state.decorOn?.[key];
      requireThat(enabled,'Выбери установленную мебель.');
      if(input.place!==undefined){
        const {x,y,shelf,host}=input.place||{};
        applyAction(player,{type:'moveFurniture',key,x,y,shelf,host,anchors:input.anchors},now);
      }
      for(let i=0;i<input.turns;i++)applyAction(player,{type:'turn39',key},now);
      return {};
    }
    case 'moveFurniture': {
      const {x,y}=input;
      requireThat(typeof key==='string','Выбери предмет.');
      const box=roomBounds(key);
      const enabled=key==='view39'?true:key==='coinRug'?state.coinRug:key.startsWith('art:')?state.frame?.includes(key.slice(4)):state.decorOn?.[key];
      if(input.shelf!==undefined){
        const shelf=input.shelf,host=input.host??'hearth';
        requireThat(enabled&&small42(key)&&typeof host==='string'&&surface42(host)&&state.decorOn?.[host]&&[0,1].includes(shelf)&&(furnishings[host]?.kind!=='pouf'||shelf===0),'Выбери свободную поверхность.');
        state.placement??={};
        requireThat(!Object.entries(state.placement).some(([k,v])=>k!==key&&state.decorOn[k]&&(v.host??'hearth')===host&&v.shelf===shelf),'Эта сторона полки занята.');
        state.placement[key]=host==='hearth'?{shelf}:{shelf,host};
        return {};
      }
      const wall=key==='view39'||key.startsWith('art:');
      requireThat(box&&!box.fixed&&enabled&&(!box.door||y===153)&&Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<=256&&y>=(wall?0:box.top)&&y<=(wall?box.bottom:box.bottom+80),'Проверь место предмета.');
      state.placement??={};
      requireThat(!key.startsWith('art:')||(frameX(x)===x&&y===66),'Картины размещаются на стене на одной высоте.');
      if(key.startsWith('art:'))requireThat((state.frame||[]).every((id,i)=>'art:'+id===key||Math.abs((state.placement['art:'+id]?.x??[25,231,68,188][i])-x)>=25),'Здесь уже есть картина.');
      if(key==='view39'||key.startsWith('art:')){
        const center=key==='view39'?x:state.placement.view39?.x??128;
        const gap=55;
        const frames=key==='view39'?(state.frame||[]).map((id,i)=>state.placement['art:'+id]?.x??[25,231,68,188][i]??32):[x];
        requireThat(frames.every(v=>Math.abs(v-center)>=gap),'Здесь картина. Сдвинь её или окно.');
      }
      if(state.auto41!==false){state.manual41??={};state.manual41[key]=true}
      state.placement[key]={x,y};
      return {};
    }
    case 'decorate': {
      requireThat(Object.hasOwn(furnishings,key),'Предмет не найден.');
      const item=furnishings[key];
      requireThat(key!=='sparks'||input.mode==='remove','Эта гирлянда снята с продажи.');
      state.decorOwned??={};
      state.decorOn??={};
      if(input.mode==='buy'||input.mode==='buyPlaced'){
        requireThat(item.cost && !Object.hasOwn(state.decorOwned,key),'Уже куплено.');
        requireThat(!item.copyOf||state.decorOwned[item.previousCopy],'Сначала купи предыдущую копию.');
        requireThat(input.price===item.cost,'Цена изменилась. Обнови игру.');
        requireThat(free || state.coins>=item.cost,'Недостаточно токинов.');
        if(!free) state.coins-=item.cost;
        state.decorOwned[key]=true;
      }else{
        requireThat(input.mode==='equip'||(input.mode==='remove'&&!item.paint),'Неверное действие.');
        requireThat(!item.cost||Object.hasOwn(state.decorOwned,key),'Сначала купи предмет.');
      }
      if(item.group==='window'&&state.frame?.length){
        const gap=input.mode==='remove'?69:(key==='panorama'||key==='horizonPane')?87:key==='arch'?64:75;
        const center=state.placement?.view39?.x??128;
        if(state.frame.some((id,i)=>Math.abs((state.placement?.['art:'+id]?.x??(i?224:32))-center)<gap)){
          state.placement??={};state.placement.view39={x:128,y:state.placement.view39?.y??128};
        }
      }
      if(item.paint) state.shellColor=key;
      else {
        if(item.group&&input.mode!=='remove'){
          if(item.group==='rug')state.coinRug='';
          for(const [id,v] of Object.entries(furnishings))if(v.group===item.group)delete state.decorOn[id];
        }
        if(input.mode!=='remove'&&roomBounds(key)&&!state.decorOn[key])requireThat(Object.keys(state.decorOn).filter(k=>state.decorOn[k]&&roomBounds(k)).length<36,'В комнате уже 36 предметов. Убери один, чтобы добавить новый.');
        state.decorOn[key]=input.mode!=='remove';
        if(input.mode==='remove'){
          if(state.fixed42)delete state.fixed42[key];
          if(state.placement?.[key]?.shelf!==undefined)delete state.placement[key];
          if(surface42(key))for(const [k,v] of Object.entries(state.placement||{}))if(v.shelf!==undefined&&(v.host??'hearth')===key)delete state.placement[k];
        }
      }
      // Validate the proposed layout inside the same transaction as payment.
      if(input.mode==='buyPlaced'||(input.mode==='equip'&&(input.place!==undefined||input.turns!==undefined))){
        requireThat(roomBounds(key)&&Number.isInteger(input.turns)&&input.turns>=0&&input.turns<4,'Проверь место предмета.');
        if(input.place!==undefined){
          const {x,y,host,shelf}=input.place||{};
          applyAction(player,{type:'moveFurniture',key,x,y,host,shelf},now);
        }
        for(let i=0;i<input.turns;i++)applyAction(player,{type:'turn39',key},now);
      }
      return {};
    }
    case 'dress': {
      requireThat(!state.mine4925,'Одежда открывается за прокачку IIWII.',409);
      if(input.mode==='appearance'){
        requireThat(!!state.mine4925&&['classic','level','base'].includes(key),'Неизвестный облик IIWII.');
        state.appearance4927=key;
        return {appearance:key};
      }
      const item=closet.find(x=>x.key===key);
      requireThat(item&&(state.mine4925||![1,2].includes(item.slot)||input.mode==='remove'),'Такого предмета нет.');
      const {slot,currency,price,name}=item;
      state.clothes??={};
      state.outfit??={};
      if(input.mode==='buy'){
        requireThat(!state.clothes[key],'Уже куплено.');
        requireThat(input.price===price&&input.currency===currency,'Цена изменилась. Обнови игру.');
        requireThat(free || (state[currency]>=price), 'Недостаточно средств.');
        if(!free) state[currency]=Math.round((state[currency]-price)*10)/10;
        state.clothes[key]=true;
      }else{
        requireThat(state.clothes[key] && ['equip','remove'].includes(input.mode),'Предмет недоступен.');
      }
      if(input.mode==='remove'){
          if(state.fixed42)delete state.fixed42[key];
        requireThat(state.outfit[slot]===key,'Предмет уже снят.');
        delete state.outfit[slot];
      }else{state.outfit[slot]=key;if(state.appearance4927==='base')state.appearance4927='classic'}
      return {name};
    }
    case 'skin': {
      requireThat(Object.hasOwn(skins, key), 'Облик не найден.');
      const skin = skins[key];
      if (!state.ownedSkins[key]) {
        requireThat(!input.equipOnly,'Этого скина больше нет в коллекции.');
        if(skin.personal){
          requireThat(free || (state.hearts>=skin.cost&&state.gems>=skin.gems), 'Нужно 150 коинов и 250 рубинов.');
          if(!free) state.hearts-=skin.cost;
          if(!free) state.gems=Math.round((state.gems-skin.gems)*10)/10;
        }else if (skin.event) requireThat(holidayPhase(now) === 'open', 'Новогодняя раздача сейчас закрыта.');
        else {
          requireThat(!skin.tier, 'Этот облик выпадает из сундука.');
          requireThat(levelInfo(state).level >= skin.level && (free || state.hearts >= skin.cost), 'Нужен подходящий уровень и достаточное количество коинов.');
          if(!free) state.hearts -= skin.cost;
        }
        state.ownedSkins[key] = true;
      }
      state.activeSkin = key;
      return { name: skin.name };
    }
    default: throw new ApiError(400, 'Неизвестное действие.');
  }
}

export function createLedger(db, transaction, sandbox=false) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS bans4915(player TEXT PRIMARY KEY, reason TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS moderation4915(id INTEGER PRIMARY KEY, actor TEXT, target TEXT, action TEXT, reason TEXT, at INTEGER, prior TEXT);
    CREATE TABLE IF NOT EXISTS reports4915(id INTEGER PRIMARY KEY, reporter TEXT, target TEXT, kind TEXT, reason TEXT, at INTEGER, resolved INTEGER DEFAULT 0);
    CREATE INDEX IF NOT EXISTS reports4915_reporter ON reports4915(reporter,at);
    CREATE TABLE IF NOT EXISTS support47 (
      id INTEGER PRIMARY KEY, thread TEXT NOT NULL, staff INTEGER NOT NULL,
      body TEXT NOT NULL, sent INTEGER NOT NULL, seen INTEGER DEFAULT 0,
      request TEXT NOT NULL, ask INTEGER NOT NULL, UNIQUE(thread,staff,request)
    );
    CREATE INDEX IF NOT EXISTS chat_thread47 ON support47(thread,id);
    CREATE INDEX IF NOT EXISTS chat_unread47 ON support47(staff,seen,thread);
    CREATE TABLE IF NOT EXISTS hidden499(viewer TEXT,msg INTEGER,PRIMARY KEY(viewer,msg));
    CREATE TABLE IF NOT EXISTS news498(id INTEGER PRIMARY KEY,body TEXT NOT NULL,gift INTEGER NOT NULL,sent INTEGER NOT NULL,request TEXT UNIQUE);
    CREATE TABLE IF NOT EXISTS receipts498(player TEXT,news INTEGER,claimed INTEGER DEFAULT 0,PRIMARY KEY(player,news));
    CREATE TABLE IF NOT EXISTS presence498(player TEXT PRIMARY KEY,seen INTEGER);
    CREATE INDEX IF NOT EXISTS seen498 ON presence498(seen);
    CREATE TABLE IF NOT EXISTS promo46 (
      digest TEXT PRIMARY KEY, issued INTEGER NOT NULL, claimed_by TEXT, claimed_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS players (
      telegram_id TEXT PRIMARY KEY, public_id TEXT NOT NULL UNIQUE,
      state TEXT NOT NULL, tap TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS operations (
      telegram_id TEXT NOT NULL REFERENCES players(telegram_id), request_id TEXT NOT NULL,
      payload TEXT NOT NULL, result TEXT NOT NULL, created INTEGER NOT NULL,
      PRIMARY KEY(telegram_id, request_id)
    );
    CREATE INDEX IF NOT EXISTS operations_created ON operations(created);
    CREATE TABLE IF NOT EXISTS transfers (
      sender TEXT NOT NULL REFERENCES players(telegram_id),
      recipient TEXT NOT NULL REFERENCES players(telegram_id),
      request_id TEXT NOT NULL, amount INTEGER NOT NULL CHECK(amount > 0), created INTEGER NOT NULL,
      PRIMARY KEY(sender, request_id), CHECK(sender <> recipient)
    );
  `);
  if(!db.prepare('PRAGMA table_info(promo46)').all().some(column=>column.name==='amount')){
    db.exec('ALTER TABLE promo46 ADD COLUMN amount INTEGER NOT NULL DEFAULT 500');
  }
  // Small shared read cache: a sort/page is queried at most once per 30 seconds.
  // Never cache authentication or viewer-specific name data.
  const ranks4917=new Map(),rankTTL4917=30000;
  let rankTotal4917=null;
  const invalidateRank4917=()=>{ranks4917.clear();rankTotal4917=null};
  let online4917={until:0,value:0};
  const byTelegram = db.prepare('SELECT * FROM players WHERE telegram_id=?');
  const byPublic = db.prepare('SELECT * FROM players WHERE public_id=?');
  const insert = db.prepare('INSERT INTO players VALUES(?,?,?,?)');
  const update = db.prepare('UPDATE players SET state=?,tap=? WHERE telegram_id=?');
  const previous = db.prepare('SELECT payload,result FROM operations WHERE telegram_id=? AND request_id=?');
  const remember = db.prepare('INSERT INTO operations VALUES(?,?,?,?,?)');

  const oldOps = db.prepare('DELETE FROM operations WHERE created < ? AND NOT EXISTS (SELECT 1 FROM transfers WHERE transfers.sender=operations.telegram_id AND transfers.request_id=operations.request_id)');
  let nextCleanup = 0;
  db.exec('CREATE TABLE IF NOT EXISTS balances29(player TEXT PRIMARY KEY, original TEXT NOT NULL)');
  const decode = row => {
    const state=JSON.parse(row.state);
    migrateProgress4945(state);
    // This runs inside the same transaction as the player write, including offline sellers.
    if(state.economy!==29){
      db.prepare('INSERT OR IGNORE INTO balances29 VALUES(?,?)').run(row.public_id,row.state);
      const cents=(BigInt(state.coins)*100n+BigInt(state.cents||0)+5n)/10n;
      state.coins=Number(cents/100n);
      state.cents=Number(cents%100n);
      state.hearts=Math.ceil(state.hearts/5);
      state.gems=Math.ceil(state.gems/20);
      state.levels.duo=0;
      state.economy=29;
    }
    // Persist the old entitlement once, before any new upgrade can be applied.
    if(state.petStarter4936===undefined)state.petStarter4936=Boolean(state.mine4925?.robot>=1);
    state.resetVersion=490;
    return {...row,state,tap:JSON.parse(row.tap)};
  };
  const write = player => update.run(JSON.stringify(player.state), JSON.stringify(player.tap), player.telegram_id);
  const market=createMarket(db,requireThat,id=>decode(byPublic.get(id)),write,unlimited);
  // Historical season resets must never run again on deployment.
  // Preserve all accounts, balances and pieces from the current season.
  transaction(()=>{
    market.upgrade();
    db.prepare('INSERT OR IGNORE INTO changes28 VALUES(370)').run();
    db.prepare('INSERT OR IGNORE INTO changes28 VALUES(490)').run();
    if(!db.prepare('SELECT 1 FROM changes28 WHERE version=4938').get()){
      for(const row of db.prepare('SELECT player FROM bans4915').all())closePlayerMarket4938(row.player);
      db.prepare('INSERT INTO changes28 VALUES(4938)').run();
    }
  });
  function accrue(state, now) {
    const elapsed=Math.max(0,Math.floor((now-state.lastSave)/1000));
    if(state.mine4925&&state.oreEconomy4970){
      if(elapsed)accrueOre4970(state.industry4968,state.mine4925,elapsed,oreCardBonus4970(perks498(state.activeSkin).auto,skins[state.activeSkin]?.mineCard),petRateMilli4935(state),()=>randomInt(100)<4);
      if(elapsed)state.lastSave+=elapsed*1000;
      return;
    }
    // One-time migration pays the old capped balance once, never retroactively
    // removes earned funds, and never mints both old tokens and new ore.
    const seconds=Math.min(offlineLimit48,elapsed);
    if(seconds){
      const units=autoUnits43(state,seconds,state.lastSave+seconds*1000);
      addCoins(state,Math.floor(units/25));
      earned4915(state,'gold',Math.floor(units/25));
      state.units43=units%25;
      state.lastSave+=elapsed*1000;
    }
    if(state.mine4925)migrateOre4970(state);
  }
  const ttl411=48*3600000;
  function expire411(now=Date.now()){
    const cutoff=now-ttl411;
    if(db.prepare('SELECT 1 FROM news498 WHERE sent<=? LIMIT 1').get(cutoff)){
      db.prepare('DELETE FROM receipts498 WHERE news IN (SELECT id FROM news498 WHERE sent<=?)').run(cutoff);
      db.prepare("DELETE FROM hidden499 WHERE viewer LIKE 'news:%' AND msg IN (SELECT id FROM news498 WHERE sent<=?)").run(cutoff);
      db.prepare('DELETE FROM news498 WHERE sent<=?').run(cutoff);
    }
    const next=db.prepare('SELECT min(sent) AS ts FROM news498').get().ts;
    return next==null?null:next+ttl411;
  }

  function closePlayerMarket4938(id){
    // Remove listings, every offer against them, and the player's own offers/favorites.
    // Keep piece ownership and trade history intact.
    for(const [table,field] of [['bids','buyer'],['stars','account']])
      db.prepare('DELETE FROM '+table+' WHERE '+field+'=? OR lot IN (SELECT id FROM lots WHERE seller=? OR piece IN (SELECT id FROM pieces WHERE owner=?))').run(id,id,id);
    db.prepare('DELETE FROM lots WHERE seller=? OR piece IN (SELECT id FROM pieces WHERE owner=?)').run(id,id);
  }
  function resetProgress4918(target,reason,now){
        db.exec('CREATE TABLE IF NOT EXISTS reset4915_backup(id INTEGER PRIMARY KEY, player TEXT, state TEXT, tap TEXT, at INTEGER)');
        db.prepare('INSERT INTO reset4915_backup(player,state,tap,at) VALUES(?,?,?,?)').run(target.public_id,target.state,target.tap,now);
        closePlayerMarket4938(target.public_id);
        db.prepare('UPDATE pieces SET owner=NULL WHERE owner=?').run(target.public_id);
        db.prepare('DELETE FROM legacy_sun WHERE owner=?').run(target.public_id);
        const old=JSON.parse(target.state), fresh={...defaults(),resetVersion:490,lastSave:now,meal42:now,nickname:old.nickname,public4915:old.public4915,resetEpoch4918:(old.resetEpoch4918||0)+1,heartCursor:randomInt(1,4294967296),historyAfter:db.prepare('SELECT MAX(COALESCE((SELECT MAX(id) FROM sales),0),COALESCE((SELECT MAX(id) FROM sales4915_gold_backup),0)) n').get().n,noteIndex:(old.noteIndex||0)+1};
        if(old.mine4925)fresh.mine4925=newMine4925();
        if(typeof old.noTips44==='boolean')fresh.noTips44=old.noTips44;
        fresh.mail=[{id:fresh.noteIndex,at:now,text:'Прогресс сброшен администратором. Причина: '+reason}];
        write({...target,state:fresh,tap:{at:now,credit:3,combo:0}});
        return fresh;
  }
  function act(telegramId, input, now = Date.now()) {
    requireThat(input && typeof input === 'object' && !Array.isArray(input), 'Некорректный запрос.');
    const admin=!sandbox&&['test36','developer4920'].includes(input.type);
    if(input.type==='buyPetChest4935')requireThat(Number.isSafeInteger(input.purchaseRevision4924),'Покупки уже изменились. Обнови список и повтори выбор.',409);
    if(input.type==='openBatch4923'||input.client===4920&&['openCases','openSkinChest','openRoyalChest','openMineCardChest'].includes(input.type))requireThat(Number.isSafeInteger(input.openRevision4920),'Обнови список сундуков.',409);
    if(admin){
      requireThat(byTelegram.get(telegramId)?.public_id===developerId,'Нет доступа.',403);
      input=input.action;
      requireThat(['issue471','support47','moderation4915'].includes(input?.type),'Нет доступа.',403);
    }
    const existing=byTelegram.get(telegramId);
    if(existing&&!sandbox){
      const banned=db.prepare('SELECT reason FROM bans4915 WHERE player=?').get(existing.public_id);
      requireThat(!banned,'Аккаунт заблокирован: '+(banned?.reason||''),403);
    }
    if(input.type==='resetTest4918')return transaction(()=>{
      requireThat(sandbox&&existing&&existing.public_id===testId,'Сброс тестового профиля доступен только разработчику.',403);
      requireThat(input.confirm===true&&input.target===testId&&typeof input.requestId==='string'&&requestIdPattern.test(input.requestId),'Подтверди сброс тестового профиля.');
      const prior=db.prepare('SELECT id FROM moderation4915 WHERE actor=? AND target=? AND action=? AND prior=?').get(testId,testId,'reset',input.requestId);
      const fresh=prior?JSON.parse(existing.state):resetProgress4918(existing,'Сброс тестового профиля',now);
      if(!prior)db.prepare('INSERT INTO moderation4915(actor,target,action,reason,at,prior) VALUES(?,?,?,?,?,?)').run(testId,testId,'reset','Сброс тестового профиля',now,input.requestId);
      return {mythicIssued:{eye:market.supply('eye'),royal:market.supply('royal')},mineCardIssued4960:market.supply('minecard_dragon'),state:snapshot(existing,fresh),playerId:testId,serverTime:now,result:{ok:true}};
    });
    if(input.type==='moderation4915')return transaction(()=>{
      requireThat(admin&&!sandbox&&existing?.public_id===developerId,'Нет доступа.',403);
      const mode=input.mode, reason=typeof input.reason==='string'?input.reason.trim():'';
      if(mode==='reports')return {state:{economy:29,testMode:true},result:db.prepare('SELECT id,reporter,target,kind,reason,at,resolved FROM reports4915 ORDER BY id DESC LIMIT 100').all()};
      const accountView=row=>{
        const s=JSON.parse(row.state);
        return {id:row.public_id,name:s.nickname||'',level:levelInfo(s).level,gold:(s.coins||0)+(s.cents||0)/100,rubies:s.gems||0,koins:s.hearts||0,banned:!!db.prepare('SELECT 1 FROM bans4915 WHERE player=?').get(row.public_id)};
      };
      if(mode==='inspect'){
        requireThat(typeof input.target==='string'&&publicIdPattern.test(input.target),'Укажи корректный ID.');
        const row=byPublic.get(input.target);requireThat(row,'Игрок не найден.',404);
        const s=JSON.parse(row.state);
        return {state:{economy:29,testMode:true},result:{...accountView(row),xp:s.xp||0,clicks:s.clicks||0,
          earned:s.earned4915||{},mine:s.mine4925||null,activeSkin:s.activeSkin,activePet:equippedPet4935(s),
          skins:Object.keys(skins).filter(k=>s.ownedSkins?.[k]).map(k=>({key:k,count:1+(s.extras?.[k]||0)})),
          pets:Object.keys(pets4935).filter(k=>ownsPet4935(s,k)),chests:{...s.inventory,treasure:s.skinChests||0,royal:s.royalChests||0,minecards:s.mineCardPacks4960||0,pet:s.petChests4935||0}}};
      }
      if(mode==='players'){
        const cursor=input.cursor||'';requireThat(cursor===''||typeof cursor==='string'&&publicIdPattern.test(cursor),'Неверная страница списка.');
        const rows=db.prepare('SELECT public_id,state FROM players WHERE public_id>? ORDER BY public_id LIMIT 31').all(cursor);
        return {state:{economy:29,testMode:true},result:{rows:rows.slice(0,30).map(accountView),cursor:rows.length>30?rows[29].public_id:''}};
      }

      if(mode==='stats4942'){
        const totals=db.prepare(`SELECT COUNT(*) accounts,COALESCE(SUM(CAST(json_extract(state,'$.clicks') AS REAL)),0) clicks,
          COALESCE(SUM(CAST(json_extract(state,'$.coins') AS REAL)+COALESCE(json_extract(state,'$.cents'),0)/100.0),0) tokens,
          COALESCE(SUM(CAST(json_extract(state,'$.gems') AS REAL)),0) rubies,
          COALESCE(SUM(CAST(json_extract(state,'$.hearts') AS REAL)),0) koins FROM players`).get();
        const count=(q,...p)=>db.prepare(q).get(...p).n;
        return {state:{economy:29,testMode:true},result:{...totals,banned:count('SELECT count(*) n FROM bans4915'),
          online:count('SELECT count(*) n FROM presence498 WHERE seen>?',now-120000),
          listings:count('SELECT count(*) n FROM lots'),pieces:count('SELECT count(*) n FROM pieces WHERE owner IS NOT NULL'),
          sales:count('SELECT count(*) n FROM sales'),reports:count('SELECT count(*) n FROM reports4915 WHERE resolved=0'),
          eye:market.supply('eye'),royal:market.supply('royal'),minecard_dragon:market.supply('minecard_dragon')}};
      }
      if(mode==='audit4942')return {state:{economy:29,testMode:true},result:db.prepare('SELECT id,target,action,reason,at FROM moderation4915 ORDER BY id DESC LIMIT 50').all()};
      if(mode==='resolve'){
        requireThat(Number.isSafeInteger(input.id),'Нет жалобы.');
        db.prepare('UPDATE reports4915 SET resolved=1 WHERE id=?').run(input.id);
        return {state:{economy:29,testMode:true},result:{}};
      }
      requireThat(['ban','unban','reset','adjust','addLevel4943','adjustChest4942','grantSkin4942','revokeSkin4942','grantPet4942','revokePet4942'].includes(mode)&&input.confirm===true&&typeof input.target==='string'&&publicIdPattern.test(input.target)&&(input.target!==developerId||!['ban','unban'].includes(mode))&&reason.length>=3&&reason.length<=500,'Укажи ID и причину, затем подтверди действие.');
      requireThat(typeof input.requestId==='string'&&requestIdPattern.test(input.requestId),'Нет номера операции.');
      const target=byPublic.get(input.target);requireThat(target,'Игрок не найден.',404);
      const prior=db.prepare('SELECT id FROM moderation4915 WHERE actor=? AND target=? AND action=? AND prior=?').get(developerId,input.target,mode,input.requestId);
      if(prior)return {state:{economy:29,testMode:true},result:{ok:true}};
      invalidateRank4917();
      if(mode==='ban'){
        const previousBan=db.prepare('SELECT at FROM bans4915 WHERE player=?').get(input.target);
        if(!previousBan){
          const player=decode(target);
          if(player.state.levels.auto||player.state.mine4925)accrue(player.state,now);
          player.state.lastSave=now;
          player.tap={at:now,credit:0,combo:0};
          write(player);
        }
        db.prepare('INSERT OR REPLACE INTO bans4915 VALUES(?,?,?)').run(input.target,reason,previousBan?.at??now);
        closePlayerMarket4938(input.target);
        db.prepare('DELETE FROM presence498 WHERE player=?').run(input.target);
        online4917={until:0,value:0};
      }
      if(mode==='unban'){
        const banned=db.prepare('SELECT at FROM bans4915 WHERE player=?').get(input.target);
        if(banned){
          const player=decode(target),s=player.state;
          // Do not grant offline earnings or consume care time during a ban.
          if(Number.isFinite(s.meal42))s.meal42+=Math.max(0,now-Math.max(banned.at,s.lastSave||0));
          s.lastSave=now;
          s.resetEpoch4918=(s.resetEpoch4918||0)+1; // invalidate any pre-ban queued taps or purchases
          player.tap={at:now,credit:3,combo:0};
          write(player);
          db.prepare('DELETE FROM bans4915 WHERE player=?').run(input.target);
        }
      }
      if(mode==='reset'){
        resetProgress4918(target,reason,now);
      }

      let levelChange4943=null;
      if(mode==='addLevel4943'){
        requireThat(Number.isSafeInteger(input.amount)&&input.amount>=1&&input.amount<PLAYER_MAX4943,'Укажи от 1 до 99 уровней.');
        const player=decode(target),s=player.state,from=levelInfo(s).level,to=Math.min(PLAYER_MAX4943,from+input.amount);
        requireThat(to>from,'У игрока уже максимальный уровень.');
        s.levelBonusXP4943=(s.levelBonusXP4943||0)+playerXP4943(to)-playerXP4943(from);
        queueLevelRewards4943(s,from,to,now);
        write(player);
        levelChange4943={from,to};
      }
      if(mode==='adjust'){
        requireThat(['gold','rubies','koins'].includes(input.currency)&&Number.isSafeInteger(input.amount)&&input.amount!==0&&Math.abs(input.amount)<=1000000000,'Допустимое изменение: до 1 млрд целых единиц за операцию.');
        const player=decode(target),s=player.state,amount=input.amount;
        if(input.currency==='gold'){const next=s.coins+amount;requireThat(Number.isSafeInteger(next)&&next>=0,'Недопустимый итоговый баланс.');s.coins=next;}
        if(input.currency==='rubies'){const next=Math.round((s.gems||0)*10)+amount*10;requireThat(Number.isSafeInteger(next)&&next>=0,'Недопустимый итоговый баланс.');s.gems=next/10;}
        if(input.currency==='koins'){const next=(s.hearts||0)+amount;requireThat(Number.isSafeInteger(next)&&next>=0,'Недопустимый итоговый баланс.');s.hearts=next;}
        write(player);
      }
      if(['adjustChest4942','grantSkin4942','revokeSkin4942','grantPet4942','revokePet4942'].includes(mode)){
        const player=decode(target),s=player.state,k=input.item;
        requireThat(typeof k==='string','Выбери предмет.');
        if(mode==='adjustChest4942'){
          requireThat(Number.isSafeInteger(input.amount)&&input.amount!==0&&Math.abs(input.amount)<=1000,'До 1000 сундуков за операцию.');
          const special={treasure:'skinChests',royal:'royalChests',minecards:'mineCardPacks4960',pet:'petChests4935'};
          requireThat(Object.hasOwn(special,k)||Object.hasOwn(cases,k),'Выбери сундуки.');
          const host=Object.hasOwn(special,k)?s:(s.inventory??={}),field=Object.hasOwn(special,k)?special[k]:k;
          const n=(host[field]||0)+input.amount;
          requireThat(Number.isSafeInteger(n)&&n>=0,'Недопустимый итоговый баланс.');
          host[field]=n;s.chestOpenRev4920=(s.chestOpenRev4920||0)+1;s.chestPurchaseRev4924=(s.chestPurchaseRev4924||0)+1;
        }else{
          // Settle old mining rates before a staff edit changes the active look or pet.
          if(!db.prepare('SELECT 1 FROM bans4915 WHERE player=?').get(input.target)&&(s.mine4925||s.levels.auto))accrue(s,now);
          if(mode==='grantSkin4942'||mode==='revokeSkin4942')market.adminSkin4942(player,k,mode==='grantSkin4942',now);
          else {
            requireThat(s.mine4925&&Object.hasOwn(pets4935,k)&&k!=='starter','Выбери питомца. Базовую собаку нельзя изменить.');
            if(mode==='grantPet4942'){requireThat(!ownsPet4935(s,k),'Уже куплено.');(s.pets4935??={})[k]=true}
            else {requireThat(ownsPet4935(s,k),'Предмет недоступен.');delete s.pets4935[k];if(s.activePet4935===k)s.activePet4935=ownsPet4935(s,'starter')?'starter':null}
          }
        }
        write(player);
      }
      const auditReason=levelChange4943?reason+' · '+levelChange4943.from+' → '+levelChange4943.to:mode==='adjust'?reason+' · '+input.currency+' '+input.amount:input.item?reason+' · '+input.item+(mode==='adjustChest4942'?' '+input.amount:''):reason;
      db.prepare('INSERT INTO moderation4915(actor,target,action,reason,at,prior) VALUES(?,?,?,?,?,?)').run(developerId,input.target,mode,auditReason,now,input.requestId);
      return {state:{economy:29,testMode:true},result:{ok:true,...(levelChange4943?{levelChange4943}:{})}};
    });
    if(input.type==='report4915')return transaction(()=>{
      requireThat(existing&&!sandbox,'Нет доступа.',403);
      requireThat(['cheat','bug'].includes(input.kind)&&typeof input.reason==='string'&&input.reason.trim().length>=3&&input.reason.length<=500,'Опиши причину (3–500 символов).');
      const target=input.target||'';
      requireThat(input.kind==='bug'&&!target||typeof target==='string'&&publicIdPattern.test(target)&&byPublic.get(target),'Укажи корректный ID игрока.');
      requireThat(!db.prepare('SELECT 1 FROM reports4915 WHERE reporter=? AND at>? LIMIT 1 OFFSET 2').get(existing.public_id,now-3600000),'Не больше трёх жалоб в час.');
      db.prepare('INSERT INTO reports4915(reporter,target,kind,reason,at) VALUES(?,?,?,?,?)').run(existing.public_id,target,input.kind,input.reason.trim(),now);
      return {state:{economy:29,testMode:false},result:{ok:true}};
    });
    if(input.type==='issue471')requireThat(admin,'Нет доступа.',403);
    if(input.type==='leaders4915'||input.type==='profile4915'||input.type==='mineProfile4925')return transaction(()=>{
      const viewer=byTelegram.get(telegramId);
      requireThat(viewer,'Нет доступа.',403);
      requireThat(!sandbox,'Рейтинг доступен в личном профиле.',403);
      const state={economy:29,testMode:false};
      const publicProfile=(row,detail=false)=>{
        const s=JSON.parse(row.state),e=s.earned4915||{};
        const profile={id:row.public_id,name:s.public4915?(s.nickname||''):'',clicks:s.clicks||0,
          gold:(e.gold||0)/100,rubies:(e.rubies||0)/10,koins:e.koins||0,level:levelInfo(s).level,skin:Object.hasOwn(skins,s.activeSkin)?s.activeSkin:'luck'};
        if(detail){
          profile.skins=Object.keys(s.ownedSkins||{}).filter(k=>s.ownedSkins[k]&&Object.hasOwn(skins,k));
          if(input.type==='mineProfile4925'||s.mine4925){
            const m=s.mine4925||newMine4925(s);
            profile.mining={robot:m.robot,depth:m.depth,pick:m.pick,level:miningLevel4925(s),centsPerSecond:s.oreEconomy4970?0:mineCents4925(m,perks498(s.activeSkin).auto,clickPower(s))+petRateMilli4935(s)/10,orePerMinute:s.oreEconomy4970?oreRate4970(s.industry4968,m,oreCardBonus4970(perks498(s.activeSkin).auto,skins[s.activeSkin]?.mineCard),petRateMilli4935(s))*60:null,pet:equippedPet4935(s),petMilli:petRateMilli4935(s)};
            profile.mining.appearance='progress';
            profile.mining.shellColor=Object.hasOwn(furnishings,s.shellColor)&&furnishings[s.shellColor].paint?s.shellColor:'lilac';
            profile.mining.outfit=Object.fromEntries(closet.filter(item=>s.outfit?.[item.slot]===item.key&&s.clothes?.[item.key]).map(item=>[item.slot,item.key]));
            profile.balance={clicks:(s.coins||0)+(s.cents||0)/100,rubies:s.gems||0,koins:s.hearts||0};
          }else profile.home=Object.fromEntries(['decorOn','placement','shellColor','frame','wallpaper','coinRug','ornaments','turns39','fixed42','manual41','auto41','outfit','extraFurniture4915'].map(k=>[k,s[k]]));
        }
        return profile;
      };
      if(input.type==='profile4915'||input.type==='mineProfile4925'){
        requireThat(typeof input.id==='string'&&publicIdPattern.test(input.id),'Игрок не найден.',404);
        const row=byPublic.get(input.id);
        requireThat(row&&!db.prepare('SELECT 1 FROM bans4915 WHERE player=?').get(input.id),'Игрок не найден.',404);
        const result=publicProfile(row,true);if(row.public_id===viewer.public_id)result.name=JSON.parse(viewer.state).nickname||'';
        return {state,result};
      }
      const fields={clicks:'clicks',gold:'earned4915.gold',rubies:'earned4915.rubies',koins:'earned4915.koins'};
      const field=Object.hasOwn(fields,input.sort)?fields[input.sort]:'clicks';
      const scope="public_id LIKE 'GR-%' AND public_id NOT IN (SELECT player FROM bans4915)";
      const size=100;
      if(!rankTotal4917||now>=rankTotal4917.until)rankTotal4917={value:Number(db.prepare('SELECT count(*) n FROM players WHERE '+scope).get().n),until:now+rankTTL4917};
      const total=rankTotal4917.value;
      const page=Number.isSafeInteger(input.page)&&input.page>=0?Math.min(input.page,Math.ceil(total/size)):0;
      const offset=page*size;
      const key=field+':'+page;
      let cached=ranks4917.get(key);
      if(!cached||now>=cached.until){
        const rows=db.prepare("SELECT public_id,state FROM players WHERE "+scope+" ORDER BY COALESCE(json_extract(state,'$."+field+"'),0) DESC,public_id LIMIT ? OFFSET ?").all(size,offset);
        cached={rows:rows.map(row=>publicProfile(row)),until:now+rankTTL4917};
        if(ranks4917.size>=40)ranks4917.delete(ranks4917.keys().next().value);
        ranks4917.set(key,cached);
      }
      const result=cached.rows.map(p=>p.id===viewer.public_id?{...p,name:JSON.parse(viewer.state).nickname||''}:p);
      return {state,result,rankPage:{page,offset,total,more:offset+result.length<total}};
    });
    if(input.type==='nickname'||input.type==='public4915'||!existing)invalidateRank4917();
    const mutation = input.type !== 'sync' && input.type !== 'market';
    requireThat(!mutation || (typeof input.requestId === 'string' && requestIdPattern.test(input.requestId)), 'Некорректный номер операции.');
    if(input.type==='support47')return transaction(()=>{
      expire411(now);
      const row=byTelegram.get(telegramId);
      requireThat(row&&!sandbox,'Нет доступа.',403);
      const staff=Number(admin);
      const thread=admin?input.thread:row.public_id;
      requireThat(admin||!input.thread||input.thread===thread,'Нет доступа.',403);
      const result={};
      const before=Number.isSafeInteger(input.before)?input.before:Number.MAX_SAFE_INTEGER;
      if(input.mode==='badge'){
        const seen=db.prepare('SELECT seen FROM presence498 WHERE player=?').get(row.public_id);
        if(!seen||seen.seen<=now-40000)db.prepare('INSERT INTO presence498(player,seen) VALUES(?,?) ON CONFLICT(player) DO UPDATE SET seen=excluded.seen').run(row.public_id,now);
        if(!seen||now>=online4917.until)online4917={until:now+10000,value:db.prepare('SELECT count(*) n FROM presence498 WHERE seen>?').get(now-120000).n};
        result.online=online4917.value;
      }
      const viewer=admin?'staff':row.public_id;
      if(input.mode==='seen499'||input.mode==='clear499'){
        const announcements=input.news===true;
        requireThat(announcements?!admin:typeof thread==='string'&&!!thread,'Нет доступа.',403);
        if(input.mode==='seen499'){
          requireThat(Array.isArray(input.ids)&&input.ids.length<=50&&input.ids.every(Number.isSafeInteger),'Нет доступа.',403);
          for(const id of input.ids){
            if(announcements)db.prepare('INSERT OR IGNORE INTO receipts498(player,news) SELECT ?,id FROM news498 WHERE id=?').run(viewer,id);
            else db.prepare('UPDATE support47 SET seen=1 WHERE thread=? AND staff=? AND id=?').run(thread,1-staff,id);
          }
        }else if(announcements){
          db.prepare('INSERT OR IGNORE INTO hidden499 SELECT ?,n.id FROM news498 n JOIN receipts498 r ON n.id=r.news WHERE r.player=? AND (n.gift=0 OR r.claimed=1)').run('news:'+viewer,viewer);
        }else{
          db.prepare('INSERT OR IGNORE INTO hidden499 SELECT ?,id FROM support47 WHERE thread=? AND seen=1').run(viewer,thread);
        }
      }else if(['news','broadcast','gift','levelClaim4942'].includes(input.mode)){
        if(input.mode==='broadcast'){
          requireThat(admin,'Нет доступа.',403);
          const body=typeof input.body==='string'?input.body.trim():'',gift=input.gift??0;
          requireThat(body&&body.length<=1000&&Number.isSafeInteger(gift)&&gift>=0&&gift<=1000000,'Введите сообщение.');
          db.prepare('INSERT OR IGNORE INTO news498(id,body,gift,sent,request) SELECT max(?,coalesce(max(id),0)+1),?,?,?,? FROM news498').run(now,body,gift,now,input.requestId);
        }
        if(input.mode==='gift'){
          requireThat(!admin&&Number.isSafeInteger(input.id),'Нет доступа.',403);
          const reward=db.prepare('SELECT gift FROM news498 WHERE id=?').get(input.id);
          requireThat(reward?.gift>0,'Нет доступа.',403);
          const receipt=db.prepare('SELECT claimed FROM receipts498 WHERE player=? AND news=?').get(row.public_id,input.id);
          if(!receipt?.claimed){
            const p=decode(row);
            requireThat(Number.isSafeInteger(p.state.hearts+reward.gift),'Слишком большой баланс.');
            p.state.hearts+=reward.gift;earned4915(p.state,'koins',reward.gift);write(p);
            db.prepare('INSERT OR REPLACE INTO receipts498 VALUES(?,?,1)').run(row.public_id,input.id);
          }
        }
        if(input.mode==='levelClaim4942'){
          requireThat(!admin&&Number.isSafeInteger(input.level)&&input.level>=2&&Number.isInteger(input.epoch),'Нет доступа.',403);
          const p=decode(row),s=p.state;
          requireThat(input.epoch===(s.resetEpoch4918||0),'Прогресс изменился. Синхронизируй игру и повтори действие.',409);
          const pending=s.levelMail4942||[], selected=pending.filter(r=>input.all===true?r.level<=input.level:r.level===input.level);
          const tokens=selected.reduce((n,r)=>n+r.tokens,0),koins=selected.reduce((n,r)=>n+r.koins,0);
          if(selected.length){
            addCoins(s,tokens*100);requireThat(Number.isSafeInteger(s.hearts+koins),'Превышен допустимый баланс.');
            s.hearts+=koins;earned4915(s,'gold',tokens*100);earned4915(s,'koins',koins);
            const levels=new Set(selected.map(r=>r.level));s.levelMail4942=pending.filter(r=>!levels.has(r.level));write(p);
          }
          result.levelClaim4942={tokens,koins};
        }
        if(!admin)result.levelMail4942=JSON.parse(byTelegram.get(telegramId).state).levelMail4942||[];
        const rows=db.prepare('SELECT n.id,n.body,n.sent,n.gift,r.claimed,r.news AS seen FROM news498 n LEFT JOIN receipts498 r ON r.news=n.id AND r.player=? WHERE n.id<? AND NOT EXISTS(SELECT 1 FROM hidden499 WHERE viewer=? AND msg=n.id) ORDER BY n.id DESC LIMIT 51').all(row.public_id,before,'news:'+viewer);
        result.messages=rows.slice(0,50).reverse();result.more=rows.length>50;
        if(!input.visible499&&!admin&&result.messages.length)db.prepare('INSERT OR IGNORE INTO receipts498(player,news) SELECT ?,id FROM news498 WHERE id BETWEEN ? AND ?').run(row.public_id,result.messages[0].id,result.messages.at(-1).id);
      }else if(input.mode==='inbox'){
        requireThat(admin,'Нет доступа.',403);
        const rows=db.prepare(`SELECT thread,max(id) AS latest,sum(CASE WHEN staff=0 AND seen=0 THEN 1 ELSE 0 END) AS unread
          FROM support47 WHERE NOT EXISTS(SELECT 1 FROM hidden499 WHERE viewer=? AND msg=id) GROUP BY thread HAVING max(id)<? ORDER BY latest DESC LIMIT 41`).all(viewer,before);
        result.more=rows.length>40;
        result.threads=rows.slice(0,40).map(item=>{
          const s=JSON.parse(byPublic.get(item.thread).state);
          return {...item,name:s.nickname,level:levelInfo(s).level};
        });
      }else if(input.mode!=='badge'){
        requireThat(typeof thread==='string'&&(!admin||db.prepare('SELECT 1 FROM support47 WHERE thread=? LIMIT 1').get(thread)),'Нет доступа.',403);
        if(input.mode==='send'){
          requireThat(!input.ask,'Введите сообщение.');
          const body=typeof input.body==='string'?input.body.trim():'';
          requireThat(body.length>0&&body.length<=1000,'Введите сообщение.');
          const prior=db.prepare('SELECT body,ask FROM support47 WHERE thread=? AND staff=? AND request=?').get(thread,staff,input.requestId);
          if(prior)requireThat(prior.body===body&&prior.ask===0,'Номер операции уже использован.',409);
          else{
            if(!admin){
              requireThat(!db.prepare('SELECT 1 FROM support47 WHERE thread=? AND staff=0 AND sent>? LIMIT 1 OFFSET 4').get(thread,now-60000),'Слишком много сообщений. Подожди минуту.');
            }
            db.prepare('INSERT INTO support47(thread,staff,body,sent,request,ask) VALUES(?,?,?,?,?,?)').run(thread,staff,body,now,input.requestId,0);
          }
        }else requireThat(input.mode==='read','Нет доступа.',403);
        const rows=db.prepare('SELECT id,staff,body,ask,sent,seen FROM support47 WHERE thread=? AND id<? AND NOT EXISTS(SELECT 1 FROM hidden499 WHERE viewer=? AND msg=id) ORDER BY id DESC LIMIT 51').all(thread,before,viewer);
        result.more=rows.length>50;
        result.messages=rows.slice(0,50).reverse();
        if(!input.visible499&&result.messages.length)db.prepare('UPDATE support47 SET seen=1 WHERE thread=? AND staff=? AND seen=0 AND id BETWEEN ? AND ?').run(thread,1-staff,result.messages[0].id,result.messages.at(-1).id);
      }
      result.unread=(admin?db.prepare('SELECT count(*) n FROM support47 WHERE staff=0 AND seen=0').get():
        db.prepare('SELECT count(*) n FROM support47 WHERE thread=? AND staff=1 AND seen=0').get(thread)).n;
      result.newsUnread=admin?0:db.prepare('SELECT count(*) n FROM news498 n WHERE NOT EXISTS(SELECT 1 FROM receipts498 r WHERE r.news=n.id AND r.player=?)').get(row.public_id).n;
      result.levelUnread4942=admin?0:(JSON.parse(byTelegram.get(telegramId).state).levelMail4942||[]).length;
      result.unread+=result.newsUnread+result.levelUnread4942;
      return {state:{economy:29,testMode:admin},result};
    });
    // The ledger runs synchronously. A passive account has no income to commit.
    if (input.type==='sync' && now < nextCleanup) {
      const row = byTelegram.get(telegramId);
      if (row) {
        const state = JSON.parse(row.state);
        if (!(state.frame?.length>4) && state.economy===29 && state.progress4945===true && state.levels.xpBoost4945!==undefined && state.resetVersion===490 && state.petStarter4936!==undefined && state.ownedSkins.luck && state.marketVersion && state.heartCursor && !(input.mine4925===true&&!state.mine4925) && (!state.mine4925||state.oreEconomy4970) && !state.mine4925?.dynamite && !state.mine4925?.charge && (!(state.mine4925||state.levels.auto) || now - state.lastSave < 1000))
          return { mythicIssued:{eye:market.supply('eye'),royal:market.supply('royal')},mineCardIssued4960:market.supply('minecard_dragon'),playerId: row.public_id, state:snapshot(row,state), result: {}, serverTime: now };
      }
    }
    const response = transaction(() => {
      if (now >= nextCleanup) oldOps.run(now - 48 * 3600 * 1000);
      let row = byTelegram.get(telegramId);
      if (!row) {
        let publicId;
        do { publicId = 'GR-' + randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase(); } while (byPublic.get(publicId));
        if(sandbox)publicId=testId;
        insert.run(telegramId, publicId, JSON.stringify({ ...defaults(), resetVersion:490, ...(sandbox?{nickname:'IIWII Test'}:{}), lastSave: now }), JSON.stringify({ at: now, credit: 3, combo: 0 }));
        row = byTelegram.get(telegramId);
      }
      const player = decode(row);
      if(mutation&&!admin&&player.state.resetEpoch4918)requireThat(input.resetEpoch4918===player.state.resetEpoch4918,'Прогресс изменился. Синхронизируй игру и повтори действие.',409);

      player.state.ownedSkins.luck = true;
      player.state.meal42??=player.state.lastSave||now;
      if(player.state.frame?.length>4)player.state.frame=player.state.frame.slice(0,4);
      market.migrate(player);
      player.state.heartCursor ||= randomInt(1, 4294967296);
      const before = player.state.coins*100+player.state.cents;
      if (mutation || player.state.levels.auto || player.state.mine4925) accrue(player.state, now);
      if(input.type==='sync'&&input.mine4925===true&&!player.state.mine4925){
        // Lazy, once-per-account migration. No global write or destructive reset.
        player.state.mine4925=newMine4925(player.state);
        player.state.industry4968=newIndustry4968();
        migrateOre4970(player.state);
        player.state.lastSave=now;
      }
      const mined = player.state.coins*100+player.state.cents-before;
      const retiring=player.state.mine4925;
      if(retiring&&(retiring.dynamite||retiring.charge)){
        // One-time compensation for the retired inventory at its former current price.
        if(retiring.dynamite>0)addCoins(player.state,dynamitePrice4925(retiring)*retiring.dynamite*100);
        retiring.dynamite=0;retiring.charge=0;retiring.revision++;
      }
      const payload = JSON.stringify(input);
      const prior = mutation && previous.get(telegramId, input.requestId);
      let result;
      const opening4920=['openCases','openSkinChest','openRoyalChest','openMineCardChest','openBatch4923'].includes(input.type);
      const purchasing4924=['buyCases','buySkinChest','buyRoyalChest','buyMineCardChest','buyPetChest4935'].includes(input.type);
      if(purchasing4924&&!prior&&input.purchaseRevision4924!==undefined)
        requireThat(Number.isSafeInteger(input.purchaseRevision4924)&&input.purchaseRevision4924===(player.state.chestPurchaseRev4924||0),'Покупки уже изменились. Обнови список и повтори выбор.',409);
      if(opening4920&&!prior&&input.openRevision4920!==undefined)
        requireThat(Number.isSafeInteger(input.openRevision4920)&&input.openRevision4920===(player.state.chestOpenRev4920||0),'Сундуки уже изменились. Обнови список и повтори выбор.',409);
      if (prior) {
        requireThat(prior.payload === payload, 'Номер операции уже использован.', 409);
        result = JSON.parse(prior.result);
      } else if(input.type==='issue471'||input.type==='promoRedeem'){
        requireThat(!sandbox,'Промокоды доступны в личном профиле.');
        const issue=input.type==='issue471';
        if(issue)requireThat(admin&&row.public_id===developerId,'Нет доступа.',403);
        const token=issue?randomBytes(12).toString('hex').toUpperCase():
          (typeof input.code==='string'?input.code.replace(/[-\s]/g,'').toUpperCase():'');
        const invalid='Код неверный или уже использован.';
        requireThat(/^[0-9A-F]{24}$/.test(token),invalid);
        const digest=createHash('sha256').update(token).digest('hex');
        if(issue){
          requireThat(Number.isSafeInteger(input.amount)&&input.amount>0,'Введи целое количество коинов больше нуля.');
          db.prepare('INSERT INTO promo46(digest,issued,amount) VALUES(?,?,?)').run(digest,now,input.amount);
          result={emeralds:input.amount,code:token.match(/.{6}/g).join('-')};
        }else{
          const gift=db.prepare('SELECT amount FROM promo46 WHERE digest=? AND claimed_by IS NULL').get(digest);
          requireThat(gift,invalid);
          requireThat(Number.isSafeInteger(player.state.hearts+gift.amount),'Слишком большой баланс.');
          db.prepare('UPDATE promo46 SET claimed_by=?,claimed_at=? WHERE digest=?').run(telegramId,now,digest);
          player.state.hearts+=gift.amount;earned4915(player.state,'koins',gift.amount);
          result={emeralds:gift.amount};
        }
      } else if(input.type==='openSkinChest'||input.type==='openRoyalChest'||input.type==='openMineCardChest'||input.type==='openBatch4923'){
        const batch=input.type==='openBatch4923';
        const counts=batch?input.counts:{[input.type==='openMineCardChest'?'minecards':input.type==='openRoyalChest'?'royal':'treasure']:input.count===undefined?1:input.count};
        requireThat(counts&&typeof counts==='object'&&!Array.isArray(counts),'Выбери сундуки.');
        let total=0;
        for(const [kind,n] of Object.entries(counts)){
          const stock=kind==='minecards'?player.state.mineCardPacks4960:kind==='royal'?player.state.royalChests:kind==='treasure'?player.state.skinChests:kind==='pet'&&player.state.mine4925?player.state.petChests4935:player.state.inventory[kind];
          requireThat((kind==='minecards'||kind==='royal'||kind==='treasure'||kind==='pet'&&player.state.mine4925||Object.hasOwn(cases,kind))&&Number.isSafeInteger(n)&&n>=0&&n<=(stock||0),'Недостаточно сундуков.');
          total+=n;
        }
        requireThat(isCount(total)&&total<=100,'Выбери от 1 до 100 сундуков.');
        const drops=[];
        let specialKoins=0;
        for(const kind of ['treasure','royal','minecards']){
          const n=counts[kind]||0,royal=kind==='minecards'?'minecards':kind==='royal';
          for(let i=0;i<n;i++){
            let drop;
            if(randomInt(100)>=skinRebate497.coinChance)drop=market.draw(player,now,royal);
            else{player.state[kind==='minecards'?'mineCardPacks4960':royal?'royalChests':'skinChests']--;drop={koins:randomInt(1,chestPrice+1)}}
            specialKoins+=drop.koins||0;drops.push(batch||kind==='minecards'?{...drop,kind}:drop);
          }
        }
        let petRefund=0;
        for(let i=0;i<(counts.pet||0);i++){
          const s=player.state,key=drawPetKey4935(randomInt),duplicate=ownsPet4935(s,key);
          s.petChests4935--;
          if(duplicate)petRefund+=PET_REFUND4935;
          else{
            const active=equippedPet4935(s);
            (s.pets4935??={})[key]=true;
            if(!active)s.activePet4935=key;
          }
          drops.push({kind:'pet',pet:key,duplicate,refund:duplicate?PET_REFUND4935:0});
        }
        // A duplicate is a refund, not earnings, and is covered by the original receipt.
        if(petRefund)player.state.gems=(Math.round(player.state.gems*10)+petRefund*10)/10;
        const rubyCounts=Object.fromEntries(Object.entries(counts).filter(([kind,n])=>Object.hasOwn(cases,kind)&&n>0));
        const ruby=Object.keys(rubyCounts).length?applyAction(player,{type:'openCases',counts:rubyCounts},now):{gems:0,bonus:0,koins:0,drops:[]};
        player.state.hearts+=specialKoins;earned4915(player.state,'koins',specialKoins);
        if(batch)result={total,gems:ruby.gems+petRefund,...(petRefund?{petRefund}:{}),bonus:ruby.bonus,koins:ruby.koins+specialKoins,drops:[...drops,...ruby.drops]};
        else result=drops.length===1?{...drops[0],koins:specialKoins}:{...drops[0],drops,koins:specialKoins};
      } else if(['sellDuplicates4915','exchange35','exchange','market','list','star','buy','cancel','bid','accept','reject','withdraw'].includes(input.type)){
        result=market.act(player,input,now);
        if(result.gems)earned4915(player.state,'rubies',result.gems*10);
      } else {
        if(input.type==='skin' && skins[input.key]?.tier&&!skins[input.key].personal)
          requireThat(market.free(player.public_id,input.key),'Нет свободной копии. Проверь свои продажи.');
        result = applyAction(player, input, now);
      }
      if(opening4920&&!prior)player.state.chestOpenRev4920=(player.state.chestOpenRev4920||0)+1;
      if(purchasing4924&&!prior)player.state.chestPurchaseRev4924=(player.state.chestPurchaseRev4924||0)+1;
      if (JSON.stringify(player.state) !== row.state || JSON.stringify(player.tap) !== row.tap)
        write(player);
      if (mutation && !prior) remember.run(telegramId, input.requestId, payload, JSON.stringify(result), now);
      return { mythicIssued:{eye:market.supply('eye'),royal:market.supply('royal')},mineCardIssued4960:market.supply('minecard_dragon'),playerId: player.public_id, state:snapshot(player,player.state), mined, result, serverTime: now };
    });
    if (now >= nextCleanup) nextCleanup = now + 3600000;
    if(admin)return {state:{economy:29,testMode:true},result:response.result};
    return response;
  }
  return { act, expire411:(now)=>transaction(()=>expire411(now)), authorizeTest(telegramId){
    requireThat(!sandbox&&byTelegram.get(telegramId)?.public_id===developerId,'Тестовый режим недоступен.',403);
  }};
}

