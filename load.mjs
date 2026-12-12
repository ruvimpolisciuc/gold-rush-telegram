import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { createGameServer, createStore } from './server.mjs';

const token = '123456:TEST_TOKEN';
const signed = (id, now, key = token) => {
  const fields = new URLSearchParams({ user: JSON.stringify({ id }), auth_date: String(Math.floor(now/1000)) });
  fields.sort();
  const secret = createHmac('sha256','WebAppData').update(key).digest();
  fields.set('hash', createHmac('sha256',secret).update([...fields].map(pair=>pair.join('=')).join('\n')).digest('hex'));
  return fields;
};
const store=createStore(':memory:');
let clock=Date.now();
const server=createGameServer({act:(id,input)=>store.act(id,input,clock)},token);
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/api/game';
const ids=Array.from({length:1000},(_,i)=>'Telegram '+signed(i+1,Date.now()));
const start=performance.now();
try {
 for(let round=0;round<=1;round++){
  if(round) clock+=60000;
  for(let i=0;i<ids.length;i+=100) await Promise.all(ids.slice(i,i+100).map(async Authorization=>{
   const body=round?{type:'tapMinute',tail:200,requestId:randomUUID(),gaps:Array(300).fill(200)}:{type:'sync'};
   const res=await fetch(url,{method:'POST',headers:{Authorization,'Content-Type':'application/json'},body:JSON.stringify(body)});
   assert.equal(res.status,200);
   assert.equal((await res.json()).state.clicks,round*300);
  }));
 }
 console.log('1000 accounts, 2000 HTTP requests, 300000 taps (simulated minute) OK',Math.round(performance.now()-start),'ms');
} finally { server.close();store.close(); }
