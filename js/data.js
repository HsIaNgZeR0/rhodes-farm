// 遊戲資料：道具、作物、配方、商店、幹員（NPC）與台詞。
// 圖示取自明日方舟官方道具圖（yuanyan3060/ArknightsGameResource），小人為 PRTS 基建 Spine。
export const ICON = id => `assets/item/${id}.png`;

export const ITEMS = {
  // 工具（圖示為自繪 SVG）
  hoe:   { name: '鋤頭', type: 'tool', desc: '翻土，把草地變成可以播種的耕地。' },
  can:   { name: '澆水壺', type: 'tool', desc: '替耕地澆水。對著水面使用可以裝滿。' },
  axe:   { name: '斧頭', type: 'tool', desc: '砍樹，取得褐素纖維。' },
  pick:  { name: '十字鎬', type: 'tool', desc: '敲碎源石礦岩，取得礦物。' },
  // 種子（圖示沿用作物圖，介面會加上「種」字角標）
  seed_sugar:   { name: '代糖甜菜種子', type: 'seed', crop: 'sugar', icon: 'MTL_SL_STRG1', price: 20, desc: '3 天成熟。最適合新手的作物。' },
  seed_mush:    { name: '觀賞菌菇孢子', type: 'seed', crop: 'mush', icon: 'act12d6_token_mushroom', price: 30, desc: '4 天成熟。芙蓉很喜歡。' },
  seed_petal:   { name: '晴空花種子', type: 'seed', crop: 'petal', icon: 'act18mini_token_petals', price: 45, desc: '5 天成熟。花瓣可入藥、可泡茶。' },
  seed_sap:     { name: '辣瓶樹苗', type: 'seed', crop: 'sap', icon: 'act16mini_token_sap', price: 70, desc: '6 天成熟，之後每 3 天可再採收。' },
  seed_ester:   { name: '酯果種子', type: 'seed', crop: 'ester', icon: 'MTL_SL_RUSH1', price: 90, desc: '7 天成熟。高價經濟作物。' },
  seed_alcohol: { name: '醇莓苗', type: 'seed', crop: 'alcohol', icon: 'MTL_SL_ALCOHOL1', price: 120, desc: '8 天成熟，之後每 3 天可再採收。' },
  // 作物
  sugar:   { name: '代糖', type: 'crop', icon: 'MTL_SL_STRG1', sell: 32, desc: '甜菜榨出的代糖。' },
  mushroom:{ name: '好看的蘑菇', type: 'crop', icon: 'act12d6_token_mushroom', sell: 48, desc: '顏色很漂亮，可以吃。' },
  petal:   { name: '碎花瓣', type: 'crop', icon: 'act18mini_token_petals', sell: 72, desc: '晴空花的花瓣。' },
  sap:     { name: '辣瓶樹水', type: 'crop', icon: 'act16mini_token_sap', sell: 64, desc: '辛辣的樹液，調味用。' },
  ester:   { name: '酯原料', type: 'crop', icon: 'MTL_SL_RUSH1', sell: 160, desc: '酯果壓出的原料。' },
  alcohol: { name: '扭轉醇', type: 'crop', icon: 'MTL_SL_ALCOHOL1', sell: 118, desc: '醇莓發酵而成。' },
  sweetie: { name: '「棠梨兒」', type: 'food', icon: 'act19mini_token_sweetie', sell: 40, food: 12, desc: '野外採集到的小果子。吃下回復 12 理智。' },
  // 礦物與材料
  ori:     { name: '源岩', type: 'mat', icon: 'MTL_SL_G1', sell: 8, desc: '敲碎礦岩取得。' },
  ori2:    { name: '固源岩', type: 'mat', icon: 'MTL_SL_G2', sell: 34, desc: '由源岩加工而成。' },
  iron:    { name: '異鐵碎片', type: 'mat', icon: 'MTL_SL_IRON1', sell: 24, desc: '異鐵礦岩中取得。' },
  iron2:   { name: '異鐵', type: 'mat', icon: 'MTL_SL_IRON2', sell: 88, desc: '由異鐵碎片熔鑄。' },
  ketone:  { name: '雙酮', type: 'mat', icon: 'MTL_SL_KETONE1', sell: 40, desc: '紫色晶簇中取得。' },
  mn:      { name: '輕錳礦', type: 'mat', icon: 'MTL_SL_MANGANESE1', sell: 66, desc: '稀有礦物。' },
  stone:   { name: '研磨石', type: 'mat', icon: 'MTL_SL_PG1', sell: 80, desc: '偶爾從礦岩中掉出。' },
  junk:    { name: '破損裝置', type: 'mat', icon: 'MTL_SL_BOSS1', sell: 50, desc: '埋在礦場裡的舊零件。' },
  fiber:   { name: '褐素纖維', type: 'mat', icon: 'MTL_SL_XW', sell: 6, desc: '砍樹取得的纖維。' },
  board:   { name: '固化纖維板', type: 'mat', icon: 'MTL_SL_XWB', sell: 34, desc: '由褐素纖維壓製。' },
  sugar2:  { name: '糖', type: 'mat', icon: 'MTL_SL_STRG2', sell: 112, desc: '精製的糖。' },
  ester2:  { name: '聚酸酯', type: 'mat', icon: 'MTL_SL_RUSH2', sell: 430, desc: '高價工業材料。' },
  // 料理（吃下回復理智）
  sugarcube: { name: '粗製糖塊', type: 'food', icon: 'act33side_token_sugar', sell: 70, food: 20, desc: '吃下回復 20 理智。' },
  biscuit:   { name: '彼得海姆熱銷餅乾', type: 'food', icon: 'act10d5_token_biscuit', sell: 20, food: 22, price: 60, desc: '吃下回復 22 理智。' },
  tea:       { name: '罐裝晌午茶', type: 'food', icon: 'act15side_token_tea', sell: 150, food: 32, desc: '吃下回復 32 理智。' },
  pancake:   { name: '美味的蜜餅', type: 'food', icon: 'act12d6_token_pancake', sell: 130, food: 45, desc: '吃下回復 45 理智。' },
  yumyum:    { name: '「生香」', type: 'food', icon: 'act40side_token_yumyum', sell: 300, food: 75, desc: '香氣四溢的大菜。吃下回復 75 理智。' },
  // 可放置
  sprinkler: { name: '自動灌溉裝置', type: 'place', icon: 'MTL_SL_BOSS2', sell: 120, desc: '放在耕地旁，每天早上自動替上下左右 4 格澆水。' },
  // 釣具與漁獲（圖示：官方敵人圖）
  rod: { name: '釣竿', type: 'tool', desc: '對著池塘使用來拋竿。魚上鉤（出現「！」）時再按一次使用，接著按住使用鍵讓綠色框罩住魚。' },
  fish_ray:   { name: '掠海漂移體', type: 'fish', icon: 'enemy_2025_syufo', sell: 40, desc: '池塘裡最常見的魚，平平地滑來滑去。' },
  fish_crab:  { name: '岩殼蟹', type: 'fish', icon: 'enemy_7006_xbcrab', sell: 60, desc: '背著石頭殼的螃蟹。' },
  fish_jelly: { name: '浮海飄航者', type: 'fish', icon: 'enemy_1150_dsjely', sell: 95, desc: '傍晚之後比較常見，像水母一樣漂著。' },
  fish_slide: { name: '底海滑動者', type: 'fish', icon: 'enemy_1148_dssbr', sell: 115, desc: '滑溜溜的，很難抓穩。' },
  fish_bone:  { name: '骨海漂流體', type: 'fish', icon: 'enemy_2021_syfish', sell: 160, desc: '雨天比較容易釣到。' },
  fish_turtle:{ name: '反殼龜', type: 'fish', icon: 'enemy_10133_pycrol', sell: 230, desc: '殼長反了的烏龜。' },
  fish_box:   { name: '箱形恐魚', type: 'fish', icon: 'enemy_2035_sybox', sell: 340, desc: '稀有的恐魚。斯卡蒂說可以吃。' },
  fish_chest: { name: '寶箱恐魚', type: 'fish', icon: 'enemy_10008_trbbox', sell: 900, desc: '傳說中的恐魚，肚子裡藏著寶物。' },
  garum: { name: '鹽鱗鹹鱗汁', type: 'food', icon: 'act39side_token_garum', sell: 160, food: 40, desc: '用魚熬出的鹹鮮醬汁。吃下回復 40 理智。' },
  // 家具（圖示：生息演算建築）
  d_bench:    { name: '簡約長椅', type: 'decor', icon: 'trap_612_xb2obch', comfort: 2, price: 300, sell: 100, desc: '可以坐下休息，慢慢回復理智。舒適度 +2。' },
  d_pot:      { name: '清幽盆栽', type: 'decor', icon: 'trap_611_xb2oppt', comfort: 2, price: 250, sell: 80, desc: '舒適度 +2。' },
  d_planter:  { name: '便攜式種植槽', type: 'decor', icon: 'trap_400_xbfarm', comfort: 3, price: 420, sell: 140, desc: '種滿花草的種植槽。舒適度 +3。' },
  d_tree:     { name: '觀賞樹苗', type: 'decor', icon: 'trap_015_tree', comfort: 3, price: 500, sell: 160, desc: '修剪整齊的觀賞樹。舒適度 +3。' },
  d_pylon:    { name: '能源增幅裝置', type: 'decor', icon: 'trap_609_xb2opwr', comfort: 4, price: 850, sell: 280, desc: '晚上會發光。舒適度 +4。' },
  d_bbq:      { name: '食品加工廠', type: 'decor', icon: 'trap_562_xb2bbq', comfort: 5, price: 1300, sell: 420, desc: '戶外烤爐，站在旁邊也能製作料理。舒適度 +5。' },
  d_fountain: { name: '澄澈清泉', type: 'decor', icon: 'trap_610_xb2ofnt', comfort: 8, price: 3200, sell: 1000, desc: '小型噴泉，也能替澆水壺裝水。舒適度 +8。' },
};

