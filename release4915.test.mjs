import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {createLedger} from './ledger.mjs';
import {defaults,furnishings,roomBounds,closet,upgradePrice,cases,chestPrice} from './rules.js';
import {art} from './outfit.js';
const op=(type,fields={})=>({type,...fields,requestId:randomUUID()});
const DEV='GR-7A65C97213AD45D4';
function setup(t){
 const db=new DatabaseSync(':memory:');
 const tx=f=>{db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}};
 const store=createLedger(db,tx);
 t.after(()=>db.close());
 const now=Date.now();
 function seed(id,publicId,extra={}){
   const state={...defaults(),resetVersion:490,lastSave:now,meal42:now,marketVersion:1,heartCursor:123,nickname:'Player_'+id,...extra};
   db.prepare('INSERT INTO players VALUES(?,?,?,?)').run(id,publicId,JSON.stringify(state),JSON.stringify({at:now,credit:3,combo:0}));
   return state;
 }
 return {db,store,now,seed,tx};
}
test('Private names, ranking totals since release, allowed profile fields, no counterfeit score',t=>{
 const {store,now,seed}=setup(t);
 const a='GR-1111111111111111',b='GR-2222222222222222';
 seed('1',a,{coins:9999,heartCursor:1,ownedSkins:{luck:true,silver:true},decorOn:{bed38:true},outfit:{0:'wear0_28'}});
 seed('2',b,{clicks:5,earned4915:{gold:500,rubies:100,koins:2}});
 const tap=store.act('1',op('tap',{gaps:[200,200],earned4915:{gold:9e9}}),now+1000);
 assert.equal(tap.state.earned4915.gold,tap.result.coins);
 const list=store.act('1',{type:'leaders4915',sort:'gold'},now+1000);
 assert.equal(list.state.economy,29);assert.equal(list.result[0].id,b);
 const read=store.act('2',{type:'profile4915',id:a});
 assert.equal(read.result.name,'');assert.equal(read.result.home.decorOn.bed38,true);
 assert.equal(read.result.home.outfit[0],'wear0_28');
 assert.equal(read.result.heartCursor,undefined);assert.equal(read.result.telegram_id,undefined);
 assert.equal(read.result.coins,undefined);
 store.act('1',op('public4915',{on:true}));
 assert.equal(store.act('2',{type:'profile4915',id:a}).result.name,'Player_1');
 assert.throws(()=>store.act('1',{type:'profile4915',id:'__proto__'}),{status:404});
 assert.doesNotThrow(()=>store.act('1',{type:'leaders4915',sort:'__proto__'}));
});
test('Coin-only marketplace: ownership, fee, retries, no gold deduction',t=>{
 const {db,store,now,seed}=setup(t);
 const a='GR-1111111111111111',b='GR-2222222222222222';
 seed('1',a,{coins:100,hearts:10,ownedSkins:{luck:true,silver:true,legendary:true}});
 seed('2',b,{coins:10000,hearts:50});
 db.prepare("INSERT INTO pieces(skin,serial,owner,origin,born) VALUES('legendary',1,?,?,?)").run(a,a,now);
 assert.throws(()=>store.act('1',op('list',{piece:1,price:25})),{status:409});
 const list=store.act('1',op('list',{piece:1,price:25,currency:'koins'}));
 const packet=op('buy',{lot:list.result.lot,price:25,currency:'koins'});
 const purchased=store.act('2',packet);
 assert.equal(purchased.state.hearts,25);assert.equal(purchased.state.coins,10000);
 assert.equal(purchased.result.fee,5);assert.equal(purchased.state.ownedSkins.legendary,true);
 assert.equal(store.act('1',{type:'sync'}).state.hearts,30);
 assert.equal(store.act('2',packet).state.hearts,25);
 assert.equal(db.prepare('SELECT owner FROM pieces WHERE id=1').get().owner,b);
 assert.equal(store.act('1',{type:'sync'}).state.earned4915.koins,20);
});
test('Chest limits, idempotent spend, bulk upgrade and offline cap',t=>{
 const {store,now,seed}=setup(t);
 seed('1','GR-1111111111111111',{coins:100000,hearts:10000,gems:10000,levels:{...defaults().levels,auto:1},fed42:100,meal42:now+7*86400000});
 assert.throws(()=>store.act('1',op('buyCases',{key:'wood',count:101}),now),{status:400});
 const buy=op('buyCases',{key:'wood',count:100});
 const bought=store.act('1',buy,now);assert.equal(bought.state.inventory.wood,100);
 assert.equal(store.act('1',buy,now).state.inventory.wood,100);
 assert.equal(bought.state.coins,95000);
 const opened=op('openCases',{counts:{wood:100}});
 const result=store.act('1',opened,now);assert.equal(result.result.total,100);
 assert.deepEqual(store.act('1',opened,now).result,result.result);
 const up=store.act('1',op('upgrade',{key:'tap',count:3}),now);
 assert.equal(up.state.levels.tap,3);assert.equal(up.result.bought,3);
 assert.equal(up.state.gems,result.state.gems-[0,1,2].reduce((sum,n)=>sum+upgradePrice({...up.state,levels:{...up.state.levels,tap:n}},'tap'),0));
 const after=store.act('1',{type:'sync'},now+3*86400000);
 assert.equal(after.state.earned4915.gold-result.state.earned4915.gold,864000);
 assert.equal(store.act('1',{type:'sync'},now+3*86400000).state.coins,after.state.coins);
});
test('Furniture copies, chandelier exclusivity and mythic wardrobe render',t=>{
 const {store,seed,now}=setup(t);
 seed('1','GR-1111111111111111',{coins:100000,hearts:10000});
 const buy=k=>store.act('1',op('decorate',{key:k,mode:'buy',price:furnishings[k].cost}),now);
 const source='sofa40_0',copy=source+'Copy4915_2';
 assert.ok(roomBounds(copy));
 assert.throws(()=>buy(copy),{status:400});buy(source);
 const two=buy(copy);assert.ok(two.state.decorOn[source]&&two.state.decorOn[copy]);
 buy('chandelier4915Gold');const light=buy('chandelier4915Crystal');
 assert.equal(light.state.decorOn.chandelier4915Gold,undefined);
 assert.equal(light.state.decorOn.chandelier4915Crystal,true);
 assert.throws(()=>store.act('1',op('moveFurniture',{key:'chandelier4915Crystal',x:128,y:180}),now));
 assert.throws(()=>store.act('1',op('turn39',{key:'chandelier4915Crystal'}),now));
 const newGear=closet.filter(x=>x.mythic);assert.equal(newGear.length,12);
 for(const item of newGear){assert.match(art(item),/<svg/);assert.doesNotMatch(art(item),/undefined/)}
 const item=newGear[0];
 assert.equal(store.act('1',op('dress',{key:item.key,mode:'buy',price:item.price,currency:item.currency}),now).state.outfit[item.slot],item.key);
});
test('Moderation only developer, reports, ban, unban, reset reason and stable identity',t=>{
 const {store,db,seed,now}=setup(t);
 const target='GR-1111111111111111',reporter='GR-2222222222222222';
 seed('1',target,{coins:9000});seed('2',reporter);seed('3',DEV);
 const moderate=(mode,fields={})=>({type:'test36',action:op('moderation4915',{mode,...fields})});
 assert.throws(()=>store.act('2',moderate('reports')),{status:403});
 store.act('2',op('report4915',{target,kind:'cheat',reason:'Подозрительная серия'}),now);
 assert.equal(store.act('3',moderate('reports')).result.length,1);
 const reason='Проверка тестового механизма';
 store.act('3',moderate('ban',{target,reason,confirm:true}));
 assert.throws(()=>store.act('1',{type:'sync'}),{status:403});
 store.act('3',moderate('unban',{target,reason,confirm:true}));
 assert.equal(store.act('1',{type:'sync'}).state.coins,9000);
 const reset=moderate('reset',{target,reason,confirm:true});
 store.act('3',reset);store.act('3',reset);
 const cleared=store.act('1',{type:'sync'});
 assert.equal(cleared.playerId,target);assert.equal(cleared.state.coins,0);
 assert.equal(db.prepare('SELECT count(*) n FROM reset4915_backup').get().n,1);
 assert.match(cleared.state.mail[0].text,/Причина:/);
});
test('Currency migration archives gold orders without changing player balances or serials',t=>{
 const {db,store,now,seed,tx}=setup(t);
 const player='GR-3333333333333333';
 seed('3',player,{coins:2000,hearts:15,gems:20,ownedSkins:{luck:true,silver:true,legendary:true}});
 db.prepare("INSERT INTO pieces(skin,serial,owner,origin,born) VALUES('legendary',88,?,?,?)").run(player,player,now);
 db.prepare("INSERT INTO lots(piece,seller,price,created) VALUES(1,?,1500,?)").run(player,now);
 db.prepare("INSERT INTO sales(piece,skin,serial,seller,buyer,price,fee,created) VALUES(1,'legendary',88,?,'GR-2222222222222222',1200,240,?)").run(player,now);
 // Simulate a database from the previous release (drop new empty archives only in this test).
 for(const table of ['lots','bids','stars','sales'])db.exec('DROP TABLE '+table+'4915_gold_backup');
 db.prepare('DELETE FROM changes28 WHERE version IN (4915,490,370)').run();
 const migrated=createLedger(db,tx);
 assert.equal(db.prepare('SELECT count(*) n FROM lots').get().n,0);
 assert.equal(db.prepare('SELECT count(*) n FROM lots4915_gold_backup').get().n,1);
 assert.equal(db.prepare('SELECT serial FROM pieces WHERE id=1').get().serial,88);
 const state=migrated.act('3',{type:'sync'},now).state;
 assert.equal(state.coins,2000);assert.equal(state.hearts,15);assert.equal(state.gems,20);
 const history=migrated.act('3',{type:'market',view:'history'},now).result.rows;
 assert.equal(history[0].currency,'gold');assert.equal(history[0].price,1200);
});

