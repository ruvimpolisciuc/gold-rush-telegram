import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {panoramaTile4947,MINE_TILE4947,drawPanoramaArt4947,focusPanorama4947,loadMinePreview4947} from './mine-art4947.js';
import {panoramaFeature4947,drawPanoramaWindow4947,drawPanoramaEffects4947} from './mine-panorama4947.js';
const src=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('101 unique depth windows, all packed into compact static WebP atlases',()=>{
 const positions=new Set(),plans=new Set();
 for(let i=0;i<=100;i++){
  const q=panoramaTile4947(i),p=panoramaTile4947(i,true);
  positions.add([q.group,q.x,q.y].join(':'));plans.add(JSON.stringify(panoramaFeature4947(i)));
  assert.ok(q.x+q.w<=2400&&q.y+q.h<=540);
  assert.ok(p.x+p.w<=1056&&p.y+p.h<=540);
 }
 assert.equal(positions.size,101);assert.equal(plans.size,101);
 let bytes=0;for(const group of [...Array(11).keys(),'preview']){
  const fn='./assets/mine-panorama-'+(group==='preview'?group:'group-'+group)+'-4947.webp';
  const b=readFileSync(new URL(fn,import.meta.url));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');bytes+=b.length;
 }
 assert.ok(bytes<3e6);assert.equal(MINE_TILE4947.maxGroups,3);
});
test('world geometry uses continuous global coordinates and native free scrolling',()=>{
 const css=src('./style.css'),html=src('./index.html'),ui=src('./mine-ui4925.js');
 assert.match(css,/scroll-snap-type:none/);assert.doesNotMatch(css,/\.mineFloor4946\{[^}]*assets\/mine\.png/);
 assert.match(html,/id="minePictureDepth4947"/);
 assert.match(ui,/explorer\.paintEffects\(now,still\(\)\)/);
 assert.match(src('./mine4925.js'),/return drawPanoramaArt4947\(c,level\)/);
});
test('draw full world band and bounded lightweight active-floor animation',()=>{
 let ops=0;const c=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get(o,k){return k in o?o[k]:()=>{ops++}},set(o,k,v){o[k]=v;return true}});
 drawPanoramaWindow4947(c,180*29,360);assert.ok(ops>100);
 for(let n=0;n<=100;n++){ops=0;drawPanoramaEffects4947(c,n,1000,false);assert.ok(ops>0&&ops<200)}
 ops=0;drawPanoramaEffects4947(c,50,1000,true);assert.equal(ops,1);
});
test('only static image resources, no browser or network calls in server context',async()=>{
 assert.equal(await loadMinePreview4947(),false);
 focusPanorama4947(50);
 const c={clearRect(){},drawImage(){throw Error('Unexpected raster in server')}};
 assert.equal(drawPanoramaArt4947(c,100),false);
 assert.doesNotMatch(src('./mine-art4947.js'),/fetch\(|localStorage|requestId/);
});
