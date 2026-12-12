'use strict';

const $ = id => document.getElementById(id);
const format = number => Math.floor(number).toLocaleString('ru-RU');
import {rollHeart,tiers,chestPrice,cases,upgrades,skins,defaults,clickPower,levelInfo,upgradePrice,comboWindow,comboMultiplier,tapReward,holidayStart,holidayEnd,holidayPhase} from './rules.js?v=26';
import {createGameApi} from './online.js?v=4';
let state = defaults();
let toastTimer;
const coinImage = $('coinImage');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const coinSpring = { depth: 0, speed: 0, tilt: 0, spin: 0 };
let combo = 0, lastTap = -Infinity;
const caseKeys = Object.keys(cases);
const rubyIcon = '<img class="ruby-icon" src="assets/ruby.webp" alt="рубинов">';

function toast(message) {
  const element = $('toast');
  element.textContent = message;
  element.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove('show'), 1900);
}
function quantity(input) {
  const count = Number(input.value);
  return Number.isSafeInteger(count) && count > 0 ? count : 0;
}
function updateCoin() {
  const skin = skins[state.activeSkin];
  coinImage.src = 'assets/' + skin.image + '.png';
  coinImage.alt = skin.name + ' монета';
}

function pressCoin(offset) {
  if (reduceMotion.matches) return;
  coinSpring.speed = Math.min(coinSpring.speed + 7.5, 14);
  coinSpring.spin = Math.max(-105, Math.min(105, coinSpring.spin + offset * 100));
}

