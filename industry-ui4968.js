import {INDUSTRY_TIERS,INDUSTRY_MAX,industryTier,industryActiveTier,industryCapacity,industryDurability,industryUsed,industryWear,industryHardness,industryRefined,industryBagCost,industryToolCost,industryContractReward,industryModes} from './industry4968.js?v=4968-release1';
const tr=(ru,en)=>window.en44?en:ru;
const button=(kind,label,disabled=false,extra='')=>'<button type="button" data-industry="'+kind+'" '+extra+(disabled?' disabled':'')+'>'+label+'</button>';
const oreIcon=color=>'<i class="ore4968" aria-hidden="true" style="--ore:'+color+'"></i>';

// Rules are generated from the same tier and reward tables as the workshop.
function industryHelpMarkup4969(){
 const block=(title,copy)=>'<section><h3>'+title+'</h3>'+copy+'</section>';
 const p=copy=>'<p>'+copy+'</p>';
 const tiers=INDUSTRY_TIERS.map((t,i)=>'<div class="industryHelpTier4969"><b>'+ (i===0?'0–20':t.min+'–'+((i+1)*20))+'</b><span>'+tr(t.ru,t.en)+'</span><small>'+tr('Заказ: ','Order: ')+industryContractReward(i)+tr(' токинов',' tokens')+'</small></div>').join('');
 return '<header><h2 id="industryHelpTitle4969">'+tr('Правила мастерской','Workshop rules')+'</h2></header>'+
 p(tr('Мастерская — отдельная система развития шахты. Руда добывается автоматически и при подтверждённых нажатиях. Офлайн-добыча работает до 24 часов. Старый доход токинов не ограничивается рюкзаком или прочностью кирки.','The workshop is a separate mining progression system. Ore is mined automatically and by verified taps. Offline mining lasts up to 24 hours. Existing token income is not limited by bag capacity or pick durability.'))+
 block(tr('Глубина и материалы','Depth and materials'),tiers+p(tr('Чем глубже зона, тем твёрже порода. Можно выбрать любую открытую зону; при смене зоны незавершённая добыча одной единицы руды сбрасывается.','Deeper zones have harder rock. You can choose any unlocked zone; switching zones resets progress toward the next ore.')))+
 block(tr('Рюкзак','Bag'),p(tr('В начале — 40 единиц руды. Каждое улучшение добавляет 20 мест, максимум — 240. Когда рюкзак заполнен, добыча руды приостанавливается. Переработка и ремонт освобождают место.','Start with 40 ore slots. Each upgrade adds 20, up to 240. Ore mining pauses when the bag is full. Processing and repair free space.')))+
 block(tr('Кирка и ремонт','Pick and repair'),p(tr('Начальная прочность — 100. Глубокие породы расходуют 1–3 единицы прочности за руду. Ремонт за 4 единицы любой руды полностью восстанавливает кирку. Если кирка изношена и материалов меньше 4, доступен аварийный ремонт до четверти прочности.','Initial durability is 100. Deeper rock uses 1–3 durability per ore. Repair using 4 units of any ore fully restores the pick. If it is worn out and you have fewer than 4 ore, emergency repair restores one quarter.')))+
 block(tr('Переработка и крафт','Processing and crafting'),p(tr('Переработай по 2 единицы обоих материалов одной зоны, чтобы получить 1 обработанный материал. Улучшение рюкзака стоит 2, 4, 6 и далее; набор инструмента — 3, 5, 7 и далее. Оба улучшаются до 10 уровня. Набор добавляет 20 прочности за уровень и ускоряет добычу. За каждые 3 уровня обоих улучшений действует множитель комплекта ×2, ×3 или ×4.','Process 2 units of each ore from one zone to get 1 processed material. Bag upgrades cost 2, 4, 6 and so on; tool kit upgrades cost 3, 5, 7 and so on. Both cap at level 10. The tool kit adds 20 durability per level and increases mining speed. Every 3 levels of both upgrades adds a set multiplier of ×2, ×3 or ×4.')))+
 block(tr('Специализация','Specialization'),p(tr('Баланс — одинаковый базовый множитель обоих способов добычи руды. Ручная или автоматическая специализация увеличивает выбранный способ на 50%, но уменьшает второй на 50%. На токины специализация не влияет.','Balanced uses the same base multiplier for both ore mining methods. Manual or auto specialization increases the chosen method by 50% and decreases the other by 50%. Token income is unaffected.')))+
 block(tr('Заказы и тайники','Orders and caches'),p(tr('Заказ расходует 3 обработанных материала одной зоны и награждает токинами по таблице выше. Каждая добытая единица руды даёт 4% шанс найти тайник: один обработанный материал и отметку коллекции этой зоны. Всего 5 зон коллекции.','An order consumes 3 processed materials of one zone and grants the tokens listed above. Each mined ore has a 4% chance to find a cache: one processed material and a collection mark for that zone. There are five collection zones.')));
}