// 漁獲：w＝基本權重，diff＝難度（1～5），when＝出現條件加權
export const FISH = [
  { id: 'fish_ray', w: 30, diff: 1 },
  { id: 'fish_crab', w: 20, diff: 1.6 },
  { id: 'fish_jelly', w: 12, diff: 2.2, night: 3 },
  { id: 'fish_slide', w: 10, diff: 2.8 },
  { id: 'fish_bone', w: 6, diff: 3.2, rain: 4 },
  { id: 'fish_turtle', w: 5, diff: 3.6, lv: 3 },
  { id: 'fish_box', w: 3, diff: 4.2, lv: 5 },
  { id: 'fish_chest', w: 1, diff: 5, lv: 7 },
];

// 技能：等級門檻（累積經驗）
export const SKILLS = {
  farm: { name: '農耕', perk: '每級：收成有機率多 1 個（+4%）' },
  mine: { name: '採礦', perk: '每級：礦物有機率多掉 1 個（+5%）' },
  forage: { name: '採集', perk: '每級：砍樹多得纖維、採集物有機率加倍' },
  fish: { name: '釣魚', perk: '每級：釣魚時的綠色框變大、魚更容易上鉤' },
};
export const SKILL_XP = [0, 40, 110, 220, 380, 600, 900, 1300, 1800, 2500];

