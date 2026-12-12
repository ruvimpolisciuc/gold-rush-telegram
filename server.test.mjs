import assert from 'node:assert/strict';
import test from 'node:test';
import { createHmac, randomUUID } from 'node:crypto';
import { createGameServer, createStore, telegramIdentity } from './server.mjs';

const token = '123456:TEST_TOKEN';
const signed = (id, now, key = token) => {
  const fields = new URLSearchParams({ user: JSON.stringify({ id }), auth_date: String(Math.floor(now/1000)) });
  fields.sort();
  const secret = createHmac('sha256','WebAppData').update(key).digest();
  fields.set('hash', createHmac('sha256',secret).update([...fields].map(pair=>pair.join('=')).join('\n')).digest('hex'));
  return fields;
};
const operation = (type, fields = {}) => ({ type, ...fields, requestId: randomUUID() });

test('Telegram signature, expiry and forged identity', () => {
  const now = Date.now();
  const fields = signed(123, now);
  assert.equal(telegramIdentity(fields.toString(), token, now), '123');
  fields.set('user', JSON.stringify({ id:456 }));
  assert.throws(() => telegramIdentity(fields.toString(), token, now), { status:401 });
  assert.throws(() => telegramIdentity(signed(123, now-13*3600000).toString(), token, now), { status:401 });
});

test('Stable IDs, server mining, atomic and repeat-safe transfers', t => {
  const store = createStore(':memory:');
  t.after(store.close);
  const sync = { type:'sync' };
  const now = Date.now();
  const sender = store.act('1', sync, now);
  const recipient = store.act('2', sync, now);
  assert.notEqual(sender.playerId, recipient.playerId);
  assert.equal(store.act('1', sync, now).playerId, sender.playerId);
  assert.equal(store.act('1', { ...sync, state:{ coins:9999999 } }, now).state.coins, 0);
  const mined = store.act('1', operation('tap', { gaps:Array(100).fill(80) }), now + 1000);
  assert.equal(mined.result.accepted, 21);
  const transfer = operation('transfer', { recipient:recipient.playerId, amount:10 });
  assert.equal(store.act('1', transfer, now+1100).state.coins, mined.state.coins - 10);
  assert.equal(store.act('1', transfer, now+1200).state.coins, mined.state.coins - 10);
  assert.equal(store.act('2', sync, now+1300).state.coins, 10);
  assert.throws(() => store.act('1', { ...transfer, amount:11 }, now+1300), { status:409 });
  for (const [recipientId, amount] of [[sender.playerId,1],[recipient.playerId,99999],['GR-0000000000000000',1],[recipient.playerId,-1]]) {
    assert.throws(() => store.act('1', operation('transfer', { recipient:recipientId, amount }), now+1400));
  }
  assert.equal(store.act('1', sync, now+1500).state.coins, mined.state.coins - 10);
  assert.equal(store.act('2', sync, now+1500).state.coins, 10);
});

test('Signed Telegram request required over HTTP', async t => {
  const store = createStore(':memory:');
  const server = createGameServer(store, token);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(async () => { await new Promise(resolve=>server.close(resolve)); store.close(); });
  const origin = 'http://127.0.0.1:' + server.address().port;
  const options = { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ type:'sync' }) };
  const page=await fetch(origin);
  assert.match(await page.text(), /id="gameShell" hidden/);
  assert.equal((await fetch(origin+'/api/game',options)).status,401);
  options.headers.Authorization='Telegram '+signed(900,Date.now(),'other bot').toString();
  assert.equal((await fetch(origin+'/api/game',options)).status,401);
  options.headers.Authorization='Telegram '+signed(900,Date.now()).toString();
  const res=await fetch(origin+'/api/game',options);
  assert.equal(res.status,200);
  assert.match((await res.json()).playerId,/^GR-[A-F0-9]{16}$/);
});

test('Batched taps survive retry and preserve combo across one-second windows', t => {
  const db = createStore(':memory:');
  t.after(db.close);
  const now = Date.now();
  db.act('17',{type:'sync'},now);
  const batch = () => operation('tap',{gaps:Array(5).fill(200)});
  const first = batch();
  const a = db.act('17',first,now+1000);
  assert.equal(db.act('17',first,now+1100).state.coins,a.state.coins);
  const b = db.act('17',batch(),now+2000);
  assert.equal(b.result.combo,10);
  assert.equal(db.act('17',{type:'sync'},now+62000).state.clicks,10);
});

test('1000 accounts, two simulated minutes, retries and continuous combo', t => {
  const db = createStore(':memory:');
  t.after(db.close);
  const now = Date.now();
  for(let i=1;i<=1000;i++) {
    const id=String(i);
    db.act(id,{type:'sync'},now);
    const packet=()=>operation('tapMinute',{tail:200,gaps:Array(300).fill(200)});
    const first=packet();
    const a=db.act(id,first,now+60000);
    assert.equal(a.result.accepted,300);
    assert.deepEqual(db.act(id,first,now+60100).state,a.state);
    const b=db.act(id,packet(),now+120000);
    assert.equal(b.result.combo,600);
    assert.equal(b.state.clicks,600);
    assert.equal(b.state.coins,1451);
  }
});
test('A minute packet cannot mint time or supply a balance', t=>{
  const db=createStore(':memory:');
  t.after(db.close);
  const now=Date.now();
  db.act('1',{type:'sync'},now);
  const packet=(n,gap=55)=>operation('tapMinute',{gaps:Array(n).fill(gap),tail:0,coins:999999});
  assert.equal(db.act('1',packet(1100),now).state.coins,3);
  assert.equal(db.act('1',packet(1100),now).result.accepted,0);
  assert.equal(db.act('1',packet(1100,20),now+60000).result.accepted,0);
  assert.throws(()=>db.act('1',packet(1301),now+60000),{status:400});
  assert.ok(db.act('1',packet(1200),now+120000).result.accepted<=1113);
});

test('Integer combo awards with and without upgrades', async () => {
  const {defaults,tapReward}=await import('./public/rules.js');
  const state=defaults();
  const rewards=()=>[19,20,59,60,61].map(n=>tapReward(state,n));
  assert.deepEqual(rewards(),[1,2,2,2,3]);
  state.levels.tap=1;
  assert.deepEqual(rewards(),[2,4,4,5,5]);
  state.levels.epic=1;
  assert.deepEqual(rewards(),[7,14,14,17,18]);
});
