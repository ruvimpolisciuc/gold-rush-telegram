import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {existsSync} from 'node:fs';
import {createLedger} from './ledger.mjs';
import {tiers,skins,tierForRoll,exchange} from './rules.js';
test('Distribution, assets and original mythic skin',()=>{
 assert.equal(skins.mythic.image,'coin_06_mythic');
 const rolls=Array.from({length:1000},(_,i)=>tierForRoll(i));
 assert.deepEqual(tiers.map(t=>rolls.filter(r=>r===t).length),[500,250,150,70,25,5]);
 for(const s of Object.values(skins)) assert.ok(existsSync(new URL('./assets/'+s.image+'.png',import.meta.url)));
});
import crypto from 'node:crypto';
import {syncBuiltinESMExports} from 'node:module';
function forceSkin(t){
 const original=crypto.randomInt;
 crypto.randomInt=(...args)=>args.length===1&&args[0]===100?99:original(...args);
 syncBuiltinESMExports();
 t.after(()=>{crypto.randomInt=original;syncBuiltinESMExports()});
}
function setup(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 const store=createLedger(db,fn=>{db.exec('BEGIN');try{const val=fn();db.exec('COMMIT');return val}catch(e){db.exec('ROLLBACK');throw e}});
 const act=(type,key,requestId=randomUUID())=>store.act('9',{type,key,requestId});
 const state=act('sync').state;
 const save=()=>db.prepare('UPDATE players SET state=?').run(JSON.stringify(state));
 return {act,state,save,store};
}
test('30 hearts, no direct unlock, one drop per chest and safe retries',t=>{
 forceSkin(t);
 const {act,state,save}=setup(t);
 state.hearts=24;state.coins=100000;save();
 assert.throws(()=>act('buySkinChest'));
 assert.throws(()=>act('openSkinChest'));
 state.hearts=25;save();
 assert.throws(()=>act('skin','eye'));
 const buy=randomUUID(), open=randomUUID();
 assert.equal(act('buySkinChest',null,buy).state.hearts,0);
 assert.equal(act('buySkinChest',null,buy).state.skinChests,1);
 const first=act('openSkinChest',null,open);
 assert.equal(first.result.duplicate,false);
 assert.equal(first.state.skinChests,0);
 assert.equal(Object.keys(first.state.ownedSkins).length,3);
 assert.deepEqual(act('openSkinChest',null,open).result,first.result);
 assert.throws(()=>act('openSkinChest'));
 assert.throws(()=>act('sellExtra',first.result.id));
 assert.equal(act('skin',first.result.id).state.activeSkin,first.result.id);
});
test('Duplicate drops and removed fixed-price sale',t=>{
 forceSkin(t);
 const {act,state,save}=setup(t);
 state.skinChests=1;state.extras={};
 for(const tier of tiers) for(const key of Object.keys(tier.items)) {
   state.ownedSkins[key]=true;state.extras[key]=1;
 }
 save();
 const opened=act('openSkinChest');
 assert.ok(opened.result.duplicate);
 assert.equal(opened.state.extras[opened.result.id],2);
 assert.throws(()=>act('sellExtra',opened.result.id));
 assert.equal(act('sync').state.extras[opened.result.id],2);
});