test('Leaderboard can enumerate every public ID, beyond 1000 registered players',t=>{
 const {store,seed,now}=setup(t);
 for(let n=1;n<=1107;n++)seed(String(n),'GR-'+n.toString(16).toUpperCase().padStart(16,'0'),{clicks:1108-n});
 const all=[];
 for(let page=0;page<12;page++){
   const output=store.act('1',{type:'leaders4915',sort:'clicks',page},now);
   assert.equal(output.rankPage.total,1107);
   assert.equal(output.rankPage.offset,page*100);
   assert.equal(output.rankPage.more,page<11);
   all.push(...output.result);
 }
 assert.equal(all.length,1107);
 assert.equal(new Set(all.map(x=>x.id)).size,1107);
 assert.equal(all[0].clicks,1107);assert.equal(all.at(-1).clicks,1);
});
test('Already owned furniture can be placed and rotated in one action without charging again',t=>{
 const {store,seed,now}=setup(t);
 seed('1','GR-1111111111111111',{coins:12300,decorOwned:{tree:true},decorOn:{}});
 const result=store.act('1',op('decorate',{key:'tree',mode:'equip',price:furnishings.tree.cost,place:{x:160,y:175},turns:1}),now);
 assert.equal(result.state.coins,12300);
 assert.equal(result.state.decorOn.tree,true);
 assert.deepEqual(result.state.placement.tree,{x:160,y:175});
 assert.equal(result.state.turns39.tree,1);
});
test('Frame projection is monotonic with a constant wall slope and legal snapping',async()=>{
 const {floor40,unproject40}=await import('./loft40.js');
 const {nearestFrame4916}=await import('./rules.js');
 const b=roomBounds('art:common');
 for(let x=18;x<=238;x++){
   const p=floor40('art:common',b,x,66);
   assert.equal(p.x,x);
   assert.equal(p.y,50+Math.abs(x-128)*.38);
   assert.deepEqual(unproject40('art:common',b,p.x,p.y),{x,y:66});
 }
 assert.equal(nearestFrame4916(110,128,[25]),73);
 assert.equal(nearestFrame4916(160,128,[231]),183);
 assert.ok(Math.abs(nearestFrame4916(50,128,[48])-48)>=25);
});

