'use strict';

const $ = id => document.getElementById(id);
const format = number => Math.floor(number).toLocaleString('ru-RU');
import {rollHeart,tiers,chestPrice,cases,upgrades,skins,defaults,clickPower,levelInfo,upgradePrice,comboWindow,comboMultiplier,tapReward,holidayStart,holidayEnd,holidayPhase} from './rules.js?v=7';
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
function renderHoliday(now = serverTime()) {
  const phase = holidayPhase(now);
  const owned = state.ownedSkins.newyear;
  const selected = state.activeSkin === 'newyear';
  const button = $('skin-newyear');
  button.disabled = selected || (!owned && phase !== 'open');
  button.textContent = selected ? 'ВЫБРАНА' : owned ? 'ВЫБРАТЬ' :
    phase === 'open' ? 'ЗАБРАТЬ БЕСПЛАТНО' : phase === 'ended' ? 'НЕДОСТУПНА' : 'СКОРО';
  $('holidayTimer').textContent = owned ? 'Монета получена' :
    phase === 'ended' ? 'Раздача завершилась' :
    phase === 'open' ? 'До конца: ' + countdown(holidayEnd, now) :
    'До начала: ' + countdown(holidayStart, now);
}
function selectSkin(key) { runAction('skin', { key }); }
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
  const info = levelInfo(state);
  $('level').textContent = info.level;
  paintHearts();
  renderHoliday();
  for (const [key, skin] of Object.entries(skins)) {
    if (skin.event) continue;
    const button = $('skin-' + key);
    const owned = state.ownedSkins[key];
    if (skin.tier) {
      const count = state.extras?.[key] || 0;
      button.disabled = !owned || state.activeSkin === key;
      button.textContent = !owned ? 'В СУНДУКЕ' : button.disabled ? 'ВЫБРАНА' : 'ВЫБРАТЬ';
      $('extra-'+key).textContent = count ? 'Дубликаты · '+count : owned ? 'В коллекции' : 'Не получен';
      $('sell-'+key).hidden = !count;
      continue;
    }
    button.disabled = state.activeSkin === key || (!owned && (info.level < skin.level || heartPreview.hearts < skin.cost));
    button.textContent = state.activeSkin === key ? 'ВЫБРАНА' : owned ? 'ВЫБРАТЬ' : 'КУПИТЬ';
  }
  $('levelBar').style.width = (100 * info.remain / info.need) + '%';
  $('xpText').textContent = format(info.remain) + ' / ' + format(info.need) + ' XP';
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
    buy.textContent = price ? 'КУПИТЬ · ' + format(price) + ' 🟡' : 'ВЫБЕРИ КОЛИЧЕСТВО';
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
  const pool = tiers.flatMap(t=>Object.keys(t.items));
  $('collected').textContent = pool.filter(k=>state.ownedSkins[k]).length+' / '+pool.length;
  $('openAll').hidden = total === 0;
  total += stock;
  $('ownedCount').textContent = total ? '(' + format(total) + ')' : '';
  $('emptyCases').hidden = total > 0;
}
const rapidInputs = [];
let blockedUntil = 0;
let lastInput = -Infinity;
let lastGuardNotice = -Infinity;
const companion = $('companion');
const companionLine = $('companionLine');
let companionMessageUntil = 0;
let lastCompanionMood = '';
let lastCompanionUpdate = -Infinity;

