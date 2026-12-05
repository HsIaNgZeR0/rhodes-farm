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
  tea:       { name: '罐裝晌午茶', type: 'food', icon: 'act15side_token_tea', sell: 150, food: 32, price: 320, desc: '吃下回復 32 理智。' },
  pancake:   { name: '美味的蜜餅', type: 'food', icon: 'act12d6_token_pancake', sell: 130, food: 45, price: 300, desc: '吃下回復 45 理智。' },
  yumyum:    { name: '「生香」', type: 'food', icon: 'act40side_token_yumyum', sell: 300, food: 75, desc: '香氣四溢的大菜。吃下回復 75 理智。' },
  // 可放置
  sprinkler: { name: '自動灌溉裝置', type: 'place', icon: 'MTL_SL_BOSS2', sell: 120, price: 450, desc: '放在耕地旁，每天早上自動替上下左右 4 格澆水。' },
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
  // 企鵝物流型錄家具
  d_lamp:      { name: '源石路燈', type: 'decor', icon: 'act41side_token_light', comfort: 3, price: 680, sell: 220, desc: '入夜後會亮起暖光。舒適度 +3。' },
  d_flowerbed: { name: '藍星花壇', type: 'decor', icon: 'trap_547_xb2fmf2', comfort: 3, price: 560, sell: 180, desc: '開滿藍色小花的花壇。舒適度 +3。' },
  d_greenbox:  { name: '綠植箱', type: 'decor', icon: 'trap_544_xb2fmr', comfort: 2, price: 380, sell: 120, desc: '整齊的綠色植栽箱。舒適度 +2。' },
  d_foliage:   { name: '觀葉盆景', type: 'decor', icon: 'trap_590_xb2oflr', comfort: 2, price: 340, sell: 110, desc: '葉片寬大的盆景。舒適度 +2。' },
  d_trophy:    { name: '紀念獎盃', type: 'decor', icon: 'trap_595_xb2otph', comfort: 4, price: 1200, sell: 380, desc: '不知道是誰的獎盃，但看起來很氣派。舒適度 +4。' },
  d_vending:   { name: '自動販賣機', type: 'decor', icon: 'trap_618_xb2fostr', comfort: 4, price: 1500, sell: 480, desc: '晚上會發光的販賣機。舒適度 +4。' },
  d_woodpile:  { name: '木材堆', type: 'decor', icon: 'trap_635_xb2owdp', comfort: 1, price: 150, sell: 50, desc: '堆得整整齊齊的木材。舒適度 +1。' },
  // 夕的畫作
  d_paint_scroll: { name: '山水長卷', type: 'decor', icon: 'act16d5_token_inker', comfort: 8, price: 2600, sell: 800, desc: '夕親筆的山水長卷，看久了好像會被吸進畫裡。舒適度 +8。', art: 0x3b6f5a },
  d_paint_poem:   { name: '題詩扇面', type: 'decor', icon: 'act51side_token_poem', comfort: 6, price: 1800, sell: 560, desc: '扇面上題著一首短詩。舒適度 +6。', art: 0xd8b56a },
  d_paint_photo:  { name: '風景相框牆', type: 'decor', icon: 'act53side_token_photo', comfort: 5, price: 1500, sell: 460, desc: '一整面拼貼的風景照。舒適度 +5。', art: 0x6aa6d8 },
  d_paint_draft:  { name: '畫中人立屏', type: 'decor', icon: 'act49side_token_draft', comfort: 10, price: 3800, sell: 1200, desc: '夕最滿意的作品之一。舒適度 +10。', art: 0x8a5a9a },
  // 新工具
  net: { name: '捕蟲網', type: 'tool', price: 300, desc: '對著前方的小蟲使用來捕捉。慢慢靠近（按住 Shift 或輕推搖桿）比較不會嚇跑牠們。' },
  // 調香師的新作物
  seed_berry:  { name: '金漿果苗', type: 'seed', crop: 'berry', icon: 'trap_173_slfrut', price: 110, desc: '6 天成熟，之後每 2 天可再採收。' },
  seed_wheat:  { name: '源麥種子', type: 'seed', crop: 'wheat', icon: 'trap_400_xbfarm', price: 35, desc: '4 天成熟。磨成粉可以做點心。' },
  seed_bloom:  { name: '粉晶花種子', type: 'seed', crop: 'bloom', icon: 'trap_1615_akftrt', price: 80, desc: '5 天成熟。調香師最愛的花。' },
  seed_cotton: { name: '絨棉種子', type: 'seed', crop: 'cotton', icon: 'act27side_token_fur', price: 140, desc: '7 天成熟，之後每 3 天可再採收。' },
  berry:  { name: '金漿果', type: 'crop', icon: 'trap_173_slfrut', sell: 74, desc: '酸甜多汁的漿果。' },
  wheat:  { name: '源麥', type: 'crop', icon: 'trap_400_xbfarm', sell: 42, desc: '耐旱的麥子。' },
  bloom:  { name: '粉晶花', type: 'crop', icon: 'trap_1615_akftrt', sell: 118, desc: '花瓣帶著淡淡的晶光。' },
  cotton: { name: '絨棉', type: 'crop', icon: 'act27side_token_fur', sell: 150, desc: '蓬鬆柔軟的棉花。' },
  // 肥料
  fert_fast: { name: '速生肥料', type: 'fert', icon: 'act19side_token_reagents', price: 60, sell: 20, desc: '對耕地使用。澆過水的日子有一半機率多長一天。效果持續到收成。' },
  fert_wet:  { name: '保濕營養液', type: 'fert', icon: 'act47side_token_bottle', price: 50, sell: 16, desc: '對耕地使用。土壤隔天有 60% 機率保持濕潤。效果持續到收成。' },
  // 魚餌
  bait: { name: '魚餌', type: 'bait', icon: 'act3mainss_token_flint', price: 15, sell: 4, desc: '放在背包裡，拋竿時自動使用：魚更快上鉤。' },
  lure: { name: '金屬擬餌', type: 'bait', icon: 'act16side_token_bolt', price: 60, sell: 15, desc: '放在背包裡，拋竿時優先使用：魚快速上鉤，而且容易釣到稀有的魚。' },
  // 礦物鑑定
  geode:        { name: '源石原礦', type: 'geode', icon: 'act38d1_token_coin', sell: 30, price: 120, desc: '裹著晶殼的原礦。交給艾雅法拉鑑定就能知道裡面是什麼。' },
  gem_crystal:  { name: '晶體元件', type: 'gem', icon: 'MTL_SL_OC3', sell: 180, desc: '原礦裡長出的規整晶體。' },
  gem_obsidian: { name: '黑曜石', type: 'gem', icon: 'token_Obsidian', sell: 220, desc: '火山岩漿冷卻而成。艾雅法拉看到會很開心。' },
  fossil:       { name: '古陶片', type: 'gem', icon: 'act48side_token_ostracon', sell: 300, desc: '刻著古老文字的陶片。' },
  gem_sinter:   { name: '燒結核凝晶', type: 'gem', icon: 'MTL_SL_SHJ', sell: 420, desc: '高溫燒結的結晶，非常稀有。' },
  gem_yerla:    { name: '耶拉岡德之石', type: 'gem', icon: 'act14side_token_stone', sell: 680, desc: '據說來自謝拉格聖山的石頭。' },
  // 暗索的神秘禮盒
  mbox: { name: '神秘禮盒', type: 'box', icon: 'act28side_token_box', price: 400, sell: 100, desc: '拿在手上使用就能打開。裡面是什麼……暗索也不說。' },
  // 古米的新料理
  chips:   { name: '香辣脆片', type: 'food', icon: 'act25side_token_fdrchips', sell: 120, food: 30, desc: '源麥炸成的脆片。吃下回復 30 理智。' },
  erin:    { name: '焦糖脆餅', type: 'food', icon: 'act29side_token_erin', sell: 210, food: 50, desc: '古米的拿手點心。吃下回復 50 理智。' },
  seafood: { name: '海鮮罐頭', type: 'food', icon: 'act13mini_token_can', sell: 280, food: 60, desc: '用海裡的漁獲做成的罐頭。吃下回復 60 理智。' },
  berrytart: { name: '漿果蜜塔', type: 'food', icon: 'act56side_token_gift', sell: 360, food: 70, desc: '金漿果和蜜塔皮。吃下回復 70 理智。' },
  // 梅爾的機械
  sprinkler2: { name: '高效灌溉陣列', type: 'place', icon: 'trap_548_xb2spk', sell: 300, price: 1400, range: 2, desc: '每天早上替周圍 8 格（九宮格）澆水。只能放在農田內。' },
  // 海釣漁獲
  sea_diaman: { name: '磐蟹', type: 'fish', icon: 'enemy_1016_diaman', sell: 70, desc: '海邊最常見的螃蟹。' },
  sea_hond:   { name: '殼海狂奔者', type: 'fish', icon: 'enemy_1147_dshond', sell: 95, desc: '游得飛快的海洋生物。' },
  sea_urch:   { name: '囊海爬行者', type: 'fish', icon: 'enemy_1152_dsurch', sell: 115, desc: '夜裡會爬到淺灘。' },
  sea_bow:    { name: '脊海噴吐者', type: 'fish', icon: 'enemy_1149_dsbow', sell: 135, desc: '會噴水的怪魚。' },
  sea_lntc:   { name: '缽海收割者', type: 'fish', icon: 'enemy_1151_dslntc', sell: 175, desc: '外殼像一口缽。' },
  sea_zeni:   { name: '固海鑿石者', type: 'fish', icon: 'enemy_2022_syzeni', sell: 210, desc: '把岩石鑿空當作巢。' },
  sea_scorp:  { name: '暗潮鉗獸', type: 'fish', icon: 'enemy_1178_dscorp', sell: 270, desc: '雨天會游到近海。' },
  sea_excu:   { name: '始海穿刺者', type: 'fish', icon: 'enemy_1153_dsexcu', sell: 540, desc: '深海的稀客。斯卡蒂看到會皺眉。' },
  sea_chest:  { name: '寶箱寄居磐蟹', type: 'fish', icon: 'enemy_7068_xbchst', sell: 1200, desc: '背著寶箱的磐蟹，箱子裡真的有東西。' },
  // 蟲（捕蟲網）
  bug_slime:   { name: '源石蟲', type: 'bug', icon: 'enemy_1007_slime', sell: 30, desc: '到處都有的源石蟲。' },
  bug_jaw:     { name: '小顎蟲', type: 'bug', icon: 'enemy_18002_lhbetl', sell: 85, desc: '在草地上蹦蹦跳跳。' },
  bug_berry:   { name: '漿果蟲', type: 'bug', icon: 'enemy_10002_trtrsl', sell: 90, desc: '喜歡待在作物旁邊。' },
  bug_acid:    { name: '酸液源石蟲', type: 'bug', icon: 'enemy_1004_mslime', sell: 60, desc: '森林裡比較常見。' },
  bug_bslime:  { name: '高能源石蟲', type: 'bug', icon: 'enemy_1021_bslime', sell: 130, desc: '住在礦區的源石蟲。' },
  bug_wing:    { name: '振翅源石蟲', type: 'bug', icon: 'enemy_7044_xblbug', sell: 150, desc: '會飛！很容易被嚇跑。' },
  bug_tree:    { name: '擬樹蟲', type: 'bug', icon: 'enemy_7065_xbpnst', sell: 230, desc: '偽裝成小樹苗的蟲。' },
  bug_shell:   { name: '盜殼蟲', type: 'bug', icon: 'enemy_10131_pycshd', sell: 120, desc: '在海灘上偷別人的殼。' },
  bug_wind:    { name: '震風蟲', type: 'bug', icon: 'enemy_7073_xblcst', sell: 260, desc: '海風大的日子會出現在海灘。' },
  bug_ice:     { name: '冰爆源石蟲', type: 'bug', icon: 'enemy_1067_snslime', sell: 160, desc: '只在下雨天出現。' },
  bug_glow:    { name: '熒殼源石蟲', type: 'bug', icon: 'enemy_6008_mtslms', sell: 190, desc: '夜晚會發光的源石蟲。' },
  bug_stag:    { name: '巨鍬蟲', type: 'bug', icon: 'enemy_18004_lhbmom', sell: 620, desc: '森林深處的夜行性大蟲。' },
  bug_rainbow: { name: '斑斕蟲', type: 'bug', icon: 'enemy_18007_lhbque', sell: 900, desc: '傳說中的美麗昆蟲，非常罕見。' },
};

