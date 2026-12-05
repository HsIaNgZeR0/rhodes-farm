import { FOOD_BUFFS,foodEffectText,foodDuration,foodChannel } from './food-data.js';
// 餐點與飲品各一格；維持舊存檔 buff 作為餐點，新增 drinkBuff。
export function installFood(G,UI){
 const S=()=>G.state;
 G.foodAmount=n=>Number(n.toFixed(1));G.foodChannel=foodChannel;G.foodDuration=foodDuration;
 G.initFood=s=>{
  s.drinkBuff||=null;
  if(s.buff&&FOOD_BUFFS[s.buff.id]?.channel==='drink'){s.drinkBuff||=s.buff;s.buff=null;}
  for(const field of ['buff','drinkBuff']){const b=s[field],def=FOOD_BUFFS[b?.id];if(b&&(!def||def.channel!==(field==='drinkBuff'?'drink':'meal')||!Number.isFinite(b.until)||b.day!==s.day))s[field]=null;}
 };
 G.currentBuff=(channel='meal')=>{const b=S()?.[channel==='drink'?'drinkBuff':'buff'];return b&&FOOD_BUFFS[b.id]&&b.day===S().day&&S().time<b.until?b:null;};
 G.activeFoodBuffs=()=>['meal','drink'].map(G.currentBuff).filter(Boolean);
 G.foodBonus=key=>G.activeFoodBuffs().reduce((n,b)=>n+(FOOD_BUFFS[b.id][key]||0),0);
 G.applyFoodBuff=id=>{const def=FOOD_BUFFS[id];if(!def)return false;const field=def.channel==='drink'?'drinkBuff':'buff';S()[field]={id,day:S().day,until:Math.min(1560,S().time+def.minutes)};return true;};
 G.foodTime=minutes=>`${minutes>=1440?'次日 ':''}${String(Math.floor(minutes/60)%24).padStart(2,'0')}:${String(Math.floor(minutes%60)).padStart(2,'0')}`;
 G.foodPreview=id=>{
  const it=G.ITEMS[id],def=FOOD_BUFFS[id],s=S();if(!it||!s)return {usable:false,reason:'找不到這件物品。'};
  const restore=Math.min(it.food||0,Math.max(0,G.maxSan()-s.sanity)),current=def?G.currentBuff(def.channel):null,remaining=current?Math.max(0,current.until-s.time):0;
  const until=def?Math.min(1560,s.time+def.minutes):0,minutes=def?Math.max(0,until-s.time):0;
  const replaces=!!current&&current.id!==id;
  let reason='';if(!G.count(id))reason='背包沒有這件物品。';else if(!it.food&&!def)reason='這件物品不能食用。';else if(!def&&!restore)reason='理智已滿，不會消耗補給。';else if(def&&minutes<=0)reason='已到休息時間，請先回宿舍過夜。';else if(current?.id===id&&remaining>=minutes-.01&&!restore)reason='相同增益的有效時間尚未減少，不需要重複食用。';
  return {id,usable:!reason,reason,def,current,restore,nominal:it.food||0,remaining,until,minutes,replaces};
 };
 G.foodGuide=()=>Object.entries(FOOD_BUFFS).map(([id,b])=>({id,...b}));
}
