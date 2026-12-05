// 玩法參考兩作；技能、料理效果與稀有度是本作的經營規則，不是原作幹員能力。
import { ITEMS, RECIPES, UNLOCKS, SKILLS, MERCHANTS, SHOP } from './data.js';

// 星露谷：進食後獲得限時料理增益，新的料理替換目前增益。
export const FOOD_BUFFS = {};
const dishes = {
  f_crabrice:{name:'漁獲心得',fish:.05,minutes:180,text:'釣魚綠框加大 5%'},
  f_smoked:{name:'礦區補給',mine:.15,minutes:180,text:'主要礦物額外產出機率 +15%'},
  f_sashimi:{name:'穩定收竿',fish:.04,minutes:180,text:'釣魚綠框加大 4%'},
  f_wrap:{name:'輕裝出發',speed:.15,minutes:180,text:'移動速度 +15%'},
  f_hunter:{name:'野外準備',forage:.15,minutes:180,text:'採集額外產出機率 +15%'},
  f_pie:{name:'田間午餐',farm:.15,minutes:180,text:'收成額外產出機率 +15%'},
  f_mixrice:{name:'開採準備',mine:.2,minutes:180,text:'主要礦物額外產出機率 +20%'},
  f_jerky:{name:'安靜追蹤',stealth:.2,minutes:180,text:'生物警戒距離降低 20%'},
  f_crabsteam:{name:'海岸捕撈',fish:.07,minutes:240,text:'釣魚綠框加大 7%'},
  f_egg:{name:'農務精神',farm:.12,minutes:180,text:'收成額外產出機率 +12%'},
  f_yan:{name:'採集手感',forage:.2,minutes:180,text:'採集額外產出機率 +20%'},
  f_feast:{name:'盛宴',speed:.1,farm:.15,forage:.15,minutes:240,text:'移動速度 +10%、收成與採集額外產出機率 +15%'},
  f_eastern:{name:'精細捕捉',reach:.25,stealth:.15,minutes:240,text:'捕蟲網距離 +0.25 格、生物警戒距離降低 15%'},
  f_laterano:{name:'從容出發',speed:.1,fish:.04,minutes:240,text:'移動速度 +10%、釣魚綠框加大 4%'},
  ap_pie:{name:'田園點心',farm:.1,minutes:180,text:'收成額外產出機率 +10%'},
  ap_niangao:{name:'甜味補給',forage:.12,minutes:180,text:'採集額外產出機率 +12%'},
  ap_hotpot:{name:'熱辣開採',mine:.2,speed:.05,minutes:240,text:'主要礦物額外產出機率 +20%、移動速度 +5%'},
  ap_bun:{name:'熱食出發',speed:.08,minutes:180,text:'移動速度 +8%'},
  ap_can:{name:'海岸準備',fish:.04,minutes:180,text:'釣魚綠框加大 4%'},
  ap_tea:{name:'靜心觀察',stealth:.25,minutes:240,text:'生物警戒距離降低 25%'},
};
for(const [id,it]of Object.entries(ITEMS)){
  if(it.type!=='food')continue;
  if(['ap10','ap60','ap80'].includes(id))continue; // 原作應急藥劑保留用途，退出常態販售。
  const intro=(it.desc||'').replace(/(?:吃下)?回復\s*\d+\s*理智[^。]*。?/g,'').trim();
  if(id==='biscuit'||id==='f_ration'){
    it.food=id==='biscuit'?35:65;it.price=id==='biscuit'?80:180;
    it.desc=intro+' 回復 '+it.food+' 理智；日常補給食品，不替換料理增益。';
  }else{
    const buff=dishes[id]||{name:'餐後散步',speed:.05,minutes:120,text:'移動速度 +5%'};
    FOOD_BUFFS[id]=buff;it.food=0;it.desc=intro+' 本作料理增益：'+buff.text+'，持續 '+buff.minutes+' 遊戲分鐘；不直接恢復理智。';
  }
}
for(let i=SHOP.length-1;i>=0;i--)if(['ap10','ap60','ap80'].includes(SHOP[i].id))SHOP.splice(i,1);
if(!SHOP.some(it=>it.id==='biscuit'))SHOP.push({id:'biscuit',unlock:1});

