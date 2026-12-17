import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {elfLook4950,pickTile4950,installElfArt4950,drawElf4950,elfIdlePose4950} from './elf4950.js?v=4950-release1';
test('All 100 outfit upgrades and 101 equipped picks map to distinct stages',()=>{
 const looks=Array.from({length:100},(_,i)=>elfLook4950(i+1));
 assert.equal(new Set(looks.map(a=>a.tier+':'+a.features)).size,100);
 assert.equal(new Set(looks.map(a=>a.palette.join(','))).size,10);
 const tiles=Array.from({length:101},(_,i)=>pickTile4950(i));
 assert.equal(new Set(tiles.map(a=>a.x+':'+a.y)).size,101);
 assert.ok(tiles.every(a=>a.x+a.w<=640&&a.y+a.h<=880));
});
test('Compact original atlas assets are present as WebP',()=>{
 const sizes=['elf-icon-4950.webp','elf-outfits-4950.webp','elf-picks-4950.webp'].map(name=>{
 const a=readFileSync(new URL('./assets/'+name,import.meta.url));
 assert.equal(a.toString('ascii',0,4),'RIFF');assert.equal(a.toString('ascii',8,12),'WEBP');return a.length;
 });
 assert.ok(sizes.reduce((a,b)=>a+b,0)<400000);
});
test('Current pick is held by the articulated elf in rest, walk, mine and loading',()=>{
 const atlas={},picks={};installElfArt4950(atlas,picks);
 const render=(pick,mode,elapsed)=>{
  const ops=[];let depth=0;
  const c={save(){depth++},restore(){depth--},drawImage(...args){ops.push(['image',...args])},translate(...args){ops.push(['translate',...args])},rotate(...args){ops.push(['rotate',...args])},scale(){},fillRect(){},beginPath(){},ellipse(){},fill(){}};
  assert.equal(drawElf4950(c,72,pick,96,140,1,{...elfIdlePose4950(),mode,elapsed,right:40,elbowR:15},elapsed),true);assert.equal(depth,0);
  const p=ops.filter(a=>a[0]==='image'&&a[1]===picks);
  assert.equal(p.length,1);const tile=pickTile4950(pick);
  assert.deepEqual(p[0].slice(2,6),[tile.x,tile.y,tile.w,tile.h]);
  assert.ok(ops.filter(a=>a[0]==='image').length<=18);
  return ops.filter(a=>a[0]==='rotate').map(a=>a[1]);
 };
 render(56,'rest',0);render(57,'rest',0);
 assert.notDeepEqual(render(57,'walk',140),render(57,'mine',500));
 assert.notDeepEqual(render(57,'mine',500),render(57,'load',800));
});
