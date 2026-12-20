import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {elfLook4950,pickTile4950,installElfArt4950,drawElf4950,elfIdlePose4950,elfFrame4951,elfFrameGeometry4951,ELF_ATLAS4950} from './elf4950.js?v=4956-ground1';
test('All 100 outfit upgrades and 101 picks map to distinct stages',()=>{
 const looks=Array.from({length:100},(_,i)=>elfLook4950(i+1));
 assert.equal(new Set(looks.map(a=>a.tier+':'+a.features)).size,100);
 assert.equal(new Set(looks.map(a=>a.palette.join(','))).size,10);
 const tiles=Array.from({length:101},(_,i)=>pickTile4950(i));
 assert.equal(new Set(tiles.map(a=>a.x+':'+a.y)).size,101);
 assert.ok(tiles.every(a=>a.x+a.w<=640&&a.y+a.h<=880));
});
test('Original full-pose atlases are compact and available',()=>{
 const sizes=['elf-icon-4950.webp','elf-frames-4952.webp','elf-picks-4950.webp'].map(name=>{
  const a=readFileSync(new URL('./assets/'+name,import.meta.url));
  assert.equal(a.toString('ascii',0,4),'RIFF');assert.equal(a.toString('ascii',8,12),'WEBP');return a.length;
 });
 assert.ok(sizes.reduce((a,b)=>a+b,0)<800000);
});
test('Mining, walking, loading and resting use intact frames with correct tool attachments',()=>{
 const atlas={},picks={};installElfArt4950(atlas,picks);
 const render=(level,pick,mode,elapsed,dir=-1)=>{
  const ops=[];let depth=0;
  const c={save(){depth++},restore(){depth--},drawImage(...args){ops.push(['image',...args])},translate(...args){ops.push(['translate',...args])},rotate(...args){ops.push(['rotate',...args])},scale(){},fillRect(){},beginPath(){},ellipse(){},fill(){}};
  const pose={...elfIdlePose4950(dir),mode,elapsed};
  assert.equal(drawElf4950(c,level,pick,96,140,1,pose,elapsed),true);assert.equal(depth,0);
  const f=elfFrameGeometry4951(level,pose),body=ops.filter(a=>a[0]==='image'&&a[1]===atlas);
  assert.equal(body.length,1,'a complete connected pose is rendered instead of body parts');
  assert.deepEqual(body[0].slice(2,6),[f.sx,f.sy,128,120]);
  assert.ok(f.sx+128<=1024&&f.sy+120<=2400);
  const p=ops.filter(a=>a[0]==='image'&&a[1]===picks);
  assert.equal(p.length,1,'the equipped pick stays visible, even when placed beside the boots');
  if(p.length){const tile=pickTile4950(pick);
   assert.deepEqual(p[0].slice(2,6),[tile.x,tile.y,tile.w,f.tip?26:tile.h]);
  }
  return f;
 };
 for(const t of [0,220,470,730]){const f=render(23,56,'mine',t);assert.ok(f.tip&&f.base);assert.ok(Math.hypot(f.tip[0]-f.base[0],f.tip[1]-f.base[1])>20);}
 render(23,57,'mine',730);assert.equal(render(23,57,'walk',0).flip,true);
 assert.equal(render(23,57,'walk',0,1).flip,false);
 for(const t of [0,300,650,1120])render(23,57,'load',t);
 for(let level=0;level<=100;level++)render(level,level,'rest',0);
 assert.equal(new Set([0,220,470,730].map(elapsed=>elfFrame4951({mode:'mine',elapsed}))).size,4);
 assert.equal(new Set([0,300,650,1120].map(elapsed=>elfFrame4951({mode:'load',elapsed}))).size,4);
 assert.ok(ELF_ATLAS4950.floor<ELF_ATLAS4950.h);
});
test('The main navigation retains IIWII, while the upgrade remains auto mining',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 assert.match(html,/data-tab="cabin"[^>]*><img[^>]*><span class="dockCaption4953"><span>IIWII<\/span><\/span><\/button>/);
 assert.match(html,/aria-label="Улучшение автодобычи"/);
});
test('The right-facing walk art advances by travel distance and mirrors only for left travel',async()=>{
 const {mineMotion4929,MINE_CYCLE4929}=await import('./mine-avatar4926.js?v=4956-ground1');
 const frames=[2,3,12,13];
 for(let i=0;i<8;i++)assert.equal(elfFrame4951({mode:'walk',dir:1,walkDistance:i*5+.1,elapsed:999}),frames[i%4]);
 for(let t=10;t<MINE_CYCLE4929-10;t+=20){
  const p=mineMotion4929(t),q=mineMotion4929(t+10);
  if(p.mode!=='walk'||q.mode!=='walk'||p.dir!==q.dir)continue;
  assert.equal(Math.sign(q.x-p.x),p.dir);
  assert.ok(q.walkDistance>=p.walkDistance);
  assert.equal(elfFrameGeometry4951(50,p).flip,p.dir===-1);
  assert.ok(frames.includes(elfFrame4951(p)));
 }
});

test('Grounded profile and surface share the world baseline, and more distinct full-body poses are available',async()=>{
 const {mineGroundY4956,mineFloorRatio4956}=await import('./mine-motion4949.js');
 const {mineMotion4929,MINE_CYCLE4929}=await import('./mine-avatar4926.js?v=4956-ground1');
 assert.equal(mineGroundY4956(0),135);assert.equal(mineGroundY4956(100),140);
 assert.ok(mineFloorRatio4956(0,true)<mineFloorRatio4956(1,true));
 assert.ok(Math.abs(mineFloorRatio4956(1,true)-.7)<1e-10);
 for(const depth of [0,1,100]){
  const modes=new Set(),frames=new Set();
  for(let t=0;t<MINE_CYCLE4929;t+=40){
   const p=mineMotion4929(t,false,depth),q=mineMotion4929(t+40,false,depth);
   modes.add(p.mode);frames.add(elfFrame4951(p));
   assert.ok(Math.abs(p.x-q.x)<.016);assert.ok(p.x>=.27&&p.x<=.46);
   if(depth===0)assert.notEqual(p.mode,'mine');
  }
  for(const mode of ['walk','gather','inspect','scan','salute','rest'])assert.ok(modes.has(mode),mode);
  assert.ok(frames.size>=9);
 }
 const ui=readFileSync(new URL('./mine-ui4925.js',import.meta.url),'utf8');
 assert.match(ui,/focusPanorama4947\(m.depth\)/);
 assert.match(ui,/mineGroundY4956\(m.depth\)/);
 assert.match(ui,/tickMineProfile4956/);
});