// 蟲：hab＝出沒地區，night／rain＝限定，w＝權重，col＝[身體, 晶體]，fly＝會飛
export const BUGS = [
  { id: 'bug_slime', hab: 'grass', w: 30, col: [0x3a3a40, 0xff8a2a] },
  { id: 'bug_jaw', hab: 'grass', w: 14, col: [0xc9a27a, 0xf4e0c0] },
  { id: 'bug_berry', hab: 'farm', w: 18, col: [0x6aa84f, 0xf2a03a] },
  { id: 'bug_acid', hab: 'forest', w: 22, col: [0x2f4a2a, 0x9be05a] },
  { id: 'bug_wing', hab: 'forest', w: 10, col: [0x4a3a2a, 0xf4c430], fly: true },
  { id: 'bug_tree', hab: 'forest', w: 7, col: [0x5a7a3a, 0x8fd06a] },
  { id: 'bug_stag', hab: 'forest', w: 3, night: true, col: [0x5a3a2a, 0xd8a878] },
  { id: 'bug_rainbow', hab: 'forest', w: 1, col: [0x7a4ac8, 0xf27cc8], fly: true },
  { id: 'bug_bslime', hab: 'sand', w: 16, col: [0x3a3030, 0xffc040] },
  { id: 'bug_shell', hab: 'beach', w: 16, col: [0xe8d8c0, 0x9aa1aa] },
  { id: 'bug_wind', hab: 'beach', w: 6, col: [0xc8b080, 0x7fe3f0], fly: true },
  { id: 'bug_ice', hab: 'any', w: 10, rain: true, col: [0x9ec8e8, 0xffffff] },
  { id: 'bug_glow', hab: 'any', w: 8, night: true, col: [0x2a4a5a, 0x7fe3f0] },
];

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
// 海釣（海岸南邊的海）
export const SEA_FISH = [
  { id: 'sea_diaman', w: 30, diff: 1.4 },
  { id: 'sea_hond', w: 20, diff: 2 },
  { id: 'sea_urch', w: 12, diff: 2.2, night: 3 },
  { id: 'sea_bow', w: 12, diff: 2.6 },
  { id: 'sea_lntc', w: 8, diff: 3 },
  { id: 'sea_zeni', w: 6, diff: 3.2 },
  { id: 'sea_scorp', w: 5, diff: 3.6, rain: 4 },
  { id: 'sea_excu', w: 2, diff: 4.4, lv: 5 },
  { id: 'sea_chest', w: .8, diff: 5, lv: 8 },
];
// 鑑定原礦的結果權重
export const GEODE = [['ori2', 30], ['iron2', 20], ['mn', 15], ['gem_crystal', 12], ['gem_obsidian', 10], ['fossil', 6], ['gem_sinter', 5], ['gem_yerla', 2]];
// 神秘禮盒的內容
export const MBOX = [['money', 300, 20], ['money', 1200, 8], ['seed_alcohol', 5, 10], ['seed_cotton', 5, 10], ['gem_obsidian', 1, 10], ['gem_sinter', 1, 5], ['d_trophy', 1, 6], ['d_vending', 1, 4], ['yumyum', 2, 10], ['lure', 5, 12], ['sprinkler2', 1, 5]];