test('Rank identity reveals own name, respects privacy, and always keeps the full public ID',t=>{
 const {store,seed,now}=setup(t),a='GR-1111111111111111',b='GR-2222222222222222';
 seed('1',a,{nickname:'Ruvim',clicks:80,public4915:false});
 seed('2',b,{nickname:'Hidden',clicks:10,public4915:false});
 const ranking=store.act('1',{type:'leaders4915',sort:'clicks'},now).result;
 assert.equal(ranking[0].name,'Ruvim');assert.equal(ranking[0].id,a);
 assert.equal(ranking[1].name,'');assert.equal(ranking[1].id,b);
 assert.equal(store.act('2',{type:'profile4915',id:a},now).result.name,'');
 store.act('2',op('public4915',{on:true}),now+100);
 assert.equal(store.act('1',{type:'leaders4915',sort:'clicks'},now+200).result[1].name,'Hidden');
});
test('Moving and returning existing furniture is atomic and never charges again',t=>{
 const {store,seed,now}=setup(t);
 seed('1','GR-1111111111111111',{coins:12345,decorOwned:{tree:true},decorOn:{tree:true},placement:{tree:{x:62,y:153}}});
 const moved=store.act('1',op('placeExisting4917',{key:'tree',place:{x:190,y:202},turns:1}),now).state;
 assert.deepEqual(moved.placement.tree,{x:190,y:202});assert.equal(moved.turns39.tree,1);assert.equal(moved.coins,12345);
 assert.throws(()=>store.act('1',op('placeExisting4917',{key:'tree',place:{x:-1,y:200},turns:1}),now));
 const stored=store.act('1',op('decorate',{key:'tree',mode:'remove'}),now).state;
 assert.equal(stored.decorOn.tree,false);assert.equal(stored.decorOwned.tree,true);assert.equal(stored.coins,12345);
 const restored=store.act('1',op('decorate',{key:'tree',mode:'equip',place:{x:145,y:188},turns:0}),now).state;
 assert.equal(restored.decorOn.tree,true);assert.equal(restored.coins,12345);
});

test('4.9.18: developer can reset own personal progress without losing developer access or player identity',t=>{
 const {store,db,seed,now}=setup(t);seed('3',DEV,{coins:8000,clicks:150,hearts:25,xp:150,public4915:true,decorOn:{tree:true}});
 const request={type:'test36',action:op('moderation4915',{mode:'reset',target:DEV,reason:'Test personal reset',confirm:true})};
 assert.throws(()=>store.act('3',{type:'resetTest4918',target:'TEST-ROOM-36',confirm:true,requestId:randomUUID()},now),{status:403});
 store.act('3',request,now);store.act('3',request,now);
 const result=store.act('3',{type:'sync'},now);assert.equal(result.playerId,DEV);assert.equal(result.state.canTest,true);assert.equal(result.state.coins,0);assert.equal(result.state.clicks,0);assert.equal(result.state.resetEpoch4918,1);
 assert.equal(result.state.public4915,true);assert.equal(db.prepare('SELECT count(*) n FROM reset4915_backup').get().n,1);
 assert.throws(()=>store.act('3',op('tap',{gaps:[500]}),now+1000),{status:409});
 assert.doesNotThrow(()=>store.act('3',op('tap',{gaps:[500],resetEpoch4918:1}),now+1000));
 assert.throws(()=>store.act('3',{type:'test36',action:op('moderation4915',{mode:'ban',target:DEV,reason:'Test',confirm:true})},now),{status:400});
});
test('4.9.18: isolated test reset preserves unlimited developer mode and is idempotent',t=>{
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 const store=createLedger(db,fn=>{db.exec('BEGIN IMMEDIATE');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}},true);
 const now=Date.now(),first=store.act('3',{type:'sync'},now);assert.equal(first.playerId,'TEST-ROOM-36');
 db.prepare('UPDATE players SET state=? WHERE telegram_id=?').run(JSON.stringify({...first.state,coins:8000,xp:300,clicks:300,levels:{...first.state.levels,auto:50},decorOn:{tree:true},decorOwned:{tree:true}}),'3');
 const request=op('resetTest4918',{target:'TEST-ROOM-36',confirm:true}),reset=store.act('3',request,now+1000);
 assert.equal(reset.state.testMode,true);assert.equal(reset.state.unlimited,true);assert.equal(reset.state.clicks,0);assert.equal(reset.state.levels.auto,0);assert.equal(reset.state.coins,0);assert.equal(reset.state.resetEpoch4918,1);
 assert.equal(store.act('3',request,now+1000).state.resetEpoch4918,1);
 assert.equal(db.prepare('SELECT count(*) n FROM reset4915_backup').get().n,1);
});

