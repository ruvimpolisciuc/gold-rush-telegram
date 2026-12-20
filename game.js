import {createIndustryUI4968} from './industry-ui4968.js?v=4970-ore1';
import {oreCardBonus4970,orePetBonus4970,oreRate4970,orePaused4970} from './ore-economy4970.js?v=4970-release1';
import {industryUsed,industryCapacity} from './industry4968.js?v=4968-release1';
import {mineFloorRatio4956} from './mine-motion4949.js?v=4956-ground1';
import {initDock4953,setDockActive4953} from './dock4953.js?v=4953-release1';
import {loadElfArt4950,paintElfCanvas4950,elfIdlePose4950} from './elf4950.js?v=4956-ground1';
import {createMineSound4948} from './mine-sound4948.js?v=4949-release1';
import {liftPose4948} from './mine-lift4948.js?v=4956-ground1';
import {focusPanorama4947,subscribePanorama4947} from './mine-art4948.js?v=4948-release1';
'use strict';

const $ = id => document.getElementById(id);
// Reuse formatters and preserve text nodes that the language layer may translate.
const number4940=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
const compact4940=new Intl.NumberFormat('ru-RU',{notation:'compact',maximumFractionDigits:1});
const rate4940=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:4});
const format = number => number4940.format(number);
const written4940=new WeakMap();
function text4940(el,value){
 value=String(value);const old=written4940.get(el);
 if(el.textContent===value||(old?.value===value&&old.node===el.firstChild&&el.childNodes.length===1))return;
 el.textContent=value;written4940.set(el,{value,node:el.firstChild});
}
const markup4940=new WeakMap();
function html4940(el,value){
 const old=markup4940.get(el);
 if(old?.value===value&&old.first===el.firstChild&&old.last===el.lastChild)return;
 el.innerHTML=value;markup4940.set(el,{value,first:el.firstChild,last:el.lastChild});
}
import {art,clothesMarkup} from "./outfit.js?v=4936-release1";
import {perks498,advance498,skinRebate497,bonus42,offlineLimit48,incomeFactor43,auto42,rate42,food42,fullness42,surface42,small42,exchange,tradable,frameX,nearestFrame4916,roomBounds,roomSkins,wallpapers,furnishings,closet,slots,rollHeart,tiers,royalCards,royalWeights,mineCards4960,mineCardWeights4960,mineCardPrice4961,chestPrice,cases,upgrades,skins,defaults,clickPower,levelInfo,levelRewards4942,PLAYER_MAX4943,xpMultiplier4945,COMBO_15_4942,COMBO_2_4942,upgradePrice,comboWindow,comboMultiplier,tapReward,holidayStart,holidayEnd,holidayPhase} from './rules.js?v=4970-ore1';
import {AURA_SIDE4921,createAura4921,auraGeometry4921,auraActivity4921,drawAuraScene4921} from './aura4921.js?v=4936-release1';
import {mineSpec4925,miningLevel4925,loadMineArt4926,drawTexturedMine4926} from './mine4925.js?v=4961-cardbalance1';
import {pickImage4926,equippedLook4927,appearanceMode4927,shellPaint4927,mineMotion4929,applyMinePose4929} from './mine-avatar4926.js?v=4961-cardbalance1';
import {pets4935,petPool4935,petTiers4935,ownsPet4935,equippedPet4935,petRateMilli4935,petRateText4936,PET_PRICE4935} from './pets4935.js?v=4936-release1';
import {drawPet4935} from './pet-art4935.js?v=4936-release1';
import {createMineUI4925,renderMineProfile4925,tickMineProfile4956,stopMineProfile4956} from './mine-ui4925.js?v=4970-ore1';
import {createMineLife4930,cartMotion4930} from './mine-life4930.js?v=4957-pets1';
import {createGameApi} from './online.js?v=4938-release1';
import {comboMilestone4939,createComboBurst4939,drawComboBurst4939} from './combo-fx4939.js?v=4961-cardbalance1';
let state = defaults();
let industryUI4968=null;
let mineController4925=null,mainMineDepth4926=-1,mainMineLife4930=null;
const mineSound4948=createMineSound4948({getContext:()=>audio37});
let mineSoundCheck4948=-Infinity,mineMainVisible4948=true;
let developerMode4920=false,adminApi4920=null,developerReturn4920="click";
const staffMode4920=()=>developerMode4920&&!!state.canTest;
let toastTimer;
let guidanceEvent4934=()=>{};
const coinImage = $('coinImage');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const coinSpring = { depth: 0, speed: 0, tilt: 0, spin: 0 };
let combo = 0, lastTap = -Infinity;
const caseKeys = Object.keys(cases);
const koinIcon='<img class="heart-icon" src="assets/koin495.svg" alt="коин">';
function gold498(){return '<img class="heart-icon gold498" src="'+skinSource(skins[state.activeSkin],'glint')+'" alt="токины">'}
const rubyIcon = '<img class="ruby-icon" src="assets/ruby.webp" alt="рубинов">';

function toast(message) {
  const element = $('toast');
  const host=document.querySelector?.('dialog[open]')||document.body;
  if(host?.appendChild&&element.parentElement!==host)host.appendChild(element);
  element.textContent = message.replace(/Недостаточно золота/g,'Недостаточно токинов');
  element.style.color=/недостаточно|не хватает|нужно/i.test(message)?'#ff9797':'';
  element.classList.add('show');
  if(/недостаточно|не хватает|нужен уровень|not enough|level required/i.test(message))guidanceEvent4934('blocked',page);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove('show'), 1900);
}
function quantity(input) {
  const count = Number(input.value);
  return Number.isSafeInteger(count) && count > 0 ? count : 0;
}
let glow28=createAura4921('luck',0);
function setAura28(key){
 const r=Math.max(0,tiers.indexOf(skins[key].tier));
 clearTimeout(glow28.hitTimer);
 const visible=glow28.visible;
 glow28=createAura4921(key,r);glow28.visible=visible;
 const area=$('coinArea');
 area.style.setProperty('--aura',glow28.primary);
 area.style.setProperty('--aura-accent',glow28.accent);
 area.dataset.rank=String(r);area.dataset.hit4920='0';
 $('aura28').getContext?.('2d')?.clearRect(0,0,AURA_SIDE4921,AURA_SIDE4921);
}
function burst28(offset){
 const a=glow28;
 if(reduceMotion.matches)return;
 auraActivity4921(a,performance.now(),offset,combo);
 const area=$('coinArea');area.dataset.hit4920='1';clearTimeout(a.hitTimer);a.hitTimer=setTimeout(()=>{area.dataset.hit4920='0'},360);
}
function drawAura28(now){
 const a=glow28,still=reduceMotion.matches;
 if(!a.visible||(!a.dirty&&still))return;
 const active=now-a.lastTap<1150||a.particles.length>0||a.waves.length>0;
 // High refresh only during an actual burst. Idle uses a lower frame rate.
 if(!a.dirty&&now-a.frame<(active?31:a.rank>=3?62:90))return;
 const canvas=$('aura28'),ctx=canvas.getContext?.('2d');if(!ctx)return;
 if(a.layout){
   const width=canvas.clientWidth,coin=$('coinButton').clientWidth;
   if(!width||!coin)return;
   a.radius=auraGeometry4921(coin,width).radius;a.layout=false;
 }
 a.frame=now;a.dirty=false;drawAuraScene4921(ctx,a,now,still);
}
function updateCoin() {
  const skin = skins[state.activeSkin];
  coinImage.src = skinSource(skin,'glow');
  $("balanceSkin").src = skinSource(skin,"glint");
  if(typeof document!=='undefined')for(const img of document.querySelectorAll?.('img.gold498')||[])img.src=$("balanceSkin").src;
  coinImage.alt = skin.name + ' монета';
  setAura28(state.activeSkin);
}

let comboFx4939=null;
function stopComboFx4939(){
 if(!comboFx4939)return;
 comboFx4939.canvas.hidden=true;
 comboFx4939=null;
}
function celebrateCombo4939(count,now){
 const level=comboMilestone4939(count);if(!level)return;
 const canvas=$('comboFx4939'),ctx=canvas?.getContext?.('2d');if(!ctx)return;
 canvas.hidden=false;
 const {width,height}=canvas.getBoundingClientRect();
 if(!width||!height){canvas.hidden=true;comboFx4939=null;return}
 const coin=$('coinButton').getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(950000/(width*height)));
 canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
 ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
 const fx=createComboBurst4939(level,width,height,coin.left+coin.width/2,coin.top+coin.height/2,now,reduceMotion.matches,!!window.en44);
 if(!fx){canvas.hidden=true;comboFx4939=null;return}
 comboFx4939={canvas,ctx,fx,frame:now};
 drawComboBurst4939(ctx,fx,now);
}
function tickComboFx4939(now){
 if(!comboFx4939)return;
 if(!signedIn||page!=='click'||developerMode4920||document.hidden||reduceMotion.matches!==comboFx4939.fx.still){stopComboFx4939();return}
 const f=comboFx4939;
 if(now-f.frame<31&&now-f.fx.start<f.fx.duration)return;
 f.frame=now;
 if(!drawComboBurst4939(f.ctx,f.fx,now))stopComboFx4939();
}
function pressCoin(offset) {
  burst28(offset);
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
  return levelInfo(state,pendingTaps.length+(outstanding?.gaps.length||0));
}
function paintXP(animate=false){
  const info=xpNow();
  text4940($('level'),info.level);
  $('levelBar').style.width=(info.remain/info.need*100)+'%';
  text4940($('xpText'),info.level===PLAYER_MAX4943?'100 / 100':format(info.remain)+' / '+format(info.need)+' XP');
  if(animate && shownLevel && info.level>shownLevel){
    priority=0;
    say('level',['Отличная работа!'],'excited',4,'Уровень '+info.level+'! Награда в почте.');
    $('badge47').hidden=false;
    companion.dataset.party=String(1+Number(companion.dataset.party||0)%2);
  }
  if(state.mine4925)text4940($("miningRank4925"),(window.en44?"Mining ":"Майнинг ")+info.level);
  shownLevel=info.level;
  text4940($('nextLevelReward4942'),info.level===PLAYER_MAX4943?'Максимальный уровень':'Награда: +'+levelRewards4942(info.level,info.level+1).tokens+' токинов · +1 коин');
}
const cardOreBonus4970=s=>oreCardBonus4970(perks498(s.activeSkin).auto,skins[s.activeSkin]?.mineCard);
function oreStatus4970(s){
 const w=s.industry4968,m=s.mine4925;if(!w||!m)return income42(s)+' / сек';
 if(industryUsed(w)>=industryCapacity(w))return window.en44?'Bag full':'Рюкзак заполнен';
 if(orePaused4970(w,m))return window.en44?'Repair needed':'Нужен ремонт';
 return rate4940.format(oreRate4970(w,m,cardOreBonus4970(s),petRateMilli4935(s))*60)+(window.en44?' ore/min':' руды/мин');
}
function autoDisplay4970(s){return s.oreEconomy4970?oreStatus4970(s):income42(s)+' / сек'}
function paintTool(){
  if(state.mine4925){const spec=mineSpec4925("pick",state.mine4925.pick);$("equipment").textContent=spec.name+" · "+(window.en44?"Auto mining":"Автодобыча")+" · "+autoDisplay4970(state);return;}
  const n=state.levels.auto, tool=gear(n), next=tools25.find(t=>t[0]>n);
  $('equipment').textContent=(tool?tool[1]+' кирка · '+income42(state)+' токинов/с':'Прокачай автодобычу, чтобы IIWII взял кирку.')+
    (next?' · '+next[1]+' с ур. '+next[0]:'');
  if(tool) companion.style.setProperty?.('--ore',tool[2]);
}
function mineIdle(now){
  const active=(!!state.mine4925||state.levels.auto>0) && page==='click' && now-lastActivity>8500 && (now-lastActivity)%30000<19500;
  if(active!==mining){
    mining=active;mineSince=now;lastMine=0;
    companion.dataset.mining=active?'on':'off';
    if(active){
      if(scene27){stopScene4918();mining=true;companion.dataset.mining='on';}
      companion.dataset.moving='no';
      companion.dataset.mood='happy';
      walker.x=walker.tx=Math.max(0,Math.min(walker.x,walker.w-40));
      $('walker').style.transform='translateX('+Math.round(walker.x)+'px)';
      walker.y=walker.ty=0;
      if(!reduceMotion.matches) say('mining',['Я пока покопаю.','Нашёл золотую жилу!'],'happy',1);
    }else {layoutDirty=true;companion.dataset.rest='off';}
  }
  if(!active) return false;
  const rest=(now-mineSince)%17000>15300;
  companion.dataset.rest=rest?'on':'off';
  if(!rest && now-lastMine>=1000){
    lastMine=now;
    $('yield').textContent='+'+income42(state);
    companion.dataset.strike=String(1+Number(companion.dataset.strike||0)%2);
  }
  return true;
}
let skinFilter=0,skinPage=0,focusSkin='',marketFocus='';
const skinList=Object.keys(skins);
const extras=k=>state.extras?.[k]||0;
function skinSource(skin, effect) {
  return 'assets/' + ((!reduceMotion.matches && skin[effect]) || skin.image + '.png');
}
const skinImg=k=>'<img alt="" src="'+skinSource(skins[k],'glint')+'">';
function drawSkins(){
  if(page!=='skins') return;
  const list=skinList.filter(k=>($('rarity27').value==='-1'||skins[k].tier===tiers[+$('rarity27').value])).filter(k=>[true,state.ownedSkins[k],extras(k)>0,!state.ownedSkins[k]][skinFilter]);
  const active=state.activeSkin;
  const order=k=>k==='luck'?-3:k===active?-2:skins[k].tier?-1:0;
  list.sort((a,b)=>order(a)-order(b));
  const pages=Math.ceil(list.length/6);
  skinPage=Math.max(0,Math.min(skinPage,pages-1));
  const part=list.slice(skinPage*6,skinPage*6+6);
  if(!part.includes(focusSkin)) focusSkin=part[0]||active;
  const n=skinList.filter(k=>state.ownedSkins[k]).length;
  $('completion').max=skinList.length;$('completion').value=n;
  $('collected').textContent=n+' / '+skinList.length+' · '+Math.round(n*100/skinList.length)+'%';
  [...$('filters').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===skinFilter)));
  const grid=$('grid25');
  const markup=Array.from({length:pages},(_,i)=>'<div class="sheet34">'+list.slice(i*6,i*6+6).map(k=>{
    const s=skins[k],have=state.ownedSkins[k],count=extras(k);
    return `<button class="tile25 ${have?'':'locked'} ${s.tier?.weight<=25 && have?'foil':''}" data-id="${k}" aria-pressed="${k===focusSkin}" style="--edge:${s.tier?.color||'#88739d'}">${skinImg(k)}<b>${s.name}</b>${k===active?'<i class="check" aria-label="Выбран"></i>':''}${!have?'<i class="lock" aria-label="Закрыт"></i>':count?'<em>×'+(1+count)+'</em>':''}</button>`;
  }).join('')+'</div>').join('');
  if(grid._markup!==markup){grid.innerHTML=markup;grid._markup=markup}
  if(!grid.dataset.drag)grid.style.transform='translate3d('+(-100*skinPage)+'%,0,0)';
  [...grid.children].forEach((sheet,i)=>sheet.inert=i!==skinPage);
  $('noMatch').hidden=!!part.length;
  $('noMatch').textContent=skinFilter===2?'Повторных скинов пока нет.':'Все скины собраны!';
  const k=focusSkin,s=skins[k],t=s.tier,have=state.ownedSkins[k],phase=holidayPhase(serverTime());
  const source=s.mineCard?'Карточки шахты · '+mineCardPrice4961+' коинов':s.card?'Королевский сундук · 25 коинов':s.personal?'150 коинов + 250 рубинов · только для себя':t?'Сундук сокровищ · 25 коинов':s.event?'31 декабря 2026 · Молдова':s.cost?'Уровень '+s.level+' · '+s.cost+' коинов':'Стартовый скин';
  html4940($('featured'),`${skinImg(k)}<div><small>${active===k?'ВЫБРАНО':have?'В КОЛЛЕКЦИИ':'ЗАКРЫТО'}</small><h2>${s.name}</h2><strong style="color:${t?.color||'#cdaeea'}">${t?.label||(s.event?'Событие':'Базовый')}</strong><p>${source.replace('коинов',koinIcon).replace('рубинов',rubyIcon)}</p>${s.limit?'<p>'+supply496(k)+'</p>':''}</div>`);
  let action='';
  if(k!==active){
    if(have) action='<button class="action" data-use>Выбрать</button>';
    else if(s.personal) action='<button class="action" data-use>Купить за 150 '+koinIcon+' + 250 '+rubyIcon+'</button>';
    else if(t) action='<button class="action" data-chest>К сундукам</button>';
    else if(s.event) action=phase==='open'?'<button class="action" data-use>Забрать бесплатно</button>':'<span>'+(phase==='ended'?'Событие завершено':'До начала '+countdown(holidayStart,serverTime()))+'</span>';
    else action='<button class="action" data-use '+(xpNow().level<s.level?'data-locked':'')+'>Купить за '+s.cost+' '+koinIcon+'</button>';
  }
  if(have&&exchange(k))action+=`<button class="action" data-exchange>Продать за ${exchange(k)} рубинов</button>`;
  if(have&&tradable(k))action+='<button class="action" data-sell>На маркет</button>';
  if(skinList.some(id=>state.ownedSkins[id]&&extras(id)>0&&exchange(id)))action+='<button class="action" data-sell-duplicates>Продать все дубликаты</button>';
  html4940($('skinActions'),part.length?action:'');
}
// Cards are recreated on selection, so track the skin key across clicks.
let lastSkinTap=null;
// A click pair follows the stable key, even if the card is re-rendered.
function double4916(previous,key){
 const now=performance.now(),double=previous?.key===key&&now-previous.at<=400;
 return {double,next:double?null:{key,at:now}};
}
function cardDouble4916(card,button){
 let last=null,blockedUntil=0;
 card.addEventListener('click',e=>{
   if(e.target.closest('button,input,select,label,a,details')){last=null;return}
   const hit=double4916(last,'card');last=hit.next;
   if(hit.double&&!button.disabled&&performance.now()>=blockedUntil){blockedUntil=performance.now()+650;button.click()}
 });
}
function initCollection(){
  $('skins').addEventListener('click',e=>{
    if(!e.target.closest('#grid25 [data-id]'))lastSkinTap=null;
  },true);
  [...$('filters').children].forEach((b,i)=>b.onclick=()=>{skinFilter=i;skinPage=0;focusSkin='';drawSkins()});
  const grid=$('grid25');
  let start=null,blockUntil=-1;
  const turn=dir=>{
    lastSkinTap=null;
    skinPage+=dir;drawSkins();
  };
  grid.addEventListener('dragstart',e=>e.preventDefault());
  grid.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};
    e.target.setPointerCapture?.(e.pointerId);
  });
  grid.addEventListener('pointermove',e=>{
    if(!start||start.id!==e.pointerId)return;
    let dx=e.clientX-start.x;
    const dy=e.clientY-start.y;
    if(!start.axis){
      const x=Math.abs(dx),y=Math.abs(dy);
      if(Math.max(x,y)<9)return;
      if(Math.abs(x-y)<5&&Math.max(x,y)<20)return;
      start.axis=y>x?'y':'x';
    }
    if(start.axis==='y')return; // Native pan-y owns vertical scrolling and momentum.
    start.drag=true;grid.dataset.drag='1';
    if((dx>0&&!skinPage)||(dx<0&&skinPage>=grid.children.length-1))dx*=.17;
    const w=grid.clientWidth;
    grid.style.transform='translate3d('+(-skinPage*w+Math.max(-w,Math.min(w,dx)))+'px,0,0)';
  });
  const finish=e=>{
    if(!start||start.id!==e.pointerId)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    const move=e.type!=='pointercancel'&&Math.abs(dx)>35&&(start.axis==='x'||(!start.axis&&Math.abs(dx)>Math.abs(dy)));
    const drag=start.drag,vertical=start.axis==='y';start=null;
    if(vertical||e.type==='pointercancel'){lastSkinTap=null;blockUntil=performance.now()+250;}
    if(drag)delete grid.dataset.drag;
    if(move||drag){
      blockUntil=performance.now()+250;
      turn(move?(dx<0?1:-1):0);
    }
  };
  grid.addEventListener('pointercancel',finish);
  grid.addEventListener('pointerup',finish);
  grid.addEventListener('keydown',e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowRight'?1:-1);grid.focus()}
  });
  $('grid25').onclick=e=>{
    if(performance.now()<blockUntil)return;
    const b=e.target.closest('[data-id]');if(!b)return;
    const key=b.dataset.id, now=performance.now();
    const eligible=!!state.ownedSkins[key] && state.activeSkin!==key;
    const skin=skins[key],purchase=!state.ownedSkins[key]&&!!skin&&(skin.personal||(!skin.tier&&!skin.event&&skin.cost));
    const wear=eligible && lastSkinTap?.key===key && now-lastSkinTap.at<=400;
    const buy=purchase && lastSkinTap?.key===key && now-lastSkinTap.at<=400;
    lastSkinTap=(eligible||purchase)&&!wear&&!buy?{key,at:now}:null;
    focusSkin=key;
    drawSkins();
    if(wear)runAction('skin',{key,equipOnly:true});
    else if(buy)$('skinActions').querySelector('[data-use]')?.click();
  };
  $('skinActions').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-sell-duplicates')){if(confirm('Продать все свободные дубликаты за рубины? По одной копии каждого скина останется. Среди дубликатов сохранятся легендарные и мифические — они не продаются этой кнопкой.'))runAction('sellDuplicates4915',{});return;}
    if(b.hasAttribute('data-exchange')){
      const key=focusSkin,price=exchange(key),box=$('sell34');
      const owned=1+extras(key),range=$('sellRange35');
      box.returnValue='';
      $('saleName35').textContent=skins[key].name+' × '+format(owned);
      $('quantity35').hidden=owned===1;
      range.max=owned;range.value=1;
      const update=()=>{
        const n=Number(range.value);
        box.querySelector('p').textContent='Продать '+format(n)+' из '+format(owned)+' за '+format(n*price)+' рубинов? '+(n===owned?'В коллекции не останется копий.':'Останется '+format(owned-n)+'.');
      };
      range.oninput=update;
      $('duplicates35').onclick=()=>{range.value=owned-1;update()};
      $('all35').onclick=()=>{range.value=owned;update()};
      update();
      box.onclose=()=>{if(box.returnValue==='yes')runAction('exchange',{key,price,count:Number(range.value),owned})};
      box.showModal();return;
    }
    if(b.hasAttribute('data-chest'))document.querySelector('[data-tab="cases"]').click();
    if(b.hasAttribute('data-use')){
      const chosen=skins[focusSkin];
      if(!state.ownedSkins[focusSkin]){
        if(chosen.level>xpNow().level)return toast('Нужен уровень '+chosen.level+' · сейчас '+xpNow().level);
        const need=[];
        if(!state.unlimited&&chosen.cost>heartPreview.hearts)need.push('коинов '+(chosen.cost-heartPreview.hearts));
        if(!state.unlimited&&chosen.gems>state.gems)need.push('рубинов '+format(chosen.gems-state.gems));
        if(need.length)return toast('Не хватает '+need.join(', '));
      }
      if(focusSkin==='dawn'&&!state.ownedSkins.dawn)$('dawn28').showModal();
      else runAction('skin',{key:focusSkin});
    }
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
  $('hello').textContent=nameBefore?'Сменить имя':'Привет! Я IIWII. Как тебя называть?';
  $('namePrice').textContent=nameBefore?'Смена стоит 20 коинов и 35 рубинов.':'Первое имя бесплатно. Смена стоит 20 коинов и 35 рубинов.';
  $('namePublicRow4917').hidden=!!nameBefore;$('namePublic4917').checked=true;
  resetName();$('intro').showModal();
}
function resetName(){
  nameConfirmed=false;
  $('nameStatus').textContent='';
  $('saveName').textContent=nameBefore?'Сменить имя':'Познакомиться';
}
function initName(){
  $('editName').onclick=()=>{$('options42').close();promptName()};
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
      $('nameStatus').textContent='Стать «'+name+'»?'+(state.unlimited?'':' Спишутся обе валюты.');
      $('saveName').textContent='Подтвердить списание';return;
    }
    const request={type:'nickname',name,previous:nameBefore,confirm:nameConfirmed,...(!nameBefore?{publicName:$('namePublic4917').checked}:{}),requestId:crypto.randomUUID()};
    $('saveName').disabled=$('nickname').disabled=$('later').disabled=true;
    try {
      await enqueue(async()=>{await flushTaps();await send(request)});
      $('intro').close();
      companionMessage('happy',name+', теперь я тебя запомнил!',4400);
    } catch(err){resetName();$('nameStatus').textContent=err.message;toast(err.message);}
    finally{$('saveName').disabled=$('nickname').disabled=$('later').disabled=false;}
  };
}
let heartPreview = null, pendingAttempts = [];
function refreshHearts() {
  heartPreview = {...state};
  for (const factor of pendingAttempts) if (rollHeart(heartPreview)) heartPreview.hearts+=factor;
}
function paintHearts() {
  const total = heartPreview?.hearts ?? state.hearts;
  if(state.unlimited){
    $('hearts').textContent=$('skinHearts').textContent='∞';
    $('heartStock').textContent='∞';
    return;
  }
  const display=compact42(total);text4940($('hearts'),display);text4940($('skinHearts'),display);
  text4940($('heartStock'),format(total));
}
function render() {
  text4940($('name28'),state.nickname||'Игрок');
  paintOutfit();
  if(page==='cabin'){mineController4925?.render();industryUI4968?.render();}
  paintMainMine4926();
  paintBalance();
  text4940($('gems'),state.unlimited?'∞':compact42(state.gems));
  text4940($('power'),'+' + money26(tapReward(heartPreview||state,1,pendingTaps.length+(outstanding?.gaps?.length||0),serverTime())));
  text4940($('autoRate'),autoDisplay4970(state));
  paintXP();
  paintHearts();
  paintTool();
  drawSkins();
  for (const key of Object.keys(upgrades)) {
    if(key==="auto")continue;
    const price = upgradePrice(state, key);
    const button = $('buy-' + key);
    if(key==='duo'){
      button.disabled=!!state.levels.duo;
      html4940(button,state.levels.duo?'Куплено':'<img class="heart-icon" src="assets/koin495.svg" alt="коинов"> '+price);
      continue;
    }
    button.disabled = (state.levels[key]||0)>=(upgrades[key].limit??Infinity);
    if(button.disabled){text4940(button,key==='xpBoost4945'?'Максимум · ×4 XP':'Максимум');continue}
    html4940(button,`${rubyIcon} ${format(price)}<small>${key==='tap'?'УР. '+format(state.levels.tap)+' · +'+money26(bonus42(state)):key==='xpBoost4945'?'УР. '+(state.levels[key]||0)+' / 10 · ×'+format(xpMultiplier4945(state)):'УР. '+format(state.levels[key])+(upgrades[key].limit?' / '+upgrades[key].limit:'')}</small>`);
  }
  let total = 0;
  for (const key of caseKeys) {
    limit42($('buy-count-'+key),projectedBalance(),cases[key].cost*100);
    const price = quantity($('buy-count-' + key)) * cases[key].cost;
    const buy = $('case-buy-' + key);
    buy.disabled = chestPurchaseBlocked4924();
    html4940(buy,price ? 'КУПИТЬ · ' + format(price) + ' ' + gold498() : 'Нужно '+format(cases[key].cost)+' '+gold498());
    const stock = state.inventory[key];
    total += stock;
    $('owned-' + key).hidden = stock === 0;
    $('stock-' + key).textContent = 'В наличии: ' + format(stock);
    const openCount = $('open-count-' + key);
    openCount.max = Math.max(1,Math.min(stock,100));
    if (quantity(openCount) > stock) openCount.value = 1;
    $('case-open-' + key).disabled = chestOpeningBlocked4920() || !quantity(openCount) || quantity(openCount) > stock;
    $('case-open-' + key).textContent='Открыть ×'+quantity(openCount);
  }
  const stock = state.skinChests || 0;
  $('buyChest').disabled = chestPurchaseBlocked4924();

  $('chestStock').hidden = !stock;
  $('openChest').disabled = !stock || chestOpeningBlocked4920();
  text4940($('stockLabel'),'В наличии · '+stock);
  const rubyTotal=total;
  const count=state.royalChests||0;
  $('royalStock').hidden=!count;
  text4940($('royalCount'),'В наличии · '+count);
  $('openRoyal').disabled=!count||chestOpeningBlocked4920();
  $('buyRoyal').disabled=chestPurchaseBlocked4924();
  const packs=state.mineCardPacks4960||0;
  $('mineCardStock').hidden=!packs;
  text4940($('mineCardCount'),'В наличии · '+packs);
  $('openMineCard').disabled=!packs||chestOpeningBlocked4920();
  $('buyMineCard').disabled=chestPurchaseBlocked4924();
  total += stock+count+packs+(state.petChests4935||0);
  renderPets4935();
  for(const [suffix,n] of [['Chest',stock],['Royal',count],['MineCard',packs]]){
    const buy=$('buy-count-'+suffix),open=$('open-count-'+suffix);
    const price=suffix==='MineCard'?mineCardPrice4961:chestPrice;
    limit42(buy,heartPreview.hearts,price);
    open.max=Math.max(1,Math.min(n,100));
    if(quantity(open)>Number(open.max))open.value=1;
    html4940($('buy'+suffix),quantity(buy)?'Купить'+(quantity(buy)>1?' ×'+quantity(buy):'')+' · '+format(quantity(buy)*price)+' '+koinIcon:'Нужно '+format(price)+' '+koinIcon);
    $('open'+suffix).textContent='Открыть ×'+quantity(open);
  }
  const available=state.chestBatch4923?total:rubyTotal;
  $('openAll').hidden=!available;$('openAll').disabled=chestOpeningBlocked4920();
  text4940($('openAll'),available>100?'Открыть 100 из '+format(available):'Открыть все ×'+format(available));
  $('lastChest4923').hidden=!lastChest4923;$('lastChest4923').disabled=chestBusy.has('open')||$('modal').open;
  document.querySelectorAll?.('.quantity input').forEach(updateRange);
  $('emptyCases').hidden = total > 0||!!pendingChest4920;
  $('retryPurchase4924').hidden=!pendingPurchase4924;$('retryPurchase4924').disabled=chestBusy.has('buy');
  $('retryChest4920').hidden=!pendingChest4920;$('retryChest4920').disabled=chestBusy.has('open')||$('modal').open||performance.now()<chestUnlock4920;
}
const rapidInputs = [];
let blockedUntil = 0;
let lastInput = -Infinity;
let lastGuardNotice = -Infinity;
const companion = $('companion'), companionLine = $('companionLine');
let voice={}, voiceDay, until=0, priority=0, lastActivity=0, lastSpoken=-Infinity, lastHeart=-Infinity;
let sleeping=false, firstTouch=true, lastFrame=0, waitUntil=0, page='click', layoutDirty=true;
let mainSceneVisible4940=true,yieldFrame4940=-Infinity,yieldState4940=null;
const walker={x:0,y:0,tx:0,ty:0,w:0,h:0,right:0,left:0};
const recent=new Map();
function chooseLine(key, fallback) {
  const options=[...(typeof window!=='undefined'&&window.en44?[]:voice[key]||[]),...fallback];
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
let nextTalk27=0;
function companionMessage(mood,message,duration=3800,now=performance.now(),rank=3){
  if(rank>=3&&lastSpoken!==-Infinity)react27=true;
  if(mood!=='alert'&&(now<(rank>=3?lastSpoken+30000:nextTalk27)||rank<3&&now-lastTap<3500))return;
  if(mood!=='alert'){if(spoken42.has(message))return;spoken42.add(message)}
  nextTalk27=now+(Math.random()<.08?900000:180000+Math.random()*240000);
  duration=Math.max(duration,7200);
  companion.dataset.mood=mood;
  const name=state.nickname;
  companionLine.textContent=name && !message.startsWith(name+',') && message.length<60 ?
    name+', '+message[0].toLowerCase()+message.slice(1) : message;
  if(log26.at(-1)?.text!==companionLine.textContent)record26(companionLine.textContent);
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
  if(state.unlimited)return;
  if(total%chestPrice===0) say('ready',['Сундук сокровищ уже по карману!'],'excited',4);
  else if(now-lastHeart>15000){
    lastHeart=now;
    say('heart',['Поймал коин!','Вот и золотая искра.'],'happy',1,
      total<chestPrice?'До сундука ещё '+(chestPrice-total)+'.':'Коинов уже '+format(total)+'.');
  }
}
// Navigation resets temporary UI only, never balances, inventory or pending transactions.
function resetTabView4967(tab){
  if(tab===page)return;
  const shell=$('gameShell');
  for(const detail of shell.querySelectorAll('details[open]'))detail.open=false;
  for(const input of shell.querySelectorAll('#cases .quantity input, #owned .quantity input'))input.value=input.defaultValue||'1';
  // Close the uncommitted room preview and catalog when leaving IIWII.
  // An in-flight purchase or drag keeps its own completion path.
  if(page==='cabin'&&tab!=='cabin'&&!busy31&&!drag33&&catalog31!=='paint'&&(catalog31||confirm31))showCatalog('');
  $('fold27').hidden=true;
}
function visit(tab){
  resetTabView4967(tab);
  if(tab!=='leaders4915')stopMineProfile4956();
  lastSkinTap=null;
  if(tab!=='click')stopScene4918();
  page=tab; layoutDirty=true; glow28.layout=glow28.dirty=true; awake(performance.now());
  const total=heartPreview.hearts, owned=(state.skinChests||0)+(state.royalChests||0)+(state.mineCardPacks4960||0);
  const extra=Object.values(state.extras||{}).reduce((a,b)=>a+b,0);
  const stock=Object.values(state.inventory).reduce((a,b)=>a+b,0);
  const cheap=Object.keys(upgrades).filter(k=>k!=="duo"&&k!=="auto"&&(k!=="magnet"||state.levels.magnet<10)).sort((a,b)=>upgradePrice(state,a)-upgradePrice(state,b))[0];
  const missing=upgradePrice(state,cheap)-state.gems;
  const tips={
    cases:state.unlimited?'Коины ∞':total<chestPrice?'До сундука обликов осталось коинов: '+(chestPrice-total)+'.':'Хватит на сундуки обликов: '+Math.floor(total/chestPrice)+'.',
    owned:owned?'Сундуки обликов ждут отдельно. Их у нас '+owned+'.':stock?'Я насчитал сундуков: '+stock+'.':'Всё открыто. Даже крошек не осталось.',
    skins:extra?'Лишних копий: '+extra+'. Первую я берегу.':'Сейчас на монете «'+skins[state.activeSkin].name+'».',
    market:'Маркет работает за целые коины. Комиссия 20% с округлением до целого.',
    shop:state.unlimited?'Рубины ∞':missing>0?'До ближайшего улучшения не хватает рубинов: '+format(missing)+'.':'Рубинов хватит на «'+upgrades[cheap].name+'».'
  };
  if(tips[tab]) companionMessage('calm',tips[tab],4300,performance.now(),2);
  else {until=0;companionLine.textContent='';}
}
function outcome(type,result,key){
  priority=0; // A completed action supersedes a previous reward.
  awake(performance.now());
  if(type==='buySkinChest') say('bought',['Слышу, как щёлкнул замок.','Внутри что-то блестит.'],'happy',3,'Сундук в «Моих сундуках».');
  if(type==='openSkinChest'&&result.id){
    const s=skins[result.id], rare=s.tier.weight<=25;
    say(result.duplicate?'duplicate':rare?'rare':'chest',result.duplicate?['Узнаю этот узор!']:rare?['У меня антенна искрит!']:['Смотрю на новый узор.'],'excited',4,
      '«'+s.name+'»'+(result.duplicate?' · ещё одна копия.':' · '+s.tier.label+'.'));
  }
  if(type==='upgrade') say('upgrade',['Гудит, как новый!','Механизм заработал.'],'happy',3,'«'+upgrades[key].name+'» · ур. '+state.levels[key]+'.');

  if(type==='openCases') say('chest',['Рубины уже в наших руках!'],'excited',3,'+'+format(result.gems)+' рубинов.');
  if(type==='skin') say('skin',['Подходит к моей подсветке!'],'happy',3,'«'+result.name+'».');
}
function measureWalk(){
  const rail=companion.getBoundingClientRect(),w=walker,robot=$('walker');
  w.w=Math.max(0,rail.width-92);w.h=w.left=w.right=0;
  w.x=Math.max(0,Math.min(w.x,w.w));w.y=w.ty=0;w.tx=w.x;
  robot.style.transform='translateX('+Math.round(w.x)+'px)';
  layoutDirty=false;waitUntil=0;
}
function stopScene4918(){
  const body=$('walker').querySelector('.robotBody'),canvas=$('act27');
  scene27=null;body.style.rotate='';body.style.translate='';body.style.scale='';
  canvas.getContext?.('2d')?.clearRect(0,0,canvas.width,canvas.height);
  companion.dataset.mining='off';companion.dataset.rest='off';mining=false;
  again27=performance.now()+5000;
}
// 40 prop routines, each performed with five timed movement scores.
const groups27=['game','game','game','game','game','film','film','film','film','dance','dance','dance','dance','nap','nap','nap','study','study','study','study','dig','dig','dig','dig','odd','odd','odd','odd','odd','odd','react','react','react','react','react','food','food','food','sport','sport','dig','dig','study','odd','reaction','dance','odd','sport','study','nap'];
const acts27=groups27.flatMap((group,prop)=>Array.from({length:5},(_,score)=>({group,prop,score})));
let scene27,first27=true,frame27=0,again27=0,react27=false;
function play27(now){
  if(reduceMotion.matches||page!=='click')return false;
  const canvas=$('act27'),robot=$('walker'),body=robot.querySelector('.robotBody');
  if(!canvas.getContext)return false;
  if(!scene27){
    if(now<again27)return false;
    const rare=Math.random()<.01;
    const options=acts27.filter(a=>rare?a.prop===29:react27?a.group==='react':a.prop!==29&&a.group!=='react');
    scene27={...(first27?acts27[0]:options[Math.floor(Math.random()*options.length)]),start:now};first27=false;
    react27=false;companion.dataset.moving='no';companion.dataset.mining='off';mining=false;
    walker.x=Math.max(0,Math.min(walker.w,walker.w<90?walker.w/2:Math.max(40,Math.min(walker.w-40,walker.x))));
    robot.style.transform='translateX('+Math.round(walker.x)+'px)';
  }
  if(now-frame27<66)return true;
  frame27=now;
  const {prop:p,score:s,start,group}=scene27,t=(now-start)/1000;
  const ctx=canvas.getContext('2d');ctx.clearRect(0,0,80,44);
  if(t>6+s*.7){
    scene27=null;again27=now+3500+Math.random()*9000;
    body.style.rotate='';body.style.translate='';body.style.scale='';
    layoutDirty=true;companion.dataset.mood='idle';return false;
  }
  const wave=Math.sin(t*(3+s*.5)),hop=Math.abs(wave),beat=Math.floor(t*4),x=59,y=30;
  const dx=[0,Math.round(wave*6),0,Math.round(wave*4),0][s];
  const dy=[-Math.round(hop*3),0,-Math.round(hop*10),-Math.round(hop*4),0][s];
  let angle=[0,wave*9,wave*4,-wave*11,Math.sin(t*2)*3][s];
  const scale=s===4?1+wave*.09:1;
  companion.dataset.mood=group==='nap'?'sleep':['happy','alert','excited','calm','idle'][s];
  const ink='#261331',gold='#ffc251',blue='#6bf5ec',pink='#ff7391',cream='#fff3ca',lilac='#c590ff';
  function box(a,b,w,h,c=gold){ctx.fillStyle=c;ctx.fillRect(Math.round(a),Math.round(b),w,h)}
  function ball(a,b,c=gold){box(a-2,b-1,5,3,c);box(a-1,b-2,3,5,c);box(a-1,b-1,1,1,cream)}
  function text(a,b,str,c=cream){ctx.font='bold 9px monospace';ctx.fillStyle=c;ctx.fillText(str,a,b)}
  function screen(){
    box(49,21,21,15,lilac);box(50,22,19,12,ink);box(58,36,3,2);box(54,38,11,1);
  }
  if(p<9)screen();
  switch(p){
    case 0:box(51,y+wave*3-3,1,5);box(67,25-wave*2,1,5);ball(59+wave*5,28-hop*3,blue);break;
    case 1:for(let i=0;i<5;i++)box(52+i*3,23+(beat+i)%9,3,2,i%2?pink:blue);break;
    case 2:box(51,31,17,1);ball(55,28-5*hop);box(66-beat%14,28,2,3,pink);break;
    case 3:for(let i=0;i<6;i++)ball(53+(beat+i)%13,27+Math.sin(t+i*.4)*3,blue);break;
    case 4:box(52+beat%11,26,5,3,pink);box(51,30,16,1);box(64-beat%11,31,4,2,blue);break;
    case 5:box(51,23,17,9,blue);ball(54+beat%12,26);box(51,29,17,3,'#359753');break;
    case 6:for(let i=0;i<5;i++)box(52+i*3,25+(beat+i)%5,2,4,pink);break;
    case 7:ball(60+wave*4,27,cream);box(52,31,16,2,blue);box(34,10,10,8,pink);ball(39,10,cream);break;
    case 8:box(52,28,15,4,blue);box(56+wave*3,26,6,3,cream);box(58+wave*3,23,1,4);break;
    case 9:case 10:case 11:case 12:
      for(let i=0;i<6;i++){const h=2+Math.round(9*Math.abs(Math.sin(t*(p-7)+i)));box((i<3?14:42)+i*4,39-h,3,h,[pink,blue,gold,lilac][(p+i)%4])}
      text(19+wave*6,20-hop*8,['♪','♫','✦','♬'][p-9]);angle=wave*10;break;
    case 13:case 14:case 15:
      box(29,12,22,7,[blue,pink,lilac][p-13]);text(51,21-(beat%15),['zZ','...','Z'][p-13]);
      if(p===14)ball(58,10+wave*3);if(p===15)box(31,0,15,3,cream);break;
    case 16:ball(55,31,blue);box(57,33,2,5);ball(55+wave*6,28);break;
    case 17:box(48,24,13,4,blue);box(61,22+wave*2,3,8);box(54,28,2,10);break;
    case 18:box(47,27,18,9,cream);box(55+wave*5,26,2,11,ink);break;
    case 19:box(51,26,16,11,gold);box(52,27,14,9,ink);text(55,35,String(beat%10),blue);break;
    case 20:case 21:case 22:case 23:
      for(let i=0;i<=p-19;i++)ball(51+i*4,37-(i%2)*3,[gold,blue,lilac,pink][p-20]);
      box(49,24+hop*8,11,2);box(58,21+hop*8,3,7,cream);if(hop>.8)text(62,29,'+',gold);break;
    case 24:box(28,1+hop*6,24,7,lilac);box(27,7+hop*6,26,2,cream);break;
    case 25:box(26,16-hop*6,28,7,'#b56c32');box(36,16-hop*6,6,7,cream);break;
    case 26:for(let i=0;i<beat%6;i++)ball(56+i*wave,36-i*4,pink);break;
    case 27:box(47,20,16,1);box(62,21,1,12);ball(62,34-hop*5);break;
    case 28:box(54,31,12,7);box(54,27,2,5);box(64,27,2,5);box(56,33,2,2,ink);box(62,33,2,2,ink);box(66,33-wave*3,4,2);break;
    case 29:for(let i=0;i<12;i++)ball(40+Math.cos(t+i)*28,22+Math.sin(t+i)*16,[pink,blue,gold][i%3]);angle=t*180;break;
    case 30:case 31:case 32:case 33:case 34:
      text(53,30-hop*12,['!','?','+1','!!','XP'][p-30],[cream,blue,gold,pink,lilac][p-30]);break;
    case 35:ball(49,30-hop*5,pink);box(49,26-hop*5,2,2,blue);break;
    case 36:box(47,27-hop*3,7,7,cream);text(48,25-hop*3,'~');break;
    case 37:box(49,28,3,6);ball(50,26-hop*2,lilac);ball(50,23-hop*2,pink);break;
    case 38:box(24,13-hop*9,32,2,cream);for(const a of [21,55])box(a,10-hop*9,4,9,blue);break;
    case 39:ball(58+wave*8,36-hop*17,pink);box(49,39,20,1,cream);break;
    case 40:box(47,30,23,7,'#7c4a39');for(let i=0;i<3;i++)ball(51+i*7,27-hop*3,[gold,blue,lilac][i]);break;
    case 41:box(54,24,10,14,'#54344f');box(56,27,6,8,gold);box(58,23,2,5,cream);for(let i=0;i<4;i++)ball(60+Math.cos(t+i)*8,26+Math.sin(t+i)*6,gold);break;
    case 42:box(47,24,22,14,ink);box(49,26,18,1,blue);for(let i=0;i<3;i++)box(50,29+i*3,5+(beat+i)%12,1,lilac);break;
    case 43:for(let i=0;i<5;i++)ball(44+i*6,27-hop*10-Math.abs(Math.sin(t+i))*5,[pink,blue,gold][i%3]);break;
    case 44:text(48,21-hop*8,'★',gold);for(let i=0;i<6;i++)ball(38+Math.cos(t+i)*19,22+Math.sin(t+i)*12,i%2?blue:gold);break;
    case 45:for(let i=0;i<6;i++)box(48+i*4,37-Math.abs(Math.sin(t*4+i))*15,2,4,[gold,lilac,pink][i%3]);angle=wave*14;break;
    case 46:box(49,27,17,10,blue);box(51,29,13,6,ink);ball(57+wave*4,31,gold);box(53,23,8,4,cream);break;
    case 47:ball(58+wave*8,25-hop*9,pink);box(47,38,24,2,blue);for(let i=0;i<3;i++)box(46+i*8,35,2,3,gold);break;
    case 48:box(49,24,18,14,'#9e6e48');box(51,26,14,10,cream);box(53,28,8,1,ink);box(53,31,5+(beat%4),1,ink);break;
    case 49:box(27,12,23,5,lilac);for(let i=0;i<3;i++)text(52+i*4,25-(beat+i*4)%16,'z',blue);break;
  }
  // Animate the inner body, not the translated walking anchor. Rotating the
  // outer walker also rotates its horizontal travel and makes it sink at the edge.
  const pose=groundPose4919(dx,dy,angle,scale);
  body.style.translate=pose.translate;body.style.rotate=pose.rotate;body.style.scale=pose.scale;
  return true;
}

// Lift tilted poses just enough to keep their feet (or costume during a flip)
// above the walkway, independently of horizontal position and screen size.
function groundPose4919(dx,dy,angle,scale){
  const a=angle*Math.PI/180;
  const lift=Math.ceil(Math.max(0,(Math.abs(Math.sin(a))*18+Math.max(0,-Math.cos(a))*48)*scale-1e-8));
  return {translate:dx+'px '+(Math.min(0,dy)-lift)+'px',rotate:angle+'deg',scale:String(scale)};
}

function updateCompanion(now){
  if(!signedIn || document.hidden) return;
  if(page==='click'&&layoutDirty) measureWalk();
  const w=walker, dt=Math.min(65,now-lastFrame); lastFrame=now;
  if(now>until && companionLine.textContent && !$('modal').open){
    companionLine.textContent=''; companion.dataset.mood=sleeping?'sleep':'idle';
  }
  if(page!=='click'||!mainSceneVisible4940)return;
  if(state.mine4925&&companion.style.setProperty){
    if(now-(walker.frame4929??-1000)<(reduceMotion.matches?1000:30))return;
    walker.frame4929=now;
    const paused=state.oreEconomy4970&&orePaused4970(state.industry4968,state.mine4925);
    const pose=mineMotion4929(now,reduceMotion.matches||paused,state.mine4925.depth),robot=$('walker');
    walker.x=walker.tx=Math.max(0,Math.min(walker.w,(walker.w+92)*pose.x-43));walker.y=walker.ty=0;
    robot.style.transform='translateX('+walker.x.toFixed(2)+'px)';
    mainMineLife4930??=createMineLife4930($('mineMainLife4930'),.70,true);
    mainMineLife4930.paint(now,state.mine4925,(walker.x+43)/(walker.w+92),pose,reduceMotion.matches,mineSpec4925('depth',state.mine4925.depth).hue,mineSpec4925('pick',state.mine4925.pick).hue,equippedPet4935(state));
    // Only the synchronized mine choreography controls the active miner.
    if(scene27)stopScene4918();
    const mood=companionLine.textContent&&now<until?companion.dataset.mood:pose.mood;
    paintElfCanvas4950($('mainElf4950'),state.mine4925.robot,state.mine4925.pick,{...pose,mood},reduceMotion.matches?0:now);
    if(pose.mode==='mine'&&(yieldState4940!==state||now-yieldFrame4940>=1000)){yieldFrame4940=now;yieldState4940=state;text4940($('yield'),state.oreEconomy4970?(window.en44?'Ore':'Руда'):'+'+income42(state));}
    return;
  }
  if(now>=nextTalk27&&now-lastTap>3500)say('idle',['Как тихо в шахте.','Интересно, что в следующем сундуке?','Проверяю рельсы.'],'calm');
  if(scene27&&play27(now))return;
  if(now>=again27&&now-lastActivity>1800&&((now-lastActivity)%30000)>19500&&play27(now))return;
  if(mineIdle(now)||play27(now))return;
  if(!sleeping && now-lastActivity>39000){
    sleeping=true;
    say('idle',['Свернусь на минутку.','Ставлю антенну на зарядку.'],'sleep',1,
      (state.mine4925||state.levels.auto)?'Я добываю '+income42(state)+' в секунду.':'');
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
      companionMessage('alert', 'Слишком ровный или быстрый поток нажатий. Сделай короткую паузу.', 1900, now);
    }
    return false;
  }
  return gap >= 48;
}