// 技能：等級門檻（累積經驗）
export const SKILLS = {
  farm: { name: '農耕', perk: '每級：收成有機率多 1 個（+4%）' },
  mine: { name: '採礦', perk: '每級：礦物有機率多掉 1 個（+5%）' },
  forage: { name: '採集', perk: '每級：砍樹多得纖維、採集物有機率加倍' },
  fish: { name: '釣魚', perk: '每級：釣魚時的綠色框變大、魚更容易上鉤' },
  bug: { name: '捕蟲', perk: '每級：捕蟲網範圍變大、小蟲比較不容易被嚇跑' },
};
export const SKILL_XP = [0, 40, 110, 220, 380, 600, 900, 1300, 1800, 2500];

// 圖鑑里程碑：收集種類數 → 獎勵
export const DEX_REWARDS = [
  { n: 10, money: 500, text: '500 龍門幣' },
  { n: 25, item: ['sprinkler', 2], text: '自動灌溉裝置 ×2' },
  { n: 40, san: 10, text: '理智上限 +10' },
  { n: 55, item: ['sprinkler2', 2], text: '高效灌溉陣列 ×2' },
  { n: 70, item: ['d_fountain', 1], text: '澄澈清泉 ×1' },
  { n: 85, money: 10000, san: 15, text: '10000 龍門幣、理智上限 +15' },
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
  berry:   { name: '金漿果', item: 'berry', days: 6, regrow: 2, fruit: 0xf2a03a, leaf: 0x4f9a4a, shape: 'bush' },
  wheat:   { name: '源麥', item: 'wheat', days: 4, fruit: 0xe8c860, leaf: 0x9ab85a, shape: 'grain' },
  bloom:   { name: '粉晶花', item: 'bloom', days: 5, fruit: 0xf27cc8, leaf: 0x5daa4e, shape: 'flower' },
  cotton:  { name: '絨棉', item: 'cotton', days: 7, regrow: 3, fruit: 0xf8f4ee, leaf: 0x6a9a4a, shape: 'bush' },
};