test('4.9.20: all three chest types debit the selected amount exactly once and reject a second stale operation',t=>{
 const {store,seed,now}=setup(t);const id='GR-1111111111111111';
 seed('1',id,{inventory:{...defaults().inventory,wood:12},skinChests:12,royalChests:12});
 const specs=[['openCases',{counts:{wood:1}},s=>s.inventory.wood],['openSkinChest',{count:1},s=>s.skinChests],['openRoyalChest',{count:1},s=>s.royalChests]];
 let rev=0;
 for(const [type,data,stock] of specs){
   const before=store.act('1',{type:'sync'},now).state;
   const p=op(type,{...data,openRevision4920:rev});
   const first=store.act('1',p,now),replay=store.act('1',p,now+50);
   assert.equal(stock(first.state),stock(before)-1);
   assert.equal(stock(replay.state),stock(first.state));assert.deepEqual(replay.result,first.result);
   assert.equal(first.state.chestOpenRev4920,++rev);
   assert.throws(()=>store.act('1',op(type,{...data,openRevision4920:rev-1}),now+60),{status:409});
   assert.equal(stock(store.act('1',{type:'sync'},now+70).state),stock(first.state));
 }
 const batch=store.act('1',op('openCases',{counts:{wood:5},openRevision4920:rev}),now+110);
 assert.equal(batch.result.total,5);assert.equal(batch.state.inventory.wood,6);
});

test('4.9.20: developer panel authenticates saved owner, pages accounts and audits idempotent balance changes',t=>{
 const {store,db,seed,now}=setup(t);const target='GR-1111111111111111';
 seed('1',target,{coins:50,gems:25,hearts:10});seed('3',DEV,{coins:100,resetEpoch4918:1});
 const admin=(mode,fields={})=>({type:'developer4920',action:op('moderation4915',{mode,...fields})});
 assert.throws(()=>store.act('1',admin('players'),now),{status:403});
 assert.throws(()=>store.act('1',admin('inspect',{target}),now),{status:403});
 assert.throws(()=>store.act('3',{type:'developer4920',action:op('openCases',{counts:{wood:1}})},now),{status:403});
 const results=store.act('3',admin('players'),now).result;
 assert.equal(results.rows.length,2);assert.equal(results.rows.find(x=>x.id===target).gold,50);
 assert.equal(results.rows[0].telegram_id,undefined);
 const p=admin('adjust',{target,currency:'koins',amount:7,reason:'Manual grant',confirm:true});
 store.act('3',p,now);store.act('3',p,now);
 assert.equal(store.act('1',{type:'sync'},now).state.hearts,17);
 assert.equal(store.act('3',admin('inspect',{target}),now).result.koins,17);
 assert.equal(db.prepare("SELECT count(*) n FROM moderation4915 WHERE action='adjust'").get().n,1);
 assert.throws(()=>store.act('3',admin('adjust',{target,currency:'koins',amount:-18,reason:'Manual correction',confirm:true}),now),{status:400});
 assert.equal(store.act('1',{type:'sync'},now).state.hearts,17);
 assert.equal(store.act('3',{type:'sync'},now).state.unlimited,false);
 assert.equal(store.act('3',{type:'sync'},now).state.coins,100);
});

