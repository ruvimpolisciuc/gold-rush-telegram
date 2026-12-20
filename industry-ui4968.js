import {INDUSTRY_TIERS,INDUSTRY_MAX,industryTier,industryCapacity,industryDurability,industryUsed,industryWear,industryRefined,industryBagCost,industryToolCost} from './industry4968.js?v=4968-release1';
import {ORE_PROGRESS4970,ORE_PRICES4970,orePrice4970,oreSaleValue4970,refinedPrice4970,oreRate4970,oreSetBonus4970,orePetBonus4970} from './ore-economy4970.js?v=4970-release1';
const tr=(ru,en)=>window.en44?en:ru;
const fmt=n=>Number(n).toLocaleString(window.en44?'en-US':'ru-RU',{maximumFractionDigits:2});
const money=cents=>fmt(cents/100)+' '+tr('ток.','tokens');
const button=(kind,label,disabled=false,extra='')=>'<button type="button" data-industry="'+kind+'" '+extra+(disabled?' disabled':'')+'>'+label+'</button>';
const oreIcon=color=>'<i class="ore4968" aria-hidden="true" style="--ore:'+color+'"></i>';
function industryHelpMarkup4969(){
 const block=(title,copy)=>'<section><h3>'+title+'</h3>'+copy+'</section>';
 const p=copy=>'<p>'+copy+'</p>';
 const tiers=INDUSTRY_TIERS.map((t,i)=>'<div class="industryHelpTier4969"><b>'+(i===0?'0–20':t.min+'–'+((i+1)*20))+'</b><span>'+tr(t.ru,t.en)+'</span><small>'+ORE_PRICES4970[i].map(money).join(' / ')+'</small></div>').join('');
 return '<h2 id="industryHelpTitle4969">'+tr('Правила автошахты','Auto mine rules')+'</h2>'+
 p(tr('Иви добывает руду, а не токины. Нажимая монету, ты получаешь токины как раньше. Чтобы заработать в автошахте, продай руду со склада.','IIWII mines ore, not tokens. Manual taps still earn tokens. Sell the ore from your bag to earn tokens from the auto mine.'))+
 block(tr('Добыча и цены','Mining and prices'),tiers+p(tr('На каждой глубине два вида руды. Возврат к прошлой зоне невозможен. При улучшении шахты старые ресурсы сохраняются.','Each depth range has two ores. You cannot return to previous mining zones. Upgrading preserves existing resources.')))+
 block(tr('Офлайн и рюкзак','Offline and bag'),p(tr('Иви работает даже вне игры без фиксированного лимита времени, пока есть место в рюкзаке и прочность кирки. Полный рюкзак останавливает добычу. Продай руду или переработай её, чтобы освободить место. Базовая вместимость — 40, каждое улучшение +20, максимум 240.','IIWII works offline without a fixed time limit while the bag has room and the pick is usable. A full bag pauses mining. Sell or process ore to free space. Bag starts at 40, each upgrade adds 20, cap 240.')))+
 block(tr('Ремонт','Repair'),p(tr('Когда кирка изношена, добыча останавливается. Ремонт стоит 4 единицы любой руды. При износе и запасе меньше 4 доступен аварийный ремонт до четверти прочности.','Mining stops when the pick wears out. Full repair costs 4 units of any ore. When worn out with fewer than 4 ore, emergency repair restores a quarter.')))+
 block(tr('Карточки и питомцы','Cards and pets'),p(tr('Только надетая карточка шахты даёт от +6% до +45% скорости добычи руды. Обычные скины предназначены для ручных нажатий. Питомцы добавляют от +0,5% до +30% скорости. Улучшения Иви, кирки и глубины влияют на производство; прочность и вместимость ограничивают доход.','Only the equipped mine card grants +6% to +45% ore speed. Coin skins are for manual taps. Pets grant +0.5% to +30% speed. IIWII, pick and depth upgrades affect production; durability and capacity limit earnings.')))+
 block(tr('Мастерская','Workshop'),p(tr('По 2 руды каждого вида одной зоны дают 1 обработанный материал. Его можно продать или потратить на рюкзак и инструменты. Набор инструментов добавляет 20 прочности за уровень и +2% к базовой добыче. Каждые 3 уровня обоих улучшений дают +5% комплекта. Тайник выпадает с шансом 4% и даёт обработанный материал.','Process 2 of each ore from one zone for 1 refined material. Sell it or spend it on bag/tool upgrades. Tool kits add 20 durability per level and +2% base mining. Every 3 levels in both upgrades gives +5% set bonus. Caches have a 4% chance to yield a refined material.')));
}
export function createIndustryUI4968({getState,accountKey,transact,notify,getCardBonus=()=>0,getPetMilli=()=>0}){
 const root=document.getElementById('industry4968'),body=document.getElementById('industryBody4968'),summary=document.getElementById('industrySummary4968'),status=document.getElementById('industryStatus4968');
 const info=document.getElementById('industryInfo4969'),help=document.getElementById('industryHelp4969'),helpContent=document.getElementById('industryHelpContent4969'),helpClose=document.getElementById('industryHelpClose4969');
 info?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(!help||!helpContent||!helpClose)return;helpContent.innerHTML=industryHelpMarkup4969();helpClose.textContent=tr('Закрыть','Close');if(!help.open)help.showModal();help.scrollTop=0});
 helpClose?.addEventListener('click',()=>help?.close());
 let busy=false,pending=null,key='',stamp='';
 function refreshPending(){
  const next='goldrush_industry4968_'+accountKey();if(key===next)return;key=next;pending=null;stamp='';
  try{const v=JSON.parse(localStorage.getItem(key));if(v?.packet?.type==='industryAction4968'&&v.packet.requestId&&Date.now()-v.at<47*3600000)pending=v.packet;else localStorage.removeItem(key)}catch{}
 }
 function save(packet){pending=packet;try{packet?localStorage.setItem(key,JSON.stringify({at:Date.now(),packet})):localStorage.removeItem(key)}catch{}}
 function render(){
  refreshPending();const s=getState(),m=s.mine4925,w=s.industry4968;root.hidden=!m||!w||!s.oreEconomy4970;if(root.hidden)return;
  const tier=industryTier(m.depth),cap=industryCapacity(w),used=industryUsed(w),maxWear=industryDurability(w),refined=industryRefined(w),locked=busy||!!pending;
  const card=getCardBonus(s),pet=getPetMilli(s),rate=oreRate4970(w,m,card,pet)*60;
  const next=JSON.stringify([w,m.depth,m.robot,m.pick,card,pet,locked,busy,!!pending,window.en44]);if(stamp===next)return;stamp=next;
  const opened=new Set([...body.querySelectorAll('details[open]')].map(x=>x.id));
  summary.textContent=used+' / '+cap;info?.setAttribute('aria-label',tr('Правила автошахты','Auto mine rules'));
  const bar=(label,val,max,shown=val+' / '+max)=>'<div class="industryMeter4968"><span>'+label+'</span><b>'+shown+'</b><progress max="'+max+'" value="'+val+'"></progress></div>';
  const full=used>=cap,worn=w.wear<industryWear(tier),blocked=full||worn,reason=full?tr('Рюкзак заполнен','Bag full'):worn?tr('Нужен ремонт кирки','Pick needs repair'):tr('Иви добывает руду','IIWII is mining ore');
  const inventory=INDUSTRY_TIERS.flatMap((t,i)=>t.ore.map((n,j)=>{
   const k=i*2+j,count=w.raw[k];if(!count)return '';
   return '<div class="oreInventoryRow4970"><span>'+oreIcon(t.colors[j])+tr(n,t.oreEn[j])+'</span><b>×'+count+'</b>'+button('sell',money(count*orePrice4970(k)),locked,'data-ore="'+k+'"')+'</div>';
  })).join('');
  const rows=INDUSTRY_TIERS.map((t,i)=>{
   const a=w.raw[i*2],b=w.raw[i*2+1],r=w.refined[i];if(!a&&!b&&!r&&i!==tier)return '';
   return '<article class="industryTier4968"><div class="industryOreRow4968"><span>'+oreIcon(t.colors[0])+tr(t.ore[0],t.oreEn[0])+' <b>'+a+'</b></span><span>'+oreIcon(t.colors[1])+tr(t.ore[1],t.oreEn[1])+' <b>'+b+'</b></span></div><div class="industryRefined4968"><span>'+tr(t.refined,t.refinedEn)+'</span><b>'+r+'</b></div><div class="industryActions4968">'+button('smelt',tr('Переработать 2 + 2','Process 2 + 2'),locked||a<2||b<2||r>=9999,'data-tier="'+i+'"')+button('sellRefined',tr('Продать · ','Sell · ')+money(r*refinedPrice4970(i)),locked||!r,'data-tier="'+i+'"')+'</div></article>';
  }).join('');
  body.innerHTML='<div class="oreDashboard4970"><div class="oreDashboardStatus4970"><span class="'+(blocked?'oreStopped4970':'oreActive4970')+'">'+reason+'</span><b>'+fmt(blocked?0:rate)+' '+tr('руды/мин','ore/min')+'</b></div>'+
    bar(tr('Рюкзак','Bag'),used,cap)+bar(tr('Прочность кирки','Pick durability'),w.wear,maxWear)+bar(tr('Следующая руда','Next ore'),w.work,ORE_PROGRESS4970,Math.floor(w.work/10000)+'%')+
    '<div class="oreSale4970"><span>'+tr('Стоимость руды','Ore value')+'</span><b>'+money(oreSaleValue4970(w))+'</b></div>'+
    button('sell',tr('Продать всю руду','Sell all ore'),locked||!used,'class="oreSell4970"')+
    button('repair',used>=4?tr('Ремонт · 4 руды','Repair · 4 ore'):tr('Аварийный ремонт','Emergency repair'),locked||w.wear===maxWear||(used<4&&!worn),'class="oreRepair4970"')+
    '<small>'+tr('Карточка +','Card +')+fmt(card)+'% · '+tr('Питомец +','Pet +')+fmt(orePetBonus4970(pet))+'%</small></div>'+
    '<details id="oreInventory4970" class="oreFold4970"><summary>'+tr('Руда в рюкзаке','Ore inventory')+' · '+used+'</summary>'+(inventory||'<p>'+tr('Рюкзак пуст.','Bag is empty.')+'</p>')+'</details>'+
    '<details id="oreCraft4970" class="oreFold4970"><summary>'+tr('Улучшения и переработка','Upgrades and processing')+'</summary><div class="industryKit4968"><div><b>'+tr('Рюкзак','Bag')+' · '+w.bag+'/'+INDUSTRY_MAX+'</b>'+button('bag',tr('Улучшить · ','Upgrade · ')+industryBagCost(w),locked||w.bag>=INDUSTRY_MAX||refined<industryBagCost(w))+'</div><div><b>'+tr('Набор инструментов','Tool kit')+' · '+w.tool+'/'+INDUSTRY_MAX+'</b>'+button('tool',tr('Создать · ','Craft · ')+industryToolCost(w),locked||w.tool>=INDUSTRY_MAX||refined<industryToolCost(w))+'</div><small>'+tr('Материалы: ','Materials: ')+refined+' · '+tr('Комплект +','Set +')+oreSetBonus4970(w)+'%</small></div><div class="industryTierList4968">'+rows+'</div><small>'+tr('Тайники: ','Caches: ')+w.finds+' · '+tr('Коллекции: ','Collections: ')+w.discoveries.filter(Boolean).length+'/5</small></details>'+
    (pending?button('retry',tr('Проверить предыдущую операцию','Check previous operation'),busy):'');
  for(const id of opened){const d=document.getElementById(id);if(d)d.open=true}
 }
 async function action(details,retry=false){
  refreshPending();const s=getState();if(!s.oreEconomy4970||busy||(!retry&&pending)||(retry&&!pending))return;
  const packet=retry?pending:{type:'industryAction4968',...details,resetEpoch4918:s.resetEpoch4918||0,requestId:crypto.randomUUID()};
  busy=true;if(!retry)save(packet);status.textContent=tr('Сохраняю…','Saving…');render();
  try{const r=await transact(packet);save(null);status.textContent=r?.cents?tr('Продано: +','Sold: +')+money(r.cents):tr('Готово','Done')}
  catch(e){if(e.status>=400&&e.status<500&&e.status!==401&&e.status!==429)save(null);status.textContent=pending?tr('Проверь предыдущую операцию.','Check previous operation.'):e.message;notify(e)}
  finally{busy=false;render()}
 }
 body.addEventListener('click',e=>{const b=e.target.closest('button[data-industry]');if(!b||b.disabled)return;const kind=b.dataset.industry;if(kind==='retry')return action(null,true);const details={kind};if(b.dataset.tier!==undefined)details.tier=Number(b.dataset.tier);if(b.dataset.ore!==undefined)details.ore=Number(b.dataset.ore);action(details)});
 return {render};
}