// 圖鑑里程碑：收集種類數 → 獎勵
export const DEX_REWARDS = [
  { n: 10, money: 500, text: '500 龍門幣' },
  { n: 20, item: ['sprinkler', 2], text: '自動灌溉裝置 ×2' },
  { n: 28, san: 10, text: '理智上限 +10' },
  { n: 35, item: ['d_fountain', 1], text: '澄澈清泉 ×1' },
  { n: 40, money: 5000, san: 10, text: '5000 龍門幣、理智上限 +10' },
];

// 基建派駐
export const STATIONS = {
  farm: { name: '農場', desc: '每天早上替有作物的乾燥耕地澆水（每人 6 格起，信賴越高越多）。', zone: [5, 9, 24, 21] },
  craft: { name: '製造站', desc: '每天生產基礎材料，到製造站領取（信賴越高產量越多）。', zone: [13, 6, 19, 8] },
  trade: { name: '貿易站', desc: '出貨箱結算價格提高（每人 +5%，信賴越高越多）。', zone: [9, 6, 13, 8] },
};
export const ASSIGN_MIN_TRUST = 20;

export const CROPS = {
  sugar:   { name: '代糖甜菜', item: 'sugar', days: 3, fruit: 0xf4f0e0, leaf: 0x7cc66a, shape: 'root' },
  mush:    { name: '觀賞菌菇', item: 'mushroom', days: 4, fruit: 0xe0524c, leaf: 0xe9dcc4, shape: 'mush' },
  petal:   { name: '晴空花', item: 'petal', days: 5, fruit: 0xf7a8c6, leaf: 0x6dbb5d, shape: 'flower' },
  sap:     { name: '辣瓶樹', item: 'sap', days: 6, regrow: 3, fruit: 0xe5552f, leaf: 0x4f9a4a, shape: 'bush' },
  ester:   { name: '酯果', item: 'ester', days: 7, fruit: 0x8ad6ea, leaf: 0x5aa860, shape: 'fruit' },
  alcohol: { name: '醇莓', item: 'alcohol', days: 8, regrow: 3, fruit: 0x9a5ac8, leaf: 0x3f8e4e, shape: 'bush' },
};

