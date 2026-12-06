// ───────── 兩作生活系統：倉庫、技能專精、料理、漁具、每週大型委託 ─────────
import { ITEMS, RECIPES, UNLOCKS } from './data.js';
import { BRANCHES, SKILL_TIERS, FOOD_BUFFS, WEEKLY_ORDERS } from './life-data.js';
import { itemGuide } from './item-guide.js';

export function installLifeSystems(G, UI) {
  const S=()=>G.state;
  G.BRANCHES=BRANCHES;G.SKILL_TIERS=SKILL_TIERS;G.FOOD_BUFFS=FOOD_BUFFS;G.itemGuide=itemGuide;
  G.initLifeState=s=>{
    s.storage ||= {};s.storageCapacity ||= 60;s.specializations ||= {};s.weeklyHistory ||= [];
    s.fishingGear ||= {bait:null,tackle:null,uses:0};s.buff ||= null;
    for(const skill of Object.keys(BRANCHES)){
      const p=s.specializations[skill];
      s.specializations[skill]=p&&BRANCHES[skill].some(b=>b.id===p.branch)?{branch:p.branch,rank:Math.max(0,Math.min(3,p.rank|0))}:{branch:null,rank:0};
    }
    G.syncWeekly();
  };
  G.inventoryBatch=fn=>{G.inventoryBatchDepth=(G.inventoryBatchDepth||0)+1;try{return fn();}finally{if(!--G.inventoryBatchDepth)UI.hotbar();}};
  // 動森：倉庫整疊收納、同類歸位與擴建；工具保留在口袋。
  G.storageCount=id=>S().storage?.[id]||0;
  G.salePrice=id=>id==='ori_future'?G.turnipPrice():Math.round((ITEMS[id]?.sell||0)*(1+(ITEMS[id]?.type==='fish'?G.perk('fish','trade'):0)));
  // 品質作物（_q1/_q2）一併計入；扣除時先口袋後倉庫、先一般品質
  G.craftCount=id=>G.variants(id).reduce((a,x)=>a+G.count(x)+G.storageCount(x),0);
  // 先排出實際品質與來源；容量試算、扣料和委託退款共用同一份明細。
  G.supplyPlan=(id,n)=>{if(!Number.isSafeInteger(n)||n<=0)return null;const plan={inventory:[],storage:[]};let left=n;for(const field of ['inventory','storage'])for(const x of G.variants(id)){const k=Math.min(left,field==='inventory'?G.count(x):G.storageCount(x));if(k){plan[field].push([x,k]);left-=k;}}return left?null:plan;};
  G.consumeSupplies=(id,n)=>{const plan=G.supplyPlan(id,n);if(!plan)return false;for(const[x,k]of plan.inventory)G.removeItem(x,k);for(const[x,k]of plan.storage){S().storage[x]-=k;if(!S().storage[x])delete S().storage[x];}return plan;};
  G.store=(id,n=Infinity)=>{
    if(n!==Infinity&&(!Number.isInteger(n)||n<=0))return false;
    if(!ITEMS[id]||ITEMS[id].type==='tool')return false;
    const s=S(),amount=Math.min(G.count(id),n);if(!(amount>0))return false;
    if(!s.storage[id]&&Object.keys(s.storage).length>=s.storageCapacity){UI.toast(null,'倉庫種類格已滿，可擴建或取出整疊物資。');return false;}
    G.removeItem(id,amount);s.storage[id]=(s.storage[id]||0)+amount;return true;
  };
  G.withdraw=(id,n=Infinity)=>{if(n!==Infinity&&(!Number.isInteger(n)||n<=0))return 0;const amount=Math.min(G.storageCount(id),n);if(!(amount>0))return 0;const got=G.addItem(id,amount,true);S().storage[id]-=got;if(!S().storage[id])delete S().storage[id];return got;};
  G.storeMany=matching=>G.inventoryBatch(()=>{for(const slot of [...S().inv])if(slot&&(!matching||G.storageCount(slot.id)))G.store(slot.id);});
  G.expandStorage=()=>{const s=S(),cost=1500+(s.storageCapacity-60)*30;if(s.storageCapacity>=180)return false;if(s.money<cost){UI.toast(null,`擴建需要 ${cost} 龍門幣。`);return false;}G.money(-cost);s.storageCapacity+=30;return true;};
  G.sortInventory=()=>{
    const s=S(),stacked=new Map(),tools=[];
    for(const slot of s.inv)if(slot){if(ITEMS[slot.id].type==='tool')tools.push({...slot});else stacked.set(slot.id,(stacked.get(slot.id)||0)+slot.n);}
    const sorted=[...stacked].map(([id,n])=>({id,n})).sort((a,b)=>ITEMS[a.id].type.localeCompare(ITEMS[b.id].type)||ITEMS[a.id].name.localeCompare(ITEMS[b.id].name,'zh-Hant'));
    const entries=[...tools,...sorted];s.inv=entries.concat(Array(Math.max(0,s.inv.length-entries.length)).fill(null));UI.hotbar();
  };
  G.perk=(skill,effect)=>{const p=S()?.specializations?.[skill];if(!p||p.branch!==effect)return 0;return BRANCHES[skill].find(b=>b.id===effect).effects.slice(0,p.rank).reduce((a,b)=>a+b,0);};
  G.learnSkill=(skill,branch)=>{
    const p=S().specializations[skill],definition=BRANCHES[skill]?.find(b=>b.id===branch);if(!p||!definition)return false;
    if(p.branch&&p.branch!==branch){UI.toast(null,'這項技能已選擇另一條專精，可先重置再選。');return false;}
    const points=Math.floor(G.skillLv(skill)/2)-p.rank;
    if(p.rank>=3||points<1||G.skillLv(skill)<SKILL_TIERS[p.rank]){UI.toast(null,'技能等級或專精點數不足。');return false;}
    p.branch=branch;p.rank++;return true;
  };
  G.resetSkill=skill=>{const p=S().specializations[skill];if(!p?.rank)return false;if(S().money<500){UI.toast(null,'重置需要 500 龍門幣。');return false;}G.money(-500);p.branch=null;p.rank=0;return true;};
  G.equipFishing=id=>{
    const it=ITEMS[id];if(!it||!G.count(id)||!['bait','tackle'].includes(it.type))return false;
    const gear=S().fishingGear;if(it.type==='tackle'&&gear.tackle!==id&&gear.uses){UI.toast(null,'已使用的釣具請先用完，再更換新釣具。');return false;}gear[it.type]=id;return true;
  };
  G.unequipFishing=kind=>{if(kind==='tackle'&&S().fishingGear.uses){UI.toast(null,'已使用的釣具會保留耐久，裝備仍可繼續使用。');return false;}S().fishingGear[kind]=null;return true;};
  G.prepareFishing=()=>{
    const gear=S().fishingGear,bait=G.count(gear.bait)?gear.bait:null,tackle=G.count(gear.tackle)?gear.tackle:null;
    // 拋竿時計算：綠框相加，等待與流失減免和魚餌／釣具相乘；稀有權重不保證出貨。
    const effects={wait:(bait==='bait_mix'?.75:1)*Math.max(.2,1-G.foodBonus('fishwait')),rare:(bait==='bait_rare'?1.5:1)*(1+G.foodBonus('rare')),bar:(tackle==='tackle_float'?.06:0)+G.foodBonus('fish'),loss:(tackle==='tackle_hook'?.7:1)*Math.max(.2,1-G.foodBonus('fishloss'))};
    G.inventoryBatch(()=>{
      if(bait)G.removeItem(bait,1);
      if(tackle){gear.uses++;if(gear.uses>=ITEMS[tackle].durability){G.removeItem(tackle,1);gear.uses=0;gear.tackle=null;UI.toast(null,`${ITEMS[tackle].name}已耗盡耐久，請製作或準備新的釣具。`);}}
    });
    return effects;
  };
  G.syncWeekly=()=>{
    const s=S(),week=Math.floor((s.day-1)/7);if(s.weekly?.week===week)return;
    const previous=s.weekly;
    if(previous?.active&&!previous.done){for(const [id,n]of Object.entries(previous.inputs||previous.progress||{}))s.storage[id]=(s.storage[id]||0)+n;UI.toast(null,'上週未完成委託的已交物資已退回倉庫。');}
    const pool=WEEKLY_ORDERS.filter(o=>(o.minWeek||0)<=week&&(!o.permit||s.relics.includes(o.permit)));
    const offers=Array.from({length:Math.min(3,pool.length)},(_,i)=>pool[(week+i)%pool.length].id);
    s.weekly={week,offers,active:null,progress:{},inputs:{},done:false};
  };
  G.weeklyOffers=()=>{G.syncWeekly();return S().weekly.offers.map(id=>WEEKLY_ORDERS.find(o=>o.id===id));};
  G.activeWeekly=()=>WEEKLY_ORDERS.find(o=>o.id===S().weekly?.active);
  G.acceptWeekly=id=>{G.syncWeekly();const w=S().weekly;if(w.active||w.done||!w.offers.includes(id))return false;w.active=id;return true;};
  G.deliverWeekly=id=>{
    G.syncWeekly();const w=S().weekly,order=G.activeWeekly();if(!order||w.done)return false;
    const line=order.need.find(([it])=>it===id);if(!line)return false;
    const n=Math.min(line[1]-(w.progress[id]||0),G.craftCount(id));if(n<=0)return false;
    G.inventoryBatch(()=>{const plan=G.consumeSupplies(id,n);w.inputs||={...w.progress};for(const[x,k]of [...plan.inventory,...plan.storage])w.inputs[x]=(w.inputs[x]||0)+k;w.progress[id]=(w.progress[id]||0)+n;});
    if(order.need.every(([it,required])=>(w.progress[it]||0)>=required)){
      w.done=true;S().weeklyHistory.push({week:w.week,id:order.id});G.money(order.money);S().stats.earned+=order.money;G.gainXp(...order.xp);
      if(order.unlock&&!S().unlocked.includes(order.unlock))S().unlocked.push(order.unlock);
      UI.toast(null,`大型委託完成：${order.name}！獲得 ${order.money} 龍門幣${order.unlock?'與漁具配方':''}。`);
    }
    return true;
  };
  // 星露谷式鄰近收納取料：製作可以從倉庫取材料，容量仍以成品實際放入背包試算。
  G.canCraft=r=>(!r.lock||S().unlocked.includes(r.lock))&&r.need.every(([id,n])=>G.craftCount(id)>=n);
  G.craft=r=>{
    if(!G.canCraft(r))return false;
    const refund=ITEMS[r.out].type==='food'&&S().relics.includes('r_cook')&&Math.random()<.15;
    const consumed=refund?[]:r.need.flatMap(([id,n])=>G.supplyPlan(id,n).inventory);
    if(!G.canReceive(r.out,r.n,consumed)){UI.toast(null,'背包放不下成品，請先騰出空間。');return false;}
    G.inventoryBatch(()=>{if(!refund)for(const [id,n]of r.need)G.consumeSupplies(id,n);G.addItem(r.out,r.n);});
    if(refund)UI.toast(null,'料理材料已全數返還。');return true;
  };
}
