import {COMBO_15_4942,COMBO_2_4942} from './rules.js?v=4961-cardbalance1';
// Full-viewport combo celebrations — visual only, with bounded particles and a single lifetime.
const TAU=Math.PI*2;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const alpha=v=>clamp(v,0,1);
const rgba=(hex,a)=>'rgba('+parseInt(hex.slice(1,3),16)+','+parseInt(hex.slice(3,5),16)+','+parseInt(hex.slice(5,7),16)+','+alpha(a)+')';
const ease=t=>1-Math.pow(1-alpha(t),3);
const fade=t=>alpha((1-t)/.32);
const palette={
  1.5:{duration:1160,particles:66,rays:18,waves:2,light:'#fff3b4',bright:'#ffce62',shade:'#eb872c',accent:'#fff8df',shadow:'#713818'},
  2:{duration:1630,particles:110,rays:30,waves:3,light:'#eaffff',bright:'#68eaff',shade:'#b46cff',accent:'#ffd979',shadow:'#381b75'}
};
export function comboMilestone4939(combo){return combo===COMBO_15_4942?1.5:combo===COMBO_2_4942?2:0;}
export function createComboBurst4939(level,width,height,x,y,now,still=false,english=false,random=Math.random){
 const spec=palette[level];if(!spec||width<1||height<1)return null;
 x=clamp(x,0,width);y=clamp(y,0,height);
 const reach=Math.hypot(Math.max(x,width-x),Math.max(y,height-y));
 const scale=clamp(Math.min(width,height)/390,.72,1.55);
 const particles=still?[]:Array.from({length:spec.particles},(_,i)=>{
  const a=(i/spec.particles+random()*.08)*TAU;
  const dx=Math.cos(a),dy=Math.sin(a);
  const edgeX=Math.abs(dx)<1e-5?Infinity:(dx>0?width-x:-x)/dx;
  const edgeY=Math.abs(dy)<1e-5?Infinity:(dy>0?height-y:-y)/dy;
  const travel=Math.max(30,Math.min(edgeX,edgeY));
  return {a,r:travel*(.58+random()*.62),size:(2.0+random()*5)*scale,delay:random()*.20,
   life:.51+random()*.37,spin:(random()-.5)*4,curve:(random()-.5)*(level===2?1.9:.6),
   color:[spec.light,spec.bright,spec.shade,spec.accent][i%4],gem:level===2?i%3===0:i%6===0,star:i%5===0};
 });
 const rays=still?[]:Array.from({length:spec.rays},(_,i)=>({a:i*TAU/spec.rays+(random()-.5)*.13,width:(1.8+random()*5.4)*scale,length:.73+random()*.35,color:i%3===0?spec.accent:spec.bright}));
 return {level,width,height,x,y,start:now,duration:still?720:spec.duration,scale,reach,spec,particles,rays,still,label:level===2?'×2':english?'×1.5':'×1,5'};
}
function polygon(ctx,points){
 ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();
}
function star(ctx,x,y,r,color,core){
 const n=Math.max(1,Math.round(r*.27));x=Math.round(x);y=Math.round(y);
 ctx.fillStyle=color;ctx.fillRect(x-n,y-r,n*2+1,r*2+1);ctx.fillRect(x-r,y-n,r*2+1,n*2+1);
 ctx.fillStyle=core;ctx.fillRect(x-1,y-1,3,3);
}
function gem(ctx,x,y,r,angle,color,light,shadow){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.fillStyle=shadow;polygon(ctx,[[0,-r*1.45],[r*.85,-r*.25],[r*.65,r*.65],[0,r*1.2],[-r*.65,r*.65],[-r*.85,-r*.25]]);ctx.fill();
 ctx.fillStyle=color;polygon(ctx,[[0,-r*1.2],[r*.69,-r*.22],[0,r*.92],[-r*.69,-r*.22]]);ctx.fill();
 ctx.fillStyle=light;polygon(ctx,[[0,-r*1.2],[-r*.69,-r*.22],[0,.10*r],[r*.24,-r*.34]]);ctx.fill();
 ctx.globalAlpha*=.58;ctx.fillStyle=light;polygon(ctx,[[r*.69,-r*.22],[0,r*.92],[0,.10*r]]);ctx.fill();ctx.restore();
}
function edgeLight(ctx,f,power){
 const {width:w,height:h,spec}=f;
 // Four softly colored edge lights keep the entire viewport involved without an opaque flash.
 for(const [x0,y0,x1,y1,l,t,w0,h0] of [
  [0,0,w*.26,0,0,0,w*.27,h],[w,0,w*.74,0,w*.73,0,w*.27,h],
  [0,0,0,h*.21,0,0,w,h*.22],[0,h,0,h*.79,0,h*.78,w,h*.22]
 ]){
  const g=ctx.createLinearGradient(x0,y0,x1,y1);
  g.addColorStop(0,rgba(spec.shade,.42*power));
  g.addColorStop(.32,rgba(spec.bright,.19*power));g.addColorStop(1,rgba(spec.bright,0));
  ctx.fillStyle=g;ctx.fillRect(l,t,w0,h0);
 }
 // Slim ornamental edge accents, not solid bars.
 const a=19*f.scale,c=10*f.scale;
 ctx.lineWidth=1.5*f.scale;ctx.strokeStyle=rgba(spec.light,.75*power);
 for(const [x,y,sx,sy] of [[8,8,1,1],[w-8,8,-1,1],[8,h-8,1,-1],[w-8,h-8,-1,-1]]){
  ctx.beginPath();ctx.moveTo(x,y+sy*a);ctx.lineTo(x,y+sy*c);ctx.lineTo(x+sx*c,y);ctx.lineTo(x+sx*a,y);ctx.stroke();
 }
}
function title(ctx,f,t){
 const {width:w,height:h,x,y,scale,spec}=f;
 const a=f.still?1:alpha(t/.09)*fade(t);
 if(a<=0)return;
 const lift=f.still?0:Math.min(1,t*2.6)*24*scale;
 const ty=clamp(y-64*scale-lift,Math.min(80,h*.2),h-50);
 const pulse=f.still?1:1+.17*Math.sin(Math.PI*ease(Math.min(1,t/.29)));
 const font=Math.min(w*.25, (f.level===2?91:68)*scale)*pulse;
 ctx.save();ctx.globalAlpha=a;ctx.translate(clamp(x,w*.23,w*.77),ty);
 ctx.font='900 '+Math.round(font)+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.lineJoin='round';ctx.strokeStyle=spec.shadow;ctx.lineWidth=8*scale;ctx.shadowColor=spec.bright;ctx.shadowBlur=18*scale;
 ctx.strokeText(f.label,0,0);ctx.shadowBlur=0;
 ctx.strokeStyle=spec.shade;ctx.lineWidth=2.3*scale;ctx.strokeText(f.label,0,0);
 const text=ctx.createLinearGradient(0,-font*.5,0,font*.5);
 text.addColorStop(0,'#fffdf0');text.addColorStop(.38,spec.light);text.addColorStop(.55,spec.bright);text.addColorStop(1,f.level===2?spec.shade:'#d99135');
 ctx.fillStyle=text;ctx.fillText(f.label,0,0);
 ctx.restore();
}
export function drawComboBurst4939(ctx,f,now){
 const {width:w,height:h,x,y,spec,reach,scale}=f;
 const elapsed=now-f.start,t=alpha(elapsed/f.duration);
 ctx.clearRect(0,0,w,h);
 if(elapsed>=f.duration)return false;
 ctx.save();
 // One smoothly decaying bloom. Reduced motion uses a quiet, stationary tint.
 const power=f.still?.27:Math.sin(Math.PI*alpha(t/.98))*.66+(1-t)*.28;
 edgeLight(ctx,f,power);
 const bloom=ctx.createRadialGradient(x,y,1,x,y,reach*.88);
 bloom.addColorStop(0,rgba(spec.light,.19*power));bloom.addColorStop(.27,rgba(spec.bright,.22*power));
 bloom.addColorStop(.65,rgba(spec.shade,.12*power));bloom.addColorStop(1,rgba(spec.shade,0));
 ctx.fillStyle=bloom;ctx.fillRect(0,0,w,h);
 if(!f.still){
  // Long tapered beams reach toward the edges and then dissolve.
  const rayPower=alpha(t/.10)*Math.pow(1-t,1.8);
  ctx.save();ctx.translate(x,y);
  const rayGrad=ctx.createRadialGradient(0,0,reach*.04,0,0,reach);
  rayGrad.addColorStop(0,rgba(spec.light,.1));rayGrad.addColorStop(.16,rgba(spec.light,.85));
  rayGrad.addColorStop(.56,rgba(spec.bright,.45));rayGrad.addColorStop(1,rgba(spec.shade,0));
  ctx.globalAlpha=rayPower*(f.level===2?.78:.59);ctx.fillStyle=rayGrad;
  for(const r of f.rays){
   const a=r.a+(f.level===2?.11:-.07)*t,cos=Math.cos(a),sin=Math.sin(a),start=reach*.06,end=reach*r.length*ease(t+.2);
   polygon(ctx,[[cos*start-sin*r.width,sin*start+cos*r.width],[cos*end,sin*end],[cos*start+sin*r.width,sin*start-cos*r.width]]);
   ctx.fill();
  }
  ctx.restore();
  // Gold shockwave for ×1.5; ×2 adds a broad dual-color cut-crystal wave.
  for(let i=0;i<spec.waves;i++){
   const local=alpha((t-i*.13)/(.76-i*.03));
   if(local<=0||local>=1)continue;
   const radius=24*scale+reach*ease(local),op=(1-local)*alpha(local/.12);
   ctx.lineWidth=(i===0?3.1:1.7)*scale;ctx.strokeStyle=rgba(i===1?spec.accent:spec.light,op*.84);
   ctx.beginPath();ctx.arc(x,y,radius,0,TAU);ctx.stroke();
   ctx.lineWidth=8*scale;ctx.strokeStyle=rgba(i===1?spec.shade:spec.bright,op*.19);
   ctx.beginPath();ctx.arc(x,y,radius-5*scale,0,TAU);ctx.stroke();
   if(f.level===2&&i<2){
    ctx.lineWidth=1.6*scale;ctx.strokeStyle=rgba(i?spec.accent:spec.shade,op*.83);
    const angle=t*.24+i*Math.PI/8;
    polygon(ctx,Array.from({length:8},(_,n)=>[x+Math.cos(n*TAU/8+angle)*radius*.92,y+Math.sin(n*TAU/8+angle)*radius*.92]));ctx.stroke();
   }
  }
  // A shimmering segmented halo sweeps out from the coin, stronger at the second milestone.
  const crest=alpha(t/.09)*(1-alpha(t/.61));
  if(crest>0){
   const radius=(65+95*ease(t))*scale,segments=f.level===2?12:8;
   ctx.lineWidth=(f.level===2?2.4:1.6)*scale;
   for(let i=0;i<segments;i++){
    const angle=i*TAU/segments+(f.level===2?1:-1)*t*.7;
    ctx.strokeStyle=rgba(i%2?spec.accent:spec.bright,crest*.9);
    ctx.beginPath();ctx.arc(x,y,radius,angle,angle+.42);ctx.stroke();
    if(f.level===2){
     ctx.globalAlpha=crest*.8;
     star(ctx,x+Math.cos(angle)*radius,y+Math.sin(angle)*radius,3.6*scale,spec.bright,spec.light);ctx.globalAlpha=1;
    }
   }
  }
  // Single bounded shower of faceted crystals, pixel crosses and bright gold fragments.
  for(const p of f.particles){
   const u=(t-p.delay)/p.life;if(u<=0||u>=1)continue;
   const r=(26*scale+p.r*ease(u)),a=p.a+p.curve*u*.42;
   const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r+54*scale*u*u;
   const size=Math.max(1,p.size*(1-u*.43));
   ctx.globalAlpha=alpha(u/.09)*fade(u)*.99;
   if(p.gem){gem(ctx,px,py,size*1.35,p.spin*u,p.color,spec.light,spec.shadow)}
   else if(p.star){star(ctx,px,py,size*1.24,p.color,spec.light)}
   else{
    ctx.fillStyle=p.color;ctx.fillRect(Math.round(px),Math.round(py),Math.max(1,Math.round(size)),Math.max(1,Math.round(size*.65)));
    if(f.level===2){ctx.strokeStyle=rgba(p.color,.52);ctx.lineWidth=Math.max(1,size*.36);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-Math.cos(a)*size*4.5,py-Math.sin(a)*size*4.5);ctx.stroke()}
   }
  }
  ctx.globalAlpha=1;
 }
 title(ctx,f,t);ctx.restore();
 return true;
}