// 礦岩：hp＝需要敲幾下，drops＝[道具, 最少, 最多, 機率]
export const ROCKS = {
  pebble: { name: '碎石', hp: 1, crystal: 0xd98b3a, body: 0x7a7d84, small: true, drops: [['ori', 1, 2, 1]] },
  ori:    { name: '源石礦岩', hp: 3, crystal: 0xff8a2a, body: 0x5f636c, drops: [['ori', 1, 3, 1], ['ori2', 1, 1, .25], ['stone', 1, 1, .05], ['junk', 1, 1, .05]] },
  iron:   { name: '異鐵礦岩', hp: 4, crystal: 0xb8d4e8, body: 0x4d5560, drops: [['iron', 1, 2, 1], ['ori', 1, 1, .4], ['junk', 1, 1, .06]] },
  ketone: { name: '雙酮晶簇', hp: 4, crystal: 0xa86ef0, body: 0x51465f, drops: [['ketone', 1, 2, 1], ['stone', 1, 1, .08]] },
  mn:     { name: '錳礦脈', hp: 5, crystal: 0xf27c9c, body: 0x5a4a50, drops: [['mn', 1, 1, 1], ['stone', 1, 1, .15]] },
};

export const RECIPES = [
  { out: 'ori2', n: 1, need: [['ori', 3]] },
  { out: 'iron2', n: 1, need: [['iron', 3]] },
  { out: 'board', n: 1, need: [['fiber', 4]] },
  { out: 'sugar2', n: 1, need: [['sugar', 3]] },
  { out: 'ester2', n: 1, need: [['ester', 2], ['ketone', 1]] },
  { out: 'sugarcube', n: 1, need: [['sugar', 2]] },
  { out: 'tea', n: 1, need: [['petal', 1], ['sugar', 1]] },
  { out: 'pancake', n: 1, need: [['sugar', 2], ['mushroom', 1]] },
  { out: 'yumyum', n: 1, need: [['mushroom', 2], ['sap', 1], ['alcohol', 1]] },
  { out: 'sprinkler', n: 1, need: [['iron2', 1], ['ori2', 2], ['board', 1]] },
  { out: 'garum', n: 1, need: [['fish_ray', 2], ['sap', 1]] },
  { out: 'd_pot', n: 1, need: [['board', 2], ['petal', 2]] },
  { out: 'd_bench', n: 1, need: [['board', 3], ['iron', 2]] },
];