// 星露谷：等級解鎖互斥專精；本作延伸為三階分支。
export const BRANCHES = {
  farm: [{ id: 'yield', name: '豐收', effects: [.08, .12, .15], text: '收成額外產出機率' }, { id: 'energy', name: '節力耕作', effects: [.1, .1, .1], text: '農耕工具理智消耗降低' }],
  mine: [{ id: 'yield', name: '礦脈辨識', effects: [.08, .12, .15], text: '主要礦物額外產出機率' }, { id: 'energy', name: '精準敲擊', effects: [.1, .1, .1], text: '十字鎬理智消耗降低' }],
  forage: [{ id: 'yield', name: '採集眼光', effects: [.08, .12, .15], text: '野外採集加倍機率' }, { id: 'speed', name: '熟悉小徑', effects: [.03, .04, .05], text: '移動速度' }],
  fish: [{ id: 'bar', name: '穩定控竿', effects: [.02, .03, .04], text: '釣魚綠框大小' }, { id: 'trade', name: '漁獲行家', effects: [.05, .1, .15], text: '漁獲出售價格' }],
  bug: [{ id: 'reach', name: '捕捉技巧', effects: [.08, .12, .15], text: '捕蟲網額外距離（格）' }, { id: 'stealth', name: '安靜接近', effects: [.12, .18, .2], text: '生物警戒距離降低' }],
};
export const SKILL_TIERS = [2, 5, 8];
export const SKILL_NAMES = Object.fromEntries(Object.entries(SKILLS).map(([key, value]) => [key, value.name]));

// 魚餌與釣具採星露谷的準備與搭配玩法；沒有相符官方道具，圖示為自繪 SVG。
Object.assign(ITEMS, {
  bait_mix: { name: '混合魚餌', type: 'bait', icon: 'svg:bait', sell: 8, price: 25, desc: '本作自製魚餌。每次成功拋竿消耗 1 份，等待上鉤時間縮短 25%。' },
  bait_rare: { name: '精製魚餌', type: 'bait', icon: 'svg:baitrare', sell: 24, price: 70, desc: '每次成功拋竿消耗 1 份。稀有漁獲的抽選權重提高 50%，仍需達到釣魚等級要求。' },
  tackle_float: { name: '穩定浮標', type: 'tackle', icon: 'svg:float', sell: 100, price: 350, durability: 30, desc: '本作自製釣具。釣魚綠框加大 6%，可使用 30 次有效拋竿。' },
  tackle_hook: { name: '緩衝魚鉤', type: 'tackle', icon: 'svg:hook', sell: 180, price: 600, durability: 30, desc: '魚離開綠框時，進度流失降低 30%。可使用 30 次有效拋竿。' },
});
RECIPES.push(
  { out: 'bait_mix', n: 5, need: [['rice', 1], ['licorice', 1]] },
  { out: 'bait_rare', n: 5, need: [['bait_mix', 5], ['mushroom', 2]], lock: 'bait_rare' },
  { out: 'tackle_float', n: 1, need: [['wood', 5], ['iron', 2]] },
  { out: 'tackle_hook', n: 1, need: [['iron', 3], ['iron2', 1]], lock: 'tackle_hook' },
  { out: 'm_pen2', n: 1, need: [['wood', 45], ['rock', 20], ['iron', 8]] },
);
UNLOCKS.bait_rare = [1200, 'skadi']; UNLOCKS.tackle_hook = [1800, 'skadi'];
MERCHANTS.find(n=>n.id==='skadi').m.unlocks=['bait_rare','tackle_hook'];

// 星露谷：每週更新的大型特別訂單，本作允許分批交付並退還逾期材料。
export const WEEKLY_ORDERS = [
  { id: 'staple', name: '本週食材補給', need: [['rice', 12], ['licorice', 10]], money: 1800, xp: ['farm', 50], unlock: 'bait_rare', desc: '準備常用食材，維持聚落的餐食供應。' },
  { id: 'repair', name: '設施維護物資', need: [['wood', 45], ['rock', 20], ['ori', 12]], money: 2200, xp: ['mine', 50], unlock: 'tackle_hook', desc: '收集工程材料，供後勤部維護設施。' },
  { id: 'ecology', name: '草原生態普查', need: [['bug_slime', 4], ['bug_jaw', 2], ['fish_crab', 3]], money: 2400, xp: ['bug', 70], desc: '提交常見物種，補全本週觀察紀錄。' },
  { id: 'meals', name: '外勤餐食準備', need: [['f_ration', 6], ['water', 12]], money: 2800, xp: ['forage', 70], minWeek: 1, desc: '製作乾糧與清水，準備下一輪外勤補給。' },
  { id: 'metal', name: '冶鑄支援計畫', need: [['iron', 12], ['gold', 5], ['water', 8]], money: 3800, xp: ['mine', 90], minWeek: 1, permit: 'map_iron', desc: '協助冶鑄台持續運作，提交開採與加工成果。' },
  { id: 'coast', name: '海岸物種調查', need: [['fish_ray', 4], ['sea_hond', 3], ['sea_diaman', 3]], money: 3000, xp: ['fish', 80], minWeek: 1, desc: '沿海岸與棧橋收集常見海岸生物。' },
];