export function createIndustryUI4968({getState,accountKey,transact,notify}){
 const root=document.getElementById('industry4968'),body=document.getElementById('industryBody4968'),summary=document.getElementById('industrySummary4968'),status=document.getElementById('industryStatus4968');
 const info=document.getElementById('industryInfo4969'),help=document.getElementById('industryHelp4969'),helpContent=document.getElementById('industryHelpContent4969'),helpClose=document.getElementById('industryHelpClose4969');
 info?.addEventListener('click',e=>{
  e.preventDefault();e.stopPropagation();if(!help||!helpContent||!helpClose)return;
  helpContent.innerHTML=industryHelpMarkup4969();
  helpClose.textContent=tr('Закрыть','Close');
  if(!help.open)help.showModal();
  help.scrollTop=0;
 });
 helpClose?.addEventListener('click',()=>help?.close());
 let busy=false,pending=null,key='',stamp='';
 function refreshPending(){
   const next='goldrush_industry4968_'+accountKey();if(key===next)return;key=next;pending=null;stamp='';
   try{const v=JSON.parse(localStorage.getItem(key));if(v?.packet?.type==='industryAction4968'&&v.packet.requestId&&Date.now()-v.at<47*3600000)pending=v.packet;else localStorage.removeItem(key)}catch{}
 }
 function save(packet){pending=packet;try{packet?localStorage.setItem(key,JSON.stringify({at:Date.now(),packet})):localStorage.removeItem(key)}catch{}}
 function render(){
  refreshPending();const s=getState(),m=s.mine4925,w=s.industry4968;root.hidden=!m||!w;if(root.hidden)return;
  const deepest=industryTier(m.depth),tier=industryActiveTier(w,m),cap=industryCapacity(w),used=industryUsed(w),maxWear=industryDurability(w),refined=industryRefined(w),locked=busy||!!pending;
  const next=JSON.stringify([w,m.depth,locked,busy,!!pending,window.en44]);if(stamp===next)return;stamp=next;
  summary.textContent=tr('Рюкзак ','Bag ')+used+' / '+cap;
  info?.setAttribute('aria-label',tr('Правила мастерской','Workshop rules'));
  const bar=(label,val,max)=>'<div class="industryMeter4968"><span>'+label+'</span><b>'+val+' / '+max+'</b><progress max="'+max+'" value="'+val+'"></progress></div>';
  const current=INDUSTRY_TIERS[tier],blocked=used>=cap?tr('Рюкзак заполнен. Переработай руду.','Bag full. Process ore.'):w.wear<industryWear(tier)?tr('Кирка изношена. Руда не добывается.','Pick worn out. Ore mining paused.'):'';
  const modeNames={balanced:tr('Баланс','Balanced'),manual:tr('Ручная','Manual'),auto:tr('Авто','Auto')};
  const modeTips=tr('Специализация меняет скорость добычи руды, но не токинов.','Specialization changes ore speed, not token income.');
  const rows=INDUSTRY_TIERS.map((t,i)=>{
   const a=w.raw[i*2],b=w.raw[i*2+1],r=w.refined[i];
   if(i>deepest&&!a&&!b&&!r)return '';
   const names=tr(t.ore,t.oreEn);
   return '<article class="industryTier4968">'+button('sector',i===tier?tr('Текущая зона','Current zone'):tr('Добывать здесь','Mine here'),locked||i===tier||i>deepest,'data-tier="'+(i===deepest?-1:i)+'" aria-pressed="'+(i===tier)+'"')+'<div class="industryOreRow4968"><span>'+oreIcon(t.colors[0])+names[0]+' <b>'+a+'</b></span><span>'+oreIcon(t.colors[1])+names[1]+' <b>'+b+'</b></span></div>'+
   '<div class="industryRefined4968"><span>'+tr(t.refined,t.refinedEn)+'</span><b>'+r+'</b></div><div class="industryActions4968">'+
   button('smelt',tr('Переработать 2 + 2','Process 2 + 2'),locked||a<2||b<2||r>=9999,'data-tier="'+i+'"')+
   button('contract',tr('Заказ: 3 → ','Order: 3 → ')+industryContractReward(i)+tr(' ток.',' tokens'),locked||r<3,'data-tier="'+i+'"')+'</div></article>';
  }).join('');
  const kit=1+Math.floor(Math.min(w.bag,w.tool)/3);
  body.innerHTML='<div class="industryMeters4968"><b>'+tr(current.ru,current.en)+'</b>'+bar(tr('Рюкзак','Bag'),used,cap)+bar(tr('Прочность кирки','Pick durability'),w.wear,maxWear)+bar(tr('Добыча руды','Ore progress'),Math.min(w.work,industryHardness(tier)),industryHardness(tier))+
    (blocked?'<p class="industryWarning4968">'+blocked+'</p>':'')+
    button('repair',used>=4?tr('Ремонт · 4 руды','Repair · 4 ore'):tr('Аварийный ремонт','Emergency repair'),locked||w.wear===maxWear||(used<4&&w.wear>=industryWear(tier)))+'</div>'+
    '<div class="industryMode4968"><b>'+tr('Специализация','Specialization')+'</b><div>'+industryModes.map(mode=>button('mode',modeNames[mode],locked||w.mode===mode,'data-mode="'+mode+'" aria-pressed="'+(w.mode===mode)+'"')).join('')+'</div><small>'+modeTips+'</small></div>'+
    '<div class="industryTierList4968">'+rows+'</div>'+
    '<div class="industryKit4968"><div><b>'+tr('Рюкзак','Bag')+' · '+w.bag+'/'+INDUSTRY_MAX+'</b>'+button('bag',tr('Улучшить · ','Upgrade · ')+industryBagCost(w),locked||w.bag>=INDUSTRY_MAX||refined<industryBagCost(w))+'</div>'+
    '<div><b>'+tr('Набор инструментов','Tool kit')+' · '+w.tool+'/'+INDUSTRY_MAX+'</b>'+button('tool',tr('Создать · ','Craft · ')+industryToolCost(w),locked||w.tool>=INDUSTRY_MAX||refined<industryToolCost(w))+'</div>'+
    '<small>'+tr('Обработанные материалы: ','Processed materials: ')+refined+' · '+tr('Комплект ×','Set ×')+kit+'</small></div>'+
    '<div class="industryDiscover4968"><b>'+tr('Тайники','Caches')+' · '+w.finds+'</b><span>'+tr('Подземные коллекции','Underground collections')+' '+w.discoveries.filter(Boolean).length+'/5 · '+tr('Заказы','Orders')+' '+w.orders+'</span></div>'+
    (pending?button('retry',tr('Проверить предыдущую операцию','Check previous operation'),busy):'');
 }
 async function action(details,retry=false){
  refreshPending();const s=getState();if(!s.industry4968||busy||(!retry&&pending)||(retry&&!pending))return;
  const packet=retry?pending:{type:'industryAction4968',...details,resetEpoch4918:s.resetEpoch4918||0,requestId:crypto.randomUUID()};
  busy=true;if(!retry)save(packet);status.textContent=tr('Сохраняю…','Saving…');render();
  try{const r=await transact(packet);save(null);status.textContent=r?.tokens?tr('Заказ выполнен: +','Order complete: +')+r.tokens+tr(' токинов',' tokens'):tr('Готово','Done')}
  catch(e){if(e.status>=400&&e.status<500&&e.status!==401&&e.status!==429)save(null);status.textContent=pending?tr('Проверь предыдущую операцию.','Check previous operation.'):e.message;notify(e)}
  finally{busy=false;render()}
 }
 body.addEventListener('click',e=>{
  const b=e.target.closest('button[data-industry]');if(!b||b.disabled)return;
  const kind=b.dataset.industry;if(kind==='retry')return action(null,true);
  const details={kind};if(b.dataset.tier!==undefined)details.tier=Number(b.dataset.tier);if(b.dataset.mode)details.mode=b.dataset.mode;action(details);
 });
 return {render};
}