// 雜貨店：unlock＝第幾天開始販售
export const SHOP = [
  { id: 'seed_sugar', unlock: 1 }, { id: 'seed_mush', unlock: 1 }, { id: 'seed_petal', unlock: 2 },
  { id: 'seed_sap', unlock: 3 }, { id: 'seed_ester', unlock: 4 }, { id: 'seed_alcohol', unlock: 5 },
  { id: 'biscuit', unlock: 1 },
];
export const FURNITURE = ['d_pot', 'd_bench', 'd_planter', 'd_tree', 'd_pylon', 'd_bbq', 'd_fountain'];

export const UPGRADES = {
  can: [{ name: '大容量澆水壺', cost: 800, mats: [['iron2', 2]], desc: '容量 40，一次澆一排 3 格。' }],
  hoe: [{ name: '強化鋤頭', cost: 1000, mats: [['iron2', 2], ['ori2', 3]], desc: '一次翻一排 3 格。' }],
  pick: [{ name: '異鐵十字鎬', cost: 900, mats: [['iron2', 3]], desc: '每下敲擊傷害 +1。' }],
  axe: [{ name: '異鐵斧頭', cost: 700, mats: [['iron2', 2]], desc: '每下砍伐傷害 +1。' }],
};

export const PLAYABLE = ['amiya'];

