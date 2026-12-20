import {randomInt} from 'node:crypto';
import {exchange,tradable,skins,tiers,royalCards,royalWeights,mineCards4960,mineCardWeights4960} from './rules.js';
const keys=tiers.flatMap(t=>Object.keys(t.items)).concat(royalCards,mineCards4960);
const money=n=>n.toLocaleString('ru-RU')+' коин(ов)';
const oldTitle={common:'закат',uncommon:'сабля',rare:'стрекоза',epic:'феникс',legendary:'огненное солнце',eye:'око'};
const label=r=>skins[r.skin].name;
export function createMarket(db,check,load,write,unlimited){
  const get=(q,...p)=>db.prepare(q).get(...p);
  const all=(q,...p)=>db.prepare(q).all(...p);
  const run=(q,...p)=>db.prepare(q).run(...p);
  db.exec(`
    CREATE TABLE IF NOT EXISTS pieces(id INTEGER PRIMARY KEY,skin TEXT,serial INTEGER,owner TEXT,origin TEXT,born INTEGER,UNIQUE(skin,serial));
    CREATE INDEX IF NOT EXISTS pieces_owner ON pieces(owner,skin);
    CREATE INDEX IF NOT EXISTS pieces_live_skin4938 ON pieces(skin) WHERE owner IS NOT NULL;
    CREATE TABLE IF NOT EXISTS lots(id INTEGER PRIMARY KEY AUTOINCREMENT,piece INTEGER UNIQUE,seller TEXT,price INTEGER,created INTEGER);
    CREATE INDEX IF NOT EXISTS lots_price ON lots(price);
    CREATE INDEX IF NOT EXISTS lots_seller ON lots(seller);
    CREATE TABLE IF NOT EXISTS bids(id INTEGER PRIMARY KEY AUTOINCREMENT,lot INTEGER,buyer TEXT,amount INTEGER,UNIQUE(lot,buyer));
    CREATE INDEX IF NOT EXISTS bid_buyer ON bids(buyer);
    CREATE TABLE IF NOT EXISTS stars(account TEXT,lot INTEGER,PRIMARY KEY(account,lot));
    CREATE INDEX IF NOT EXISTS stars_lot ON stars(lot);
    CREATE TABLE IF NOT EXISTS sales(id INTEGER PRIMARY KEY,piece INTEGER,skin TEXT,serial INTEGER,seller TEXT,buyer TEXT,price INTEGER,fee INTEGER,created INTEGER);
    CREATE INDEX IF NOT EXISTS sales_date28 ON sales(skin,created);
    CREATE TABLE IF NOT EXISTS legacy_sun(owner TEXT PRIMARY KEY,qty INTEGER);
    CREATE TABLE IF NOT EXISTS changes28(version INTEGER PRIMARY KEY);
    CREATE INDEX IF NOT EXISTS sales_piece ON sales(piece,id);
    CREATE INDEX IF NOT EXISTS sales_skin ON sales(skin,id);
    CREATE INDEX IF NOT EXISTS sales_buyer ON sales(buyer,id);
    CREATE INDEX IF NOT EXISTS sales_seller ON sales(seller,id);
  `);
  function upgrade(){
    upgrade28();
    if(!get('SELECT version FROM changes28 WHERE version=34')){
      const allowed=keys.filter(tradable);
      const ids='SELECT l.id FROM lots l JOIN pieces p ON p.id=l.piece WHERE p.skin NOT IN ('+allowed.map(()=>'?').join(',')+')';
      for(const table of ['bids','stars'])run('DELETE FROM '+table+' WHERE lot IN ('+ids+')',...allowed);
      run('DELETE FROM lots WHERE id IN ('+ids+')',...allowed);
      run('INSERT INTO changes28 VALUES(34)');
    }
    if(get('SELECT version FROM changes28 WHERE version=29')){
      if(!get('SELECT version FROM changes28 WHERE version=4915')){
        for(const table of ['lots','bids','stars']){run('CREATE TABLE '+table+'4915_gold_backup AS SELECT * FROM '+table);run('DELETE FROM '+table);}
        run('CREATE TABLE sales4915_gold_backup AS SELECT * FROM sales');
        run('DELETE FROM sales');
        run('INSERT INTO changes28 VALUES(4915)');
      }
      return;
    }
    run('CREATE TABLE lots29_backup AS SELECT * FROM lots');
    run('CREATE TABLE bids29_backup AS SELECT * FROM bids');
    run('CREATE TABLE sales29_backup AS SELECT * FROM sales');
    run('UPDATE lots SET price=(price+5)/10');
    run('UPDATE bids SET amount=(amount+5)/10');
    run('UPDATE sales SET price=(price+5)/10,fee=(fee+5)/10');
    run('INSERT INTO changes28 VALUES(29)');
    upgrade();
  }
  function upgrade28(){
    if(get('SELECT version FROM changes28 WHERE version=28'))return;
    // Reserve even pre-market copies belonging to accounts that haven't logged back in.
    run(`INSERT OR IGNORE INTO legacy_sun(owner,qty)
      SELECT public_id,1+COALESCE(json_extract(state,'$.extras.legendary'),0) FROM players
      WHERE NOT COALESCE(json_extract(state,'$.marketVersion'),0)
      AND json_extract(state,'$.ownedSkins.legendary')=1`);
    const ids="SELECT l.id FROM lots l JOIN pieces p ON p.id=l.piece WHERE p.skin='dawn'";
    run('DELETE FROM bids WHERE lot IN ('+ids+')');
    run('DELETE FROM stars WHERE lot IN ('+ids+')');
    run("DELETE FROM lots WHERE piece IN (SELECT id FROM pieces WHERE skin='dawn')");
    run('INSERT INTO changes28 VALUES(28)');
  }
  const issued=k=>get('SELECT COALESCE(MAX(serial),0) AS n FROM pieces WHERE skin=?',k).n;
  // Serials are permanent identities, not the size of the live edition.
  // Reset/exchanged copies are retained as historical rows with owner=NULL.
  const supply=k=>get('SELECT COUNT(*) AS n FROM pieces WHERE skin=? AND owner IS NOT NULL',k).n+(k==='legendary'?get('SELECT COALESCE(SUM(qty),0) AS n FROM legacy_sun').n:0);
  function mint(owner,k,now,legacy=false){
    const serial=issued(k)+1;
    check(legacy || !skins[k].limit || supply(k)<skins[k].limit,'Тираж закончился.');
    run('INSERT INTO pieces(skin,serial,owner,origin,born) VALUES(?,?,?,?,?)',k,serial,owner,owner,now);
    return serial;
  }
  function migrate(p){
    const s=p.state;
    if(s.marketVersion)return;
    run('DELETE FROM legacy_sun WHERE owner=?',p.public_id);
    s.cents??=0;s.marketVersion=1;
    for(const k of keys)if(s.ownedSkins[k]){
      for(let i=0;i<1+(s.extras?.[k]||0);i++)mint(p.public_id,k,0,true);
    }
  }
  function treasureDrop(){
    const pools=tiers.map(t=>({weight:t.weight,ids:Object.keys(t.items).filter(k=>!skins[k].limit||supply(k)<skins[k].limit)})).filter(t=>t.ids.length);
    check(pools.length,'Тиражи закончились. Сундук сохранён.');
    let roll=randomInt(pools.reduce((n,t)=>n+t.weight,0));
    const pool=pools.find(t=>(roll-=t.weight)<0);
    return pool.ids[randomInt(pool.ids.length)];
  }
  function draw(p,now,royal=false){
    const s=p.state;
    const mining=royal==='minecards',stock=mining?'mineCardPacks4960':royal?'royalChests':'skinChests';
    check(s[stock]>0,'Сундук отсутствует.');
    let id;
    if(royal){
      const weights=mining?mineCardWeights4960:royalWeights;
      const pool=(mining?mineCards4960:royalCards).filter(k=>!skins[k].limit||supply(k)<skins[k].limit);
      check(pool.length,'Тиражи закончились. Сундук сохранён.');
      let roll=randomInt(pool.reduce((n,k)=>n+weights[k],0));
      id=pool.find(k=>(roll-=weights[k])<0);
    }else id=treasureDrop();
    const serial=mint(p.public_id,id,now),duplicate=!!s.ownedSkins[id];
    s[stock]--;s.extras??={};
    if(duplicate)s.extras[id]=(s.extras[id]||0)+1;
    s.ownedSkins[id]=true;
    return {id,serial,duplicate};
  }
  function adjust(s,delta){
    const sum=s.hearts+delta;
    check(Number.isSafeInteger(sum)&&sum>=0,'Недостаточно коинов или превышен допустимый баланс.');
    s.hearts=sum;
    if(delta>0){const e=s.earned4915??={gold:0,rubies:0,koins:0};e.koins=Math.min(Number.MAX_SAFE_INTEGER,(e.koins||0)+delta)}

  }
  function note(p,now,text){
    const s=p.state;
    s.noteIndex=(s.noteIndex||0)+1;
    s.mail=[...(s.mail||[]),{id:s.noteIndex,at:now,text}].slice(-60);
  }
  function quote(skin,now){
    check(keys.includes(skin),'Нет такого скина.');
    const end=Math.floor(now/86400000),first=end-6;
    const low=get('SELECT MIN(l.price) AS price FROM lots l JOIN pieces p ON l.piece=p.id WHERE p.skin=? AND p.owner=l.seller AND p.owner NOT IN (SELECT player FROM bans4915)',skin).price;
    const days=Array(7).fill(null);
    for(const row of all('SELECT CAST(created / 86400000 AS INTEGER) AS day,AVG(price) AS mean FROM sales WHERE skin=? AND created>=? AND created<=? GROUP BY day',skin,first*86400000,now)){
      days[row.day-first]=Math.round(row.mean);
    }
    return {skin,first,days,low};
  }
  function browse(p,i,now){
    if(i.view==='quote')return quote(i.skin,now);
    const me=p.public_id, offset=Number.isSafeInteger(i.page)&&i.page>=0&&i.page<10000000?i.page*12:0;
    const page=(sql,...args)=>{
      const rows=all(sql+' LIMIT 13 OFFSET ?',...args,offset);
      return {rows:rows.slice(0,12),more:rows.length>12};
    };
    if(i.view==='history')return page("SELECT * FROM (SELECT *, 'koins' AS currency FROM sales UNION ALL SELECT *, 'gold' AS currency FROM sales4915_gold_backup) WHERE (seller=? OR buyer=?) AND id>? ORDER BY id DESC",me,me,p.state.historyAfter||0);
    check(i.view!=='trail','История владельцев недоступна.');
    if(i.view==='stats')return {rows:keys.map(k=>quote(k,now))};
    if(i.view==='offers') return page(`SELECT b.id AS bid,b.buyer,b.amount,l.id AS lot,l.price,l.seller,p.skin,p.serial,p.id AS piece
      FROM bids b JOIN lots l ON b.lot=l.id JOIN pieces p ON l.piece=p.id WHERE (l.seller=? OR b.buyer=?) AND p.owner=l.seller AND l.seller NOT IN (SELECT player FROM bans4915) AND b.buyer NOT IN (SELECT player FROM bans4915) ORDER BY b.id DESC`,me,me);
    const stock=i.view==='stock';
    const params=[me],where=["p.skin<>'dawn'","p.owner IS NOT NULL","p.owner NOT IN (SELECT player FROM bans4915)","(l.id IS NULL OR l.seller=p.owner)"];
    if(stock){
      const allowed=keys.filter(tradable);
      where.push('l.id IS NULL','p.skin IN ('+allowed.map(()=>'?').join(',')+')');
      params.push(...allowed);
    }
    if(stock||i.view==='mine'){where.push('p.owner=?');params.push(me)}
    if(i.view==='favorites')where.push('f.lot IS NOT NULL');
    if(i.query){
      const q=String(i.query).trim().toLowerCase().slice(0,48);
      const matches=keys.filter(k=>skins[k].name.toLowerCase().includes(q)||skins[k].nameEn?.toLowerCase().includes(q)||oldTitle[k]?.includes(q));
      if(!matches.length)return {rows:[],more:false};
      where.push('p.skin IN ('+matches.map(()=>'?').join(',')+')');params.push(...matches);
    }
    if(i.skin){check(keys.includes(i.skin),'Нет такого скина.');where.push('p.skin=?');params.push(i.skin)}
    if(Number.isInteger(i.tier)&&tiers[i.tier]){
      const ks=keys.filter(k=>skins[k].tier===tiers[i.tier]);where.push('p.skin IN ('+ks.map(()=>'?').join(',')+')');params.push(...ks);
    }
    for(const [v,op] of [[i.min,'>='],[i.max,'<=']])if(Number.isSafeInteger(v)){where.push('l.price'+op+'?');params.push(v)}
    const order=i.sort==='low'?'l.price ASC,l.id DESC':i.sort==='high'?'l.price DESC,l.id DESC':stock?'p.id DESC':'l.id DESC';
    return page(`SELECT p.skin,p.serial,p.id AS piece,p.owner AS seller,l.id AS lot,l.price,f.lot AS favorite FROM pieces p
      ${stock?'LEFT JOIN':'JOIN'} lots l ON l.piece=p.id LEFT JOIN stars f ON f.lot=l.id AND f.account=?
      ${where.length?'WHERE '+where.join(' AND '):''} ORDER BY ${order}`,...params);
  }
  function act(p,i,now){
    const me=p.public_id,s=p.state;
    check(!get('SELECT 1 FROM bans4915 WHERE player=?',me),'Аккаунт заблокирован.',403);
    const valid=n=>Number.isSafeInteger(n)&&n>=1;
    if(['list','buy','bid','accept'].includes(i.type))check(i.currency==='koins','Маркет обновлён. Перезапусти игру.',409);
    const close=id=>{
      run('DELETE FROM bids WHERE lot=?',id);run('DELETE FROM stars WHERE lot=?',id);run('DELETE FROM lots WHERE id=?',id);
    };
    if(i.type==='market')return browse(p,i,now);
    if(i.type==='sellDuplicates4915'){
      let gems=0,count=0;
      for(const k of keys){const amount=exchange(k);if(!amount||!s.ownedSkins[k])continue;
        const ids=all('SELECT p.id FROM pieces p LEFT JOIN lots l ON p.id=l.piece WHERE p.owner=? AND p.skin=? AND l.id IS NULL ORDER BY p.id DESC',me,k);
        const n=Math.min(s.extras?.[k]||0,Math.max(0,ids.length-1));
        for(const row of ids.slice(0,n))run('UPDATE pieces SET owner=NULL WHERE id=?',row.id);
        if(n){s.extras[k]-=n;count+=n;gems+=n*amount;}
      }
      check(count>0,'Нет свободных дубликатов для продажи за рубины.');
      const balance=Math.round(s.gems*10)+gems*10;check(Number.isSafeInteger(balance),'Превышен баланс.');s.gems=balance/10;return {gems,count};
    }
    if(i.type==='exchange'||i.type==='exchange35'){
      const k=i.key,amount=typeof k==='string'&&exchange(k);
      check(amount&&s.ownedSkins[k]&&i.price===amount,'Скин недоступен для продажи.');
      const count=i.count===undefined?1:i.count,owned=1+(s.extras?.[k]||0);
      check(Number.isSafeInteger(count)&&count>=1&&count<=owned,'Проверь количество копий.');
      if(i.owned!==undefined)check(owned===i.owned,'Количество изменилось. Проверь продажу.');
      const gems=amount*count, balance=Math.round(s.gems*10)+gems*10;
      check(Number.isSafeInteger(balance),'Превышен баланс.');
      const freeIds='SELECT p.id FROM pieces p LEFT JOIN lots l ON p.id=l.piece WHERE p.owner=? AND p.skin=? AND l.id IS NULL ORDER BY p.id DESC LIMIT ?';
      check(get('SELECT COUNT(*) AS n FROM ('+freeIds+')',me,k,count).n===count,'Нет свободных копий.');
      run('UPDATE pieces SET owner=NULL WHERE id IN ('+freeIds+')',me,k,count);
      s.extras??={};
      s.extras[k]=Math.max(0,owned-count-1);
      if(count===owned){
        removeCopy(s,k);
        if(s.activeSkin===k)s.activeSkin='silver';
      }
      s.gems=balance/10;
      return {gems,count};
    }
    if(i.type==='list'){
      check(valid(i.price)&&Number.isSafeInteger(i.piece),'Цена от 1 коина.');
      const item=get('SELECT * FROM pieces WHERE id=? AND owner=?',i.piece,me);
      check(item&&tradable(item.skin)&&!get('SELECT id FROM lots WHERE piece=?',i.piece),'Экземпляр недоступен.');
      run('INSERT INTO lots(piece,seller,price,created) VALUES(?,?,?,?)',item.id,me,i.price,now);
      if(s.activeSkin===item.skin&&!free(me,item.skin))s.activeSkin='silver';
      note(p,now,label(item)+' на маркете за '+money(i.price)+'.');
      return {lot:get('SELECT id FROM lots WHERE piece=?',item.id).id};
    }
    check(Number.isSafeInteger(i.lot),'Нет номера лота.');
    const lot=get('SELECT l.*,p.skin,p.serial FROM lots l JOIN pieces p ON l.piece=p.id AND p.owner=l.seller WHERE l.id=?',i.lot);
    check(lot&&keys.includes(lot.skin),'Лот уже закрыт. Обнови маркет.',409);
    check(!get('SELECT 1 FROM bans4915 WHERE player=?',lot.seller),'Лот уже закрыт. Обнови маркет.',403);
    const own=me===lot.seller, name=label(lot);
    if(i.type==='cancel'){
      check(own,'Это чужой лот.');close(lot.id);return {};
    }
    if(i.type==='star'){
      if(i.on===true)run('INSERT OR IGNORE INTO stars VALUES(?,?)',me,lot.id);
      else run('DELETE FROM stars WHERE account=? AND lot=?',me,lot.id);
      return {};
    }
    if(i.type==='bid'){
      check(!own&&valid(i.price)&&i.price<lot.price,'Предложи от 1 коина до цены лота, не включая её.');
      check(unlimited(p)||s.hearts>=i.price,'Недостаточно коинов.');
      check(!get('SELECT id FROM bids WHERE buyer=? AND lot=?',me,lot.id),'Сначала отзови старое предложение.');
      run('INSERT INTO bids(lot,buyer,amount) VALUES(?,?,?)',lot.id,me,i.price);
      const seller=load(lot.seller);note(seller,now,'За '+name+' предлагают '+money(i.price)+'. Открой «Мои сделки» → «Предложения».');write(seller);
      return {};
    }
    let price=lot.price, buyerId=me;
    if(['accept','reject','withdraw'].includes(i.type)){
      check(Number.isSafeInteger(i.bid),'Укажи предложение.');
      const b=get('SELECT * FROM bids WHERE lot=? AND id=?',lot.id,i.bid);
      check(b&&(i.type==='withdraw'?me===b.buyer:own),'Предложение недоступно.');
      if(i.type!=='accept'){
        run('DELETE FROM bids WHERE id=?',b.id);
        if(own){const other=load(b.buyer);note(other,now,'Продавец отклонил предложение за '+name+'.');write(other)}
        return {};
      }
      price=b.amount;buyerId=b.buyer;
    }else check(i.type==='buy'&&!own,'Нельзя купить свой лот.');
    check(i.price===price&&buyerId!==lot.seller,'Цена изменилась. Обнови маркет.');
    check(!get('SELECT 1 FROM bans4915 WHERE player=? OR player=?',buyerId,lot.seller),'Один из участников заблокирован.',403);
    const buyer=own?load(buyerId):p,seller=own?p:load(lot.seller);
    const fee=Math.round(price/5),net=price-fee;
    if(!unlimited(buyer))adjust(buyer.state,-price);
    adjust(seller.state,net);
    const k=lot.skin,a=seller.state,b=buyer.state;
    removeCopy(a,k);
    b.extras??={};if(b.ownedSkins[k])b.extras[k]=(b.extras[k]||0)+1;
    b.ownedSkins[k]=true;
    run('UPDATE pieces SET owner=? WHERE id=?',buyerId,lot.piece);
    close(lot.id);
    if(a.activeSkin===k&&!free(lot.seller,k))a.activeSkin='silver';
    run('INSERT INTO sales(id,piece,skin,serial,seller,buyer,price,fee,created) SELECT MAX(COALESCE((SELECT MAX(id) FROM sales4915_gold_backup),0),COALESCE((SELECT MAX(id) FROM sales),0))+1,?,?,?,?,?,?,?,?',lot.piece,k,lot.serial,lot.seller,buyerId,price,fee,now);
    note(seller,now,name+' продан. Получено '+money(net)+' после комиссии.');
    note(buyer,now,'Куплен '+name+' за '+money(price)+'.');
    write(own?buyer:seller);
    return {price,fee,net};
  }
  // Administrative edits still use the same collectible ledger and edition caps.
  function adminSkin4942(p,k,grant,now){
    check(typeof k==='string'&&Object.hasOwn(skins,k),'Облик не найден.');
    const s=p.state; migrate(p);s.extras??={};
    const collectible=keys.includes(k);
    if(grant){
      check(collectible||!s.ownedSkins[k],'Уже куплено.');
      if(collectible)mint(p.public_id,k,now);
      if(s.ownedSkins[k])s.extras[k]=(s.extras[k]||0)+1;
      s.ownedSkins[k]=true;
    }else{
      check(k!=='luck'&&k!=='silver'&&s.ownedSkins[k],'Базовые скины нельзя удалить.');
      if(collectible){
        const item=get('SELECT p.id,l.id AS lot FROM pieces p LEFT JOIN lots l ON l.piece=p.id WHERE p.owner=? AND p.skin=? ORDER BY l.id IS NOT NULL,p.id DESC LIMIT 1',p.public_id,k);
        check(item,'Экземпляр недоступен.');
        if(item.lot!==null&&item.lot!==undefined){run('DELETE FROM bids WHERE lot=?',item.lot);run('DELETE FROM stars WHERE lot=?',item.lot);run('DELETE FROM lots WHERE id=?',item.lot)}
        run('UPDATE pieces SET owner=NULL WHERE id=?',item.id);
      }
      removeCopy(s,k);
      if(s.activeSkin===k&&(!s.ownedSkins[k]||collectible&&!free(p.public_id,k)))s.activeSkin='luck';
    }
  }
  const free=(id,k)=>!!get('SELECT p.id FROM pieces p LEFT JOIN lots l ON p.id=l.piece WHERE p.owner=? AND p.skin=? AND l.id IS NULL LIMIT 1',id,k);
  return {migrate,draw,act,free,upgrade,supply,adminSkin4942};
}

function removeCopy(a,k){
    if(!a.ownedSkins[k])throw Error('Владелец изменился.');
    if(a.extras?.[k])a.extras[k]--;else {
      delete a.ownedSkins[k];
      for(const field of ['frame','ornaments'])if(a[field])a[field]=a[field].filter(id=>id!==k);
    }
}
