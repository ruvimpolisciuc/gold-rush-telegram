import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {createLedger} from './ledger.mjs';
import {defaults,autoUnits43} from './rules.js';
import {newMine4925,mineBonusMicros4955,mineCatalog4925,mineIncomeUnits4933,mineCents4925,mineSpec4925,miningLevel4925,miningXP4925,dynamitePrice4925,blastReward4925} from './mine4925.js';
const ID='GR-1111111111111111';
function fixture(t,extra={}){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 const store=createLedger(db,f=>{db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}});
 const now=Date.now(),s={...defaults(),resetVersion:490,lastSave:now,meal42:now,marketVersion:1,heartCursor:123,nickname:'Miner',public4915:true,coins:1000000,...extra};
 db.prepare('INSERT INTO players VALUES(?,?,?,?)').run('1',ID,JSON.stringify(s),JSON.stringify({at:now,credit:3,combo:0}));
 const sync=(time=now)=>store.act('1',{type:'sync',mine4925:true},time).state;
 const make=(kind,m,props={})=>({type:'mineAction4925',requestId:randomUUID(),kind,revision:m.revision,...props});
 const act=(p,time=now)=>store.act('1',p,time);
 const up=(kind,m,level=m[kind]+1)=>make(kind,m,{level,price:mineSpec4925(kind,level).cost});
 return {sync,act,make,up,store,now,db};
}
test('300 unique catalog entries; escalating price, mine rank and rates',()=>{
 for(const kind of ['depth','robot','pick']){const list=mineCatalog4925(kind);assert.equal(list.length,100);assert.equal(new Set(list.map(v=>v.name)).size,100);assert.ok(list.every((v,i)=>!i||v.cost>list[i-1].cost))}
 assert.equal(miningLevel4925({xp:0}),1);assert.equal(miningLevel4925({xp:miningXP4925(5)}),5);
 const m=newMine4925();assert.equal(mineCents4925(m),1);assert.ok(mineCents4925({...m,depth:5})>1);
 assert.ok(mineCents4925({...m,depth:5,robot:20,pick:50})>mineCents4925({...m,depth:5}));
});
test('Migration preserves currencies, identity, skins and old mining contribution',t=>{
 const f=fixture(t,{levels:{...defaults().levels,auto:500},coins:1234,gems:88,hearts:77,ownedSkins:{luck:true,silver:true}});
 const s=f.sync();assert.equal(s.coins,1234);assert.equal(s.gems,88);assert.equal(s.hearts,77);assert.equal(s.ownedSkins.silver,true);assert.ok(s.mine4925.legacy>0&&s.mine4925.robot===100);assert.ok(mineCents4925(s.mine4925)>mineCents4925(newMine4925()));
 assert.deepEqual(f.sync().mine4925,s.mine4925);
 assert.throws(()=>f.act({type:'upgrade',key:'auto',count:1,requestId:randomUUID()}),{status:409});
 assert.throws(()=>f.act({type:'decorate',key:'books',mode:'buy',requestId:randomUUID()}),{status:409});
});
test('Depth gated by mining XP; robot and pick need only clicks; retry and stale revision',t=>{
 const f=fixture(t,{xp:miningXP4925(1)});let s=f.sync(),m=s.mine4925;
 assert.throws(()=>f.act(f.up('depth',m,2)));const packet=f.up('depth',m);
 s=f.act(packet).state;assert.equal(s.mine4925.depth,1);assert.equal(s.coins,1000000-packet.price);
 assert.equal(f.act(packet).state.coins,s.coins);assert.throws(()=>f.act(f.up('depth',m)),{status:409});
 assert.throws(()=>f.act(f.up('depth',s.mine4925)));
 for(const kind of ['robot','robot','pick'])s=f.act(f.up(kind,s.mine4925)).state;
 assert.equal(s.mine4925.robot,2);assert.equal(s.mine4925.pick,1);
 const p=f.act({type:'mineProfile4925',id:ID}).result;assert.equal(p.mining.depth,1);assert.equal(p.balance.clicks,s.coins+s.cents/100);assert.equal(p.home,undefined);
});
test('Retired dynamite is refunded exactly once; no new charges or blasts',t=>{
 const m={...newMine4925(),dynamite:2,charge:70};
 const f=fixture(t,{mine4925:m});let s=f.sync();
 assert.equal(s.coins,1000000+2*dynamitePrice4925(m));assert.equal(s.mine4925.dynamite,0);assert.equal(s.mine4925.charge,0);
 assert.equal(f.sync().coins,s.coins);
 assert.throws(()=>f.act(f.make('blast',s.mine4925)));assert.throws(()=>f.act(f.make('dynamite',s.mine4925,{count:2,price:1})));
 s=f.act({type:'tapMinute',requestId:randomUUID(),gaps:Array(100).fill(600),tail:0},f.now+60000).state;assert.equal(s.mine4925.charge,0);
});
test('Offline earning is capped at one day, not three days',t=>{
 const f=fixture(t,{coins:0});let s=f.sync();
 s=f.sync(f.now+3*86400000);assert.equal(s.coins,864);assert.equal(f.sync(f.now+3*86400000).coins,864);
});

