// A single deterministic public auction each UTC day. All bids are whole in-game tokens.
export const auctionDay4972=86400000;
export const auctionMinimum4972=1000;
export const auctionLimit4972=1000000000;
export const artifacts4972=Object.freeze([
 {ru:'Корона глубин',en:'Crown of the depths',color:'#f9c45b',shape:'crown'},
 {ru:'Фонарь первопроходца',en:'Pioneer lantern',color:'#ff9f57',shape:'lantern'},
 {ru:'Аметистовое сердце',en:'Amethyst heart',color:'#c195ff',shape:'gem'},
 {ru:'Компас древних',en:'Ancient compass',color:'#79d6db',shape:'compass'},
 {ru:'Кристалл рассвета',en:'Dawn crystal',color:'#ff8da8',shape:'gem'},
 {ru:'Лунная корона',en:'Moon crown',color:'#b9d7ff',shape:'crown'},
 {ru:'Изумрудный маяк',en:'Emerald beacon',color:'#7ce8b1',shape:'lantern'}
]);
export const artifact4972=lot=>artifacts4972[((lot%artifacts4972.length)+artifacts4972.length)%artifacts4972.length];
export const auctionLot4972=now=>Math.floor(now/auctionDay4972);
export const nextBid4972=amount=>amount?amount+Math.max(100,Math.ceil(amount*.1)):auctionMinimum4972;
export function createAuction4972(db,requireThat,readPlayer,write,addCoins){
 db.exec('CREATE TABLE IF NOT EXISTS auction4972(lot INTEGER PRIMARY KEY, winner TEXT NOT NULL, amount INTEGER NOT NULL)');
 db.exec('CREATE INDEX IF NOT EXISTS auction4972_owner ON auction4972(winner,lot)');
 const current=db.prepare('SELECT winner,amount FROM auction4972 WHERE lot=?');
 const put=db.prepare('INSERT OR REPLACE INTO auction4972(lot,winner,amount) VALUES(?,?,?)');
 const remove=db.prepare('DELETE FROM auction4972 WHERE lot=?');
 const all=db.prepare('SELECT lot, amount FROM auction4972 WHERE winner=? AND lot<? ORDER BY lot DESC LIMIT 50');
 const count=db.prepare('SELECT COUNT(*) n FROM auction4972 WHERE winner=? AND lot<?');
 function collection(id,now){const lot=auctionLot4972(now);return {items:all.all(id,lot),total:count.get(id,lot).n}}
 function view(player,now){
  const lot=auctionLot4972(now),row=current.get(lot),amount=row?.amount||0;
  return {lot,ends:(lot+1)*auctionDay4972,amount,next:nextBid4972(amount),leading:row?.winner===player.public_id,collection:collection(player.public_id,now)};
 }
 function bid(player,input,now){
  const lot=auctionLot4972(now),row=current.get(lot),amount=input.amount;
  requireThat(input.lot===lot,'Этот аукцион уже завершён.',409);
  requireThat(row?.winner!==player.public_id,'Твоя ставка уже лидирует.',409);
  requireThat(Number.isSafeInteger(amount)&&amount===nextBid4972(row?.amount||0)&&amount<=auctionLimit4972,'Ставка изменилась. Обнови аукцион.',409);
  requireThat(player.state.coins>=amount,'Недостаточно токинов.');
  // The old bidder gets the full escrow back within the same transaction; it is not earnings.
  if(row){const previous=readPlayer(row.winner);requireThat(previous,'Игрок не найден.',409);addCoins(previous.state,row.amount*100);write(previous)}
  player.state.coins-=amount;
  put.run(lot,player.public_id,amount);
  return view(player,now);
 }
 function cancelActive(player,now){
  const lot=auctionLot4972(now),row=current.get(lot);
  if(row?.winner===player.public_id){addCoins(player.state,row.amount*100);remove.run(lot)}
 }
 function reset(id){db.prepare('DELETE FROM auction4972 WHERE winner=?').run(id)}
 return {view,bid,collection,cancelActive,reset};
}
// Original small pixel-art artifacts, rendered only in the browser; no images to download.
export function paintArtifact4972(canvas,lot){
 const a=artifact4972(lot),ctx=canvas.getContext('2d');ctx.clearRect(0,0,24,24);ctx.imageSmoothingEnabled=false;
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const dark='#322137',rim='#805c39',gold='#e6aa4f',light='#fff3bc',c=a.color;
 if(a.shape==='crown'){
  rect(3,6,3,11,dark);rect(18,6,3,11,dark);rect(9,3,6,14,dark);rect(4,10,16,10,dark);
  rect(4,7,2,6,gold);rect(18,7,2,6,gold);rect(10,4,4,8,gold);rect(5,12,14,6,gold);rect(5,15,14,3,rim);rect(6,16,12,1,c);rect(11,11,2,3,c);rect(6,12,2,2,light);rect(10,5,1,3,light);
 }else if(a.shape==='lantern'){
  rect(9,2,6,5,dark);rect(6,6,12,15,dark);rect(10,3,4,1,gold);rect(7,7,10,2,gold);rect(7,18,10,2,gold);rect(8,9,8,9,rim);rect(10,10,4,7,c);rect(11,11,2,4,light);rect(8,9,1,9,gold);rect(15,9,1,9,gold);rect(5,20,14,1,dark);
 }else if(a.shape==='gem'){
  rect(9,2,6,20,dark);rect(6,6,12,12,dark);rect(4,9,16,7,dark);rect(10,3,4,18,c);rect(7,7,10,10,c);rect(5,10,14,5,c);rect(10,5,2,9,light);rect(7,8,3,6,'#e2defb');rect(14,12,3,5,rim);rect(12,18,2,2,rim);
 }else{
  rect(7,3,10,18,dark);rect(4,6,16,12,dark);rect(6,5,12,14,gold);rect(5,8,14,8,gold);rect(8,7,8,10,c);rect(7,9,10,6,c);rect(11,7,2,10,rim);rect(11,8,2,4,light);rect(10,11,4,2,'#ff7766');rect(11,13,2,3,dark);
 }
 rect(3,4,1,2,light);rect(2,5,3,1,light);rect(20,17,1,3,light);rect(19,18,3,1,light);
}
