import {INDUSTRY_TIERS,INDUSTRY_MAX,industryTier,industryActiveTier,industryCapacity,industryDurability,industryUsed,industryWear,industryHardness,industryRefined,industryBagCost,industryToolCost,industryContractReward,industryModes} from './industry4968.js?v=4968-release1';
const tr=(ru,en)=>window.en44?en:ru;
const button=(kind,label,disabled=false,extra='')=>'<button type="button" data-industry="'+kind+'" '+extra+(disabled?' disabled':'')+'>'+label+'</button>';
const oreIcon=color=>'<i class="ore4968" aria-hidden="true" style="--ore:'+color+'"></i>';
export function createIndustryUI4968({getState,accountKey,transact,notify}){
 const root=document.getElementById('industry4968'),body=document.getElementById('industryBody4968'),summary=document.getElementById('industrySummary4968'),status=document.getElementById('industryStatus4968');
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
