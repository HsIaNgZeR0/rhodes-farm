// 星露谷式餐點＋飲品雙增益；所有數值均為本作經營規則，不是原作道具效果。
import { ITEMS,QUALITY_BASE } from './data.js';
export const FOOD_BUFFS={};
const meal=(name,minutes,effects)=>({name,minutes,channel:'meal',...effects});
const dishes={
 f_crabrice:meal('漁獲心得',360,{fish:.08,fishwait:.15}),
 f_smoked:meal('礦區補給',360,{mine:.2,energy:.15}),
 f_sashimi:meal('尋找稀有漁獲',300,{rare:.4,fishloss:.2}),
 f_wrap:meal('輕裝出發',360,{speed:.2}),
 f_hunter:meal('野外準備',360,{forage:.3,speed:.08}),
 f_pie:meal('田間午餐',360,{farm:.3,energy:.15}),
 f_mixrice:meal('深層開採',480,{mine:.35,energy:.2}),
 f_jerky:meal('安靜追蹤',360,{stealth:.3,reach:.15}),
 f_crabsteam:meal('海岸捕撈',480,{fish:.12,fishloss:.25}),
 f_egg:meal('節力作業',360,{energy:.25}),
 f_yan:meal('長途採集',480,{forage:.35,energy:.15}),
 f_feast:meal('盛宴',480,{speed:.15,farm:.3,forage:.3,energy:.2}),
 f_eastern:meal('精細捕捉',480,{reach:.4,stealth:.25}),
 f_laterano:meal('從容收竿',480,{fish:.08,rare:.25,energy:.15}),
 ap_pie:meal('精細農務',360,{quality:.15,energy:.1}),
 ap_niangao:meal('甜味補給',420,{forage:.25,speed:.1}),
 ap_hotpot:meal('熱辣開採',480,{mine:.3,speed:.15,energy:.15}),
 ap_bun:meal('熱食出發',300,{speed:.12,energy:.1}),
 ap_can:meal('快速垂釣',300,{fish:.07,fishwait:.25}),
 ap_tea:meal('靜心觀察',480,{stealth:.35,reach:.15}),
};
// 製程為遊戲中的發酵槽；不同原料對應不同作業需求，成品沿用既有自繪圖示。
const drinks={rice:{energy:.1,speed:.05},licorice:{energy:.15},mushroom:{stealth:.15},pepper:{mine:.12},cherry:{quality:.08},peach:{forage:.15},apple:{fish:.04,rare:.1},orange:{speed:.1}};
const pct=n=>Math.round(n*100);
const labels={speed:v=>`移速 +${pct(v)}%`,energy:v=>`工具與採集理智消耗降低 ${pct(v)}%`,farm:v=>`農田收成額外 +1 機率提高 ${pct(v)} 個百分點`,forage:v=>`野外採集加倍機率提高 ${pct(v)} 個百分點`,mine:v=>`主要礦物額外 +1 機率提高 ${pct(v)} 個百分點`,fish:v=>`釣魚綠框占比 +${pct(v)} 個百分點`,fishwait:v=>`等待上鉤時間縮短 ${pct(v)}%`,fishloss:v=>`魚離框時進度流失降低 ${pct(v)}%`,rare:v=>`稀有漁獲抽選權重 +${pct(v)}%（不是保底）`,stealth:v=>`生物警戒距離降低 ${pct(v)}%`,reach:v=>`捕蟲網距離 +${v} 格`,quality:v=>`農田收成金星機率提高 ${pct(v)} 個百分點`};
export const foodEffectText=b=>Object.entries(labels).filter(([k])=>b[k]).map(([k,f])=>f(b[k])).join('、');
export const foodDuration=minutes=>`${minutes} 遊戲分鐘（約 ${(minutes*7/600).toFixed(1)} 分鐘實際遊玩；介面暫停時計時也暫停）`;
export const foodChannel=b=>b.channel==='drink'?'飲品':'餐點';
for(const [id,b]of Object.entries(dishes)){if(id==='ap_tea')b.channel='drink';FOOD_BUFFS[id]=b;}
for(const id of QUALITY_BASE){
 const it=ITEMS['drink_'+id];it.sell=Math.round(ITEMS[id].sell*3.5+80);
 FOOD_BUFFS['drink_'+id]={name:it.name,minutes:360,channel:'drink',...drinks[id]};
 ITEMS['jam_'+id].desc+=` 加工商品，供出售或送禮，不能直接食用。基礎售價 ${ITEMS['jam_'+id].sell} 龍門幣；高品質原料不提高成品售價。`;
}
for(const [id,b]of Object.entries(FOOD_BUFFS)){
 b.text=foodEffectText(b);const it=ITEMS[id],intro=(it.desc||'').replace(/(?:吃下)?回復\s*\d+\s*理智[^。]*。?/g,'').trim();
 it.food=0;it.desc=intro+` 本作${foodChannel(b)}增益：${b.text}。持續 ${foodDuration(b.minutes)}，過夜清除。同類替換，不同類可共存；不恢復理智。`;
 if(b.channel==='drink')it.desc+=` 基礎售價 ${it.sell} 龍門幣，也可出售或送禮。`;
}
for(const [id,restore,price,sell]of [['biscuit',35,80,35],['f_ration',65,190,65]]){
 const it=ITEMS[id];it.food=restore;it.price=price;it.sell=sell;it.desc=`日常理智補給：恢復 ${restore} 理智，超出上限部分不保留；理智已滿時不會消耗。不替換餐點或飲品增益。`;
}
ITEMS.f_odd.food=0;ITEMS.f_odd.desc='失敗料理。目前沒有正常取得途徑，也沒有恢復或增益效果；僅供收藏或低價出售，不能食用。';
ITEMS.m_keg.desc='先拿著作物或果實，再對發酵槽互動投入 1 個，3 天後取得 1 瓶發酵飲。可飲用並與餐點搭配，或出售賺取較高收益。高品質原料不增加成品數量、品質或售價，建議投入一般品質。（自繪圖示）';
ITEMS.m_jar.desc='先拿著作物或果實，再對保存罐互動投入 1 個，2 天後取得 1 份果醬／醃漬品，適合短週轉出售或送禮；不能直接食用。高品質原料不增加成品品質與售價。（自繪圖示）';