function companionMessage(mood, message, duration = 0, now = performance.now()) {
  companion.dataset.mood = mood;
  if (companionLine.textContent !== message) companionLine.textContent = message;
  lastCompanionMood = mood;
  companionMessageUntil = now + duration;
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

function updateCompanion(now) {
  if (now < companionMessageUntil || now - lastCompanionUpdate < 240) return;
  lastCompanionUpdate = now;
  const pause = now - lastTap;
  const mood = pause > 9500 ? 'sleep' : pause > 2400 ? 'idle' : combo >= 6 ? 'excited' : 'calm';
  if (mood === lastCompanionMood) return;
  const messages = {
    sleep: Number.isFinite(lastTap) ? 'Если отдыхаешь, отдохну с тобой.' : 'Я рядом. Как насчёт первой серии?',
    idle: state.levels.auto ? 'Пауза? Золотой робот продолжает добычу.' : 'Когда будешь готов, попробуй удержать серию.',
    excited: 'Ритм пойман! Продолжай, пока шкала не опустела.',
    calm: 'Вижу твои клики. Шкала серии показывает, сколько времени до сброса.'
  };
  companionMessage(mood, messages[mood], 0, now);
}
function mine(event) {
  const now = performance.now();
  if (!signedIn || pendingTaps.length >= 1300 || !acceptClick(event, now)) return;
  const gap = now - lastTap;
  combo = gap <= comboWindow(state) ? combo + 1 : 1;
  lastTap = now;
  pendingTaps.push(Math.min(1000, Math.round(gap)));
  const amount = tapReward(state, combo);
  if (combo >= 6) pendingAttempts++;
  const won = combo >= 6 && rollHeart(heartPreview);
  if (won) {
    heartPreview.hearts++;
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
      if(type==='buySkinChest') return toast('Куплено! Открой раздел «Мои сундуки».');
      if(type==='sellExtra') return toast('Продано · +'+format(result.amount)+' монет');
      const skin = skins[result.id];
      $('rewardIcon').src='assets/'+skin.image+'.png';
      $('rewardTitle').textContent=skin.name;
      $('rewardText').textContent=skin.tier.label+' · '+(result.duplicate ?
        'Дубликат. Можно продать за '+format(skin.tier.price)+' монет в разделе «Монеты».' :
        'Новый облик! Выбери его в разделе «Монеты».');
      $('modal').classList.remove('hidden');
      $('modal').showModal();
      $('closeModal').focus();
    });
  } catch(error) { report(error); }
  finally { chestBusy=false; render(); }
}
function showReward({ total, gems, bonus }) {
  $('rewardIcon').src='assets/ruby.webp';
  $('rewardTitle').textContent='Награда';
  $('rewardText').innerHTML = 'Открыто: ' + format(total) + ' · +' + format(gems) + ' ' + rubyIcon + (bonus ? ' и +' + format(bonus) + ' монет' : '');
  $('modal').classList.remove('hidden');
  $('modal').showModal();
  $('closeModal').focus();
}
function setup() {
  for (const [key, skin] of Object.entries(skins)) {
    if (skin.tier) {
      const t=skin.tier;
      $('drops').insertAdjacentHTML('beforeend',`<article class="case skin drop" style="--tier:${t.color}">
        <img class="skin-art" src="assets/${skin.image}.png" alt="" loading="lazy">
        <b>${t.label}</b><h3>${skin.name}</h3><p id="extra-${key}"></p>
        <button id="skin-${key}"></button><button hidden id="sell-${key}">Продать 1 за ${format(t.price)} монет</button></article>`);
      $('skin-'+key).addEventListener('click',()=>selectSkin(key));
      $('sell-'+key).addEventListener('click',()=>chestAction('sellExtra',key));
      continue;
    }
    const price = skin.cost ? skin.cost + ' <img class="heart-icon" src="assets/heart.webp" alt="сердец"> · Ур. ' + skin.level : 'Стартовый облик';
    $('skinGrid').insertAdjacentHTML('beforeend', `<article class="case skin">
      <img class="skin-art" src="assets/${skin.image}.png" alt="" loading="lazy">
      <h3>${skin.name}</h3>${skin.event
        ? '<p>31 декабря 2026 · время Молдовы</p><p class="holiday-timer" id="holidayTimer"></p>'
        : '<p>' + price + '</p>'}<button id="skin-${key}"></button></article>`);
    $('skin-' + key).addEventListener('click', () => selectSkin(key));
  }
  updateCoin();
  for (const [key, entry] of Object.entries(upgrades)) {
    const item = document.createElement('article');
    item.className = 'upgrade';
    item.innerHTML = `<span class="upgrade-art" aria-hidden="true">
      <img src="assets/${entry.icon}.png" alt="">
      <img class="upgrade-art-pressed" src="assets/${entry.icon}_pressed.png" alt="">
    </span><div class="upgrade-copy"><h3>${entry.name}</h3><p>${entry.desc}</p></div><button id="buy-${key}"></button>`;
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
  $('buyChest').addEventListener('click',()=>chestAction('buySkinChest'));
  $('openChest').addEventListener('click',()=>chestAction('openSkinChest'));
  $('odds').innerHTML = tiers.map(t=>`<div style="color:${t.color}"><span>${t.label}</span><span>${(t.weight/10).toLocaleString('ru-RU')}%</span><span>${format(t.price)} монет</span></div>`).join('');
  $('openAll').addEventListener('click', () => openCases({ ...state.inventory }));
  document.querySelectorAll('.tab').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.tab,.page').forEach(element => {
      element.classList.remove('active');
      element.removeAttribute('aria-current');
    });
    button.classList.add('active');
    button.setAttribute('aria-current', 'page');
    $(button.dataset.tab).classList.add('active');
    render();
    window.scrollTo(0, 0);
  }));
  $('coinButton').addEventListener('keydown', event => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
  });
  document.body.addEventListener('click', event => {
    if (!$('click').classList.contains('active') || !$('modal').classList.contains('hidden')) return;
    if (event.target.closest('button,a,input,label,textarea,select') && !event.target.closest('#coinButton')) return;
    if (!event.target.closest('#modal')) mine(event);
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
  animateCoin(Math.min((now - previous) / 1000, .25));
  previous = now;
  const remaining = Math.max(0, 1 - (now - lastTap) / comboWindow(state));
  if (remaining === 0) combo = 0;
  if ($('click').classList.contains('active')) {
    updateCompanion(now);
    $('comboText').textContent = format(combo);
    $('multiplier').textContent = '×' + comboMultiplier(combo).toLocaleString('ru-RU');
    $('rhythmMeter').value = remaining * 100;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
setInterval(() => {
  if (signedIn) renderHoliday();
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
let transferAttempt = null;
let currentPlayerId;
function rememberTransfer(attempt) {
  transferAttempt = attempt;
  try {
    const key = 'goldrush_pending_transfer_' + currentPlayerId;
    if (attempt) localStorage.setItem(key, JSON.stringify(attempt));
    else localStorage.removeItem(key);
  } catch {}
}
const pendingTaps = [];
let pendingCoins = 0, sendingCoins = 0;
const projectedBalance = () => state.coins + pendingCoins + sendingCoins;
function paintBalance() {
  $('coins').textContent = format(projectedBalance());
  $('coinLabel').textContent = pendingCoins || sendingCoins ? 'Монеты ≈' : 'Монеты';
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
const transferForm = $('transferForm');
const serverTime = () => Date.now() + clockOffset;

function enqueue(action) {
  const next = queue.then(action);
  queue = next.catch(() => {});
  return next;
}

function applySnapshot(data) {
  lastSnapshot = performance.now();
  const changedSkin = state.activeSkin !== data.state.activeSkin;
  state = data.state;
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
    outstanding = { type:'tapMinute', gaps:pendingTaps.splice(0), requestId:crypto.randomUUID(),
      tail: Number.isFinite(lastTap) ? Math.min(60000, Math.max(0, Math.round(performance.now()-lastTap))) : 0 };
    pendingAttempts = 0;
    sendingCoins = pendingCoins;
    pendingCoins = 0;
    saveQueue();
  }
  if (!outstanding) return;
  const level = levelInfo(state).level;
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
  } else if (next > level) {
    companionMessage('excited', `Уровень ${next}! Проверь новые облики во вкладке «Монеты».`, 4000);

  } else if ([20,60].some(n => result.combo >= n && result.combo - result.accepted < n)) {
    companionMessage('excited', `Серия ${result.combo}! Золото ×${comboMultiplier(result.combo).toLocaleString('ru-RU')}.`, 2000);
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

transferForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!signedIn || $('sendCoins').disabled) return;
  const recipient = $('transferRecipient').value.trim().toUpperCase();
  const raw = $('transferAmount').value.trim();
  const amount = Number(raw);
  const status = $('transferStatus');
  if (!/^GR-[A-F0-9]{16}$/.test(recipient) || !/^\d+$/.test(raw) || !Number.isSafeInteger(amount) || amount <= 0) {
    status.textContent = 'Укажи ID получателя и целое положительное количество монет.';
    return;
  }
  if (recipient === $('playerId').textContent) {
    status.textContent = 'Нельзя отправить монеты самому себе.';
    return;
  }
  if (transferAttempt && (transferAttempt.recipient !== recipient || transferAttempt.amount !== amount)) {
    status.textContent = 'Сначала повтори перевод с прежними ID и суммой, чтобы проверить его результат.';
    return;
  }
  $('sendCoins').disabled = true;
  status.textContent = 'Отправляем монеты…';
  enqueue(async () => {
    await flushTaps();
    if (!signedIn) return;
    if (!transferAttempt) rememberTransfer({ type:'transfer', recipient, amount, requestId:crypto.randomUUID() });
    const result = await send(transferAttempt);
    rememberTransfer(null);
    transferForm.reset();
    status.textContent = format(result.amount) + ' монет отправлено игроку ' + result.recipient + '.';
  }).catch(error => {
    if (error.status && error.status !== 401) rememberTransfer(null);
    status.textContent = error.message;
    if (error.status === 401) report(error);
  }).finally(() => { $('sendCoins').disabled = false; });
});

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
    try {
      transferAttempt = JSON.parse(localStorage.getItem('goldrush_pending_transfer_' + currentPlayerId));
      if (transferAttempt) {
        $('transferRecipient').value = transferAttempt.recipient;
        $('transferAmount').value = transferAttempt.amount;
        $('transferStatus').textContent = 'Проверь результат предыдущего перевода, повторив отправку.';
      }
    } catch { transferAttempt = null; }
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
  if (!signedIn || document.hidden || syncing) return;
  const interval = resume ? 3000 : 60000;
  if (performance.now() - lastSnapshot < interval || tapTimer !== undefined) return;
  syncing = true;
  enqueue(async () => {
    if (!signedIn || document.hidden || tapTimer !== undefined || performance.now() - lastSnapshot < interval) return;
    if (outstanding || pendingTaps.length) await flushTaps();
    else await send({ type:'sync' });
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