test('Free name, shared names, ID persistence, atomic confirmed rename and retry',t=>{
 const {store,state,save}=setup(t);
 state.hearts=20;state.gems=35;state.levels.auto=8;
 state.lastSave=Date.now();save();
 const set=(name,previous='',confirm=false)=>({type:'nickname',name,previous,confirm,requestId:randomUUID()});
 const a=store.act('9',set('Рувим'));
 assert.equal(a.state.hearts,20);
 assert.equal(a.state.gems,35);
 const b=store.act('10',set('Рувим'));
 assert.notEqual(a.playerId,b.playerId);
 assert.throws(()=>store.act('9',set('Марк','Рувим')));
 assert.throws(()=>store.act('9',set('Новый')));
 assert.throws(()=>store.act('9',set('<script>','Рувим',true)));
 const req=set('Марк','Рувим',true);
 for(let i=0;i<2;i++){
  const r=store.act('9',req);
  assert.equal(r.state.hearts,0);assert.equal(r.state.gems,0);
  assert.equal(r.state.nickname,'Марк');assert.equal(r.playerId,a.playerId);
  assert.equal(r.state.levels.auto,8);
 }
 assert.throws(()=>store.act('9',set('Друг','Марк',true)));
});
test('No partial name payment',t=>{
 const {store,state,save}=setup(t);
 state.nickname='Даниил';
 for(const [hearts,gems] of [[19,35],[20,34]]){
  Object.assign(state,{hearts,gems});save();
  assert.throws(()=>store.act('9',{type:'nickname',name:'Никита',previous:'Даниил',requestId:randomUUID(),confirm:true}));
  const s=store.act('9',{type:'sync'}).state;
  assert.deepEqual([s.hearts,s.gems,s.nickname],[hearts,gems,'Даниил']);
 }
});
test('All four new prices, unchanged stock and 24 hour automatic income cap',t=>{
 const {store,state,save}=setup(t);
 const now=Date.now();
 state.lastSave=now;state.levels.auto=8;state.coins=50000;save();
 let balance=50000;
 for(const [key,price] of Object.entries({wood:50,gold:145,myth:490,obsidian:1550})){
  const r=store.act('9',{type:'buyCases',key,count:1,requestId:randomUUID()},now);
  balance-=price;
  assert.equal(r.state.coins,balance);assert.equal(r.state.inventory[key],1);
 }
 const r=store.act('9',{type:'sync'},now+2*86400000);
 // 7 fed hours at 17 cents/s and 17 hungry hours at 80% of that rate.
 assert.equal(r.mined,1260720);assert.equal(r.state.coins,balance+12607);
 assert.equal(store.act('9',{type:'sync'},now+2*86400000).state.coins,r.state.coins);
});
test('2.9 chest rewards and bonus bases',async()=>{
 const {cases}=await import('./rules.js');
 assert.deepEqual(Object.values(cases).map(c=>[c.bonusBase,c.min,c.max]),[[5,1,3],[15,4,9],[50,18,30],[150,72,96]]);
});

test('Luck is free on first login and does not replace a returning player’s selection',t=>{
 const {act,state,save}=setup(t);
 assert.equal(Object.keys(skins)[0],'luck');
 assert.equal(state.activeSkin,'luck');
 assert.ok(state.ownedSkins.luck && state.ownedSkins.silver);
 for(const file of [skins.luck.glow,skins.luck.glint])assert.ok(existsSync(new URL('./assets/'+file,import.meta.url)));
 assert.ok(Object.values(skins).every(s=>/[а-яё]/i.test(s.name)));
 assert.ok(!tiers.some(t=>'luck' in t.items));
 state.activeSkin='silver';
 delete state.ownedSkins.luck;
 save();
 const legacy=act('sync').state;
 assert.equal(legacy.activeSkin,'silver');
 assert.equal(legacy.ownedSkins.luck,true);
 assert.equal(act('skin','luck').state.activeSkin,'luck');
});

test('Equip-only requests never purchase a missing skin, even with enough funds',t=>{
 const {store,state,save,act}=setup(t);
 state.hearts=500;state.gems=3000;save();
 const wear=key=>store.act('9',{type:'skin',key,requestId:randomUUID(),equipOnly:true});
 assert.throws(()=>wear('dawn'),/коллекции/);
 assert.equal(wear('silver').state.activeSkin,'silver');
 const after=act('sync').state;
 assert.deepEqual([after.hearts,after.gems,after.ownedSkins.dawn],[500,3000,undefined]);
});

test('Royal chest is separate, costs 25 emeralds and awards one exchangeable card per request',async t=>{
 forceSkin(t);
 const {royalCards}=await import('./rules.js');
 const {store,state,save,act}=setup(t);
 state.hearts=24;state.skinChests=1;save();
 assert.throws(()=>act('buyRoyalChest'));
 assert.throws(()=>act('openRoyalChest'));
 state.hearts=25;save();
 const purchase=randomUUID(),open=randomUUID();
 for(let n=0;n<2;n++){
  const s=act('buyRoyalChest',undefined,purchase).state;
  assert.deepEqual([s.hearts,s.royalChests,s.skinChests],[0,1,1]);
 }
 const first=act('openRoyalChest',undefined,open);
 assert.ok(royalCards.includes(first.result.id));
 assert.deepEqual(act('openRoyalChest',undefined,open).result,first.result);
 assert.throws(()=>act('openRoyalChest'));
 assert.ok(!royalCards.includes(act('openSkinChest').result.id));
 assert.equal(act('skin',first.result.id).state.activeSkin,first.result.id);
 const request=(type,args)=>store.act('9',{type,requestId:randomUUID(),...args});
 const rows=view=>request('market',{view,skin:first.result.id}).result.rows;
 if(first.result.id==='royal'){
   assert.equal(rows('stock').length,1);
   assert.equal(exchange('royal'),0);
   return;
 }
 assert.equal(rows('stock').length,0);
 const price=exchange(first.result.id);assert.equal(request('exchange',{key:first.result.id,price}).result.gems,price);
 assert.throws(()=>act('skin',first.result.id));
 for(const id of royalCards)assert.ok(existsSync(new URL('./assets/'+skins[id].glow,import.meta.url)));
});
test('Listing one copy leaves the other in Sell',t=>{
 const {state,save,store}=setup(t);
 state.ownedSkins.eye=true;state.extras={eye:1};delete state.marketVersion;save();
 const req=(type,args)=>store.act('9',{type,requestId:randomUUID(),...args}).result;
 const stock=()=>req('market',{view:'stock',skin:'eye'}).rows;
 const [a,b]=stock();
 req('list',{piece:a.piece,price:10,currency:'koins'});
 assert.deepEqual(stock().map(r=>r.piece),[b.piece]);
});

