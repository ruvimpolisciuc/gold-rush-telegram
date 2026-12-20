import {oreRate4970,orePaused4970,orePetBonus4970} from './ore-economy4970.js?v=4970-release1';
import {industryTier} from './industry4968.js?v=4968-release1';
import {createElfCanvas4950,paintElfCanvas4950,loadElfArt4950,drawElf4950,elfFrame4951} from './elf4950.js?v=4956-ground1';
import {mineGroundY4956,mineFloorRatio4956} from './mine-motion4949.js?v=4956-ground1';
import {focusPanorama4947,subscribePanorama4947} from './mine-art4948.js?v=4948-release1';
import {createMineExplorer4946} from './mine-explorer4946.js?v=4970-forward1';
import {equippedPet4935,pets4935,petRateMilli4935,petRateText4936,ownsPet4935} from './pets4935.js?v=4936-release1';
import {createMineLife4930,hasMineDog4930,pickHasParticles4933} from './mine-life4930.js?v=4957-pets1';
import {mineMotion4929} from './mine-avatar4926.js?v=4961-cardbalance1';
import {clickPower,levelInfo} from './rules.js?v=4961-cardbalance1';
import {mineSpec4925,miningLevel4925,miningXP4925,mineCents4925,drawMine4925,drawMiningIcon4925,loadMineArt4926} from './mine4925.js?v=4961-cardbalance1';
const $=id=>document.getElementById(id);
const formatters4940=Object.fromEntries(['en-US','ru-RU'].map(lang=>[lang,[2,4].map(maximumFractionDigits=>new Intl.NumberFormat(lang,{maximumFractionDigits}))]));
const fmt=n=>formatters4940[window.en44?'en-US':'ru-RU'][0].format(n);
const fmtRate=n=>formatters4940[window.en44?'en-US':'ru-RU'][1].format(n);
const tr=(ru,en)=>window.en44?en:ru;
const kindName=k=>({robot:'Улучшение автодобычи',depth:'Улучшение шахты',pick:'Улучшение кирки'}[k]);
export const mineJumpTargets4930=Object.freeze({depth:'mine-card-depth',robot:'mine-card-robot',pick:'mine-card-pick'});
function setText(el,value){if(el.textContent!==String(value))el.textContent=value}
function set(id,value){setText($(id),value)}
function canvas(w=96,h=72){const c=document.createElement('canvas');c.width=w;c.height=h;c.setAttribute('aria-hidden','true');return c}
function text(tag,value){const e=document.createElement(tag);e.textContent=value;return e}
// At most one profile scene is alive, and it shares the active mine choreography.
let activeProfile4956=null;
export function stopMineProfile4956(){
 if(activeProfile4956){activeProfile4956.destroy();activeProfile4956=null;}
}
export function tickMineProfile4956(now,still=false){activeProfile4956?.paint(now,still);}
export function renderMineProfile4925(p){
 stopMineProfile4956();
 const block=document.createElement('article');block.className='mineProfile4925';
 if(!p.mining)return block;
 const m=p.mining,c=canvas(640,360),ctx=c.getContext('2d'),scene=document.createElement('div');scene.className='mineScene4925 mineProfileScene4926';
 const lifeCanvas=canvas(320,180),actor=canvas(640,360),ac=actor.getContext('2d');
 c.className='mineProfileBackground4956';lifeCanvas.className='mineLife4930';actor.className='mineProfileActor4956';
 // The full-size background and every moving object use the same world ratio and floor.
 scene.style.backgroundPosition=(m.depth%11*10)+'% '+(Math.floor(m.depth/11)/9*100)+'%';
 ctx.setTransform(2,0,0,2,0,0);ac.setTransform(2,0,0,2,0,0);
 scene.append(c,lifeCanvas,actor);
 const life=createMineLife4930(lifeCanvas,140/180);
 const pet=m.pet===undefined?(hasMineDog4930(m.depth)?'starter':null):m.pet;
 const petKey=pet&&pets4935[pet]?pet:null;
 let disposed=false,last=-Infinity,visibleAt=-Infinity,onscreen=true,stamp='';
 const repaint=()=>{if(!disposed){const drawn=drawMine4925(ctx,m.depth);c.hidden=!drawn;}};
 const unsubscribe=subscribePanorama4947(group=>{if(group===-1||group===Math.floor(m.depth/10))repaint()});
 focusPanorama4947(m.depth);repaint();
 loadMineArt4926().then(repaint);
 const paint=(now,still=false,force=false)=>{
   if(disposed||(!force&&!scene.isConnected))return;
   if(!force&&now-visibleAt>=500){visibleAt=now;const r=scene.getBoundingClientRect();onscreen=r.bottom>0&&r.top<window.innerHeight;}
   if(!force&&(!onscreen||now-last<(still?1000:33)))return;last=now;
   const pose=mineMotion4929(now,still,m.depth),x=Math.round(pose.x*320),y=mineGroundY4956(m.depth);
   life.paint(now,m,pose.x,pose,still,mineSpec4925('depth',m.depth).hue,mineSpec4925('pick',m.pick).hue,petKey);
   const key=[x,pose.dir,pose.mode,elfFrame4951(pose),pose.dust&&m.pick>=61?Math.floor(now/80):0].join(':');
   if(!force&&key===stamp)return;
   ac.clearRect(0,0,320,180);ac.imageSmoothingEnabled=false;
   ac.fillStyle='#17101855';ac.beginPath();ac.ellipse(x,y-1,12,2,0,0,Math.PI*2);ac.fill();
   if(drawElf4950(ac,m.robot,m.pick,x,y,.69,pose,still?0:now))stamp=key;
 };
 activeProfile4956={paint,destroy(){disposed=true;unsubscribe();life.destroy();}};
 paint(0,true,true);
 loadElfArt4950().then(ok=>{if(ok&&!disposed){stamp='';paint(0,true,true)}});
 block.append(text('h3',tr('Шахта','Mine')),scene,text('p',mineSpec4925('depth',m.depth).name));
 const stats=document.createElement('div');stats.className='mineStats4925';
 for(const [label,value] of [[tr('Майнинг','Mining'),m.level],[tr('Глубина','Depth'),m.depth],[tr('Автодобыча','Auto mining'),m.robot],[tr('Кирка','Pickaxe'),m.pick],[m.orePerMinute!=null?tr('Руда / мин','Ore / min'):tr('Добыча / сек','Income / sec'),fmtRate(m.orePerMinute??m.centsPerSecond/100)]]){
   const d=document.createElement('div');d.append(text('small',label),text('b',value));stats.append(d)
 }
 block.append(stats);if(petKey)block.append(text('p',tr('Питомец','Pet')+' · '+tr(pets4935[pet].name,pets4935[pet].nameEn)));
 if(p.balance)block.append(text('h3',tr('Баланс','Balance')),text('p',fmt(p.balance.clicks)+' '+tr('токинов','tokens')+' · '+fmt(p.balance.rubies)+' '+tr('рубинов','rubies')+' · '+fmt(p.balance.koins)+' '+tr('коинов','koins')));
 return block
}
export function createMineUI4925({getState,getProgress=()=>levelInfo(getState()),getBalance,transact,notify,accountKey,skinAuto,oreBonus=()=>0,still}){
 let busy=false,key='',pending=null,depthStamp=-1,avatarStamp='',frame=-Infinity,sceneVisible=true,pickVisible=true,lastPickFrame=-1;
 const root=$('mine4925'),bg=$('mineBg4925').getContext('2d'),cards=$('mineCards4928'),kinds=['robot','depth','pick'];
 bg.scale(2,2);const life=createMineLife4930($('mineLife4930'),140/180);
 let browseLoad=0,artFocus=-1;
 const explorer=createMineExplorer4946({viewport:$('mineViewport4946'),active:$('mineActiveFloor4946'),up:$('mineUp4946'),down:$('mineDown4946'),back:$('mineBack4946'),readout:$('mineBrowseStatus4946'),draw:drawMine4925,still,forwardOnly:true,changed:depth=>{
   const spec=mineSpec4925('depth',depth);set('mineRegion4925',tr(spec.name,spec.nameEn));set('mineDepth4925',depth+' / 100');
   set('minePictureDepth4947',depth+' / 100');
   clearTimeout(browseLoad);browseLoad=setTimeout(()=>focusPanorama4947(depth),150);
   frame=-Infinity;
 }});

 const views={};
 for(const kind of kinds){
   const card=document.createElement('article');card.className='minePanel4925 upgrade4928';card.id=mineJumpTargets4930[kind];card.tabIndex=-1;
   const title=text('h3',kindName(kind)),level=text('small',''),head=document.createElement('header');head.append(title,level);
   const visual=document.createElement('div');visual.className='minePreviewVisual4926';const preview=canvas(320,180);visual.append(preview);
   const copy=document.createElement('div'),name=text('b',''),bonus=text('p','');copy.append(name,bonus);
   const row=document.createElement('div');row.className='minePreviewRow4925';row.append(visual,copy);
   const buy=document.createElement('button');buy.className='mineGold4925';buy.type='button';const req=text('small','');req.className='mineReq4928';
   card.append(head,row,buy,req);cards.append(card);views[kind]={card,level,visual,preview,name,bonus,buy,req,stamp:-1};
   buy.onclick=()=>{const m=getState().mine4925;if(m&&m[kind]<100){const level=m[kind]+1;action({kind,level,price:mineSpec4925(kind,level).cost})}};
 }
 if(typeof IntersectionObserver!=='undefined'){
  const scene=$('mineExplorer4946');
  const observer=new IntersectionObserver(entries=>{for(const e of entries){
   if(e.target===scene){sceneVisible=e.isIntersecting;if(sceneVisible){frame=-Infinity;life.resize()}}
   else {pickVisible=e.isIntersecting;if(pickVisible)lastPickFrame=-1}
  }},{rootMargin:'80px 0px'});
  observer.observe(scene);observer.observe(views.pick.card);
 }
 const redrawArt=()=>{explorer.invalidate();depthStamp=-1;views.depth.stamp=-1;if(root.closest('.page')?.classList.contains('active'))render()};
 subscribePanorama4947(group=>{const n=getState().mine4925?.depth||0;if(group===-1||[n,n+1,explorer.selected()-1,explorer.selected(),explorer.selected()+1].some(d=>Math.floor(d/10)===group))redrawArt()});loadMineArt4926().then(redrawArt);
 loadElfArt4950().then(ok=>{if(ok){views.pick.stamp=-1;views.robot.stamp=-1;avatarStamp='';if(root.closest('.page')?.classList.contains('active'))render()}});
 function refreshPending(){
   const next='goldrush_mine4925_'+accountKey();if(next===key)return;key=next;pending=null;
   try{const v=JSON.parse(localStorage.getItem(key));if(v?.packet?.type==='mineAction4925'&&kinds.includes(v.packet.kind)&&v.packet.requestId&&Date.now()-v.at<47*3600000)pending=v.packet;else localStorage.removeItem(key)}catch{}
 }
 function save(packet){pending=packet;try{packet?localStorage.setItem(key,JSON.stringify({at:Date.now(),packet})):localStorage.removeItem(key)}catch{}}
 function jump(kind){
  const target=views[kind]?.card;if(!target)return;
  target.focus({preventScroll:true});target.scrollIntoView({block:'center',behavior:still()?'instant':'smooth'});
 }
 for(const b of root.querySelectorAll('button[data-mine-jump]'))b.onclick=()=>jump(b.dataset.mineJump);
 $('mineRobotHot4925').onclick=()=>jump('robot');
 $('mineInfo4925').onclick=()=>$('mineHelp4925').showModal();
 async function action(details,retry=false){
   refreshPending();const s=getState(),m=s.mine4925;if(!m||busy||(!retry&&pending)||(retry&&!pending))return;
   busy=true;set('mineStatus4925',tr('Сохраняю…','Saving…'));
   const packet=retry?pending:{type:'mineAction4925',...details,revision:m.revision,resetEpoch4918:s.resetEpoch4918||0,requestId:crypto.randomUUID()};
   if(!retry)save(packet);render();
   try{await transact(packet);save(null);set('mineStatus4925',tr('Улучшение сохранено','Upgrade saved'))}
   catch(e){if(e.status>=400&&e.status<500&&e.status!==401&&e.status!==429)save(null);set('mineStatus4925',pending?tr('Проверь предыдущую операцию.','Check previous operation.'):e.message);notify(e)}
   finally{busy=false;render()}
 }
 $('mineRetry4925').onclick=()=>action(null,true);
 function render(){
   refreshPending();const s=getState(),m=s.mine4925;
   $('mineLoading4925').hidden=Boolean(m);$('mineContent4925').hidden=!m;if(!m)return;
   const info=getProgress(),lvl=info.level,isOre=!!s.oreEconomy4970&&!!s.industry4968,oreRate=other=>oreRate4970(s.industry4968,other,oreBonus(s),petRateMilli4935(s))*60,rate=isOre?oreRate(m):mineCents4925(m,skinAuto(s),clickPower(s)),balance=getBalance(),locked=busy||!!pending;
   if(artFocus!==m.depth){artFocus=m.depth;focusPanorama4947(m.depth)}
   explorer.setDepth(m.depth,accountKey());
   if(depthStamp!==m.depth){depthStamp=m.depth;drawMine4925(bg,m.depth);$('mineRobotHot4925').style.bottom=(100-mineFloorRatio4956(m.depth)*100)+'%';frame=-Infinity}
   const avStamp=m.robot+':'+m.pick;if(avatarStamp!==avStamp){avatarStamp=avStamp;$('mineAvatar4926').replaceChildren(createElfCanvas4950(m.robot,m.pick))}
   set('mineStatDepth4930',m.depth+' / 100');set('mineRank4925',lvl+' / 100');set('mineIncome4925',isOre?(orePaused4970(s.industry4968,m)?tr('Пауза','Paused'):fmtRate(rate)+tr(' руды/мин',' ore/min')):'+'+fmtRate(rate/100)+tr(' токина/с',' tokens/s'));set('mineRobot4925',m.robot+' / 100');set('minePick4925',m.pick+' / 100');
   const pet=equippedPet4935(s);set('minePet4935',pet?tr(pets4935[pet].name,pets4935[pet].nameEn)+' · +'+(isOre?fmtRate(orePetBonus4970(petRateMilli4935(s)))+tr('% к добыче руды','% ore speed'):petRateText4936(petRateMilli4935(s),window.en44?'en-US':'ru-RU')+tr(' токина/с',' tokens/s')):tr('Выбрать питомца','Choose a pet'));
   set('mineXP4925',lvl===100?tr('Максимум','Maximum'):fmt(info.remain)+' / '+fmt(info.need)+' XP');
   $('mineXPBar4925').value=lvl===100?100:Math.min(100,100*info.remain/info.need);
   for(const kind of kinds){
    const v=views[kind],n=m[kind],next=Math.min(100,n+1),spec=mineSpec4925(kind,next),max=n===100,blocked=kind==='depth'&&next>lvl;
    setText(v.level,n+' / 100'+(max?'':' → '+next));setText(v.name,tr(spec.name,spec.nameEn));
    const after=isOre?oreRate({...m,[kind]:next}):mineCents4925({...m,[kind]:next},skinAuto(s),clickPower(s)),difference=Math.max(0,after-rate);
    const benefit=kind==='robot'?tr('Новая экипировка','New equipment'):kind==='depth'?(next===1&&!ownsPet4935(s,'starter')?tr('Новая деталь шахты и собака','New mine detail and dog'):tr('Новая деталь шахты','New mine detail')):tr('Новая кирка','New pickaxe');
    setText(v.bonus,max?tr('Максимальный уровень','Maximum level'):benefit+' · '+(isOre&&kind==='depth'&&industryTier(next)>industryTier(n)?tr('Более ценная руда','More valuable ore'):difference>0?'+'+fmtRate(isOre?difference:difference/100)+(isOre?tr(' руды/мин',' ore/min'):tr(' токина/с',' tokens/s')):tr('Добыча растёт постепенно','Income grows gradually')));
    if(v.stamp!==next||(kind==='robot'&&v.pick!==m.pick)){v.stamp=next;v.pick=m.pick;v.visual.replaceChildren();if(kind==='robot')v.visual.append(createElfCanvas4950(next,m.pick));else {v.visual.append(v.preview);drawMiningIcon4925(v.preview.getContext('2d'),kind,next)}}
    v.buy.disabled=locked||max||blocked||balance<spec.cost;
    setText(v.buy,max?tr('Максимальный уровень','Maximum level'):tr('Улучшить · ','Upgrade · ')+fmt(spec.cost)+' '+tr('токинов','tokens'));
    setText(v.req,max?'':blocked?tr('Нужен уровень майнинга ','Mining level required: ')+next:balance<spec.cost?tr('Не хватает ','Need ')+fmt(spec.cost-balance)+' '+tr('токинов','tokens'):'');
   }
   $('mineRetry4925').hidden=!pending;$('mineRetry4925').disabled=busy;
 }
 function tick(now){
  const m=getState().mine4925;if(!m||now-frame<(still()?1000:30))return;frame=now;
  if(sceneVisible)explorer.paintLift(now,still());
  if(sceneVisible&&Math.abs(explorer.selected()-m.depth)<=1){const avatar=$('mineAvatar4926').firstElementChild,hot=$('mineRobotHot4925');
   if(avatar){const pose=mineMotion4929(now,still()||!!(getState().oreEconomy4970&&orePaused4970(getState().industry4968,m)),m.depth),left=pose.x*100+'%';if(hot.style.left!==left)hot.style.left=left;paintElfCanvas4950(avatar,m.robot,m.pick,pose,still()?0:now);life.paint(now,m,pose.x,pose,still(),mineSpec4925('depth',m.depth).hue,mineSpec4925('pick',m.pick).hue,equippedPet4935(getState()));}}
  if(pickVisible&&!still()&&pickHasParticles4933(views.pick.stamp)&&Math.floor(now/120)!==lastPickFrame){lastPickFrame=Math.floor(now/120);const v=views.pick;drawMiningIcon4925(v.preview.getContext('2d'),'pick',v.stamp,now);}
 }
 return {render,tick,refreshExplorer:explorer.refresh,soundState:()=>({visible:sceneVisible,depth:explorer.selected()})}
}