function animateCoin(dt) {
  const spring = coinSpring;
  if (!spring.depth && !spring.speed && !spring.tilt && !spring.spin) return;
  for (let remaining = Math.min(dt, 0.05); remaining > 0;) {
    const step = Math.min(remaining, 1 / 120);
    spring.speed += (-430 * spring.depth - 20 * spring.speed) * step;
    spring.depth += spring.speed * step;
    spring.spin += (-340 * spring.tilt - 21 * spring.spin) * step;
    spring.tilt += spring.spin * step;
    remaining -= step;
  }
  if (reduceMotion.matches || Math.abs(spring.depth) + Math.abs(spring.speed) + Math.abs(spring.tilt) + Math.abs(spring.spin) < .025) {
    spring.depth = spring.speed = spring.tilt = spring.spin = 0;
    coinImage.style.transform = '';
    return;
  }
  const depth = Math.max(-.22, Math.min(.84, spring.depth));
  coinImage.style.transform = `translateY(${depth * 24}px) rotate(${spring.tilt}deg) scale(${1 + depth * .075}, ${1 - depth * .25})`;
}
function countdown(until, now) {
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  const clock = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return Math.floor(seconds / 86400) + ' д ' + clock.map(value => String(value).padStart(2, '0')).join(':');
}
const tools25=[
  [1,'Деревянная','#cc9358'],[6,'Железная','#c6d8eb'],[11,'Золотая','#ffcf42'],
  [21,'Алмазная','#72efff'],[31,'Рубиновая','#ff426b'],[51,'Мифическая','#d492ff']
];
const gear=n=>tools25.filter(t=>n>=t[0]).at(-1);
let shownLevel=0, lastMine=0, mining=false, mineSince=0, previewAuto=0;
function xpNow(){
  return levelInfo({xp:state.xp+pendingTaps.length+(outstanding?.gaps.length||0)});
}
function paintXP(animate=false){
  const info=xpNow();
  $('level').textContent=info.level;
  $('levelBar').style.width=(info.remain/info.need*100)+'%';
  $('xpText').textContent=format(info.remain)+' / '+format(info.need)+' XP';
  if(animate && shownLevel && info.level>shownLevel){
    priority=0;
    say('level',['Моя антенна светится!'],'excited',4,'Уровень '+info.level+'!');
    companion.dataset.party=String(1+Number(companion.dataset.party||0)%2);
  }
  shownLevel=info.level;
}
function paintTool(){
  const n=state.levels.auto, tool=gear(n), next=tools25.find(t=>t[0]>n);
  $('equipment').textContent=(tool?tool[1]+' кирка · '+format(n)+' монет/с':'Прокачай автодобычу, чтобы IIWII взял кирку.')+
    (next?' · '+next[1]+' с ур. '+next[0]:'');
  if(tool) companion.style.setProperty?.('--ore',tool[2]);
}
function mineIdle(now){
  const active=state.levels.auto>0 && page==='click' && now-lastActivity>8500;
  if(active!==mining){
    mining=active;mineSince=now;lastMine=0;
    companion.dataset.mining=active?'on':'off';
    if(active){
      companion.dataset.moving='no';
      companion.dataset.mood='happy';
      $('walker').style.transform='translate('+Math.round(Math.min(walker.x,Math.max(0,walker.w-84)))+'px,0px)';
      walker.y=walker.ty=0;
      if(!reduceMotion.matches) say('mining',['Я пока покопаю.','Нашёл золотую жилу!'],'happy',1);
    }else {layoutDirty=true;companion.dataset.rest='off';}
  }
  if(!active) return false;
  const rest=(now-mineSince)%17000>15300;
  companion.dataset.rest=rest?'on':'off';
  if(!rest && now-lastMine>=1000){
    lastMine=now;
    $('yield').textContent='+'+format(state.levels.auto);
    companion.dataset.strike=String(1+Number(companion.dataset.strike||0)%2);
  }
  return true;
}
let skinFilter=0,skinPage=0,focusSkin='',marketFocus='';
const skinList=Object.keys(skins);
const extras=k=>state.extras?.[k]||0;
const skinImg=k=>'<img alt="" src="assets/'+skins[k].image+'.png">';
function drawSkins(){
  if(page!=='skins') return;
  const list=skinList.filter(k=>[true,state.ownedSkins[k],extras(k)>0,!state.ownedSkins[k]][skinFilter]);
  const active=state.activeSkin;
  const order=k=>k===active?-2:skins[k].tier?-1:0;
  list.sort((a,b)=>order(a)-order(b));
  const pages=Math.ceil(list.length/6);
  skinPage=Math.max(0,Math.min(skinPage,pages-1));
  const part=list.slice(skinPage*6,skinPage*6+6);
  if(!part.includes(focusSkin)) focusSkin=part[0]||active;
  const n=skinList.filter(k=>state.ownedSkins[k]).length;
  $('completion').max=skinList.length;$('completion').value=n;
  $('collected').textContent=n+' / '+skinList.length+' · '+Math.round(n*100/skinList.length)+'%';
  [...$('filters').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===skinFilter)));
  $('grid25').innerHTML=part.map(k=>{
    const s=skins[k],have=state.ownedSkins[k],count=extras(k);
    return `<button class="tile25 ${have?'':'locked'} ${s.tier?.weight<=25 && have?'foil':''}" data-id="${k}" aria-pressed="${k===focusSkin}" style="--edge:${s.tier?.color||'#88739d'}">${skinImg(k)}<b>${s.name}</b>${k===active?'<i class="check" aria-label="Выбран"></i>':''}${!have?'<i class="lock" aria-label="Закрыт"></i>':count?'<em>×'+(1+count)+'</em>':''}</button>`;
  }).join('');
  $('pager').hidden=pages<=1;
  $('prevSkin').disabled=!skinPage;$('nextSkin').disabled=skinPage+1>=pages;
  $('pageLabel').textContent=(skinPage+1)+' / '+pages;
  $('noMatch').hidden=!!part.length;
  $('noMatch').textContent=skinFilter===2?'Повторных скинов пока нет.':'Все скины собраны!';
  const k=focusSkin,s=skins[k],t=s.tier,have=state.ownedSkins[k],phase=holidayPhase(serverTime());
  const source=t?'Из сундука за 100 сердец':s.event?'31 декабря 2026 · Молдова':s.cost?'Уровень '+s.level+' · '+s.cost+' сердец':'Стартовый скин';
  $('featured').innerHTML=`${skinImg(k)}<div><small>${active===k?'ВЫБРАНО':have?'В КОЛЛЕКЦИИ':'ЗАКРЫТО'}</small><h2>${s.name}</h2><strong style="color:${t?.color||'#cdaeea'}">${t?.label||(s.event?'Событие':'Базовый')}</strong><p>${source}</p>${s.limit?'<p>Лимит · '+s.limit+'</p>':''}</div>`;
  let action='';
  if(k!==active){
    if(have) action='<button class="action" data-use>Выбрать</button>';
    else if(t) action='<button class="action" data-chest>К сундукам</button>';
    else if(s.event) action=phase==='open'?'<button class="action" data-use>Забрать бесплатно</button>':'<span>'+(phase==='ended'?'Событие завершено':'До начала '+countdown(holidayStart,serverTime()))+'</span>';
    else action='<button class="action" data-use '+(xpNow().level<s.level || heartPreview.hearts<s.cost?'disabled':'')+'>Купить за '+s.cost+' сердец</button>';
  }
  if(t&&have)action+='<button class="action" data-sell>На маркет</button>';
  $('skinActions').innerHTML=part.length?action:'';
}
function initCollection(){
  [...$('filters').children].forEach((b,i)=>b.onclick=()=>{skinFilter=i;skinPage=0;focusSkin='';drawSkins()});
  $('nextSkin').onclick=()=>{skinPage++;drawSkins()};
  $('prevSkin').onclick=()=>{skinPage--;drawSkins()};
  $('grid25').onclick=e=>{
    const b=e.target.closest('[data-id]');if(!b)return;
    focusSkin=b.dataset.id;drawSkins();
  };
  $('skinActions').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-chest'))document.querySelector('[data-tab="cases"]').click();
    if(b.hasAttribute('data-use'))runAction('skin',{key:focusSkin});
    if(b.hasAttribute('data-sell')){
      marketFocus=focusSkin;
      $('transferTab').click();
    }
  };
}
let nameConfirmed=false, nameBefore='';
function promptName(){
  nameBefore=state.nickname||'';
  $('nickname').value=nameBefore;
  $('hello').textContent=nameBefore?'Сменить имя для IIWII':'Привет! Я IIWII. Как тебя называть?';
  $('namePrice').textContent=nameBefore?'Смена стоит 1 000 сердец и 100 000 рубинов.':'Первое имя бесплатно. Оно видно только тебе. Смена стоит 1 000 сердец и 100 000 рубинов.';
  resetName();$('intro').showModal();
}
function resetName(){
  nameConfirmed=false;
  $('nameStatus').textContent='';
  $('saveName').textContent=nameBefore?'Сменить имя':'Познакомиться';
}
function initName(){
  $('editName').onclick=promptName;
  $('later').onclick=()=>$('intro').close();
  $('nickname').oninput=resetName;
  $('nameForm').onsubmit=async e=>{
    e.preventDefault();
    const name=$('nickname').value.trim();
    if(!/^[а-яёa-z0-9_]{3,16}$/iu.test(name) || name===nameBefore){
      $('nameStatus').textContent='Введи новое имя по правилам выше.';return;
    }
    if(nameBefore&&!nameConfirmed){
      nameConfirmed=true;
      $('nameStatus').textContent='Стать «'+name+'»? Спишутся обе валюты.';
      $('saveName').textContent='Подтвердить списание';return;
    }
    const request={type:'nickname',name,previous:nameBefore,confirm:nameConfirmed,requestId:crypto.randomUUID()};
    $('saveName').disabled=$('nickname').disabled=$('later').disabled=true;
    try {
      await enqueue(async()=>{await flushTaps();await send(request)});
      $('intro').close();
      companionMessage('happy',name+', теперь я тебя запомнил!',4400);
    } catch(err){resetName();$('nameStatus').textContent=err.message;}
    finally{$('saveName').disabled=$('nickname').disabled=$('later').disabled=false;}
  };
}
let heartPreview = null, pendingAttempts = 0;
function refreshHearts() {
  heartPreview = {...state};
  for (let n=0;n<pendingAttempts;n++) if (rollHeart(heartPreview)) heartPreview.hearts++;
}
function paintHearts() {
  const total = heartPreview?.hearts ?? state.hearts;
  $('hearts').textContent = $('skinHearts').textContent = format(total);
  $('heartStock').textContent = 'Сердец в наличии · '+format(total);
}
function render() {
  paintBalance();
  $('gems').textContent = format(state.gems);
  $('power').textContent = '+' + format(clickPower(state));
  $('autoRate').textContent = format(state.levels.auto) + ' / сек';
  paintXP();
  paintHearts();
  paintTool();
  drawSkins();
  for (const key of Object.keys(upgrades)) {
    const price = upgradePrice(state, key);
    const button = $('buy-' + key);
    button.disabled = state.gems < price;
    button.innerHTML = `${rubyIcon} ${format(price)}<small>УР. ${format(state.levels[key])}</small>`;
  }
  let total = 0;
  for (const key of caseKeys) {
    const price = quantity($('buy-count-' + key)) * cases[key].cost;
    const buy = $('case-buy-' + key);
    buy.disabled = !price || price > projectedBalance();
    buy.innerHTML = price ? 'КУПИТЬ · ' + format(price) + ' <img class="heart-icon" src="assets/currency.webp" alt="монет">' : 'ВЫБЕРИ КОЛИЧЕСТВО';
    const stock = state.inventory[key];
    total += stock;
    $('owned-' + key).hidden = stock === 0;
    $('stock-' + key).textContent = 'В наличии: ' + format(stock);
    const openCount = $('open-count-' + key);
    openCount.max = stock;
    if (quantity(openCount) > stock) openCount.value = Math.max(1, stock);
    $('case-open-' + key).disabled = !quantity(openCount) || quantity(openCount) > stock;
  }
  const stock = state.skinChests || 0;
  $('buyChest').disabled = heartPreview.hearts < chestPrice || chestBusy;

  $('chestStock').hidden = !stock;
  $('openChest').disabled = !stock || chestBusy;
  $('stockLabel').textContent = 'В наличии · '+stock;
  $('openAll').hidden = total === 0;
  total += stock;
  $('ownedCount').textContent = total ? '(' + format(total) + ')' : '';
  $('emptyCases').hidden = total > 0;
}
const rapidInputs = [];
let blockedUntil = 0;
let lastInput = -Infinity;
let lastGuardNotice = -Infinity;
const companion = $('companion'), companionLine = $('companionLine');
let voice={}, voiceDay, until=0, priority=0, lastActivity=0, lastSpoken=-Infinity, lastHeart=-Infinity;
let sleeping=false, firstTouch=true, lastFrame=0, waitUntil=0, page='click', layoutDirty=true;
const walker={x:0,y:0,tx:0,ty:0,w:0,h:0,right:0,left:0};
const recent=new Map();
function chooseLine(key, fallback) {
  const options=[...(voice[key]||[]),...fallback];
  const available=options.filter(x=>x!==recent.get(key));
  const line=available[Math.floor(Math.random()*available.length)]||options[0];
  recent.set(key,line);
  return line;
}
function say(key,options,mood='happy',rank=1,detail=''){
  const now=performance.now();
  if(now<until && priority>rank) return;
  if(rank===1 && priority>0 && now-lastSpoken<4500) return;
  const line=chooseLine(key,options);
  companionMessage(mood,detail ? line+' '+detail : line,4300,now,rank);
}
function companionMessage(mood,message,duration=3800,now=performance.now(),rank=3){
  companion.dataset.mood=mood;
  const name=state.nickname;
  companionLine.textContent=name && !message.startsWith(name+',') && message.length<60 ?
    name+', '+message[0].toLowerCase()+message.slice(1) : message;
  record26(companionLine.textContent);
  priority=rank; until=now+duration; lastSpoken=now;
}
function awake(now){
  const wasAsleep=sleeping;
  lastActivity=now; sleeping=false;
  if(wasAsleep) {companion.dataset.mood="idle"; priority=0; until=0;}
  if(wasAsleep) say('back',['Я уже на ногах!','Антенна снова ловит ритм.'],'happy',2);
}
function heartReaction(now){
  const total=heartPreview.hearts;
  companion.dataset.pulse=String(1+Number(companion.dataset.pulse||0)%2);
  if(total%chestPrice===0) say('ready',['Сундук скинов уже по карману!'],'excited',4);
  else if(now-lastHeart>15000){
    lastHeart=now;
    say('heart',['Поймал сигнал сердца!','Вот и розовая искра.'],'happy',1,
      total<chestPrice?'До сундука ещё '+(chestPrice-total)+'.':'Сердец уже '+format(total)+'.');
  }
}
function visit(tab){
  page=tab; layoutDirty=true; awake(performance.now());
  const total=heartPreview.hearts, owned=state.skinChests||0;
  const extra=Object.values(state.extras||{}).reduce((a,b)=>a+b,0);
  const stock=Object.values(state.inventory).reduce((a,b)=>a+b,0);
  const cheap=Object.keys(upgrades).sort((a,b)=>upgradePrice(state,a)-upgradePrice(state,b))[0];
  const missing=upgradePrice(state,cheap)-state.gems;
  const tips={
    cases:total<chestPrice?'До сундука обликов осталось сердец: '+(chestPrice-total)+'.':'Хватит на сундуки обликов: '+Math.floor(total/chestPrice)+'.',
    owned:owned?'Сундуки обликов ждут отдельно. Их у нас '+owned+'.':stock?'Я насчитал сундуков: '+stock+'.':'Всё открыто. Даже крошек не осталось.',
    skins:extra?'Лишних копий: '+extra+'. Первую я берегу.':'Сейчас на монете «'+skins[state.activeSkin].name+'».',
    market:'С каждой продажи ты получишь 80% с округлением до копейки.',
    shop:missing>0?'До ближайшего улучшения не хватает рубинов: '+format(missing)+'.':'Рубинов хватит на «'+upgrades[cheap].name+'».'
  };
  if(tips[tab]) companionMessage('calm',tips[tab],4300,performance.now(),2);
  else {until=0;companionLine.textContent='';}
}
function outcome(type,result,key){
  priority=0; // A completed action supersedes a previous reward.
  awake(performance.now());
  if(type==='buySkinChest') say('bought',['Слышу, как щёлкнул замок.','Внутри что-то блестит.'],'happy',3,'Сундук в «Моих сундуках».');
  if(type==='openSkinChest'){
    const s=skins[result.id], rare=s.tier.weight<=25;
    say(result.duplicate?'duplicate':rare?'rare':'chest',result.duplicate?['Узнаю этот узор!']:rare?['У меня антенна искрит!']:['Смотрю на новый узор.'],'excited',4,
      '«'+s.name+'»'+(result.duplicate?' · ещё одна копия.':' · '+s.tier.label+'.'));
  }
  if(type==='upgrade') say('upgrade',['Гудит, как новый!','Механизм заработал.'],'happy',3,'«'+upgrades[key].name+'» · ур. '+state.levels[key]+'.');
  if(type==='buyCases') say('box',['Сложил всё в ряд.'],'happy',3,'Куплено: '+result.count+'.');
  if(type==='openCases') say('chest',['Рубины звенят звонче золота!'],'excited',3,'+'+format(result.gems)+' рубинов.');
  if(type==='skin') say('skin',['Подходит к моей подсветке!'],'happy',3,'«'+result.name+'».');
}
function measureWalk(){
  const rail=companion.getBoundingClientRect(), coin=$('coinButton').getBoundingClientRect();
  const w=walker;
  w.w=Math.max(0,rail.width-52);
  w.h=page==='click'?Math.max(0,coin.bottom-rail.bottom-14):0;
  w.left=coin.left-rail.left>66?w.h:0;
  w.right=rail.right-coin.right>66?w.h:0;
  w.x=Math.min(w.x,w.w); w.y=0; $("walker").style.transform="translateX("+Math.round(w.x)+"px)"; w.tx=w.x; w.ty=0;
  layoutDirty=false;waitUntil=0;
}
function updateCompanion(now){
  if(!signedIn || document.hidden) return;
  if(layoutDirty) measureWalk();
  const w=walker, dt=Math.min(65,now-lastFrame); lastFrame=now;
  if(now>until && companionLine.textContent && !$('modal').open){
    companionLine.textContent=''; companion.dataset.mood=sleeping?'sleep':'idle';
  }
  if(mineIdle(now))return;
  if(!sleeping && now-lastActivity>39000){
    sleeping=true;
    say('idle',['Свернусь на минутку.','Ставлю антенну на зарядку.'],'sleep',1,
      state.levels.auto?'Я добываю '+state.levels.auto+' в секунду.':'');
    companion.dataset.moving='no';
  }
  if(sleeping || reduceMotion.matches) return;
  if(now<waitUntil) return;
  if(w.x===w.tx && w.y===w.ty){
    if(w.y>0) w.ty=0;
    else if((w.x===0 && w.left || w.x===w.w && w.right) && !w.returning && Math.random()<.75){
      w.ty=Math.round(w.h*(.4+.6*Math.random()));w.returning=true;
    } else {
      w.returning=false;
      w.tx=Math.random()<.64?(w.x<w.w/2?w.w:0):Math.round(Math.random()*w.w);
    }
  }
  const step=dt*(now-lastActivity < 2500 ? .091 : .051);
  const move=(a,b)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),step);
  companion.dataset.dir=w.tx<w.x?'left':'right';
  w.x=move(w.x,w.tx);w.y=move(w.y,w.ty);
  $('walker').style.transform='translate('+Math.round(w.x)+'px,'+Math.round(w.y)+'px)';
  const arrived=w.x===w.tx && w.y===w.ty;
  companion.dataset.moving=arrived?'no':w.y!==0?'fly':'walk';
  if(arrived)waitUntil=now+850+Math.random()*3100;
}
function acceptClick(event, now) {
  if (!event.isTrusted || now < blockedUntil) return false;
  const gap = now - lastInput;
  lastInput = now;
  if (gap > 420) rapidInputs.length = 0;
  else rapidInputs.push(gap);
  if (rapidInputs.length > 18) rapidInputs.shift();

  // Sustained machine-like cadence requires both speed and very low variation.
  const uniform = rapidInputs.length === 18 &&
    Math.max(...rapidInputs) <= 135 &&
    Math.max(...rapidInputs) - Math.min(...rapidInputs) <= 6;
  const burst = rapidInputs.length >= 10 && rapidInputs.slice(-10).every(interval => interval < 48);
  if (uniform || burst) {
    blockedUntil = now + 1800;
    rapidInputs.length = 0;
    lastInput = -Infinity;
    combo = 0;
    lastTap = -Infinity;
    if (now - lastGuardNotice > 4000) {
      lastGuardNotice = now;
      companionMessage('alert', 'Слишком ровный или быстрый поток кликов. Сделай короткую паузу.', 1900, now);
    }
    return false;
  }
  return gap >= 48;
}

