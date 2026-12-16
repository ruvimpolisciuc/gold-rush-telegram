// Purely cosmetic renderer: one square canvas, no extra requests or game writes.
// Coordinates are independent from the page's clipping rectangle and scale with the coin.
export const AURA_SIDE4921=540;
export const AURA_LIMIT4921=84;
const TAU=Math.PI*2, HALF=AURA_SIDE4921/2;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const fade=(v)=>clamp(v,0,1);
const rgb=(hex,a)=>'rgba('+parseInt(hex.slice(1,3),16)+','+parseInt(hex.slice(3,5),16)+','+parseInt(hex.slice(5,7),16)+','+a+')';
const rankStyles=[
 ['#e8bc71','#fff0ce','dust',8],['#6ee5a1','#e0ffb5','leaf',10],
 ['#61c9ff','#d6fbff','crystal',11],['#bd79ff','#f7b2ff','arc',13],
 ['#ffb63d','#ffe6a0','ember',17],['#ff465f','#ffbba4','star',18]
];
const themes={
 luck:['#ffc96a','#fff5d3','star',9],silver:['#d0e2ff','#ffffff','crystal',8],
 copper:['#eb9350','#ffdfaa','ember',8],gold:['#ffcb52','#fff3ad','star',10],
 emerald:['#48ce9d','#c7ffd0','leaf',10],ice:['#6dcaff','#e8ffff','crystal',10],
 rose:['#ef80ac','#ffe0ed','petal',9],iron:['#a7c1d7','#ecf9ff','dust',8],
 lava:['#ff6831','#ffdb76','ember',12],mythic:['#be86ff','#c7f6ff','arc',11],
 holo:['#6cebd8','#ec9bff','diamond',11],newyear:['#80d8ff','#fff3ce','crystal',12],
 common:['#f2ad7b','#fff1c7','dust',9],uncommon:['#70d9a0','#d6f5ae','leaf',10],
 rare:['#58c3ff','#e1ffff','crystal',12],epic:['#ac6bff','#f6adff','arc',14],
 legendary:['#ffb436','#fff0a0','ember',18],dawn:['#f1bf75','#fff8d0','star',16],
 eye:['#ff4d68','#78eaff','spectral',18],
 ember:['#ff6d35','#ffd598','ember',16],frost:['#68dbff','#e3fcff','crystal',8],
 venom:['#7ee44f','#dafa9f','leaf',11],eclipse:['#ac71ff','#f4baff','crescent',12],
 royal:['#ffd05c','#fff2d1','royal',19]
};
export function auraProfile4921(key,rank){
 const r=clamp(Number(rank)||0,0,5),v=themes[key]||rankStyles[r];
 return {key,rank:r,primary:v[0],accent:v[1],motif:v[2],rays:v[3]};
}
export function createAura4921(key,rank){
 return {...auraProfile4921(key,rank),radius:158,lastTap:-Infinity,lastEmit:-Infinity,lastWave:-Infinity,frame:-Infinity,heat:0,particles:[],waves:[],layout:true,dirty:true,visible:true};
}
export function auraGeometry4921(coinWidth,canvasWidth){
 const radius=clamp(coinWidth/canvasWidth*HALF*.96,88,181);
 return {radius,outer:Math.min(HALF-10,radius+103)};
}
export function auraActivity4921(a,now,offset=0,combo=0,random=Math.random){
 const age=now-a.lastTap;
 a.heat=Math.min(1,a.heat*Math.exp(-Math.max(0,age)/680)+.24+Math.min(combo,30)/350);
 a.lastTap=now;
 if(now-a.lastEmit>=42){
   a.lastEmit=now;
   // A controlled burst at the rim, with more pieces for higher rarity.
   const n=5+a.rank+(combo>=15?2:0),bias=offset*.23;
   for(let i=0;i<n;i++){
     const angle=(i/n+random()*.24)*TAU+bias,life=520+random()*530;
     a.particles.push({at:now,life,angle,drift:(random()-.5)*.8,speed:95+random()*135,size:1.8+random()*2.8,offset:random()*13,style:i%5,color:i%3===0?a.accent:a.primary});
   }
   if(a.particles.length>AURA_LIMIT4921)a.particles.splice(0,a.particles.length-AURA_LIMIT4921);
 }
 if(now-a.lastWave>=150){
   a.lastWave=now;a.waves.push({at:now,life:480+a.rank*42,force:a.heat});
   if(a.waves.length>4)a.waves.shift();
 }
}
function pixelStar(ctx,x,y,size,kind){
 const s=Math.max(1,Math.round(size)),lo=Math.max(1,Math.floor(s/2));
 x=Math.round(x);y=Math.round(y);
 if(kind==='crystal'||kind==='spectral'||kind==='diamond'||kind==='royal'){
   ctx.fillRect(x-lo,y-s,2*lo+1,2*s+1);ctx.fillRect(x-s,y-lo,2*s+1,2*lo+1);
   ctx.fillRect(x,y-s-1,1,1);ctx.fillRect(x,y+s+1,1,1);
 }else if(kind==='leaf'||kind==='petal'){
   ctx.fillRect(x-lo,y-s,2*lo+1,s);ctx.fillRect(x-s,y-lo,2*s,2*lo+1);ctx.fillRect(x,y+lo,s-lo,s-lo);
 }else if(kind==='dust'){ctx.fillRect(x,y,Math.max(1,s),Math.max(1,s-1))}
 else if(kind==='ember'){ctx.fillRect(x-lo,y-s,2*lo+1,2*s+1);ctx.fillRect(x-s,y+s-lo,2*lo+1,lo)}
 else{ctx.fillRect(x-lo,y-s,2*lo+1,2*s+1);ctx.fillRect(x-s,y-lo,2*s+1,2*lo+1)}
}
function line(ctx,x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function segmentedOrbit(ctx,radius,t,alpha,a,reverse=false){
 const count=a.rank>=4?5:3;
 ctx.lineWidth=1.5;ctx.globalAlpha=alpha;
 for(let i=0;i<count;i++){
   const phi=t*(reverse?-.36:.22)+i*TAU/count;
   ctx.strokeStyle=i%2?a.accent:a.primary;
   ctx.beginPath();ctx.arc(0,0,radius,phi,phi+TAU/count*.54);ctx.stroke();
   ctx.fillStyle=i%2?a.primary:a.accent;
   pixelStar(ctx,Math.cos(phi)*radius,Math.sin(phi)*radius,1.6,'star');
 }
}
export function drawAuraScene4921(ctx,a,now,still=false){
 const t=still?1.75:now/1000,age=Math.max(0,now-a.lastTap),
   hit=still?0:Math.max(0,1-age/530),
   heat=still?0:a.heat*Math.exp(-age/700),
   r=a.radius,edge=Math.min(HALF-10,r+103),power=fade(.64*hit+.64*heat);
 ctx.clearRect(0,0,AURA_SIDE4921,AURA_SIDE4921);ctx.save();ctx.translate(HALF,HALF);
 // Two soft blooms: a bright rim and a broad, transparent spill beyond the stage.
 const bloom=ctx.createRadialGradient(0,0,r*.45,0,0,edge);
 bloom.addColorStop(0,rgb(a.primary,.04));
 bloom.addColorStop(clamp((r*.98-r*.45)/(edge-r*.45),.18,.67),rgb(a.primary,.30+a.rank*.035+power*.18));
 bloom.addColorStop(.78,rgb(a.primary,.12+power*.07));
 bloom.addColorStop(1,rgb(a.primary,0));
 ctx.globalAlpha=1;ctx.fillStyle=bloom;ctx.fillRect(-HALF,-HALF,AURA_SIDE4921,AURA_SIDE4921);
 const rim=ctx.createRadialGradient(0,0,r*.73,0,0,Math.min(edge,r+42));
 rim.addColorStop(0,rgb(a.accent,0));rim.addColorStop(.48,rgb(a.accent,.15+power*.22));rim.addColorStop(1,rgb(a.accent,0));
 ctx.fillStyle=rim;ctx.fillRect(-HALF,-HALF,AURA_SIDE4921,AURA_SIDE4921);
 // All rays use one radial gradient; their bright tapered cores fade toward the canvas edge.
 const rayPaint=ctx.createRadialGradient(0,0,r*.70,0,0,edge);
 rayPaint.addColorStop(0,rgb(a.primary,.85));
 rayPaint.addColorStop(.43,rgb(a.accent,.62));
 rayPaint.addColorStop(.82,rgb(a.primary,.24));
 rayPaint.addColorStop(1,rgb(a.primary,0));
 ctx.save();ctx.rotate(t*(a.motif==='crescent'?-.10:.045));ctx.fillStyle=rayPaint;
 for(let i=0;i<a.rays;i++){
   ctx.rotate(TAU/a.rays);
   const flicker=Math.sin(i*2.73+t*(a.motif==='ember'?3.9:1.6));
   const far=Math.min(edge,r+42+(i%3===0?33:16)+flicker*9+power*39);
   const width=4+(i%3)*2.4+power*5;
   const turn=(a.motif==='leaf'||a.motif==='crescent')?flicker*13:0;
   ctx.globalAlpha=.22+a.rank*.047+power*.22+.035*flicker;
   ctx.beginPath();ctx.moveTo(r*.70,-width*.45);ctx.lineTo(r+19,-width);ctx.lineTo(far,turn);ctx.lineTo(r+17,width);ctx.lineTo(r*.70,width*.45);ctx.closePath();ctx.fill();
   if(a.rank>=3&&i%3===0){
     ctx.globalAlpha=.18+power*.36;ctx.beginPath();ctx.moveTo(r*.90,-1.2);ctx.lineTo(far-7,turn);ctx.lineTo(r*.90,1.2);ctx.closePath();ctx.fill();
   }
 }
 ctx.restore();
 // Rarity-specific ring shapes, stars and occasional small electric branches.
 if(a.rank>=2||a.motif==='crystal'||a.motif==='spectral'){
   segmentedOrbit(ctx,r+12,t,.30+power*.22,a);
   if(a.rank>=4)segmentedOrbit(ctx,Math.min(edge-20,r+32),t,.15+power*.22,a,true);
 }
 if(['arc','spectral','crystal'].includes(a.motif)){
   const n=a.motif==='spectral'?5:3;
   ctx.lineWidth=1.4;ctx.strokeStyle=a.accent;
   for(let i=0;i<n;i++){
     const angle=t*.24+i*TAU/n,extent=22+power*20;
     ctx.save();ctx.rotate(angle);ctx.globalAlpha=.25+power*.36;
     ctx.beginPath();ctx.moveTo(r+5,0);ctx.lineTo(r+12,-5);ctx.lineTo(r+18,3);
     ctx.lineTo(r+extent,-4);ctx.lineTo(Math.min(edge-7,r+extent+14),6);ctx.stroke();
     ctx.restore();
   }
 }
 // Ambient pixels use stable paths and multiple silhouettes instead of DOM nodes.
 const count=12+a.rank*4;
 for(let i=0;i<count;i++){
   const u=(i*.6180339+t*(.12+a.rank*.023))%1,phi=i*2.399963+t*(i%2?.15:-.10);
   const distance=r+9+u*(edge-r-19),v=1-Math.abs(2*u-1);
   const x=Math.cos(phi)*distance,y=Math.sin(phi)*distance;
   const kind=i%5===0?'star':i%3===0?'dust':a.motif;
   ctx.fillStyle=i%3===0?a.accent:a.primary;
   ctx.globalAlpha=(.25+a.rank*.035+power*.25)*v;
   pixelStar(ctx,x,y,1.4+i%3+power*1.2,kind);
 }
 if(!still){
   // Reuse a bounded array, letting each particle move outwards and gently curve.
   let kept=0;
   for(const p of a.particles){
     const elapsed=now-p.at,u=elapsed/p.life;
     if(u>=1)continue;
     a.particles[kept++]=p;
     const sec=elapsed/1000,theta=p.angle+p.drift*sec,radius=r+3+p.offset+sec*p.speed;
     const x=Math.cos(theta)*radius,y=Math.sin(theta)*radius;
     const boundary=fade((HALF-4-Math.max(Math.abs(x),Math.abs(y)))/28);
     if(!boundary)continue;
     const alpha=Math.pow(1-u,1.3)*boundary;
     ctx.fillStyle=p.color;ctx.strokeStyle=p.color;ctx.lineWidth=1.4;
     ctx.globalAlpha=alpha*.30;
     line(ctx,x-Math.cos(theta)*(9+p.size*2),y-Math.sin(theta)*(9+p.size*2),x,y);
     ctx.globalAlpha=alpha*.86;
     pixelStar(ctx,x,y,p.size*(1-u*.45),p.style===0?'star':p.style===1?'dust':a.motif);
     if(p.style===0&&p.size>3){ctx.globalAlpha=alpha*.8;ctx.fillStyle='#fff7dc';ctx.fillRect(Math.round(x),Math.round(y),2,2)}
   }
   a.particles.length=kept;
   kept=0;
   for(const w of a.waves){
     const u=(now-w.at)/w.life;if(u>=1)continue;a.waves[kept++]=w;
     const distance=r+4+u*(edge-r-6);
     ctx.strokeStyle=a.accent;ctx.lineWidth=1.25+(1-u)*1.4;ctx.globalAlpha=(1-u)*(1-u)*(.20+w.force*.36);
     // Broken waves avoid looking like a flat mechanical border.
     for(let i=0;i<6;i++){const phi=i*TAU/6+t*.13;ctx.beginPath();ctx.arc(0,0,distance,phi,phi+TAU/6*.78);ctx.stroke()}
   }
   a.waves.length=kept;
 }
 ctx.restore();
}
