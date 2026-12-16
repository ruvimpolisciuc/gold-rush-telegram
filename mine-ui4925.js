import {avatarMarkup4926,createAvatar4926,mineMotion4926} from './mine-avatar4926.js?v=4927-release1';
import {mineSpec4925,miningLevel4925,miningXP4925,mineCents4925,dynamitePrice4925,blastReward4925,drawMine4925,drawRobot4925,drawMiningFX4925,drawMiningIcon4925,loadMineArt4926} from './mine4925.js?v=4927-release1';
const $=id=>document.getElementById(id), fmt=n=>Number(n).toLocaleString(window.en44?'en-US':'ru-RU',{maximumFractionDigits:2});
const tr=(ru,en)=>window.en44?en:ru;
const kindName=k=>({robot:tr('IIWII','IIWII'),depth:tr('Шахта','Mine'),pick:tr('Кирка','Pickaxe')}[k]);
function set(id,value){if($(id).textContent!==String(value))$(id).textContent=value}
function canvas(w=96,h=72){const c=document.createElement('canvas');c.width=w;c.height=h;c.setAttribute('aria-hidden','true');return c}
function text(tag,value){const e=document.createElement(tag);e.textContent=value;return e}
export function renderMineProfile4925(p){
 const block=document.createElement('article');block.className='mineProfile4925';
 if(!p.mining)return block;
 const m=p.mining,c=canvas(640,360),ctx=c.getContext('2d'),scene=document.createElement('div');scene.className='mineScene4925 mineProfileScene4926';
 ctx.scale(2,2);const repaint=()=>drawMine4925(ctx,m.depth);repaint();loadMineArt4926().then(()=>{if(scene.isConnected)repaint()});
 const avatar=createAvatar4926(m.robot,m.outfit,m.pick,false,m.appearance||'classic',m.shellColor);scene.append(c,avatar);
 block.append(text('h3',tr('Шахта IIWII','IIWII mine')),scene,text('p',mineSpec4925('depth',m.depth).name));
 const stats=document.createElement('div');stats.className='mineStats4925';
 for(const [label,value] of [[tr('Майнинг','Mining'),m.level],[tr('Глубина','Depth'),m.depth],['IIWII',m.robot],[tr('Кирка','Pickaxe'),m.pick],[tr('Добыча / сек','Income / sec'),fmt(m.centsPerSecond/100)]]){
   const d=document.createElement('div');d.append(text('small',label),text('b',value));stats.append(d)
 }
 block.append(stats);
 if(p.balance)block.append(text('h3',tr('Баланс','Balance')),text('p',fmt(p.balance.clicks)+' '+tr('кликов','clicks')+' · '+fmt(p.balance.rubies)+' '+tr('рубинов','rubies')+' · '+fmt(p.balance.koins)+' '+tr('коинов','koins')));
 return block
}
export function createMineUI4925({getState,getBalance,transact,notify,accountKey,skinAuto,still}){
 let kind='robot',selected=null,page=0,busy=false,key='',pending=null,catalogStamp='',previewStamp='',depthStamp=-1,frame=-Infinity,blast=-Infinity,superCombo=false,avatarStamp='';
 const root=$('mine4925'),catalog=$('mineCatalog4925'),bg=$('mineBg4925').getContext('2d'),fx=$('mineFx4925').getContext('2d');
 bg.scale(2,2);
 loadMineArt4926().then(()=>{depthStamp=-1;catalogStamp='';previewStamp='';if(root.closest('.page')?.classList.contains('active'))render()});
 function refreshPending(){
   const next='goldrush_mine4925_'+accountKey();if(next===key)return;
   key=next;pending=null;
   try{const v=JSON.parse(localStorage.getItem(key));if(v?.packet?.type==='mineAction4925'&&v.packet.requestId&&Date.now()-v.at<47*3600000)pending=v.packet;else localStorage.removeItem(key)}catch{}
 }
 function save(packet){pending=packet;try{packet?localStorage.setItem(key,JSON.stringify({at:Date.now(),packet})):localStorage.removeItem(key)}catch{}}
 function choose(k){kind=k;selected=null;page=0;catalogStamp='';render()}
 for(const b of root.querySelectorAll('[data-mine-tab]'))b.onclick=()=>choose(b.dataset.mineTab);
 $('mineRobotHot4925').onclick=()=>{choose('robot');$('mineUpgrade4925').scrollIntoView({block:'nearest'})};
 $('mineCatalogToggle4925').onclick=()=>{catalog.hidden=!catalog.hidden;$('mineCatalogToggle4925').setAttribute('aria-expanded',String(!catalog.hidden));render()};
 $('minePrev4925').onclick=()=>{page=Math.max(0,page-1);render()};
 $('mineNext4925').onclick=()=>{page=Math.min(9,page+1);render()};
 $('mineInfo4925').onclick=()=>$('mineHelp4925').showModal();
 async function action(details,retry=false){
   refreshPending();const s=getState(),m=s.mine4925;
   if(!m||busy||(!retry&&pending)||(retry&&!pending))return;
   busy=true;set('mineStatus4925',tr('Сохраняю…','Saving…'));
   const packet=retry?pending:{type:'mineAction4925',...details,revision:m.revision,resetEpoch4918:s.resetEpoch4918||0,requestId:crypto.randomUUID()};
   if(!retry)save(packet);render();
   try{
     const result=await transact(packet);save(null);
     if(result?.kind==='blast'){
       blast=performance.now();superCombo=result.superCombo;
       set('mineStatus4925',(superCombo?'SUPER COMBO! ':tr('Взрыв! ','Blast! '))+'+'+fmt(result.cents/100)+' '+tr('кликов','clicks'));
     }else{selected=null;set('mineStatus4925',tr('Улучшение сохранено','Upgrade saved'))}
   }catch(e){
     if(e.status>=400&&e.status<500&&e.status!==401&&e.status!==429)save(null);
     set('mineStatus4925',pending?tr('Проверь предыдущую операцию.','Check previous operation.'):e.message);
     notify(e);
   }finally{busy=false;render()}
 }
 $('mineBuy4925').onclick=()=>{const m=getState().mine4925;if(m){const level=m[kind]+1;action({kind,level,price:mineSpec4925(kind,level).cost})}};
 for(const n of [1,5])$('mineDynamite'+n+'4925').onclick=()=>{const m=getState().mine4925;if(m)action({kind:'dynamite',count:n,price:dynamitePrice4925(m)})};
 $('mineBlast4925').onclick=()=>action({kind:'blast'});
 $('mineRetry4925').onclick=()=>action(null,true);
 function render(){
   refreshPending();const s=getState(),m=s.mine4925;
   $('mineLoading4925').hidden=Boolean(m);$('mineContent4925').hidden=!m;
   if(!m)return;
   const lvl=miningLevel4925(s),rate=mineCents4925(m,skinAuto(s)),balance=getBalance(),locked=busy||!!pending;
   if(depthStamp!==m.depth){depthStamp=m.depth;drawMine4925(bg,m.depth);frame=-Infinity}
   const avStamp=JSON.stringify([m.robot,m.pick,s.outfit,s.appearance4927,s.shellColor]);if(avatarStamp!==avStamp){avatarStamp=avStamp;$('mineAvatar4926').innerHTML=avatarMarkup4926(m.robot,s.outfit,m.pick,{work:true,appearance:s.appearance4927||'classic',shellColor:s.shellColor})}
   set('mineRegion4925',mineSpec4925('depth',m.depth).name);set('mineDepth4925',m.depth+' / 100');
   set('mineRank4925',lvl+' / 100');set('mineIncome4925','+'+fmt(rate/100));set('mineRobot4925',m.robot+' / 100');
   set('minePick4925',m.pick+' / 100');set('mineXP4925',lvl===100?'MAX':fmt(s.xp||0)+' / '+fmt(miningXP4925(lvl+1))+' XP');
   $('mineXPBar4925').value=lvl===100?100:Math.min(100,100*((s.xp||0)-miningXP4925(lvl))/(miningXP4925(lvl+1)-miningXP4925(lvl)));
   for(const b of root.querySelectorAll('[data-mine-tab]'))b.setAttribute('aria-pressed',String(b.dataset.mineTab===kind));
   const next=m[kind]+1,shown=selected??Math.min(100,next),spec=mineSpec4925(kind,shown),unlocked=shown<=m[kind],isNext=shown===next;
   const blocked=kind==='depth'&&shown>lvl;
   set('minePreviewName4925',spec.name);set('minePreviewLevel4925',kindName(kind)+' · '+tr('Уровень','Level')+' '+shown);
   set('minePreviewBonus4925',kind==='depth'?tr('+0,10 клика/с за ступень','+0.10 clicks/sec per stage'):kind==='robot'?tr('+0,02 клика/с за ступень · облик уровня','+0.02 clicks/sec per stage · level appearance'):'+'+shown+'% '+tr('к добыче','mining income'));
   const stamp=kind+':'+shown;if(previewStamp!==stamp){previewStamp=stamp;const preview=$('minePreview4925'),avatar=$('minePreviewAvatar4926');avatar.hidden=kind!=='robot';preview.hidden=kind==='robot';if(kind==='robot')avatar.innerHTML=avatarMarkup4926(shown,{},0);else drawMiningIcon4925(preview.getContext('2d'),kind,shown)}
   const buy=$('mineBuy4925');buy.disabled=locked||unlocked||!isNext||blocked||balance<spec.cost;
   buy.textContent=unlocked?tr('Открыто','Unlocked'):!isNext?tr('Сначала предыдущая ступень','Complete previous stage'):blocked?tr('Майнинг: нужен уровень ','Mining level required: ')+shown:tr('Улучшить · ','Upgrade · ')+fmt(spec.cost)+' '+tr('кликов','clicks');
   set('mineRequirement4925',!unlocked&&isNext&&!blocked&&balance<spec.cost?tr('Не хватает ','Need ')+fmt(spec.cost-balance)+' '+tr('кликов','clicks'):'');
   $('mineRetry4925').hidden=!pending;$('mineRetry4925').disabled=busy;
   if(!catalog.hidden){
     const cs=[kind,page,m[kind],lvl,selected,window.en44].join(':');
     if(cs!==catalogStamp){
       catalogStamp=cs;const grid=$('mineCatalogGrid4925');grid.replaceChildren();
       for(let i=page*10+1;i<=page*10+10;i++){
         const a=mineSpec4925(kind,i),b=document.createElement('button'),c=canvas(kind==='depth'?128:90,72);
         b.type='button';b.className='mineCard4925';b.style.setProperty('--mineAccent',a.accent);b.dataset.owned=String(i<=m[kind]);b.setAttribute('aria-pressed',String(i===shown));if(kind!=='robot')drawMiningIcon4925(c.getContext('2d'),kind,i);
         b.append(kind==='robot'?createAvatar4926(i,{},0):c,text('b',i+' · '+a.name),text('small',i<=m[kind]?tr('Открыто','Unlocked'):fmt(a.cost)+' '+tr('кликов','clicks')));b.onclick=()=>{selected=i;render();$('mineUpgrade4925').scrollIntoView({block:'nearest'})};grid.append(b)
       }
     }
     set('mineCatalogPage4925',(page*10+1)+'–'+(page*10+10)+' / 100');$('minePrev4925').disabled=!page;$('mineNext4925').disabled=page===9;
   }
   const price=dynamitePrice4925(m),reward=blastReward4925(m,skinAuto(s));set('mineCharges4925',m.dynamite+' / 50');set('mineCombo4925',m.charge+' / 100');$('mineComboBar4925').value=m.charge;
   for(const n of [1,5]){const b=$('mineDynamite'+n+'4925');b.disabled=locked||m.dynamite+n>50||balance<price*n;b.textContent=tr('Купить ','Buy ')+'×'+n+' · '+fmt(price*n)}
   $('mineBlast4925').disabled=locked||!m.dynamite;
   $('mineBlast4925').textContent=(reward.superCombo?'SUPER COMBO · ':tr('Взорвать · ','Blast · '))+'+'+fmt(reward.cents/100);
 }
 function tick(now){
  const m=getState().mine4925;if(!m||now-frame<(still()?1000:65))return;frame=now;fx.clearRect(0,0,320,180);
  const avatar=$('mineAvatar4926').firstElementChild,hot=$('mineRobotHot4925');if(!avatar)return;
  const move=still()?{mode:'mine',x:59,mood:'idle'}:mineMotion4926(now,m.robot,now-blast);
  hot.style.left=move.x+'%'; avatar.dataset.motion=move.mode;avatar.dataset.mood=move.mood;avatar.dataset.mining=move.mode==='mine'?'on':'off';avatar.dataset.moving=move.mode==='walk'?'walk':'no';
  if(!still()&&(move.mode==='mine'||move.mode==='blast'))drawMiningFX4925(fx,now,m.depth,now-blast,superCombo);
 }
 return {render,tick}
}