// 礦岩：hp＝需要敲幾下，drops＝[道具, 最少, 最多, 機率]
export const ROCKS = {
  pebble: { name: '碎石', hp: 1, crystal: 0xd98b3a, body: 0x7a7d84, small: true, drops: [['ori', 1, 2, 1]] },
  ori:    { name: '源石礦岩', hp: 3, crystal: 0xff8a2a, body: 0x5f636c, drops: [['ori', 1, 3, 1], ['ori2', 1, 1, .25], ['stone', 1, 1, .05], ['junk', 1, 1, .05]] },
  iron:   { name: '異鐵礦岩', hp: 4, crystal: 0xb8d4e8, body: 0x4d5560, drops: [['iron', 1, 2, 1], ['ori', 1, 1, .4], ['junk', 1, 1, .06]] },
  ketone: { name: '雙酮晶簇', hp: 4, crystal: 0xa86ef0, body: 0x51465f, drops: [['ketone', 1, 2, 1], ['stone', 1, 1, .08]] },
  mn:     { name: '錳礦脈', hp: 5, crystal: 0xf27c9c, body: 0x5a4a50, drops: [['mn', 1, 1, 1], ['stone', 1, 1, .15], ['geode', 1, 1, .2]] },
  geo:    { name: '原礦晶簇', hp: 5, crystal: 0x7fe3f0, body: 0x3f4a55, drops: [['geode', 1, 2, 1], ['ori', 1, 2, .5]] },
  deep:   { name: '深層源石', hp: 7, crystal: 0xff5a3a, body: 0x2f3036, drops: [['ori2', 1, 2, 1], ['mn', 1, 1, .45], ['geode', 1, 1, .35], ['gem_obsidian', 1, 1, .06]] },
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
  // 古米的食譜卡（要先買下才能做）
  { out: 'chips', n: 2, need: [['wheat', 2], ['sap', 1]], lock: 'chips' },
  { out: 'erin', n: 1, need: [['wheat', 2], ['sugar2', 1]], lock: 'erin' },
  { out: 'seafood', n: 1, need: [['sea_diaman', 1], ['sea_hond', 1], ['mushroom', 1]], lock: 'seafood' },
  { out: 'berrytart', n: 1, need: [['berry', 3], ['wheat', 2], ['sugar', 1]], lock: 'berrytart' },
  // 梅爾的設計圖
  { out: 'sprinkler2', n: 1, need: [['iron2', 2], ['ketone', 2], ['board', 2]], lock: 'sprinkler2' },
  { out: 'd_lamp', n: 1, need: [['iron2', 1], ['ketone', 1], ['ori2', 1]], lock: 'd_lamp' },
  { out: 'd_vending', n: 1, need: [['iron2', 2], ['sugar2', 1], ['board', 2]], lock: 'd_vending' },
];
// 可購買的配方：id → [價格, 賣家]
export const UNLOCKS = {
  chips: [600, 'gummy'], erin: [1200, 'gummy'], seafood: [1800, 'gummy'], berrytart: [2600, 'gummy'],
  sprinkler2: [2400, 'mayer'], d_lamp: [900, 'mayer'], d_vending: [1600, 'mayer'],
};

