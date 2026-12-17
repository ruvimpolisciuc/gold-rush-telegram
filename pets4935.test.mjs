import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {createLedger} from './ledger.mjs';
import {defaults,autoUnits43,rate42} from './rules.js';
import {newMine4925,mineSpec4925,miningXP4925} from './mine4925.js';
import {petPool4935,pets4935,petTiers4935,ownsPet4935,equippedPet4935,petRateMilli4935,drawPetKey4935,petRateText4936} from './pets4935.js';
function fixture(t,extra={}){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 const store=createLedger(db,f=>{db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}});
 const now=Date.now(),s={...defaults(),resetVersion:490,lastSave:now,meal42:now,marketVersion:1,heartCursor:123,nickname:'Miner',public4915:true,gems:1000,mine4925:newMine4925(),...extra};
 db.prepare('INSERT INTO players VALUES(?,?,?,?)').run('1','GR-1111111111111111',JSON.stringify(s),JSON.stringify({at:now,credit:3,combo:0}));
 const act=(p,time=now)=>store.act('1',p,time),packet=(type,props={})=>({type,requestId:randomUUID(),...props});
 return {act,packet,now,db};
}
test('50 collectible animals + existing dog, exact odds and unique ids',()=>{
 assert.equal(petPool4935.length,50);assert.equal(Object.keys(pets4935).length,51);
 assert.equal(new Set(petPool4935.map(k=>pets4935[k].name)).size,50);
 assert.deepEqual(petTiers4935.map(v=>v.milli),[5,15,40,80,150,300]);
 const got=Array(6).fill(0),all=new Set();
 for(let roll=0;roll<1000;roll++){let calls=0;const key=drawPetKey4935(n=>calls++===0?roll:0);got[pets4935[key].tier]++;for(let i=0,n=petPool4935.filter(k=>pets4935[k].tier===pets4935[key].tier).length;i<n;i++){let calls=0;all.add(drawPetKey4935(()=>calls++===0?roll:i))}}
 assert.deepEqual(got,[500,250,150,70,25,5]);assert.equal(all.size,50);
});
test('purchase, opening, retry and switching never permit client-supplied outcome',t=>{
 const {act,packet}=fixture(t);
 const before=act({type:'sync'}).state;
 assert.equal(before.petFeature4935,true);assert.equal(equippedPet4935(before),null);
 assert.throws(()=>act(packet('equipPet4935',{key:'lion'})),{status:400});
 const buy=packet('buyPetChest4935',{count:1,purchaseRevision4924:0});
 const receipt=act(buy);assert.equal(receipt.state.gems,900);assert.equal(receipt.state.petChests4935,1);
 assert.equal(act(buy).state.gems,900);assert.throws(()=>act(packet('buyPetChest4935',{count:1,purchaseRevision4924:0})),{status:409});
 const open=packet('openBatch4923',{counts:{pet:1},openRevision4920:0,pet:'lion'});
 const won=act(open),drop=won.result.drops[0];
 assert.equal(drop.kind,'pet');assert.equal(drop.duplicate,false);assert.ok(petPool4935.includes(drop.pet));assert.equal(won.state.petChests4935,0);assert.equal(won.state.activePet4935,drop.pet);assert.ok(ownsPet4935(won.state,drop.pet));
 assert.deepEqual(act(open).result,won.result);assert.equal(act(open).state.gems,900);
 assert.throws(()=>act(packet('openBatch4923',{counts:{pet:1},openRevision4920:1})),{status:400});
 assert.equal(act(packet('equipPet4935',{key:drop.pet})).state.activePet4935,drop.pet);
});
test('mixed batch and duplicate refunds are atomic, not earnings, no duplicate inventory',t=>{
 const all=Object.fromEntries(petPool4935.map(k=>[k,true]));
 const {act,packet}=fixture(t,{pets4935:all,petChests4935:2,gems:0,inventory:{...defaults().inventory,wood:1},activePet4935:'lion'});
 const open=packet('openBatch4923',{counts:{pet:2,wood:1},openRevision4920:0});
 const r=act(open);assert.equal(r.result.petRefund,198);assert.equal(r.result.drops.length,3);assert.equal(r.state.gems,r.result.gems);assert.equal(r.state.petChests4935,0);assert.equal(Object.keys(r.state.pets4935).length,50);assert.equal(r.state.activePet4935,'lion');
 assert.equal(r.state.earned4915.rubies,(r.result.gems-198)*10);assert.deepEqual(act(open).result,r.result);assert.equal(act(open).state.gems,r.state.gems);
});
test('one pet bonus only, exact fractional accrual and 24h cap',t=>{
 const base={...defaults(),mine4925:{...newMine4925(),depth:1}};
 assert.equal(equippedPet4935(base),'starter');assert.equal(petRateMilli4935(base),5);
 const plain={...base,mine4925:{...base.mine4925,depth:0}},withPet={...plain,pets4935:{lion:true,beagle:true},activePet4935:'beagle'};
 assert.equal(autoUnits43(withPet,1)-autoUnits43(plain,1),12.5);assert.equal(rate42(withPet)-rate42(plain),2.5);
 const split=autoUnits43({...withPet,units43:autoUnits43(withPet,1)%25},1);
 assert.equal(Math.floor(autoUnits43(withPet,1)/25)+Math.floor(split/25),Math.floor(autoUnits43(withPet,2)/25));
 assert.equal(petRateMilli4935({...withPet,activePet4935:'lion'}),300);
 assert.equal(petRateMilli4935({...withPet,activePet4935:'__proto__'}),0);
 const {act,now,packet}=fixture(t,{mine4925:plain.mine4925,pets4935:{lion:true,beagle:true},activePet4935:'beagle'});
 const a=act({type:'sync'}).state,b=act(packet('equipPet4935',{key:'lion'}),now+2000).state;
 assert.equal(b.coins*100+b.cents-a.coins*100-a.cents,Math.floor(autoUnits43(withPet,2)/25));
 const c=act({type:'sync'},now+2000+48*3600000).state;
 assert.equal(c.coins*100+c.cents-b.coins*100-b.cents,Math.floor(autoUnits43(b,86400)/25));
});
test('pet tab, tutorial, both chest locations and result cards are wired to authoritative actions',async()=>{
 const {readFileSync}=await import('node:fs'),{runInNewContext}=await import('node:vm');
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8'),src=readFileSync(new URL('./game.js',import.meta.url),'utf8');
 for(const id of ['petNav4935','petGrid4935','buyPet4935','buyPetCase4935','openPet4935','openPetCase4935','petStock4935','petChestPanel4935','minePet4935','petOdds4935'])assert.equal(html.split('id="'+id+'"').length,2,id);
 assert.match(html,/data-tab="cabin"[^]*data-tab="pets4935"[^]*data-tab="skins"/);
 assert.match(html,/data-tab="pets4935"><img id="petNav4935" src="assets\/nav\/dock-pets-4953.webp"[^>]*><span class="dockCaption4953"><span>Питомцы/);
 assert.ok(readFileSync(new URL("./assets/nav/dock-pets-4953.webp",import.meta.url)).length>100);
 assert.equal((html.match(/src="assets\/pet-chest-4936.png"/g)||[]).length,3);
 assert.ok(readFileSync(new URL('./assets/pet-chest-4936.png',import.meta.url)).length>10000);
 assert.match(src,/purchaseChest4924\(\{type:'buyPetChest4935',count:1\}\)/);
 assert.match(src,/openChest4920\(\{type:'openBatch4923',counts:\{pet:1\}\}\)/);
 assert.match(src,/type:'equipPet4935',key/);
 const counts=runInNewContext(src.slice(src.indexOf('function allChestCounts4923'),src.indexOf('function chestOpeningBlocked4920'))+';allChestCounts4923({petChests4935:3,skinChests:1,inventory:{wood:2}})');
 assert.equal(counts.pet,3);assert.equal(counts.wood,2);
 const result=runInNewContext(src.slice(src.indexOf('function lootMarkup33'),src.indexOf('function showBatchReward4923'))+";lootMarkup33([{kind:'pet',pet:'lion',duplicate:true,refund:99}])",{skins:{},cases:{},pets4935,petTiers4935});
 assert.match(result,/data-pet-drop="lion"/);assert.match(result,/Повторка · \+99 рубинов/);
});