const doubles=[];
function mine(event, factor=1) {
  const now = performance.now();
  if (!signedIn || page!=='click' || developerMode4920 || pendingTaps.length >= 1300 || !acceptClick(event, now)) return;
  // Read geometry before updating balances/XP to avoid a forced synchronous layout.
  const area = $('coinArea').getBoundingClientRect();
  awake(now);
  const gap = now - lastTap;
  const protect=gap>comboWindow(state)&&gap<=5000&&combo>=6&&perks498(state.activeSkin).myth&&serverTime()>=(heartPreview.guard498||0);
  if(protect)heartPreview.guard498=serverTime()+60000;
  combo = protect||gap <= comboWindow(state) ? combo + 1 : 1;
  lastTap = now;
  if(firstTouch){firstTouch=false;say('first',['Вот он, первый звон!','Я поймал этот звук.']);}
  if(comboMilestone4939(combo)){
    say(combo===COMBO_2_4942?'max':'streak',['Антенна в такт!','Слышу ровный ритм.'],'excited',2,'Токины ×'+comboMultiplier(combo).toLocaleString('ru-RU')+'.');
  }
  if(factor===2)doubles.push(pendingTaps.length);
  pendingTaps.push(Math.min(5001, Math.round(gap)));
  paintXP(true);
  const used=pendingTaps.length-1+(outstanding?.gaps?.length||0);
  const amount = factor*tapReward(heartPreview,combo,used,serverTime(),heartPreview);
  advance498(heartPreview,serverTime());

  if (combo >= 6) pendingAttempts.push(factor);
  const won = combo >= 6 && rollHeart(heartPreview);
  if (won) {
    heartPreview.hearts+=factor;
    heartReaction(now);
    paintHearts();
  }
  pendingCoins += amount;
  paintBalance();
  saveQueue();
  scheduleTaps();
  const particle = document.createElement('div');
  particle.className = 'pop';
  particle.textContent = '+' + money26(amount);
  if (won) {
    particle.className += ' with-heart';
    particle.innerHTML += ' <span class="heart-pop">+'+factor+' <img class="heart-icon" src="assets/koin495.svg" alt="коин"></span>';
  }
  const x = event.detail ? event.clientX - area.left : area.width / 2;
  const y = event.detail ? event.clientY - area.top : area.height / 2;
  particle.style.left = Math.max(0, Math.min(x, area.width - (won ? 146 : 68))) + 'px';
  particle.style.top = Math.max(won ? 46 : 0, Math.min(y, area.height - 30)) + 'px';
  $('particles').appendChild(particle);
  setTimeout(() => particle.remove(), 900);
  pressCoin(Math.max(-1, Math.min(1, 2 * x / Math.max(1, area.width) - 1)));
  if(comboMilestone4939(combo)){try{celebrateCombo4939(combo,now)}catch{stopComboFx4939();$('comboFx4939').hidden=true}}
}
function receipt(button,n){
  if(button.closest('.special')){
    button.querySelector('.receipt29')?.remove();
    const badge=document.createElement('span');
    badge.className='receipt29';
    badge.textContent='Куплено ×'+n;
    button.append(badge);
    setTimeout(()=>badge.remove(),1050);
    return;
  }
  const rect=button.getBoundingClientRect();
  if(!rect.width)return;
  const note=document.createElement('span');
  note.className='receipt29';note.textContent='Куплено ×'+n;
  note.style.left=Math.max(54,Math.min(innerWidth-54,rect.left+rect.width/2))+'px';
  note.style.top=Math.max(12,rect.top-14)+'px';
  document.body.append(note);setTimeout(()=>note.remove(),1050);
}
function buyUpgrade(key,count=1) {
  if(key==='xpBoost4945'&&!state.progress4945)return toast('Обнови игру и повтори действие.');
  const missing=upgradePrice(state,key)-(key==='duo'?heartPreview.hearts:state.gems);
  if(!state.unlimited&&missing>0)return toast('Недостаточно '+(key==='duo'?'коинов':'рубинов')+'. Не хватает '+format(missing));
  return runAction('upgrade', { key,count }); }
