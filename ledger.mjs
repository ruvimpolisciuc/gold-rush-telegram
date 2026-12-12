import { createHmac, timingSafeEqual, randomUUID, randomInt } from 'node:crypto';
import {
  cases, upgrades, skins, chestPrice, tierForRoll, defaults, tapReward, levelInfo, upgradePrice, comboWindow,
  heartGuarantee, heartChance, holidayPhase
} from './public/rules.js';

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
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
  const balance = state.coins + amount;
  requireThat(Number.isSafeInteger(balance) && balance >= 0, 'Превышен допустимый баланс.');
  state.coins = balance;
}
const publicIdPattern = /^GR-[A-F0-9]{16}$/;
const requestIdPattern = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;

function applyAction(player, input, now) {
  const state = player.state;
  const { type, key, count, counts, gaps } = input;
  switch (type) {
    case 'sync':
      return {};
    case 'tapMinute':
    case 'tap': {
      const minute = type === 'tapMinute';
      const tail = minute ? input.tail : 0;
      requireThat(Number.isInteger(tail) && tail >= 0 && tail <= 60000, 'Неверное время серии.');
      requireThat(Array.isArray(gaps) && gaps.length >= 1 && gaps.length <= (minute ? 1300 : 100) &&
        gaps.every(gap => Number.isInteger(gap) && gap >= 0 && gap <= 1000), 'Неверная серия нажатий.');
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
        player.tap.combo = continuing && gap <= comboWindow(state) ? player.tap.combo + 1 : 1;
        continuing = true;
        coins += tapReward(state, player.tap.combo);
        if (player.tap.combo >= 6 && (++state.heartAttempts >= heartGuarantee(state) ||
          randomInt(1000000) < heartChance(state) * 1000000)) {
          state.heartAttempts = 0;
          hearts++;
        }
        accepted++;
      }
      refill(idle);
      player.tap.at = Math.max(now, player.tap.at);
      player.tap.tail = idle;
      addCoins(state, coins);
      state.clicks += accepted;
      state.xp += accepted;
      state.hearts += hearts;
      return { accepted, hearts, coins, combo: player.tap.combo };
    }
    case 'upgrade': {
      requireThat(Object.hasOwn(upgrades, key), 'Улучшение не найдено.');
      const price = upgradePrice(state, key);
      requireThat(state.gems >= price, 'Недостаточно рубинов.');
      state.gems -= price;
      state.levels[key]++;
      return {};
    }
    case 'buyCases': {
      requireThat(Object.hasOwn(cases, key) && isCount(count) && Number.isSafeInteger(cases[key].cost * count),
        'Укажи целое количество сундуков.');
      const cost = cases[key].cost * count;
      requireThat(state.coins >= cost, 'Недостаточно монет.');
      state.coins -= cost;
      state.inventory[key] += count;
      return { count };
    }
    case 'openCases': {
      requireThat(counts && typeof counts === 'object' && !Array.isArray(counts), 'Выбери сундуки.');
      let total = 0, gems = 0, bonus = 0;
      for (const [kind, quantity] of Object.entries(counts)) {
        requireThat(Object.hasOwn(cases, kind) && Number.isSafeInteger(quantity) && quantity >= 0 &&
          quantity <= state.inventory[kind], 'У тебя нет такого количества сундуков.');
        total += quantity;
      }
      requireThat(total > 0 && total <= 1000, 'За один раз можно открыть от 1 до 1 000 сундуков.');
      for (const [kind, quantity] of Object.entries(counts)) {
        const { cost, min, max } = cases[kind];
        for (let i = 0; i < quantity; i++) {
          gems += randomInt(min, max + 1);
          if (randomInt(100) < 8) bonus += Math.floor(cost * (.3 + randomInt(10000) / 10000));
        }
        state.inventory[kind] -= quantity;
      }
      state.gems += gems;
      addCoins(state, bonus);
      return { total, gems, bonus };
    }
    case 'buySkinChest': {
      requireThat(state.hearts >= chestPrice, 'Нужно 100 сердец.');
      state.hearts -= chestPrice;
      state.skinChests = (state.skinChests || 0) + 1;
      return {};
    }
    case 'openSkinChest': {
      requireThat(state.skinChests > 0, 'Нет сундуков с обликами.');
      const tier = tierForRoll(randomInt(1000));
      const choices = Object.keys(tier.items);
      const id = choices[randomInt(choices.length)];
      state.skinChests--;
      const duplicate = !!state.ownedSkins[id];
      state.extras ??= {};
      if (duplicate) state.extras[id] = (state.extras[id] || 0) + 1;
      state.ownedSkins[id] = true;
      return { id, duplicate };
    }
    case 'sellExtra': {
      requireThat(typeof key === 'string' && Object.hasOwn(skins,key) && skins[key].tier &&
        state.ownedSkins[key] && state.extras?.[key] > 0, 'Можно продать только дубликат.');
      const amount = skins[key].tier.price;
      state.extras[key]--;
      addCoins(state, amount);
      return {amount};
    }
    case 'skin': {
      requireThat(Object.hasOwn(skins, key), 'Облик не найден.');
      const skin = skins[key];
      if (!state.ownedSkins[key]) {
        requireThat(!skin.tier, 'Этот облик выпадает из сундука.');
        if (skin.event) requireThat(holidayPhase(now) === 'open', 'Новогодняя раздача сейчас закрыта.');
        else {
          requireThat(levelInfo(state).level >= skin.level && state.hearts >= skin.cost, 'Нужен подходящий уровень и достаточное количество сердец.');
          state.hearts -= skin.cost;
        }
        state.ownedSkins[key] = true;
      }
      state.activeSkin = key;
      return { name: skin.name };
    }
    default: throw new ApiError(400, 'Неизвестное действие.');
  }
}