test('starter dog unlocks on the first mine upgrade, not IIWII or pickaxe; existing dogs stay',t=>{
 const f=fixture(t,{coins:1000000,xp:miningXP4925(10)});
 let s=f.act({type:'sync'}).state;
 assert.equal(ownsPet4935(s,'starter'),false);
 const upgrade=kind=>{s=f.act(f.packet('mineAction4925',{kind,level:s.mine4925[kind]+1,price:mineSpec4925(kind,s.mine4925[kind]+1).cost,revision:s.mine4925.revision})).state};
 upgrade('robot');upgrade('pick');assert.equal(ownsPet4935(s,'starter'),false);
 assert.throws(()=>f.act(f.packet('equipPet4935',{key:'starter'})),{status:400});
 assert.throws(()=>f.act(f.packet('equipPet4935',{key:'arcticfox'})),{status:400});
 upgrade('depth');assert.equal(ownsPet4935(s,'starter'),true);assert.equal(equippedPet4935(s),'starter');
 assert.equal(s.petStarter4936,true);assert.equal(s.petChests4935||0,0);
 assert.deepEqual(s.pets4935||{},{});
 const old=fixture(t,{mine4925:{...newMine4925(),robot:2},petStarter4936:undefined});
 const prev=old.act({type:'sync'}).state;assert.equal(prev.petStarter4936,true);assert.equal(equippedPet4935(prev),'starter');
});
test('all mythical pets accrue exactly twice the legendary rate across server syncs and cards use fixed decimals',t=>{
 assert.equal(petRateText4936(150),'0,150');assert.equal(petRateText4936(300),'0,300');
 assert.deepEqual(petTiers4935.map(x=>petRateText4936(x.milli)),['0,005','0,015','0,040','0,080','0,150','0,300']);
 const bare={...defaults(),mine4925:newMine4925()};
 const baseline=autoUnits43(bare,60);let legendary=0,mythic=0;
 for(const key of petPool4935){
  const tier=petTiers4935[pets4935[key].tier];
  const s={...bare,pets4935:{[key]:true},activePet4935:key};
  assert.equal(autoUnits43(s,60)-baseline,tier.milli*150);
  if(tier.milli===150)legendary=autoUnits43(s,60)-baseline;if(tier.milli===300)mythic=autoUnits43(s,60)-baseline;
 }
 assert.equal(mythic,2*legendary);
 const actual=key=>{const f=fixture(t,{pets4935:{[key]:true},activePet4935:key});const a=f.act({type:'sync'}).state,b=f.act({type:'sync'},f.now+60000).state;return (b.coins-a.coins)*100+b.cents-a.cents};
 const base=fixture(t);const a=base.act({type:'sync'}).state,b=base.act({type:'sync'},base.now+60000).state,n=(b.coins-a.coins)*100+b.cents-a.cents;
 assert.equal(actual('alpaca')-n,900);assert.equal(actual('arcticfox')-n,1800);
});