function buyCases(key) {
  return purchaseChest4924({type:'buyCases',key,count:quantity($('buy-count-'+key))});
}
function openCases(counts) { return openChest4920({type:'openCases',counts}); }
const chestBusy = new Set();
let pendingChest4920=null,chestUnlock4920=0,chestUnlockTimer4920,lastChest4923=null;
const chestOpenTypes4920=new Set(['openCases','openSkinChest','openRoyalChest','openMineCardChest','openBatch4923']);
const chestPendingKey4920=()=> 'goldrush_open4920_'+currentPlayerId+'_'+(state.resetEpoch4918||0);
function saveChest4920(packet){
 pendingChest4920=packet;
 try{if(packet)localStorage.setItem(chestPendingKey4920(),JSON.stringify({at:Date.now(),packet}));else localStorage.removeItem(chestPendingKey4920())}catch{}
}
function restoreChest4920(){
 try{const saved=JSON.parse(localStorage.getItem(chestPendingKey4920()));if(saved&&Date.now()-saved.at<47*3600000&&chestOpenTypes4920.has(saved.packet?.type)&&saved.packet.requestId)pendingChest4920=saved.packet;else localStorage.removeItem(chestPendingKey4920())}catch{}
}
const lastChestKey4923=()=>chestPendingKey4920()+'_last';
function rememberChest4923(type,result){
 // Only a real server receipt is saved, scoped to the current account and reset epoch.
 lastChest4923={type,result};
 try{localStorage.setItem(lastChestKey4923(),JSON.stringify(lastChest4923))}catch{}
}
function restoreLastChest4923(){
 lastChest4923=null;
 try{const item=JSON.parse(localStorage.getItem(lastChestKey4923()));if(item&&chestOpenTypes4920.has(item.type)&&item.result&&(!item.result.drops||Array.isArray(item.result.drops)&&item.result.drops.length<=100))lastChest4923=item}catch{}
}
function allChestCounts4923(s,includeSpecial=true){
 const stocks={...(includeSpecial?{treasure:s.skinChests||0,royal:s.royalChests||0,minecards:s.mineCardPacks4960||0,pet:s.petChests4935||0}:{}),...s.inventory};
 const counts={};let remaining=100;
 for(const [kind,n] of Object.entries(stocks)){const take=Math.min(remaining,Math.max(0,Math.floor(n)||0));if(take){counts[kind]=take;remaining-=take}if(!remaining)break}
 return counts;
}
function chestOpeningBlocked4920(){return chestBusy.has('open')||!!pendingChest4920||$('modal').open||performance.now()<chestUnlock4920}
function resetOpenCounts4920(){for(const key of [...caseKeys,'Chest','Royal','MineCard'])$('open-count-'+key).value=1}
function delayChest4920(){
 chestUnlock4920=performance.now()+600;clearTimeout(chestUnlockTimer4920);
 chestUnlockTimer4920=setTimeout(()=>{if(signedIn)render()},620);
}
async function openChest4920(details,retry=false){
 if(!signedIn||chestBusy.has('open')||$('modal').open||performance.now()<chestUnlock4920||(!retry&&pendingChest4920))return;
 if(retry&&!pendingChest4920)return;
 const revisionAtTap=state.chestOpenRev4920||0,epochAtTap=state.resetEpoch4918||0;
 const total=retry?0:details.counts?Object.values(details.counts).reduce((n,v)=>n+v,0):details.count;
 if(!retry&&(!Number.isSafeInteger(total)||total<1||total>100))return;
 if(!retry&&total>1&&!confirm('Открыть '+total+' сундуков за одну операцию?'))return;
 chestBusy.add('open');resetOpenCounts4920();render();
 try{
   await enqueue(async()=>{
     await flushTaps();if(!signedIn)return;
     const packet=pendingChest4920||{...details,openRevision4920:revisionAtTap,resetEpoch4918:epochAtTap,requestId:crypto.randomUUID()};
     if(!pendingChest4920)saveChest4920(packet);
     const result=await send(packet);
     saveChest4920(null);
     if(result.drops?.length>0||result.kind||result.id||result.koins||packet.count>1||result.total>1)rememberChest4923(packet.type,result);
     if(packet.type==='openBatch4923')showBatchReward4923(result);
     else if(packet.type==='openCases'){outcome('openCases',result);showReward(result)}
     else showSkinReward4920(result);
   });
 }catch(error){
   if(error.status&&error.status<500){saveChest4920(null);if(error.status===409){try{await enqueue(()=>send({type:'sync'}))}catch{}}}
   else if(pendingChest4920)toast('Ответ не получен. Нажми «Проверить предыдущее открытие» — повторного списания не будет.');
   if(!pendingChest4920)report(error);
 }finally{chestBusy.delete('open');delayChest4920();render()}
}
function lootMarkup33(drops,tokenSkin="luck"){
 return drops.map((drop,i)=>{
   const {id,koins=0,gems=0,bonus=0,kind}=drop,skin=Object.hasOwn(skins,id)?skins[id]:null,chest=Object.hasOwn(cases,kind)?cases[kind]:null;
   const amount=(n,src,alt)=>'<span><img loading="lazy" decoding="async" src="assets/'+src+'" alt="'+alt+'">+'+Number(n)+'</span>';
   const num='<b class="dropNo4923">#'+(i+1)+'</b>';
   if(drop.kind==='pet'&&Object.hasOwn(pets4935,drop.pet)){
     const pet=pets4935[drop.pet],tier=petTiers4935[pet.tier];
     return '<figure style="--rim:'+tier.color+'">'+num+'<canvas class="dropPet4935" width="52" height="36" data-pet-drop="'+pet.key+'" aria-hidden="true"></canvas><figcaption><strong>'+pet.name+'</strong><small>'+tier.name+'</small><small>'+(drop.duplicate?'Повторка · +'+Number(drop.refund)+' рубинов':'Новый питомец')+'</small></figcaption></figure>';
   }
   if(skin)return '<figure style="--rim:'+skin.tier.color+'">'+num+'<img class="dropArt4923" loading="lazy" decoding="async" src="assets/'+skin.image+'.png" alt=""><figcaption><strong>'+skin.name+'</strong><small>'+skin.tier.label+'</small></figcaption></figure>';
   if(chest)return '<figure style="--rim:#ff9da8">'+num+'<img class="dropArt4923" loading="lazy" decoding="async" src="assets/'+chest.image+'" alt=""><figcaption><strong>'+chest.name+'</strong><div class="dropAmounts4923">'+amount(gems,'ruby.webp','Рубины')+(bonus?amount(bonus,(Object.hasOwn(skins,tokenSkin)?skins[tokenSkin]:skins.luck).image+'.png','Токины'):'')+(koins?amount(koins,'koin495.svg','Коины'):'')+'</div></figcaption></figure>';
   return '<figure style="--rim:#ffd581">'+num+'<img class="dropArt4923" loading="lazy" decoding="async" src="assets/koin495.svg" alt=""><figcaption><strong>+'+Number(koins)+'</strong><small>Коины</small></figcaption></figure>';
 }).join('');
}
function showBatchReward4923(result){
 const drops=result.drops||[],modal=$('modal');
 if(modal.open)return;
 $('loot33').hidden=false;$('rewardIcon').hidden=true;$('royalOpen').hidden=true;$('wear29').hidden=true;
 modal.classList.remove('reveal26','hidden');modal.dataset.batch4923='yes';
 $('rewardTitle').textContent='Открыто · '+format(drops.length);
 const skinsWon=drops.filter(d=>d.id).length;
 $('rewardText').innerHTML=[skinsWon?'Скины · '+format(skinsWon):'',drops.some(d=>d.kind==='pet')?'Питомцы · '+format(drops.filter(d=>d.kind==='pet').length):'',result.gems?'+'+format(result.gems)+' '+rubyIcon:'',result.bonus?'+'+format(result.bonus)+' '+gold498():'',result.koins?'+'+format(result.koins)+' '+koinIcon:''].filter(Boolean).join(' · ');
 $('loot33').innerHTML=lootMarkup33(drops,state.activeSkin);
 for(const c of $('loot33').querySelectorAll('[data-pet-drop]'))drawPet4935(c.getContext('2d'),c.dataset.petDrop,5);
 modal.showModal();$('loot33').scrollTop=0;$('closeModal').focus({preventScroll:true});
}
// Persist the exact purchase command, not a second purchase, if the response was lost.
let pendingPurchase4924=null,purchaseUnlock4924=0,purchaseTimer4924;
const purchaseTypes4924=new Set(['buyCases','buySkinChest','buyRoyalChest','buyMineCardChest','buyPetChest4935']);
const purchaseKey4924=()=> 'goldrush_purchase4924_'+currentPlayerId+'_'+(state.resetEpoch4918||0);
function savePurchase4924(packet){
 pendingPurchase4924=packet;
 try{if(packet)localStorage.setItem(purchaseKey4924(),JSON.stringify({at:Date.now(),packet}));else localStorage.removeItem(purchaseKey4924())}catch{}
}
function restorePurchase4924(){
 pendingPurchase4924=null;
 try{const saved=JSON.parse(localStorage.getItem(purchaseKey4924()));
  if(saved&&Date.now()-saved.at<47*3600000&&purchaseTypes4924.has(saved.packet?.type)&&saved.packet.requestId)pendingPurchase4924=saved.packet;
  else localStorage.removeItem(purchaseKey4924());
 }catch{}
}
function chestPurchaseBlocked4924(){return chestBusy.has('buy')||!!pendingPurchase4924||performance.now()<purchaseUnlock4924}
function purchaseButton4924(packet){
 return $(packet.type==='buyCases'?'case-buy-'+packet.key:packet.type==='buyRoyalChest'?'buyRoyal':packet.type==='buyMineCardChest'?'buyMineCard':packet.type==='buyPetChest4935'?(page==='pets4935'?'buyPet4935':'buyPetCase4935'):'buyChest');
}
async function purchaseChest4924(details,retry=false){
 if(!signedIn||chestBusy.has('buy')||(!retry&&chestPurchaseBlocked4924())||(retry&&!pendingPurchase4924))return;
 const packetAtTap=retry?pendingPurchase4924:details;
 if(!purchaseTypes4924.has(packetAtTap.type)||packetAtTap.type==='buyCases'&&!Object.hasOwn(cases,packetAtTap.key))return;
 if(!retry){
  const unit=details.type==='buyCases'?cases[details.key].cost*100:details.type==='buyPetChest4935'?PET_PRICE4935:details.type==='buyMineCardChest'?mineCardPrice4961:chestPrice;
  const balance=details.type==='buyCases'?projectedBalance():details.type==='buyPetChest4935'?state.gems:heartPreview.hearts;
  const n=details.count;
  if(!Number.isSafeInteger(n)||n<0||n>100)return;
  const missing=Math.max(1,n)*unit-balance;
  if(!state.unlimited&&missing>0)return toast('Недостаточно '+(details.type==='buyCases'?'токинов':details.type==='buyPetChest4935'?'рубинов':'коинов')+'. Не хватает '+(details.type==='buyCases'?money26(missing):format(missing)));
  if(!n)return;
 }
 const epochAtTap=state.resetEpoch4918||0,revisionAtTap=state.chestPurchaseRev4924||0;
 chestBusy.add('buy');render();
 try{
  await enqueue(async()=>{
   await flushTaps();if(!signedIn)return;
   if((state.resetEpoch4918||0)!==epochAtTap)return;
   if(retry&&!pendingPurchase4924)return;
   const packet=pendingPurchase4924||{...details,resetEpoch4918:epochAtTap,requestId:crypto.randomUUID(),...(state.chestPurchase4924?{purchaseRevision4924:revisionAtTap}:{})};
   if(!pendingPurchase4924)savePurchase4924(packet);
   const result=await send(packet);
   savePurchase4924(null);
   if(packet.type==='buySkinChest')outcome(packet.type,result);
   receipt(purchaseButton4924(packet),result.count);
  });
 }catch(error){
  if(error.status&&error.status<500&&error.status!==401){
    savePurchase4924(null);
    if(error.status===409){try{await enqueue(()=>send({type:'sync'}))}catch{}}
  }
  if(error.status===401||!pendingPurchase4924)report(error);
  else toast('Ответ не получен. Проверь предыдущую покупку — повторного списания не будет.');
 }finally{
  chestBusy.delete('buy');purchaseUnlock4924=performance.now()+650;
  clearTimeout(purchaseTimer4924);purchaseTimer4924=setTimeout(()=>{if(signedIn)render()},670);render();
 }
}
function range32(mode,id,name){
  const label=mode==='buy'?'Купить':'Открыть',max=100;
  const title=label+' · '+name;
  return '<div class="quantity"><div class="step32"><button type="button" aria-label="Уменьшить · '+title+'" data-delta="-1">−</button><output>1</output><button type="button" aria-label="Увеличить · '+title+'" data-delta="1">+</button>'+'<button type="button" class="max4923" data-max4923>Макс.</button>'+'</div><input type="range" aria-label="'+title+'" id="'+mode+'-count-'+id+'" min="1" max="'+max+'" step="1" value="1"></div>';
}
function updateRange(el){
  const step=el.previousElementSibling;
  text4940(step.querySelector('output'),el.value);
  step.firstElementChild.disabled=el.disabled||+el.value<=1;
  const capped=el.disabled||+el.value>=Math.min(+el.max,+(el.dataset.limit??Infinity));
  step.querySelector('[data-delta="1"]').disabled=capped;
  const max=step.querySelector('[data-max4923]');if(max)max.disabled=capped;
  el.style.setProperty('--fill',((el.value-el.min)/Math.max(1,el.max-el.min)*100)+'%');
}
async function chestAction(type) {
  const suffix=type.includes('MineCard')?'MineCard':type.includes('Royal')?'Royal':'Chest';
  const count=quantity($(type.startsWith('buy')?'buy-count-'+suffix:'open-count-'+suffix));
  if(type.startsWith('open'))return openChest4920({type,count});
  return purchaseChest4924({type,count});
}
function showSkinReward4920(result){
      if(result.drops){showBatchReward4923(result);outcome('openSkinChest',result);return}
      delete $('modal').dataset.batch4923;
      $('loot33').hidden=!result.drops;
      $('rewardIcon').hidden=!!result.drops;
      const skin = skins[result.id];
      const mining=skin?.mineCard||result.kind==='minecards';
      $('royalOpen').src=mining?'assets/minecards/'+(reduceMotion.matches?'pack.png':'pack.webp'):'assets/royal/chest1.webp';
      $('royalOpen').hidden=!skin?.card&&!mining;
      if(!skin){
        $('rewardIcon').src='assets/koin495.svg';
        $('rewardTitle').textContent='Коины';
        $('rewardText').textContent='';
        $('modal').style.setProperty('--shine','#ffd581');
      }else{
      $('rewardIcon').src=skinSource(skin,'glow');
      $('rewardTitle').textContent=skin.name;
      $('rewardText').textContent=skin.tier.label+' · '+(result.duplicate?'Ещё один экземпляр для маркета.':'Добавлен в коллекцию.');
      $('modal').style.setProperty('--shine',skin.tier.color);
      }
      $('wear29').hidden=true;
      $('modal').classList.add('reveal26');
      $('modal').classList.remove('hidden');
      $('modal').showModal();
      $('wear29').hidden=!skin||state.activeSkin===result.id;
      $('wear29').onclick=()=>{$('modal').close();runAction('skin',{key:result.id,equipOnly:true})};
      if(result.drops){
        $('royalOpen').hidden=true;
        $('rewardTitle').textContent='Открыто · '+result.drops.length;
        $('rewardText').textContent='Скины · '+result.drops.filter(d=>d.id).length;
        $('loot33').innerHTML=lootMarkup33(result.drops,state.activeSkin);
        $('wear29').hidden=true;
      }
      if(result.koins)$('rewardText').insertAdjacentHTML('beforeend',extra497(result.koins));
      $('closeModal').focus();
      outcome('openSkinChest',result);
 
}
function showReward(result) {
  if(result.drops){showBatchReward4923(result);return}
  const {total,gems,bonus,koins}=result;delete $('modal').dataset.batch4923;
  $('loot33').hidden=true;$('rewardIcon').hidden=false;
  $('wear29').hidden=true;
  $('royalOpen').hidden=true;
  $('modal').classList.remove('reveal26');
  $('rewardIcon').src='assets/ruby.webp';
  $('rewardTitle').textContent='Награда';
  $('rewardText').innerHTML = 'Открыто: ' + format(total) + ' · +' + format(gems) + ' ' + rubyIcon + (bonus ? ' и +' + format(bonus) + ' ' + gold498() : '')+extra497(koins);
  $('modal').classList.remove('hidden');
  $('modal').showModal();
  $('closeModal').focus();
}
function extra497(n){return n?' · +'+format(n)+' '+koinIcon:''}
function bonus497(box){return '<span class="bonus497">'+(box===skinRebate497?'1–':'+')+box.coinPrize+' '+koinIcon+' · '+box.coinChance+'%</span>'}
function chance497(k){
 const available=id=>!skins[id].limit||!counts496||counts496[id]<skins[id].limit;
 if(!available(k))return '0%';
 if(skins[k].mineCard){const sum=mineCards4960.reduce((n,id)=>n+(available(id)?mineCardWeights4960[id]:0),0);return ((100-skinRebate497.coinChance)*mineCardWeights4960[k]/sum).toLocaleString('ru-RU',{maximumFractionDigits:3})+'%'}
 const sum=skins[k].card?royalCards.reduce((n,id)=>n+(available(id)?royalWeights[id]:0),0):
   tiers.reduce((n,t)=>n+(Object.keys(t.items).some(available)?t.weight:0),0);
 const weight=skins[k].card?royalWeights[k]:skins[k].tier.weight/Object.keys(skins[k].tier.items).filter(available).length;
 return ((100-skinRebate497.coinChance)*weight/sum).toLocaleString('ru-RU',{maximumFractionDigits:3})+'%';
}
function about497(k){
 const p=perks498(k),s=skins[k],box=s.tier&&!s.personal;
 const source=box?(s.mineCard?'Карточки шахты':s.card?'Королевский сундук':'Сундук сокровищ')+' · '+chance497(k):s.event?'31.12.2026':s.personal?'150 '+koinIcon+' + 250 '+rubyIcon:s.cost?'Уровень '+s.level+' · '+s.cost+' '+koinIcon:'Стартовый скин';
 const row=(label,value)=>'<div><span>'+label+'</span><b>'+value+'</b></div>';
 $('facts497').innerHTML='<img class="art497'+(s.mineCard||s.card?' rewardPortrait4966':'')+'" src="assets/'+s.image+'.png" alt=""><h2>'+s.name+'</h2><strong style="color:'+(s.tier?.color||'#ffd581')+'">'+(s.tier?.label||(s.event?'Событие':'Базовый'))+'</strong>'+
 row('Получение',source)+(s.limit?row('Тираж',supply496(k)):'')+
 row('В коллекции',state.ownedSkins[k]?1+extras(k):0)+
 row('Продажа',tradable(k)?'Маркет':exchange(k)?exchange(k)+' '+rubyIcon:'—')+
 (s.mineCard?'':row('За нажатие','+'+p.tap+'%'))+(state.oreEconomy4970?(s.mineCard?row(window.en44?'Ore mining speed':'Скорость добычи руды','+'+oreCardBonus4970(p.auto,true)+'%'):''):row('Автодобыча','+'+p.auto+'%'))+
 (p.rush?row('Каждые 200 нажатий','×2 · '+p.rush+' с'):'')+
 (p.myth?row('Рубины из сундуков','+5%')+row('Шанс коина за нажатие','×1,1')+row('Защита серии','5 с / 60 с'):'');
 $('about497').showModal();
}
let counts496=null;
function supply496(key){
 const cap=skins[key].limit;
 if(!counts496)return 'Лимит · '+cap;
 const left=Math.max(0,cap-counts496[key]);
 return left?'осталось '+left+' из '+cap:'Тираж исчерпан';
}
function odds28(counts){
 counts496=counts||null;
 const available=k=>!skins[k].limit||!counts||counts[k]<skins[k].limit;
 const percent=(weight,total)=>(weight*(100-skinRebate497.coinChance)/total).toLocaleString('ru-RU',{maximumFractionDigits:3})+'%';
 for(const [id,keys] of [['treasure497',tiers.flatMap(t=>Object.keys(t.items))],['royalPreview',royalCards],['mineCardPreview',mineCards4960]]){
   const grid=$(id);
   grid.innerHTML=keys.map(k=>{
     const s=skins[k],label=s.name.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
     return '<button type="button" data-preview497="'+k+'" aria-label="'+label+'"><img loading="lazy" src="assets/'+s.image+'.png" alt=""><span class="rewardInfo4966" aria-hidden="true">i</span></button>';
   }).join('');
   grid.onclick=e=>{const b=e.target.closest('[data-preview497]');if(b)about497(b.dataset.preview497)};
 }
 const weights=tiers.map(t=>Object.keys(t.items).some(available)?t.weight:0);
 const sum=weights.reduce((a,b)=>a+b,0);
 $('odds').innerHTML=tiers.map((t,i)=>{
   const info=Object.keys(t.items).filter(k=>skins[k].limit).map(k=>skins[k].name+' · '+supply496(k)).join(' · ');
   return '<div style="color:'+t.color+'"><span>'+t.label+'</span><span>'+percent(weights[i],sum)+'</span><span>'+info+'</span></div>';
 }).join('');

}
function chandelier4917(el,k){
 const canvas=document.createElement('canvas');el.append(canvas);paint41(canvas,k,furnishings[k]);
}
function addChandelier4915(layer,k){
 const light=document.createElement('div');light.className='chandelier4915';light.dataset.piece=k;chandelier4917(light,k);layer.append(light);
}
let rankTicket4915=0;
function visit4915(p){
 const home=$('visitRoom4915'),title=$('visitTitle4915');title.textContent='Дом '+(p.name||p.id);home.replaceChildren();
 const h=p.home||{},d=h.decorOn||{},paper=wallpapers[h.wallpaper]||wallpapers.lilac;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;canvas.className='visitFloor4915';home.append(canvas);
 room40(canvas,paper[1],paper[2],Object.keys(d).find(k=>d[k]&&furnishings[k]?.group==='floor')||'');
 const keys=Object.keys(d).filter(k=>d[k]&&Object.hasOwn(furnishings,k)&&roomBounds(k));
 if(h.coinRug&&Object.hasOwn(skins,h.coinRug))keys.push('coinRug');
 for(const k of (h.frame||[]).slice(0,4))if(Object.hasOwn(skins,k))keys.push('art:'+k);
 const position=k=>{
   const b=roomBounds(k);
   if(k.startsWith('art:')){b.x=[25,231,68,188][h.frame.indexOf(k.slice(4))]||32;b.y=66}
   return {...b,...h.placement?.[k]};
 };
 const saved={...h.fixed42};
 for(const k of keys){const b=position(k);if(b.shelf!==undefined)saved[k]={shelf:b.shelf};else if(h.manual41?.[k]||h.auto41===false&&h.placement?.[k])saved[k]=floor40(k,b,b.x,b.y)}
 const plan=plan41(keys,furnishings,saved,h.turns39||{});
 const coords=k=>{const b=position(k);return plan[k]||floor40(k,b,b.x,b.y)};
 const add=(k,x,y,w,height)=>{const el=document.createElement('div');el.className='visitPiece4915';el.style.cssText='left:'+x/2.56+'%;top:'+y/2.56+'%;width:'+w/2.56+'%;height:'+height/2.56+'%;z-index:'+Math.round(y);home.append(el);return el};
 const wp=coords('view39'),win=add('view39',wp.x,wp.y,95,60),view=document.createElement('canvas');
 win.style.transform='translate(-50%,-84%) skewY('+(wp.x<128?-20.8:20.8)+'deg)';win.style.zIndex=0;view.width=256;view.height=144;win.append(view);vista34(d,weather37(serverTime()/1000),view);
 for(const k of keys){
   const b=position(k);let q=coords(k);
   if(b.shelf!==undefined&&roomBounds(b.host||'hearth')){const host=coords(b.host||'hearth');q={x:host.x+(b.shelf?9:-9),y:host.y-24}}
   const el=add(k,q.x,q.y,b.w*.66,b.h*.66);
   if(b.door){el.innerHTML=door411(k);el.style.transform='translate(-50%,-100%) skewY('+(q.x<128?-20.8:20.8)+'deg)';el.style.zIndex=2}
   else if(k.startsWith('art:')){el.classList.add('visitArt4915');el.innerHTML=skinImg(k.slice(4));el.style.transform='translate(-50%,-100%) skewY('+(q.x<128?-20.8:20.8)+'deg)'}
   else if(k==='coinRug'){el.classList.add('visitRug4915');el.style.zIndex=1;el.innerHTML=skinImg(h.coinRug)}
   else if(furnishings[k].group==='rug'){el.classList.add('visitRug4915');el.style.zIndex=1;const c=document.createElement('canvas');el.append(c);paint41(c,k,furnishings[k])}
   else if(k==='tree'){el.innerHTML='<img src="assets/fir33.webp" alt="Ёлка">'}
   else if(furnishings[k].kind==='chandelier4915'){el.remove();addChandelier4915(home,k)}
   else if(furnishings[k].group==='pet38'){const c=document.createElement('canvas');c.width=b.w;c.height=b.h;el.append(c);animal38(c.getContext('2d'),k,0)}
   else if(model41(k,furnishings[k])){const c=document.createElement('canvas');el.append(c);const size=paint41(c,k,furnishings[k],(h.turns39?.[k]||0)%4,false);el.style.width=size.width/2.56+'%';el.style.height=size.height/2.56+'%'}
 }
 for(const [i,look] of [h,state].entries()){
   const paint=furnishings[look.shellColor]||furnishings.lilac;
   const el=add('robot',i?158:100,214,39,43);el.classList.add('visitRobot4915');el.style.setProperty('--visitBody',paint.paint);el.style.setProperty('--visitEdge',paint.edge);
   el.innerHTML='<span class="visitBotBody4915"><i class="visitAntenna4915"></i><span class="visitScreen4915"><i></i><i></i><b></b></span><span class="visitWear4915">'+clothesMarkup(look.outfit)+'</span><i class="visitFeet4915"></i></span><small></small>';
   el.querySelector('small').textContent=i?'Твой IIWII':(p.name||p.id);el.style.animationDelay=i?'-1s':'0s';
 }
 $('visit4915').showModal();
}
let rankPage4916=0;
async function rank4915(id,loadMore=false){
 const rows=$('rankRows4915'),profile=$('rankProfile4915'),status=$('rankStatus4915'),ticket=++rankTicket4915;
 if(!signedIn)return;
 if(!loadMore){rankPage4916=0;stopMineProfile4956();}
 $('rankMore4916').hidden=true;
 status.textContent='Загрузка…';
 if(state.testMode){rows.replaceChildren();profile.hidden=true;status.textContent='Рейтинг доступен только в личном профиле.';return}
 try{
   const sort=$('rankSort4915').dataset.value;
   const data=await api(id?{type:'mineProfile4925',id}:{type:'leaders4915',sort,page:loadMore?rankPage4916+1:0});
   if(ticket!==rankTicket4915||page!=='leaders4915')return;
   status.textContent='';
   if(id){
     const p=data.result;profile.replaceChildren();profile.hidden=false;rows.hidden=true;
     const back=document.createElement('button');back.textContent='Назад к рейтингу';back.onclick=()=>rank4915();profile.append(back);
     const heading=document.createElement('h2');heading.textContent=(p.name||p.id)+' · уровень '+p.level;profile.append(heading);
     const info=document.createElement('p');info.textContent=p.id+' · '+format(p.clicks)+' нажатий';profile.append(info);
     const stats=document.createElement('p');stats.textContent='Заработано: '+format(p.gold)+' токинов · '+format(p.rubies)+' рубинов · '+format(p.koins)+' коинов';profile.append(stats);
     profile.append(renderMineProfile4925(p));
     const collection=document.createElement('div');collection.className='rankCollection4915';
     for(const k of p.skins){if(!Object.hasOwn(skins,k))continue;const item=document.createElement('div');item.innerHTML=skinImg(k);const label=document.createElement('p');label.textContent=skins[k].name;item.append(label);collection.append(item)}
     profile.append(collection);return;
   }
   profile.hidden=true;rows.hidden=false;if(!loadMore)rows.replaceChildren();
   const pagination=data.rankPage||{page:0,offset:0,total:data.result.length,more:false};rankPage4916=pagination.page;
   data.result.forEach((p,i)=>{
     const button=document.createElement('button');button.className='rankRow4915';
     button.innerHTML='<b></b>'+skinImg(Object.hasOwn(skins,p.skin)?p.skin:'luck')+'<span class="rankIdentity4917"><span></span><small></small></span><strong></strong>';
     button.querySelector('b').textContent=pagination.offset+i+1;
     button.querySelector('.rankIdentity4917 span').textContent=p.name?p.name+' · ур. '+p.level:'Ур. '+p.level;
     button.querySelector('.rankIdentity4917 small').textContent=p.id;button.querySelector('strong').textContent=format(p[sort]);button.onclick=()=>rank4915(p.id);rows.append(button)
   });
   $('rankMore4916').hidden=!pagination.more;
   status.textContent=pagination.total?'Игроков: '+format(pagination.total)+' · показано '+format(rows.children.length):'Пока нет игроков.';
 }catch(e){if(ticket===rankTicket4915)status.textContent=e.message}
}
function setDeveloper4920(on){
 if(!signedIn||!state.canTest||!adminApi4920||developerMode4920===on)return;
 if(on){developerReturn4920=page;developerMode4920=true;visit('developer4920');$('developerPanel4920').hidden=false;$('gameShell').dataset.developer='yes';}
 else{developerMode4920=false;$('developerPanel4920').hidden=true;$('gameShell').dataset.developer='no';const target=document.querySelector('#dock28 [data-tab="'+(developerReturn4920==='owned'?'cases':developerReturn4920)+'"]')||document.querySelector('#dock28 [data-tab="click"]');target.click()}
 $('personal36').setAttribute('aria-pressed',String(!on));$('developer4920').setAttribute('aria-pressed',String(on));window.dispatchEvent(new Event('developer4920'));window.scrollTo(0,0);
}
function moderationSetup4915(){
 const dialog=$('moderation4915'),form=$('moderationForm4915'),out=$('moderationStatus4915'),reports=$('reports4915'),list=$('playerList4920'),detail=$('playerDetails4920'),more=$('morePlayers4920');
 let cursor='',loadingPlayers=false,adminPending=null;
 const action=async packet=>{if(!staffMode4920()||!adminApi4920)throw Error('Нет доступа.');return adminApi4920({...packet,requestId:packet.requestId||crypto.randomUUID()})};
 const show=admin=>{dialog.showModal();$('moderationAdmin4915').hidden=!admin;$('reportForm4915').hidden=admin;out.textContent='';detail.textContent='';list.replaceChildren();more.hidden=true;if(admin)load()};
 $('openModeration4915').onclick=()=>show(staffMode4920());
 $('devPlayers4920').onclick=()=>{if(staffMode4920())show(true)};
 $('devPromo4920').onclick=()=>$('promoOpen46').click();
 $('devMail4920').onclick=()=>$('inbox47').click();
 const overview=$('devOverview4942');
 const adminLabels4942={ban:'Блокировка',unban:'Разблокировка',reset:'Сброс прогресса',adjust:'Изменение баланса',addLevel4943:'Повышение уровня игрока',adjustChest4942:'Изменение сундуков',grantSkin4942:'Выдача скина',revokeSkin4942:'Снятие скина',grantPet4942:'Выдача питомца',revokePet4942:'Снятие питомца'};
 let overviewSeq4942=0;
 async function overview4942(mode){
   const seq=++overviewSeq4942;overview.hidden=false;overview.textContent='Загрузка…';
   try{const {result:r}=await action({type:'moderation4915',mode});if(seq!==overviewSeq4942||!staffMode4920())return;
     overview.replaceChildren();
     if(mode==='stats4942'){
       const title=document.createElement('h3');title.textContent='Статистика игры';overview.append(title);
       const metrics=[['Аккаунты',r.accounts],['Активны за 2 минуты',r.online],['Заблокированы',r.banned],['Нажатия',r.clicks],['Токины',r.tokens],['Рубины',r.rubies],['Коины',r.koins],['Скины из сундуков',r.pieces],['Лоты маркета',r.listings],['Продажи',r.sales],['Открытые жалобы',r.reports],['Око · тираж',r.eye+' / 450'],['Корона · тираж',r.royal+' / 450']];
       const grid=document.createElement('div');grid.className='devMetrics4942';
       for(const [name,value] of metrics){const card=document.createElement('article'),label=document.createElement('small'),count=document.createElement('b');label.textContent=name;count.textContent=typeof value==='number'?format(value):value;card.append(label,count);grid.append(card)}overview.append(grid);
     }else{
       const title=document.createElement('h3');title.textContent='Журнал действий';overview.append(title);
       if(!r.length){const p=document.createElement('p');p.textContent='Нет операций.';overview.append(p)}
       for(const item of r){const p=document.createElement('p');p.textContent=new Date(item.at).toLocaleString()+' · '+(adminLabels4942[item.action]||item.action)+' · '+item.target+' · '+item.reason;overview.append(p)}
     }
   }catch(e){if(seq===overviewSeq4942)overview.textContent=e.message}
 }
 $('devStats4942').onclick=()=>overview4942('stats4942');
 $('devAudit4942').onclick=()=>overview4942('audit4942');

 async function load(){
   try{const data=await action({type:'moderation4915',mode:'reports'});reports.replaceChildren();
     for(const r of data.result){const row=document.createElement('article'),line=document.createElement('p');line.textContent=(r.kind==='cheat'?'Читер':'Ошибка')+' · '+(r.target||'—')+' · '+r.reason+' · от '+r.reporter;row.append(line);
       if(!r.resolved){const done=document.createElement('button');done.textContent='Решено';done.onclick=async()=>{done.disabled=true;try{await action({type:'moderation4915',mode:'resolve',id:r.id});load()}catch(e){out.textContent=e.message;done.disabled=false}};row.append(done)}
       reports.append(row)}
     if(!data.result.length)reports.textContent='Жалоб пока нет.';
   }catch(e){out.textContent=e.message}
 }
 function showPlayer(p){detail.textContent=(p.name||'Без имени')+' · '+p.id+'\nУровень '+p.level+' · '+(p.banned?'Заблокирован':'Активен')+'\nТокины: '+format(p.gold)+' · Рубины: '+format(p.rubies)+' · Коины: '+format(p.koins);$('moderationId4915').value=p.id;
   if(p.skins){
    const line=document.createElement('p');line.textContent='Нажатия: '+format(p.clicks)+' · XP: '+format(p.xp)+(p.mine?' · Шахта '+p.mine.depth+' · Автодобыча '+p.mine.robot+' · Кирка '+p.mine.pick:'');detail.append(line);
    const section=(title,items)=>{const d=document.createElement('details'),head=document.createElement('summary');head.textContent=title;d.append(head);const text=document.createElement('p');text.textContent=items.join(' · ')||'—';d.append(text);detail.append(d)};
    section('Скины',p.skins.map(v=>(skins[v.key]?.name||v.key)+' ×'+v.count+(v.key===p.activeSkin?' ✓':'')));
    section('Питомцы',p.pets.map(k=>(pets4935[k]?.name||k)+(k===p.activePet?' ✓':'')));
    section('Сундуки',Object.entries(p.chests).map(([k,n])=>(cases[k]?.name||({treasure:'Сундук сокровищ',royal:'Королевский сундук',minecards:'Карточки шахты',pet:'Сундук питомцев'}[k]||k))+' ×'+n));
   }
 }
 $('lookup4920').onclick=async()=>{try{const data=await action({type:'moderation4915',mode:'inspect',target:$('moderationId4915').value.trim().toUpperCase()});showPlayer(data.result)}catch(e){out.textContent=e.message}};
 async function players(reset){
   if(loadingPlayers)return;loadingPlayers=true;more.disabled=true;
   if(reset){cursor='';list.replaceChildren()}
   try{const data=await action({type:'moderation4915',mode:'players',cursor});for(const p of data.result.rows){const b=document.createElement('button');b.type='button';b.textContent=(p.name||'Без имени')+' · '+p.id+' · Ур. '+p.level+(p.banned?' · Бан':'');b.onclick=()=>{showPlayer(p);$('lookup4920').click()};list.append(b)}cursor=data.result.cursor;more.hidden=!cursor;
   }catch(e){out.textContent=e.message}finally{loadingPlayers=false;more.disabled=false}
 }
 $('listPlayers4920').onclick=()=>players(true);more.onclick=()=>players(false);
 $('reloadReports4915').onclick=load;
 const itemModes4942=['adjustChest4942','grantSkin4942','revokeSkin4942','grantPet4942','revokePet4942'];
 $('moderationMode4915').onchange=()=>{
   const mode=$('moderationMode4915').value,chest=mode==='adjustChest4942',pet=mode==='grantPet4942'||mode==='revokePet4942';
   $('balanceAdjustment4920').hidden=mode!=='adjust';$('adminLevelBox4943').hidden=mode!=='addLevel4943';$('adminItemBox4942').hidden=!itemModes4942.includes(mode);$('adminChestAmountBox4942').hidden=!chest;
   const choices=chest?{...Object.fromEntries(Object.entries(cases).map(([k,v])=>[k,v.name])),treasure:'Сундук сокровищ',royal:'Королевский сундук',minecards:'Карточки шахты',pet:'Сундук питомцев'}:pet?Object.fromEntries(Object.entries(pets4935).filter(([k])=>k!=='starter').map(([k,v])=>[k,v.name])):Object.fromEntries(Object.entries(skins).filter(([k])=>!['luck','silver'].includes(k)).map(([k,v])=>[k,v.name]));
   const field=$('adminItem4942');field.replaceChildren();for(const [key,name] of Object.entries(choices)){const o=document.createElement('option');o.value=key;o.textContent=name;field.append(o)}
 };
 form.onsubmit=async e=>{e.preventDefault();const target=$('moderationId4915').value.trim().toUpperCase(),reason=$('moderationReason4915').value.trim(),mode=$('moderationMode4915').value,packet={type:'moderation4915',target,reason,mode,confirm:true};
   if(mode==='adjust'){const raw=$('adjustAmount4920').value.trim();if(!/^[+-]?\d+$/.test(raw)||!Number.isSafeInteger(Number(raw))||!Number(raw))return out.textContent='Введи ненулевое целое изменение баланса.';packet.currency=$('adjustCurrency4920').value;packet.amount=Number(raw)}
   if(mode==='addLevel4943'){const n=Number($('adminLevelAmount4943').value);if(!Number.isSafeInteger(n)||n<1||n>=PLAYER_MAX4943)return out.textContent='Укажи от 1 до 99 уровней.';packet.amount=n}
   if(itemModes4942.includes(mode)){packet.item=$('adminItem4942').value;if(!packet.item)return out.textContent='Выбери предмет.';
     if(mode==='adjustChest4942'){const raw=$('adminChestAmount4942').value.trim();if(!/^[+-]?\d+$/.test(raw)||!Number.isSafeInteger(Number(raw))||!Number(raw)||Math.abs(Number(raw))>1000)return out.textContent='До 1000 сундуков за операцию.';packet.amount=Number(raw)}
   }
   if(adminPending&&adminPending.key!==JSON.stringify(packet))return out.textContent='Сначала повтори предыдущую операцию с теми же параметрами.';
   if(!confirm(mode==='reset'?'Сбросить ЛИЧНЫЙ прогресс '+target+'? Балансы, коллекции и улучшения будут обнулены.':mode==='adjust'?'Изменить баланс '+target+' на '+packet.amount+' ('+({gold:'Токины',rubies:'Рубины',koins:'Коины'}[packet.currency]||packet.currency)+')?':mode==='ban'?'Заблокировать '+target+'? Добыча остановится, имущество будет заморожено, а лоты и предложения сняты с маркета.':mode==='addLevel4943'?'Добавить '+packet.amount+' уровней игроку '+target+' (максимум 100)? Награды поступят в почту.':itemModes4942.includes(mode)?'Подтвердить '+adminLabels4942[mode]+' · '+$('adminItem4942').selectedOptions[0]?.textContent+(packet.amount?' ×'+packet.amount:'')+' · '+target+'?':'Подтвердить '+mode+' для '+target+'?'))return;
   const button=form.querySelector('button.action');button.disabled=true;
   const key=JSON.stringify(packet);if(!adminPending)adminPending={key,requestId:crypto.randomUUID()};packet.requestId=adminPending.requestId;
   try{await enqueue(async()=>{await flushTaps();await action(packet);adminPending=null;if(target===currentPlayerId)await send({type:'sync'})});out.textContent=mode==='reset'?'Личный прогресс сброшен.':'Действие выполнено.';if(mode!=='reset')$('lookup4920').click();else detail.textContent='';}catch(e){if(e.status&&e.status<500)adminPending=null;out.textContent=e.message}finally{button.disabled=false}
 };
 $('reportForm4915').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,button=f.querySelector('button');button.disabled=true;
   try{await api({type:'report4915',kind:$('reportKind4915').value,target:$('reportId4915').value.trim().toUpperCase(),reason:$('reportReason4915').value.trim(),requestId:crypto.randomUUID()});out.textContent='Жалоба отправлена.';f.reset()}catch(e){out.textContent=e.message}finally{button.disabled=false}
 };
 $('rankPublic4915').onchange=async()=>{await runAction('public4915',{on:$('rankPublic4915').checked});$('rankPublic4915').checked=!!state.public4915;rank4915()};
}
function setupSwap4922(){
 const swap=$('swap411'),qty=$('qty411'),submit=$('submit411'),quote=$('quote411');
 let swapping=false,pendingSwap=null;
 const funds=()=>state.unlimited?Infinity:(heartPreview?.hearts??state.hearts);
 function updateQuote(){
   const n=qty.valueAsNumber,valid=Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(n*30);
   const retry=!!pendingSwap&&!swapping,locked=swapping||retry;
   qty.disabled=locked;
   submit.disabled=swapping||(!retry&&(!valid||n>funds()));
   submit.textContent=swapping?'Обмен…':retry?'Повторить обмен':'Обменять';
   quote.innerHTML=!valid?'Введи целое количество коинов больше нуля.':!retry&&n>funds()?'Недостаточно коинов.':
     '<span class="swapValue4922">−'+format(n)+' '+koinIcon+'</span><span class="swapArrow4922" aria-hidden="true">→</span><span class="swapValue4922 rubies4922">+'+format(3*n)+' '+rubyIcon+'</span>';
   $('minus411').disabled=locked||!(n>1);
   $('plus411').disabled=locked||n>=funds();
 }
 function open(){
   if(!signedIn||swapping||swap.open)return;
   qty.value=pendingSwap?String(pendingSwap.count):'1';
   updateQuote();swap.showModal();
 }
 $('skinSwap411').onclick=$('koin411').onclick=$('ruby411').onclick=open;
 qty.oninput=updateQuote;
 for(const [id,step] of [['minus411',-1],['plus411',1]])$(id).onclick=()=>{
   if(swapping||pendingSwap)return;
   qty.value=Math.max(1,Math.min(funds(),Math.floor(qty.valueAsNumber||0)+step));updateQuote();
 };
 $('exchange411').onsubmit=async e=>{
   e.preventDefault();updateQuote();if(submit.disabled)return;
   if(!pendingSwap)pendingSwap={type:'rubies411',count:qty.valueAsNumber,requestId:crypto.randomUUID()};
   const packet=pendingSwap;swapping=true;updateQuote();
   let errorMessage='';
   try{
     const result=await enqueue(async()=>{await flushTaps();return send(packet)});
     pendingSwap=null;swap.close();toast('Получено '+result.gems+' рубинов');
   }catch(error){if(error.status)pendingSwap=null;errorMessage=error.message}
   finally{swapping=false;updateQuote();if(errorMessage)quote.textContent=errorMessage}
 };
}
function setup() {
 $('rankSort4915').onclick=e=>{const b=e.target.closest('[data-sort]');if(!b)return;const menu=$('rankSort4915');if(menu.dataset.value===b.dataset.sort)return;menu.dataset.value=b.dataset.sort;for(const x of menu.children)x.setAttribute('aria-pressed',String(x===b));rank4915()};
 $('rankMore4916').onclick=()=>rank4915(undefined,true);
 moderationSetup4915();
  setup42();
  setupSwap4922();
  setupPets4935();
  for(const type of ['gesturestart','gesturechange','gestureend','dblclick'])
    document.addEventListener(type,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
  $('buyDawn28').onclick=()=>{$('dawn28').close();runAction('skin',{key:'dawn'})};
  $('cancelDawn28').onclick=()=>$('dawn28').close();
  $("walker").addEventListener("animationend",e=>{if(e.animationName==="jump25"||e.animationName==="jump26")delete companion.dataset.party});
  document.addEventListener('pointerdown',()=>{
   if(!prefs44.sound44||!prefs44.mineSound4948||!prefs44.mine44||(page!=='cabin'&&page!=='click')||audio37?.state==='running')return;
   try{audio37??=new (window.AudioContext||window.webkitAudioContext)();audio37.resume().catch(()=>{})}catch{}
  },{passive:true});
  mineController4925=createMineUI4925({getState:()=>state,getProgress:xpNow,getBalance:()=>projectedBalance()/100,accountKey:()=>currentPlayerId+'_'+(state.resetEpoch4918||0),skinAuto:s=>perks498(s.activeSkin).auto,oreBonus:cardOreBonus4970,still:()=>reduceMotion.matches,notify:report,transact:packet=>enqueue(async()=>{await flushTaps();if(!signedIn)throw new Error('Вход недоступен');return send(packet)})});
  industryUI4968=createIndustryUI4968({getState:()=>state,getCardBonus:cardOreBonus4970,getPetMilli:petRateMilli4935,accountKey:()=>currentPlayerId+'_'+(state.resetEpoch4918||0),notify:report,transact:packet=>enqueue(async()=>{await flushTaps();if(!signedIn)throw new Error('Вход недоступен');return send(packet)})});
  $('chatButton').onclick=()=>document.querySelector('#dock28 [data-tab="cabin"]').click();
  $('quickOre4970')?.addEventListener('click',()=>document.querySelector('#dock28 [data-tab="cabin"]').click());
  $('walker').onclick=()=>openLog();
  // The old paid wardrobe is retired; outfits unlock with IIWII levels.
  subscribePanorama4947(group=>{const n=state.mine4925?.depth||0;if(group===-1||group===Math.floor(n/10)||group===Math.floor(Math.min(100,n+1)/10)){mainMineDepth4926=-1;paintMainMine4926()}});
  loadMineArt4926().then(()=>{mainMineDepth4926=-1;paintMainMine4926()});
  loadElfArt4950().then(ok=>{if(ok&&state.mine4925){$('mainElf4950').dataset.stamp='';paintOutfit()}});
  initMarket();
  initCollection();
  initName();
  updateCoin();
  for (const [key, entry] of Object.entries(upgrades)) {
    if(key==="auto")continue;
    const item = document.createElement('article');
    item.className = 'upgrade';
    item.innerHTML = `<span class="upgrade-art" aria-hidden="true">
      <img src="assets/${entry.icon}.png${key==='xpBoost4945'?'?v=4959':''}" alt="">
      <img class="upgrade-art-pressed" src="assets/${entry.icon}_pressed.png${key==='xpBoost4945'?'?v=4959':''}" alt="">
    </span><div class="upgrade-copy"><h3>${entry.name}</h3><p>${entry.desc}</p></div><button id="buy-${key}"></button>`;
    if(key==='auto')item.querySelector('.upgrade-art').innerHTML='<i class="botIcon"></i>';
    $('upgrades').appendChild(item);
    const upgradeButton=$('buy-'+key);cardDouble4916(item,upgradeButton);let held=false,repeat=false,holdTimer,token=0;
    const stop=()=>{held=false;clearTimeout(holdTimer);token++;};
    upgradeButton.style.touchAction='none';
    upgradeButton.addEventListener('pointerdown',e=>{if(e.button!==0||upgradeButton.disabled)return;stop();held=true;repeat=false;const current=token;upgradeButton.setPointerCapture(e.pointerId);holdTimer=setTimeout(async()=>{repeat=true;let batch=1;while(held&&token===current&&signedIn&&!upgradeButton.disabled){if(!state.unlimited&&upgradePrice(state,key)>(key==='duo'?heartPreview.hearts:state.gems))break;const before=state.levels[key];await buyUpgrade(key,batch);batch=Math.min(25,batch+1);if(state.levels[key]===before)break;await new Promise(resolve=>setTimeout(resolve,120));}},450);});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])upgradeButton.addEventListener(event,stop);
    window.addEventListener('blur',stop);
    upgradeButton.addEventListener('click',()=>{if(!repeat)buyUpgrade(key);repeat=false;});
  }
  for (const [key, entry] of Object.entries(cases)) {
    const title = `<img class="case-art" src="assets/${entry.image}" alt="" width="512" height="512"><h3>${entry.name.toUpperCase()}</h3><p>${format(entry.min)}–${format(entry.max)} ${rubyIcon} за сундук</p>${bonus497(entry)}`;
    $('caseStore').insertAdjacentHTML('beforeend', `<article class="case">${title}
      ${range32('buy',key,entry.name)}
      <button id="case-buy-${key}"></button></article>`);
    $('caseInventory').insertAdjacentHTML('beforeend', `<article class="case" id="owned-${key}">${title}
      <p class="stock" id="stock-${key}"></p>
      ${range32('open',key,entry.name)}
      <button id="case-open-${key}">ОТКРЫТЬ ВЫБРАННОЕ</button></article>`);
    $('buy-count-' + key).addEventListener('input', render);
    $('open-count-' + key).addEventListener('input', render);
    $('case-buy-' + key).addEventListener('click', () => buyCases(key));
    cardDouble4916($('case-buy-'+key).closest('.case'),$('case-buy-'+key));
    $('case-open-' + key).addEventListener('click', () => openCases({ [key]: quantity($('open-count-' + key)) }));
  }
  window.addEventListener('resize',()=>{layoutDirty=true;glow28.layout=glow28.dirty=true});
  if(window.ResizeObserver){
    const watch=new ResizeObserver(()=>{layoutDirty=true;glow28.layout=glow28.dirty=true});
    watch.observe(companion);watch.observe($('coinButton'));watch.observe($('aura28'));
  }
  if(window.IntersectionObserver){
    const auraObserver=new IntersectionObserver(entries=>{glow28.visible=entries[0].isIntersecting;if(glow28.visible)glow28.dirty=true},{rootMargin:'100px 0px'});
    auraObserver.observe($('coinArea'));
    const sceneObserver=new IntersectionObserver(entries=>{mainSceneVisible4940=entries[0].isIntersecting;if(mainSceneVisible4940)layoutDirty=true},{rootMargin:'80px 0px'});
    sceneObserver.observe(companion);
  }
  window.addEventListener('resize',stopComboFx4939,{passive:true});
  reduceMotion.addEventListener?.('change',()=>{stopComboFx4939();glow28.particles.length=0;glow28.waves.length=0;glow28.dirty=true;$('coinArea').dataset.hit4920='0'});
  $('modal').addEventListener('close',()=>{until=performance.now()+4000;delayChest4920();render()});
  $('retryChest4920').onclick=()=>openChest4920(null,true);
  $('retryPurchase4924').onclick=()=>purchaseChest4924(null,true);
  for(const [suffix,kind,name] of [['Chest','Skin','Сундук сокровищ'],['Royal','Royal','Королевский сундук'],['MineCard','MineCard','Карточки шахты']]){
    for(const mode of ['buy','open']){
      const button=$(mode+suffix);
      const slot=button.closest('.compactChest4937').querySelector('[data-chest-quantity]');
      slot.innerHTML=range32(mode,suffix,name);
      $(mode+'-count-'+suffix).addEventListener('input',render);
      button.onclick=()=>chestAction(mode+kind+'Chest');
      if(mode==='buy')cardDouble4916(button.closest('.special')||button.parentElement,button);
    }
  }
  $('workInfo497').onclick=()=>about497(state.activeSkin);
  $('skinInfo497').onclick=()=>about497(focusSkin);
  for(const id of ['refund497','royalRefund497','mineCardRefund497'])$(id).innerHTML=bonus497(skinRebate497);
  odds28(null);
  $('openAll').addEventListener('click',()=>{const counts=allChestCounts4923(state,!!state.chestBatch4923);return state.chestBatch4923?openChest4920({type:'openBatch4923',counts}):openCases(counts)});
  $('lastChest4923').onclick=()=>{if(!lastChest4923||$('modal').open)return;const {type,result}=lastChest4923;if(result.drops)showBatchReward4923(result);else if(type==='openCases')showReward(result);else showSkinReward4920(result)};
  initDock4953($('dock28'));
  document.querySelectorAll('.tab').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.tab,.page').forEach(element => {
      element.classList.remove('active');
      element.removeAttribute('aria-current');
    });
    button.classList.add('active');
    button.setAttribute('aria-current', 'page');
    $(button.dataset.tab).classList.add('active');
    visit(button.dataset.tab);
    if(page==='cabin'&&(pendingTaps.length||outstanding))enqueue(flushTaps).catch(report);
    $('gameShell').dataset.home=page==='click'?'yes':'no';
    $('skinNav28').hidden=true;
    for(const b of document.querySelectorAll('#skinNav28 button, #dock28 button')){
      if(b.dataset.tab===page)b.classList.add('active');
    }
    const chest=['cases','owned'].includes(page);
    $('chestNav').hidden=!chest;
    if(chest)for(const b of document.querySelectorAll('[data-tab="cases"]'))if(page==='cases'||b.closest('.dock'))b.classList.add('active');
    setDockActive4953($('dock28'),page);
    companion.hidden=page!=='click';
    if(page==='leaders4915'){$('rankPublic4915').checked=!!state.public4915;$('rankPublic4915').disabled=!!state.testMode;rank4915();}
    if(page==='market'){
      reset26(marketFocus);
      switch26(marketFocus?'stock':'all');
      marketFocus='';
    }
    render();
    $('multiplier').hidden=page!=='click';
    window.scrollTo(0, 0);
    if(page==='cabin'&&state.oreEconomy4970)synchronize(true);
  }));
  $('coinButton').addEventListener('keydown', event => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
  });
  let pairStarted=0,firstTouchEvent=null;
  const coin=$('coinButton');
  coin.addEventListener('touchstart',event=>{
    if(!state.levels.duo)return;
    event.preventDefault();
    if(event.targetTouches.length===1){
      pairStarted=performance.now();firstTouchEvent=event;
    }else if(event.targetTouches.length===2&&(firstTouchEvent||event.changedTouches.length===2)){
      mine(event,event.changedTouches.length===2||performance.now()-pairStarted<150?2:1);
      firstTouchEvent=null;
    }
  },{passive:false});
  coin.addEventListener('touchend',event=>{
    if(!state.levels.duo)return;
    event.preventDefault();
    if(firstTouchEvent)mine(firstTouchEvent);
    firstTouchEvent=null;
  },{passive:false});
  coin.addEventListener('touchcancel',()=>{firstTouchEvent=null});
  document.body.addEventListener('click', event => {
    if(state.levels.duo&&event.pointerType==='touch'&&event.target.closest('#coinButton'))return;
    if (developerMode4920 || !$('click').classList.contains('active') || !$('modal').classList.contains('hidden')) return;
    if (event.target.closest('button,a,input,label,textarea,select') && !event.target.closest('#coinButton')) return;
    if (!event.target.closest('dialog,#walker,#chatButton')) mine(event);
  });
  $('closeModal').addEventListener('click', () => $('modal').close());
  for(const step of document.querySelectorAll('.step32')){
    step.onclick=e=>{
      const range=step.nextElementSibling;
      if(e.target.hasAttribute('data-max4923'))range.value=Math.min(+range.max,+(range.dataset.limit??Infinity));
      else {const d=Number(e.target.dataset.delta);if(!d)return;range.value=Number(range.value)+d;}
      render();
    };
  }
  $('modal').addEventListener('close', () => $('modal').classList.add('hidden'));
  render();
}
function setupTelegram() {
  const app = window.Telegram?.WebApp;
  if (!app || app.platform === 'unknown') return;
  const root = document.documentElement;
  const full=$('full35');
  const supports=v=>app.isVersionAtLeast?.(v);
  if(supports('7.7'))app.disableVerticalSwipes?.();
  function syncFull(){
    const on=!!(app.isFullscreen||document.fullscreenElement);
    full.title=on?'Выйти из полноэкранного режима':'На весь экран';
    full.setAttribute('aria-label',full.title);
    full.setAttribute('aria-pressed',String(on));
    full.querySelector('path').setAttribute('d',on?'M3 9H9V3M15 3V9H21M21 15H15V21M9 21V15H3':'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15');
    applyInsets();
  }
  function fallback(){
    app.expand();
    toast('Полный экран недоступен. Попробуй обновить Telegram.');
  }
  full.onclick=async()=>{
    try{
      if(app.isFullscreen)return app.exitFullscreen();
      if(document.fullscreenElement)return await document.exitFullscreen();
      if(supports('8.0')&&app.requestFullscreen)return app.requestFullscreen();
      if(document.fullscreenEnabled)return await root.requestFullscreen();
      fallback();
    }catch{fallback()}
  };
  app.onEvent('fullscreenChanged',syncFull);
  app.onEvent('fullscreenFailed',fallback);
  document.addEventListener('fullscreenchange',syncFull);
  syncFull();
  function applyInsets() {
    for (const edge of ['top', 'right', 'bottom', 'left']) {
      const safe = (app.safeAreaInset?.[edge] || 0)+(app.contentSafeAreaInset?.[edge] || 0);
      root.style.setProperty('--telegram-' + edge, safe + 'px');
    }
  }
  applyInsets();
  app.onEvent('safeAreaChanged', applyInsets);
  app.onEvent('contentSafeAreaChanged', applyInsets);
  app.setHeaderColor?.('#120e1a');
  app.ready();
  app.expand();
  if(!app.isFullscreen&&supports('8.0')&&app.requestFullscreen){
    try{app.requestFullscreen()}catch{app.expand()}
  }
}
let previous = performance.now(),meterFrame4940=-Infinity,meterCombo4940=-1,meterLanguage4940;
function updateMineSound4948(now){
 const m=state.mine4925;
 if(!m||(state.oreEconomy4970&&orePaused4970(state.industry4968,m))||!audio37||audio37.state!=='running'||developerMode4920||!prefs44.sound44||!prefs44.mineSound4948||!prefs44.mine44||(page!=='click'&&page!=='cabin')){mineSound4948.stop();return}
 let visible=true,depth=m.depth;
 if(page==='cabin'){const info=mineController4925?.soundState();visible=!!info?.visible;depth=info?.depth??m.depth}
 else{
  if(now-mineSoundCheck4948>450){mineSoundCheck4948=now;const r=$('mineScene4922').getBoundingClientRect();mineMainVisible4948=r.bottom>0&&r.top<innerHeight}
  visible=mineMainVisible4948;
 }
 if(!visible){mineSound4948.stop();return}
 const actual=depth===m.depth,still=reduceMotion.matches;
 mineSound4948.tick(now,{depth,volume:prefs44.mine44,pose:actual?mineMotion4929(now,still,m.depth):null,cart:actual&&m.depth>0?cartMotion4930(now,still):null,lift:liftPose4948(now,m.depth,still)});
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt=Math.min((now-previous)/1000,.25);previous=now;
  if(!signedIn||document.hidden){stopComboFx4939();mineSound4948.stop();return}
  updateMineSound4948(now);
  const playing=page==='click'&&!developerMode4920;
  if(playing){
    updateCompanion(now);drawAura28(now);
    try{tickComboFx4939(now)}catch{stopComboFx4939()}
    animateCoin(dt);
  }else{
    if(comboFx4939)stopComboFx4939();
    if(page==='cabin'&&!developerMode4920)mineController4925?.tick(now);
    if(page==='leaders4915'&&!developerMode4920)tickMineProfile4956(now,reduceMotion.matches);
  }
  // Expiry still runs even outside the mining tab. No work for expired combos.
  const remaining=combo?Math.max(0,1-(now-lastTap)/comboWindow(state)):0;
  if(combo&&remaining===0&&!(combo>=6&&perks498(state.activeSkin).myth&&serverTime()>=(heartPreview?.guard498||0)&&now-lastTap<=5000))combo=0;
  if(!playing)return;
  const changed=meterCombo4940!==combo||meterLanguage4940!==window.en44;
  if(changed){
    meterCombo4940=combo;meterLanguage4940=window.en44;
    text4940($('comboText'),format(combo));
    text4940($('multiplier'),'×'+comboMultiplier(combo).toLocaleString(window.en44?'en-US':'ru-RU'));
  }
  // The progress indicator is quantized to one percent, without redundant DOM writes.
  if(changed||now-meterFrame4940>=32){
    meterFrame4940=now;const meter=$('rhythmMeter'),value=Math.round(remaining*100);
    if(meter.value!==value)meter.value=value;
  }
}
requestAnimationFrame(tick);
setInterval(() => {
  if(!signedIn || document.hidden)return;
  const elapsed=Math.max(0,Math.floor((serverTime()-state.lastSave)/1000));
  previewAuto=state.oreEconomy4970?0:auto42(state,Math.min(offlineLimit48,elapsed),state.lastSave+Math.min(offlineLimit48,elapsed)*1000);
  if(page==='click'){
   const meter=heartPreview||state,perk=perks498(meter.activeSkin),left=meter.rushKey===meter.activeSkin?Math.ceil((meter.rushEnd-serverTime())/1000):0;
   text4940($('meter498'),perk.tap?' · +'+perk.tap+'%'+(perk.rush?(left>0?' · ×2 ('+left+')':' · '+(meter.charge498||0)+'/200'):''):'');
   text4940($('power'),'+'+money26(tapReward(heartPreview||state,1,pendingTaps.length+(outstanding?.gaps?.length||0),serverTime())));
   text4940($('autoRate'),autoDisplay4970(state));
  }
  paintBalance();
  if(page==='cabin'){mineController4925?.render();industryUI4968?.render();}
  if(page==='cases'&&caseKeys.some(k=>$('buy-count-'+k).disabled&&projectedBalance()>=cases[k].cost*100))render();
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
const projectedBalance = () => state.coins*100+(state.cents||0) + pendingCoins + sendingCoins + previewAuto;
function paintBalance() {
  const balance=projectedBalance();
  text4940($('coins'),state.unlimited?'∞':balance>=1e7?compact42(balance/100):money26(balance));
  text4940($('coinLabel'),!state.unlimited && (pendingCoins || sendingCoins || previewAuto) ? 'Токины ≈' : 'Токины');
}
const localPlayerKey = () => currentPlayerId + (state.resetVersion ? '_reset'+state.resetVersion : '');
const queueKey = () => 'goldrush_minute_v1_' + localPlayerKey()+(state.resetEpoch4918?'_epoch'+state.resetEpoch4918:'');
function saveQueue() {
  try {
    if (!pendingTaps.length && !outstanding) localStorage.removeItem(queueKey());
    else localStorage.setItem(queueKey(), JSON.stringify({
      at: Date.now(), outstanding, doubles, gaps: pendingTaps
    }));
  } catch { /* Storage can be disabled in a WebView. */ }
}
function restoreQueue() {
  try {
    const saved = JSON.parse(localStorage.getItem(queueKey()));
    if (!saved || Date.now() - saved.at > 86400000) return;
    if (saved.outstanding?.type === 'tapMinute' && Array.isArray(saved.outstanding.gaps))
      outstanding = saved.outstanding;
    if (Array.isArray(saved.gaps) && saved.gaps.length <= 1300) {
      pendingTaps.push(...saved.gaps);
      if(state.levels.duo && Array.isArray(saved.doubles))doubles.push(...saved.doubles);
    }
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
  if((state.resetEpoch4918||0)!==(data.state.resetEpoch4918||0)){
    stopComboFx4939();pendingTaps.length=0;doubles.length=0;pendingAttempts=[];pendingCoins=sendingCoins=0;outstanding=null;combo=0;lastTap=-Infinity;clearTimeout(tapTimer);tapTimer=undefined;
    confirm31='';draft493=null;undo4918=null;dirty43=false;target44=null;
    try{localStorage.removeItem(queueKey())}catch{}
    saveChest4920(null);savePurchase4924(null);lastChest4923=null;
  }
  state = data.state;
  if(state.levelMail4942?.length)$('badge47').hidden=false;
  receive26();
  refreshHearts();
  clockOffset = data.serverTime - Date.now();
  $('playerId').textContent = data.playerId;
  $('copyPlayerId').title=data.playerId;
  if(data.mythicIssued&&(!counts496||counts496.eye!==data.mythicIssued.eye||counts496.royal!==data.mythicIssued.royal||counts496.minecard_dragon!==(data.mineCardIssued4960||0)))odds28({...data.mythicIssued,minecard_dragon:data.mineCardIssued4960||0});
  if (changedSkin) updateCoin();
  render();
}
function report(error) {
  const banned=error.status===403&&/^Аккаунт заблокирован(?:[.:]|$)/.test(error.message);
  if (error.status === 401 || banned) {
    signedIn = false;
    stopComboFx4939();
    pendingTaps.length = 0;
    doubles.length=0;pendingAttempts=[];pendingCoins=sendingCoins=previewAuto=0;
    outstanding = null;
    clearTimeout(tapTimer);tapTimer=undefined;
    if(currentPlayerId)saveQueue();
    document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
    $('gameShell').hidden = true;
    $('entry').hidden = false;
    $('signInAgain').hidden = error.status===401;
    $('entryMessage').textContent = error.message;
  } else toast(error.message);
}

async function send(payload) {
  const data = await api(payload);
  applySnapshot(data);
  if(['skin','upgrade35','upgrade','mineAction4925','openCases','openSkinChest','openRoyalChest','openMineCardChest','openBatch4923','buyCases','buySkinChest','buyRoyalChest','buyMineCardChest','buyPetChest4935','equipPet4935','rubies411'].includes(payload.type))guidanceEvent4934('resolved',page);
  if(payload.resume && data.mined) companionMessage('happy','С последнего сохранения я добыл '+money26(data.mined)+' токинов!',4900);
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
    outstanding = { type:'tapMinute', voiceDay, gaps:pendingTaps.splice(0), doubles:doubles.splice(0), requestId:crypto.randomUUID(),
      ...(state.resetEpoch4918?{resetEpoch4918:state.resetEpoch4918}:{}),tail: Number.isFinite(lastTap) ? Math.min(60000, Math.max(0, Math.round(performance.now()-lastTap))) : 0 };
    pendingAttempts = [];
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
      if(error.status===409){try{await send({type:'sync',voiceDay});}catch{}}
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

  if(result.levelReward4942?.koins&&next>level)toast('Новая награда за уровень в почте!');
  if (result.accepted < sent) {
    combo = 0;
    companionMessage('alert', 'Часть слишком быстрых нажатий не засчиталась.', 2200);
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
  return enqueue(async () => {
    await flushTaps();
    if (!signedIn) return;
    const command=type==='exchange'?'exchange35':type==='upgrade'&&upgrades[details.key].stepTenths?'upgrade35':type;
    const result = await send({ type:command, ...details, requestId:crypto.randomUUID() });
    outcome(type,result,details.key);
    if (type === 'openCases') showReward(result);
    else if (type === 'buyCases') receipt($('case-buy-'+details.key),result.count);
    else if (type === 'skin') toast('Выбрана монета: ' + result.name);
    else if(type==='exchange'||type==='sellDuplicates4915')toast('Получено '+result.gems+' рубинов');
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
const marketMoney4915=n=>format(n);
function parse26(raw){const n=Number(raw.trim());return /^\d+$/.test(raw.trim())&&Number.isSafeInteger(n)&&n>=1?n:null}
const serial26=n=>'№'+String(n).padStart(6,'0');
const date26=at=>new Date(at).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
let log26=[],mailCursor=0;
function persistLog(){
  try{localStorage.setItem('iiwii26-'+localPlayerKey(),JSON.stringify({log26,mailCursor}))}catch{}

  if($('chat26').open&&!$('logPane').hidden){
    const box=$('messages26'),bottom=box.scrollHeight-box.clientHeight-box.scrollTop<32,pos=box.scrollTop;
    showLog();box.scrollTop=bottom?box.scrollHeight:pos;
  }
}
function restoreLog(){
  log26=[];mailCursor=0;
  try{
    const saved=JSON.parse(localStorage.getItem('iiwii26-'+localPlayerKey()));
    if(Array.isArray(saved?.log26)){log26=saved.log26;mailCursor=saved.mailCursor||0}
  }catch{}
}
function record26(text,at=Date.now()){
  if(!text||!currentPlayerId||log26.at(-1)?.text===text&&at===log26.at(-1)?.at)return;
  log26.push({text,at,read:false});log26=log26.slice(-500);persistLog();
}
function receive26(){
  let newest;
  for(const msg of state.mail||[])if(msg.id>mailCursor){
    mailCursor=msg.id;record26(msg.text,msg.at);newest=msg.text;
  }
  if(newest){companionLine.textContent=newest.replace(/ №[0-9]+/g,'');until=performance.now()+5300;priority=4;}
}
function showLog(){
  const box=$('messages26');box.replaceChildren();
  for(const m of [...log26].sort((a,b)=>a.at-b.at)){
    const row=document.createElement('article'),time=document.createElement('small'),line=document.createElement('p');
    time.textContent=date26(m.at)+(m.read?'':'  •  Новое');
    line.textContent=m.text.replace(/ №[0-9]+/g,"");
    row.append(time,line);box.append(row);
  }
  if(!log26.length)box.textContent='Здесь появятся мои сообщения.';
}
let dressSlot=-1,dressKey='',onlyMine=false,busyDress=false,dressConfirm=false,dressPage4926=0;
const unitDress={hearts:'коинов',gems:'рубинов'};
const costDress=i=>format(i.price)+' '+(i.currency==='hearts'?koinIcon:rubyIcon);
const itemDress=()=>closet.find(i=>i.key===dressKey);
function paintMainMine4926(){
 const level=state.mine4925?.depth||0,canvas=$('mineMainBg4926');
 if(!canvas||!state.mine4925||mainMineDepth4926===level)return;
 mainMineDepth4926=level;canvas.hidden=true;focusPanorama4947(level);
 companion.style.setProperty('--mine-floor',(mineFloorRatio4956(level,true)*100)+'%');
 if(state.mine4925){const ctx=canvas.getContext('2d');ctx.setTransform(2,0,0,2,0,0);canvas.hidden=!drawTexturedMine4926(ctx,level,90)}
}
function paintOutfit(){
 delete companion.dataset.newmine;$("mineWalker4925").hidden=true;
 const elf=$('mainElf4950');elf.hidden=!state.mine4925;companion.dataset.elf4950=state.mine4925?'yes':'no';
 if(state.mine4925){const m=state.mine4925,stamp=m.robot+':'+m.pick;if(elf.dataset.stamp!==stamp){elf.dataset.stamp=stamp;paintElfCanvas4950(elf,m.robot,m.pick,elfIdlePose4950(),0)}return}
 const appearance=state.mine4925?'progress':appearanceMode4927(state.appearance4927);
 const look=equippedLook4927(state.mine4925?.robot||0,state.outfit,appearance);
 const stamp=JSON.stringify(look),el=$('costume');
 if(state.mine4925){const level=state.mine4925.robot;companion.style.setProperty('--suit-glow',mineSpec4925('robot',level).accent);companion.style.setProperty('--suit-strength',Math.min(8,level/12)+'px');}
 const paint=shellPaint4927(state.shellColor,appearance,state.mine4925?.robot||0);
 if(paint){document.documentElement?.style?.setProperty('--body31',paint.paint);document.documentElement?.style?.setProperty('--edge31',paint.edge)}
 if(el.dataset.stamp!==stamp){
    el.dataset.stamp=stamp;el.innerHTML=clothesMarkup(look,true);
    $('walker').dataset.hat=look[0]?'yes':'no';
 }
}
function drawDress(){
 const appearance=appearanceMode4927(state.appearance4927);
 const i=itemDress(),have=state.clothes?.[dressKey],equipped=appearance!=='base'&&!!i&&state.outfit?.[i.slot]===dressKey;
 const look=equippedLook4927(state.mine4925?.robot||0,state.outfit,i&&appearance==='base'?'classic':appearance);
 const paint=shellPaint4927(state.shellColor,i&&appearance==='base'?'classic':appearance);
 $('dummy').style.setProperty('--body31',paint.paint);$('dummy').style.setProperty('--edge31',paint.edge);
 for(const b of $('appearance4927').querySelectorAll('button')){b.setAttribute('aria-pressed',String(b.dataset.appearance===appearance));b.disabled=busyDress}
 if(i)look[i.slot]=dressKey;
 $('dummyGear').innerHTML=clothesMarkup(look,true);
 $('dummy').dataset.hat=look[0]?'yes':'no';
 $('closetCount').textContent=closet.filter(j=>state.clothes?.[j.key]).length+' / '+closet.length;
 $('dressTitle').textContent=i?(i.mythic?'Мифическое · ':i.legendary?'Легендарное · ':'')+i.name:'Гардероб';
 $('dressFunds').innerHTML=i?(have?(equipped?'Надето':'Уже куплено'):'У тебя '+(state.unlimited?'∞':format(state[i.currency]))+' '+(i.currency==='hearts'?koinIcon:rubyIcon)):'';
 const btn=$('dressBuy');
 btn.disabled=busyDress||!i;
 btn.innerHTML=busyDress?'Сохраняю…':!i?'Нажми на вещь для примерки':equipped?'Снять':have?'Надеть':(dressConfirm?'Подтвердить · ':'Купить · ')+costDress(i);
 $('dressCancel').hidden=!i;
 $('dressMine').textContent=onlyMine?'Все вещи':'Мои вещи';
 const items=closet.filter(j=>(dressSlot===-1||j.slot===dressSlot)&&(!onlyMine||state.clothes?.[j.key])).sort((a,b)=>Number(!!b.isNew)-Number(!!a.isNew)||Number(b.currency==='hearts')-Number(a.currency==='hearts')||b.price-a.price||closet.indexOf(b)-closet.indexOf(a));
 const pages=Math.max(1,Math.ceil(items.length/24));dressPage4926=Math.min(dressPage4926,pages-1);
 $('dressPage4926').textContent=(dressPage4926+1)+' / '+pages;$('dressPrevious4926').disabled=!dressPage4926;$('dressNext4926').disabled=dressPage4926>=pages-1;
 $('dressGrid').innerHTML=items.slice(dressPage4926*24,dressPage4926*24+24).map(j=>
 '<button class="'+(j.mythic?'myth4915':j.legendary?'legend32':'')+'" data-gear="'+j.key+'" aria-pressed="'+(j.key===dressKey)+'"><span class="miniGear">'+art(j).replace('-14 -18 64 66',['-9 -33 54 54','-5 7 46 46','-7 -12 50 50','-14 -18 64 66','-14 -18 64 66'][j.slot])+'</span><strong>'+j.name+'</strong><small>'+(appearance!=='base'&&state.outfit?.[j.slot]===j.key?'Надето':state.clothes?.[j.key]?'В коллекции':costDress(j))+'</small></button>').join('');
}
function setDressTab(open){
 $('dressing').hidden=!open;$('logPane').hidden=open;
 $('logTab').setAttribute('aria-pressed',String(!open));$('dressTab').setAttribute('aria-pressed',String(open));
 dressConfirm=false;
 if(open){dressSlot=-1;dressKey='';onlyMine=false;dressPage4926=0;$('dressSlot').value='-1';$('dressGrid').scrollTop=0;$('dressNote').textContent='Нажми на вещь для примерки';drawDress()}
 else{showLog();$('messages26').scrollTop=$('messages26').scrollHeight}
}
function initDress(){
 $('appearance4927').onclick=async e=>{
  const b=e.target.closest('[data-appearance]');if(!b||busyDress||!signedIn||b.dataset.appearance===appearanceMode4927(state.appearance4927))return;
  busyDress=true;dressKey='';dressConfirm=false;drawDress();
  try{await enqueue(async()=>{await flushTaps();if(!signedIn)throw Error('Войди заново');await send({type:'dress',mode:'appearance',key:b.dataset.appearance,requestId:crypto.randomUUID()})});$('dressNote').textContent='Облик сохранён'}
  catch(e){$('dressNote').textContent=e.message;toast(e.message)}
  finally{busyDress=false;drawDress()}
 };
 $('dressTab').onclick=()=>setDressTab(true);
 $('logTab').onclick=()=>setDressTab(false);
 $('dressSlot').innerHTML='<option value="-1">Все вещи</option>'+slots.map((label,n)=>'<option value="'+n+'">'+label+'</option>').join('');
 $('dressSlot').value=String(dressSlot);
 const reset=()=>{
   dressKey='';dressPage4926=0;
   dressConfirm=false;$('dressNote').textContent='Нажми на вещь для примерки';drawDress();$('dressGrid').scrollTop=0;
 };
 $('dressSlot').onchange=e=>{dressSlot=Number(e.target.value);reset()};
 $('dressMine').onclick=()=>{onlyMine=!onlyMine;reset()};
 $('dressPrevious4926').onclick=()=>{dressPage4926=Math.max(0,dressPage4926-1);drawDress();$('dressGrid').scrollTop=0};
 $('dressNext4926').onclick=()=>{dressPage4926++;drawDress();$('dressGrid').scrollTop=0};
 let dressTap4916=null;
 $('dressGrid').onclick=e=>{
  const b=e.target.closest('[data-gear]');if(!b||busyDress)return;
  const hit=double4916(dressTap4916,b.dataset.gear);dressTap4916=hit.next;
  dressKey=b.dataset.gear;dressConfirm=false;$('dressNote').textContent='Примерка · бонусов к добыче нет';drawDress();
  if(hit.double&&(state.appearance4927==='base'||state.outfit?.[itemDress()?.slot]!==dressKey)){dressConfirm=true;$('dressBuy').click()}
 };
 $('dressCancel').onclick=()=>{dressKey='';dressConfirm=false;dressTap4916=null;$('dressNote').textContent='Покупка отменена';drawDress()};
 $('dressBuy').onclick=async()=>{
   if(busyDress||!signedIn)return;
   const i=itemDress();if(!i)return;
   const mode=state.appearance4927!=='base'&&state.outfit?.[i.slot]===i.key?'remove':state.clothes?.[i.key]?'equip':'buy';
   if(mode==='buy'&&!state.unlimited&&i.price>(i.currency==='hearts'?heartPreview:state)[i.currency]){
     $('dressNote').textContent='Недостаточно '+unitDress[i.currency]+'. Не хватает '+format(i.price-(i.currency==='hearts'?heartPreview:state)[i.currency]);toast($('dressNote').textContent);return;
   }
   if(mode==='buy'&&!dressConfirm){dressConfirm=true;$('dressNote').textContent='Купить и надеть «'+i.name+'»?';drawDress();return}
   busyDress=true;dressConfirm=false;drawDress();
   try{
    await enqueue(async()=>{await flushTaps();if(!signedIn)throw Error('Войди заново');
      await send({type:'dress',mode,key:i.key,currency:i.currency,price:i.price,requestId:crypto.randomUUID()})});
    $('dressNote').textContent=mode==='remove'?'Снято · вещь остаётся у тебя':mode==='buy'?'Куплено и надето':'Надето';
   }catch(e){$('dressNote').textContent=e.message;toast(e.message);if(e.status===401)report(e)}
   finally{busyDress=false;drawDress()}
 };
}

function openLog(){document.querySelector('#dock28 [data-tab="cabin"]').click();$('mine-card-robot')?.scrollIntoView({block:'nearest'})}
const sections26={all:'Рынок',stock:'Продать',mine:'Мои сделки'};
const labels26={list:'Выставить',cancel:'Снять с продажи',buy:'Купить',bid:'Предложить цену',accept:'Принять',reject:'Отклонить',withdraw:'Отозвать',trail:'Владельцы'};
let view26='all',sheet26=0,piece26=0,back26=null,rows26=[],busy26=false,last26=-Infinity,next26=0,operation26=null,request26=0;
const action26=(type,index,label=labels26[type])=>'<button data-do="'+type+'" data-n="'+index+'">'+label+'</button>';
let selected27;
function draw26(result){
  rows26=result.rows;
  $('lots26').innerHTML=rows26.map((r,j)=>{
    const s=skins[r.skin], own=r.seller===currentPlayerId;
    const star=!own&&['all','favorites'].includes(view26);
    const price=view26==='history'?(own?'Продано':'Куплено')+' · '+(r.currency==='gold'?money26(r.price)+' токинов':marketMoney4915(r.price)):
      view26==='stats'?(r.low?'от '+marketMoney4915(r.low):'Нет лотов'):
      view26==='offers'?(own?'Предлагают ':'Моя цена ')+marketMoney4915(r.amount):
      r.price?marketMoney4915(r.price):'Выставить';
    return '<article class="tile27">'+(star?'<button class="star27" aria-label="Избранное" aria-pressed="'+!!r.favorite+'" data-n="'+j+'" data-do="star">'+(r.favorite?'★':'☆')+'</button>':'')+
      '<button class="item27" data-do="details" data-n="'+j+'"><img src="assets/'+s.image+'.png" alt=""><strong>'+s.name+'</strong><small style="color:'+s.tier.color+'">'+s.tier.label+'</small><b>'+price+((r.price||r.low||r.amount)&&r.currency!=='gold'?' '+koinIcon:'')+'</b></button></article>';
  }).join('')||'<p class="empty26">'+(view26==='stock'?'Нет свободных легендарных или мифических скинов. Остальные скины из сундуков можно продать за рубины в коллекции.':'Здесь пока пусто.')+'</p>';
  $('more26').disabled=!result.more;$('less26').disabled=!sheet26;
  $('num26').textContent='Страница '+(sheet26+1);
  $('paging26').hidden=!sheet26&&!result.more;
  $('status26').textContent=({stats:'Минимальные цены · нажми на скин для графика',favorites:'Избранное',offers:'Баланс проверяется при принятии предложения.'})[view26]||($('kind26').value?skins[$('kind26').value].name:'');
}
function details27(r){
  selected27=r;
  const s=skins[r.skin],own=r.seller===currentPlayerId;
  const a=k=>action26(k,0),fee=Math.round(r.price/5);
  let body=r.price?marketMoney4915(r.price)+' '+koinIcon:'Из коллекции',actions='';
  if(view26==='history'){const currency=r.currency==='gold'?' токинов':' коинов',money=r.currency==='gold'?money26:marketMoney4915;body=date26(r.created)+'<br>'+(own?'Продано за '+money(r.price)+' · получено '+money(r.price-r.fee):'Куплено за '+money(r.price))+currency;}
  else if(view26==='stats'){
    body=chart28(r);actions=action26('find',0,'Смотреть лоты');
  }else if(view26==='offers'){
    body+=' · предложение '+marketMoney4915(r.amount);actions=own?a('accept')+a('reject'):a('withdraw');
  }else if(own){
    if(r.lot)body+='<br>После комиссии '+marketMoney4915(r.price-fee);
    actions=r.lot?a('cancel'):a('list');
  }else actions=a('buy')+(r.price>1?a('bid'):'');
  $('detail27').innerHTML='<button type="button" class="info497" data-market-info aria-label="Характеристики скина">i</button><img src="assets/'+s.image+'.png" alt=""><h2>'+s.name+'</h2><span style="color:'+s.tier.color+'">'+s.tier.label+(s.limit?' · тираж '+s.limit:'')+'</span><p>'+body+'</p><div class="buttons26">'+actions+'</div>';
  $('card27').showModal();
}
function filters26(){
  const f={type:'market',view:view26,page:sheet26,piece:piece26};
  if(!$('filter26').hidden){
    f.query=$('query27').value;f.skin=$('kind26').value; f.tier=Number($('tier26').value);f.sort=$('sort26').value;
    for(const k of ['min','max']){
      const raw=$(k+'26').value;
      if(raw&&view26!=='stock'){f[k]=parse26(raw);if(!f[k])throw Error('Введи цену от 1 коина (целое число).');}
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
    if(view26==="stock"&&sheet26>0&&!data.result.rows.length){switch26("stock",sheet26-1);return}
    draw26(data.result);last26=Date.now();
  }catch(e){if(ticket===request26)$('status26').textContent=e.message;if(e.status===401)report(e)}
}
function switch26(view,n=0){
  view26=view;sheet26=n;rows26=[];$('lots26').replaceChildren();
  const mine=['mine','history','offers'].includes(view);
  $('sub27').hidden=!mine;if(mine)$('group27').value=view;
  $('search27').hidden=mine;
  $('paging26').hidden=true;$('fold27').hidden=true;
  $('filter26').hidden=!['all','favorites','stock'].includes(view);
  $('range26').hidden=view==='stock';
  $('stars27').textContent=view==='favorites'?'Все лоты':'Избранное';
  $('prices27').textContent=view==='stats'?'Все лоты':'Цены';
  for(const b of $('sections26').children)b.setAttribute('aria-pressed',String(b.dataset.view===(mine?'mine':view==='stock'?'stock':'all')));
  refresh26();
}
function reset26(key=''){
  $('query27').value='';$('kind26').value=key;$('tier26').value='-1';$('sort26').value='new';
  $('min26').value=$('max26').value='';
}
function dealPrice(){
  const {type,r}=operation26;
  if(['list','bid'].includes(type))return parse26($('amount26').value);
  return type==='accept'?r.amount:r.price;
}
function chart28({first,days,low}){
 const head='<strong class="marketLow">'+(low?'Минимум на рынке · '+marketMoney4915(low)+' '+koinIcon:'Сейчас таких лотов нет')+'</strong>';
 const nums=days.filter(n=>n!=null);
 if(!nums.length)return head+'<small>За последние 7 дней сделок не было.</small>';
 const lo=Math.min(...nums),hi=Math.max(...nums);
 const y=n=>hi===lo?41:70-(n-lo)*58/(hi-lo);
 let last=null,svg='',labels='';
 days.forEach((v,i)=>{
   const x=22+42*i,date=new Date((first+i)*86400000).toISOString().slice(5,10).split('-').reverse().join('.');
   svg+='<text x="'+x+'" y="93" fill="#c9b6d3" text-anchor="middle" font-size="11">'+date+'</text>';
   labels+='<div>'+date+' · '+(v==null?'нет сделок':marketMoney4915(v))+'</div>';
   if(v==null){last=null;return}
   const color=last==null||last===v?'#ffd172':v>last?'#74e5ab':'#ff7987';
   if(last!=null)svg+='<line x1="'+(x-42)+'" y1="'+y(last)+'" x2="'+x+'" y2="'+y(v)+'" stroke="'+color+'" stroke-width="3"/>';
   svg+='<circle cx="'+x+'" cy="'+y(v)+'" r="4" fill="'+color+'"><title>'+date+' · '+marketMoney4915(v)+'</title></circle>';
   last=v;
 });
 return head+'<small>Средняя цена сделок за день · 7 дней, UTC</small><svg viewBox="0 0 296 101" role="img" aria-label="График средних цен"><path d="M10 12H286M10 41H286M10 70H286" stroke="#684269"/>'+svg+'</svg><details><summary>'+marketMoney4915(lo)+(lo===hi?'':' – '+marketMoney4915(hi))+' коинов · по дням</summary>'+labels+'</details>';
}
async function loadQuote28(op){
 const box=$('quote28');box.textContent='Сравниваю цены…';
 try{
   const data=await api({type:'market',view:'quote',skin:op.r.skin});
   if(operation26===op)box.innerHTML=chart28(data.result);
 }catch{if(operation26===op)box.textContent='Не удалось загрузить цены.'}
}

function previewDeal(){
  const {type,r}=operation26,n=dealPrice();
  const invalid=!n || (type==='bid'&&n>=r.price);
  $('approve26').disabled=invalid||busy26;
  $('cost26').textContent=invalid?(type==='bid'?'Цена от 1 коина и ниже цены лота.':'Минимум 1 коин.') :
    type==='list'||type==='accept'?'Комиссия '+marketMoney4915(Math.round(n/5))+' · получишь '+marketMoney4915(n-Math.round(n/5))+' коинов.':
    state.unlimited && (type==='buy'||type==='bid')?'Баланс ∞ · цена '+marketMoney4915(n)+' коинов.':
    type==='buy'?'Спишется '+marketMoney4915(n)+' коинов.':type==='bid'?'При согласии продавца спишется '+marketMoney4915(n)+' коинов. До этого предложение можно отозвать.':'Подтверди действие.';
  if(!invalid&&['list','buy','accept','bid'].includes(type))$('cost26').insertAdjacentHTML('beforeend',' '+koinIcon);
}
function choose26(type,r){
  if(!r||busy26)return;
  if(type==='find'){reset26(r.skin);switch26('all');return}
  operation26={type,r};
  if(type==='star'){commit26();return}
  $('quote28').hidden=type!=='list';
  if(type==='list')loadQuote28(operation26);
  $('title26').textContent=skins[r.skin].name;
  $('approve26').textContent=labels26[type];
  $('amount26').hidden=!['list','bid'].includes(type);
  $('amount26').value='';
  $('terms26').textContent=type==='list'?'Пока экземпляр на продаже, его нельзя выбрать. Если это последняя активная копия, включится серебряная монета.':type==='bid'?'Цена лота '+marketMoney4915(r.price):'';
  previewDeal();$('deal26').showModal();
}
async function commit26(){
  if(busy26||!operation26)return;
  const {type,r}=operation26;
  if(type==='list'||type==='accept'){
    const amount=dealPrice();
    if(!amount)return;
    if(operation26.confirmed!==amount){
      operation26.confirmed=amount;
      $('amount26').hidden=true;$('quote28').hidden=true;
      $('terms26').textContent='Вы уверены, что хотите '+(type==='list'?'выставить скин на продажу':'продать скин')+' за '+marketMoney4915(amount)+' коинов?';
      $('approve26').textContent='Подтвердить';
      previewDeal();return;
    }
  }
  const packet={type,piece:r.piece,lot:r.lot,bid:r.bid,on:!r.favorite,price:dealPrice(),currency:'koins',requestId:crypto.randomUUID()};
  busy26=true;$('approve26').disabled=true;
  try{
    await enqueue(async()=>{await flushTaps();if(signedIn)await send(packet)});
    toast(({list:'Лот выставлен',star:'Избранное обновлено',buy:'Покупка завершена',accept:'Сделка завершена',cancel:'Лот снят',bid:'Цена предложена',withdraw:'Предложение отозвано',reject:'Предложение отклонено'})[type]);
  }catch(e){report(e)}
  finally{busy26=false;operation26=null;if($('deal26').open)$('deal26').close();refresh26()}
}
function initMarket(){
  $('closeChat').onclick=()=>$('chat26').close();
  $('read26').onclick=()=>{log26.forEach(m=>m.read=true);persistLog()};
  $('sections26').innerHTML=Object.entries(sections26).map(([v,label])=>'<button data-view="'+v+'">'+label+'</button>').join('');
  $('sections26').onclick=e=>{if(e.target.dataset.view){reset26();switch26(e.target.dataset.view)}};
  $('tier26').innerHTML+=tiers.slice(4).map((t,i)=>'<option value="'+(i+4)+'">'+t.label+'</option>').join('');
  $('kind26').innerHTML+=tiers.flatMap(t=>Object.keys(t.items)).concat(royalCards,mineCards4960).filter(tradable).map(k=>'<option value="'+k+'">'+skins[k].name+'</option>').join('');
  $('rarity27').innerHTML+=tiers.map((t,i)=>'<option value="'+i+'">'+t.label+'</option>').join('');
  $('rarity27').onchange=()=>{lastSkinTap=null;skinPage=0;drawSkins()};
  $('group27').onchange=()=>switch26($('group27').value);
  $('filterBtn').onclick=()=>{$('fold27').hidden=!$('fold27').hidden};
  $('stars27').onclick=()=>{reset26();switch26(view26==='favorites'?'all':'favorites')};
  $('prices27').onclick=()=>{reset26();switch26(view26==='stats'?'all':'stats')};
  let timer;
  $('query27').oninput=()=>{clearTimeout(timer);const view=view26;timer=setTimeout(()=>{if(view===view26&&page==='market')switch26(view==='stats'?'all':view)},350)};
  $('close27').onclick=()=>$('card27').close();
  $('detail27').onclick=e=>{if(e.target.closest('[data-market-info]')){$('card27').close();about497(selected27.skin);return;}const b=e.target.closest('[data-do]');if(b){$('card27').close();choose26(b.dataset.do,selected27)}};
  $('less26').onclick=()=>switch26(view26,sheet26-1);
  $('more26').onclick=()=>switch26(view26,sheet26+1);
  $('filter26').onsubmit=e=>{e.preventDefault();switch26(view26)};
  $('reset26').onclick=()=>{reset26();switch26(view26)};
  $('refresh26').onclick=()=>{if(Date.now()-last26>=10000)refresh26()};
  let marketTap4916=null,marketTimer4916;
  $('lots26').onclick=e=>{
    const b=e.target.closest('[data-do]');if(!b)return;
    const r=rows26[b.dataset.n];if(!r)return;
    clearTimeout(marketTimer4916);
    if(b.dataset.do!=='details'){marketTap4916=null;choose26(b.dataset.do,r);return}
    if(!['all','favorites'].includes(view26)||r.seller===currentPlayerId||!r.lot){marketTap4916=null;details27(r);return}
    const hit=double4916(marketTap4916,r.lot);marketTap4916=hit.next;
    if(hit.double){choose26('buy',r);return}
    marketTimer4916=setTimeout(()=>{marketTap4916=null;if(page==='market'&&rows26.includes(r))details27(r)},400);
  };
  $('amount26').oninput=previewDeal;
  $('abort26').onclick=()=>$('deal26').close();
  $('approve26').onclick=commit26;
  setInterval(()=>{
    if(page!=='market'||document.hidden)return;
    const sec=Math.max(0,Math.ceil((next26-Date.now())/1000));
    $('clock26').textContent='Обновление через '+sec+' с';
    $('refresh26').disabled=Date.now()-last26<10000;
    if(!sec&&!$('card27').open&&!busy26&&!$('deal26').open)refresh26();
  },1000);
}

async function signIn() {
  const telegram = window.Telegram?.WebApp;
  if (!telegram?.initData || telegram.platform === 'unknown' || signingIn || signedIn) return;
  signingIn = true;
  $('signInAgain').hidden = true;
  $('entryMessage').textContent = 'Проверяем аккаунт Telegram…';
  setupTelegram();
  try{sessionStorage.removeItem('test36')}catch{}
  api=createGameApi(telegram.initData,false,report);
  try {
    const data = await api({ type:'sync' });
    state = data.state;
    currentPlayerId = data.playerId;
    developerMode4920=false;adminApi4920=state.canTest?createGameApi(telegram.initData,true):null;
    $('profiles36').hidden=!state.canTest;
    $('personal36').setAttribute('aria-pressed','true');
    $('developer4920').setAttribute('aria-pressed','false');
    $('personal36').onclick=()=>{setDeveloper4920(false);$('options42').close()};
    $('developer4920').onclick=()=>{setDeveloper4920(true);$('options42').close()};
    restoreChest4920();restoreLastChest4923();restorePurchase4924();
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
    document.querySelector('#dock28 [data-tab="click"]').click();
    layoutDirty=true;lastActivity=performance.now();
    companionMessage('happy',data.mined ? 'С последнего сохранения я добыл '+money26(data.mined)+' токинов!' :
      'До следующего уровня '+(xpNow().need-xpNow().remain)+' XP.',5000,performance.now(),0);
    if(!log26.some(m=>m.text.includes('«First Ray» теперь')))record26('«First Ray» теперь в коллекции за 150 коинов и 250 рубинов.');
    if(window.firstLanguage45)await new Promise(resolve=>{
      const dialog=$('language45');
      dialog.oncancel=e=>e.preventDefault();
      dialog.onclick=e=>{
        if(!e.target.value)return;
        window.firstLanguage45=false;
        $('lang44').value=e.target.value;$('lang44').onchange();dialog.close();resolve();
      };
      dialog.showModal();
    });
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
  const interval = resume ? 3000 : page==='cabin'&&state.oreEconomy4970 ? 10000 : 60000;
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
  if (signedIn && (pendingTaps.length || outstanding)) {saveQueue();enqueue(flushTaps).catch(report);}
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {stopComboFx4939();mineSound4948.stop();saveBeforeExit();}
  else synchronize(true);
});
window.addEventListener('pagehide', saveBeforeExit);

// A single clock drives the room, in sync with the existing game loop.
let roomStart=0,dirty43=false,roomFrame=-100,catalog31='',confirm31='',busy31=false;
let roomCtx;
let draft493=null,stock4917=false,undo4918=null,chooseRoom4918=null;
function begin493(key,editing=false){
 confirm31=key;
 draft493=(editing||roomBounds(key)&&furnishings[key]?.kind!=='chandelier4915')?{key,editing,anchors:anchors42(),turns:0,pos:null}:null;
}
function selected4917(){
 if(!confirm31)return null;
 if(furnishings[confirm31])return furnishings[confirm31];
 if(confirm31==='view39')return {name:'Окно'};
 if(confirm31==='coinRug')return {name:skins[state.coinRug]?.name||'Ковёр'};
 if(confirm31.startsWith('art:'))return {name:skins[confirm31.slice(4)]?.name||'Картина'};
 return null;
}
function cancelRoom4917(){
 if(busy31)return;
 confirm31='';draft493=null;
 if($('pieces33'))$('pieces33').dataset.stamp='';
 renderCabin();
}
function existingPacket4917(d,store=false){
 if(!d?.editing)return null;
 const {key,pos,turns,anchors}=d;
 if(store){
   if(key==='view39')return null;
   if(key==='coinRug')return state.coinRug?{type:'displaySkin',slot:'rug',key:state.coinRug}:null;
   if(key.startsWith('art:'))return {type:'displaySkin',slot:'frame',key:key.slice(4)};
   return {type:'decorate',key,mode:'remove',anchors};
 }
 const {x,y,shelf,host}=pos||{};
 return {type:'placeExisting4917',key,turns,anchors,place:pos?{x,y,shelf,host}:undefined};
}
async function commitExisting4917(store=false){
 if(busy31||drag33)return;
 const packet=existingPacket4917(draft493,store);if(!packet)return;
 if(!store&&!packet.place&&!packet.turns){cancelRoom4917();return}
 busy31=true;renderCabin();
 try{
   await enqueue(async()=>{await flushTaps();if(!signedIn)return;await send({...packet,requestId:crypto.randomUUID()});dirty43=true;confirm31='';draft493=null});
 }catch(e){undo4918=null;confirm31='';draft493=null;$('pieces33').dataset.stamp='';report(e)}
 finally{busy31=false;renderCabin()}
}
function preview493(key){
 return confirm31===key&&draft493?.key===key?draft493:null;
}
function proposal493(key){
 const d=preview493(key);
 if(!d)return {};
 const {x,y,host,shelf}=d.pos||{};
 return {mode:state.decorOwned?.[key]||!furnishings[key].cost?'equip':'buyPlaced',anchors:d.anchors,turns:d.turns,place:d.pos?{x,y,host,shelf}:undefined};
}
function showCatalog(kind){
  catalog31=kind;confirm31='';draft493=null;stock4917=false;
  $('catalog31').hidden=!kind;
  for(const name of ['paint','decor'])$(name+'31').setAttribute('aria-expanded',String(name===kind));
  renderCabin();
}
function setupCabin(){
  $('layout41').onclick=()=>roomAction33({type:'save43',anchors:anchors42()});
  $('arrange4918').onclick=()=>{if(busy31||drag33)return;undo4918=null;roomAction33({type:'layout41',auto:true,reorient4918:true})};
  $('undo4918').onclick=async()=>{
    if(busy31||drag33||!undo4918)return;const last=undo4918;undo4918=null;
    await roomAction33({type:'placeExisting4917',key:last.key,turns:0,anchors:anchors42(),place:last.pos});
  };

  $('stock4917').onclick=()=>{if(busy31)return;stock4917=!stock4917;confirm31='';draft493=null;renderCabin()};
  $('roomGroup').onchange=()=>{stock4917=false;confirm31='';draft493=null;$('catalog31').scrollTop=0;renderCabin()};
  dragSetup33();
  $('pieces33').addEventListener('touchmove',e=>{
    if(e.cancelable&&drag33)e.preventDefault();
  },{passive:false});
  setupWeather37();
  $('comfort39').onclick=()=>toast('Каждые 3 вещи дают уровень. На уровнях 2–5 Иви учится танцевать, загадывать желания, кланяться и танцевать в ритме.');
  $('wear31').onclick=()=>{confirm31='';draft493=null;renderCabin();openLog()};
  $('decor31').onclick=()=>showCatalog(catalog31==='decor'?'':'decor');
  function wardrobe45(shell){
    const panel=$('shell45'),slot=$('dock45');
    $('dressing').classList.toggle('colors45',shell);
    panel.hidden=!shell;
    $('clothes45').setAttribute('aria-expanded',String(!shell));
    if(shell)panel.append($('choice38'),$('catalog31'));
    else {$('life39').before($('choice38'));slot.after($('catalog31'))}
    showCatalog(shell?'paint':'');
    $('chat26').scrollTop=0;
  }
  $('paint31').onclick=()=>wardrobe45(true);
  $('clothes45').onclick=()=>wardrobe45(false);
  $('chat26').addEventListener('close',()=>{if(catalog31==='paint')wardrobe45(false)});
  $('choice38').onclick=e=>{
    if(e.target.closest('[data-back]')){cancelRoom4917();return}
    if(e.target.closest('[data-store]')){undo4918=null;commitExisting4917(true);return}
    if(e.target.closest('[data-rotate]')&&draft493){draft493.turns=(draft493.turns+1)%4;if(draft493.editing){undo4918=null;commitExisting4917();}else renderCabin();return}
    if(e.target.closest('[data-buy]')&&confirm31){if(draft493?.editing)commitExisting4917();else choose38(confirm31,true)}
  };
  let decorTap4916=null;
  $('catalog31').onclick=async e=>{
    const custom=e.target.closest('[data-room]');
    if(custom){
      const {room,key}=custom.dataset;
      if(room==='frame'&&state.frame?.includes(key)||room==='rug'&&state.coinRug===key){begin493(room==='frame'?'art:'+key:'coinRug',true);renderCabin();return}
      return roomAction33(room==='paper'?{type:'wallpaper',key}:{type:'displaySkin',slot:room,key});
    }
    const key=e.target.closest('[data-item]')?.dataset.item;
    if(!key)return;const hit=double4916(decorTap4916,key);decorTap4916=hit.next;
    return choose38(key,hit.double&&confirm31===key);
  };
  chooseRoom4918=choose38;
  async function choose38(key,buy){
    if(!key||busy31||drag33)return;
    const item=furnishings[key];
    const owned=!item.cost||state.decorOwned?.[key];
    const mode=!owned?'buy':state.decorOn?.[key]?'remove':'equip';
    if(mode==='remove'){
      if(confirm31===key&&draft493?.editing){if(buy)return commitExisting4917();return}
      begin493(key,true);renderCabin();$('room31').scrollIntoView({block:'center',behavior:'instant'});return;
    }
    if(mode!=='remove'){
      const shortage=item.cost*100-projectedBalance();
      if(!buy||confirm31!==key){
        if(confirm31!==key)begin493(key);renderCabin();
        if(item.paint){$('chat26').scrollTop=0;return}
        $('room31').scrollIntoView({block:'center',behavior:reduceMotion.matches?'instant':'smooth'});
        return;
      }
      if(!owned&&!state.unlimited&&shortage>0)return toast('Недостаточно токинов. Не хватает '+money26(shortage));
    }
    const proposal=buy&&mode!=='remove'?proposal493(key):{};
    busy31=true;renderCabin();
    try{
      await enqueue(async()=>{
        await flushTaps();
        if(signedIn){await send({type:'decorate',key,price:item.cost,mode,anchors:anchors42(),...proposal,requestId:crypto.randomUUID()});if(confirm31===key||!buy){confirm31='';draft493=null;}if(!item.paint)dirty43=true}
      });
    }catch(error){report(error)}
    finally{busy31=false;renderCabin()}
  };
}
function renderCabin(){
  if(reduceMotion.matches)roomFrame=-100;
  const preview=page==='cabin'&&selected4917();
  const paint=preview?.paint?preview:furnishings[state.shellColor]||furnishings.lilac;
  document.documentElement?.style.setProperty('--body31',paint.paint);
  document.documentElement?.style.setProperty('--edge31',paint.edge);
  if(page!=='cabin')return;
  care42(typeof serverTime==='function'?serverTime():Date.now());
  const gear=$('gear31');
  if(gear.dataset.stamp!==$('costume').dataset.stamp){
    const worn=state.outfit||{};
    // Place each accessory on its own depth plane, sharing the body rotation.
    gear.innerHTML=clothesMarkup({0:worn[0],1:worn[1],2:worn[2]});
    $('cape46').innerHTML=clothesMarkup({3:worn[3]});
    $('aura46').innerHTML=clothesMarkup({4:worn[4]});
    const rear=$('pet31').querySelector('.back42');
    if(rear)rear.innerHTML=clothesMarkup({0:worn[0]});gear.dataset.stamp=$('costume').dataset.stamp;
    $('pet31').dataset.hat=state.outfit?.[0]?'yes':'no';
  }
  paintRoom33();
  $('studio33').hidden=catalog31!=='decor';
  $('layout41').hidden=true;
  $('layout41').disabled=busy31;
  $('choice38').hidden=!preview;
  $('arrange4918').disabled=busy31; $('undo4918').hidden=!undo4918; $('undo4918').disabled=busy31;
  if(preview){
      const owned=!preview.cost||state.decorOwned?.[confirm31],editing=draft493?.editing;
      const canTurn=!!draft493&&!!roomBounds(confirm31)&&!roomBounds(confirm31).fixed&&!roomBounds(confirm31).door&&!!furnishings[confirm31]&&preview.group!=='pet38';
      $('choice38').innerHTML='<b>'+preview.name+'</b><button data-back>Отмена</button>'+
       (!editing?'<button data-buy>'+(owned?'Установить':'Купить · '+format(preview.cost)+' '+gold498())+'</button>':'')+
       (canTurn?'<button data-rotate>Повернуть</button>':'')+
       (editing&&confirm31!=='view39'?'<button data-store>На склад</button>':'');
      if(draft493&&roomBounds(confirm31)&&!roomBounds(confirm31).fixed)$('choice38').innerHTML+='<small>'+(editing||owned?'Перетащи и отпусти — место сохранится.':'Перетащи для примерки, затем купи.')+'</small>';
      for(const button of $('choice38').querySelectorAll('button'))button.disabled=busy31;
  }
  if(!catalog31)return;
  $('catalog31').classList.toggle('palette32',catalog31==='paint');
  const tab=catalog31==='paint'?'paint':stock4917?'stock4917':$('roomGroup').value;
  $('stock4917').setAttribute('aria-pressed',String(stock4917));
  for(const button of $('groups44').children)button.setAttribute('aria-pressed',String(button.dataset.group===tab));
  if(stock4917)$('help33').textContent='Выбери предмет, затем перетащи в нужное место.';
  const prefix=stock4917?'':customMenu33(tab);
  const catalogMarkup=prefix+Object.entries(furnishings).filter(([key,v])=>key!=='sparks'&&(!v.copyOf||state.decorOwned?.[key]||state.decorOwned?.[v.previousCopy])&&(stock4917?!!roomBounds(key)&&!v.paint&&(!v.cost||state.decorOwned?.[key])&&!state.decorOn?.[key]:tab===(v.section|| (v.paint?'paint':['rug','floor','pet38','window'].includes(v.group)?v.group:['aurora','sparks'].includes(key)?'window':'decor')))).map(([key,v])=>{
    const owned=!v.cost||state.decorOwned?.[key], active=v.paint?(state.shellColor||'lilac')===key:state.decorOn?.[key];
    const text=owned?(active?(v.paint?'Выбран':'В комнате'):(v.paint?'Выбрать':'На складе')):
      format(v.cost)+' ' + gold498() + '';
    const swatch=v.paint?'<i style="--body31:'+v.paint+';--edge31:'+v.edge+'"></i>':'';
    return '<button data-item="'+key+'" class="'+(confirm31===key?'confirm31':'')+'" '+(busy31||active&&v.paint?'disabled':'')+'>'+(swatch||'<span class="thumb38"></span>')+v.name+'<small>'+text+'</small></button>';
  }).join('');

  const markup4917=catalogMarkup||(stock4917?'<p>Склад пуст.</p>':'');
  if($('catalog31').dataset.markup4917===markup4917)return;
  $('catalog31').dataset.markup4917=markup4917;$('catalog31').innerHTML=markup4917;
  for(const slot of $('catalog31').querySelectorAll('.thumb38')){
    const k=slot.parentElement.dataset.item, box=roomBounds(k);
    if(furnishings[k].kind==='chandelier4915')chandelier4917(slot,k);
    else if(k==='tree')slot.innerHTML='<img src="assets/fir33.webp" alt="">';
    else if(furnishings[k].group==='rug')sprite38(slot,k,box);
    else if(box?.door)slot.innerHTML=door411(k);
    else if(box)sprite38(slot,k,box);
    else slot.classList.add(k,'sample38');
  }
}
// Keyframes are [sideways, lift, angle, width, height, gaze].
const gestures36={
 nod:[[0,0,0,1,.84],[0,0,0,1,1.03],[0,0,0,1,.91]],
 lookAround:[[-1,0,-7,1,1,-3],[0,0,0,1,1,0],[1,0,7,1,1,3]],
 bounce:[[0,0,0,1.1,.8],[0,6,0,.9,1.12],[0,0,0,1.1,.87]],
 shuffle:[[-4,1,-7],[0,0,0],[4,1,7],[0,0,0],[-3,1,-6]],
 stretch:[[0,0,0,.95,1.2],[0,0,5,.94,1.18],[0,0,-5,.94,1.18]],
 curious:[[0,0,9,1,1,2],[1,1,19,1.06,1.06,3],[1,1,19,1.06,1.06,3]],
 wobble:[[-1,0,-11],[1,1,10],[-1,0,-7],[1,0,5],[0,0,-3]],
 float:[[0,4,-3],[1,6,0],[0,5,4],[-1,6,0],[0,4,-3]],
 bow:[[0,0,5,1,.95],[2,0,18,1,.67],[2,0,18,1,.67],[0,0,5]],
 jumpTwice:[[0,0,0,1,.84],[-2,4,-9],[0,0,0,1.08,.8],[2,7,10],[0,0,0,1.1,.84]],
 spin:[[-2,0,-9,1,.91,-2],[0,3,8,1,1.05,2],[2,2,12],[0,0,-4]],
 sneak:[[-2,0,-6,1,.8,-2],[-4,0,0,1,.75,-3],[-4,1,3,1,.85,3],[0,0,0,1,.82,2]],
 beat:[[0,1,-8,1,.9],[0,2,-8],[0,0,9,1,.88],[0,2,9],[0,0,-8,1,.9],[0,2,-8]],
 balance:[[-3,0,-19],[1,0,5],[-2,0,-13],[2,0,9]],
 peek:[[0,0,0,1.1,.62],[0,0,0,1.1,.62],[0,2,0,.92,1.12,3],[0,2,0,1,1,-3]],
 glide:[[-3,2,-4],[-5,2,-8],[0,3,0],[5,2,8],[3,2,4]],
 surprised:[[0,0,0,1,.92],[0,4,0,1.15,1.15],[0,1,0,1.09,1.09],[0,0,0,1,.94]],
 scan:[[0,0,-3,1,.95,-3],[0,0,0,1,.95,0],[0,0,3,1,.95,3],[0,0,0,1,.95,0]],
 twirl:[[0,0,-6,1,.94,-2],[1,2,8,1,1.04,3],[0,0,0]],
 sneeze:[[-1,0,-10,1,1.08],[-2,0,-15,1,1.12],[2,0,17,1.1,.7],[0,0,4,1,.84],[-1,0,-5]],
 pendulum:[[3,1,12],[4,3,17],[0,4,0],[-4,3,-17],[-3,1,-12]],
 windUp:[[0,0,-6],[0,0,-16,1,.92],[0,0,-22,1.1,.8],[1,3,18],[0,0,-7]],
 tiptoe:[[0,0,0,.98,1.08],[1,1,6,.95,1.14,2],[1,1,6,.95,1.14,2],[0,0,0,.98,1.08]],
 rock:[[0,0,-8,1,.94],[0,0,0,1,1.05],[0,0,8,1,.94],[0,0,0,1,1.05]]
};
const moves36=Object.entries(gestures36);
function gesture36(seconds){
 const cycle=Math.floor(seconds/54),t=seconds%54;
 const slots=[[.4,4.6],[8.4,12.6],[16.2,17.9],[33.2,35.9],[50.4,53.7]];
 const i=slots.findIndex(([a,b])=>t>=a&&t<b);
 if(i<0)return null;
 const [a,b]=slots[i], [name,frames]=moves36[(cycle*5+i)%moves36.length];
 const u=(t-a)/(b-a)*(frames.length+1),j=Math.floor(u),f=(1-Math.cos(Math.PI*(u-j)))/2;
 const neutral=[0,0,0,1,1,0],end=neutral;
 const left=frames[j-1]||neutral,right=frames[j]||end;
 return [name,...neutral.map((v,k)=>(left[k]??v)*(1-f)+(right[k]??v)*f)];
}
let patted492=-Infinity;
let touch37=-Infinity,fireStart37=-Infinity,fireCycle37='',audio37=null,lastThunder37=-Infinity;
function setupWeather37(){
 const pet=$('pet31');
 const pat=()=>{
   patted492=touch37=performance.now();chirp44('pat');
   pet.classList.remove('happy37');void pet.offsetWidth;pet.classList.add('happy37');
 };
 pet.addEventListener('animationend',e=>{if(e.animationName==='pat37')pet.classList.remove('happy37')});
 pet.onclick=pat;
 pet.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pat()}};
 document.addEventListener('pointerdown',()=>{
   if(audio37?.state==='running')return;
   try{audio37??=new (window.AudioContext||window.webkitAudioContext)();audio37.resume().catch(()=>{})}catch{}
 },{passive:true});
}
function thunder37(){
 const a=audio37;
 if(!a||a.state!=='running'||!prefs44.sound44||!prefs44.rain44)return;
 const buffer=a.createBuffer(1,2*a.sampleRate,a.sampleRate),samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1;
 const noise=a.createBufferSource(),low=a.createBiquadFilter(),volume=a.createGain(),t=a.currentTime+.35;
 noise.buffer=buffer;low.type='lowpass';low.frequency.value=185;
 volume.gain.setValueAtTime(.001,t);volume.gain.linearRampToValueAtTime(.24,t+.12);
 volume.gain.exponentialRampToValueAtTime(.001,t+1.95);
 noise.connect(low).connect(volume).connect(bus44('rain44'));noise.start(t);
}
function weather37(time){
 const season=Math.floor(time/86400)%4,clock=time%3600,day=clock<3120?clock/6240:.5+(clock-3120)/960,phase=time%300/5;
 const snow=season===3&&phase>=9&&phase<49;
 const rain=season!==3&&phase>=12&&phase<(season===1?29:39);
 const storm=rain,bolt=storm&&(phase-12)%5<.09;
 const sun=Math.sin(day*Math.PI*2);
 return {time,season,phase,day,sun,snow,rain,storm,bolt,cold:snow||rain||sun<-.12,
  label:['Весна','Лето','Осень','Зима'][season]+' · '+(Math.abs(sun)<.2?(day>.25&&day<.75?'Закат':'Рассвет'):sun>0?'День':'Ночь')+' · '+(snow?'Снег':storm?'Гроза':rain?'Дождь':'Ясно')};
}
function react37(w,now,pet){

 const still=reduceMotion.matches;
 if(w.bolt&&w.time-lastThunder37>3){lastThunder37=w.time;thunder37()}
 const fire=!!state.decorOn?.hearth;
 const cycle=fire&&w.cold?'lit':'';
 if(cycle!==fireCycle37){
   fireCycle37=cycle;fireStart37=cycle?now:-Infinity;
 }
 const dt=(now-fireStart37)/1000;
 const reach=still?0:Math.max(0,Math.min(1,dt/1.8,(6-dt)/1.8));
 const run=reach>0&&reach<1;
 const pos=fire?position33('hearth'):{x:128,y:160};
 const tap=still||now<touch37||now-touch37>=670?0:Math.sin(Math.PI*(now-touch37)/670);
 const shake=still?0:w.bolt?Math.sin(now*.07)*1.2:w.snow&&reach===0 ? .32*Math.sin(now*.031):0;

 pet.dataset.weather=w.bolt?'shock':w.snow?'snow':w.rain?'rain':'clear';
 return {run,reach,dx:(pos.x+(pos.x>128?-30:30))/2.56,dy:Math.min(92,(pos.y+11)/2.56),
   lean:(pos.x>128?1:-1)*(run?11:dt<2.4?22:5),tap,shake,lit:w.cold&&(still||dt>=2.3)};
}
function drawWorld37(c,rect,l,w,weather,aurora){
 const {time:t,season:s,day,sun,rain,snow,bolt}=weather;
 const night=sun<0,light=Math.min(1,Math.abs(sun)*2.4);
 const fade=(a,b,f)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join(',')+')';
 const sky=c.createLinearGradient(0,10,0,112);
 const from=[[75,58,134],[240,126,111],[255,202,134]];
 const to=night?[[15,18,55],[51,56,112],[135,106,161]]:rain||snow?[[65,82,125],[112,137,166],[209,211,211]]:[[49,129,203],[113,202,238],[255,239,193]];
 from.forEach((a,i)=>sky.addColorStop(i/2,fade(a,to[i],light)));
 rect(l,0,w,114,sky);
 if(night)for(let i=0;i<46;i++)rect(l+i*47%w,17+i*i*13%56,1,1,'rgba(255,253,205,'+light*(.65+.35*Math.sin(t+i))+')');
 if(aurora&&night)for(let x=l;x<l+w;x++){
   const y=44+10*Math.sin(x*.078+t*.54)+4*Math.sin(x*.17-t*.4);
   for(let j=0;j<9;j++)rect(x,y-j*3,1,3,'rgba(73,255,194,'+(.54-j*.06)+')');
 }
 const cx=l+8+(w-16)*(day%0.5)*2,cy=76-42*Math.abs(sun);
 for(let j=-7;j<=7;j++){
   const a=Math.round(Math.sqrt(49-j*j));rect(cx-a,cy+j,2*a+1,1,night?'#fff5cf':'#ffdf63');
 }
 for(let i=0;i<5;i++){
   const x=l-34+(t*(2+i%3)+37*i)%(w+40),y=25+13*(i%3);
   const col=rain||snow?'#37466799':night?'#ada6db33':'#fff6ed99';
   rect(x,y,28,3,col);rect(x+4,y-3,19,3,col);rect(x+11,y-6,8,3,col);
 }
 for(let x=l;x<l+w;x++){
   const y=58+Math.abs(x-106)*.53+Math.sin(x*2)*1.5;
   rect(x,y,1,66,night?'#625282':'#738bb1');
   rect(x,y,1,Math.max(0,(s===3?17:8)-Math.abs(x-106)*.4+Math.sin(x)*3),'#d7cfef');
   rect(x,84+9*Math.cos(x*.082),1,45,night?'#393763':'#445f81');
 }
 const palette=[['#407454','#9bd468','#ffb3bf'],['#15584d','#56a85e','#b9db66'],['#8e3732','#ea7839','#ffbf53'],['#27445d','#749aac','#ecfaff']][s];
 for(let i=0;i<23;i++){
   const x=l+i*6,h=13+i*13%30;
   for(let j=0;j<h;j++){
     const a=Math.floor(j*.18+j%6*.38),sway=Math.sin(t*1.7+i)*1.25*(1-j/h);
     rect(x-a+sway,114-h+j,a*2+1,1,palette[0]);
     if(j%6<4)rect(x-a+sway,114-h+j,a+1,1,palette[j%6===2?2:1]);
   }
 }
 // Atmospheric perspective between the distant ridge and the village.
 for(let y=55;y<91;y++)rect(l,y,w,1,'rgba('+(night?'147,147,209':'255,241,212')+','+(y-55)/105+')');
 village38(rect,l,w,t,night,s);
 for(const side of [-1,1]){
   const edge=side<0?l:l+w-1;
   for(let j=0;j<3;j++){
     const base=edge-side*(2+j*4),height=42-j*10+(side===1?6:0);
     for(let h=0;h<height;h++){
       const spread=Math.floor(h*.21+Math.sin(h*.6)*1.6),x=base+Math.round(Math.sin(t*.75+j)*(1-h/height));
       rect(x-spread,114-height+h,spread*2+1,1,night?'#151b36':s===2?'#994536':'#185052');
       if(h%7<3)rect(x-spread,114-height+h,spread+1,1,night?'#33355a':s===3?'#dfedff':s===2?'#ec9842':'#55946a');
     }
   }
 }
 if(night)rect(l,55,w,60,'rgba(14,15,58,'+light*.51+')');
 if(!rain&&!snow&&!night)for(let i=0;i<3;i++){
   const x=l+(t*8+i*7)%w,y=47+i*3+Math.sin(t+i)*3;
   rect(x,y,1,1,'#362d51');for(const side of [-1,1])rect(x+side,y+Math.round(Math.sin(6*t+i)),1,1,'#362d51');
 }
 if(rain||snow||s===2||s===0)for(let i=0;i<(rain?80:snow?54:10);i++){
   const y=14+(i*37+t*(rain?94:snow?14:8))%102;
   const x=l+(w+i*29+Math.sin(t+i)*4+(rain?-y*.23:t*2))%w;
   if(rain){rect(x,y,1,3,'#d3efff99');rect(x-1,y+3,1,2,'#d3efff66')}
   else rect(x,y,i%2+1,1,snow?'#faffff':s===2?'#ffb546':'#ffd4e5');
 }
 if(bolt&&!reduceMotion.matches){
   rect(l,0,w,114,'#d4e5ff48');
   for(let j=0;j<38;j++)rect(138-j*.5+(j%13)*.8,26+j,2,1,'#fffcec');
 }
}

let scene492=-100;
function animateRoom(now){
  if(roomFrame>=0&&now-roomFrame<(reduceMotion.matches?1000:31))return;
  roomFrame=now;
  const seconds=reduceMotion.matches?0:Math.max(0,(now-roomStart)/1000);
  const t=seconds%54;
  const pet=$('pet31'),room=$('room31'),c=roomCtx??=$('weather31').getContext('2d');
  const weather=weather37(typeof serverTime==='function'?serverTime()/1000:seconds);
  const reaction=react37(weather,now,pet);
  const decor={...state.decorOn};
  if(confirm31&&furnishings[confirm31]&&!draft493?.editing){
    const group=furnishings[confirm31].group;
    if(group)for(const k of Object.keys(decor))if(furnishings[k]?.group===group)delete decor[k];
    decor[confirm31]=true;
  }
  if(drag33){$('speech42').hidden=true;if(routine39)routine39.route=null;}
  else life39(now,seconds,weather,pet,room,reaction,confirm31?state.decorOn||{}:decor);
  if(now-scene492<64&&now>=scene492)return;
  scene492=now;
  c.clearRect(0,0,256,256);
  const pixel=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
  const light=(x,y,r,col)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');
    pixel(x-r,y-r,r*2,r*2,g);
  };
  vista34(decor,weather);
  const animal=$('pieces33').querySelector('.animal38');
  if(animal){
    const canvas=animal.firstElementChild;
    animal38(canvas.getContext('2d'),animal.dataset.piece,seconds);
    const dx=Math.min(5,Number.parseFloat(animal.style.left)-11,89-Number.parseFloat(animal.style.left));
    animal.style.translate=(Math.max(0,dx)*room.clientWidth/100*Math.sin(seconds*.52))+'px 0';
    canvas.style.transform=Math.cos(seconds*.52)<0?'scaleX(-1)':'';
  }
  const fireLayer=$('pieces33').querySelector('.fire391');
  if(fireLayer)flame391(fireLayer,t,decor.hearth&&(reaction.lit||confirm31==='hearth'));
  
  c.globalCompositeOperation='source-over';
}

let planRoom41={};
let drag33=null;
function visual40(key,pos){
 const b=roomBounds(key);
 if(pos.shelf!==undefined){
   return onTop42(pos.host??'hearth',pos.shelf);
 }
 if(planRoom41[key]&&drag33?.key!==key)return {...planRoom41[key]};
 return floor40(key,b,pos.x,pos.y);
}
function turn41(key,x){return ((state.turns39?.[key]||0)+(preview493(key)?.turns||0))%4}
function position33(key){
 const base=roomBounds(key);
 const art=key.startsWith('art:');
 if(art){
   const i=state.frame.indexOf(key.slice(4));
   base.x=[25,231,68,188][i]??32;base.y=66;
 }
 if(furnishings[key]?.kind){
   const n=furnishings[key].tone;
   base.x=Math.max(base.left,Math.min(base.right,base.x+[0,-49,50][n]));
   base.y=Math.min(base.bottom,base.y+n*9);
 }
 const draftPosition=drag33?.key===key?drag33.pos:preview493(key)?.pos;
 const pos={...base,...state.placement?.[key],...draftPosition};
 if(draftPosition){pos.shelf=draftPosition.shelf;pos.host=draftPosition.host}
 if(art){pos.x=frameX(pos.x);pos.y=66;}
 if(pos.shelf!==undefined&&!state.decorOn?.[pos.host??'hearth'])delete pos.shelf;
 return pos;
}
async function roomAction33(packet){
 if(busy31)return;
 if(packet.type!=='placeExisting4917')undo4918=null;
 busy31=true;confirm31='';draft493=null;
 try{
  await enqueue(async()=>{
    await flushTaps();
    if(signedIn){
      const result=await send({...packet,requestId:crypto.randomUUID()});
      if(packet.type==='save43'&&result?.saved){dirty43=false;$('roomGroup').value='decor';$('groups44').scrollLeft=0;showCatalog('');$('room31').scrollIntoView({block:'center'});toast('Комната сохранена');chirp44('save')}
      else if(packet.type!=='feed42')dirty43=true;
    }
  });
 }catch(e){report(e)}
 finally{busy31=false;renderCabin()}
}
function customMenu33(tab){
 const help=$('help33');
 help.textContent=({
   decor:'Перетащи мебель — место сохранится. Коснись, чтобы повернуть или убрать на склад.',
   window:'Перетащи окно на стене.',paper:'Выбери оттенок и узор стены.',
   rug:'Ковром может стать скин, купленный за коины.',
   frame:'До четырёх картин из сундуков. Перетаскивай их вдоль стены.',
   ornaments:'Выбери до шести скинов для ёлки. Нажми ещё раз, чтобы снять.'
 })[tab]||'';
 if(['wood','soft','things','garden','decor','paint','floor','window','pet38'].includes(tab))return '';
 if(tab==='paper')return Object.entries(wallpapers).map(([k,[name,color]])=>
   '<button data-room="paper" data-key="'+k+'"><i style="--body31:'+color+';--edge31:#fff9"></i>'+name+((state.wallpaper||'lilac')===k?'<small>Выбрано</small>':'')+'</button>').join('');
 if(tab==='ornaments'&&!state.decorOn?.tree)return '<p>Поставь ёлку в разделе «Мебель и декор».</p>';
 const items=Object.keys(skins).filter(k=>state.ownedSkins[k]&&roomSkins(k).includes(tab));
 return items.map(k=>{
   const active=tab==='rug'?state.coinRug===k:state[tab]?.includes(k);
   return '<button data-room="'+tab+'" data-key="'+k+'" aria-pressed="'+!!active+'">'+skinImg(k)+skins[k].name+'<small>'+(active?'Снять':'Добавить')+'</small></button>';
 }).join('')||(tab==='rug'?'':'<p>В коллекции пока нет подходящих скинов.</p>');
}
function dragSetup33(){
 const layer=$('pieces33');
 layer.onclick=e=>{
   const key=e.target.closest('[data-piece]')?.dataset.piece;
   if(!key||catalog31==='decor'||confirm31||!roomBounds(key))return;
   touch37=performance.now();target44={key,until:touch37+13000};chirp44('go');
 };
 layer.onpointerdown=e=>{
   const node=e.target.closest('[data-piece]');
   if(!node||busy31||drag33||!e.isPrimary||catalog31!=='decor'||(confirm31&&!preview493(node.dataset.piece)&&!draft493?.editing))return;
   const key=node.dataset.piece;
   if(!roomBounds(key))return;
   if(!confirm31||confirm31!==key)begin493(key,true);
   const pos=position33(key),origin=visual40(key,pos);
   const original=pos.shelf!==undefined?{shelf:pos.shelf,host:pos.host}:unproject40(key,roomBounds(key),origin.x,origin.y);
   const occupied=Object.entries(planRoom41).filter(([k])=>k!==key).map(([k,p])=>footprint4918(k,furnishings,p,turn41(k))).filter(Boolean);
   drag33={node,key,draft:preview493(key),origin,start:pos,original,occupied,pos,id:e.pointerId,x:e.clientX,y:e.clientY,valid:true};
   layer.setPointerCapture(e.pointerId);node.classList.add('lifting33');
 };
 layer.onpointermove=e=>{
   if(!drag33||drag33.id!==e.pointerId)return;
   const d=drag33,b=d.start,f=256/layer.clientWidth;
   if(b.fixed||!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;
   d.moved=true;
   const px=d.origin.x+(e.clientX-d.x)*f,py=d.origin.y+(e.clientY-d.y)*f;
   d.pos=unproject40(d.key,b,px,py);
   delete d.pos.shelf;
   delete d.pos.host;
   if(small42(d.key)){
     let dist=18;
     for(const host of Object.keys(state.decorOn||{})){
       if(!state.decorOn[host]||!surface42(host))continue;
       for(const slot of [0,1]){
         if(slot&&furnishings[host].kind==='pouf')continue;
         if(Object.entries(state.placement||{}).some(([k,v])=>k!==d.key&&state.decorOn[k]&&(v.host??'hearth')===host&&v.shelf===slot))continue;
         const p=onTop42(host,slot),delta=Math.hypot(px-p.x,py-p.y);
         if(delta<dist){dist=delta;d.pos.host=host;d.pos.shelf=slot}
       }
     }
   }
   d.valid=true;
   if(d.pos.shelf===undefined&&footprint4918(d.key,furnishings,{x:px,y:py},turn41(d.key))){
     const spot=snapPlacement4918(d.key,furnishings,{x:px,y:py},d.occupied,turn41(d.key),26);
     if(spot)d.pos=unproject40(d.key,b,spot.x,spot.y);
     else d.valid=false;
   }
   d.node.classList.toggle('invalid4918',!d.valid);
   d.node.classList.toggle('snap37',d.valid&&d.pos.shelf!==undefined);
   if(d.key.startsWith('art:')){d.pos.x=frameX(d.pos.x);d.pos.y=66;}
   const center=d.key==='view39'?d.pos.x:position33('view39').x;
   const clearance=55;
   if(d.key==='view39'&&(state.frame||[]).some(k=>Math.abs(position33('art:'+k).x-center)<clearance)){
     d.valid=false;d.node.classList.add('invalid4918');
   }
   if(d.key.startsWith('art:')){
     const other=(state.frame||[]).filter(k=>'art:'+k!==d.key).map(k=>position33('art:'+k).x);
     d.pos.x=nearestFrame4916(d.pos.x,center,other,b.x);
   }
   place33(d.node,d.pos);
   if(surface42(d.key))for(const child of layer.children){
     const k=child.dataset.piece;
     if(state.placement?.[k]?.shelf!==undefined)place33(child,position33(k));
   }
 };
 layer.onpointercancel=layer.onlostpointercapture=layer.onpointerup=e=>{
   if(!drag33||drag33.id!==e.pointerId)return;
   const dragOrigin=drag33,{key,pos,start,node,moved}=drag33;
   drag33=null;node.classList.remove('lifting33','snap37');
   const tap391=!moved&&Math.hypot(e.clientX-dragOrigin.x,e.clientY-dragOrigin.y)<6;
   if(dragOrigin.draft){
     const d=preview493(key);
     if(d===dragOrigin.draft&&e.type==='pointerup'&&moved&&dragOrigin.valid){
       d.pos=pos;layer.dataset.stamp='';
       if(d.editing){undo4918={key,pos:dragOrigin.original};commitExisting4917();return}
       if(!furnishings[key]?.cost||state.decorOwned?.[key]){chooseRoom4918(key,true);return}
     }else if(moved&&e.type==='pointerup'&&!dragOrigin.valid)toast('Здесь не хватает места.');
     if(e.type!=='pointerup'&&d?.editing){confirm31='';draft493=null}
     layer.dataset.stamp='';renderCabin();return;
   }
   if(e.type==='pointerup'&&tap391&&furnishings[key]&&!start.door&&furnishings[key].group!=='pet38'){
     roomAction33({type:'turn39',key});return;
   }
   if(e.type==='pointerup'&&moved){
     layer.dataset.stamp='';
     roomAction33({type:'moveFurniture',key,anchors:anchors42(),x:pos.x,y:pos.y,shelf:pos.shelf,host:pos.host});
   }
   else {
     place33(node,start);
     if(surface42(key)){layer.dataset.stamp='';paintRoom33()}
   }
 };
}
function place33(node,position){
 const key=node.dataset.piece,{x,y}=visual40(key,position),shelf=position.shelf;
 const slope=x<128?'-20.8deg':'20.8deg';
 if(key.startsWith('art:')||key==='view39'||furnishings[key]?.group==='door')node.style.transform='translate(-50%,-100%) skewY('+slope+')';
 if(node.dataset.piece==='view39'){
   const view=$('vista34');
   view.style.left=x/2.56+'%';view.style.top=y/2.56+'%';
   view.style.transform='translate(-50%,-84%) skewY('+slope+')';
 }
 node.style.left=x/2.56+'%';node.style.top=y/2.56+'%';
 node.style.zIndex=shelf!==undefined?Math.round(visual40(position.host??'hearth',position33(position.host??'hearth')).y)+1:node.dataset.piece==='coinRug'||furnishings[node.dataset.piece]?.group==='rug'?1:Math.round(y);
}
function paintRoom33(){
 const layer=$('pieces33'),paper=$('paper33');
 if(!layer.replaceChildren)return;
 const [,color,pattern]=wallpapers[state.wallpaper]||wallpapers.lilac;
 paper.className=pattern;paper.style.backgroundColor=color;
 const draft=preview493(confirm31);
 layer.classList.toggle('editing33',catalog31==='decor'&&(!confirm31||!!draft));
 layer.classList.toggle('preview493',!!draft&&!draft.editing);
 if(drag33)return;
 const on={...state.decorOn};
 if(confirm31&&furnishings[confirm31]&&!furnishings[confirm31].paint&&!draft493?.editing){
   const group=furnishings[confirm31].group;
   if(group)for(const k of Object.keys(on))if(furnishings[k]?.group===group)delete on[k];
   on[confirm31]=true;
 }
 $('floor38').className=Object.keys(on).find(k=>on[k]&&furnishings[k]?.group==='floor')||'';
 room40($('loft40'),color,pattern,$('floor38').className);
 const keys=Object.keys(on).filter(k=>on[k]&&roomBounds(k));
 if(state.coinRug&&state.ownedSkins[state.coinRug]&&!keys.some(k=>furnishings[k]?.group==='rug'))keys.push('coinRug');
 for(const id of (state.frame||[]).slice(0,4))if(state.ownedSkins[id])keys.push('art:'+id);
 const stamp=JSON.stringify([keys,confirm31,draft,state.auto41,state.manual41,state.fixed42,state.turns39,on.arch,on.panorama,on.cottage,on.horizonPane,on.loftPane,on.clearPane,on.ivoryPane,state.placement,state.coinRug,state.ornaments]);
 if(layer.dataset.stamp===stamp)return;
 layer.dataset.stamp=stamp;
 const saved={...state.fixed42,...draft?.anchors};
 for(const key of keys){
   const pos=position33(key);
   if(pos.shelf!==undefined)saved[key]={shelf:pos.shelf};
   else if(state.manual41?.[key]||state.auto41===false&&state.placement?.[key]||preview493(key)?.pos)saved[key]=floor40(key,roomBounds(key),pos.x,pos.y);
 }
 planRoom41=plan41(keys,furnishings,saved,Object.fromEntries(keys.map(k=>[k,turn41(k)])));
 layer.replaceChildren();
 const windowNode=document.createElement('div');
 windowNode.dataset.piece='view39';windowNode.className='piece33 view39';
 windowNode.style.width=((on.panorama||on.horizonPane)?128:on.arch?82:on.cottage?104:92)*.51/2.56+'%';windowNode.style.height='23%';
 place33(windowNode,position33('view39'));windowNode.style.zIndex='0';layer.appendChild(windowNode);
 for(const key of keys){
   if(furnishings[key]?.kind==='chandelier4915'){addChandelier4915(layer,key);continue;}
   const box=position33(key),node=document.createElement('div');
   node.dataset.piece=key;node.className='piece33';place33(node,box);
   node.style.width=box.w*.66/2.56+'%';node.style.height=box.h*.66/2.56+'%';
   if(key===confirm31){node.dataset.trying='yes';if(!draft493?.editing)node.style.zIndex='450'}
   layer.appendChild(node);
   const turn=turn41(key,visual40(key,box).x);
   node.dataset.turn=String(turn);
   if(box.door){
     node.style.zIndex='2';node.style.width='13%';node.style.height='26%';
     node.innerHTML=door411(key);
   }else if(key==='tree'){
     node.style.width='21%';node.style.height='24%';
     node.innerHTML='<div class="fir391"><img src="assets/fir33.webp" alt="Ёлка">'+(state.ornaments||[]).map((id,i)=>{
       const [x,y]=[[51,25],[39,43],[63,49],[28,65],[54,72],[75,68]][i];
       return '<span class="bauble33" style="left:'+x+'%;top:'+y+'%">'+skinImg(id)+'</span>';
     }).join('')+'</div>';
   }else if(key.startsWith('art:')){
     node.classList.add('frame33');node.innerHTML=skinImg(key.slice(4));
   }else if(key==='coinRug'){
     node.classList.add('mat33');node.innerHTML=skinImg(state.coinRug);
   }else if(furnishings[key].group==='rug'){
     node.classList.add('rug3d4917');sprite38(node,key,box,turn);
   }else{
     if(furnishings[key].group==='pet38')node.classList.add('animal38');
     sprite38(node,key,box,turn);
     if(key==='hearth'&&turn<2){
       const flame=document.createElement('canvas');
       flame.width=184;flame.height=211;flame.dataset.turn=String(turn);flame.className='fire391';node.appendChild(flame);
     }
   }
 }
}
function door411(key){
 const sage=key==='sageDoor',moon=key==='moonDoor';
 const [edge,paint,light]=sage?['#344c48','#63988a','#b6debb']:moon?['#33243e','#494471','#978bb8']:['#6c3829','#bc693a','#ffbc70'];
 const pane=moon?'<circle cx="24" cy="28" r="14" fill="#272751"/><path d="M26 18a10 10 0 1 0 7 14A10 10 0 0 1 26 18" fill="#ffe09b" stroke="none"/><path d="M17 28h4m-2-2v4m10-8h3" stroke="#fffaca"/>':sage?'<path fill="#b7e2e6" d="M11 43V24a13 13 0 0 1 26 0v19Z"/><path d="M24 11v32M11 28h26" stroke-width="2"/>':'<path fill="'+light+'" d="M11 13h11v31H11zm15 0h11v31H26z"/><path fill="'+paint+'" d="M14 16h5v25h-5zm15 0h5v25h-5z"/>';
 return '<svg viewBox="0 0 48 96" width="100%" height="100%" stroke="'+edge+'" stroke-width="1.5"><path fill="'+light+'" d="M1 95V2h46v93Z"/><path fill="'+paint+'" d="M5 94V7h38v87Z"/><path stroke="'+light+'" d="M8 90V9h32"/>'+pane+'<path fill="'+light+'" d="M11 58h26v26H11Z"/><path fill="'+paint+'" d="M14 61h20v20H14Z"/><path d="M3 92h42" stroke-width="4"/><circle fill="#ffce61" cx="36" cy="51" r="3.5"/><circle fill="#fff6c4" stroke="none" cx="35" cy="50" r="1.4"/></svg>';
}
function vista34(d,weather,canvas=$('vista34')){
 const t=weather.time;
 const stamp=[d.arch,d.cottage,d.panorama,d.loftPane,d.ivoryPane,d.clearPane,d.horizonPane,Math.floor(t*12),!!d.aurora].join(':');
 if(canvas._stamp===stamp)return;
 canvas._stamp=stamp;
 const c=canvas.getContext('2d'),glass=d.clearPane||d.horizonPane,w=(d.panorama||d.horizonPane)?116:d.arch?70:d.cottage?92:80,l=128-w/2,r=l+w;
 const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),a,b)};
 const top=x=>d.arch?Math.round(48-Math.sqrt(Math.max(0,35**2-(x-128)**2))):d.panorama?22:16;
 c.clearRect(0,0,256,144);
 if(!glass)for(let x=l-6;x<r+6;x++){
   const h=top(Math.max(l,Math.min(r-1,x)));
   if(d.ivoryPane||d.loftPane){rect(x,h-6,1,128-h,d.ivoryPane?'#ffedcc':'#312739');rect(x,h-5,1,1,'#ffda98');continue}
   rect(x,h-6,1,128-h,'#492138');
   rect(x,h-5,1,124-h,(x-l+6)%4?'#99523b':'#713340');
   rect(x,h-5,1,2,'#ffbd78');rect(x,h-2,1,2,'#602c36');
 }
 c.save();c.beginPath();
 for(let x=l;x<r;x++)c.rect(x,top(x),1,114-top(x));
 c.clip();
 drawWorld37(c,rect,l,w,weather,d.aurora);
 if(glass){
   rect(l,16,w,1,'#ffffffdb');rect(l,16,1,98,'#aff3ff');rect(r-1,16,1,98,'#524054');rect(l,113,w,1,'#fff8df');
   for(let y=16;y<114;y++){rect(r-6-y*.43,y,9,1,'#dcfcff35');rect(r-10-y*.43,y,2,1,'#ffffff66')}
   c.restore();return;
 }
 if(d.ivoryPane||d.loftPane){
   const color=d.ivoryPane?'#fff1d3':'#302737';
   for(let x=l;x<=r;x+=d.ivoryPane?40:20)rect(x-1,16,3,98,color);
   for(const y of d.ivoryPane?[43]:[48,81])rect(l,y,w,3,color);
   for(let y=18;y<114;y++)rect(r-y*.38,y,5,1,'#ffffff20');
   c.restore();rect(l-8,114,w+16,5,color);rect(l-8,119,w+16,2,'#493249');return;
 }
 for(let x=l;x<r;x++){
   const h=top(x);
   rect(x,h,1,2,'#33182a');rect(x,h+2,1,3,'#7f453a');rect(x,h+5,1,6,'#231c3940');
   rect(x,110,1,4,'#74382b');rect(x,110,1,1,'#ffc990');
 }
 for(const [x,col] of [[l,'#562834'],[l+2,'#ae6040'],[l+4,'#ffcc90'],[r-6,'#492132'],[r-4,'#9b4d34'],[r-2,'#e59859']])rect(x,0,2,114,col);
 for(let j=0;j<6;j++){
   rect(l+6+j,0,1,110,'rgba(31,21,53,'+(.32-j*.05)+')');
   rect(r-7-j,0,1,110,'rgba(31,21,53,'+(.26-j*.04)+')');
 }
 for(let y=25;y<100;y++)rect(r-8-y*.42,y,2,1,'#fff9df38');
 for(let y=0;y<114;y++)rect(l+39-y*.5,y,7,1,'#d5ffff1e');
 const bar=(x,y,a,b)=>{rect(x,y,a,b,'#4b2431');rect(x,y,1,b,'#e69c62');rect(x,y,a,1,'#f7b879')};
 if(d.panorama){bar(l+20,0,3,114);bar(r-23,0,3,114)}
 else{bar(126,0,4,114);bar(l, d.arch?49:65,w,4)}
 if(d.cottage)for(const x of [103,150])bar(x,0,3,114);
 c.restore();
 for(let i=0;i<5;i++)rect(l-4-i,123+i,w+8+i*2,1,'#49203333');
 for(const x of [l-2,r-6])for(let i=0;i<7;i++)rect(x,122+i,8-i,1,i<2?'#643239':'#b56b43');
 for(const [y,h,color] of [[114,1,'#ffe7b2'],[115,2,'#ffce87'],[117,4,'#ac5e3d'],[121,2,'#502438']])rect(l-10,y,w+20,h,color);
}

// Two subpixels per source pixel for wood grain, piping, bevels and occlusion.
function sprite38(node,key,box,turn=0){
 const canvas=document.createElement('canvas');canvas.width=box.w;canvas.height=box.h;node.appendChild(canvas);
 if(furnishings[key].group==='pet38'){animal38(canvas.getContext('2d'),key,0);return}
 const occupied=Object.entries(state.placement||{}).some(([k,v])=>state.decorOn?.[k]&&v.host===key&&v.shelf!==undefined);
 const {width,height}=paint41(canvas,key,furnishings[key],turn,occupied);
 if(node.dataset.piece){
   node.style.width=width/2.56+'%';node.style.height=height/2.56+'%';
 }
}
// Local lengths use the 36px robot grid. Travel uses the 256-unit room.
function act492(r,pet,{dt,t,now,travel,facing,walking,still,asleep,k,tap,reading,playing,seated,side,shock,shake,gesture,chat}){
 const {sin,cos,abs,PI,max,min}=Math;
 const m=r.motion??={phase:0,nextBlink:t+2.4,blink:-10};
 const blend=(key,goal,hz=10)=>m[key]=still?goal:(m[key]??0)+(goal-(m[key]??0))*(1-Math.exp(-dt*hz));
 const stride=blend('stride',walking?min(1,r.speed/15):0,16);
 const dir=facing==='right'?1:facing==='left'?-1:0;
 const back=facing==='back';
 const mode=asleep?'sleep':tap?'pat':shock?'shock':walking?'walk':reading?'read':playing?'play':seated?'sit':k;
 if(m.mode!==mode){m.mode=mode;m.enter=t}
 const age=t-m.enter;
 const sit=blend('sit',mode==='sit'?1:0,6);
 const rest=blend('rest',asleep?1:0,4);
 const move=mode==='walk', active=!still&&!asleep;
 const warm=mode==='hearth',food=mode==='meal',dance=mode==='dance'||mode==='spin';
 const smile=mode==='pat'||dance||playing;
 const [slide,lift,lean,sx,sy,gaze]=gesture;
 // Smooth the turn via the nearest rear corner, never through an upside-down roll.
 let aim=dir*39;
 if(back)aim=m.yaw<0?-180:180;
 else if(!move&&!asleep&&!tap)aim=playing?side*24:warm?side*16:mode==='spin'?sin(age*3)*36:gaze*3;
 if(back&&m.yaw===0&&r.dx<0)aim=-180;
 if(dir&&abs(m.yaw)>155&&abs(m.yaw)<205&&m.yaw*dir<0)m.yaw+=360*dir;
 const yaw=blend('yaw',still?0:aim,9);
 const size=.52+r.y*.00065;
 if(walking)m.phase+=PI*travel/(9*size);
 const phase=m.phase,step=sin(phase)*stride,pass=cos(phase)*stride;
 const breath=still?0:sin(t*(asleep?1.65:2.65));
 const bite=food?(1-cos(age*4.85))/2:0;
 const page=reading?Math.pow(max(0,sin(age*2.1)),6):0;
 const petJoy=playing?max(0,sin(age*4.1)):0;
 const spring=dance?sin(age*5):0;
 const air=active?max(0,lift*.56+petJoy*2+spring*2+tap*3.6):0;
 const bounce=abs(pass)*1.15;
 const bend=blend('bend',lean*.48+dir*stride*5+step*2+spring*9+tap*8+(reading?3-page*6:warm?side*4:mode==='bow'?sin(age*2)*9:0),14);
 const roll=still?0:bend-42*rest;
 const pitch=blend('pitch',reading?10:food?bite*9:mode==='stars'?-9:mode==='bow'?12:playing?5:0);
 const squash=blend('squash',max(-.13,min(.1,(sy-1)*.55))+.014*breath+.035*abs(pass)-.055*tap-.035*bite-.08*sit,18);
 const stretch=blend('stretch',max(-.06,min(.065,(sx-1)*.3))-.5*squash);
 const follow=blend('follow',roll,5);
 const drift=blend('drift',slide*.45);
 pet.style.left=r.x/2.56+'%';pet.style.top=r.y/2.56+'%';
 pet.dataset.motion=mode;
 const body=pet.firstElementChild;
 body.style.transform='perspective(160px) translate3d('+(drift+(shake||0))+'px,'+(sit*4-air-bounce+rest*3)+'px,0) rotateZ('+roll+'deg) rotateY('+yaw+'deg) rotateX('+(-6+pitch)+'deg) scale('+(1+stretch)+','+(1+squash)+')';
 const set=(name,v,unit='px')=>pet.style.setProperty('--'+name,v.toFixed(3)+unit);
 set('shade',1-air*.06,'');
 set('spring',(follow-roll)*1.55-7*step+breath*2,'deg');
 set('trail',(follow-roll)*.7+dir*stride*9+step*3,'deg');
 if(t>=m.nextBlink){m.blink=t;m.nextBlink=t+2.7+1.65*(1+sin(t*17))}
 const close=active?max(0,1-abs(t-m.blink-.085)/.085):0;
 const look=dir?dir*1.7:playing||warm?side*1.7:reading?sin(age*2.1)*1.8:gaze||sin(Math.floor(t/2.8)*7)*1.35;
 set('pupil',blend('pupil',still||asleep||tap?0:look,25));
 set('down',blend('down',food||reading||playing?1.35:mode==='stars'||mode==='view39'?-1:0));
 set('lid',asleep?.2:max(.12,(1-close)*(shock?1.3:smile?.74:1)),'');
 set('talk',active?(chat?abs(sin(t*14)):bite):0,'');
 pet.dataset.expression=asleep?'sleep':shock?'shock':smile?'joy':mode==='hungry'?'hungry':'calm';
 // Boots cycle in depth on the support phase and lift only on the return.
 for(const sign of [-1,1]){
  const key=sign<0?'l':'r',swing=step*sign;
  const raise=max(0,pass*sign)*3.25;
  set(key+'Foot',-raise+bounce+sign*roll*-.14*(1-rest)-sit*2);
  set(key+'Depth',swing*6+sit*6-4);
  set(key+'Toe',-swing*13-sit*24,'deg');
  const wave=mode==='pat'&&sign>0?tap*(21+3*sin(age*26)):0;
  const reach=reading?5+(sign>0?page*4:0):food?4+bite*7:warm?5+sin(t*6+sign):playing&&sign===side?7+petJoy*5:dance?7+sign*spring*6:mode==='stars'?15:mode==='hungry'?4:0;
  set(key+'Hand',blend(key+'hand',-wave-reach+sign*step*2.8+breath*.6,18));
  set(key+'Grip',blend(key+'grip',reading||food||warm||mode==='hungry'?-sign*10:wave||dance?sign*3:0,15));
  set(key+'Palm',blend(key+'palm',reading||food||warm?5:-4-swing*6,16));
 }
 set('page',page*9-3,'deg');set('bite',bite*10);
}

// Coordinates are projected floor units. Inflate footprints by IIWII's stance.
function obstacles494(keys,goal){
 const blocks=[];
 for(const key of keys){
  const item=furnishings[key],model=model41(key,item);
  if(!model||item.group==='pet38'||item.group==='rug')continue;
  if(key===goal&&(key==='bed38'||item.group==='chair'||['sofa','bench','pouf'].includes(item.kind)))continue;
  const pos=position33(key);
  if(pos.shelf!==undefined)continue;
  const {x,y}=visual40(key,pos),span=model[0]+model[1];
  blocks.push({x,y:y-span*.19,rx:span*.5+11,ry:span*.19+10});
 }
 return blocks;
}
function clear494(a,b,blocks){
 for(const o of blocks){
  const u=(a.x-o.x)/o.rx,v=(a.y-o.y)/o.ry;
  const dx=(b.x-a.x)/o.rx,dy=(b.y-a.y)/o.ry;
  const dot=u*dx+v*dy;
  // Allow escape from a seat or an item placed under the character.
  if(u*u+v*v<1&&dot>=0&&(dx||dy))continue;
  const t=Math.max(0,Math.min(1,-dot/(dx*dx+dy*dy||1)));
  if((u+t*dx)**2+(v+t*dy)**2<1)return false;
 }
 return true;
}
function path494(start,goal,blocks){
 if(clear494(start,goal,blocks))return [goal];
 const first={x:start.x,y:start.y},queue=[first],seen=new Set();
 let best=first,score=Infinity;
 const free=clear494(goal,goal,blocks);
 for(let i=0;i<queue.length;i++){
  const a=queue[i],dist=(a.x-goal.x)**2+(a.y-goal.y)**2;
  if(dist<score&&clear494(a,a,blocks)){best=a;score=dist}
  if(free&&dist<=36&&clear494(a,goal,blocks)){best={...goal,prev:a};break}
  for(const [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4],[4,4],[4,-4],[-4,4],[-4,-4]]){
   const x=a.x+dx,y=a.y+dy,d=Math.abs(x-128);
   if(x<16||x>240||y<85+d*.38||y>240-Math.max(0,d-50)*.64)continue;
   const id=Math.round(y)*256+Math.round(x);
   if(seen.has(id))continue;
   const next={x,y,prev:a};
   if(!clear494(a,next,blocks))continue;
   seen.add(id);queue.push(next);
  }
 }
 const chain=[];
 for(let p=best;p.prev;p=p.prev)chain.push({x:p.x,y:p.y});
 const result=[];
 let a=first;
 while(chain.length){
  let i=0;
  while(i<chain.length-1&&!clear494(a,chain[i],blocks))i++;
  a=chain[i];result.push(a);chain.length=i;
 }
 return result.length?result:[first];
}
function waypoint494(r,k,x,y,active,stamp){
 const route=r.route;
 if(!route||route.k!==k||route.stamp!==stamp||Math.hypot(x-route.x,y-route.y)>5){
  r.route={k,x,y,stamp,points:path494(r,{x,y},obstacles494(active,k))};
 }
 const points=r.route.points;
 while(points.length>1&&Math.hypot(points[0].x-r.x,points[0].y-r.y)<.001)points.shift();
 if(reduceMotion.matches)points.splice(0,points.length-1);
 return points[0];
}

let routine39,target44;
function life39(now,t,w,pet,room,reaction,d){
 const active=Object.keys(d).filter(k=>d[k]&&roomBounds(k));
 const bed=d.bed38,night=w.sun<0,still=reduceMotion.matches;
 const companion=active.find(k=>furnishings[k]?.group==='pet38');
 const group=k=>furnishings[k]?.group;
 const points=active.length+(state.frame?.length||0)+Object.values(state.outfit||{}).filter(Boolean).length+Number(!!state.coinRug);
 const rank=1+Math.floor(points/3);
 const comfort=$('comfort39'),mood=$('mood39');
 const label='Уют '+rank+' · '+points%3+'/3';
 if(comfort.textContent!==label){comfort.textContent=label;comfort.title='Три вещи дают уровень. Награды — танец, звёзды, поклон и танец'}
 if(!routine39||routine39.start!==roomStart||routine39.night!==night){
   routine39={start:roomStart,night,since:now,x:routine39?.x??128,y:routine39?.y??200,last:now};
 }
 if(!Number.isFinite(routine39.x)||!Number.isFinite(routine39.y)){routine39.x=128;routine39.y=200;routine39.route=null}
 const r=routine39,dt=Math.min(.12,Math.max(0,(now-r.last)/1000));r.last=now;
 const age=(now-r.since)/1000,cycle=Math.floor(age/20);
 const tasks=[...active.filter(k=>furnishings[k]?.kind!=='chandelier4915'),...(state.frame||[]).map(k=>'art:'+k),...(state.coinRug?['coinRug']:[]),'view39','meal','idle'];
 if(companion)tasks.unshift(companion);
 if(d.books||d.shelf38)tasks.splice(1,0,d.books?'books':'shelf38');
 tasks.splice(2,0,'meal');
 if(rank>=2)tasks.splice(3,0,'dance');
 if(rank>=3)tasks.splice(4,0,'stars');
 if(rank>=4)tasks.splice(5,0,'bow');
 if(rank>=5)tasks.splice(6,0,'spin');
 const sleep=now>=eating42&&night&&bed&&w.time%3600>=3300&&w.time%3600<3330&&now-touch37>30000;
 if(!sleep)r.darkAt=null;
 else if(!r.darkAt&&(!d.lamp38||age>6||Math.hypot(r.x-visual40('lamp38',position33('lamp38')).x,r.y-visual40('lamp38',position33('lamp38')).y)<42))r.darkAt=now+850;
 const change=sleep&&r.darkAt&&now>=r.darkAt;
 let k=sleep?(!change&&d.lamp38?'lamp38':'bed38'):tasks[cycle%tasks.length];
 if(!sleep&&reaction.reach>0)k='hearth';
 const hungry=fullness42(state,w.time*1000)<25;
 if(now<eating42)k='meal';
 else if(k==='meal')k=hungry?'hungry':'idle';
 if(!sleep&&companion&&cycle%6===4&&now>=eating42)k=companion;
 const running=target44&&target44.until>now&&now>=eating42&&(active.includes(target44.key)||target44.key==='view39'||target44.key==='coinRug'||target44.key.startsWith('art:'));
 if(running)k=target44.key;
 let action=furnishings[k]?.activity||({view39:'Смотрит в окно',bed38:'Отдыхает',shelf38:'Читает',books:'Читает',lamp38:'Проверяет свет',hearth:'Греется',flowers:'Поливает цветы',globe:'Встряхивает шар',gems:'Изучает кристаллы',tree:'Украшает ёлку',presents:'Проверяет подарки',hungry:'Просит поесть',meal:'Перекусывает',dance:'Танцует',bow:'Кланяется',spin:'Танцует',stars:'Загадывает желание',idle:'Гуляет'})[k]||
 (k===companion?'Играет с питомцем':group(k)==='chair'?'Сидит в кресле':k.startsWith('art:')?'Любуется картиной':'Отдыхает на ковре');
 const target=roomBounds(k)?visual40(k,position33(k)):{x:128,y:190};
 if(k===companion&&room.clientWidth){
   const animal=room.querySelector('.animal38');
   if(animal)target.x+=(parseFloat(animal.style.translate)||0)*256/room.clientWidth;
 }
 let x=target.x,y=target.y;
 if(k==='meal'){x=r.x;y=r.y}
 if(k==='idle'){x=68+((cycle*37)%120);y=154+((cycle*23)%58)}
 if(k===companion){
   if(r.petKey!==k){r.petKey=k;r.petSide=x>128?-1:1}
   x+=24*r.petSide;
   if(r.nearPet&&Math.hypot(x-r.x,y-r.y)<10){x=r.x;y=r.y}
 }
 else if(group(k)==='chair')y-=15;
 else if(k==='bed38'){y-=20;x+=2}
 else if(k==='coinRug'||group(k)==='rug')y-=16;
 else if(k==='view39'||k.startsWith('art:'))y=100+Math.abs(x-128)*.38;
 else if(['sofa','bench','pouf'].includes(furnishings[k]?.kind))y-=10;
 else if(active.includes(k)){x+=x>128?-20:20;y+=6}
 x=Math.max(22,Math.min(234,x));y=Math.max(78+Math.abs(x-128)*.38,Math.min(240-Math.max(0,Math.abs(x-128)-50)*.64,y));
 const paused=now-patted492<880;
 if(paused){x=r.x;y=r.y}
 else if(k!=='meal'){
   const next=waypoint494(r,k,x,y,active,$('pieces33').dataset?.stamp);
   if(Number.isFinite(next?.x)&&Number.isFinite(next?.y)){x=next.x;y=next.y}else{r.route=null;x=r.x;y=r.y}
 }
 // Turn toward a new destination before pushing off.
 if(r.destination!==k){
   r.route=null;r.nearPet=false;
   r.destination=k;r.pushAt=now+(running?100:230);r.speed=0;
 }
 r.dx=x-r.x;
 const distance=Math.hypot(x-r.x,y-r.y);
 r.speed=now<r.pushAt?0:Math.min(r.speed+dt*60,running?44:20,r.route?.points.length>1?Infinity:Math.sqrt(distance*110));
 const step=still||distance<.001?1:Math.min(1,dt*r.speed/distance);
 r.x=Math.max(22,Math.min(234,r.x+(x-r.x)*step));r.y=Math.max(78+Math.abs(r.x-128)*.38,Math.min(240-Math.max(0,Math.abs(r.x-128)-50)*.64,r.y+(y-r.y)*step));
 const walking=!still&&!paused&&(distance>.45||r.route?.points.length>1&&k!=='meal'),asleep=change&&!walking&&now-r.darkAt>1000;
 const fun=!walking&&!sleep&&!still,reading=fun&&(k==='books'||k==='shelf38');
 const playing=!walking&&!sleep&&!still&&k===companion;
 r.nearPet=playing;if(k!==companion)r.petKey=null;
 const tap=now-patted492<670?reaction.tap:0;
 const dy=y-r.y;
 const vertical=Math.abs(dy)>Math.abs(r.dx)*(r.vertical ? .87 : 1.13);
 if(walking)r.vertical=vertical;
 const facing=tap||!walking?'front':vertical?(dy<0?'back':'front'):r.dx<0?'left':'right';
 pet.dataset.facing=facing;
 const seated=group(k)==='chair'||['sofa','bench','pouf'].includes(furnishings[k]?.kind)||k==='bed38';
 const gesture=step42(r,now,fun&&!tap&&!reading&&!seated&&!playing&&['idle','view39','dance','stars'].includes(k));
 if(!walking&&!sleep&&r.said!==cycle&&now>=eating42){
   r.said=cycle;
   if(playing&&typeof document!=='undefined')chirp44('go');
   if(playing||hungry||cycle%3===0)say42(playing?'pet':hungry?'hungry':w.rain?'rain':'home',now);
 }
 const bubble=$('speech42');
 bubble.hidden=now>=until42;
 if(!bubble.hidden){
  bubble.style.left=Math.max(32,Math.min(68,r.x/2.56))+'%';
  bubble.style.top=Math.max(25,(r.y-37)/2.56)+'%';
 }
 pet.style.transform='translate(-50%,-100%) scale('+(room.clientWidth/256*(.52+r.y*.00065))+')';
 pet.dataset.rest=asleep?'yes':'no';pet.dataset.moving=walking?'walk':'idle';
 pet.dataset.pj=change?'yes':'no';
 act492(r,pet,{dt,t,now,travel:distance*step,facing,walking,still,asleep,k,tap,reading,playing,seated,side:target.x>=r.x?1:-1,shock:w.bolt&&!still,shake:reaction.shake,gesture,chat:!bubble.hidden});
 if(sleep)action=asleep?'Спит':change?'В пижаме · пора спать':'Выключает свет';
 if(playing)pet.style.setProperty('--play39',Math.max(-48,Math.min(48,(target.x-r.x)/(.52+r.y*.00065)))+'px');
 const status=tap?'Рад тебе':walking?(running?'Бегу!':'Гуляет'):playing?'Болтает с питомцем':action;
 if(mood.textContent!==status)mood.textContent=status;
 room.classList.toggle('dim39',!!change);
 room.classList.toggle('flash39',night&&w.bolt&&!still);
 const node=room.querySelector('[data-piece="'+k+'"]');
 if(r.focus!==node){r.focus?.classList.remove('using39');r.focus=node}
 node?.classList.toggle('using39',fun);
 const prop=tap?'':reading?'book':playing?'ball':fun&&k==='meal'?'snack':fun&&(k==='flowers'||furnishings[k]?.section==='garden')?'drops':fun&&['stars','tree','presents','gems','globe'].includes(k)?'star':'';
 pet.dataset.prop=prop;
}

function flame391(canvas,time,lit){
 const c=canvas.getContext('2d');
 c.clearRect(0,0,canvas.width,canvas.height);
 if(!lit)return;
 c.save();
 // The flame plane follows the opening of the rendered fireplace in both front views.
 const [a,b,d]=fireBounds4917(canvas.width,canvas.height,Number(canvas.dataset.turn));
 c.transform((b[0]-a[0])/38,(b[1]-a[1])/38,(d[0]-a[0])/32,(d[1]-a[1])/32,a[0],a[1]);
 c.translate(-19,-36);
 c.beginPath();c.rect(19,36,38,32);c.clip();
 const glow=c.createRadialGradient(38,64,2,38,64,34);
 glow.addColorStop(0,'#ff9121c9');glow.addColorStop(1,'#f4390000');
 c.fillStyle=glow;c.fillRect(19,36,39,32);
 const t=reduceMotion.matches?0:time;
 c.fillStyle="#7c3425";c.fillRect(20,65,36,3);
 for(let x=-16;x<=16;x++){
   const h=Math.round((19+4*Math.sin(t*7+x*.48)+3*Math.cos(4*t-x*.9)+2*Math.sin(t*12+x*.18))*(1-Math.abs(x)/20));
   for(const [ratio,color] of [[1,'#cc3824'],[.78,'#fa6718'],[.54,'#ffaf28'],[.27,'#fff195']]){
     const n=Math.max(1,Math.round(h*ratio));c.fillStyle=color;c.fillRect(38+x,68-n,1,n);
   }
 }
 for(let i=0;i<6;i++){
   const h=(i*13+t*12)%30;
   c.fillStyle=h>24?'#f67b28':'#ffe68d';
   c.fillRect(25+5*i+Math.round(Math.sin(t*3+i)),65-Math.floor(h),1,1);
 }
 c.restore();
}

// 4.2 — care, onboarding and display helpers.
function compact42(n){return n<100000?format(n):compact4940.format(n)}
function income42(s){return rate4940.format(rate42(s)*incomeFactor43(s,serverTime())/500)}
function limit42(el,balance,unit){
 const cap=Math.min(100,state.unlimited?Infinity:Math.max(0,Math.floor(balance/unit)));
 el.min=cap?1:0;el.max=Math.max(1,cap);
 el.value=Math.min(cap,Math.max(1,Number(el.value)||1));
 el.disabled=!cap;
 el.dataset.limit=String(cap);
}
function anchors42(){
 return Object.fromEntries(Object.entries(planRoom41).map(([key,{x,y}])=>[key,{x:Math.round(x),y:Math.round(y)}]));
}
function onTop42(host,slot){
 const base=visual40(host,position33(host)),[width,depth,height]=model41(host,furnishings[host]);
 const top=({table:13,desk:16,radio:17,bench:11,pouf:11})[furnishings[host].kind]??height-1;
 const side=furnishings[host].kind==='pouf'?0:(slot?1:-1)*width*.26;
 return {x:Math.max(4,Math.min(252,base.x+side)),y:Math.min(256,base.y-top-.19*(width+depth)+side*.38*(turn41(host,base.x)%2?-1:1))};
}
let eating42=0;
function care42(now){
 const n=fullness42(state,now);
 $('hunger42').value=n;
 $('percent42').textContent=n+'%';
 $('hungry43').hidden=n>0;
 $('feed42').disabled=busy31;
}
function setupSupport47(){
 const chat=$('chat47'),log=$('log47'),form=$('compose47'),field=$('text47'),err=$('err47');
 let thread='',label='',revision=0,busy=false,before,oldest,stamp='',polling=false;
 let news=true,serial=0,reading=false,claiming4945=false,refreshSeq4945=0;
 const clear=$('clear499');
 $('mailInfo411').onclick=()=>{
   const panel=$('rules411');panel.hidden=!panel.hidden;
   $('mailInfo411').setAttribute('aria-expanded',String(!panel.hidden));
 };
 async function visible(){
   if(reading||!chat.open||document.hidden||clear.hidden)return;
   const box=log.getBoundingClientRect();
   const ids=Array.from(log.querySelectorAll('[data-unread]')).filter(node=>{
     const r=node.getBoundingClientRect();
     return Math.min(r.bottom,box.bottom,innerHeight)-Math.max(r.top,box.top,0)>=Math.min(r.height*.5,40);
   }).map(node=>Number(node.dataset.unread));
   if(!ids.length)return;
   const rev=revision,seq=++serial;
   reading=true;
   try{
     const result=await fetch47('seen499',{ids});
     if(rev!==revision)return;
     for(const node of log.querySelectorAll('[data-unread]'))if(ids.includes(Number(node.dataset.unread)))delete node.dataset.unread;
     if(seq===serial)badge(result);
   }catch(e){if(rev===revision)err.textContent=e.message}
   finally{reading=false}
 }
 log.addEventListener('scroll',visible);
 chat.addEventListener('scroll',visible);
 clear.onclick=async()=>{
   if(busy||clear.hidden||!confirm(window.en44?'Delete read messages from this tab?':'Удалить прочитанные сообщения из этой вкладки?'))return;
   const rev=revision;
   busy=true;
   try{
     await fetch47('clear499');
     if(rev===revision){before=undefined;stamp='';await refresh()}
   }catch(e){if(rev===revision)err.textContent=e.message}
   finally{if(rev===revision)busy=false}
 };
 const gift=$('gift498');
 function badge({unread:n,newsUnread:m,levelUnread4942=0,online}){
   $('badge47').hidden=!(n>0);
   $('inbox47').setAttribute('aria-label',(window.en44?'Mail':'Почта')+(n?' · '+n:''));
   $('count47').textContent=n-m-levelUnread4942||'';
   $('new498').textContent=m+levelUnread4942||'';
   if(Number.isFinite(online)){
     $('online498').hidden=false;
     $('online498').textContent='● '+online;
   }
 }
 async function fetch47(mode,extra={}){
   const service=staffMode4920()?adminApi4920:api;
   return (await service({type:'support47',mode,thread,before,visible499:true,news,requestId:crypto.randomUUID(),...extra})).result;
 }
 function open(id='',name=''){
   clear.hidden=news?staffMode4920():staffMode4920()&&!id;
   revision++;thread=id;label=name;before=undefined;stamp='';field.value='';err.textContent='';
   log.replaceChildren();
   if(!chat.open)chat.showModal();
   nextMail4917=Date.now()+18000;
   $('who47').textContent=label;
   $('back47').hidden=news||!staffMode4920()||!thread;
   form.hidden=news?!staffMode4920():staffMode4920()&&!thread;
   gift.hidden=!news||!staffMode4920();gift.value='';
   $('news498').setAttribute('aria-pressed',String(news));
   $('talk47').setAttribute('aria-pressed',String(!news));
   form.querySelector('button').textContent=news?'Отправить всем':'Отправить';
   $('older47').hidden=true;
   $('levelMail4942').hidden=true;
   if(news&&!staffMode4920()&&(pendingTaps.length||outstanding)&&xpNow().level>levelInfo(state).level){enqueue(flushTaps).then(()=>{if(chat.open)refresh()}).catch(e=>err.textContent=e.message)}else refresh();
 }
 function renderLevelMail4942(rows,rev){
   const panel=$('levelMail4942');panel.hidden=!news||staffMode4920()||!rows?.length;
   if(panel.hidden)return;
   const list=$('levelRewards4942');list.replaceChildren();
   const claim=async(level,all)=>{if(claiming4945||rev!==revision||staffMode4920()||!news)return;
     claiming4945=true;
     const epoch=state.resetEpoch4918||0;
     $('claimLevels4942').disabled=true;list.querySelectorAll('button').forEach(b=>b.disabled=true);
     try{
       await enqueue(async()=>{await flushTaps();await api({type:'support47',mode:'levelClaim4942',level,all,epoch,news:true,visible499:true,requestId:crypto.randomUUID()});await send({type:'sync'})});
       if(rev===revision){stamp='';await refresh()}
     }catch(e){if(rev===revision){await refresh();err.textContent=e.message}}
     finally{claiming4945=false;$('claimLevels4942').disabled=false;list.querySelectorAll('button').forEach(b=>b.disabled=false)}
   };
   $('claimLevels4942').disabled=claiming4945;
   $('claimLevels4942').onclick=()=>claim(PLAYER_MAX4943,true);
   for(const r of rows){const row=document.createElement('article'),label=document.createElement('strong'),btn=document.createElement('button');
     label.textContent='Уровень '+r.level+' · +'+format(r.tokens)+' токинов · +'+r.koins+' коин';
     btn.type='button';btn.disabled=claiming4945;btn.textContent='Забрать';btn.onclick=()=>claim(r.level,false);row.append(label,btn);list.append(row)}
 }
 async function refresh(message=null){
   const rev=revision,seq=++serial,refreshSeq=++refreshSeq4945,inbox=!news&&staffMode4920()&&!thread;
   busy=true;field.disabled=!!message;
   try{
     const result=await fetch47(news?(message?'broadcast':'news'):message?'send':inbox?'inbox':'read',message||{});
     if(rev!==revision||refreshSeq!==refreshSeq4945)return;
     if(seq===serial)badge(result);
     if(message)field.value=gift.value='';
     err.textContent='';
     renderLevelMail4942(result.levelMail4942,rev);
     const rows=inbox?result.threads:result.messages;
     const hash=JSON.stringify(rows,(key,v)=>key==='seen'?undefined:v);
     if(stamp===hash){visible();return}
     stamp=hash;log.replaceChildren();
     $('older47').hidden=!result.more;
     oldest=inbox?rows.at(-1)?.latest:rows[0]?.id;
     if(!rows.length)log.textContent=window.en44?'No messages yet':'Пока нет сообщений';
     for(const item of rows){
       const node=document.createElement(inbox?'button':'p');
       if(inbox){
         const name=(item.name||'')+' · '+(window.en44?'Lv. ':'Ур. ')+item.level+' · '+item.thread;
         node.textContent=name+(item.unread?' ('+item.unread+')':'');
         node.onclick=()=>open(item.thread,name);
       }else{
         const own=!news&&!!item.staff===staffMode4920();
         if(!own&&!item.seen&&!clear.hidden)node.dataset.unread=item.id;
         node.className=own?'mine47':'';
         const title=document.createElement('b');
         title.textContent=(news?'IIWII':item.staff?'Gold Rush':own?(window.en44?'You':'Вы'):thread)+' · '+new Date(item.sent).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
         if(news)title.textContent+=' · '+(window.en44?'Expires':'До удаления')+' '+new Date(item.sent+172800000).toLocaleString(window.en44?'en-GB':'ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
         node.append(title,document.createTextNode(item.ask?(window.en44?'I would like a promo code. What is the price?':'Хочу получить промокод. Сколько он стоит?'):item.body));
       }
       if(news&&item.gift){
         const btn=document.createElement('button');
         btn.innerHTML=(window.en44?(item.claimed?'Claimed':staffMode4920()?'Gift':'Claim'):(item.claimed?'Получено':staffMode4920()?'Подарок':'Забрать'))+' · '+format(item.gift)+' '+koinIcon;
         btn.disabled=!!item.claimed||staffMode4920();
         btn.onclick=async()=>{
           btn.disabled=true;
           try{
             await enqueue(async()=>{await flushTaps();await fetch47('gift',{id:item.id});await send({type:'sync'})});
             if(rev===revision)refresh();
           }catch(e){btn.disabled=false;err.textContent=e.message}
         };
         node.append(btn);
       }
       log.append(node);
     }
     log.scrollTop=inbox?0:log.scrollHeight;
     requestAnimationFrame(visible);
   }catch(e){if(rev===revision&&refreshSeq===refreshSeq4945)err.textContent=e.message}
   finally{if(rev===revision&&refreshSeq===refreshSeq4945){busy=false;field.disabled=false}}
 }
 $('older47').onclick=()=>{if(!busy){before=oldest;refresh()}};
 $('back47').onclick=$('talk47').onclick=()=>{news=false;open()};
 $('inbox47').onclick=$('news498').onclick=()=>{news=true;open()};
 form.onsubmit=e=>{e.preventDefault();if(!busy&&field.value.trim()){if(news&&!confirm(window.en44?'Send to all players?':'Отправить всем игрокам?'))return;before=undefined;refresh({body:field.value.trim(),gift:news?Number(gift.value):0})}};
 chat.onclose=()=>{revision++;busy=false;nextMail4917=Date.now()+60000};
 let nextMail4917=0;
 async function poll(){
   if(!signedIn||document.hidden||busy||claiming4945||reading||polling||Date.now()<nextMail4917)return;
   nextMail4917=Date.now()+(chat.open?18000:60000+Math.random()*10000);
   if(chat.open&&(!before||news)){refresh();return}
   const rev=revision,seq=++serial;
   polling=true;
   try{const r=await fetch47('badge');if(rev===revision&&seq===serial)badge(r)}catch{}finally{polling=false}
 }
 setTimeout(poll,0);
 setInterval(poll,5000);
 document.addEventListener('visibilitychange',poll);
 window.addEventListener('focus',poll);
 window.addEventListener('developer4920',()=>{revision++;nextMail4917=0;poll()});

}
function setup42(){
 controls44();
 const settings=$('options42'),food=$('food42'),tour=$('tour42');
 $('settings42').onclick=()=>{$('hint44').hidden=true;settings.showModal()};
 for(const b of document.querySelectorAll('[data-close42]'))b.onclick=()=>b.closest('dialog').close();
 const promo=$('promo46'),issue=$('issue46'),claim=$('claim46'),code=$('token46'),notice=$('notice46'),issued=$('issued46');
 for(const id of ['swap411','about497','options42','food42','promo46','chat26','chat47']){
   const sheet=$(id);
   const outside=e=>{
     const b=sheet.getBoundingClientRect();
     return e.target===sheet&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom);
   };
   let started=false;
   sheet.addEventListener('pointerdown',e=>{started=outside(e)});
   sheet.addEventListener('click',e=>{
     if(started&&outside(e)&&!(id==='chat47'&&$('text47').value.trim())&&!(id==='promo46'&&(!$('issued46').hidden||$('token46').value||$('amount471').value)))sheet.close();
     started=false;
   });
 }
 setupSupport47();
 $('promoOpen46').onclick=()=>{
   $('redeem46').hidden=staffMode4920();
   $('create471').hidden=!staffMode4920();
   promo.showModal();
 };
 async function promoAction(create){
   if(claim.disabled||(create&&!staffMode4920()))return;
   const amount=$('amount471'),packet={type:create?'issue471':'promoRedeem',requestId:crypto.randomUUID()};
   if(create){
     packet.amount=Number(amount.value.trim());
     if(!/^\d+$/.test(amount.value.trim())||!Number.isSafeInteger(packet.amount)||packet.amount<1){
       notice.textContent='Введи целое количество коинов больше нуля.';
       amount.focus();return;
     }
     amount.disabled=true;
   }
   if(!create)packet.code=code.value.trim();
   claim.disabled=issue.disabled=true;notice.textContent='';
   try{
     const result=await enqueue(async()=>{await flushTaps();return create?(await adminApi4920(packet)).result:send(packet)});
     if(create){
       issued.hidden=false;issued.value=result.code;issued.select();
       amount.value='';
       notice.textContent='Код создан. Скопируй его сейчас. +'+format(result.emeralds);notice.insertAdjacentHTML('beforeend',' <img class="heart-icon" src="assets/koin495.svg" alt="коин">');
     }else{
       code.value='';notice.textContent='Начислено +'+format(result.emeralds);notice.insertAdjacentHTML('beforeend',' <img class="heart-icon" src="assets/koin495.svg" alt="коин">');
     }
   }catch(e){notice.textContent=e.message}
   finally{amount.disabled=claim.disabled=issue.disabled=false}
 }
 $('redeem46').onsubmit=e=>{e.preventDefault();promoAction(false)};
 $('create471').onsubmit=e=>{e.preventDefault();promoAction(true)};
 issued.onclick=()=>issued.select();
 const lessons=[
 [
  "click",
  "#coinButton",
  "Майнинг",
  "Нажимай на монету, чтобы получать токины и XP. Серия из 6 нажатий даёт шанс на коин. При 50 нажатиях множитель ×1,5, при 100 — ×2. За каждый новый уровень в почте доступна награда от 10 до 100 токинов и 1 коин."
 ],
 [
  "cabin",
  ".mineScene4925",
  "Автодобыча",
  "Во вкладке «IIWII» Иви добывает руду, даже когда ты не в игре. Продай её за токины. Добыча остановится, если заполнен рюкзак или изношена кирка. Правила — в значке i."
 ],
 [
  "cabin",
  ".mineNav4930",
  "Три улучшения шахты",
  "Нажми «Шахта», «Автодобыча» или «Кирка»: каждая кнопка ведёт к своему улучшению. Первое улучшение шахты даёт бесплатную собаку. Улучшения автодобычи меняют экипировку эльфа, а каждое улучшение кирки сразу меняет его инструмент. Улучшения ускоряют добычу руды. Глубина открывается только вперёд."
 ],
 [
  "cabin",
  ".mineProgress4925",
  "Уровень майнинга",
  "XP зависит от числа нажатий, а не от редкости скина. Глубина шахты ограничена уровнем майнинга; автодобычу и кирку можно улучшать за токины."
 ],
 [
  "skins",
  "#skins .section-head",
  "Скины",
  "Дважды коснись своего скина, чтобы надеть его. Кнопка i показывает свойства и бонусы."
 ],
 [
  "skins",
  "#skinInfo497",
  "Редкость и добыча",
  "Монеты помогают ручному майнингу. Карточки шахты дают от +6% до +45% скорости добычи руды, но не усиливают нажатия. Надень подходящий скин и смотри его бонусы в i."
 ],
 [
  "market",
  "#market .marketHead",
  "Маркет",
  "Здесь можно покупать и продавать доступные для торговли скины. При продаже удерживается комиссия 20%."
 ],
 [
  "cases",
  "#chestNav",
  "Купить сундуки",
  "Во вкладке «Купить» выбирай сундуки. За токины покупаются сундуки с рубинами, за коины — сундуки со скинами, за рубины — сундуки питомцев."
 ],
 [
  "owned",
  "#chestNav",
  "Открыть сундуки",
  "Во вкладке «Открыть» находятся твои покупки. Выбери сундук, чтобы открыть его и получить награду."
 ],
 [
  "shop",
  "#upgrades",
  "Улучшения нажатий",
  "Рубины повышают силу нажатия и опыт майнинга. За 100 рубинов каждая ступень опыта даёт +30% XP, до ×4. Удерживай кнопку улучшения для быстрой прокачки."
 ],
 [
  "leaders4915",
  "#rankSort4915",
  "Рейтинг",
  "Сравнивай результаты игроков. Открой публичный профиль, чтобы увидеть коллекцию и шахту игрока."
 ],
 [
  "click",
  "#koin411",
  "Обмен коинов",
  "Нажми на баланс коинов или рубинов. За 1 коин получишь 3 рубина. Токины нельзя купить за коины."
 ],
 [
  "click",
  "#inbox47",
  "Почта",
  "Нажми конверт, чтобы читать письма, получать подарки и обращаться в поддержку."
 ],
 [
  "pets4935",
  "#petChestPanel4935",
  "Питомцы",
  "Любого питомца, кроме базовой собаки, можно получить только из сундука за 100 рубинов. Повторка возвращает 99 рубинов. Выбирай одного полученного питомца: он сопровождает Иви и ускоряет добычу руды на 0,5–30%."
 ],
 [
  "click",
  "#settings42",
  "Настройки",
  "Здесь можно изменить язык, настроить звук и включить или отключить обучение и подсказки. Если обучение включено, Иви поможет, когда ты затрудняешься."
 ]
];
 let i=0,single=false,autoStarted=false,preferencePending=null,offer=-1,hintTimer=null;
 let guideKey='',progress={finished:false,shown:{}},next=Date.now()+15000,started=Date.now(),shownThisSession=0;
 let signals={activity:0,blocks:[],nav:[],page:'click'};
 const learn=$('learn42'),toggle=$('tipsEnabled4934'),hint=$('hint44');
 function refreshGuideAccount(){
   const account=localPlayerKey(),key='guidance4934:'+account;
   if(key===guideKey)return;
   guideKey=key;const saved=read44(key,{});
   progress={finished:!!saved.finished||read44('guidance4933:'+account,[]).includes(-1),shown:saved.shown||{}};
   autoStarted=false;offer=-1;shownThisSession=0;started=Date.now();next=started+15000;
   signals={activity:0,blocks:[],nav:[],page:'click'};
 }
 function saveProgress(){write44(guideKey,progress)}
 function enabled(){return preferencePending!==null?preferencePending:!state.noTips44}
 function hideHint(){clearTimeout(hintTimer);hintTimer=null;hint.hidden=true;offer=-1}
 function refreshPreference(){
   const on=enabled();toggle.checked=on;toggle.disabled=preferencePending!==null;
   learn.disabled=!on||preferencePending!==null;
   if(!on){hideHint();if(tour.open)tour.close()}
 }
 function clearFocus(){document.querySelectorAll('.focus44').forEach(el=>el.classList.remove('focus44'))}
 function lesson(){
   const [page,sel,title,copy]=lessons[i];clearFocus();
   const dock=document.querySelector('#dock28 [data-tab="'+(page==='owned'?'cases':page)+'"]');
   dock?.click();
   if(page==='owned')document.querySelector('#chestNav [data-tab="owned"]')?.click();
   const target=document.querySelector(sel)||dock;
   target?.classList.add('focus44');
   target?.scrollIntoView({block:'center',behavior:'instant'});
   $('lessonTitle4933').textContent=title;
   $('lesson42').textContent=copy;
   $('tourProgress4933').textContent=(i+1)+' / '+lessons.length;
   $('tourProgressBar4933').value=i+1;
   $('prev42').disabled=i===0||single;
   $('next42').textContent=single||i===lessons.length-1?'Готово':'Далее';
 }
 function finish(){
   if(!single){progress.finished=true;saveProgress()}
   next=Date.now()+120000;hideHint();if(tour.open)tour.close();
 }
 function start(){
   refreshGuideAccount();if(!enabled())return;
   if(staffMode4920())setDeveloper4920(false);
   hideHint();single=false;i=0;lesson();if(!tour.open)tour.showModal()
 }
 learn.onclick=()=>{if(!enabled())return;settings.close();start()};
 $('settings42').onclick=()=>{hideHint();refreshGuideAccount();refreshPreference();settings.showModal()};
 toggle.onchange=async()=>{
   if(preferencePending!==null||!signedIn){refreshPreference();return}
   const value=toggle.checked;preferencePending=value;refreshPreference();
   signals.blocks=[];signals.nav=[];next=Date.now()+60000;
   const packet={type:'setTips4934',enabled:value,resetEpoch4918:state.resetEpoch4918||0,requestId:crypto.randomUUID()};
   try{
     await enqueue(async()=>{await flushTaps();return send(packet)});
   }catch(e){report(e)}
   finally{preferencePending=null;refreshPreference()}
 };
 $('prev42').onclick=()=>{if(enabled()&&i>0&&!single){i--;lesson()}};
 $('next42').onclick=()=>{if(!enabled())return;if(single||i===lessons.length-1)finish();else{i++;lesson()}};
 $('skip42').onclick=finish;
 $('stop44').onclick=()=>{hideHint();next=Date.now()+120000};
 tour.oncancel=e=>{e.preventDefault();finish()};
 tour.onclose=()=>{clearFocus();if(!single&&enabled())document.querySelector('#dock28 [data-tab="click"]')?.click()};
 $('show44').onclick=()=>{if(offer<0||!enabled())return;single=true;i=offer;hideHint();lesson();tour.showModal()};
 // Only recent actions in this device's session are evaluated. No action history is sent.
 guidanceEvent4934=(kind,destination)=>{
   if(!signedIn||!enabled()||staffMode4920()||tour.open)return;
   const now=Date.now();signals.activity=now;
   if(kind==='resolved'){
     signals.blocks=[];signals.nav=[];hideHint();return;
   }
   if(kind==='blocked'){
     const topic=guideTopic4934(destination);
     if(topic>=0){signals.blocks.push({topic,at:now});signals.blocks=signals.blocks.slice(-12)}
   }
   if(kind==='nav'){
     signals.page=destination;signals.nav.push({page:destination,at:now});signals.nav=signals.nav.slice(-12);
   }
 };
 document.addEventListener('pointerdown',e=>{
   if(!e.isTrusted||!signedIn||!enabled()||tour.open)return;
   guidanceEvent4934('activity');
   const b=e.target.closest?.('button:disabled');
   if(b?.closest('.minePanel4925')&&$('mineRetry4925').hidden){
     const card=b.closest('.minePanel4925'),kind=card.id.replace('mine-card-',''),m=state.mine4925;
     if(m&&m[kind]<100){
       const level=m[kind]+1;
       if(kind==='depth'&&level>miningLevel4925(state))guidanceEvent4934('blocked','depth');
       else if(projectedBalance()/100<mineSpec4925(kind,level).cost)guidanceEvent4934('blocked','cabin');
     }
   }
 },true);
 document.addEventListener('click',e=>{
   if(!e.isTrusted||!signedIn||!enabled()||tour.open)return;
   const b=e.target.closest?.('#dock28 [data-tab],#chestNav [data-tab]');
   if(b)guidanceEvent4934('nav',b.dataset.tab);
   else guidanceEvent4934('activity');
 },true);
 refreshGuideAccount();refreshPreference();
 setInterval(()=>{
   if(!signedIn)return;
   refreshGuideAccount();refreshPreference();
   if(!enabled()||preferencePending!==null||document.hidden||tour.open||document.querySelector('dialog[open]')||drag33||busy31||confirm31||staffMode4920())return;
   if(state.mine4925&&state.clicks<=20&&!progress.finished&&!autoStarted){autoStarted=true;start();return}
   const now=Date.now();
   if(!state.mine4925||now<next||!hint.hidden)return;
   signals.page=page;
   const candidate=guideCandidate4934(state,signals,progress.shown,now);
   if(!candidate||(candidate.reason==='opportunity'&&(now-started<60000||shownThisSession>=4)))return;
   offer=candidate.topic;shownThisSession++;progress.shown[offer]=now;saveProgress();
   next=now+120000;
   $('tip44').textContent=candidate.reason==='blocked'?'Нужна помощь? '+lessons[offer][2]+' — покажу, как это работает.':candidate.reason==='nav'?'Хочешь разобраться? '+lessons[offer][2]+'.':lessons[offer][2]+' — могу подсказать.';
   hint.hidden=false;hintTimer=setTimeout(hideHint,18000);
 },4000);
}
const spoken42=new Set();
const lines42={
 fed:['Спасибо, очень вкусно!','Ты помнишь, что я люблю!','Теперь сил хватит на двоих!','Оставим крошки птицам?'],
 hungry:['Пойдём обедать?','У меня в животе забурчало.','Сейчас бы тёплого супа…'],
 rain:['Слышишь, как капли стучат по стеклу?','Давай посчитаем вспышки!','В дождь особенно уютно дома.'],
 pet:['Давай играть! Ты водишь.','Куда ты спрятал мячик?','Кто первый добежит до окна?','Подвинься, я тоже хочу на коврик!','Расскажешь, что тебе снилось?','Хочешь, почитаю тебе сказку?','Дай лапку! Ой, или крыло?','Тсс… слышишь шаги за окном?','Ну как тебе наш новый дом?','А ты тоже любишь смотреть на звёзды?','Я умею прыгать. А ты?','Иди сюда, я соскучился!'],
 home:['У меня сегодня столько планов!','Давай что-нибудь переставим?','Хорошо, когда ты рядом.','Что бы нам сегодня придумать?','Какая красивая комната у нас получается!','Мне нравится здесь жить.']
};
let until42=0;
function say42(group,now){
 const remaining=lines42[group].filter(s=>!spoken42.has(s));
 if(!remaining.length)return;
 const line=remaining[Math.floor(Math.random()*remaining.length)];
 spoken42.add(line);until42=now+3700;
 $('speech42').textContent=line;
}
// Each sequence has a lead gesture and a distinct follow-through. No repeat until the deck is empty.
const sequences42=moves36.slice(0,20).flatMap((lead,i)=>Array.from({length:15},(_,j)=>[lead,moves36[(i+j+1)%moves36.length]]));
const deck42=[];
function step42(r,now,enabled){
 const neutral=[0,0,0,1,1,0];
 if(!enabled){r.begin42=null;return neutral}
 if(r.begin42==null||now-r.begin42>=4900){
   if(!deck42.length)deck42.push(...sequences42);
   r.sequence=deck42.splice(Math.floor(Math.random()*deck42.length),1)[0];r.begin42=now;
 }
 const elapsed=now-r.begin42;
 if(elapsed>3800)return neutral;
 const [,frames]=r.sequence[elapsed<1900?0:1];
 const u=elapsed%1900/1900*(frames.length+1),i=Math.floor(u),f=(1-Math.cos(Math.PI*(u-i)))/2;
 const a=frames[i-1]||neutral,b=frames[i]||neutral;
 return neutral.map((v,j)=>(a[j]??v)*(1-f)+(b[j]??v)*f);
}

function dish43(key){
 const art={
 apple:'<path fill="#663140" d="M7 2h2v3h3v1h2v6h-1v2h-2v1H5v-1H3v-2H2V6h2V5h3z"/><path fill="#d52f47" d="M4 6h8v1h1v5h-2v2H5v-2H3V7h1z"/><path fill="#ff6359" d="M4 7h6v4H9v2H5v-2H4z"/><path fill="#fff3c8" d="M5 7h2v1H6v2H5z"/><path fill="#6aba55" d="M9 3h1V2h4v2h-2v1H9z"/>',
 soup:'<path fill="#fff1ce" d="M5 1h1v2h1v2H6V3H5zm5 0h1v2h-1v2H9V3h1z"/><path fill="#522746" d="M1 6h14v5h-2v2h-2v2H5v-2H3v-2H1z"/><path fill="#83bada" d="M2 8h12v2h-2v2h-2v2H6v-2H4v-2H2z"/><path fill="#fff7da" d="M2 7h12v2H2zm2 3h3v2H4z"/><path fill="#ec762f" d="M3 7h10v1H3z"/><path fill="#588646" d="M5 6h2v2H5zm5 1h1v1h-1z"/>',
 pie:'<path fill="#703236" d="M1 8h2V6h2V4h6v2h2v2h2v4h-2v2H3v-2H1z"/><path fill="#ffa941" d="M2 8h2V6h2V5h4v1h2v2h2v2H2zM4 12h8v1H4z"/><path fill="#fff0a8" d="M3 8h10v1H3zM6 6h1v1H6zm3 0h1v1H9z"/><path fill="#d74a45" d="M3 10h10v2H3z"/>'
 };
 return '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">'+art[key]+'</svg>';
}

function read44(key,fallback){
 try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
function write44(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
function guideTopic4934(destination){
 return ({click:0,cabin:2,depth:3,skins:4,market:6,cases:7,owned:8,shop:9,leaders4915:10,pets4935:13})[destination]??-1;
}
function guideCandidate4934(s,signals,shown,now){
 if(s.noTips44||!s.mine4925||!signals.activity||now-signals.activity>30000)return null;
 const ready=topic=>!shown[topic]||now-shown[topic]>=20*60000;
 const choice=(topic,reason)=>ready(topic)?{topic,reason}:null;
 // Two recent impediments on the same action are stronger evidence than slow play.
 const blocks=signals.blocks.filter(v=>now-v.at<=45000);
 for(const b of [...blocks].reverse()){
   if(blocks.filter(v=>v.topic===b.topic).length>=2&&ready(b.topic))return choice(b.topic,'blocked');
 }
 // Revisiting the same destination three times while exploring multiple tabs.
 const nav=signals.nav.filter(v=>now-v.at<=40000);
 if(nav.length>=5&&new Set(nav.map(v=>v.page)).size>=2){
   const latest=nav[nav.length-1].page,topic=guideTopic4934(latest);
   if(topic>=0&&nav.filter(v=>v.page===latest).length>=3&&ready(topic))return choice(topic,'nav');
 }
 // Offer only actionable opportunities on the relevant screen; never judge tempo.
 const m=s.mine4925,where=signals.page,worked=s.clicks>=60,balance=s.coins+(s.cents||0)/100;
 const active=perks498(s.activeSkin);
 const betterSkin=Object.keys(s.ownedSkins||{}).some(k=>{
   if(!s.ownedSkins[k]||!skins[k])return false;
   const p=perks498(k);return p.tap>active.tap||p.auto>active.auto;
 });
 const stock=Object.values(s.inventory||{}).some(Boolean)||s.skinChests||s.royalChests||s.mineCardPacks4960||s.petChests4935;
 const lvl=miningLevel4925(s);
 const canDepth=m.depth<100&&lvl>m.depth&&balance>=mineSpec4925('depth',m.depth+1).cost;
 const canMine=(kind)=>m[kind]<100&&balance>=mineSpec4925(kind,m[kind]+1).cost;
 const options=[
   [5,betterSkin&&worked&&(where==='skins'||where==='click')],
   [8,stock&&(where==='cases'||where==='owned')],
   [3,where==='cabin'&&canDepth&&lvl-m.depth>=2],
   [2,where==='cabin'&&worked&&((m.robot===0&&canMine('robot'))||(m.pick===0&&canMine('pick')))],
   [13,where==='pets4935'&&s.petChests4935>0],
   [9,where==='shop'&&worked&&s.levels.tap===0&&s.gems>=upgradePrice(s,'tap')]
 ];
 for(const [topic,ok] of options)if(ok&&ready(topic))return choice(topic,'opportunity');
 return null;
}
function hintIndex44(s,seen,now){
 if(s.noTips44||seen.has(-1))return -1;
 const worked=s.clicks>=60,stock=Object.values(s.inventory||{}).some(Boolean)||s.skinChests||s.royalChests||s.mineCardPacks4960;
 if(s.mine4925){
  const m=s.mine4925,options=[[1,true],[3,miningLevel4925(s)>m.depth],[0,!s.clicks],[8,worked&&stock],[9,s.gems>=1],[4,Object.values(s.extras||{}).some(Boolean)],[2,worked&&(m.pick===0||m.robot===0)]];
  return options.find(([id,ok])=>ok&&!seen.has(id))?.[0]??-1;
 }
 const options=[
  [1,fullness42(s,now)<=25&&s.coins>=food42.apple[1]],
  [2,!s.clicks&&s.meals44>0],
  [3,worked&&(stock||s.coins>=cases.wood.cost&&!s.gems&&!Object.values(s.levels).some(Boolean))],
  [4,s.gems>=1&&!Object.values(s.levels).some(Boolean)],
  [6,Object.values(s.extras||{}).some(Boolean)&&s.activeSkin==='luck'],
  [9,worked&&s.coins>=furnishings.books.cost&&!Object.values(s.decorOn||{}).some(Boolean)],
  [10,Object.values(s.decorOn||{}).some(Boolean)&&!s.saved43],
  [8,s.saved43&&!Object.values(s.outfit||{}).some(Boolean)]
 ];
 return options.find(([id,ok])=>ok&&!seen.has(id))?.[0]??-1;
}
const prefs44={sound44:true,bot44:48,rain44:25,mineSound4948:true,mine44:35,...read44('sound44',{})},buses44={};
function bus44(channel){
 if(!buses44[channel]){
  const gain=audio37.createGain();
  gain.gain.value=prefs44.sound44?prefs44[channel]/100:0;
  gain.connect(audio37.destination);buses44[channel]=gain;
 }
 return buses44[channel];
}
function chirp44(event){
 const a=audio37;
 if(!a||a.state!=='running'||!prefs44.sound44||!prefs44.bot44)return;
 const notes={pat:[659,988,880],go:[523,784],fed:[523,659,784,1046],save:[784,988,1175]};
 notes[event].forEach((freq,i)=>{
   const t=a.currentTime+i*.085,osc=a.createOscillator(),amp=a.createGain();
   osc.type='sine';osc.frequency.setValueAtTime(freq*.97,t);osc.frequency.exponentialRampToValueAtTime(freq,t+.04);
   amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(.12,t+.015);
   amp.gain.exponentialRampToValueAtTime(.0001,t+.29);
   osc.connect(amp).connect(bus44('bot44'));osc.start(t);osc.stop(t+.31);
 });
}
function controls44(){
 const menu=$('roomGroup');
 const names=['Обстановка','Сиденья','Столы','Растения','Декор','Питомцы','Пол','Окна и двери','Обои','Ковры','Картины','Ёлка'];
 const icons=['M2 3h12v11H2zM3 7h10M8 7v6','M3 9V4h10v5M1 8h3v3h8V8h3v5H1z','M1 5h14v3H1zM3 8v6M13 8v6','M8 10V4M8 8L3 4v4h5l5-6v5H9M5 11h6v3H5z','M8 1l2 5h5l-4 4 1 5-4-3-4 3 1-5-4-4h5z','M3 7V2l4 3h2l4-3v9l-3 3H6l-3-3zM6 8v2M10 8v2','M1 6l7-4 7 4-7 4zM1 10l7 4 7-4','M2 2h12v12H2zM8 2v12M2 8h12','M2 3h10v11H2zM5 3v11M9 3v11M13 2h2v9h-2','M2 4h12v8H2zM4 2v12M12 2v12','M2 2h12v12H2zM3 11l4-5 3 4 2-2 2 3','M8 1l4 6h-2l4 5H2l4-5H4zM8 12v3'];
 if(menu)for(const [i,opt] of Array.from(menu.options).entries()){
  const b=document.createElement('button');b.dataset.group=opt.value;
  b.innerHTML='<img width="22" height="22" src="assets/nav/room'+i+'-4916.webp" alt="">'+names[i];
  b.onclick=()=>{menu.value=opt.value;menu.onchange();b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})};
  $('groups44').appendChild(b);
 }
 for(const key of ['sound44','bot44','rain44','mineSound4948','mine44']){
   const el=$(key),toggle=key==='sound44'||key==='mineSound4948';
   if(toggle)el.checked=prefs44[key];else el.value=prefs44[key];
   el.oninput=()=>{
    prefs44[key]=toggle?el.checked:+el.value;write44('sound44',prefs44);
    for(const [k,bus] of Object.entries(buses44))bus.gain.setTargetAtTime(prefs44.sound44?prefs44[k]/100:0,audio37.currentTime,.012);
    $('bot44').disabled=$('rain44').disabled=$('mineSound4948').disabled=!prefs44.sound44;
    $('mine44').disabled=!prefs44.sound44||!prefs44.mineSound4948;
    if(!prefs44.sound44||!prefs44.mineSound4948||!prefs44.mine44)mineSound4948.stop();
   };
   el.onchange=()=>{if(key==='rain44')thunder37();else if(key==='bot44'||key==='sound44')chirp44('go')};
 }
 $('bot44').disabled=$('rain44').disabled=$('mineSound4948').disabled=!prefs44.sound44;
    $('mine44').disabled=!prefs44.sound44||!prefs44.mineSound4948;
    if(!prefs44.sound44||!prefs44.mineSound4948||!prefs44.mine44)mineSound4948.stop();
}

// Pet collection is rendered from the server snapshot; only the server chooses and awards pets.
let petsReady4935=false,petsStamp4935='',petFilter4935=false,petEquipBusy4935=false;
const petRateText4935=m=>orePetBonus4970(m).toLocaleString(window.en44?'en-US':'ru-RU',{maximumFractionDigits:1})+'%';
function setupPets4935(){
 const buy=()=>purchaseChest4924({type:'buyPetChest4935',count:1});
 const open=()=>openChest4920({type:'openBatch4923',counts:{pet:1}});
 for(const id of ['buyPet4935','buyPetCase4935'])$(id).onclick=buy;
 for(const id of ['openPet4935','openPetCase4935'])$(id).onclick=open;
 $('retryPetBuy4935').onclick=()=>purchaseChest4924(null,true);
 $('retryPetOpen4935').onclick=()=>openChest4920(null,true);
 $('minePet4935').onclick=()=>document.querySelector('#dock28 [data-tab="pets4935"]').click();

 const el=(tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;return e};
 for(const [i,t] of petTiers4935.entries()){
   const option=el('option',t.name);option.value=i;$('petTier4935').append(option);
   const row=el('div','');row.style.color=t.color;
   row.append(el('span',t.name),el('b',(t.weight/10).toLocaleString('ru-RU')+'%'),el('span','+'+petRateText4935(t.milli)+' '+(window.en44?'ore speed':'скорости руды')));$('petOdds4935').append(row);
 }
 const filter=owned=>{petFilter4935=owned;for(const [id,active] of [['petAll4935',!owned],['petOwned4935',owned]]){$(id).classList.toggle('active',active);$(id).setAttribute('aria-pressed',String(active))}renderPets4935()};
 $('petAll4935').onclick=()=>filter(false);$('petOwned4935').onclick=()=>filter(true);
 $('petTier4935').onchange=()=>renderPets4935();
 $('petGrid4935').onclick=async e=>{
   const b=e.target.closest('button[data-equip-pet]');if(!b||petEquipBusy4935||!signedIn)return;
   const key=b.dataset.equipPet;if(!ownsPet4935(state,key)||equippedPet4935(state)===key)return;
   petEquipBusy4935=true;renderPets4935();
   try{await enqueue(async()=>{await flushTaps();if(signedIn)await send({type:'equipPet4935',key,resetEpoch4918:state.resetEpoch4918||0,requestId:crypto.randomUUID()})})}
   catch(error){report(error)}
   finally{petEquipBusy4935=false;renderPets4935()}
 };
 petsReady4935=true;renderPets4935();
}
function renderPets4935(){
 if(!petsReady4935)return;
 const enabled=!!state.petFeature4935&&!!state.mine4925,stock=state.petChests4935||0;
 $('petStore4935').hidden=!enabled;$('petStock4935').hidden=!stock;
 for(const id of ['buyPet4935','buyPetCase4935'])$(id).disabled=!enabled||chestPurchaseBlocked4924();
 for(const id of ['openPet4935','openPetCase4935'])$(id).disabled=!enabled||!stock||chestOpeningBlocked4920();
 for(const id of ['petCount4935','petChestCount4935'])$(id).textContent='В наличии · '+format(stock);
 $('retryPetBuy4935').hidden=!pendingPurchase4924;$('retryPetBuy4935').disabled=chestBusy.has('buy');
 $('retryPetOpen4935').hidden=!pendingChest4920;$('retryPetOpen4935').disabled=chestBusy.has('open')||$('modal').open||performance.now()<chestUnlock4920;
 if(page!=='pets4935')return;
 const active=equippedPet4935(state),owned=petPool4935.filter(k=>ownsPet4935(state,k)),tier=$('petTier4935').value;
 const stamp=[currentPlayerId,active,owned.join(','),ownsPet4935(state,'starter'),petFilter4935,tier,petEquipBusy4935,enabled].join('|');
 if(stamp===petsStamp4935)return;petsStamp4935=stamp;
 $('petCollection4935').textContent=owned.length+' / 50';
 $('petActiveName4935').textContent=active?pets4935[active].name:'Питомец не выбран';
 $('petActiveRate4935').textContent=active?'+'+petRateText4935(petRateMilli4935(state))+' '+(window.en44?'ore speed':'скорости руды'):'';
 drawPet4935($('petActiveArt4935').getContext('2d'),active,5);
 const grid=$('petGrid4935'),frag=document.createDocumentFragment();
 const el=(tag,txt)=>{const x=document.createElement(tag);x.textContent=txt;return x};
 for(const key of ['starter',...petPool4935]){
   const pet=pets4935[key],rarity=petTiers4935[pet.tier],have=ownsPet4935(state,key),selected=active===key;
   if(petFilter4935&&!have||tier!==''&&Number(tier)!==pet.tier)continue;
   const card=document.createElement('article');card.className='petCard4935';card.dataset.owned=String(have);card.dataset.active=String(selected);card.style.setProperty('--petRim',rarity.color);
   const art=document.createElement('canvas');art.width=52;art.height=36;art.setAttribute('aria-hidden','true');drawPet4935(art.getContext('2d'),key,5);
   const name=el('strong',pet.name),tag=el('small',rarity.name),rate=el('b','+'+petRateText4935(rarity.milli)+' '+(window.en44?'ore speed':'скорости руды')),button=el('button',selected?'Выбран':have?'Выбрать':key==='starter'?'Шахта: уровень 1':'Только из сундука');
   button.type='button';button.dataset.equipPet=key;button.disabled=!have||selected||petEquipBusy4935||!enabled;card.append(art,name,tag,rate,button);frag.append(card);
 }
 if(!frag.childNodes.length)frag.append(el('p','Нет питомцев этой редкости.'));
 grid.replaceChildren(frag);
}