export function createLedger(db, transaction) {
  db.exec(`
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
  const byTelegram = db.prepare('SELECT * FROM players WHERE telegram_id=?');
  const byPublic = db.prepare('SELECT * FROM players WHERE public_id=?');
  const insert = db.prepare('INSERT INTO players VALUES(?,?,?,?)');
  const update = db.prepare('UPDATE players SET state=?,tap=? WHERE telegram_id=?');
  const previous = db.prepare('SELECT payload,result FROM operations WHERE telegram_id=? AND request_id=?');
  const remember = db.prepare('INSERT INTO operations VALUES(?,?,?,?,?)');
  const transfer = db.prepare('INSERT INTO transfers VALUES(?,?,?,?,?)');
  const oldOps = db.prepare('DELETE FROM operations WHERE created < ? AND NOT EXISTS (SELECT 1 FROM transfers WHERE transfers.sender=operations.telegram_id AND transfers.request_id=operations.request_id)');
  let nextCleanup = 0;
  const decode = row => ({ ...row, state: JSON.parse(row.state), tap: JSON.parse(row.tap) });
  const write = player => update.run(JSON.stringify(player.state), JSON.stringify(player.tap), player.telegram_id);
  function accrue(state, now) {
    const seconds = Math.min(3600, Math.max(0, Math.floor((now - state.lastSave) / 1000)));
    if (!seconds) return;
    addCoins(state, seconds * state.levels.auto);
    state.lastSave += Math.floor((now - state.lastSave) / 1000) * 1000;
  }
  function act(telegramId, input, now = Date.now()) {
    requireThat(input && typeof input === 'object' && !Array.isArray(input), 'Некорректный запрос.');
    const mutation = input.type !== 'sync';
    requireThat(!mutation || (typeof input.requestId === 'string' && requestIdPattern.test(input.requestId)), 'Некорректный номер операции.');
    // The ledger runs synchronously. A passive account has no income to commit.
    if (!mutation && now < nextCleanup) {
      const row = byTelegram.get(telegramId);
      if (row) {
        const state = JSON.parse(row.state);
        if (!state.levels.auto || now - state.lastSave < 1000)
          return { playerId: row.public_id, state, result: {}, serverTime: now };
      }
    }
    const response = transaction(() => {
      if (now >= nextCleanup) oldOps.run(now - 48 * 3600 * 1000);
      let row = byTelegram.get(telegramId);
      if (!row) {
        let publicId;
        do { publicId = 'GR-' + randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase(); } while (byPublic.get(publicId));
        insert.run(telegramId, publicId, JSON.stringify({ ...defaults(), lastSave: now }), JSON.stringify({ at: now, credit: 3, combo: 0 }));
        row = byTelegram.get(telegramId);
      }
      const player = decode(row);
      if (mutation || player.state.levels.auto) accrue(player.state, now);
      const payload = JSON.stringify(input);
      const prior = mutation && previous.get(telegramId, input.requestId);
      let result;
      if (prior) {
        requireThat(prior.payload === payload, 'Номер операции уже использован.', 409);
        result = JSON.parse(prior.result);
      } else if (input.type === 'transfer') {
        const { recipient, amount, requestId } = input;
        requireThat(typeof recipient === 'string' && publicIdPattern.test(recipient) && isCount(amount), 'Проверь ID и количество монет.');
        requireThat(recipient !== player.public_id, 'Нельзя отправить монеты самому себе.');
        const targetRow = byPublic.get(recipient);
        requireThat(targetRow, 'Игрок с таким ID не найден.', 404);
        requireThat(player.state.coins >= amount, 'Недостаточно монет.');
        const target = decode(targetRow);
        addCoins(player.state, -amount);
        addCoins(target.state, amount);
        write(target);
        transfer.run(telegramId, target.telegram_id, requestId, amount, now);
        result = { recipient, amount };
      } else {
        result = applyAction(player, input, now);
      }
      if (JSON.stringify(player.state) !== row.state || JSON.stringify(player.tap) !== row.tap)
        write(player);
      if (mutation && !prior) remember.run(telegramId, input.requestId, payload, JSON.stringify(result), now);
      return { playerId: player.public_id, state: player.state, result, serverTime: now };
    });
    if (now >= nextCleanup) nextCleanup = now + 3600000;
    return response;
  }
  return { act };
}