import {closet,miningLook4926} from './closet2.js';
import {art,clothesMarkup} from './outfit.js';
import {avatarMarkup4926,mineMotion4926} from './mine-avatar4926.js';
test('Restored IIWII wardrobe: 202 items, 50 new, all 100 distinct progression looks',()=>{
 assert.equal(closet.length,202);
 assert.equal(new Set(closet.map(i=>i.key)).size,202);
 assert.equal(closet.filter(i=>i.miningTheme!==undefined).length,50);
 for(const item of closet.filter(i=>i.miningTheme!==undefined))assert.ok(art(item).includes('<svg'));
 const looks=Array.from({length:100},(_,i)=>miningLook4926(i+1));
 assert.equal(new Set(looks.map(v=>JSON.stringify(v))).size,100);
 assert.deepEqual(miningLook4926(0),{});
 const old=closet.find(i=>i.slot===1&&i.miningTheme===undefined);
 assert.equal(miningLook4926(100,{1:old.key})[1],old.key);
 assert.ok(clothesMarkup({1:old.key},true).includes('<svg'));
 assert.match(avatarMarkup4926(0),/companion-face/);
 assert.equal(new Set(Array.from({length:8},(_,i)=>mineMotion4926(i*6500).mode)).size,5);
 assert.equal(mineMotion4926(100,0,200).mode,'blast');
});
test('Legacy outfits remain archived while purchases are disabled',t=>{
 const old=closet[0],item=closet.find(i=>i.miningTheme!==undefined);
 const f=fixture(t,{gems:10000,hearts:10000,clothes:{[old.key]:true},outfit:{[old.slot]:old.key}});
 let s=f.sync();assert.equal(s.clothes[old.key],true);
 assert.throws(()=>f.act({type:'dress',key:item.key,mode:'buy',currency:item.currency,price:item.price,requestId:randomUUID()}),{status:409});
 assert.equal(f.sync().gems,s.gems);
 assert.equal(f.act({type:'mineProfile4925',id:ID}).result.mining.appearance,'progress');
});
import {equippedLook4927,shellPaint4927,appearanceMode4927} from './mine-avatar4926.js';
test('Classic appearance never forces generated armor onto an existing mining account',()=>{
 const hat=closet.find(i=>i.slot===0&&i.miningTheme===undefined);
 const manual={0:hat.key};
 for(let level=0;level<=100;level++){
  assert.deepEqual(equippedLook4927(level,{}),{});
  assert.deepEqual(equippedLook4927(level,manual),manual);
  assert.deepEqual(equippedLook4927(level,manual,'base'),{});
 }
 assert.equal(appearanceMode4927(undefined),'classic');
 assert.equal(equippedLook4927(100,manual,'level')[0],hat.key);
 assert.ok(Object.keys(equippedLook4927(100,{},'level')).length===5);
 const bare=avatarMarkup4926(100,manual,0,{appearance:'base'});
 assert.match(bare,/data-hat="no"/);assert.doesNotMatch(bare,/<svg/);assert.match(bare,/class="hand4929"><i class="pick"/);
 assert.match(avatarMarkup4926(100,manual,0,{appearance:'classic'}),/data-hat="yes"/);
 assert.equal(shellPaint4927(undefined,'base').paint,'#8059ac');
});
import {progressLook4928} from './closet2.js';
import {MINE_CYCLE4929,mineMotion4929,applyMinePose4929} from './mine-avatar4926.js';
import {readFileSync} from 'node:fs';
test('Progression outfits have a single coherent theme; old purchases stay archived',t=>{
 for(let i=1;i<=100;i++){
  const look=progressLook4928(i),items=Object.values(look).map(k=>closet.find(item=>item.key===k));
  assert.ok(items.length);assert.equal(new Set(items.map(item=>item.miningTheme)).size,1);
 }
 const f=fixture(t);const s=f.sync();assert.throws(()=>f.act({type:'dress',mode:'appearance',key:'classic',requestId:randomUUID()}),{status:409});
 assert.equal(f.sync().mine4925.robot,s.mine4925.robot);
});
test('Restored original mine hierarchy; no imported cart assets or retired cart overlays',()=>{
 assert.equal(mineSpec4925('depth',1).nameEn,'Timber Vein I');
 assert.equal(mineSpec4925('depth',5).nameEn,'Timber Vein V');
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 const source=readFileSync(new URL('./mine4925.js',import.meta.url),'utf8');
 assert.doesNotMatch(html,/mineMainFx4928|mineCartStatus4928/);
 assert.doesNotMatch(source,/assets\/mine4928|cartCycle4928|drawCart4928/);
});
test('Articulated IIWII walks continuously, stays above the floor, and strikes only in mining mode',()=>{
 const modes=new Set();
 for(let t=0;t<MINE_CYCLE4929;t+=16){
  const p=mineMotion4929(t),q=mineMotion4929(t+16);
  modes.add(p.mode);assert.ok(p.x>=.27&&p.x<=.46);assert.ok(Math.abs(p.x-q.x)<.006);
  assert.ok(p.lift<=0);assert.ok(p.footL<=0&&p.footR<=0);assert.ok(p.dust>=0&&p.dust<=1);
  if(p.mode!=='mine')assert.equal(p.dust,0);
 }
 assert.deepEqual([...modes],['walk','mine','gather','inspect','scan','load','salute','rest']);
 assert.deepEqual(mineMotion4929(MINE_CYCLE4929),mineMotion4929(0));
 const p=mineMotion4929(2500+750);assert.equal(p.mode,'mine');assert.ok(p.dust>0);
 const el={dataset:{},style:{setProperty(k,v){this[k]=v}}};applyMinePose4929(el,p);
 assert.equal(el.dataset.mining,'on');assert.ok(el.style['--armR4929'].endsWith('deg'));
 applyMinePose4929(el,mineMotion4929(10000,true));assert.equal(el.dataset.mining,'off');assert.equal(el.dataset.rest,'on');
 assert.match(avatarMarkup4926(50,{},25),/class="hand4929"><i class="pick"/);
});