test('4.9.23: 100 ordinary and special rewards are complete, and a mixed batch is atomic and replayable',t=>{
 const {store,db,now,seed}=setup(t),id='GR-1234567890123456';
 seed('100',id,{inventory:{wood:125,gold:25,myth:25,obsidian:25},skinChests:135,royalChests:135});
 let rev=0;
 const go=(type,fields,qty,check)=>{
   const packet=op(type,{...fields,openRevision4920:rev});
   const before=store.act('100',{type:'sync'},now).state;
   const res=store.act('100',packet,now);
   assert.equal(res.state.chestBatch4923,true);
   assert.equal(res.result.drops.length,qty);
   assert.equal(res.result.drops.reduce((sum,d)=>sum+(d.koins||0),0),res.result.koins);
   assert.equal(res.state.hearts-before.hearts,res.result.koins);
   assert.equal(res.state.gems-before.gems,res.result.gems||0);
   assert.equal(res.state.coins-before.coins,res.result.bonus||0);
   assert.equal(res.result.drops.reduce((sum,d)=>sum+(d.gems||0),0),res.result.gems||0);
   assert.equal(res.result.drops.reduce((sum,d)=>sum+(d.bonus||0),0),res.result.bonus||0);
   check(res,before);
   const replay=store.act('100',packet,now+1);
   assert.deepEqual(replay.result,res.result);
   assert.deepEqual(replay.state.inventory,res.state.inventory);
   assert.equal(replay.state.royalChests,res.state.royalChests);
   assert.equal(replay.state.skinChests,res.state.skinChests);
   assert.equal(replay.state.hearts,res.state.hearts);
   assert.throws(()=>store.act('100',{...packet,requestId:randomUUID()},now+2),{status:409});
   rev++;
 };
 go('openCases',{counts:{wood:100}},100,(r,b)=>{assert.equal(r.state.inventory.wood,b.inventory.wood-100);assert.ok(r.result.drops.every(d=>d.kind==='wood'&&d.gems>=1&&d.gems<=3))});
 go('openSkinChest',{count:100},100,(r,b)=>{assert.equal(r.state.skinChests,b.skinChests-100);assert.ok(r.result.drops.every(d=>d.id||d.koins>0))});
 go('openRoyalChest',{count:100},100,(r,b)=>{assert.equal(r.state.royalChests,b.royalChests-100);assert.ok(r.result.drops.every(d=>d.id||d.koins>0))});
 const counts={treasure:30,royal:30,gold:20,myth:10,obsidian:10};
 const before=store.act('100',{type:'sync'},now).state;
 assert.throws(()=>store.act('100',op('openBatch4923',{counts:{...counts,wood:1},openRevision4920:rev}),now));
 assert.throws(()=>store.act('100',op('openBatch4923',{counts:{treasure:1,royal:36},openRevision4920:rev}),now));
 assert.throws(()=>store.act('100',op('openBatch4923',{counts:{treasure:1}}),now),{status:409});
 assert.deepEqual(store.act('100',{type:'sync'},now).state.inventory,before.inventory);
 assert.equal(store.act('100',{type:'sync'},now).state.skinChests,before.skinChests);
 go('openBatch4923',{counts},100,(r,b)=>{
   for(const [k,n] of Object.entries(counts)){
     assert.equal(r.result.drops.filter(d=>d.kind===k).length,n);
     const stock=s=>k==='treasure'?s.skinChests:k==='royal'?s.royalChests:s.inventory[k];
     assert.equal(stock(b)-stock(r.state),n);
   }
   const saved=db.prepare('SELECT count(*) n FROM pieces WHERE owner=?').get(id).n;
   assert.ok(saved>=r.result.drops.filter(d=>d.id).length);
 });
});

test('4.9.23: mythic ruby bonus is attributed to actual chest receipts and keeps exact carry',t=>{
 const {store,now,seed}=setup(t);
 seed('x','GR-1234567890123457',{activeSkin:'eye',ownedSkins:{luck:true,eye:true},rubyCarry498:19,inventory:{wood:100,gold:0,myth:0,obsidian:0}});
 const r=store.act('x',op('openCases',{counts:{wood:100},openRevision4920:0}),now);
 assert.equal(r.result.drops.reduce((a,d)=>a+d.gems,0),r.result.gems);
 assert.equal(r.state.gems,r.result.gems);assert.ok(r.state.rubyCarry498>=0&&r.state.rubyCarry498<20);
});

test('4.9.24: all six chest purchases charge their own currency exactly once; stale and invalid orders roll back',t=>{
 const {store,now,seed}=setup(t);
 const stock=s=>[...Object.keys(cases).map(k=>s.inventory[k]),s.skinChests||0,s.royalChests||0];
 seed('p','GR-1234567890123456',{coins:500000,cents:73,hearts:5000,gems:20});
 const options=[...Object.keys(cases).map(key=>({type:'buyCases',key,cost:cases[key].cost,currency:'clicks'})),
   {type:'buySkinChest',cost:chestPrice,currency:'koins'},{type:'buyRoyalChest',cost:chestPrice,currency:'koins'}];
 let rev=0;
 const sync=()=>store.act('p',{type:'sync'},now).state;
 for(let index=0;index<options.length;index++){
  const {type,key,cost,currency}=options[index];
  const before=sync(),fields=key?{key}:{};
  for(const count of [0,-1,1.5,101,'1',null])assert.throws(()=>store.act('p',op(type,{...fields,count,purchaseRevision4924:rev}),now),{status:400});
  assert.deepEqual(stock(sync()),stock(before));
  const packet=op(type,{...fields,count:100,purchaseRevision4924:rev});
  const first=store.act('p',packet,now);
  assert.equal(first.state.chestPurchase4924,true);
  assert.equal(first.state.chestPurchaseRev4924,++rev);
  assert.deepEqual(first.result,{count:100,spent:100*cost,currency});
  assert.equal(first.state.coins,before.coins-(currency==='clicks'?100*cost:0));
  assert.equal(first.state.cents,73);assert.equal(first.state.gems,20);
  assert.equal(first.state.hearts,before.hearts-(currency==='koins'?100*cost:0));
  assert.deepEqual(stock(first.state),stock(before).map((n,i)=>n+(i===index?100:0)));
  assert.deepEqual(store.act('p',packet,now).result,first.result);
  assert.throws(()=>store.act('p',{...packet,requestId:randomUUID()},now),{status:409});
  assert.deepEqual(stock(sync()),stock(first.state));
  assert.equal(sync().coins,first.state.coins);assert.equal(sync().hearts,first.state.hearts);
 }
 assert.equal(sync().hearts,0);
 for(const type of ['buySkinChest','buyRoyalChest'])assert.throws(()=>store.act('p',op(type,{count:1,purchaseRevision4924:rev}),now),{status:400});
 seed('poor','GR-1234567890123457',{coins:cases.wood.cost-1,cents:99});
 assert.throws(()=>store.act('poor',op('buyCases',{key:'wood',count:1,purchaseRevision4924:0}),now),{status:400});
 const poor=store.act('poor',{type:'sync'},now).state;
 assert.equal(poor.inventory.wood,0);assert.equal(poor.coins,cases.wood.cost-1);assert.equal(poor.cents,99);
});