// 幹員：zone＝[x0,z0,x1,z1] 活動範圍
export const NPCS = [
  { id: 'amiya', char: 'char_002_amiya', name: '阿米婭', zone: [27, 8, 36, 16],
    love: ['tea', 'pancake'], like: ['petal', 'sweetie', 'sugarcube'], dislike: ['ori', 'fiber'],
    lines: ['{p}，早安！博士說這片試驗田交給你，真是太好了。', '羅德島的大家都很期待新鮮的蔬菜呢……我也是。', '累了記得休息喔。理智見底可是會昏倒的。', '聽說凱爾希醫生偶爾也會來看看花圃，不過她不會承認的。', '等收成的時候，我想和大家一起辦一場小小的慶祝會。'],
    close: ['和你一起待在田裡的時候，我好像能暫時忘掉那些沉重的事情。謝謝你，{p}。', '這裡的土地讓我想起很久以前……一個很溫暖的地方。我想一直守護它。'],
    gift: { love: '這是……給我的嗎？謝謝你，我會好好珍惜的！', like: '謝謝！我很喜歡。', neutral: '謝謝你，{p}。', dislike: '呃……謝、謝謝？我會想辦法用上的……' } },
  { id: 'kaltsit', char: 'char_003_kalts', name: '凱爾希', zone: [38, 7, 44, 11],
    love: ['yumyum', 'tea'], like: ['petal', 'ketone'], dislike: ['sugarcube', 'biscuit'],
    lines: ['土壤的源石含量在安全範圍內。繼續觀察。', '{p}，你的作息不規律。過度勞動只會降低效率。', '診所不是休息室。有事就說。', 'Mon3tr 對你的作物沒有興趣，你不必那樣看著它。', '營養攝取是醫療的一部分。你種的東西，我會讓芙蓉拿去評估。'],
    close: ['……你做的事情，比你以為的更有意義。不要讓自己輕易倒下。', '這片田地，是羅德島少數不需要以犧牲換取的成果。好好守著它。'],
    gift: { love: '……我收下了。謝謝。', like: '有用。', neutral: '放著吧。', dislike: '你應該更注意自己的飲食，而不是把它拿給我。' } },
  { id: 'chen', char: 'char_010_chen', name: '陳', zone: [28, 21, 38, 26],
    love: ['alcohol', 'yumyum'], like: ['iron2', 'ori2'], dislike: ['petal'],
    lines: ['近衛局的訓練可沒有種田這一項……不過我不討厭。', '礦場那邊的岩石很硬，鎬子要握穩。', '別誤會，我只是巡邏經過而已。', '{p}，你的動作還有改進空間。下次我示範給你看。', '龍門也有人在屋頂上種菜。這裡的空間倒是寬敞多了。'],
    close: ['在這裡，不用時時刻刻繃緊神經……偶爾這樣也不壞。', '……謝謝你。我是說，謝謝你一直把這片地照顧得這麼好。'],
    gift: { love: '……哼，算你有眼光。', like: '不錯。謝了。', neutral: '收到。', dislike: '這個你還是自己留著吧。' } },
  { id: 'texas', char: 'char_102_texas', name: '德克薩斯', zone: [9, 7, 24, 8],
    love: ['sugarcube', 'biscuit'], like: ['sugar2', 'pancake'], dislike: ['ketone'],
    lines: ['……貿易站的貨，我會準時送出去。', '今天風向不錯。', '能天使又跑去哪裡了……算了。', '企鵝物流也接農產品的單。價錢好說。', '……嗯。'],
    close: ['……這種安靜的日子，我挺喜歡的。', '以後有貨要送，直接找我。不收你運費。'],
    gift: { love: '……謝謝。這個我收下了。', like: '嗯，不錯。', neutral: '……謝了。', dislike: '……不用了。' } },
  { id: 'angel', char: 'char_103_angel', name: '能天使', zone: [30, 10, 44, 19],
    love: ['pancake', 'biscuit'], like: ['sugarcube', 'sweetie', 'sap'], dislike: ['fiber', 'ori'],
    lines: ['嗨～{p}！今天也要元氣滿滿喔！', '如果這裡能種蘋果就好了，我想吃蘋果派！', '我剛剛在廣場繞了三圈，大家都好有活力！', '德克薩斯又在發呆耶～要不要一起去鬧她？', '收成之後辦派對吧！音樂交給我！'],
    close: ['{p}，你知道嗎？跟你聊天的時候，我都會不知不覺笑出來耶！', '以後不管去哪裡，記得叫上我喔！約好了！'],
    gift: { love: '哇！！最喜歡你了，{p}！', like: '嘿嘿，謝啦～', neutral: '喔？謝謝你！', dislike: '嗯……這個嘛……我心領啦！' } },
  { id: 'hibisc', char: 'char_120_hibisc', name: '芙蓉', zone: [4, 7, 25, 8],
    love: ['mushroom', 'petal', 'yumyum'], like: ['sugar', 'sweetie', 'tea'], dislike: ['sugarcube', 'biscuit'],
    lines: ['{p}！今天有好好吃早餐嗎？', '新鮮蔬菜的營養價值是罐頭的好幾倍喔！', '我正在研究用代糖做的低熱量點心……要試吃嗎？', '身體是工作的本錢，別只顧著幹活！', '炎熔又挑食了……真是讓人頭痛。'],
    close: ['有你種的食材，我終於能做出理想中的健康菜單了！', '{p}，以後你的三餐就交給我負責吧！不准拒絕喔！'],
    gift: { love: '這個好棒！營養又健康，我要拿去做新菜單！', like: '謝謝，看起來很新鮮呢！', neutral: '謝謝你，{p}！', dislike: '這種東西太不健康了！你自己也要少吃喔！' } },
  { id: 'myrrh', char: 'char_117_myrrh', name: '末藥', zone: [4, 24, 18, 27],
    love: ['petal', 'sap'], like: ['mushroom', 'tea'], dislike: ['ori', 'iron'],
    lines: ['池塘邊的草藥長得很好……啊，你好，{p}。', '我在調配新的藥劑，需要一些花瓣作為材料。', '植物不會說謊，只要用心照顧，它們就會回應你。', '嗯……今天的陽光很適合曬藥草。', '受傷了要說喔，我這裡有藥膏。'],
    close: ['和你一起照顧植物，讓我想起了家鄉的藥草園。', '{p}，你身上有陽光和泥土的味道……是很令人安心的味道喔。'],
    gift: { love: '這、這是很好的藥材！謝謝你！', like: '謝謝，我會用在藥劑裡的。', neutral: '謝謝你。', dislike: '這個……好像沒辦法入藥呢。' } },
  { id: 'kroos', char: 'char_124_kroos', name: '克洛絲', zone: [16, 28, 22, 36],
    love: ['pancake', 'yumyum'], like: ['biscuit', 'sweetie', 'sugarcube'], dislike: ['ketone', 'fiber'],
    lines: ['嘿嘿，{p}，今天的午餐吃什麼呀？', '池塘裡好像有魚……可惜我只會射箭，不會釣魚。', '好睏喔……曬太陽最舒服了～', '只要有好吃的，我什麼都願意幫忙喔！', '芬總是說我太懶散了，可是休息也很重要嘛～'],
    close: ['{p}，下次野餐我們一起去吧～我負責吃，你負責……也吃！', '跟你在一起的時候，連發呆都變得好開心喔～'],
    gift: { love: '哇～好吃的！{p}最好了！', like: '謝謝～我會珍惜地吃掉的！', neutral: '嗯？謝謝呀～', dislike: '這個不能吃吧……？' } },
  { id: 'popka', char: 'char_281_popka', name: '泡普卡', zone: [30, 12, 44, 20],
    love: ['sweetie', 'sugarcube'], like: ['biscuit', 'pancake'], dislike: ['ketone', 'mn'],
    lines: ['泡普卡在巡邏！{p}要小心可疑的人喔！', '泡普卡的電鋸也可以幫忙砍樹……咦，不行嗎？', '好想吃甜甜的東西……', '米格魯說泡普卡長高了！真的嗎？', '嘿嘿，泡普卡今天也很努力喔！'],
    close: ['{p}是泡普卡最好的朋友！泡普卡會保護{p}的！', '泡普卡長大以後，也要像{p}一樣種好多好多東西！'],
    gift: { love: '哇——！泡普卡最喜歡這個了！', like: '謝謝{p}！', neutral: '嗯！泡普卡收下了！', dislike: '唔……泡普卡不太喜歡這個……' } },
  { id: 'durin', char: 'char_501_durin', name: '杜林', zone: [20, 24, 26, 28], sleepy: true,
    love: ['alcohol', 'pancake'], like: ['tea', 'mushroom'], dislike: ['ori'],
    lines: ['呼啊……{p}……早……現在幾點了……？', '樹蔭下最適合午睡了……你也來嗎……', '杜林的地下城也有種菜喔……只是不太需要陽光……', '嗯……再五分鐘……', '收成那天記得叫醒我……'],
    close: ['……你在的時候，睡得特別安穩。', '{p}……謝謝你每次都不吵醒我……我其實都知道喔……'],
    gift: { love: '……！這個好！杜林醒了！', like: '嗯……謝謝……', neutral: 'zzz……啊，謝謝……', dislike: '……我繼續睡了。' } },
  { id: 'jesica', char: 'char_235_jesica', name: '傑西卡', zone: [31, 6, 35, 7], shop: true,
    love: ['tea', 'biscuit'], like: ['petal', 'sugar2'], dislike: ['junk'],
    lines: ['歡、歡迎光臨！今天要買些什麼呢？', '這間雜貨店是可露希爾小姐交給我代管的……我會努力的！', '種子要好好保存，不然會受潮喔。', '我、我其實很擅長算帳的！真的！', '{p}，你的作物賣得很好呢！'],
    close: ['多虧了{p}，雜貨店的生意越來越好了！我也越來越有自信了！', '如果是{p}的話……我想我可以不用那麼緊張了。'],
    gift: { love: '給、給我的嗎？謝謝你！', like: '謝謝，{p}！', neutral: '謝謝……', dislike: '啊……嗯……謝謝……？' } },
  { id: 'spot', char: 'char_284_spot', name: '斑點', zone: [32, 24, 44, 36],
    love: ['yumyum', 'iron2'], like: ['ori2', 'board'], dislike: ['petal'],
    lines: ['我在幫忙搬礦石。嘿咻——', '礦場那邊有些石頭特別硬，敲不動就換個地方。', '{p}，需要幫手就跟我說一聲。', '米格魯和泡普卡又跑去哪裡玩了……', '做完工作，吃頓飯，睡個好覺——這就是幸福啊。'],
    close: ['跟你一起幹活特別有勁！下次礦場見！', '{p}，你是個值得信賴的夥伴。這話我可是認真的。'],
    gift: { love: '這太好了，謝謝你！', like: '謝啦，{p}。', neutral: '嗯，收下了。', dislike: '這個嘛……我用不太到。' } },
];

export const WEEK = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];
