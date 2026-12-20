import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newIndustry4968,industryUsed,industryCapacity} from './industry4968.js';
import {newMine4925} from './mine4925.js';
import {accrueOre4970,migrateOre4970,oreRate4970,orePaused4970,oreAction4970,oreSaleValue4970,oreCardBonus4970,orePetBonus4970} from './ore-economy4970.js';
import {defaults,rate42,autoUnits43} from './rules.js';
const requireThat=(condition,message)=>{if(!condition)throw Error(message)};
test('only mine cards and equipped pets multiply physical ore rate',()=>{
 const w=newIndustry4968(),m=newMine4925(),r=oreRate4970(w,m);
 assert.ok(r>0);assert.equal(oreCardBonus4970(15,false),0);assert.equal(oreCardBonus4970(2,true),6);assert.equal(oreCardBonus4970(15,true),45);assert.equal(orePetBonus4970(300),30);
 assert.ok(Math.abs(oreRate4970(w,m,45,300)/r-1.45*1.30)<1e-10);
});
test('ore production is bounded by space and wear, never accumulates while paused',()=>{
 const w=newIndustry4968(),m=newMine4925();
 assert.equal(accrueOre4970(w,m,10*86400,0,0),industryCapacity(w));assert.equal(orePaused4970(w,m),true);
 assert.equal(accrueOre4970(w,m,10*86400,0,0),0);assert.equal(w.work,0);
 const cents=oreSaleValue4970(w),result=oreAction4970(w,m,{kind:'sell',cents:99999999},requireThat);
 assert.equal(result.cents,cents);assert.equal(result.sold,40);assert.equal(industryUsed(w),0);
 assert.throws(()=>oreAction4970(w,m,{kind:'sell'},requireThat));assert.equal(accrueOre4970(w,m,0,0,0),0);
 w.wear=1;assert.equal(accrueOre4970(w,m,86400,0,0),1);assert.equal(orePaused4970(w,m),true);
 oreAction4970(w,m,{kind:'repair'},requireThat);assert.ok(w.wear>0);assert.equal(orePaused4970(w,m),false);
});
test('migration retains stock, no old sectors, no direct auto tokens',()=>{
 const w=newIndustry4968();w.raw[0]=5;w.refined[0]=3;w.bag=2;w.tool=1;w.wear=64;w.sector=0;w.work=12;
 const s={...defaults(),coins:999,mine4925:{...newMine4925(),depth:41},industry4968:w};
 assert.equal(migrateOre4970(s),true);assert.equal(migrateOre4970(s),false);assert.equal(s.coins,999);assert.equal(w.raw[0],5);assert.equal(w.refined[0],3);assert.equal(w.bag,2);assert.equal(w.wear,64);
 assert.equal(w.sector,-1);assert.equal(w.work,0);assert.equal(rate42(s),0);assert.equal(autoUnits43(s,86400),0);
 assert.throws(()=>oreAction4970(w,s.mine4925,{kind:'sector',tier:0},requireThat));assert.throws(()=>oreAction4970(w,s.mine4925,{kind:'mode',mode:'manual'},requireThat));
 accrueOre4970(w,s.mine4925,86400,0,0);assert.equal(w.raw[0],5);assert.ok(w.raw[4]+w.raw[5]>0);
});