test('4.9.38: resets restore mythic edition availability, keep others and preserve serial history',async t=>{
 const {db,store,now,seed,tx}=setup(t);
 const a='GR-1111111111111111',b='GR-2222222222222222';
 seed('1',a,{ownedSkins:{silver:true,luck:true,eye:true,royal:true},extras:{eye:1}});
 seed('2',b,{ownedSkins:{silver:true,luck:true,eye:true},skinChests:1,royalChests:1});
 seed('3',DEV);
 const piece=db.prepare('INSERT INTO pieces(skin,serial,owner,origin,born) VALUES(?,?,?,?,?)');
 // Previously reset pieces represent the discrepancy seen on existing production databases.
 for(let n=1;n<=8;n++)piece.run('eye',n,null,a,0);
 for(let n=1;n<=5;n++)piece.run('royal',n,null,a,0);
 piece.run('eye',9,a,a,now);piece.run('eye',10,a,a,now);piece.run('eye',11,b,a,now);
 piece.run('royal',6,a,a,now);
 assert.deepEqual(store.act('2',{type:'sync'},now).mythicIssued,{eye:3,royal:1});
 const reset={type:'test36',action:op('moderation4915',{mode:'reset',target:a,reason:'Reset edition test',confirm:true})};
 store.act('3',reset,now);
 const current=store.act('2',{type:'sync'},now);
 assert.deepEqual(current.mythicIssued,{eye:1,royal:0});
 assert.ok(current.state.ownedSkins.eye);
 assert.equal(db.prepare('SELECT owner FROM pieces WHERE skin=? AND serial=?').get('eye',11).owner,b);
 assert.deepEqual(createLedger(db,tx).act('2',{type:'sync'},now).mythicIssued,{eye:1,royal:0});
 const crypto=(await import('node:crypto')).default,{syncBuiltinESMExports}=await import('node:module'),original=crypto.randomInt;
 try{
  crypto.randomInt=n=>n-1;syncBuiltinESMExports();
  const eye=store.act('2',op('openSkinChest'),now);
  assert.equal(eye.result.id,'eye');assert.equal(eye.result.serial,12);
  assert.deepEqual(eye.mythicIssued,{eye:2,royal:0});
  const royal=store.act('2',op('openRoyalChest'),now);
  assert.equal(royal.result.id,'royal');assert.equal(royal.result.serial,7);
  assert.deepEqual(royal.mythicIssued,{eye:2,royal:1});
 }finally{crypto.randomInt=original;syncBuiltinESMExports()}
});

test('4.9.38: ban freezes mining and inventory, removes listings and offers, hides profile, unban cannot earn during ban',t=>{
 const {db,store,now,seed,tx}=setup(t),a='GR-1111111111111111',b='GR-2222222222222222';
 const state=seed('1',a,{hearts:120,gems:321,coins:40,levels:{...defaults().levels,auto:3},ownedSkins:{silver:true,luck:true,eye:true,royal:true},extras:{eye:1},public4915:true,skinChests:2,decorOwned:{tree:true},pets4935:{corgi:true}});
 seed('2',b,{hearts:120,ownedSkins:{silver:true,luck:true,legendary:true},public4915:true});
 seed('3',DEV);
 const piece=db.prepare('INSERT INTO pieces(skin,serial,owner,origin,born) VALUES(?,?,?,?,?)');
 piece.run('eye',1,a,a,now);piece.run('eye',2,a,a,now);piece.run('royal',1,a,a,now);piece.run('legendary',1,b,b,now);
 const listed=store.act('1',op('list',{piece:1,price:50,currency:'koins'}),now).result.lot;
 const other=store.act('2',op('list',{piece:4,price:50,currency:'koins'}),now).result.lot;
 store.act('1',op('bid',{lot:other,price:10,currency:'koins'}),now);
 store.act('2',op('bid',{lot:listed,price:10,currency:'koins'}),now);
 store.act('2',op('star',{lot:listed,on:true}),now);
 const admin=(mode,requestId=randomUUID())=>({type:'test36',action:{type:'moderation4915',mode,target:a,reason:'Moderation test',confirm:true,requestId}});
 const ban=admin('ban');
 store.act('3',ban,now);store.act('3',ban,now+5000);
 assert.deepEqual(db.prepare('SELECT seller FROM lots').all().map(x=>x.seller),[b]);
 assert.equal(db.prepare('SELECT count(*) n FROM bids').get().n,0);
 assert.equal(db.prepare('SELECT count(*) n FROM stars').get().n,0);
 assert.equal(db.prepare('SELECT count(*) n FROM pieces WHERE owner=?').get(a).n,3);
 assert.deepEqual(store.act('2',{type:'sync'},now).mythicIssued,{eye:2,royal:1});
 assert.throws(()=>store.act('2',op('buy',{lot:listed,price:50,currency:'koins'}),now),{status:409});
 for(const input of [{type:'sync'},op('tap',{gaps:[250]}),op('openSkinChest'),op('list',{piece:2,price:1,currency:'koins'}),op('market',{view:'stock'})])assert.throws(()=>store.act('1',input,now+1000),{status:403});
 assert.throws(()=>store.act('2',{type:'mineProfile4925',id:a},now),{status:404});
 assert.ok(!store.act('2',{type:'leaders4915'},now).result.some(p=>p.id===a));
 // No earnings from the full banned interval, including after a restart.
 const restarted=createLedger(db,tx),later=now+3600000;
 restarted.act('3',admin('unban'),later);
 const thawed=restarted.act('1',{type:'sync'},later);
 for(const key of ['coins','cents','gems','hearts','skinChests','ownedSkins','extras','decorOwned','pets4935'])assert.deepEqual(thawed.state[key],state[key],key);
 assert.equal(thawed.state.lastSave,later);
 assert.equal(thawed.state.resetEpoch4918,1);
 assert.throws(()=>restarted.act('1',op('tap',{gaps:[250]}),later+1000),{status:409});
 assert.equal(db.prepare('SELECT count(*) n FROM lots WHERE seller=?').get(a).n,0);
 assert.doesNotThrow(()=>restarted.act('1',op('list',{piece:1,price:25,currency:'koins',resetEpoch4918:1}),later));
 assert.ok(restarted.act('1',{type:'sync'},later+60000).state.coins>state.coins);
});