test('Royal Chest odds match the preview across all 1,000 possible rolls',async()=>{
 const {royalForRoll,royalWeights}=await import('./rules.js');
 const counts={};
 for(let roll=0;roll<1000;roll++){
  const id=royalForRoll(roll);
  counts[id]=(counts[id]||0)+1;
 }
 assert.deepEqual(counts,{venom:500,frost:200,ember:200,eclipse:95,royal:5});
 assert.deepEqual(counts,royalWeights);
});


test('Mine card pack uses existing collection, duplicate and purchase rules',async t=>{
 const {mineCards4960,mineCardWeights4960,mineCardPrice4961,perks498,rate42,tapReward,heartChance,defaults,tradable}=await import('./rules.js');
 assert.equal(mineCards4960.length,10);
 assert.equal(Object.values(mineCardWeights4960).reduce((a,b)=>a+b,0),1000);
 for(const key of mineCards4960){
  const s=skins[key];assert.ok(s.mineCard);assert.deepEqual(perks498(key),{tap:0,auto:[2,4,6,8,12,15][tiers.indexOf(s.tier)],rush:0,myth:false});assert.ok(existsSync(new URL('./assets/'+s.glow,import.meta.url)));
 }
 const {newMine4925}=await import('./mine4925.js');
 const base={...defaults(),mine4925:newMine4925(),activeSkin:'luck'};
 for(const key of mineCards4960){
  const card={...base,activeSkin:key},coin={...base,activeSkin:Object.keys(skins[key].tier.items)[0]};
  assert.ok(rate42(card)>rate42(coin),'card must be better for AFK than equal-rarity coin');
  assert.equal(tapReward(card,1),tapReward(base,1));
  assert.equal(heartChance(card),heartChance(base));
 }
 assert.equal(skins.minecard_dragon.limit,450);assert.ok(tradable('minecard_bear'));assert.equal(exchange('minecard_mole'),10);
 const original=crypto.randomInt;
 crypto.randomInt=(...a)=>a.length===1&&a[0]===100?99:a.length===1&&a[0]===1000?0:original(...a);
 syncBuiltinESMExports();t.after(()=>{crypto.randomInt=original;syncBuiltinESMExports()});
 const {act,state,save,store}=setup(t);assert.equal(mineCardPrice4961,50);state.hearts=49;save();assert.throws(()=>act('buyMineCardChest'));state.hearts=100;save();
 const buy=randomUUID();assert.equal(act('buyMineCardChest',null,buy).state.mineCardPacks4960,1);
 assert.equal(act('buyMineCardChest',null,buy).state.hearts,50);
 const open=randomUUID(),first=act('openMineCardChest',null,open);
 assert.equal(first.result.id,'minecard_mole');assert.equal(first.result.kind,'minecards');
 assert.equal(first.state.mineCardPacks4960,0);assert.ok(first.state.ownedSkins.minecard_mole);
 assert.deepEqual(act('openMineCardChest',null,open).result,first.result);
 assert.throws(()=>act('openMineCardChest'));
 act('buyMineCardChest');
 const current=act('sync').state;
 const second=store.act('9',{type:'openBatch4923',counts:{minecards:1},requestId:randomUUID(),openRevision4920:current.chestOpenRev4920});
 assert.equal(second.result.drops[0].duplicate,true);
 assert.equal(second.state.extras.minecard_mole,1);
 assert.equal(act('skin','minecard_mole').state.activeSkin,'minecard_mole');
});