test('4.9.55: first seven bonuses increase by 35%, then grow gradually through level 100',()=>{
 assert.equal(mineBonusMicros4955(0),0);
 assert.deepEqual([1,2,3].map(mineBonusMicros4955),[10000,13500,18225]);
 for(const kind of ['robot','depth','pick']){
  const m=newMine4925();
  for(let n=1;n<=100;n++){
   const increment=mineBonusMicros4955(n);
   assert.ok(increment>=10000);
   if(n>1)assert.ok(increment>mineBonusMicros4955(n-1));
   if(n<=7)assert.equal(increment,Math.round(10000*1.35**(n-1)));
   else assert.equal(increment-mineBonusMicros4955(n-1),250);
   const before=mineIncomeUnits4933({...m,[kind]:n-1}),after=mineIncomeUnits4933({...m,[kind]:n});
   assert.ok(Math.abs((after-before)*400-increment)<1e-6);
  }
 }
 const max={...newMine4925(),robot:100,depth:100,pick:100,legacy:500};
 assert.ok(mineCents4925(max,10)/100<23);
 assert.ok(Number.isSafeInteger(Math.floor(autoUnits43({...defaults(),mine4925:max},86400)/25)));
});
test('4.9.55: previously upgraded players retain levels; offline, live and upgrade previews share the balanced rate',t=>{
 const m=newMine4925(),saved={...m,robot:21,depth:21,pick:42,revision:84};
 const f=fixture(t,{coins:5000,mine4925:saved});
 const s=f.sync();assert.deepEqual(s.mine4925,saved);assert.equal(s.coins,5000);
 const cents=s=>s.coins*100+s.cents;
 const expected=Math.floor(autoUnits43(s,86400)/25);
 const after=f.sync(f.now+86400000);assert.equal(cents(after)-cents(s),expected);
 assert.deepEqual(after.mine4925,saved);
 const a=autoUnits43(s,60),split=autoUnits43({...s,units43:autoUnits43(s,1)%25},59);
 assert.equal(Math.floor(autoUnits43(s,1)/25)+Math.floor(split/25),Math.floor(a/25));
 assert.ok(mineCents4925(saved)/100>4);
});
test('Mining is exclusively at the left ore face; the miner clears loading zone before arrival',()=>{
 for(let t=0;t<MINE_CYCLE4929;t+=32){
  const p=mineMotion4929(t,false,10),surface=mineMotion4929(t,false,0);
  assert.notEqual(surface.mode,'mine');
  if(p.mode==='mine'){assert.equal(p.x,.27);assert.equal(p.dir,-1);assert.ok(t>=2500&&t<12500)}
  if(t>=14800&&(t<18700||t>=21600))assert.equal(p.x,.46);
  if(p.mode==='load')assert.equal(p.x,.34);
 }
});
test('4.9.33: old click-exchange requests fail without changing balances; rubies still work',t=>{
 const f=fixture(t,{coins:20,hearts:100,gems:2});const before=f.sync();
 assert.throws(()=>f.act({type:'gold411',count:10,requestId:randomUUID()}),{status:409});
 const after=f.sync();assert.equal(after.coins,before.coins);assert.equal(after.hearts,before.hearts);
 const packet={type:'rubies411',count:10,requestId:randomUUID()},r=f.act(packet);
 assert.equal(r.state.hearts,90);assert.equal(r.state.gems,32);assert.equal(f.act(packet).state.gems,32);
});

test('Retiring ore refunds unsold stock once and restores direct auto income',t=>{
 const mine={...newMine4925(),depth:3,robot:5,pick:7},stock={raw:[2,4,1,0,0,0,0,0,0,0],refined:[1,0,0,0,0],bag:2,tool:3};
 const f=fixture(t,{coins:100,gems:77,hearts:88,mine4925:mine,industry4968:stock,oreEconomy4970:true});
 const first=f.sync();assert.equal(first.coins*100+first.cents,10700);assert.equal(first.gems,77);assert.equal(first.hearts,88);assert.deepEqual(first.mine4925,mine);assert.equal(first.industry4968,undefined);assert.equal(first.oreEconomy4970,undefined);
 assert.equal(f.sync().coins*100+f.sync().cents,10700);
 const next=f.sync(f.now+60000);assert.ok(next.coins*100+next.cents>10700);assert.equal(next.industry4968,undefined);
 assert.throws(()=>f.act({type:'industryAction4968',kind:'sell',requestId:randomUUID()},f.now+60000));
});