test('4.9.42 level milestones enqueue rewards, mail claims are durable and safe across retries and resets',async t=>{
 const {store,now,seed}=setup(t),target='GR-1111111111111111';
 const {levelRewards4942,comboMultiplier}=await import('./rules.js');
 assert.deepEqual([49,50,99,100,101].map(comboMultiplier),[1,1.5,1.5,2,2]);
 assert.deepEqual(levelRewards4942(1,11),{tokens:550,koins:10});
 assert.deepEqual(levelRewards4942(11,50),{tokens:3900,koins:39});
 seed('1',target,{xp:49});seed('3',DEV);seed('2','GR-2222222222222222',{xp:10000});
 assert.equal(store.act('2',{type:'sync'},now).state.levelMail4942,undefined);
 const tap=op('tap',{gaps:[200]});const first=store.act('1',tap,now+1000);
 assert.equal(first.state.coins,0);assert.deepEqual(first.state.levelMail4942.map(({level,tokens,koins})=>({level,tokens,koins})),[{level:2,tokens:10,koins:1}]);
 assert.equal(store.act('1',tap,now+1001).state.levelMail4942.length,1);
 const mail=(id,mode,extra={},at=now+1002)=>store.act(id,op('support47',{mode,...extra}),at).result;
 assert.equal(mail('1','badge').levelUnread4942,1);
 assert.equal(mail('2','news').levelMail4942.length,0);
 assert.deepEqual(mail('1','news',{},now+3*86400000).levelMail4942.map(x=>x.level),[2]);
 const claim=op('support47',{mode:'levelClaim4942',level:2,epoch:0,all:false});
 assert.deepEqual(store.act('1',claim,now+3*86400000).result.levelClaim4942,{tokens:10,koins:1});
 assert.deepEqual(store.act('1',claim,now+3*86400000).result.levelClaim4942,{tokens:0,koins:0});
 const claimed=store.act('1',{type:'sync'},now+3*86400000).state;
 assert.equal(claimed.coins,10);assert.equal(claimed.hearts,1);assert.equal(claimed.levelMail4942.length,0);
 assert.equal(mail('1','badge',{},now+3*86400000).levelUnread4942,0);
 store.act('3',{type:'developer4920',action:op('moderation4915',{mode:'reset',target,confirm:true,reason:'Reset test'})},now+3*86400000);
 assert.throws(()=>store.act('1',claim,now+3*86400000+1),{status:409});
});

test('4.9.42 developer inventory privileges require owner identity, obey rarity limits and audit edits',async t=>{
 const {store,db,now,seed}=setup(t),id='GR-1111111111111111';
 const {newMine4925}=await import('./mine4925.js');
 seed('1',id,{mine4925:newMine4925(),coins:21});seed('3',DEV);
 const action=(mode,fields={})=>({type:'developer4920',action:op('moderation4915',{mode,target:id,confirm:true,reason:'Inventory test',...fields})});
 assert.throws(()=>store.act('1',action('stats4942'),now),{status:403});
 assert.throws(()=>store.act('1',action('grantSkin4942',{item:'eye'}),now),{status:403});
 const grant=action('grantSkin4942',{item:'eye'});store.act('3',grant,now);store.act('3',grant,now);
 assert.equal(db.prepare("SELECT count(*) n FROM pieces WHERE owner=? AND skin='eye'").get(id).n,1);
 assert.equal(store.act('1',{type:'sync'},now).state.ownedSkins.eye,true);
 const item=db.prepare("SELECT id FROM pieces WHERE owner=? AND skin='eye'").get(id).id;
 store.act('1',op('list',{currency:'koins',piece:item,price:25}),now);
 store.act('3',action('revokeSkin4942',{item:'eye'}),now);
 assert.equal(db.prepare('SELECT count(*) n FROM lots WHERE piece=?').get(item).n,0);
 assert.equal(db.prepare('SELECT owner FROM pieces WHERE id=?').get(item).owner,null);
 assert.equal(store.act('1',{type:'sync'},now).state.ownedSkins.eye,undefined);
 const mint=action('grantSkin4942',{item:'eye'});
 for(let n=2;n<=451;n++)db.prepare("INSERT INTO pieces(skin,serial,owner,origin,born) VALUES('eye',?,?,?,?)").run(n,'GR-2222222222222222','GR-2222222222222222',now);
 assert.throws(()=>store.act('3',mint,now),{status:400});
 store.act('3',action('grantPet4942',{item:'arcticfox'}),now);
 store.act('1',op('equipPet4935',{key:'arcticfox'}),now);
 assert.equal(store.act('1',{type:'sync'},now).state.activePet4935,'arcticfox');
 store.act('3',action('revokePet4942',{item:'arcticfox'}),now);
 assert.equal(store.act('1',{type:'sync'},now).state.activePet4935,null);
 assert.throws(()=>store.act('3',action('grantPet4942',{item:'starter'}),now),{status:400});
 const chest=action('adjustChest4942',{item:'pet',amount:5});store.act('3',chest,now);store.act('3',chest,now);
 assert.equal(store.act('1',{type:'sync'},now).state.petChests4935,5);
 assert.throws(()=>store.act('3',action('adjustChest4942',{item:'pet',amount:-6}),now),{status:400});
 const detail=store.act('3',action('inspect'),now).result;assert.equal(detail.chests.pet,5);assert.ok(Array.isArray(detail.skins));
 const stats=store.act('3',action('stats4942'),now).result;assert.equal(stats.accounts,2);assert.equal(stats.eye,450);
 assert.equal(store.act('3',action('audit4942'),now).result.length,5);
});