function mine(event) {
  const now = performance.now();
  if (!signedIn || pendingTaps.length >= 1300 || !acceptClick(event, now)) return;
  awake(now);
  const gap = now - lastTap;
  combo = gap <= comboWindow(state) ? combo + 1 : 1;
  lastTap = now;
  if(firstTouch){firstTouch=false;say('first',['Вот он, первый звон!','Я поймал этот звук.']);}
  if(combo===20 || combo===60) say(combo===60?'max':'streak',['Антенна в такт!','Слышу ровный ритм.'],'excited',2,'Золото ×'+comboMultiplier(combo).toLocaleString('ru-RU')+'.');
  pendingTaps.push(Math.min(1000, Math.round(gap)));
  paintXP(true);
  const amount = tapReward(state, combo);
  if (combo >= 6) pendingAttempts++;
  const won = combo >= 6 && rollHeart(heartPreview);
  if (won) {
    heartPreview.hearts++;
    heartReaction(now);
    paintHearts();
  }
  pendingCoins += amount;
  paintBalance();
  saveQueue();
  scheduleTaps();
  const area = $('coinArea').getBoundingClientRect();
  const particle = document.createElement('div');
  particle.className = 'pop';
  particle.textContent = '+' + format(amount);
  if (won) {
    particle.className += ' with-heart';
    particle.innerHTML += ' <span class="heart-pop">+1 <img class="heart-icon" src="assets/heart.webp" alt="сердце"></span>';
  }
  const x = event.detail ? event.clientX - area.left : area.width / 2;
  const y = event.detail ? event.clientY - area.top : area.height / 2;
  particle.style.left = Math.max(0, Math.min(x, area.width - (won ? 146 : 68))) + 'px';
  particle.style.top = Math.max(won ? 46 : 0, Math.min(y, area.height - 30)) + 'px';
  $('particles').appendChild(particle);
  setTimeout(() => particle.remove(), 900);
  pressCoin(Math.max(-1, Math.min(1, 2 * x / Math.max(1, area.width) - 1)));
}
function buyUpgrade(key) { runAction('upgrade', { key }); }
function buyCases(key) { runAction('buyCases', { key, count: quantity($('buy-count-' + key)) }); }
function openCases(counts) { runAction('openCases', { counts }); }
let chestBusy = false;
async function chestAction(type,key) {
  if (!signedIn || chestBusy) return;
  chestBusy = true;
  render();
  try {
    await enqueue(async()=>{
      await flushTaps();
      if (!signedIn) return;
      const result = await send({ type,key,requestId:crypto.randomUUID() });
      outcome(type,result,key);
      if(type==='buySkinChest') return toast('Куплено! Открой раздел «Мои сундуки».');
      const skin = skins[result.id];
      $('rewardIcon').src='assets/'+skin.image+'.png';
      $('rewardTitle').textContent=skin.name+' '+serial26(result.serial);
      $('rewardText').textContent=skin.tier.label+' · '+(result.duplicate?'Ещё один экземпляр для маркета.':'Добавлен в коллекцию.');
      $('modal').style.setProperty('--shine',skin.tier.color);
      $('modal').classList.add('reveal26');
      $('modal').classList.remove('hidden');
      $('modal').showModal();
      $('closeModal').focus();
    });
  } catch(error) { report(error); }
  finally { chestBusy=false; render(); }
}
function showReward({ total, gems, bonus }) {
  $('modal').classList.remove('reveal26');
  $('rewardIcon').src='assets/ruby.webp';
  $('rewardTitle').textContent='Награда';
  $('rewardText').innerHTML = 'Открыто: ' + format(total) + ' · +' + format(gems) + ' ' + rubyIcon + (bonus ? ' и +' + format(bonus) + ' монет' : '');
  $('modal').classList.remove('hidden');
  $('modal').showModal();
  $('closeModal').focus();
}
function setup() {
  initMarket();
  initCollection();
  initName();
  updateCoin();
  for (const [key, entry] of Object.entries(upgrades)) {
    const item = document.createElement('article');
    item.className = 'upgrade';
    item.innerHTML = `<span class="upgrade-art" aria-hidden="true">
      <img src="assets/${entry.icon}.png" alt="">
      <img class="upgrade-art-pressed" src="assets/${entry.icon}_pressed.png" alt="">
    </span><div class="upgrade-copy"><h3>${entry.name}</h3><p>${entry.desc}</p></div><button id="buy-${key}"></button>`;
    if(key==='auto')item.querySelector('.upgrade-art').innerHTML='<i class="botIcon"></i>';
    $('upgrades').appendChild(item);
    $('buy-' + key).addEventListener('click', () => buyUpgrade(key));
  }
  for (const [key, entry] of Object.entries(cases)) {
    const title = `<img class="case-art" src="assets/${entry.image}" alt="" width="512" height="512"><h3>${entry.name.toUpperCase()}</h3><p>${format(entry.min)}–${format(entry.max)} ${rubyIcon} за сундук</p>`;
    $('caseStore').insertAdjacentHTML('beforeend', `<article class="case">${title}
      <label class="quantity">Сколько купить<input aria-label="Сколько купить: ${entry.name} сундук" id="buy-count-${key}" type="number" min="1" step="1" value="1" inputmode="numeric"></label>
      <button id="case-buy-${key}"></button></article>`);
    $('caseInventory').insertAdjacentHTML('beforeend', `<article class="case" id="owned-${key}">${title}
      <p class="stock" id="stock-${key}"></p>
      <label class="quantity">Сколько открыть<input aria-label="Сколько открыть: ${entry.name} сундук" id="open-count-${key}" type="number" min="1" step="1" value="1" inputmode="numeric"></label>
      <button id="case-open-${key}">ОТКРЫТЬ ВЫБРАННОЕ</button></article>`);
    $('buy-count-' + key).addEventListener('input', render);
    $('open-count-' + key).addEventListener('input', render);
    $('case-buy-' + key).addEventListener('click', () => buyCases(key));
    $('case-open-' + key).addEventListener('click', () => openCases({ [key]: quantity($('open-count-' + key)) }));
  }
  window.addEventListener('resize',()=>{layoutDirty=true});
  if(window.ResizeObserver){
    const watch=new ResizeObserver(()=>{layoutDirty=true});
    watch.observe(companion);watch.observe($('coinButton'));
  }
  $('modal').addEventListener('close',()=>{until=performance.now()+4000;});
  $('buyChest').addEventListener('click',()=>chestAction('buySkinChest'));
  $('openChest').addEventListener('click',()=>chestAction('openSkinChest'));
  $('odds').innerHTML = tiers.map(t=>`<div style="color:${t.color}"><span>${t.label}</span><span>${(t.weight/10).toLocaleString('ru-RU')}%</span><span>${t.items.dawn?"«Первый луч» и «Огненное солнце» поровну, пока тираж не закончится":""}</span></div>`).join('');
  $('openAll').addEventListener('click', () => openCases({ ...state.inventory }));
  document.querySelectorAll('.tab').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.tab,.page').forEach(element => {
      element.classList.remove('active');
      element.removeAttribute('aria-current');
    });
    button.classList.add('active');
    button.setAttribute('aria-current', 'page');
    $(button.dataset.tab).classList.add('active');
    visit(button.dataset.tab);
    if(page==='market'){
      reset26(marketFocus);
      switch26(marketFocus?'stock':'all');
      marketFocus='';
    }
    render();
    $('multiplier').hidden=page!=='click';
    window.scrollTo(0, 0);
  }));
  $('coinButton').addEventListener('keydown', event => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
  });
  document.body.addEventListener('click', event => {
    if (!$('click').classList.contains('active') || !$('modal').classList.contains('hidden')) return;
    if (event.target.closest('button,a,input,label,textarea,select') && !event.target.closest('#coinButton')) return;
    if (!event.target.closest('dialog,#walker,#chatButton')) mine(event);
  });
  $('closeModal').addEventListener('click', () => $('modal').close());
  $('modal').addEventListener('close', () => $('modal').classList.add('hidden'));
  render();
}
function setupTelegram() {
  const app = window.Telegram?.WebApp;
  if (!app || app.platform === 'unknown') return;
  const root = document.documentElement;
  function applyInsets() {
    for (const edge of ['top', 'right', 'bottom', 'left']) {
      const safe = Math.max(app.safeAreaInset?.[edge] || 0, app.contentSafeAreaInset?.[edge] || 0);
      root.style.setProperty('--telegram-' + edge, safe + 'px');
    }
  }
  applyInsets();
  app.onEvent('safeAreaChanged', applyInsets);
  app.onEvent('contentSafeAreaChanged', applyInsets);
  app.setHeaderColor?.('#120e1a');
  app.ready();
  app.expand();
}
let previous = performance.now();
function tick(now) {
  updateCompanion(now);
  animateCoin(Math.min((now - previous) / 1000, .25));
  previous = now;
  const remaining = Math.max(0, 1 - (now - lastTap) / comboWindow(state));
  if (remaining === 0) combo = 0;
  if ($('click').classList.contains('active')) {

    $('comboText').textContent = format(combo);
    $('multiplier').textContent = '×' + comboMultiplier(combo).toLocaleString('ru-RU');
    $('rhythmMeter').value = remaining * 100;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
setInterval(() => {
  if(!signedIn || document.hidden)return;
  previewAuto=Math.min(3600,Math.max(0,Math.floor((serverTime()-state.lastSave)/1000)))*state.levels.auto;
  paintBalance();
  if(page==='skins' && skins[focusSkin]?.event && !state.ownedSkins[focusSkin]){
    const timer=$('skinActions').querySelector('span');
    if(timer && holidayPhase(serverTime())==='upcoming')timer.textContent='До начала '+countdown(holidayStart,serverTime());
    else if(timer && holidayPhase(serverTime())==='open')drawSkins();
  }
}, 1000);

let signedIn = false;
let signingIn = false;
let installed = false;
let api;
let queue = Promise.resolve();
let clockOffset = 0;
let tapTimer;
let lastSnapshot = -Infinity;
let syncing = false;
let retryDelay = 2000;
let outstanding = null;
let currentPlayerId;
const pendingTaps = [];
let pendingCoins = 0, sendingCoins = 0;
const projectedBalance = () => state.coins + pendingCoins + sendingCoins + previewAuto;
function paintBalance() {
  $('coins').textContent = format(projectedBalance())+','+String(state.cents||0).padStart(2,'0');
  $('coinLabel').textContent = pendingCoins || sendingCoins || previewAuto ? 'Монеты ≈' : 'Монеты';
}
const queueKey = () => 'goldrush_minute_v1_' + currentPlayerId;
function saveQueue() {
  try {
    if (!pendingTaps.length && !outstanding) localStorage.removeItem(queueKey());
    else localStorage.setItem(queueKey(), JSON.stringify({
      at: Date.now(), outstanding, gaps: pendingTaps
    }));
  } catch { /* Storage can be disabled in a WebView. */ }
}
function restoreQueue() {
  try {
    const saved = JSON.parse(localStorage.getItem(queueKey()));
    if (!saved || Date.now() - saved.at > 86400000) return;
    if (saved.outstanding?.type === 'tapMinute' && Array.isArray(saved.outstanding.gaps))
      outstanding = saved.outstanding;
    if (Array.isArray(saved.gaps) && saved.gaps.length <= 1300) pendingTaps.push(...saved.gaps);
  } catch {}
}

const serverTime = () => Date.now() + clockOffset;

function enqueue(action) {
  const next = queue.then(action);
  queue = next.catch(() => {});
  return next;
}

function applySnapshot(data) {
  if(data.voice?.lines){
    voice=data.voice.lines;
    if(Object.keys(voice).length) voiceDay=data.voice.day;
  }
  previewAuto=0;
  lastSnapshot = performance.now();
  const changedSkin = state.activeSkin !== data.state.activeSkin;
  state = data.state;
  receive26();
  refreshHearts();
  clockOffset = data.serverTime - Date.now();
  $('playerId').textContent = data.playerId;
  if (changedSkin) updateCoin();
  render();
}
function report(error) {
  if (error.status === 401) {
    signedIn = false;
    pendingTaps.length = 0;
    outstanding = null;
    $('gameShell').hidden = true;
    $('entry').hidden = false;
    $('signInAgain').hidden = true;
    $('entryMessage').textContent = error.message;
  } else toast(error.message);
}

async function send(payload) {
  const data = await api(payload);
  applySnapshot(data);
  if(payload.resume && data.mined) companionMessage('happy','С последнего сохранения я добыл '+format(data.mined)+' монет!',4900);
  return data.result;
}

async function flushTaps() {
  const retrying = !!outstanding;
  await sendBatch();
  if (retrying && pendingTaps.length) await sendBatch();
}
async function sendBatch() {
  if (!signedIn) return;
  clearTimeout(tapTimer);
  tapTimer = undefined;
  if (!outstanding && pendingTaps.length) {
    outstanding = { type:'tapMinute', voiceDay, gaps:pendingTaps.splice(0), requestId:crypto.randomUUID(),
      tail: Number.isFinite(lastTap) ? Math.min(60000, Math.max(0, Math.round(performance.now()-lastTap))) : 0 };
    pendingAttempts = 0;
    sendingCoins = pendingCoins;
    pendingCoins = 0;
    saveQueue();
  }
  if (!outstanding) return;
  const level = levelInfo(state).level;
  const beforeSyncLevel=shownLevel;
  const sent = outstanding.gaps.length;
  let result;
  try {
    const data = await api(outstanding);
    result = data.result;
    sendingCoins = 0;
    outstanding = null;
    saveQueue();
    applySnapshot(data);
    retryDelay = 2000;
  } catch (error) {
    if ([400,401,403,409,413,415].includes(error.status)) {
      outstanding = null;
      sendingCoins = 0;
      refreshHearts();
      saveQueue();
      render();
    } else {
      clearTimeout(tapTimer);
      tapTimer = undefined;
      scheduleTaps(retryDelay);
      retryDelay = Math.min(30000, retryDelay * 2);
    }
    throw error;
  }
  outstanding = null;
  const next = levelInfo(state).level;
  if (pendingTaps.length) scheduleTaps();

  if (result.accepted < sent) {
    combo = 0;
    companionMessage('alert', 'Часть слишком быстрых кликов не засчиталась.', 2200);
  } else if (next > level && next>beforeSyncLevel) {
    say('level',['Звёздочка на корпус!'],'excited',3,'Уровень '+next+'.');
  }
}

function scheduleTaps(delay = 60000) {
  if (tapTimer !== undefined) return;
  tapTimer = setTimeout(() => {
    tapTimer = undefined;
    enqueue(flushTaps).catch(report);
  }, delay);
}

function runAction(type, details) {
  if (!signedIn) return;
  enqueue(async () => {
    await flushTaps();
    if (!signedIn) return;
    const result = await send({ type, ...details, requestId:crypto.randomUUID() });
    outcome(type,result,details.key);
    if (type === 'openCases') showReward(result);
    else if (type === 'buyCases') toast('Куплено сундуков: ' + format(result.count));
    else if (type === 'skin') toast('Выбрана монета: ' + result.name);
    else if (type === 'upgrade') toast('Улучшение куплено!');
  }).catch(report);
}

$('copyPlayerId').addEventListener('click', async () => {
  const id = $('playerId').textContent;
  try {
    await navigator.clipboard.writeText(id);
    toast('ID скопирован.');
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('playerId'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    toast('ID выделен. Скопируй его из выделения.');
  }
});

const money26=n=>format(Math.floor(n/100))+','+String(n%100).padStart(2,'0');
function parse26(raw){
  const match=/^(\d+)(?:[.,](\d{1,2}))?$/.exec(raw.trim());
  if(!match)return null;
  const n=Number(match[1]+(match[2]||'').padEnd(2,'0'));
  return Number.isSafeInteger(n)&&n>=100?n:null;
}
const serial26=n=>'№'+String(n).padStart(6,'0');
const date26=at=>new Date(at).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
let log26=[],mailCursor=0;
function persistLog(){
  try{localStorage.setItem('iiwii26-'+currentPlayerId,JSON.stringify({log26,mailCursor}))}catch{}
  $('badge26').textContent=log26.filter(x=>!x.read).length||'';
  if($('chat26').open)showLog();
}
function restoreLog(){
  log26=[];mailCursor=0;
  try{
    const saved=JSON.parse(localStorage.getItem('iiwii26-'+currentPlayerId));
    if(Array.isArray(saved?.log26)){log26=saved.log26;mailCursor=saved.mailCursor||0}
  }catch{}
}
function record26(text,at=Date.now()){
  if(!text||!currentPlayerId)return;
  log26.push({text,at,read:false});log26=log26.slice(-500);persistLog();
}
function receive26(){
  let newest;
  for(const msg of state.mail||[])if(msg.id>mailCursor){
    mailCursor=msg.id;record26(msg.text,msg.at);newest=msg.text;
  }
  if(newest){companionLine.textContent=newest;until=performance.now()+5300;priority=4;}
}
function showLog(){
  const box=$('messages26');box.replaceChildren();
  for(const m of [...log26].sort((a,b)=>b.at-a.at)){
    const row=document.createElement('article'),time=document.createElement('small'),line=document.createElement('p');
    time.textContent=date26(m.at)+(m.read?'':'  •  Новое');
    line.textContent=m.text;
    row.append(time,line);box.append(row);
  }
  if(!log26.length)box.textContent='Здесь появятся мои сообщения.';
}
function openLog(){showLog();$('chat26').showModal();$('messages26').scrollTop=0;}
const sections26={all:'Рынок',stock:'Продать',mine:'Мои лоты',offers:'Торг',favorites:'Избранное',history:'Сделки',stats:'Цены'};
const labels26={list:'Выставить',cancel:'Снять с продажи',buy:'Купить',bid:'Предложить цену',accept:'Принять',reject:'Отклонить',withdraw:'Отозвать',trail:'Владельцы'};
let view26='all',sheet26=0,piece26=0,back26=null,rows26=[],busy26=false,last26=-Infinity,next26=0,operation26=null,request26=0;
const action26=(type,index,label=labels26[type])=>'<button data-do="'+type+'" data-n="'+index+'">'+label+'</button>';
function draw26(result){
  rows26=result.rows;
  const html=rows26.map((r,j)=>{
    const s=skins[r.skin],own=r.seller===currentPlayerId;
    const head='<div class="head26"><img src="assets/'+s.image+'.png" alt=""><div><strong>'+s.name+(r.serial?' '+serial26(r.serial):'')+'</strong><small style="color:'+s.tier.color+'">'+s.tier.label+(s.limit?' · тираж '+s.limit:'')+'</small></div></div>';
    const card=(body,actions='')=>'<article class="lot26">'+head+'<p>'+body+'</p><div class="buttons26">'+actions+'</div></article>';
    if(view26==='stats')return card('Выпущено '+r.issued+' · продаётся '+r.listed+'<br>От '+(r.low?money26(r.low):'—')+' · последняя сделка '+(r.last?money26(r.last):'—'),action26('find',j,'Смотреть лоты'));
    if(view26==='history'||view26==='trail')return card(date26(r.created)+'<br>'+r.seller+' → '+r.buyer+'<br>'+money26(r.price)+' · комиссия '+money26(r.fee)+(own?'<br>Получено '+money26(r.price-r.fee):''),view26==='history'?action26('trail',j):'');
    if(view26==='offers')return card((own?'Покупатель '+r.buyer:'Моя ставка')+' · '+money26(r.amount)+'<br>Цена лота '+money26(r.price),own?action26('accept',j)+action26('reject',j):action26('withdraw',j));
    const info=r.lot?'<b>'+money26(r.price)+' монет</b><br>'+(own?'После комиссии '+money26(r.price-Math.round(r.price/5)):'Продавец '+r.seller):'В коллекции';
    const controls=own?(r.lot?action26('cancel',j):action26('list',j)):action26('buy',j)+(r.price>100?action26('bid',j):'')+action26('star',j,r.favorite?'Убрать из избранного':'В избранное');
    return card(info,controls+action26('trail',j));
  }).join('');
  const origin=result.origin;
  $('lots26').innerHTML=(origin?'<div class="origin26">'+skins[origin.skin].name+' '+serial26(origin.serial)+'<br>Первый владелец '+origin.origin+' · '+(origin.born?date26(origin.born):'до обновления')+'<br>Сейчас у '+origin.owner+'</div>':'')+(html||'<p class="empty26">'+(origin?'Перепродаж ещё не было.':view26==='stock'?'Нет подходящих экземпляров. Скины для продажи выпадают из сундука за 100 сердец.':'Здесь пока пусто.')+'</p>');
  $('more26').disabled=!result.more;$('less26').disabled=!sheet26;
  $('num26').textContent='Страница '+(sheet26+1);
  $('paging26').hidden=!sheet26&&!result.more;
  $('status26').textContent=view26==='stats'?'Старые экземпляры учитываются после входа владельцев.':view26==='offers'?'Монеты не замораживаются. Баланс проверяется при принятии предложения.':'';
}
function filters26(){
  const f={type:'market',view:view26,page:sheet26,piece:piece26};
  if(!$('filter26').hidden){
    f.skin=$('kind26').value; f.tier=Number($('tier26').value);f.sort=$('sort26').value;
    for(const k of ['min','max']){
      const raw=$(k+'26').value;
      if(raw&&view26!=='stock'){f[k]=parse26(raw);if(!f[k])throw Error('Введи цену от 1,00 с точностью до копейки.');}
    }
    if(f.min>f.max)throw Error('Минимальная цена выше максимальной.');
  }
  return f;
}
async function refresh26(){
  if(!signedIn||page!=='market')return;
  const ticket=++request26;
  next26=Date.now()+60000;
  $('status26').textContent='Загружаю…';
  try{
    const query=filters26();
    const data=await enqueue(async()=>{
      if(page!=='market'||ticket!==request26)return;
      const d=await api(query);applySnapshot(d);return d;
    });
    if(!data||ticket!==request26||page!=='market')return;
    draw26(data.result);last26=Date.now();
  }catch(e){if(ticket===request26)$('status26').textContent=e.message;if(e.status===401)report(e)}
}
function switch26(view,n=0){
  view26=view;sheet26=n;rows26=[];$('lots26').replaceChildren();
  $('back26').hidden=view!=='trail';$('paging26').hidden=true;
  $('filter26').hidden=!['all','mine','favorites','stock'].includes(view);
  $('range26').hidden=view==='stock';
  for(const b of $('sections26').children)b.setAttribute('aria-pressed',String(b.dataset.view===view));
  refresh26();
}
function reset26(key=''){
  $('kind26').value=key;$('tier26').value='-1';$('sort26').value='new';
  $('min26').value=$('max26').value='';
}
function dealPrice(){
  const {type,r}=operation26;
  if(['list','bid'].includes(type))return parse26($('amount26').value);
  return type==='accept'?r.amount:r.price;
}
function previewDeal(){
  const {type,r}=operation26,n=dealPrice();
  const invalid=!n || (type==='bid'&&n>=r.price);
  $('approve26').disabled=invalid||busy26;
  $('cost26').textContent=invalid?(type==='bid'?'Цена от 1,00 и ниже цены лота.':'Минимум 1,00 монета.') :
    type==='list'||type==='accept'?'Комиссия '+money26(Math.round(n/5))+' · получишь '+money26(n-Math.round(n/5))+' монет.':
    type==='buy'?'Спишется '+money26(n)+' монет.':type==='bid'?'При согласии продавца спишется '+money26(n)+' монет. До этого предложение можно отозвать.':'Подтверди действие.';
}
function choose26(type,r){
  if(!r||busy26)return;
  if(type==='find'){reset26(r.skin);switch26('all');return}
  if(type==='trail'){piece26=r.piece;back26=[view26,sheet26];switch26('trail');return}
  operation26={type,r};
  if(type==='star'){commit26();return}
  $('title26').textContent=skins[r.skin].name+' '+serial26(r.serial);
  $('approve26').textContent=labels26[type];
  $('amount26').hidden=!['list','bid'].includes(type);
  $('amount26').value='';
  $('terms26').textContent=type==='list'?'Пока экземпляр на продаже, его нельзя выбрать. Если это последняя активная копия, включится серебряная монета.':type==='bid'?'Цена лота '+money26(r.price):'';
  previewDeal();$('deal26').showModal();
}
async function commit26(){
  if(busy26||!operation26)return;
  const {type,r}=operation26;
  const packet={type,piece:r.piece,lot:r.lot,bid:r.bid,on:!r.favorite,price:dealPrice(),requestId:crypto.randomUUID()};
  busy26=true;$('approve26').disabled=true;
  try{
    await enqueue(async()=>{await flushTaps();if(signedIn)await send(packet)});
    toast(({list:'Лот выставлен',star:'Избранное обновлено',buy:'Покупка завершена',accept:'Сделка завершена',cancel:'Лот снят',bid:'Цена предложена',withdraw:'Предложение отозвано',reject:'Предложение отклонено'})[type]);
  }catch(e){report(e)}
  finally{busy26=false;operation26=null;if($('deal26').open)$('deal26').close();refresh26()}
}
function initMarket(){
  $('walker').onclick=openLog;$('chatButton').onclick=openLog;
  $('walker').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openLog()}};
  $('closeChat').onclick=()=>$('chat26').close();
  $('read26').onclick=()=>{log26.forEach(m=>m.read=true);persistLog()};
  $('sections26').innerHTML=Object.entries(sections26).map(([v,label])=>'<button data-view="'+v+'">'+label+'</button>').join('');
  $('sections26').onclick=e=>{if(e.target.dataset.view){reset26();switch26(e.target.dataset.view)}};
  $('tier26').innerHTML+=tiers.map((t,i)=>'<option value="'+i+'">'+t.label+'</option>').join('');
  $('kind26').innerHTML+=tiers.flatMap(t=>Object.keys(t.items)).map(k=>'<option value="'+k+'">'+skins[k].name+'</option>').join('');
  $('back26').onclick=()=>switch26(...back26);
  $('less26').onclick=()=>switch26(view26,sheet26-1);
  $('more26').onclick=()=>switch26(view26,sheet26+1);
  $('filter26').onsubmit=e=>{e.preventDefault();switch26(view26)};
  $('reset26').onclick=()=>{reset26();switch26(view26)};
  $('refresh26').onclick=()=>{if(Date.now()-last26>=10000)refresh26()};
  $('lots26').onclick=e=>{const b=e.target.closest('[data-do]');if(b)choose26(b.dataset.do,rows26[b.dataset.n])};
  $('amount26').oninput=previewDeal;
  $('abort26').onclick=()=>$('deal26').close();
  $('approve26').onclick=commit26;
  setInterval(()=>{
    if(page!=='market'||document.hidden)return;
    const sec=Math.max(0,Math.ceil((next26-Date.now())/1000));
    $('clock26').textContent='Обновление через '+sec+' с';
    $('refresh26').disabled=Date.now()-last26<10000;
    if(!sec&&!busy26&&!$('deal26').open)refresh26();
  },1000);
}

async function signIn() {
  const telegram = window.Telegram?.WebApp;
  if (!telegram?.initData || telegram.platform === 'unknown' || signingIn || signedIn) return;
  signingIn = true;
  $('signInAgain').hidden = true;
  $('entryMessage').textContent = 'Проверяем аккаунт Telegram…';
  setupTelegram();
  api = createGameApi(telegram.initData);
  try {
    const data = await api({ type:'sync' });
    state = data.state;
    currentPlayerId = data.playerId;
    restoreLog();
    if (!installed) {
      refreshHearts();
      setup();
      installed = true;
    }
    signedIn = true;
    restoreQueue();
    applySnapshot(data);
    if (pendingTaps.length || outstanding) enqueue(flushTaps).catch(report);
    $('entry').hidden = true;
    $('gameShell').hidden = false;
    layoutDirty=true;lastActivity=performance.now();
    companionMessage('happy',data.mined ? 'С последнего сохранения я добыл '+format(data.mined)+' монет!' :
      'До следующего уровня '+(xpNow().need-xpNow().remain)+' XP.',5000,performance.now(),0);
    if(!log26.some(m=>m.text.includes('Первый луч')))record26('Новинка «Первый луч». Всего 100 экземпляров в сундуках скинов.');
    if(!state.nickname) promptName();
  } catch (error) {
    $('entryMessage').textContent = error.message;
    $('signInAgain').hidden = error.status === 401;
  } finally {
    signingIn = false;
  }
}
$('signInAgain').addEventListener('click', signIn);
$('telegramScript').addEventListener('load', signIn, { once:true });
signIn();

function synchronize(resume = false) {
  if (!signedIn || document.hidden || syncing || page==="market") return;
  const interval = resume ? 3000 : 60000;
  if (performance.now() - lastSnapshot < interval || tapTimer !== undefined) return;
  syncing = true;
  enqueue(async () => {
    if (!signedIn || document.hidden || tapTimer !== undefined || performance.now() - lastSnapshot < interval) return;
    if (outstanding || pendingTaps.length) await flushTaps();
    else await send({ type:'sync',voiceDay,resume });
  }).catch(report).finally(() => { syncing = false; });
}
setInterval(() => synchronize(), 3000);
function saveBeforeExit() {
  if (signedIn && (pendingTaps.length || outstanding)) enqueue(flushTaps).catch(report);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveBeforeExit();
  else synchronize(true);
});
window.addEventListener('pagehide', saveBeforeExit);