// 雜貨店：unlock＝第幾天開始販售
export const SHOP = [
  { id: 'seed_sugar', unlock: 1 }, { id: 'seed_mush', unlock: 1 }, { id: 'seed_petal', unlock: 2 },
  { id: 'seed_sap', unlock: 3 }, { id: 'seed_ester', unlock: 4 }, { id: 'seed_alcohol', unlock: 5 },
  { id: 'biscuit', unlock: 1 },
];
export const FURNITURE = ['d_pot', 'd_bench', 'd_planter', 'd_tree', 'd_pylon', 'd_bbq', 'd_fountain'];

// 工具升級（年的鍛造鋪／斯卡蒂的漁具）：每項兩階
export const UPGRADES = {
  can: [{ name: '大容量澆水壺', cost: 800, mats: [['iron2', 2]], desc: '容量 40，一次澆一排 3 格。' },
        { name: '源石灌溉壺', cost: 3000, mats: [['iron2', 4], ['ketone', 3]], desc: '容量 60，一次澆一排 5 格。' }],
  hoe: [{ name: '強化鋤頭', cost: 1000, mats: [['iron2', 2], ['ori2', 3]], desc: '一次翻一排 3 格。' },
        { name: '精鍛鋤頭', cost: 3500, mats: [['iron2', 4], ['mn', 2]], desc: '一次翻一排 5 格。' }],
  pick: [{ name: '異鐵十字鎬', cost: 900, mats: [['iron2', 3]], desc: '每下敲擊傷害 +1。' },
         { name: '錳鋼十字鎬', cost: 3200, mats: [['mn', 3], ['iron2', 2]], desc: '每下敲擊傷害 +2，深層源石也能輕鬆敲開。' }],
  axe: [{ name: '異鐵斧頭', cost: 700, mats: [['iron2', 2]], desc: '每下砍伐傷害 +1。' },
        { name: '錳鋼斧頭', cost: 2800, mats: [['mn', 2], ['iron2', 2]], desc: '每下砍伐傷害 +2。' }],
  net: [{ name: '加長捕蟲網', cost: 900, mats: [['board', 3], ['fiber', 10]], desc: '捕捉範圍變大。' },
        { name: '源石捕蟲網', cost: 3000, mats: [['ketone', 3], ['iron2', 2]], desc: '捕捉範圍再變大，失手率降低。' }],
  rod: [{ name: '深海釣竿', cost: 1500, mats: [['iron2', 2], ['board', 2]], desc: '綠色框變大，魚更快上鉤。' },
        { name: '獵人釣竿', cost: 5000, mats: [['mn', 3], ['gem_crystal', 1]], desc: '綠色框再變大，稀有的魚更容易上鉤。' }],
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

// ───────── 商人 ─────────
// m.kind：shop＝一般商品、upgrade＝工具升級、geo＝原礦鑑定、art／catalog／black＝每日輪替、buyer＝收購
// m.days：營業的星期（0＝週一）；m.open／close：營業時間（分鐘）；m.stall：攤位左上角格；m.face：攤位朝向（s＝朝南、n＝朝北）
const M = (o) => ({ zone: [o.m.stall[0], o.m.stall[1] + (o.m.face === 'n' ? -1 : 2), o.m.stall[0] + 2, o.m.stall[1] + (o.m.face === 'n' ? -1 : 2)], ...o });
export const MERCHANTS = [
  M({ id: 'perfumer', char: 'char_181_flower', name: '調香師',
    m: { title: '調香師的花圃', kind: 'shop', color: 0xf27cc8, days: [0, 1, 3, 4, 5, 6], open: 420, close: 1140, stall: [50, 3], face: 's',
      sells: ['seed_petal', 'seed_bloom', 'seed_wheat', 'seed_berry', 'seed_cotton', 'fert_fast', 'fert_wet', 'd_foliage', 'd_flowerbed'], buys: { ids: ['petal', 'bloom'], mult: 1.3 } },
    love: ['bloom', 'petal'], like: ['tea', 'cotton', 'berry'], dislike: ['ori', 'junk'],
    lines: ['歡迎來到我的花圃，{p}。今天的花香是薰衣草調喔。', '粉晶花的花瓣可以萃取出很溫柔的香氣。', '用了速生肥料，作物會長得比較快……但要記得每天澆水。', '週三我會去採集香料，花圃休息一天。', '你身上的泥土味，我很喜歡。'],
    close: ['{p}，要不要試試我新調的香水？我把你田裡的花香也加進去了。', '有你在，羅德島的花才開得這麼好。'],
    gift: { love: '好美的花……我要把它做成今年最好的香氛。', like: '謝謝，很香呢。', neutral: '謝謝你，{p}。', dislike: '這個味道……有點嗆呢。' } }),
  M({ id: 'gummy', char: 'char_196_sunbr', name: '古米',
    m: { title: '古米的移動廚房', kind: 'shop', color: 0xf0a23a, days: [0, 1, 2, 3, 4, 5, 6], open: 540, close: 1260, stall: [56, 3], face: 's',
      sells: ['biscuit', 'tea', 'pancake', 'bait'], unlocks: ['chips', 'erin', 'seafood', 'berrytart'], buys: { types: ['crop'], mult: 1.1 } },
    love: ['wheat', 'berry', 'yumyum'], like: ['sugar', 'mushroom', 'sea_diaman'], dislike: ['junk', 'ori'],
    lines: ['{p}！肚子餓了吧？古米今天做了大份量的燉菜！', '源麥磨成粉之後可以做好多點心喔。', '想學新菜嗎？古米有食譜卡！', '食材越新鮮，料理越好吃！', '烏薩斯的大家都很能吃，古米每天都要煮好多好多。'],
    close: ['{p}種的菜最好吃了！古米要用它們做一桌子大餐！', '以後{p}的便當就交給古米吧！每天都不一樣喔！'],
    gift: { love: '哇！這個好！古米今晚就做成好吃的！', like: '謝謝{p}！可以入菜呢！', neutral: '謝謝你！', dislike: '這個……不能吃吧？' } }),
  M({ id: 'nian', char: 'char_2014_nian', name: '年',
    m: { title: '年的鍛造鋪', kind: 'upgrade', color: 0xe0474c, days: [0, 1, 2, 4, 5], open: 480, close: 1200, stall: [62, 3], face: 's',
      upgrades: ['hoe', 'can', 'axe', 'pick', 'net'], sells: ['net'] },
    love: ['alcohol', 'mn', 'gem_sinter'], like: ['iron2', 'chips', 'sap'], dislike: ['petal', 'bloom'],
    lines: ['喲，{p}！工具鈍了？拿來給本姑娘瞧瞧。', '異鐵、錳礦，材料夠就能打出好東西。', '辣的東西最棒了！辣瓶樹水可以多拿點來。', '週四週日本姑娘要去喝酒——咳，去採礦，不開店。', '打鐵這種事，靠的是火候和心情。'],
    close: ['{p}的工具用得很愛惜嘛，本姑娘看得出來。下次升級給你打折。', '……這片田地，讓我想起很久以前的事。好啦，不說這個了！'],
    gift: { love: '好東西！夠意思！', like: '哦，不錯嘛。', neutral: '收下啦。', dislike: '花？給本姑娘？……你認真的？' } }),
  M({ id: 'mayer', char: 'char_242_otter', name: '梅爾',
    m: { title: '梅爾工作室', kind: 'shop', color: 0x2ec4d6, days: [0, 1, 2, 3, 4, 5], open: 540, close: 1080, stall: [68, 3], face: 's',
      sells: ['sprinkler', 'sprinkler2'], unlocks: ['sprinkler2', 'd_lamp', 'd_vending'], buys: { ids: ['junk', 'iron2', 'ketone'], mult: 1.25 } },
    love: ['junk', 'ketone'], like: ['iron2', 'gem_crystal', 'erin'], dislike: ['mushroom'],
    lines: ['{p}！要不要看看梅爾的新發明？高效灌溉陣列，一次澆九格！', '破損裝置別丟掉，梅爾會高價收購喔！', '機械是不會說謊的……只要你給它正確的指令。', '小狗……我是說，自動灌溉裝置今天也運作良好！', '設計圖買回去就能在製造站自己做囉。'],
    close: ['{p}，你是第一個認真聽梅爾講解原理的人！', '下一個發明，梅爾想做一台會自己收成的機器……要當第一個試用者嗎？'],
    gift: { love: '這、這是珍貴的零件！謝謝你！', like: '可以用來做實驗呢！', neutral: '謝謝～', dislike: '蘑菇……梅爾不太會處理這種東西……' } }),
  M({ id: 'croissant', char: 'char_201_moeshd', name: '可頌',
    m: { title: '企鵝物流家具型錄', kind: 'catalog', color: 0xf4c430, days: [1, 3, 5], open: 540, close: 1200, stall: [74, 3], face: 's', n: 4 },
    love: ['erin', 'pancake'], like: ['biscuit', 'board', 'sugar2'], dislike: ['fish_ray'],
    lines: ['企鵝物流家具型錄，今天也是限時特價喔～！', '{p}要不要訂一台販賣機？放在田邊超方便的！', '每次來的商品都不一樣，錯過要等下次喔！', '老闆說這些都是「正規管道」來的，絕對沒問題！', '可頌的盾牌也能拿來搬貨喔！'],
    close: ['{p}是可頌的 VIP 客戶！下次有好貨第一個通知你～', '跟{p}做生意最開心了，因為你從來不砍價！'],
    gift: { love: '哇！可頌最喜歡甜點了！', like: '謝謝惠顧……不對，是謝謝你！', neutral: '收到～', dislike: '魚？可頌不太……算了，謝謝。' } }),
  M({ id: 'eyja', char: 'char_180_amgoat', name: '艾雅法拉',
    m: { title: '火山學研究站', kind: 'geo', color: 0xff8a2a, days: [1, 3, 5, 6], open: 600, close: 1140, stall: [50, 9], face: 'n',
      sells: ['geode'], buys: { types: ['mat', 'gem'], mult: 1.3 }, appraise: 50 },
    love: ['gem_obsidian', 'gem_yerla', 'fossil'], like: ['mn', 'gem_crystal', 'tea'], dislike: ['fish_bone'],
    lines: ['{p}，你好！今天有挖到什麼有趣的石頭嗎？', '源石原礦交給我鑑定吧！說不定裡面有黑曜石喔。', '東邊的礦區有深層源石，要小心敲。', '火山岩的紋理……每一道都是大地的記憶。', '我也很喜歡在田邊看大家工作的樣子。'],
    close: ['和{p}一起研究礦石的時候，時間過得特別快呢。', '這片土地的地質很穩定……我想，大家可以在這裡安心生活很久。'],
    gift: { love: '這是……！太珍貴了，我要好好研究！', like: '謝謝你，{p}！', neutral: '謝謝～', dislike: '嗯……這個我不太懂該怎麼研究呢。' } }),
  M({ id: 'bison', char: 'char_325_bison', name: '拜松',
    m: { title: '拜松商行收購處', kind: 'buyer', color: 0x7a5236, days: [0, 2, 4], open: 480, close: 1080, stall: [56, 9], face: 'n', n: 3, mult: 2 },
    love: ['cotton', 'gem_crystal'], like: ['board', 'tea', 'sugar2'], dislike: ['junk'],
    lines: ['{p}，你好。今天商行在收購的貨品都寫在清單上了。', '收購價是市價的兩倍，數量不限——家父的商行很有誠意的。', '商業的本質是信任。我很信任你的貨。', '這是商行的規矩，每次來收的東西都不一樣。', '能天使小姐……又欠了企鵝物流多少錢……'],
    close: ['和{p}做生意很愉快。以後商行的合約都優先找你。', '在這裡，我不是誰的繼承人，只是一個普通的買家。這樣很好。'],
    gift: { love: '這是上等貨。謝謝你，{p}。', like: '很實用，謝謝。', neutral: '謝謝。', dislike: '這個……商行恐怕收不了。' } }),
  M({ id: 'rope', char: 'char_236_rope', name: '暗索',
    m: { title: '暗索的流動攤', kind: 'black', color: 0x5a3a7a, days: [4, 5], open: 1080, close: 1440, stall: [62, 9], face: 'n', n: 4 },
    love: ['gem_sinter', 'mbox', 'gem_yerla'], like: ['biscuit', 'sweetie', 'junk'], dislike: ['fert_fast'],
    lines: ['噓——{p}，晚上好。今天的貨，白天可看不到喔。', '別問來源，問就是「撿到的」。', '神秘禮盒？打開之前，誰也不知道裡面是什麼。', '我只在週五、週六晚上出攤，錯過就沒了。', '嘿嘿，這價錢可是看在你的面子上。'],
    close: ['{p}，你是好人……好人就該拿到好貨。這個算你便宜。', '說真的，我很羨慕你能在這裡安安穩穩地過日子。'],
    gift: { love: '哇喔！這可是好東西！', like: '嘿嘿，謝啦。', neutral: '收下了～', dislike: '肥料？我又不種田……' } }),
  M({ id: 'dusk', char: 'char_2015_dusk', name: '夕',
    m: { title: '夕的畫攤', kind: 'art', color: 0x3b6f5a, days: [6], open: 600, close: 1200, stall: [41, 18], face: 'n', n: 2 },
    love: ['tea', 'bloom', 'gem_yerla'], like: ['petal', 'alcohol'], dislike: ['junk', 'ori'],
    lines: ['……週日，出來曬曬太陽。', '畫中的山水，比外面安靜多了。', '你要買畫？挑吧。別在我面前討價還價。', '這片田……可以入畫。', '年那個傢伙，又在鍛造鋪喝酒了吧。'],
    close: ['……你的田，我畫了一幅。不給你看。', '{p}，你身上沒有俗氣。這很難得。'],
    gift: { love: '……嗯。這個，我收下。', like: '還行。', neutral: '放著吧。', dislike: '拿走。' } }),
  M({ id: 'skadi', char: 'char_263_skadi', name: '斯卡蒂',
    m: { title: '深海漁具', kind: 'shop', color: 0x8a2a3a, days: [2, 5], open: 360, close: 1080, stall: [63, 47], face: 'n',
      sells: ['bait', 'lure'], upgrades: ['rod'], buys: { types: ['fish'], mult: 1.3 } },
    love: ['seafood', 'sea_excu', 'garum'], like: ['fish_box', 'sea_bow', 'yumyum'], dislike: ['sugarcube', 'biscuit'],
    lines: ['……海的聲音，今天很平靜。', '要釣海裡的東西，需要好的釣竿。我可以幫你。', '有些魚只在夜裡或雨天靠岸。', '週三、週六，我會在海邊。', '……{p}，別離海太近。'],
    close: ['和你待在一起的時候，我好像能聽見除了海以外的聲音。', '{p}……謝謝你，從來不害怕我。'],
    gift: { love: '……謝謝。我很喜歡。', like: '嗯，好。', neutral: '……收下了。', dislike: '太甜了。' } }),
];
// 傑西卡雜貨店的家具、可頌型錄的家具池、夕的畫作、暗索的貨源
export const BASIC_FURNITURE = ['d_pot', 'd_bench', 'd_planter', 'd_tree', 'd_woodpile'];
export const CATALOG = ['d_pylon', 'd_bbq', 'd_fountain', 'd_lamp', 'd_flowerbed', 'd_greenbox', 'd_foliage', 'd_trophy', 'd_vending'];
export const PAINTINGS = ['d_paint_scroll', 'd_paint_poem', 'd_paint_photo', 'd_paint_draft'];
export const BLACK = [['seed_alcohol', .7], ['seed_cotton', .7], ['seed_ester', .7], ['mbox', 1], ['mbox', 1], ['lure', .6], ['geode', .6], ['gem_obsidian', .9], ['sprinkler2', .75], ['d_trophy', .7], ['d_vending', .7], ['yumyum', .8]];
// 拜松的收購清單池
export const WANTED = ['sugar', 'mushroom', 'petal', 'sap', 'ester', 'alcohol', 'berry', 'wheat', 'bloom', 'cotton', 'ori2', 'iron2', 'ketone', 'board', 'sugar2', 'tea', 'pancake', 'fish_crab', 'fish_jelly', 'sea_diaman', 'sea_hond', 'bug_jaw', 'bug_acid', 'bug_shell', 'gem_crystal'];
NPCS.push(...MERCHANTS);

export const WEEK = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];