test('4.9.43: player cap is 100 and old XP thresholds remain unchanged',async()=>{
 const {PLAYER_MAX4943,playerXP4943,levelInfo,levelRewards4942}=await import('./rules.js');
 assert.equal(PLAYER_MAX4943,100);
 let xp=0;
 for(let level=1;level<=100;level++){
   assert.equal(playerXP4943(level),xp);assert.equal(levelInfo({xp}).level,level);
   if(level<100){const need=Math.floor(50*1.2**(level-1));assert.equal(levelInfo({xp:xp+need-1}).level,level);xp+=need;}
 }
 const capped=levelInfo({xp:Number.MAX_SAFE_INTEGER});
 assert.equal(capped.level,100);assert.equal(capped.remain,capped.need);
 assert.deepEqual(levelRewards4942(99,105),{tokens:100,koins:1});
 assert.deepEqual(levelRewards4942(100,101),{tokens:0,koins:0});
});

test('4.9.43: only developer can raise player levels, preserves mining XP and queues rewards with no duplicates',async t=>{
 const {store,now,seed,db}=setup(t),target='GR-1111111111111111';
 const {levelInfo,playerXP4943}=await import('./rules.js');
 const {miningLevel4925}=await import('./mine4925.js');
 seed('1',target,{xp:50,clicks:50,coins:21});seed('3',DEV);
 const action=(amount,fields={})=>({type:'developer4920',action:op('moderation4915',{mode:'addLevel4943',target,confirm:true,reason:'Level test',amount,...fields})});
 for(const n of [-1,0,1.5,100])assert.throws(()=>store.act('3',action(n),now),{status:400});
 assert.throws(()=>store.act('1',action(1),now),{status:403});
 assert.throws(()=>store.act('3',action(1,{confirm:false}),now),{status:400});
 const a=action(5);
 assert.deepEqual(store.act('3',a,now).result.levelChange4943,{from:2,to:7});
 store.act('3',a,now);
 const s=store.act('1',{type:'sync'},now).state;
 assert.equal(levelInfo(s).level,7);assert.equal(s.xp,50);assert.equal(s.clicks,50);
 assert.equal(miningLevel4925(s),1);assert.equal(s.coins,21);assert.equal(s.hearts,0);
 assert.deepEqual(s.levelMail4942.map(r=>r.level),[3,4,5,6,7]);
 assert.equal(s.levelBonusXP4943,playerXP4943(7)-50);
 assert.equal(db.prepare("SELECT count(*) n FROM moderation4915 WHERE action='addLevel4943'").get().n,1);
 assert.deepEqual(store.act('3',action(99),now).result.levelChange4943,{from:7,to:100});
 const cap=store.act('1',op('tap',{gaps:[200]}),now+200);
 assert.equal(levelInfo(cap.state).level,100);assert.equal(cap.state.levelMail4942.length,98);assert.equal(cap.state.levelMail4942.at(-1).level,100);
 assert.equal(cap.state.xp,51);assert.equal(cap.result.levelReward4942,undefined);
 assert.throws(()=>store.act('3',action(1),now),{status:400});
 const claim=op('support47',{mode:'levelClaim4942',level:100,epoch:0,all:true});
 assert.deepEqual(store.act('1',claim,now+500).result.levelClaim4942,{tokens:9440,koins:98});
 assert.deepEqual(store.act('1',claim,now+501).result.levelClaim4942,{tokens:0,koins:0});
 store.act('3',{type:'developer4920',action:op('moderation4915',{mode:'reset',target,confirm:true,reason:'Reset level test'})},now+600);
 const reset=store.act('1',{type:'sync'},now+600).state;
 assert.equal(levelInfo(reset).level,1);assert.equal(reset.levelBonusXP4943,undefined);
});

test('4.9.43: natural taps reach level 100 once, keep mining and stop level rewards',async t=>{
 const {store,now,seed}=setup(t),{playerXP4943,levelInfo}=await import('./rules.js');
 seed('1','GR-1111111111111111',{xp:playerXP4943(100)-1});
 const a=store.act('1',op('tap',{gaps:[200,200]}),now+1000);
 assert.equal(levelInfo(a.state).level,100);assert.equal(a.state.levelMail4942.length,1);
 assert.equal(a.state.levelMail4942[0].tokens,100);assert.equal(a.state.levelMail4942[0].level,100);
 const b=store.act('1',op('tap',{gaps:[200]}),now+2000);
 assert.equal(b.state.levelMail4942.length,1);assert.equal(b.state.xp,playerXP4943(100)+2);
});
