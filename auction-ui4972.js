import {artifact4972,paintArtifact4972,auctionLimit4972} from './auction4972.js?v=4972-1';
const tr=(ru,en)=>window.en44?en:ru;
const fmt=n=>new Intl.NumberFormat(window.en44?'en-US':'ru-RU').format(n);
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function art(lot){
 const a=artifact4972(lot),box=element('div','artifactArt4972'),canvas=element('canvas');
 canvas.width=canvas.height=24;canvas.setAttribute('aria-hidden','true');box.style.setProperty('--artifact',a.color);box.append(canvas);paintArtifact4972(canvas,lot);return box;
}
function name(lot){const a=artifact4972(lot);return tr(a.ru,a.en)}
function openInfo(){
 const dialog=element('dialog','sheet42 auctionHelp4972');
 dialog.append(element('h2','',tr('Правила аукциона','Auction rules')));
 for(const line of [
 tr('Каждый день появляется один коллекционный артефакт. Его получает игрок с наибольшей ставкой к моменту окончания торгов.','Each day has one collectible artifact. The highest bidder at closing receives it.'),
 tr('Ставка резервируется в токинах. Если другой игрок перебивает её, вся сумма сразу возвращается. Если ты победил, токины списаны в оплату артефакта.','Your bid is reserved in tokens. If outbid, the full amount is immediately returned. If you win, the tokens pay for the artifact.'),
 tr('Артефакт остаётся в коллекции и виден в профиле. Он не повышает доход, не продаётся и не является валютой. Каждый экземпляр имеет уникальный номер.','Your artifact stays in your collection and appears on your profile. It does not increase earnings, cannot be sold and is not a currency. Each copy has a unique number.'),
 tr('Участвовать необязательно. Пропуск аукциона не влияет на прогресс.','Participation is optional. Missing an auction never affects progress.')
 ])dialog.append(element('p','',line));
 const close=element('button','action',tr('Закрыть','Close'));close.type='button';close.onclick=()=>dialog.close();dialog.append(close);dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();
}
export function artifactCollection4972(data){
 const section=element('section','artifactCollection4972'),head=element('div','artifactHeader4972');
 head.append(element('h3','',tr('Артефакты','Artifacts')),element('b','',fmt(data?.total||0)));section.append(head);
 if(!data?.items?.length){section.append(element('p','artifactEmpty4972',tr('Пока нет артефактов.','No artifacts yet.')));return section}
 const grid=element('div','artifactGrid4972');
 for(const item of data.items){
  const card=element('article','artifactTile4972');card.append(art(item.lot),element('strong','',name(item.lot)),element('small','', '#'+item.lot));grid.append(card);
 }
 section.append(grid);return section;
}
export function renderAuction4972(root,data,coins,onBid,busy=false){
 root.replaceChildren();if(!data||!Number.isInteger(data.lot)){root.append(element('p','artifactEmpty4972',tr('Аукцион пока недоступен.','Auction temporarily unavailable.')));return}
 const card=element('article','auctionCard4972'),head=element('div','artifactHeader4972');
 head.append(element('h3','',tr('Лот дня','Daily lot')));
 const info=element('button','auctionInfo4972','ⓘ');info.type='button';info.setAttribute('aria-label',tr('Правила аукциона','Auction rules'));info.onclick=openInfo;head.append(info);card.append(head);
 const hero=element('div','auctionHero4972');hero.append(art(data.lot));const copy=element('div');copy.append(element('strong','auctionName4972',name(data.lot)),element('small','',tr('Экземпляр №','Copy #')+data.lot),element('small','',tr('Торги до ','Closes ')+new Date(data.ends).toLocaleString(window.en44?'en-US':'ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})));hero.append(copy);card.append(hero);
 const price=element('div','auctionPrice4972');price.append(element('span','',data.amount?tr('Текущая ставка','Current bid'):tr('Стартовая цена','Starting price')),element('b','',fmt(data.amount||data.next)+' '+tr('токинов','tokens')));card.append(price);
 const bid=element('button','auctionBid4972',data.leading?tr('Твоя ставка лидирует','You are leading'):tr('Ставка · ','Bid · ')+fmt(data.next)+' '+tr('токинов','tokens'));
 bid.type='button';bid.disabled=busy||data.leading||coins<data.next||data.next>auctionLimit4972;bid.onclick=()=>onBid(data.lot,data.next);card.append(bid);
 let hint=data.leading?tr('Токины зарезервированы до завершения торгов.','Tokens are reserved until the auction closes.'):coins<data.next?tr('До ставки не хватает ','Still needed: ')+fmt(data.next-coins)+' '+tr('токинов','tokens'):tr('Если ставку перебьют, токины вернутся.','If outbid, your tokens are returned.');
 card.append(element('p','auctionHint4972',hint));root.append(card,artifactCollection4972(data.collection));
}
