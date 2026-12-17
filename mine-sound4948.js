// Audio is synthesized locally. No external sound downloads, music, timers
// or currency effects. One quiet ambience loop; short events follow visual poses.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function mineSoundProfile4948(depth){
 const n=clamp(Math.floor(Number(depth)||0),0,100),t=n/100;
 return {depth:n,surface:n===0,windHz:n===0?1150:Math.round(470-290*t),windGain:n===0?.055:.025+.014*t,
  impactHz:Math.round(1040-430*t),metalHz:Math.round(2450-550*t),echo:.05+.12*t,
  dripGap:Math.round(10500-5800*t),cartHz:Math.round(850-250*t)};
}
export function mineImpactKey4948(now,pose){
 if(!pose||pose.mode!=='mine'||!Number.isFinite(pose.elapsed)||pose.elapsed%1250<700||pose.elapsed%1250>875)return null;
 return Math.round((now-pose.elapsed)/100)+'/'+Math.floor(pose.elapsed/1250);
}
export function createMineSound4948({getContext,random=Math.random}){
 let ctx=null,output=null,wind=null,windGain=null,windFilter=null,noise=null,lastDepth=-1,lastVolume=-1,lastTick=-Infinity,lastImpact=null,lastCart=-Infinity,lastLift=-Infinity,lastCargo=null,lastGate=null,nextNature=0,nextDrip=0,playing=false;
 function init(a){
  if(ctx===a&&output)return;
  stop();ctx=a;output=a.createGain();output.gain.value=0;output.connect(a.destination);
  const len=Math.round(a.sampleRate*2),b=a.createBuffer(1,len,a.sampleRate),v=b.getChannelData(0);
  // Seamless quiet noise buffer, reused for wind and short filtered transients.
  for(let i=0;i<len;i++){const fade=Math.min(1,i/64,(len-1-i)/64);v[i]=(random()*2-1)*fade}
  noise=b;
 }
 function volume(v){if(v===lastVolume)return;lastVolume=v;if(output&&ctx)output.gain.setTargetAtTime(v,ctx.currentTime,.035)}
 function envelope(g,t,peak,duration,attack=.008){
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 }
 function tone(freq,end,peak,length,delay=0,type='sine'){
  if(!ctx||!output)return;
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(25,end),t+length);
  envelope(g,t,peak,length,Math.min(.025,length*.25));o.connect(g).connect(output);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+length+.015);
 }
 function burst(freq,peak,length,delay=0,q=.85){
  if(!ctx||!output||!noise)return;
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime+delay;
  s.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
  envelope(g,t,peak,length,Math.min(.012,length*.25));s.connect(f).connect(g).connect(output);
  s.onended=()=>{s.disconnect();f.disconnect();g.disconnect()};s.start(t,random()*.9);s.stop(t+length+.01);
 }
 function beginWind(p){
  wind=ctx.createBufferSource();wind.buffer=noise;wind.loop=true;
  windFilter=ctx.createBiquadFilter();windFilter.type='lowpass';windFilter.frequency.value=p.windHz;windFilter.Q.value=.55;
  windGain=ctx.createGain();windGain.gain.value=0;wind.connect(windFilter).connect(windGain).connect(output);wind.start();
  windGain.gain.setTargetAtTime(p.windGain,ctx.currentTime,.28);
  const source=wind,filter=windFilter,gain=windGain;source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
 }
 function setDepth(p,now){
  if(p.depth===lastDepth)return;
  lastDepth=p.depth;
  if(windFilter)windFilter.frequency.setTargetAtTime(p.windHz,ctx.currentTime,.65);
  if(windGain)windGain.gain.setTargetAtTime(p.windGain,ctx.currentTime,.65);
  nextNature=now+1200+random()*1500;nextDrip=now+2400+random()*2400;lastImpact=null;lastCargo=null;lastGate=null;
 }
 function bird(){
  const f=1550+random()*850;
  tone(f,f*1.24,.021,.13,0);tone(f*1.3,f*.96,.016,.12,.15);if(random()>.45)tone(f*1.17,f*1.52,.012,.12,.31);
 }
 function drip(p){
  const f=630+random()*340;
  tone(f*1.45,f,.025,.11,0);tone(f,f*.6,.008,.17,.145);tone(f*.85,f*.65,.003,.15,.29);
 }
 function impact(p){
  const v=.82+random()*.34;
  burst(p.impactHz*(.88+random()*.28),.105*v,.14,0,.9);
  tone(p.metalHz*(.88+random()*.24),p.metalHz*.85,.035*v,.15);
  tone(180+random()*70,90,.025*v,.09);
  burst(p.impactHz*.68,.025*p.echo*5,.14,.115,1.3);
 }
 function cart(p){burst(p.cartHz,.043,.085,0,1.2);tone(155+random()*55,95,.012,.08);if(random()>.55)burst(p.cartHz*1.45,.013,.07,.095,2)}
 function ore(p){burst(p.impactHz*.63,.044,.10,0,1.15);tone(280,145,.015,.11)}
 function lift(p){burst(p.cartHz*.43,.032,.17,0,1.3);tone(100+random()*42,82,.014,.14)}
 function stop(){
  if(!playing&&!wind)return;
  playing=false;
  if(output&&ctx){try{output.gain.cancelScheduledValues(ctx.currentTime);output.gain.setTargetAtTime(0,ctx.currentTime,.018)}catch{}}
  if(wind){try{wind.stop(ctx.currentTime+.06)}catch{}wind=null;windGain=null;windFilter=null}
  lastDepth=-1;lastVolume=-1;lastImpact=null;lastTick=-Infinity;
 }
 function tick(now,{depth,enabled=true,volume:level=35,pose,cart:cartPose,lift:liftPose}={}){
  const a=getContext();
  if(!enabled||!level||!a||a.state!=='running'){stop();return}
  if(now-lastTick<55)return;lastTick=now;
  try{
   init(a);const p=mineSoundProfile4948(depth);
   if(!playing){playing=true;beginWind(p);lastDepth=-1;lastVolume=-1;nextNature=now+1200;nextDrip=now+2100;lastCart=lastLift=now}
   volume(clamp(level/100,0,1));setDepth(p,now);
   if(p.surface){if(now>=nextNature){bird();nextNature=now+3400+random()*5200}return}
   if(now>=nextDrip){drip(p);nextDrip=now+p.dripGap+random()*4300}
   const key=mineImpactKey4948(now,pose);
   if(key&&key!==lastImpact){lastImpact=key;impact(p)}
   if(cartPose?.visible&&cartPose.rolling&&now-lastCart>=420){lastCart=now;cart(p)}
   // Ore clinks only as the cargo actually changes, never on every frame.
   const cargo=cartPose?.visible&&Number.isInteger(cartPose.cargo)?cartPose.cargo:null;
   if(cargo!==null&&lastCargo!==null&&cargo!==lastCargo&&!cartPose.rolling)ore(p);
   lastCargo=cargo;
   const nearLift=liftPose&&Math.abs(liftPose.depth-p.depth)<.60;
   if(nearLift&&liftPose.moving&&now-lastLift>=500){lastLift=now;lift(p)}
   const gate=nearLift&&!liftPose.moving?liftPose.gate:null;
   if(gate!==null&&lastGate!==null&&gate!==lastGate&&(gate===4||gate===0))lift(p);
   lastGate=gate;
  }catch{stop()}
 }
 return {tick,stop};
}
