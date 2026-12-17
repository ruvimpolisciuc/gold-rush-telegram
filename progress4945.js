// Unified player/mining progression, shared by browser and authoritative server.
export const PLAYER_MAX4943=100, XP_BOOST_MAX4945=10, XP_BOOST_PRICE4945=100;
const clampLevel=n=>Math.max(1,Math.min(PLAYER_MAX4943,Math.floor(Number(n)||1)));
export const playerXP4943=level=>50*(clampLevel(level)-1)**2;
const xpValue=n=>Number.isFinite(n)&&n>0?Math.min(Number.MAX_SAFE_INTEGER,Math.floor(n)):0;
const legacyThresholds=[0,0];
for(let i=1;i<PLAYER_MAX4943;i++)legacyThresholds[i+1]=legacyThresholds[i]+Math.floor(50*1.2**(i-1));
function legacyLevel(xp){
 let lo=1,hi=PLAYER_MAX4943;
 while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(xp>=legacyThresholds[mid])lo=mid;else hi=mid-1}
 return lo;
}
export const xpBoost4945=s=>Math.max(0,Math.min(XP_BOOST_MAX4945,Math.floor(Number(s?.levels?.xpBoost4945)||0)));
export const xpMultiplier4945=s=>(10+3*xpBoost4945(s))/10;
// Migration preserves raw XP, old top rank, progress within that rank, and unlocked shafts.
// Existing accounts do not receive duplicate or retroactive level mail from migration alone.
export function progressXP4945(s){
 const raw=xpValue(s?.xp),bonus=xpValue(s?.levelBonusXP4943);
 if(s?.progress4945===true||!s?.levels)return Math.min(Number.MAX_SAFE_INTEGER,raw+bonus);
 const oldXP=Math.min(Number.MAX_SAFE_INTEGER,raw+bonus),oldRank=legacyLevel(oldXP),rank=Math.max(oldRank,clampLevel(s?.mine4925?.depth));
 const oldNeed=oldRank===PLAYER_MAX4943?1:legacyThresholds[oldRank+1]-legacyThresholds[oldRank];
 const fraction=oldRank===PLAYER_MAX4943?1:Math.max(0,Math.min(1,(oldXP-legacyThresholds[oldRank])/oldNeed));
 const migrated=playerXP4943(rank)+(rank<PLAYER_MAX4943&&rank===oldRank?Math.floor(fraction*(playerXP4943(rank+1)-playerXP4943(rank))):0);
 return Math.max(raw,migrated);
}
export function migrateProgress4945(s){
 if(s.progress4945!==true){s.levelBonusXP4943=Math.max(0,progressXP4945(s)-xpValue(s.xp));s.progress4945=true;}
 s.levels??={};s.levels.xpBoost4945=xpBoost4945(s);
}
export function xpEarned4945(s,taps){
 const units=xpValue(taps)*(10+3*xpBoost4945(s))+Math.min(9,xpValue(s?.xpRemainder4945));
 return {xp:Math.floor(units/10),remainder:units%10};
}
export function levelInfo(s,pending=0){
 const base=progressXP4945(s),xp=Math.min(Number.MAX_SAFE_INTEGER,base+xpEarned4945(s,pending).xp);
 const level=Math.min(PLAYER_MAX4943,Math.floor(Math.sqrt(xp/50))+1);
 const need=level===PLAYER_MAX4943?1:playerXP4943(level+1)-playerXP4943(level);
 return {level,remain:level===PLAYER_MAX4943?need:xp-playerXP4943(level),need};
}
