// 來源以本作實際資料表反向建立，避免道具說明與商店、配方、掉落不同步。
import * as D from './data.js';
import { FOOD_BUFFS } from './life-data.js';
import { VISITORS } from './visitor-data.js';
const catalog = new Map(), seasons = ['春', '夏', '秋', '冬'];
const regions = { grass: '草原', farm: '農田', forest: '森林', sand: '礦區', beach: '海灘', any: '各地草地' };
export const RARITIES = ['常見', '少見', '稀有', '珍稀', '傳說'];
export const TYPES = { tool:'工具',seed:'種苗',crop:'食材',meat:'肉類',mat:'材料',food:'料理／補給',place:'灌溉',machine:'設施',decor:'家具',animal:'畜養動物',fish:'漁獲',bug:'蟲類',relic:'遺物',permit:'開採資格',scout:'偵察',feed:'飼料',box:'盲盒',gift:'禮物',bait:'魚餌',tackle:'釣具',sapling:'樹苗',fert:'肥料',artisan:'加工品',future:'期貨' };
function build() {
  const source = new Map(Object.keys(D.ITEMS).map(id => [id, new Set()]));
  const add = (id, text) => source.get(id)?.add(text);
  for (const id of ['hoe','can','axe','pick','rod','net','seed_rice','seed_licorice','biscuit','m_trap']) add(id, '開始新生活時持有');
  for (const item of D.SHOP) add(item.id, `傑西卡雜貨店（第 ${item.unlock || 1} 天起）`);
  for (const npc of D.MERCHANTS) {
    for (const id of npc.m.sells || []) add(id, npc.m.title);
    const pool = npc.m.kind === 'catalog' ? D.CATALOG : npc.m.kind === 'art' ? D.PAINTINGS : npc.m.kind === 'black' ? D.BLACK.map(x=>x[0]) : [];
    for (const id of pool) add(id, `${npc.m.title}輪替商品`);
  }
  for(const v of VISITORS)for(const e of v.pool)add(e.id,`${v.name}流動攤位（${v.place}，不定期限量輪替${e.minDay>1?'，第 '+e.minDay+' 天起':''}）`);
  for(const id of Object.keys(D.FRUITS))add(id,'季節採集林當季採集，每日三處各一次');
  for(const id of ['crab','water','shard'])add(id,'潮間帶小島退潮採集（06:00～10:00、18:00～22:00，每日各處一次）');
  for (const id of D.BASIC_FURNITURE) add(id, '雜貨店家具');
  for (const crop of Object.values(D.CROPS)) add(crop.item, `種植${crop.name}（${crop.seasons.map(s=>seasons[s]).join('、')}當季，${crop.days} 天成熟${crop.regrow ? `，之後每 ${crop.regrow} 天再收成` : ''}）`);
  for (const rock of Object.values(D.ROCKS)) for (const [id,,, p] of rock.drops) add(id, `開採${rock.name}${p < 1 ? '時機率掉落' : ''}${rock.permit ? `，需${D.ITEMS[rock.permit].name}` : ''}`);
  for (const id of ['licorice','mushroom','pepper','egg']) add(id, '森林野外採集');
  add('horn','南方森林稀有採集'); add('junk','海灘採集或釣魚時偶爾取得'); add('wood','砍伐樹木、搖樹');
  const daily = { m_planterx:['rice',3],d_greenbox:['rice',1],m_pump:['water',3],m_wood:['wood',5],m_stone:['rock',4],m_iron:['iron',2] };
  for (const [machine,[id,n]] of Object.entries(daily)) add(id, `${D.ITEMS[machine].name}每天產出 ${n} 份`);
  add('gold','冶鑄台投入清水＋材料，隔夜收取');
  for (const id of ['ori','wood','sugar','ori2','rock','junk']) add(id,'製造站派駐產物');
  for (const recipe of D.RECIPES) add(recipe.out, `製造站：${recipe.need.map(([id,n])=>`${D.ITEMS[id].name}×${n}`).join('＋')}${recipe.lock ? `；配方可向${D.NPCS.find(n=>n.id===D.UNLOCKS[recipe.lock]?.[1])?.name || '商人'}學習` : ''}`);
  for (const [region, animals] of Object.entries(D.TRAP_TABLE)) for (const [id] of animals) add(id, `${regions[region]}放置${D.ITEMS[id].big ? '高級捕獵籠' : '捕獵籠'}，過夜後捕獲`);
  for (const [animal, def] of Object.entries(D.ANIMALS)) for (const [id] of [...def.out, ...(def.rare ? [[def.rare[0]]] : [])]) add(id, `畜養${def.name}，每天機率產出`);
  for (const bug of D.BUGS) add(bug.id, `${regions[bug.hab]}使用捕蟲網${bug.night ? '；19:00 後限定' : ''}${bug.rain ? '；雨天限定' : ''}${bug.sun ? '；晴天 10:00～16:00' : ''}${bug.wind ? '；強風天限定' : ''}`);
  for (const [pool, area] of [[D.FISH,'池塘'],[D.SEA_FISH,'海岸／棧橋']]) for (const fish of pool) add(fish.id, `${area}釣魚${fish.lv ? `；釣魚等級＋釣竿階級至少 ${fish.lv}` : ''}${fish.night ? '；夜晚較常出現' : ''}${fish.rain ? '；雨天較常出現' : ''}`);
  for (const npc of D.NPCS) for (const [trust,[id,n]] of Object.entries(npc.gifts || {})) add(id, `${npc.name}信賴 ${trust}% 回禮 ×${n}`);
  for (const bundle of D.BUNDLES) { if(bundle.reward.item)add(bundle.reward.item[0],`完成「${bundle.name}」補給委託`);if(bundle.reward.relic)add(bundle.reward.relic,`完成「${bundle.name}」補給委託`); }
  add(D.BUNDLE_FINAL.item[0],'完成全部補給委託');
  for(const fest of D.FESTIVALS)for(const [,[id]]of fest.prizes)add(id,`${fest.name}積分獎勵`);
  for(const reward of D.DEX_REWARDS)if(reward.item)add(reward.item[0],`圖鑑取得 ${reward.n} 種獎勵`);
  for(const [id]of D.MBOX)add(id,'開啟駄獸盲盒');
  for(const [id]of D.TREASURE)if(source.has(id))add(id,'挖掘埋沒金屬箱');
  for(const [id,it]of Object.entries(D.ITEMS))if(it.type==='relic')add(id,'埋沒金屬箱中偶爾取得未持有的遺物');
  for(const id of ['biscuit','ap_tea','f_ration','seed_pepper','seed_mush','feed','glow','ap_bun'])add(id,'信賴幹員的來信禮物');
  for (const [id, f] of Object.entries(D.FRUITS)) add(id, `${D.ITEMS['tree_' + id].name}長成後，${seasons[f.season]}天每天結果`);
  for (const [id, it] of Object.entries(D.ITEMS)) {
    if(it.furni)add(id,'傑西卡雜貨店：官方家具型錄（依系列選購）');
    if (it.q) add(id, `收成${D.ITEMS[it.base].name}時機率出現（農耕等級、基礎肥料提高機率）`);
    if (it.type === 'artisan') add(id, `${id.startsWith('drink_') ? '發酵槽放入' : '保存罐放入'}${D.ITEMS[it.from].name}`);
  }
  for (const r of D.MUSEUM_REWARDS) if (r.item) add(r.item[0], `羅德島資料室收藏 ${r.n} 件獎勵`);
  add('ori_future','週日 12:00 前在雜貨店「期貨」分頁購買'); add('ori_future_x','源石錠期貨放超過一週');
  for(const id of ['ap10','ap60','ap80'])add(id,'目前不常態販售；保留舊持有物與既有獎勵');
  add('shard','向流星許願，隔天到海灘採集'); add('box','完成當日全部目標'); add('f_odd','目前版本尚未開放取得途徑');
  for(const [id,it]of Object.entries(D.ITEMS)) {
    const bug=D.BUGS.find(x=>x.id===id), fish=[...D.FISH,...D.SEA_FISH].find(x=>x.id===id);
    const weight=bug?.w ?? fish?.w;
    let rarity=weight != null ? (weight<=1?5:weight<=4?4:weight<=10?3:weight<=20?2:1) : it.type==='relic'?4:it.type==='permit'?3:it.big?4:(it.sell||0)>=800?4:(it.sell||0)>=250?3:(it.sell||0)>=80?2:1;
    const used=D.RECIPES.filter(r=>r.need.some(([material])=>material===id)).map(r=>D.ITEMS[r.out].name);
    let use=it.desc || '可在終端查看相關操作。';
    if(used.length)use += ` 製作用途：${used.slice(0,5).join('、')}${used.length>5?'等':''}。`;
    if(it.type==='animal'){const a=D.ANIMALS[id];use+=` 放入${it.big?'大型獸欄':'獸欄'}，每日餵食與撫摸；產物：${a.out.map(([out,n])=>`${D.ITEMS[out].name}×${n}`).join('／')}${a.rare?`，稀有產物：${D.ITEMS[a.rare[0]].name}`:''}。`;}
    if(FOOD_BUFFS[id])use+=' 可在背包查看食用／飲用預覽，確認替換與到期時間。';
    if(['crop','meat','fish'].includes(it.type)&&!it.food)use+=' 本作作為食材或收藏，不能直接食用。';
    if(it.type==='bait'||it.type==='tackle')use+=' 在終端「漁具」分頁裝備；放在背包內才會生效。';
    if(it.type==='decor'||it.type==='machine'||it.type==='place')use+=' 拿在手上對空地使用部署，十字鎬可回收。';
    if(D.MUSEUM_MINERALS.includes(id)||it.type==='fish'||it.type==='bug')use+=' 可以捐贈給羅德島資料室。';
    catalog.set(id,{id,name:it.name,type:TYPES[it.type]||it.type,rarity,rarityName:RARITIES[rarity-1],sources:[...source.get(id)],use});
  }
}
export function itemGuide(id) { if(!catalog.size)build();return catalog.get(id); }
