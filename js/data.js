// 遊戲資料：道具、作物、配方、商店、幹員（NPC）與台詞。
// 圖示取自明日方舟官方道具圖。每個圖示都已對照官方 item_table／sandbox_perm_table 確認原作身分與用途：
//   生息演算第一季「沙中之火」的食材、料理、建築、戰術道具、源石蟲（sandbox_1_*）
//   基建材料（MTL_SL_*）、理智補給（ap_supply_*）、敵人圖鑑頭像（enemy_*）、生息演算擺設（trap_*）。
// 遊戲裡沒有對應官方圖的東西（種子、灑水器、夕的畫）改用自繪圖，不拿別的道具冒充。
const SVG_ICONS = {
  sprinkler: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="54" rx="18" ry="5" fill="#00000030"/><rect x="27" y="22" width="10" height="30" rx="2" fill="#7c8590" stroke="#3a4048" stroke-width="2"/><rect x="18" y="16" width="28" height="9" rx="3" fill="#2ec4d6" stroke="#1a6c78" stroke-width="2"/><circle cx="32" cy="20" r="3" fill="#e9fbff"/><path d="M14 12 Q8 8 6 2 M50 12 Q56 8 58 2 M24 10 Q22 5 24 0 M40 10 Q42 5 40 0" stroke="#7fe3f0" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="24" y="40" width="16" height="4" fill="#f4c430"/></svg>',
  paint: (c, m) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="6" y="8" width="52" height="46" rx="3" fill="#5a3e2a" stroke="#2c1d12" stroke-width="2"/><rect x="11" y="13" width="42" height="36" fill="#f2ead8"/><path d="M11 49 L22 ${m} L30 36 L38 ${m - 6} L53 49 Z" fill="${c}"/><circle cx="43" cy="22" r="4" fill="#e0474c" opacity=".85"/><rect x="46" y="40" width="5" height="6" fill="#c0392b"/></svg>`,
};
const svgURL = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
// 擴充模組的自繪道具圖示；名稱與用途仍由各模組明確定義。
export const registerItemIcon = (id, svg) => { SVG_ICONS[id] = svg; };
// 本作自製魚餌與釣具：使用自繪圖，不借用名稱或用途不符的官方道具。
for (const [id,color] of [['bait','#c79c64'],['baitrare','#9a8bd1']]) SVG_ICONS[id]=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M18 18h28l7 35H11z" fill="#e9dfca" stroke="#444b55" stroke-width="3"/><path d="M18 18l5-10h18l5 10" fill="none" stroke="#444b55" stroke-width="3"/><circle cx="26" cy="34" r="6" fill="${color}"/><circle cx="39" cy="43" r="7" fill="${color}"/><circle cx="23" cy="48" r="4" fill="${color}"/></svg>`;
SVG_ICONS.float='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 6v52" stroke="#424d59" stroke-width="3"/><ellipse cx="32" cy="32" rx="13" ry="19" fill="#f5ead7" stroke="#424d59" stroke-width="3"/><path d="M19 32h26c0-12-5-19-13-19s-13 7-13 19" fill="#dc7668"/></svg>';
SVG_ICONS.hook='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="37" cy="10" r="5" fill="none" stroke="#c0d5df" stroke-width="5"/><path d="M37 15v27c0 18-24 18-24 0V31l8 9" fill="none" stroke="#c0d5df" stroke-width="5" stroke-linejoin="round"/><rect x="32" y="24" width="10" height="8" rx="2" fill="#70c6c7"/></svg>';
// 第一梯隊新增（自繪）：果實、樹苗、肥料、發酵槽、保存罐、發酵飲、醃漬／果醬
SVG_ICONS.fruit = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="57" rx="16" ry="4" fill="#00000026"/><circle cx="32" cy="36" r="19" fill="${c}" stroke="#3a2a22" stroke-width="2.5"/><path d="M32 18c0-6 2-9 5-11" stroke="#5a3a22" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M35 14c6-5 13-4 15 0-5 3-11 3-15 0z" fill="#5aa860" stroke="#2f5a32" stroke-width="2"/><ellipse cx="24" cy="29" rx="5" ry="3.4" fill="#ffffff70" transform="rotate(-30 24 29)"/></svg>`;
SVG_ICONS.sapling = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M16 46h32l-4 14H20z" fill="#c06a3a" stroke="#5a2e18" stroke-width="2.5"/><rect x="14" y="42" width="36" height="6" rx="2" fill="#d98a52" stroke="#5a2e18" stroke-width="2.5"/><path d="M32 42V20" stroke="#6a4a2a" stroke-width="4" stroke-linecap="round"/><path d="M32 28c-12 0-16-8-14-14 8 0 14 4 14 14zM32 22c10 0 15-7 13-13-8 0-13 4-13 13z" fill="#6ab85a" stroke="#2f5a32" stroke-width="2"/><circle cx="41" cy="30" r="5" fill="${c}" stroke="#3a2a22" stroke-width="2"/></svg>`;
SVG_ICONS.fert = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M14 18h36l-3 40H17z" fill="#e9dfca" stroke="#4a4038" stroke-width="3"/><path d="M14 18l6-9h24l6 9" fill="#d8ccb2" stroke="#4a4038" stroke-width="3"/><rect x="18" y="28" width="28" height="16" rx="3" fill="${c}" stroke="#4a4038" stroke-width="2"/><path d="M32 31v10M27 36h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
SVG_ICONS.keg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="58" rx="18" ry="4" fill="#00000026"/><path d="M16 12h32c3 15 3 31 0 44H16c-3-13-3-29 0-44z" fill="#a8743f" stroke="#4a2e18" stroke-width="3"/><path d="M14 22h36M14 46h36" stroke="#5a5f68" stroke-width="4"/><rect x="40" y="30" width="12" height="6" rx="2" fill="#8a9099" stroke="#3a3f48" stroke-width="2"/><circle cx="32" cy="34" r="6" fill="#f4c430" stroke="#6a4a10" stroke-width="2"/></svg>';
SVG_ICONS.jar = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="58" rx="16" ry="4" fill="#00000026"/><rect x="20" y="6" width="24" height="9" rx="2" fill="#5a5f68" stroke="#2b2f36" stroke-width="2.5"/><path d="M18 16h28c4 6 4 34 0 40H18c-4-6-4-34 0-40z" fill="#bfe6ea" stroke="#3a6a72" stroke-width="3"/><path d="M19 30h26v22H19z" fill="#e5552f" opacity=".75"/><rect x="22" y="22" width="20" height="8" fill="#f2ead8" stroke="#6a5a48" stroke-width="1.5"/></svg>';
SVG_ICONS.drink = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="58" rx="12" ry="3.5" fill="#00000026"/><rect x="27" y="4" width="10" height="8" rx="2" fill="#8a5a3a" stroke="#3a2418" stroke-width="2"/><path d="M27 12h10v8c8 4 10 10 10 16v18c0 3-2 4-4 4H21c-2 0-4-1-4-4V36c0-6 2-12 10-16z" fill="#7fb8a0" fill-opacity=".55" stroke="#2f4a40" stroke-width="2.5"/><path d="M18.5 34h27v20c0 2-1 3-3 3h-21c-2 0-3-1-3-3z" fill="${c}"/><rect x="20" y="38" width="24" height="10" fill="#f2ead8" stroke="#6a5a48" stroke-width="1.5"/></svg>`;
SVG_ICONS.preserve = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="58" rx="15" ry="3.5" fill="#00000026"/><path d="M20 10h24v6H20z" fill="#c8a040" stroke="#5a4418" stroke-width="2.5"/><path d="M19 16h26c4 6 4 34 0 40H19c-4-6-4-34 0-40z" fill="#e8f4f2" fill-opacity=".6" stroke="#3a5a5a" stroke-width="2.5"/><path d="M18 26h28v26c0 3-1 4-3 4H21c-2 0-3-1-3-4z" fill="${c}"/><circle cx="26" cy="36" r="3" fill="#ffffff80"/><circle cx="36" cy="44" r="2.5" fill="#ffffff80"/></svg>`;
SVG_ICONS.future = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="6" y="14" width="52" height="36" rx="4" fill="#f2ead8" stroke="#3a3f48" stroke-width="3"/><path d="M14 22h36" stroke="#3a3f48" stroke-width="2"/><path d="M13 42l9-8 7 5 9-11 7 4 6-7" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 8l8 8 8-8" fill="${c}" stroke="#3a3f48" stroke-width="2"/></svg>`;
export const ICON = id => {
  if (id.startsWith('svg:')) { const [, k, c, m] = id.split(':'); const v = SVG_ICONS[k]; return svgURL(typeof v === 'function' ? v('#' + c, +m) : v); }
  return `assets/item/${id}.png`;
};

export const ITEMS = {
  // 工具（圖示為自繪 SVG）
  hoe:   { name: '鋤頭', type: 'tool', desc: '翻土，把草地變成可以播種的耕地。也能挖開地上的埋沒金屬箱。' },
  can:   { name: '澆水壺', type: 'tool', desc: '替耕地澆水。對著水面使用可以裝滿。' },
  axe:   { name: '斧頭', type: 'tool', desc: '砍樹，取得木材。' },
  pick:  { name: '十字鎬', type: 'tool', desc: '敲碎礦岩，取得礦物。也能收回擺放的東西。' },
  rod:   { name: '釣竿', type: 'tool', desc: '對著水面使用來拋竿。魚上鉤（出現「！」）時再按一次使用，接著按住使用鍵讓綠色框罩住魚。' },
  net:   { name: '捕蟲網', type: 'tool', price: 300, desc: '對著前方的小蟲使用來捕捉。慢慢靠近（Caps Lock 開啟或輕推搖桿）比較不會嚇跑牠們；按住 Shift 跑步會更容易嚇跑。' },

  // 種子（圖示用作物本身的官方圖，介面加上「種」字角標）
  seed_rice:     { name: '稻穀種苗', type: 'seed', crop: 'rice', icon: 'sandbox_1_wheat', price: 25, desc: '當季：春、夏。4 天成熟。稻穀是生息演算裡最常見的食材，幾乎每道料理都用得到。' },
  seed_licorice: { name: '魔甘草根', type: 'seed', crop: 'licorice', icon: 'sandbox_1_sugar', price: 30, desc: '當季：春、秋、冬。3 天成熟。原本要在灌木叢裡採集，調香師把它馴化成可以種的品種。' },
  seed_mush:     { name: '木屑菌菌種', type: 'seed', crop: 'mush', icon: 'sandbox_1_mushroom', price: 40, desc: '當季：秋、冬。5 天成熟，之後每 3 天可再採收。' },
  seed_pepper:   { name: '野紅角幼苗', type: 'seed', crop: 'pepper', icon: 'sandbox_1_peper', price: 60, desc: '當季：夏、秋。6 天成熟，之後每 2 天可再採收。辣得很。' },

  // 食材（官方：採集灌木叢／種植獲得）
  rice:     { name: '稻穀', type: 'crop', icon: 'sandbox_1_wheat', sell: 40, desc: '常見的食材。' },
  licorice: { name: '魔甘草', type: 'crop', icon: 'sandbox_1_sugar', sell: 36, desc: '採集可獲得的食材之一。帶著甜味。' },
  mushroom: { name: '木屑菌', type: 'crop', icon: 'sandbox_1_mushroom', sell: 52, desc: '採集可獲得的食材之一。長在潮濕的木頭上。' },
  pepper:   { name: '野紅角', type: 'crop', icon: 'sandbox_1_peper', sell: 58, desc: '採集可獲得的食材之一。年很喜歡。' },
  egg:      { name: '羽獸蛋', type: 'crop', icon: 'sandbox_1_egg', sell: 45, desc: '野外常見的食材。森林的灌木叢裡偶爾撿得到，獸欄裡的熒羽獸也會下蛋。' },
  horn:     { name: '乳香腺', type: 'crop', icon: 'sandbox_1_horn', sell: 420, desc: '狩獵珍稀野獸時有機會獲得的夢幻食材。南方森林深處偶爾能採到。' },
  // 肉類（官方：狩獵野獸獲得；本作由獸欄裡畜養的狩獵物產出）
  venison:  { name: '圓圓肉片', type: 'meat', icon: 'sandbox_1_venison', sell: 70, desc: '狩獵野獸時有機會獲得的食材。跳獸的產物。' },
  beef:     { name: '帶骨腿肉', type: 'meat', icon: 'sandbox_1_beef', sell: 95, desc: '狩獵野獸時有機會獲得的食材。苔生獸的產物。' },
  poultry:  { name: '羽獸翅肉', type: 'meat', icon: 'sandbox_1_poultry', sell: 80, desc: '狩獵野獸時有機會獲得的食材。熒羽獸的產物。' },
  crab:     { name: '蟹鉗', type: 'meat', icon: 'sandbox_1_crab', sell: 85, desc: '狩獵野獸時有機會獲得的食材。岩殼蟹的產物。' },
  supermeat:{ name: '晶肝茸髓', type: 'meat', icon: 'sandbox_1_supermeat', sell: 900, desc: '狩獵珍稀野獸時有機會獲得的夢幻食材。只有大型狩獵物偶爾會產出。' },

  // 建材與礦物
  wood:    { name: '木材', type: 'mat', icon: 'sandbox_1_wood', sell: 6, desc: '最基礎的建築材料。砍樹取得。' },
  rock:    { name: '石材', type: 'mat', icon: 'sandbox_1_stone', sell: 8, desc: '更為常用的建築材料。敲碎巨大岩石取得。' },
  iron:    { name: '鐵礦石', type: 'mat', icon: 'sandbox_1_iron', sell: 26, desc: '高強度的建築材料。要有鐵礦分佈圖才能開採奇異礦脈。' },
  ketone:  { name: '澄亮石', type: 'mat', icon: 'sandbox_1_diamond', sell: 90, desc: '極高級的建築材料。要有澄亮石分佈圖才能開採澄亮礦脈。' },
  water:   { name: '清水', type: 'mat', icon: 'sandbox_1_water', sell: 10, desc: '關乎求生與建設的必要自然資源。把蟹蟹抽水泵放在水邊就能採集。' },
  gold:    { name: '粗製赤金', type: 'mat', icon: 'sandbox_1_gold', sell: 120, desc: '尚未加工的赤金。用冶鑄台熔煉，或從埋沒金屬箱裡挖到。' },
  shard:   { name: '晶瑩碎片', type: 'mat', icon: 'sandbox_1_dimensioncoin', sell: 160, desc: '少量產出的材料，可用於交易和兌換。暗索很愛收。' },
  ori:     { name: '源岩', type: 'mat', icon: 'MTL_SL_G1', sell: 8, desc: '敲碎源石礦岩取得。' },
  ori2:    { name: '固源岩', type: 'mat', icon: 'MTL_SL_G2', sell: 34, desc: '由源岩×3 加工而成。' },
  mn:      { name: '輕錳礦', type: 'mat', icon: 'MTL_SL_MANGANESE1', sell: 66, desc: '錳礦脈裡取得的稀有礦物。' },
  mn2:     { name: '三水錳礦', type: 'mat', icon: 'MTL_SL_MANGANESE2', sell: 240, desc: '深層源石裡偶爾出現的高級錳礦。' },
  stone:   { name: '研磨石', type: 'mat', icon: 'MTL_SL_PG1', sell: 80, desc: '偶爾從礦岩中掉出。' },
  junk:    { name: '破損裝置', type: 'mat', icon: 'MTL_SL_BOSS1', sell: 50, desc: '埋在礦場和沙灘的舊零件。三個可以修成一個裝置。' },
  iron2:   { name: '裝置', type: 'mat', icon: 'MTL_SL_BOSS2', sell: 180, desc: '由破損裝置×3 修復而成，機械的核心零件。' },
  sugar:   { name: '代糖', type: 'mat', icon: 'MTL_SL_STRG1', sell: 30, desc: '製造站生產的代糖。' },
  sugar2:  { name: '糖', type: 'mat', icon: 'MTL_SL_STRG2', sell: 110, desc: '由代糖×3 精製而成。' },

  // 生息演算料理（吃下回復理智）
  f_crabrice:   { name: '蟹肉碎拌飯', type: 'food', icon: 'sandbox_1_food_1', sell: 160, food: 30, desc: '稻穀拌上蟹鉗肉。吃下回復 30 理智。' },
  f_ration:     { name: '調味乾糧', type: 'food', icon: 'sandbox_1_food_2', sell: 150, food: 25, desc: '方便攜帶的乾糧。吃下回復 25 理智。' },
  f_smoked:     { name: '松枝燻肉', type: 'food', icon: 'sandbox_1_food_3', sell: 140, food: 30, desc: '用木材燻出香氣的腿肉。吃下回復 30 理智。' },
  f_sashimi:    { name: '鮮切蟹生', type: 'food', icon: 'sandbox_1_food_4', sell: 190, food: 28, desc: '新鮮現切的蟹鉗肉。吃下回復 28 理智。' },
  f_wrap:       { name: '炭烤獸肉捲餅', type: 'food', icon: 'sandbox_1_food_6', sell: 150, price: 420, food: 30, desc: '烤翅肉包進餅裡。吃下回復 30 理智。' },
  f_hunter:     { name: '獵人飯包', type: 'food', icon: 'sandbox_1_food_7', sell: 210, food: 40, desc: '獵人出門必備。吃下回復 40 理智。' },
  f_pie:        { name: '超級厚餡餅', type: 'food', icon: 'sandbox_1_food_8', sell: 260, food: 45, desc: '餡多到快滿出來。吃下回復 45 理智。' },
  f_mixrice:    { name: '香煎雜肉飯', type: 'food', icon: 'sandbox_1_food_10', sell: 280, food: 50, desc: '兩種肉一起下鍋。吃下回復 50 理智。' },
  f_jerky:      { name: '脫水增味肉乾', type: 'food', icon: 'sandbox_1_food_11', sell: 240, food: 35, desc: '耐放又夠味。吃下回復 35 理智。' },
  f_crabsteam:  { name: '蟹殼蒸飯', type: 'food', icon: 'sandbox_1_food_13', sell: 320, food: 55, desc: '用蟹殼當碗蒸的飯。吃下回復 55 理智。' },
  f_egg:        { name: '固態源溏心蛋補劑', type: 'food', icon: 'sandbox_1_food_36', sell: 230, food: 40, desc: '名字很嚇人，其實是溏心蛋。吃下回復 40 理智。' },
  f_yan:        { name: '炎國荒地菜肉酮', type: 'food', icon: 'sandbox_1_food_38', sell: 300, food: 55, desc: '荒地上的炎國家常菜。吃下回復 55 理智。' },
  f_feast:      { name: '部族狂歡晚宴', type: 'food', icon: 'sandbox_1_food_42', sell: 900, food: 90, desc: '一整桌的大餐。吃下回復 90 理智。' },
  f_eastern:    { name: '東國納米割烹', type: 'food', icon: 'sandbox_1_food_28', sell: 620, food: 75, desc: '精緻的東國料理。吃下回復 75 理智。' },
  f_laterano:   { name: '拉特蘭聖音湯醇', type: 'food', icon: 'sandbox_1_food_33', sell: 560, food: 70, desc: '拉特蘭風味的濃湯。吃下回復 70 理智。' },
  f_odd:        { name: '奇妙糅合物', type: 'food', icon: 'sandbox_1_food_0', sell: 5, food: 3, desc: '？？？做菜失敗的產物。吃下回復 3 理智……大概吧。' },
  // 理智補給（官方：可用於恢復理智）
  ap10:        { name: '應急理智小樣', type: 'food', icon: 'ap_supply_lt_10', sell: 20, food: 10, price: 60, desc: '用以臨時維持理智的應急小樣。回復 10 理智。' },
  ap60:        { name: '應急理智合劑', type: 'food', icon: 'ap_supply_lt_60', sell: 150, food: 60, price: 600, desc: '用以臨時維持理智的應急合劑。回復 60 理智。' },
  ap80:        { name: '應急理智加強劑', type: 'food', icon: 'ap_supply_lt_80', sell: 200, food: 80, price: 900, desc: '稍微加大了劑量的應急合劑。回復 80 理智。' },
  biscuit:     { name: '奶油夾心餅乾', type: 'food', icon: 'ap_supply_lt_100_2024_5', sell: 60, food: 22, desc: '阿米婭自己做的零食，出門總會帶幾包。回復 22 理智。' },
  ap_pie:      { name: '木瓜葉餡餅', type: 'food', icon: 'ap_supply_lt_100_2023_5', sell: 260, food: 50, desc: '阿米婭在炎國幹員鼓勵下，把葉菜加進了自己的餡餅料。回復 50 理智。' },
  ap_niangao:  { name: '金糖年糕', type: 'food', icon: 'ap_supply_lt_100_2023_4', sell: 300, food: 55, desc: '色澤金黃的炎國點心。回復 55 理智。' },
  ap_hotpot:   { name: '香辣火爐', type: 'food', icon: 'ap_supply_lt_100_2023_3', sell: 420, food: 70, desc: '年挑了自己最中意的食材，裝在小冶煉爐裡。回復 70 理智。' },
  ap_bun:      { name: '熱騰騰大包', type: 'food', icon: 'ap_supply_lt_100_2024_6', sell: 80, food: 35, price: 180, desc: '羅森便利店買的大包，熱氣騰騰。回復 35 理智。' },
  ap_can:      { name: '青菜蘿蔔罐頭', type: 'food', icon: 'ap_supply_lt_100_2022_1', sell: 120, food: 40, desc: '克洛絲出勤時常吃的罐頭，特意撒了些鹽。回復 40 理智。' },
  ap_tea:      { name: '手工寧神茶包', type: 'food', icon: 'ap_supply_lt_100_2026_5', sell: 500, food: 100, desc: '薰衣草、金盞花和一點蜂蜜乾調成的花茶。回復 100 理智。' },

  // 可放置：灌溉
  sprinkler:  { name: '自動灑水器', type: 'place', icon: 'svg:sprinkler', sell: 120, price: 450, desc: '放在耕地上，每天早上替上下左右 4 格澆水。（自繪圖示）' },
  sprinkler2: { name: '營養液噴灑器', type: 'place', icon: 'trap_548_xb2spk', sell: 300, price: 1400, range: 2, desc: '生息演算的灌溉設施。每天早上替周圍 8 格（九宮格）澆水。只能放在農田內。' },

  // 可放置：生息演算建築與戰術道具（type: machine）
  m_planterx: { name: '種植箱集群', type: 'machine', icon: 'sandbox_1_building_1', sell: 600, desc: '部署後，每天產出 3 個稻穀。' },
  d_greenbox: { name: '稻穀種植槽', type: 'machine', icon: 'trap_544_xb2fmr', sell: 150, price: 480, desc: '小型的稻穀種植槽。部署後，每天產出 1 個稻穀。' },
  m_pump:     { name: '蟹蟹抽水泵', type: 'machine', icon: 'sandbox_1_tactical_15', sell: 200, desc: '要部署在水邊。每天採集 3 份清水。' },
  m_smelt1:   { name: '冶鑄台Ⅰ', type: 'machine', icon: 'sandbox_1_building_2', sell: 300, desc: '用清水×1 與鐵礦石×2 合成粗製赤金。放料後隔天早上完成。' },
  m_smelt2:   { name: '冶鑄台Ⅱ', type: 'machine', icon: 'sandbox_1_building_3', sell: 300, desc: '用清水×1 與石材×5 合成粗製赤金。放料後隔天早上完成。' },
  m_smelt3:   { name: '冶鑄台Ⅲ', type: 'machine', icon: 'sandbox_1_building_4', sell: 300, desc: '用清水×1 與木材×8 合成粗製赤金。放料後隔天早上完成。' },
  m_wood:     { name: '全自動切木站', type: 'machine', icon: 'sandbox_1_building_38', sell: 800, desc: '部署後，每天產出 5 個木材。' },
  m_stone:    { name: '全自動掘石站', type: 'machine', icon: 'sandbox_1_building_39', sell: 800, desc: '部署後，每天產出 4 個石材。' },
  m_iron:     { name: '全自動採鐵站', type: 'machine', icon: 'sandbox_1_building_40', sell: 1200, desc: '部署後，每天產出 2 個鐵礦石。' },
  m_pen:      { name: '獸欄', type: 'machine', icon: 'sandbox_1_building_23', sell: 400, cap: 2, desc: '可以畜養捕獲的狩獵物（2 隻）。畜養時，每天有機率產出食材。' },
  m_pen2:     { name: '大型獸欄', type: 'machine', icon: 'sandbox_1_building_41', sell: 1500, cap: 4, big: true, desc: '圈養大型生物的獸欄（4 隻），大角跳獸、茂密苔生獸也住得下。' },
  m_trap:     { name: '捕獵籠', type: 'machine', icon: 'sandbox_1_tactical_20', sell: 60, desc: '放在森林或沙灘，隔天早上會抓到一隻常見的狩獵物（用完就壞）。' },
  m_trap2:    { name: '高級捕獵籠', type: 'machine', icon: 'sandbox_1_tactical_27', sell: 200, desc: '隔天早上必定抓到一隻狩獵物，也抓得到大型的（用完就壞）。' },
  m_lure:     { name: '源石蟲引誘器I', type: 'machine', icon: 'sandbox_1_tactical_31', sell: 80, desc: '僅能部署在草地上。隔天會吸引 1 隻稀有的源石蟲過來，觸發 1 次後失效。' },
  // 消耗品
  glow:     { name: '熒光棒', type: 'scout', icon: 'sandbox_1_tactical_22', price: 120, sell: 30, desc: '偵察一定範圍內的視野：使用後標出周圍 10 格內所有埋沒金屬箱。' },
  finder:   { name: '尋寶儀', type: 'scout', icon: 'sandbox_1_tactical_23', price: 450, sell: 100, desc: '偵察埋沒金屬箱：使用後在地圖上標出今天所有埋沒金屬箱的位置。' },
  feed:     { name: '馴獸口糧', type: 'feed', icon: 'sandbox_1_tactical_41', price: 40, sell: 10, desc: '餵給獸欄裡的狩獵物，當天產出機率大幅提升、好感上升。' },
  box:      { name: '駄獸盲盒', type: 'box', icon: 'act30side_token_box', price: 400, sell: 100, desc: '「跑跑駄獸」聯動盲盒。商人們都很樂意拿東西跟你換——拿在手上使用就能換到隨機的商品。' },
  // 分佈圖（艾雅法拉販售；官方：允許開採對應礦點）
  map_stone:   { name: '阿爾薩蘭石礦分佈圖', type: 'permit', icon: 'sandbox_1_craft_2', price: 400, desc: '允許開採【巨大岩石】，取得石材。' },
  map_iron:    { name: '阿爾薩蘭鐵礦分佈圖', type: 'permit', icon: 'sandbox_1_craft_3', price: 1200, desc: '允許開採【奇異礦脈】，取得鐵礦石。' },
  map_diamond: { name: '阿爾薩蘭澄亮石分佈圖', type: 'permit', icon: 'sandbox_1_craft_4', price: 3200, desc: '允許開採【澄亮礦脈】，取得澄亮石。' },
  map_wood:    { name: '阿爾薩蘭林地分佈圖', type: 'permit', icon: 'sandbox_1_craft_1', price: 800, desc: '允許開採【雜木林】：南方森林的大樹也能砍了，木材加倍。' },
  // 遺物（獲得後自動生效，收進「遺物」欄）
  r_cook:  { name: '《在阿爾薩蘭烹飪的一百個小訣竅》', type: 'relic', icon: 'sandbox_1_craft_10', sell: 0, desc: '製作料理時有 15% 機率返還所有材料。' },
  r_more:  { name: '「積少成多」', type: 'relic', icon: 'sandbox_1_craft_5', sell: 0, desc: '收成時有 20% 機率獲得額外食材。' },
  r_gold:  { name: '「覓金者」', type: 'relic', icon: 'sandbox_1_craft_7', sell: 0, desc: '冶鑄台有 35% 機率多產出 1 個粗製赤金。' },
  r_trade: { name: '交易所貴客憑證', type: 'relic', icon: 'sandbox_1_craft_9', sell: 0, desc: '向商人購買時一律 9 折。' },
  r_mine:  { name: '《採掘技巧要領》', type: 'relic', icon: 'sandbox_1_craft_13', sell: 0, desc: '敲碎礦岩時有 25% 機率額外產出材料。' },

  // 家具（圖示：生息演算擺設）
  d_bench:    { name: '簡約長椅', type: 'decor', icon: 'trap_612_xb2obch', comfort: 2, price: 300, sell: 100, desc: '可以坐下休息，慢慢回復理智。舒適度 +2。' },
  d_pot:      { name: '清幽盆栽', type: 'decor', icon: 'trap_611_xb2oppt', comfort: 2, price: 250, sell: 80, desc: '舒適度 +2。' },
  d_planter:  { name: '便攜式種植槽', type: 'decor', icon: 'trap_400_xbfarm', comfort: 3, price: 420, sell: 140, desc: '種滿花草的種植槽。舒適度 +3。' },
  d_pylon:    { name: '能源增幅裝置', type: 'decor', icon: 'trap_609_xb2opwr', comfort: 4, price: 850, sell: 280, desc: '晚上會發光。舒適度 +4。' },
  // 宿舍家具：場景用官方 3D 模型（assets/furni/<id>/），圖示用 PRTS「家具_○○.png」；model.size＝最長邊（格）
  fu_bench:     { name: '共享長椅', type: 'decor', icon: 'furn_bench', model: { tex: 'TX_molKitchen_furni_01.png', size: 1.9 }, comfort: 3, price: 900, sell: 300, desc: '基建宿舍的家具。舒適度 +3。（官方宿舍家具 3D 模型）' },
  fu_grill:     { name: '戶外明火燒烤架', type: 'decor', icon: 'furn_grill', model: { tex: 'TX_act36d0_furni_01.png', size: 1.2 }, comfort: 4, price: 1200, sell: 400, desc: '基建宿舍的家具。舒適度 +4。（官方宿舍家具 3D 模型）' },
  fu_sunflower: { name: '向日葵花盆', type: 'decor', icon: 'furn_sunflower', model: { tex: 'TX_fNearl_furni_01.png', size: 0.6 }, comfort: 1, price: 400, sell: 130, desc: '基建宿舍的家具。舒適度 +1。（官方宿舍家具 3D 模型）' },
  fu_plant:     { name: '厚葉盆栽', type: 'decor', icon: 'furn_plant', model: { tex: 'TX_specimen_furni_01.png', size: 0.7 }, comfort: 1, price: 450, sell: 150, desc: '基建宿舍的家具。舒適度 +1。（官方宿舍家具 3D 模型）' },
  fu_brazier:   { name: '蘭賽拉爾火盆', type: 'decor', icon: 'furn_brazier', model: { tex: 'TX_rococo_furni_01.png', size: 1 }, comfort: 3, price: 1000, sell: 330, desc: '基建宿舍的家具。舒適度 +3。（官方宿舍家具 3D 模型）' },
  fu_table:     { name: '原木餐桌', type: 'decor', icon: 'furn_table', model: { tex: 'TX_wooden_furni_01.png', size: 1.8 }, comfort: 3, price: 1100, sell: 360, desc: '基建宿舍的家具。舒適度 +3。（官方宿舍家具 3D 模型）' },
  fu_planter:   { name: '「常青培育員」', type: 'decor', icon: 'furn_planter', model: { tex: 'TX_coastCottage_furni_01.png', size: 1.8 }, comfort: 4, price: 1300, sell: 430, desc: '基建宿舍的家具，長椅兼花台。舒適度 +4。（官方宿舍家具 3D 模型）' },
  d_bbq:      { name: '食品加工廠', type: 'decor', icon: 'trap_562_xb2bbq', comfort: 5, price: 1300, sell: 420, desc: '戶外烤爐，站在旁邊也能製作料理。舒適度 +5。' },
  d_fountain: { name: '澄澈清泉', type: 'decor', icon: 'trap_610_xb2ofnt', comfort: 8, price: 3200, sell: 1000, desc: '小型噴泉，也能替澆水壺裝水。舒適度 +8。' },
  d_lamp:     { name: '無主的礦燈', type: 'decor', icon: 'main16_minelamp', comfort: 3, price: 680, sell: 220, desc: '不知道是誰留在礦坑裡的舊礦燈，入夜後會亮起暖光。舒適度 +3。' },
  d_flowerbed:{ name: '亞麻幼苗', type: 'decor', icon: 'trap_547_xb2fmf2', comfort: 3, price: 560, sell: 180, desc: '整排剛冒芽的亞麻。舒適度 +3。' },
  d_foliage:  { name: '觀賞植物', type: 'decor', icon: 'trap_590_xb2oflr', comfort: 2, price: 340, sell: 110, desc: '調香師培育出的室外品種。舒適度 +2。' },
  d_trophy:   { name: '「基建能手」', type: 'decor', icon: 'trap_595_xb2otph', comfort: 4, price: 1200, sell: 380, desc: '表揚基建能手的獎盃，看起來很氣派。舒適度 +4。' },
  d_vending:  { name: '食品供給站', type: 'decor', icon: 'trap_618_xb2fostr', comfort: 4, price: 1500, sell: 480, desc: '晚上會發光的食品供給站。舒適度 +4。' },
  d_woodpile: { name: '木材處理中心', type: 'decor', icon: 'trap_635_xb2owdp', comfort: 1, price: 150, sell: 50, desc: '堆得整整齊齊的木材。舒適度 +1。' },
  s_fountain: { name: '靈動清泉', type: 'decor', icon: 'sandbox_1_building_28', comfort: 6, price: 2200, sell: 700, desc: '可以美化駐紮地。也能替澆水壺裝水。舒適度 +6。' },
  s_pot:      { name: '靜謐盆栽', type: 'decor', icon: 'sandbox_1_building_29', comfort: 3, price: 500, sell: 160, desc: '可以美化駐紮地。舒適度 +3。' },
  s_bench:    { name: '休閒長椅', type: 'decor', icon: 'sandbox_1_building_30', comfort: 3, price: 600, sell: 200, desc: '可以美化駐紮地，也可以坐下休息。舒適度 +3。' },
  s_memorial: { name: '「紀念」', type: 'decor', icon: 'sandbox_1_building_32', comfort: 12, sell: 0, desc: '擺滿了強敵的象徵物，有些是預警，有些是紀念。完成所有補給委託的證明。舒適度 +12。' },
  s_heart:    { name: '「源石蟲之心」', type: 'decor', icon: 'sandbox_1_building_37', comfort: 10, sell: 0, desc: '環廊源石蟲慶典優勝者的證明。舒適度 +10。' },
  // 夕的畫作（自繪圖示）與夕墨
  d_paint_scroll: { name: '山水長卷', type: 'decor', icon: 'svg:paint:3b6f5a:26', comfort: 8, price: 2600, sell: 800, desc: '夕親筆的山水長卷，看久了好像會被吸進畫裡。舒適度 +8。', art: 0x3b6f5a },
  d_paint_poem:   { name: '題詩扇面', type: 'decor', icon: 'svg:paint:d8b56a:32', comfort: 6, price: 1800, sell: 560, desc: '扇面上題著一首短詩。舒適度 +6。', art: 0xd8b56a },
  d_paint_photo:  { name: '試驗田寫生', type: 'decor', icon: 'svg:paint:6aa6d8:30', comfort: 5, price: 1500, sell: 460, desc: '夕畫的試驗田，田裡還有一隻小小的兔子。舒適度 +5。', art: 0x6aa6d8 },
  d_paint_draft:  { name: '畫中人立屏', type: 'decor', icon: 'svg:paint:8a5a9a:22', comfort: 10, price: 3800, sell: 1200, desc: '夕最滿意的作品之一。舒適度 +10。', art: 0x8a5a9a },
  inker:          { name: '夕墨', type: 'gift', icon: 'act16d5_token_inker', price: 900, sell: 300, desc: '夕自製的墨，沒有人知道製作方法。正面刻著「星藏點雪」。年看到應該會很開心。' },

  // 狩獵物（官方：被獵獲的○○，可以畜養在獸欄內）
  an_hopper:  { name: '被獵獲的小角跳獸', type: 'animal', icon: 'sandbox_1_animal_1', sell: 150, desc: '可以畜養在獸欄內；被畜養時，有機率產出圓圓肉片。' },
  an_hopper2: { name: '被獵獲的大角跳獸', type: 'animal', icon: 'sandbox_1_animal_2', sell: 400, big: true, desc: '要住大型獸欄。被畜養時，有機率產出圓圓肉片（較多）。' },
  an_moss:    { name: '被獵獲的苔生獸', type: 'animal', icon: 'sandbox_1_animal_3', sell: 200, desc: '可以畜養在獸欄內；被畜養時，有機率產出帶骨腿肉。' },
  an_moss2:   { name: '被獵獲的茂密苔生獸', type: 'animal', icon: 'sandbox_1_animal_4', sell: 520, big: true, desc: '要住大型獸欄。被畜養時，有機率產出帶骨腿肉（較多），偶爾還有晶肝茸髓。' },
  an_crab:    { name: '被獵獲的岩殼蟹', type: 'animal', icon: 'sandbox_1_animal_5', sell: 180, desc: '可以畜養在獸欄內；被畜養時，有機率產出蟹鉗。' },
  an_crab2:   { name: '被獵獲的結晶岩殼蟹', type: 'animal', icon: 'sandbox_1_animal_6', sell: 360, desc: '被畜養時，有機率產出蟹鉗，殼上偶爾掉下晶瑩碎片。' },
  an_crab3:   { name: '被獵獲的「鉗鉗生風」', type: 'animal', icon: 'sandbox_1_animal_7', sell: 600, big: true, desc: '要住大型獸欄。被畜養時，有機率產出大量蟹鉗。' },
  an_bird:    { name: '被獵獲的熒羽獸', type: 'animal', icon: 'sandbox_1_animal_8', sell: 260, desc: '被畜養時，有機率產出羽獸蛋或羽獸翅肉。' },
  // 第二批狩獵物（生息演算《沙洲遺聞》等；圖示取自 PRTS「生息演算 動物」官方圖）
  an_fluff:   { name: '絨絨獸', type: 'animal', icon: 'sandbox_2_animal_10', sell: 320, desc: '毛茸茸的小獸。被畜養時，有機率產出毛線，偶爾掉下一整片皮毛。' },
  an_spirit:  { name: '靈絨獸', type: 'animal', icon: 'sandbox_2_animal_12', sell: 680, big: true, desc: '要住大型獸欄。被畜養時，有機率產出較多毛線與皮毛。' },
  an_peck:    { name: '啄奔羽獸', type: 'animal', icon: 'sandbox_2_animal_9', sell: 300, desc: '跑得飛快的羽獸。被畜養時，有機率產出羽獸蛋或鮮羽末。' },
  an_herb:    { name: '被獵獲的香草翼獸', type: 'animal', icon: 'sandbox_1_animal_21', sell: 280, desc: '背上長著香草的翼獸。被畜養時，有機率產出香草莖葉。' },
  an_sand:    { name: '被獵獲的遊砂獸', type: 'animal', icon: 'sandbox_1_animal_22', sell: 340, desc: '在沙地裡游動的野獸。被畜養時，有機率產出遊砂尾，偶爾掉下遊砂獸角質。' },
  an_flower:  { name: '被獵獲的擬南獸', type: 'animal', icon: 'sandbox_1_animal_24', sell: 300, desc: '身上開著花的野獸。被畜養時，有機率產出擬南捲。' },
  // 新產物與紡織材料（圖示：PRTS「生息演算 資源」官方圖）
  fur:      { name: '皮毛', type: 'mat', icon: 'sandbox_2_fur', sell: 130, desc: '絨絨獸、靈絨獸的產物。兩張皮毛加清水可以鞣成防水革。' },
  wool:     { name: '毛線', type: 'mat', icon: 'sandbox_2_wool', sell: 95, desc: '絨絨獸身上取下的毛線。' },
  wings:    { name: '鮮羽末', type: 'mat', icon: 'sandbox_1_wings', sell: 70, desc: '啄奔羽獸換下的細羽。' },
  shell:    { name: '遊砂獸角質', type: 'mat', icon: 'sandbox_1_shell', sell: 280, desc: '遊砂獸偶爾脫落的堅硬角質，很少見。' },
  snake:    { name: '遊砂尾', type: 'meat', icon: 'sandbox_1_snake', sell: 110, desc: '遊砂獸的產物，可以入菜。' },
  dragon:   { name: '香草莖葉', type: 'crop', icon: 'sandbox_1_dragon', sell: 90, desc: '香草翼獸背上長出的香草，香氣很重。' },
  flower:   { name: '擬南捲', type: 'crop', icon: 'sandbox_1_flower', sell: 85, desc: '擬南獸身上的花捲，曬乾後像肉桂。' },
  flax:     { name: '乾亞麻', type: 'crop', icon: 'sandbox_2_flax', sell: 50, desc: '收成後曬乾的亞麻，三份可以在製造站織成布匹。' },
  fabric:   { name: '布匹', type: 'mat', icon: 'sandbox_2_fabric', sell: 210, desc: '用乾亞麻織成的布。' },
  leather:  { name: '防水革', type: 'mat', icon: 'sandbox_2_leather', sell: 360, desc: '用皮毛和清水鞣成的皮革。' },
  seed_flax: { name: '亞麻種子', type: 'seed', crop: 'flax', icon: 'sandbox_2_flax', price: 45, desc: '當季：春、夏。5 天成熟，之後每 3 天可再收成。' },

  // 漁獲（圖示：官方敵人圖鑑）
  fish_crab:  { name: '岩殼蟹', type: 'fish', icon: 'enemy_7006_xbcrab', sell: 60, desc: '背著石頭殼的螃蟹，池塘裡最常見。' },
  fish_turtle:{ name: '反殼龜', type: 'fish', icon: 'enemy_10133_pycrol', sell: 230, desc: '殼長反了的烏龜。' },
  sea_scorp:  { name: '暗潮鉗獸', type: 'fish', icon: 'enemy_1178_dscorp', sell: 270, desc: '喜歡陰暗潮濕的水域，夜裡和雨天會出現在池塘。' },
  fish_ray:   { name: '掠海漂移體', type: 'fish', icon: 'enemy_2025_syufo', sell: 40, desc: '海裡最常見的海嗣，平平地滑來滑去。' },
  fish_jelly: { name: '浮海飄航者', type: 'fish', icon: 'enemy_1150_dsjely', sell: 95, desc: '傍晚之後比較常見，像水母一樣漂著。' },
  fish_slide: { name: '底海滑動者', type: 'fish', icon: 'enemy_1148_dssbr', sell: 115, desc: '滑溜溜的，很難抓穩。' },
  fish_bone:  { name: '骨海漂流體', type: 'fish', icon: 'enemy_2021_syfish', sell: 160, desc: '雨天比較容易釣到。' },
  fish_box:   { name: '箱形恐魚', type: 'fish', icon: 'enemy_2035_sybox', sell: 340, desc: '稀有的恐魚。斯卡蒂說可以吃。' },
  fish_chest: { name: '寶箱恐魚', type: 'fish', icon: 'enemy_10008_trbbox', sell: 900, desc: '傳說中的恐魚，肚子裡藏著寶物。' },
  sea_hond:   { name: '殼海狂奔者', type: 'fish', icon: 'enemy_1147_dshond', sell: 95, desc: '游得飛快的海嗣。' },
  sea_urch:   { name: '囊海爬行者', type: 'fish', icon: 'enemy_1152_dsurch', sell: 115, desc: '夜裡會爬到淺灘。' },
  sea_bow:    { name: '脊海噴吐者', type: 'fish', icon: 'enemy_1149_dsbow', sell: 135, desc: '會噴水的海嗣。' },
  sea_lntc:   { name: '缽海收割者', type: 'fish', icon: 'enemy_1151_dslntc', sell: 175, desc: '外殼像一口缽。' },
  sea_zeni:   { name: '固海鑿石者', type: 'fish', icon: 'enemy_2022_syzeni', sell: 210, desc: '把岩石鑿空當作巢。' },
  sea_excu:   { name: '始海穿刺者', type: 'fish', icon: 'enemy_1153_dsexcu', sell: 540, desc: '深海的稀客。斯卡蒂看到會皺眉。' },

  // 小蟲（源石蟲類用生息演算的源石蟲圖，官方用途：登記後可參加環廊源石蟲慶典）
  bug_slime:   { name: '源石蟲', type: 'bug', fest: 1, icon: 'sandbox_1_insect_3', sell: 30, desc: '到處都有的源石蟲。' },
  bug_slimea:  { name: '源石蟲·α', type: 'bug', fest: 1, icon: 'sandbox_1_insect_4', sell: 90, desc: '個頭比較大的源石蟲。' },
  bug_acid:    { name: '酸液源石蟲', type: 'bug', fest: 1, icon: 'sandbox_1_insect_7', sell: 60, desc: '森林裡比較常見。' },
  bug_acida:   { name: '酸液源石蟲·α', type: 'bug', fest: 1, icon: 'sandbox_1_insect_8', sell: 150, desc: '酸液特別濃的個體。' },
  bug_bslime:  { name: '高能源石蟲', type: 'bug', fest: 1, icon: 'sandbox_1_insect_9', sell: 130, desc: '住在礦區的源石蟲。' },
  bug_bslimea: { name: '高能源石蟲·α', type: 'bug', fest: 1, icon: 'sandbox_1_insect_10', sell: 280, desc: '礦區深處才找得到。' },
  bug_hot:     { name: '灼熱源石蟲', type: 'bug', fest: 1, icon: 'sandbox_1_insect_1', sell: 110, desc: '晴天的礦區很常見，摸起來燙燙的。' },
  bug_fire:    { name: '熾焰源石蟲', type: 'bug', fest: 1, icon: 'sandbox_1_insect_2', sell: 260, desc: '晴天正午的礦區偶爾出現。' },
  bug_boom:    { name: '爆裂源石蟲', type: 'bug', fest: 1, icon: 'sandbox_1_insect_11', sell: 170, desc: '草地上的危險分子，別捏太用力。' },
  bug_wing:    { name: '振翅源石蟲', type: 'bug', fest: 1, icon: 'sandbox_1_insect_18', sell: 150, desc: '會飛！很容易被嚇跑。' },
  bug_charge:  { name: '衝鋒源石蟲', type: 'bug', fest: 1, icon: 'sandbox_1_insect_19', sell: 120, desc: '喜歡在田裡橫衝直撞。' },
  bug_armor:   { name: '披甲源石蟲', type: 'bug', fest: 1, icon: 'sandbox_1_insect_20', sell: 220, desc: '殼很硬，躲在森林的落葉堆裡。' },
  bug_black:   { name: '黑水源石蟲', type: 'bug', fest: 1, icon: 'sandbox_1_insect_14', sell: 160, desc: '只在下雨天出現。' },
  bug_blacka:  { name: '黑水源石蟲·α', type: 'bug', fest: 1, icon: 'sandbox_1_insect_15', sell: 380, desc: '大雨天才看得到的罕見個體。' },
  bug_spider:  { name: '變異岩蛛', type: 'bug', fest: 1, icon: 'sandbox_1_insect_5', sell: 140, desc: '礦區的岩縫裡爬來爬去。' },
  bug_spidera: { name: '變異岩蛛·α', type: 'bug', fest: 1, icon: 'sandbox_1_insect_6', sell: 300, desc: '腳特別長的變異岩蛛。' },
  bug_bigspider:  { name: '變異巨岩蛛', type: 'bug', fest: 1, icon: 'sandbox_1_insect_12', sell: 520, desc: '夜晚的礦區才會出現的大傢伙。' },
  bug_bigspidera: { name: '變異巨岩蛛·α', type: 'bug', fest: 1, icon: 'sandbox_1_insect_13', sell: 900, desc: '夜晚礦區的霸主。' },
  bug_shiny:   { name: '「閃亮噗嚕」', type: 'bug', fest: 1, icon: 'sandbox_1_insect_16', sell: 1500, desc: '傳說中閃閃發亮的源石蟲，非常罕見。' },
  bug_jaw:     { name: '小顎蟲', type: 'bug', icon: 'enemy_18002_lhbetl', sell: 85, desc: '在草地上蹦蹦跳跳。' },
  bug_berry:   { name: '漿果蟲', type: 'bug', icon: 'enemy_10002_trtrsl', sell: 90, desc: '喜歡待在作物旁邊。' },
  bug_tree:    { name: '擬樹蟲', type: 'bug', icon: 'enemy_7065_xbpnst', sell: 230, desc: '偽裝成小樹苗的蟲。' },
  bug_shell:   { name: '盜殼蟲', type: 'bug', icon: 'enemy_10131_pycshd', sell: 120, desc: '在海灘上偷別人的殼。' },
  bug_wind:    { name: '震風蟲', type: 'bug', icon: 'enemy_7073_xblcst', sell: 260, desc: '只在颳強風的日子出現在海灘。' },
  bug_ice:     { name: '冰爆源石蟲', type: 'bug', icon: 'enemy_1067_snslime', sell: 160, desc: '只在下雨天出現。' },
  bug_glow:    { name: '熒殼源石蟲', type: 'bug', icon: 'enemy_6008_mtslms', sell: 190, desc: '夜晚會發光的源石蟲。' },
  bug_stag:    { name: '巨鍬蟲', type: 'bug', icon: 'enemy_18004_lhbmom', sell: 620, desc: '森林深處的夜行性大蟲。' },
  bug_rainbow: { name: '斑斕蟲', type: 'bug', icon: 'enemy_18007_lhbque', sell: 900, desc: '傳說中的美麗昆蟲，非常罕見。' },
  sea_diaman:  { name: '磐蟹', type: 'bug', icon: 'enemy_1016_diaman', sell: 70, desc: '在沙灘上橫著走的螃蟹。' },
  sea_chest:   { name: '寶箱寄居磐蟹', type: 'bug', icon: 'enemy_7068_xbchst', sell: 1200, desc: '背著寶箱的磐蟹，夜裡偶爾在沙灘出沒。' },
};

// ───────── 第一梯隊（星露谷）：果樹、作物品質、肥料、加工設施 ─────────
// 果樹（星露谷果樹）：種下樹苗 TREE_DAYS 天後長成，當季每天結 1 顆果實（樹上最多 3 顆）
export const TREE_DAYS = 10;
export const FRUITS = {
  cherry: { name: '櫻桃', col: 'c0303a', hex: 0xc0303a, season: 0, sell: 70, price: 900 },
  peach:  { name: '桃子', col: 'f7a8a0', hex: 0xf7a8a0, season: 1, sell: 85, price: 1000 },
  apple:  { name: '蘋果', col: 'e0474c', hex: 0xe0474c, season: 2, sell: 80, price: 950 },
  orange: { name: '柑橘', col: 'f39a2a', hex: 0xf39a2a, season: 3, sell: 95, price: 1100 },
};
const SEASON_NAME = ['春', '夏', '秋', '冬'];
for (const [id, f] of Object.entries(FRUITS)) {
  ITEMS[id] = { name: f.name, type: 'crop', icon: `svg:fruit:${f.col}`, sell: f.sell, desc: `果樹結的果實，${SEASON_NAME[f.season]}天當季。（自繪圖示）` };
  ITEMS['tree_' + id] = { name: `${f.name}樹苗`, type: 'sapling', fruit: id, icon: `svg:sapling:${f.col}`, price: f.price, sell: Math.round(f.price / 4), desc: `種在農田內的草地上，${TREE_DAYS} 天後長成，${SEASON_NAME[f.season]}天每天結一顆${f.name}。十字鎬可移植。（自繪圖示）` };
}
// 肥料（星露谷）：施在耕地上，收成前一直有效
ITEMS.fert_q = { name: '基礎肥料', type: 'fert', icon: 'svg:fert:7bd88f', price: 60, sell: 8, desc: '施在耕地上，收成出現銀星、金星品質的機率提高。（自繪圖示）' };
ITEMS.fert_s = { name: '速效肥料', type: 'fert', icon: 'svg:fert:2ec4d6', price: 90, sell: 12, desc: '施在耕地上，作物每天有 1/3 機率多長一天。（自繪圖示）' };
// 源石錠期貨（動森大頭菜）：售價看當下行情（main.js G.turnipPrice），隔週過期
ITEMS.ori_future = { name: '源石錠期貨', type: 'future', icon: 'svg:future:f4c430', sell: 1, desc: '週日上午在雜貨店買進、週一到週六依當下行情賣回雜貨店的票券。價格每天上午、下午各變一次，下週日就會過期。不能放進出貨箱。（自繪圖示）' };
ITEMS.ori_future_x = { name: '過期的期貨', type: 'future', icon: 'svg:future:8a8f96', sell: 0, desc: '超過一週沒賣掉的源石錠期貨，已經沒有價值了。（自繪圖示）' };
// 加工設施（星露谷酒桶、醃漬罐）
ITEMS.m_keg = { name: '發酵槽', type: 'machine', icon: 'svg:keg', sell: 400, desc: '放入作物或果實，3 天後做成發酵飲（約 2.25 倍售價）。對著它互動即放入手上的作物。（自繪圖示）' };
ITEMS.m_jar = { name: '保存罐', type: 'machine', icon: 'svg:jar', sell: 250, desc: '放入作物或果實，2 天後做成醃漬品或果醬（約 2 倍＋50 售價）。對著它互動即放入手上的作物。（自繪圖示）' };
// 可加工、可分品質的作物
export const QUALITY_BASE = ['rice', 'licorice', 'mushroom', 'pepper', ...Object.keys(FRUITS)];
const BASE_COL = { rice: 'e8c860', licorice: 'c8a070', mushroom: 'd8b088', pepper: 'e5552f' };
for (const id of QUALITY_BASE) {
  const b = ITEMS[id], col = BASE_COL[id] || FRUITS[id].col, fruit = !!FRUITS[id];
  for (const [q, tag, k] of [[1, '銀星', 1.25], [2, '金星', 1.5]]) ITEMS[`${id}_q${q}`] = { ...b, name: `${b.name}（${tag}）`, q, base: id, sell: Math.round(b.sell * k), desc: `${tag}品質的${b.name}，售價 ×${k}。也能拿去做料理、交委託。` };
  ITEMS['drink_' + id] = { name: `${b.name}發酵飲`, type: 'artisan', icon: `svg:drink:${col}`, sell: Math.round(b.sell * 2.25), from: id, desc: `用發酵槽把${b.name}發酵 3 天做成的飲品。（自繪圖示）` };
  ITEMS['jam_' + id] = { name: fruit ? `${b.name}果醬` : `醃${b.name}`, type: 'artisan', icon: `svg:preserve:${col}`, sell: b.sell * 2 + 50, from: id, desc: `用保存罐把${b.name}放 2 天做成的${fruit ? '果醬' : '醃漬品'}。（自繪圖示）` };
}
export const PROCESS = { m_keg: { pre: 'drink_', days: 3, verb: '發酵' }, m_jar: { pre: 'jam_', days: 2, verb: '醃漬' } };
// 羅德島資料室（動森博物館）：可捐贈的種類與里程碑獎勵
export const MUSEUM_MINERALS = ['ori', 'ori2', 'rock', 'iron', 'ketone', 'gold', 'mn', 'mn2', 'stone', 'shard', 'junk'];
export const MUSEUM_REWARDS = [
  { n: 5, money: 500, text: '500 龍門幣' },
  { n: 15, item: ['m_keg', 1], text: '發酵槽 ×1' },
  { n: 25, item: ['fert_q', 20], text: '基礎肥料 ×20' },
  { n: 35, item: ['tree_apple', 2], text: '蘋果樹苗 ×2' },
  { n: 45, item: ['ap_tea', 3], text: '手工寧神茶包 ×3' },
  { n: 55, money: 15000, text: '15000 龍門幣' },
];

// 舊存檔的道具 → 新道具（[新id, 倍數]）；找不到的會依原售價退成龍門幣
export const MIGRATE = {
  fiber: ['wood', 1], board: ['wood', 4], d_tree: ['s_pot', 1], mbox: ['box', 1], seed_sugar: ['seed_licorice', 1],
  seed_petal: ['seed_rice', 1], seed_wheat: ['seed_rice', 1], wheat: ['rice', 1], seed_sap: ['seed_pepper', 1], sap: ['pepper', 1],
  seed_berry: ['seed_pepper', 1], seed_bloom: ['seed_mush', 1], seed_cotton: ['seed_mush', 1], seed_ester: ['seed_pepper', 1], seed_alcohol: ['seed_pepper', 1],
};
export const REFUND = { petal: 72, ester: 160, alcohol: 118, sweetie: 40, berry: 74, bloom: 118, cotton: 150, ester2: 430, sugarcube: 70, tea: 150, pancake: 130, yumyum: 300, garum: 160,
  fert_fast: 20, fert_wet: 16, bait: 4, lure: 15, geode: 30, gem_crystal: 180, gem_obsidian: 220, fossil: 300, gem_sinter: 420, gem_yerla: 680, chips: 120, erin: 210, seafood: 280, berrytart: 360 };
// 舊作物 → 新作物（田裡的）
export const CROP_MIGRATE = { sugar: 'licorice', mush: 'mush', petal: 'rice', sap: 'pepper', ester: 'pepper', alcohol: 'pepper', berry: 'pepper', wheat: 'rice', bloom: 'mush', cotton: 'mush' };

// 蟲：hab＝出沒地區，night／rain／sun／wind＝限定，w＝權重，col＝[身體, 晶體]，fly＝會飛
export const BUGS = [
  { id: 'bug_slime', hab: 'grass', w: 30, col: [0x3a3a40, 0xff8a2a] },
  { id: 'bug_slimea', hab: 'grass', w: 6, col: [0x2c2c34, 0xff6a1a] },
  { id: 'bug_jaw', hab: 'grass', w: 14, col: [0xc9a27a, 0xf4e0c0] },
  { id: 'bug_boom', hab: 'grass', w: 6, col: [0x4a2a2a, 0xff4a3a] },
  { id: 'bug_berry', hab: 'farm', w: 18, col: [0x6aa84f, 0xf2a03a] },
  { id: 'bug_charge', hab: 'farm', w: 10, col: [0x5a4030, 0xffb040] },
  { id: 'bug_acid', hab: 'forest', w: 22, col: [0x2f4a2a, 0x9be05a] },
  { id: 'bug_acida', hab: 'forest', w: 5, col: [0x253a22, 0xc0ff60] },
  { id: 'bug_wing', hab: 'forest', w: 10, col: [0x4a3a2a, 0xf4c430], fly: true },
  { id: 'bug_armor', hab: 'forest', w: 6, col: [0x5a5a62, 0xd0d8e0] },
  { id: 'bug_tree', hab: 'forest', w: 7, col: [0x5a7a3a, 0x8fd06a] },
  { id: 'bug_stag', hab: 'forest', w: 3, night: true, col: [0x5a3a2a, 0xd8a878] },
  { id: 'bug_rainbow', hab: 'forest', w: 1, col: [0x7a4ac8, 0xf27cc8], fly: true },
  { id: 'bug_bslime', hab: 'sand', w: 16, col: [0x3a3030, 0xffc040] },
  { id: 'bug_bslimea', hab: 'sand', w: 4, col: [0x2a2020, 0xffe060] },
  { id: 'bug_hot', hab: 'sand', w: 10, sun: true, col: [0x5a2a1a, 0xff7a2a] },
  { id: 'bug_fire', hab: 'sand', w: 3, sun: true, col: [0x7a2a10, 0xffd040] },
  { id: 'bug_spider', hab: 'sand', w: 10, col: [0x6a6a70, 0xa8b0b8] },
  { id: 'bug_spidera', hab: 'sand', w: 4, col: [0x505058, 0xc8d0d8] },
  { id: 'bug_bigspider', hab: 'sand', w: 2, night: true, col: [0x404048, 0xff8a2a] },
  { id: 'bug_bigspidera', hab: 'sand', w: .7, night: true, col: [0x303038, 0xff5a2a] },
  { id: 'sea_diaman', hab: 'beach', w: 20, col: [0x7a8a9a, 0xd8e0e8] },
  { id: 'bug_shell', hab: 'beach', w: 16, col: [0xe8d8c0, 0x9aa1aa] },
  { id: 'bug_wind', hab: 'beach', w: 6, wind: true, col: [0xc8b080, 0x7fe3f0], fly: true },
  { id: 'sea_chest', hab: 'beach', w: .8, night: true, col: [0x8a6a3a, 0xf4c430] },
  { id: 'bug_ice', hab: 'any', w: 8, rain: true, col: [0x9ec8e8, 0xffffff] },
  { id: 'bug_black', hab: 'any', w: 10, rain: true, col: [0x1a1a22, 0x4a6aff] },
  { id: 'bug_blacka', hab: 'any', w: 2, rain: true, col: [0x101018, 0x7a8aff] },
  { id: 'bug_glow', hab: 'any', w: 8, night: true, col: [0x2a4a5a, 0x7fe3f0] },
  { id: 'bug_shiny', hab: 'any', w: .35, col: [0xf4e8a0, 0xffffff] },
];
// 原作敵人 Spine 模型（assets/enemy_spine/<key>/）：[敵人 key, 世界高度]
// 對應依 sandbox_perm_table.json（蟲＝insect 掉落、動物＝livestockProduceData）。
// 競賽蟲目錄沿用原種的同名骨架與貼圖；新增素材來源版本記於 assets/enemy_spine/sources.json。
export const ENEMY_MODEL = {
  bug_slime: ['enemy_1007_slime', .7], bug_slimea: ['enemy_1007_slime_2', .75], bug_acid: ['enemy_1004_mslime', .7], bug_acida: ['enemy_1004_mslime_2', .75],
  bug_bslime: ['enemy_1021_bslime', .7], bug_bslimea: ['enemy_1021_bslime_2', .75], bug_hot: ['enemy_1305_mhslim', .7], bug_fire: ['enemy_1305_mhslim_2', .8], bug_shiny: ['enemy_6003_trsslm', .7],
  bug_boom: ['enemy_7018_scarab', .75], bug_wing: ['enemy_7044_xblbug', .8], bug_charge: ['enemy_7045_xbtd', .8], bug_armor: ['enemy_7046_xbslug', .8],
  bug_black: ['enemy_1246_aslime', .7], bug_blacka: ['enemy_1246_aslime_2', .75], bug_spider: ['enemy_1132_sarchn', .8], bug_spidera: ['enemy_1132_sarchn_2', .85],
  bug_bigspider: ['enemy_1133_harchn', 1.1], bug_bigspidera: ['enemy_1133_harchn_2', 1.15], bug_jaw: ['enemy_18002_lhbetl', .8], bug_berry: ['enemy_10002_trtrsl', .75],
  bug_tree: ['enemy_7065_xbpnst', .85], bug_shell: ['enemy_10131_pycshd', .75], bug_wind: ['enemy_7073_xblcst', .85], bug_ice: ['enemy_1067_snslime', .7],
  bug_glow: ['enemy_6008_mtslms', .75], bug_stag: ['enemy_18004_lhbmom', 1.1], bug_rainbow: ['enemy_18007_lhbque', 1.1],
  sea_diaman: ['enemy_1016_diaman', .8], sea_chest: ['enemy_7068_xbchst', 1.2],
  an_hopper: ['enemy_7036_xbdeerb', 1.05], an_hopper2: ['enemy_7036_xbdeerb_2', 1.45], an_moss: ['enemy_7037_xbbullb', 1.1], an_moss2: ['enemy_7037_xbbullb_2', 1.5],
  an_crab: ['enemy_7038_xbcrabb', 1], an_crab2: ['enemy_7038_xbcrabb_2', 1.1], an_crab3: ['enemy_7040_xbcrab2b', 1.5], an_bird: ['enemy_7042_xbmothb', 1],
  an_fluff: ['enemy_7063_xbchpy', 1], an_spirit: ['enemy_7071_xbfiry', 1.35], an_peck: ['enemy_7064_xbostrch', 1.05], an_herb: ['enemy_7054_xbsmi', 1.05], an_sand: ['enemy_7057_xbrok', 1.05], an_flower: ['enemy_7051_xbcas', 1.05],
  fish_crab: ['enemy_7006_xbcrab', .8], fish_turtle: ['enemy_10133_pycrol', .8], sea_scorp: ['enemy_1178_dscorp', .9],
  fish_ray: ['enemy_2025_syufo', .8], fish_jelly: ['enemy_1150_dsjely', .9], fish_slide: ['enemy_1148_dssbr', .8],
  fish_bone: ['enemy_2021_syfish', .9], fish_box: ['enemy_2035_sybox', 1], fish_chest: ['enemy_10008_trbbox', 1],
  sea_hond: ['enemy_1147_dshond', .8], sea_urch: ['enemy_1152_dsurch', .8], sea_bow: ['enemy_1149_dsbow', .9],
  sea_lntc: ['enemy_1151_dslntc', 1], sea_zeni: ['enemy_2022_syzeni', .9], sea_excu: ['enemy_1153_dsexcu', 1.1],
};
// 引誘器吸引的稀有源石蟲
export const LURE_BUGS = ['bug_slimea', 'bug_acida', 'bug_bslimea', 'bug_boom', 'bug_fire', 'bug_spidera', 'bug_blacka', 'bug_shiny'];

// 漁獲：w＝基本權重，diff＝難度（1～5），when＝出現條件加權
export const FISH = [
  { id: 'fish_crab', w: 30, diff: 1.3 },
  { id: 'fish_turtle', w: 10, diff: 3, lv: 2 },
  { id: 'sea_scorp', w: 4, diff: 3.6, night: 3, rain: 3 },
];
export const SEA_FISH = [
  { id: 'fish_ray', w: 30, diff: 1 },
  { id: 'sea_hond', w: 20, diff: 2 },
  { id: 'fish_jelly', w: 12, diff: 2.2, night: 3 },
  { id: 'sea_urch', w: 12, diff: 2.2, night: 3 },
  { id: 'fish_slide', w: 10, diff: 2.8 },
  { id: 'sea_bow', w: 10, diff: 2.6 },
  { id: 'sea_lntc', w: 8, diff: 3 },
  { id: 'fish_bone', w: 6, diff: 3.2, rain: 4 },
  { id: 'sea_zeni', w: 6, diff: 3.2 },
  { id: 'fish_box', w: 3, diff: 4.2, lv: 5 },
  { id: 'sea_excu', w: 2, diff: 4.4, lv: 5 },
  { id: 'fish_chest', w: 1, diff: 5, lv: 7 },
];
// 駄獸盲盒換到的東西：[id, 數量, 權重]
export const MBOX = [['money', 300, 20], ['money', 1200, 8], ['seed_pepper', 5, 10], ['gold', 3, 10], ['shard', 2, 8], ['d_trophy', 1, 6], ['d_vending', 1, 4], ['f_feast', 1, 6], ['m_trap2', 2, 10], ['sprinkler2', 1, 5], ['ap60', 1, 6]];
// 埋沒金屬箱
export const TREASURE = [['gold', 1, 3, 30], ['shard', 1, 2, 16], ['junk', 1, 3, 20], ['money', 400, 0, 16], ['iron', 2, 4, 12], ['box', 1, 1, 4], ['relic', 1, 1, 3]];

// 技能：等級門檻（累積經驗）
export const SKILLS = {
  farm: { name: '農耕', perk: '每級：收成有機率多 1 個（+4%）' },
  mine: { name: '採礦', perk: '每級：礦物有機率多掉 1 個（+5%）' },
  forage: { name: '採集', perk: '每級：砍樹多得木材、採集物有機率加倍' },
  fish: { name: '釣魚', perk: '每級：釣魚時的綠色框變大、魚更容易上鉤' },
  bug: { name: '捕蟲', perk: '每級：捕蟲網範圍變大、小蟲比較不容易被嚇跑' },
};
export const SKILL_XP = [0, 40, 110, 220, 380, 600, 900, 1300, 1800, 2500];

// 圖鑑里程碑：收集種類數 → 獎勵
export const DEX_REWARDS = [
  { n: 10, money: 500, text: '500 龍門幣' },
  { n: 25, item: ['sprinkler', 2], text: '自動灑水器 ×2' },
  { n: 40, san: 10, text: '理智上限 +10' },
  { n: 55, item: ['sprinkler2', 2], text: '營養液噴灑器 ×2' },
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
  rice:     { name: '稻穀', item: 'rice', days: 4, seasons: [0, 1], fruit: 0xe8c860, leaf: 0x9ab85a, shape: 'grain' },
  licorice: { name: '魔甘草', item: 'licorice', days: 3, seasons: [0, 2, 3], fruit: 0xc8a070, leaf: 0x7cc66a, shape: 'root' },
  mush:     { name: '木屑菌', item: 'mushroom', days: 5, regrow: 3, seasons: [2, 3], fruit: 0xd8b088, leaf: 0x8a6a4a, shape: 'mush' },
  pepper:   { name: '野紅角', item: 'pepper', days: 6, regrow: 2, seasons: [1, 2], fruit: 0xe5552f, leaf: 0x4f9a4a, shape: 'bush' },
  flax:     { name: '亞麻', item: 'flax', days: 5, regrow: 3, seasons: [0, 1], fruit: 0x7a9ae8, leaf: 0x8ab860, shape: 'grain' },
};

// 礦岩：hp＝需要敲幾下，drops＝[道具, 最少, 最多, 機率]，permit＝需要的分佈圖
export const ROCKS = {
  pebble: { name: '碎石', hp: 1, crystal: 0xd98b3a, body: 0x7a7d84, small: true, drops: [['ori', 1, 2, 1], ['rock', 1, 1, .4]] },
  ori:    { name: '源石礦岩', hp: 3, crystal: 0xff8a2a, body: 0x5f636c, drops: [['ori', 1, 3, 1], ['ori2', 1, 1, .25], ['stone', 1, 1, .05], ['junk', 1, 1, .06]] },
  big:    { name: '巨大岩石', hp: 4, crystal: 0xc8c0b0, body: 0x8a8478, permit: 'map_stone', drops: [['rock', 3, 5, 1], ['ori', 1, 1, .3]] },
  iron:   { name: '奇異礦脈', hp: 4, crystal: 0xb8d4e8, body: 0x4d5560, permit: 'map_iron', drops: [['iron', 1, 3, 1], ['rock', 1, 1, .5], ['junk', 1, 1, .08]] },
  ketone: { name: '澄亮礦脈', hp: 5, crystal: 0x9ff0ff, body: 0x4a5a66, permit: 'map_diamond', drops: [['ketone', 1, 2, 1], ['stone', 1, 1, .1], ['shard', 1, 1, .06]] },
  mn:     { name: '錳礦脈', hp: 5, crystal: 0xf27c9c, body: 0x5a4a50, drops: [['mn', 1, 1, 1], ['stone', 1, 1, .15]] },
  deep:   { name: '深層源石', hp: 7, crystal: 0xff5a3a, body: 0x2f3036, drops: [['ori2', 1, 2, 1], ['mn', 1, 1, .45], ['mn2', 1, 1, .2], ['shard', 1, 1, .15]] },
};

// 生息演算料理用稻穀、肉、採集食材組合；材料加工比照基建（3 合 1）
export const RECIPES = [
  { out: 'ori2', n: 1, need: [['ori', 3]] },
  { out: 'sugar2', n: 1, need: [['sugar', 3]] },
  { out: 'iron2', n: 1, need: [['junk', 3]] },
  { out: 'f_ration', n: 1, need: [['rice', 1], ['licorice', 1], ['pepper', 1]] },
  { out: 'ap_pie', n: 1, need: [['rice', 2], ['licorice', 1], ['egg', 1]] },
  { out: 'f_crabrice', n: 1, need: [['rice', 2], ['crab', 1]] },
  { out: 'f_smoked', n: 1, need: [['beef', 1], ['wood', 2]] },
  { out: 'f_sashimi', n: 1, need: [['crab', 2]] },
  { out: 'f_wrap', n: 1, need: [['poultry', 1], ['rice', 1]] },
  { out: 'f_hunter', n: 1, need: [['venison', 1], ['rice', 1], ['licorice', 1]] },
  { out: 'f_pie', n: 1, need: [['beef', 1], ['rice', 2]] },
  { out: 'f_mixrice', n: 1, need: [['venison', 1], ['beef', 1], ['rice', 1]] },
  { out: 'f_jerky', n: 2, need: [['venison', 2], ['pepper', 1]] },
  { out: 'f_crabsteam', n: 1, need: [['crab', 2], ['rice', 2]] },
  { out: 'f_egg', n: 1, need: [['egg', 2], ['pepper', 1]] },
  { out: 'f_yan', n: 1, need: [['venison', 1], ['licorice', 1], ['pepper', 1]] },
  { out: 'feed', n: 3, need: [['rice', 2], ['licorice', 1]] },
  { out: 'sprinkler', n: 1, need: [['iron2', 1], ['iron', 2], ['wood', 3]] },
  { out: 'm_trap', n: 1, need: [['wood', 6], ['iron', 1]] },
  { out: 'm_pen', n: 1, need: [['wood', 20], ['rock', 8]] },
  { out: 'm_pump', n: 1, need: [['iron', 3], ['wood', 5], ['junk', 1]] },
  { out: 'm_smelt1', n: 1, need: [['rock', 10], ['iron', 2]] },
  { out: 'm_smelt2', n: 1, need: [['rock', 15], ['iron', 3]] },
  { out: 'm_smelt3', n: 1, need: [['rock', 12], ['ketone', 1]] },
  { out: 'm_lure', n: 1, need: [['ori2', 1], ['licorice', 2]] },
  { out: 'd_pot', n: 1, need: [['wood', 6], ['rock', 2]] },
  { out: 'd_bench', n: 1, need: [['wood', 10], ['iron', 2]] },
  // 紡織（生息演算《沙洲遺聞》干亞麻加工台、皮毛加工台）
  { out: 'fabric', n: 1, need: [['flax', 3]] },
  { out: 'leather', n: 1, need: [['fur', 2], ['water', 2]] },
  // 第一梯隊：肥料與加工設施（星露谷）
  { out: 'fert_q', n: 2, need: [['ori', 2], ['licorice', 1]] },
  { out: 'fert_s', n: 2, need: [['ori2', 1], ['sugar', 1]] },
  { out: 'm_jar', n: 1, need: [['wood', 20], ['rock', 10], ['iron', 1]] },
  { out: 'm_keg', n: 1, need: [['wood', 30], ['iron', 2], ['iron2', 1]] },
  // 古米的食譜卡
  { out: 'f_eastern', n: 1, need: [['rice', 3], ['crab', 1], ['egg', 1]], lock: 'f_eastern' },
  { out: 'f_laterano', n: 1, need: [['rice', 3], ['poultry', 1], ['mushroom', 2]], lock: 'f_laterano' },
  { out: 'f_feast', n: 1, need: [['beef', 2], ['venison', 2], ['horn', 1]], lock: 'f_feast' },
  { out: 'ap_niangao', n: 1, need: [['rice', 2], ['sugar2', 1]], lock: 'ap_niangao' },
  // 梅爾的設計圖
  { out: 'sprinkler2', n: 1, need: [['iron2', 2], ['ketone', 2], ['wood', 4]], lock: 'sprinkler2' },
  { out: 'm_trap2', n: 1, need: [['wood', 6], ['iron', 3], ['iron2', 1]], lock: 'm_trap2' },
  { out: 'm_wood', n: 1, need: [['iron2', 2], ['iron', 10], ['wood', 30]], lock: 'm_wood' },
  { out: 'm_stone', n: 1, need: [['iron2', 2], ['iron', 10], ['rock', 30]], lock: 'm_stone' },
  { out: 'm_iron', n: 1, need: [['iron2', 3], ['ketone', 3], ['rock', 30]], lock: 'm_iron' },
];
// 可購買的配方：id → [價格, 賣家]
export const UNLOCKS = {
  f_eastern: [1400, 'gummy'], f_laterano: [1400, 'gummy'], f_feast: [3000, 'gummy'], ap_niangao: [900, 'gummy'],
  sprinkler2: [2400, 'mayer'], m_trap2: [1200, 'mayer'], m_wood: [2800, 'mayer'], m_stone: [2800, 'mayer'], m_iron: [4500, 'mayer'],
};

// 雜貨店：unlock＝第幾天開始販售。只賣基本貨、原價收購一切；專門貨交給各商人（星露谷：皮埃爾雜貨店＋各專門店）
export const SHOP = [
  { id: 'seed_rice', unlock: 1 }, { id: 'seed_licorice', unlock: 1 },
  { id: 'ap_bun', unlock: 1 }, { id: 'ap10', unlock: 1 }, { id: 'ap60', unlock: 5 }, { id: 'ap80', unlock: 9 },
  { id: 'fert_q', unlock: 3 }, { id: 'fert_s', unlock: 6 }, { id: 'tree_cherry', unlock: 4 }, { id: 'tree_peach', unlock: 4 }, { id: 'tree_apple', unlock: 4 }, { id: 'tree_orange', unlock: 4 },
];

// 工具升級（年的鍛造鋪／斯卡蒂的漁具）：每項兩階
export const UPGRADES = {
  can: [{ name: '大容量澆水壺', cost: 800, mats: [['iron', 5], ['iron2', 1]], desc: '容量 40，一次澆一排 3 格。' },
        { name: '源石灌溉壺', cost: 3000, mats: [['iron2', 3], ['ketone', 3]], desc: '容量 60，一次澆一排 5 格。' }],
  hoe: [{ name: '強化鋤頭', cost: 1000, mats: [['iron', 5], ['ori2', 3]], desc: '一次翻一排 3 格。' },
        { name: '精鍛鋤頭', cost: 3500, mats: [['iron2', 2], ['mn', 2]], desc: '一次翻一排 5 格。' }],
  pick: [{ name: '鐵礦十字鎬', cost: 900, mats: [['iron', 6]], desc: '每下敲擊傷害 +1。' },
         { name: '錳鋼十字鎬', cost: 3200, mats: [['mn2', 2], ['iron2', 2]], desc: '每下敲擊傷害 +2，深層源石也能輕鬆敲開。' }],
  axe: [{ name: '鐵礦斧頭', cost: 700, mats: [['iron', 4], ['wood', 10]], desc: '每下砍伐傷害 +1。' },
        { name: '錳鋼斧頭', cost: 2800, mats: [['iron2', 2], ['mn', 2]], desc: '每下砍伐傷害 +2。' }],
  net: [{ name: '加長捕蟲網', cost: 900, mats: [['wood', 15], ['iron', 3]], desc: '捕捉範圍變大。' },
        { name: '源石捕蟲網', cost: 3000, mats: [['ketone', 3], ['iron2', 1]], desc: '捕捉範圍再變大，失手率降低。' }],
  rod: [{ name: '深海釣竿', cost: 1500, mats: [['iron', 5], ['wood', 10]], desc: '綠色框變大，魚更快上鉤。' },
        { name: '獵人釣竿', cost: 5000, mats: [['mn2', 2], ['ketone', 3]], desc: '綠色框再變大，稀有的魚更容易上鉤。' }],
};

// 補給委託（委託板）：交齊一整組就能領獎勵
export const BUNDLES = [
  { id: 'farm', name: '農務補給', need: [['rice', 10], ['licorice', 8], ['mushroom', 6], ['pepper', 6]], reward: { item: ['m_planterx', 1], relic: 'r_more' }, text: '種植箱集群、遺物「積少成多」' },
  { id: 'ranch', name: '畜牧補給', need: [['venison', 3], ['beef', 3], ['crab', 3], ['egg', 4]], reward: { item: ['m_pen2', 1] }, text: '大型獸欄' },
  { id: 'build', name: '工程補給', need: [['wood', 60], ['rock', 40], ['iron', 15], ['ketone', 4]], reward: { item: ['m_wood', 1], relic: 'r_mine' }, text: '全自動切木站、遺物《採掘技巧要領》' },
  { id: 'eco', name: '生態調查', need: [['bug_slime', 1], ['bug_acid', 1], ['bug_bslime', 1], ['bug_jaw', 1], ['fish_crab', 1], ['fish_turtle', 1]], reward: { money: 3000, relic: 'r_trade' }, text: '3000 龍門幣、遺物「交易所貴客憑證」' },
  { id: 'sea', name: '深海調查', need: [['fish_ray', 1], ['sea_hond', 1], ['sea_bow', 1], ['sea_lntc', 1], ['fish_bone', 1]], reward: { san: 10, item: ['ap80', 2] }, text: '理智上限 +10、應急理智加強劑 ×2' },
  { id: 'logi', name: '後勤補給', need: [['f_ration', 3], ['f_hunter', 2], ['water', 10], ['gold', 5]], reward: { item: ['m_iron', 1], relic: 'r_cook' }, text: '全自動採鐵站、遺物《在阿爾薩蘭烹飪的一百個小訣竅》' },
];
export const BUNDLE_FINAL = { item: ['s_memorial', 1], money: 10000, text: '「紀念」、10000 龍門幣' };

// 狩獵物：pen＝產出，big＝要大型獸欄
export const ANIMALS = {
  an_hopper:  { name: '小角跳獸', out: [['venison', 1]], p: .45, body: 0xc8a070, belly: 0xf0e0c0, horn: 0xe8e0d0, shape: 'hopper', s: .75 },
  an_hopper2: { name: '大角跳獸', out: [['venison', 2]], p: .5, body: 0xa07848, belly: 0xe8d4b0, horn: 0xf4ecd8, shape: 'hopper', s: 1.05 },
  an_moss:    { name: '苔生獸', out: [['beef', 1]], p: .4, body: 0x6a7a4a, belly: 0x8a9a5a, horn: 0x5a4a3a, shape: 'moss', s: .8 },
  an_moss2:   { name: '茂密苔生獸', out: [['beef', 2]], p: .45, rare: ['supermeat', .04], body: 0x4f6a38, belly: 0x7a9a4a, horn: 0x4a3a2a, shape: 'moss', s: 1.1 },
  an_crab:    { name: '岩殼蟹', out: [['crab', 1]], p: .45, body: 0x8a7a6a, belly: 0xc8b8a0, horn: 0xa89a88, shape: 'crab', s: .7 },
  an_crab2:   { name: '結晶岩殼蟹', out: [['crab', 1]], p: .45, rare: ['shard', .15], body: 0x6a7a8a, belly: 0xb8c8d8, horn: 0x9ff0ff, shape: 'crab', s: .8 },
  an_crab3:   { name: '「鉗鉗生風」', out: [['crab', 3]], p: .5, body: 0xb05a3a, belly: 0xe8b090, horn: 0xd87a5a, shape: 'crab', s: 1.1 },
  an_bird:    { name: '熒羽獸', out: [['egg', 1], ['poultry', 1]], p: .5, body: 0x7ad0c8, belly: 0xe8f8f0, horn: 0xf4c430, shape: 'bird', s: .7 },
  an_fluff:   { name: '絨絨獸', out: [['wool', 1]], p: .5, rare: ['fur', .2], body: 0xf2e6c8, belly: 0xfff8e8, horn: 0xe8d8b0, shape: 'hopper', s: .7 },
  an_spirit:  { name: '靈絨獸', out: [['wool', 2], ['fur', 1]], p: .5, rare: ['shard', .05], body: 0xe8d2a0, belly: 0xfff4dc, horn: 0xf0e0b8, shape: 'hopper', s: 1.05 },
  an_peck:    { name: '啄奔羽獸', out: [['egg', 1], ['wings', 1]], p: .5, body: 0x3a3a40, belly: 0xe8e8e8, horn: 0xd8402a, shape: 'bird', s: .8 },
  an_herb:    { name: '香草翼獸', out: [['dragon', 1]], p: .45, body: 0x3a4a30, belly: 0x9ad050, horn: 0xc8f080, shape: 'bird', s: .85 },
  an_sand:    { name: '遊砂獸', out: [['snake', 1]], p: .45, rare: ['shell', .2], body: 0x8a7a50, belly: 0xd8c890, horn: 0x5a4a30, shape: 'moss', s: .85 },
  an_flower:  { name: '擬南獸', out: [['flower', 1]], p: .45, body: 0x4a8a50, belly: 0xa8d890, horn: 0xf4f4f4, shape: 'moss', s: .85 },
};
// 捕獵籠：地區 → [[狩獵物, 權重]]
export const TRAP_TABLE = {
  forest: [['an_hopper', 30], ['an_moss', 25], ['an_bird', 18], ['an_herb', 12], ['an_fluff', 10], ['an_hopper2', 6], ['an_moss2', 4], ['an_spirit', 3]],
  grass: [['an_hopper', 30], ['an_bird', 12], ['an_flower', 12], ['an_peck', 10], ['an_fluff', 6], ['an_hopper2', 3]],
  beach: [['an_crab', 30], ['an_crab2', 10], ['an_crab3', 3]],
  sand: [['an_crab', 15], ['an_crab2', 10], ['an_sand', 12], ['an_moss', 8]],
};

export const PLAYABLE = ['amiya'];

// 幹員：zone＝[x0,z0,x1,z1] 活動範圍；gifts＝信賴達到時送的東西
export const NPCS = [
  { id: 'amiya', char: 'char_002_amiya', name: '阿米婭', zone: [27, 8, 36, 16], gifts: { 50: ['biscuit', 5], 100: ['ap_tea', 1] },
    love: ['ap_tea', 'f_crabsteam'], like: ['licorice', 'egg', 'f_ration'], dislike: ['ori', 'wood'],
    lines: ['{p}，早安！博士說這片試驗田交給你，真是太好了。', '羅德島的大家都很期待新鮮的蔬菜呢……我也是。', '累了記得休息喔。理智見底可是會昏倒的。', '聽說凱爾希醫生偶爾也會來看看花圃，不過她不會承認的。', '等收成的時候，我想和大家一起辦一場小小的慶祝會。'],
    close: ['和你一起待在田裡的時候，我好像能暫時忘掉那些沉重的事情。謝謝你，{p}。', '這裡的土地讓我想起很久以前……一個很溫暖的地方。我想一直守護它。'],
    gift: { love: '這是……給我的嗎？謝謝你，我會好好珍惜的！', like: '謝謝！我很喜歡。', neutral: '謝謝你，{p}。', dislike: '呃……謝、謝謝？我會想辦法用上的……' } },
  { id: 'kaltsit', char: 'char_003_kalts', name: '凱爾希', zone: [38, 7, 44, 11], gifts: { 50: ['ap60', 2], 100: ['ap80', 2] },
    love: ['f_eastern', 'f_egg'], like: ['mushroom', 'ketone', 'f_crabrice'], dislike: ['biscuit', 'f_odd'],
    lines: ['土壤的源石含量在安全範圍內。繼續觀察。', '{p}，你的作息不規律。過度勞動只會降低效率。', '診所不是休息室。有事就說。', 'Mon3tr 對你的作物沒有興趣，你不必那樣看著它。', '營養攝取是醫療的一部分。你種的東西，我會讓芙蓉拿去評估。'],
    close: ['……你做的事情，比你以為的更有意義。不要讓自己輕易倒下。', '這片田地，是羅德島少數不需要以犧牲換取的成果。好好守著它。'],
    gift: { love: '……我收下了。謝謝。', like: '有用。', neutral: '放著吧。', dislike: '你應該更注意自己的飲食，而不是把它拿給我。' } },
  { id: 'chen', char: 'char_010_chen', name: '陳', zone: [28, 21, 38, 26], gifts: { 50: ['seed_pepper', 5], 100: ['ap_hotpot', 1] },
    love: ['f_yan', 'ap_niangao'], like: ['iron2', 'ori2', 'pepper'], dislike: ['licorice'],
    lines: ['近衛局的訓練可沒有種田這一項……不過我不討厭。', '礦場那邊的岩石很硬，鎬子要握穩。', '別誤會，我只是巡邏經過而已。', '{p}，你的動作還有改進空間。下次我示範給你看。', '龍門也有人在屋頂上種菜。這裡的空間倒是寬敞多了。'],
    close: ['在這裡，不用時時刻刻繃緊神經……偶爾這樣也不壞。', '……謝謝你。我是說，謝謝你一直把這片地照顧得這麼好。'],
    gift: { love: '……哼，算你有眼光。', like: '不錯。謝了。', neutral: '收到。', dislike: '這個你還是自己留著吧。' } },
  { id: 'texas', char: 'char_102_texas', name: '德克薩斯', zone: [9, 7, 24, 8], gifts: { 50: ['ap_bun', 4], 100: ['box', 2] },
    love: ['sugar2', 'ap_niangao'], like: ['licorice', 'f_jerky'], dislike: ['ketone'],
    lines: ['……貿易站的貨，我會準時送出去。', '今天風向不錯。', '能天使又跑去哪裡了……算了。', '企鵝物流也接農產品的單。價錢好說。', '……嗯。'],
    close: ['……這種安靜的日子，我挺喜歡的。', '以後有貨要送，直接找我。不收你運費。'],
    gift: { love: '……謝謝。這個我收下了。', like: '嗯，不錯。', neutral: '……謝了。', dislike: '……不用了。' } },
  { id: 'angel', char: 'char_103_angel', name: '能天使', zone: [30, 10, 44, 19], gifts: { 50: ['ap_bun', 4], 100: ['f_pie', 3] },
    love: ['f_pie', 'ap_bun'], like: ['biscuit', 'f_wrap', 'licorice'], dislike: ['wood', 'ori'],
    lines: ['嗨～{p}！今天也要元氣滿滿喔！', '如果這裡能種蘋果就好了，我想吃蘋果派！', '我剛剛在廣場繞了三圈，大家都好有活力！', '德克薩斯又在發呆耶～要不要一起去鬧她？', '收成之後辦派對吧！音樂交給我！'],
    close: ['{p}，你知道嗎？跟你聊天的時候，我都會不知不覺笑出來耶！', '以後不管去哪裡，記得叫上我喔！約好了！'],
    gift: { love: '哇！！最喜歡你了，{p}！', like: '嘿嘿，謝啦～', neutral: '喔？謝謝你！', dislike: '嗯……這個嘛……我心領啦！' } },
  { id: 'hibisc', char: 'char_120_hibisc', name: '芙蓉', zone: [4, 7, 25, 8], gifts: { 50: ['seed_mush', 5], 100: ['ap60', 2] },
    love: ['mushroom', 'f_crabrice', 'f_laterano'], like: ['rice', 'egg', 'licorice'], dislike: ['f_jerky', 'f_odd'],
    lines: ['{p}！今天有好好吃早餐嗎？', '新鮮蔬菜的營養價值是罐頭的好幾倍喔！', '我正在研究用魔甘草做的低熱量點心……要試吃嗎？', '身體是工作的本錢，別只顧著幹活！', '炎熔又挑食了……真是讓人頭痛。'],
    close: ['有你種的食材，我終於能做出理想中的健康菜單了！', '{p}，以後你的三餐就交給我負責吧！不准拒絕喔！'],
    gift: { love: '這個好棒！營養又健康，我要拿去做新菜單！', like: '謝謝，看起來很新鮮呢！', neutral: '謝謝你，{p}！', dislike: '這種東西太不健康了！你自己也要少吃喔！' } },
  { id: 'myrrh', char: 'char_117_myrrh', name: '末藥', zone: [4, 24, 18, 27], gifts: { 50: ['seed_licorice', 8], 100: ['ap80', 1] },
    love: ['licorice', 'horn'], like: ['mushroom', 'pepper'], dislike: ['ori', 'iron'],
    lines: ['池塘邊的草藥長得很好……啊，你好，{p}。', '魔甘草的根可以入藥，我需要一些作為材料。', '植物不會說謊，只要用心照顧，它們就會回應你。', '嗯……今天的陽光很適合曬藥草。', '受傷了要說喔，我這裡有藥膏。'],
    close: ['和你一起照顧植物，讓我想起了家鄉的藥草園。', '{p}，你身上有陽光和泥土的味道……是很令人安心的味道喔。'],
    gift: { love: '這、這是很好的藥材！謝謝你！', like: '謝謝，我會用在藥劑裡的。', neutral: '謝謝你。', dislike: '這個……好像沒辦法入藥呢。' } },
  { id: 'kroos', char: 'char_124_kroos', name: '克洛絲', zone: [16, 28, 22, 36], gifts: { 50: ['ap_can', 3], 100: ['ap_can', 5] },
    love: ['f_hunter', 'f_feast'], like: ['biscuit', 'ap_bun', 'f_wrap'], dislike: ['ketone', 'wood'],
    lines: ['嘿嘿，{p}，今天的午餐吃什麼呀？', '池塘裡好像有螃蟹……可惜我只會射箭，不會釣魚。', '好睏喔……曬太陽最舒服了～', '只要有好吃的，我什麼都願意幫忙喔！', '出勤的時候我都帶罐頭，青菜蘿蔔的，分你一個～'],
    close: ['{p}，下次野餐我們一起去吧～我負責吃，你負責……也吃！', '跟你在一起的時候，連發呆都變得好開心喔～'],
    gift: { love: '哇～好吃的！{p}最好了！', like: '謝謝～我會珍惜地吃掉的！', neutral: '嗯？謝謝呀～', dislike: '這個不能吃吧……？' } },
  { id: 'popka', char: 'char_281_popka', name: '泡普卡', zone: [30, 12, 44, 20], gifts: { 50: ['biscuit', 3], 100: ['m_trap2', 2] },
    love: ['licorice', 'ap_niangao'], like: ['biscuit', 'f_wrap'], dislike: ['ketone', 'mn'],
    lines: ['泡普卡在巡邏！{p}要小心可疑的人喔！', '泡普卡的電鋸也可以幫忙砍樹……咦，不行嗎？', '好想吃甜甜的東西……', '米格魯說泡普卡長高了！真的嗎？', '嘿嘿，泡普卡今天也很努力喔！'],
    close: ['{p}是泡普卡最好的朋友！泡普卡會保護{p}的！', '泡普卡長大以後，也要像{p}一樣種好多好多東西！'],
    gift: { love: '哇——！泡普卡最喜歡這個了！', like: '謝謝{p}！', neutral: '嗯！泡普卡收下了！', dislike: '唔……泡普卡不太喜歡這個……' } },
  { id: 'durin', char: 'char_501_durin', name: '杜林', zone: [20, 24, 26, 28], sleepy: true, gifts: { 50: ['seed_mush', 5], 100: ['glow', 5] },
    love: ['f_smoked', 'f_pie'], like: ['mushroom', 'ap_bun'], dislike: ['ori'],
    lines: ['呼啊……{p}……早……現在幾點了……？', '樹蔭下最適合午睡了……你也來嗎……', '杜林的地下城也有種菜喔……只是不太需要陽光……', '嗯……再五分鐘……', '收成那天記得叫醒我……'],
    close: ['……你在的時候，睡得特別安穩。', '{p}……謝謝你每次都不吵醒我……我其實都知道喔……'],
    gift: { love: '……！這個好！杜林醒了！', like: '嗯……謝謝……', neutral: 'zzz……啊，謝謝……', dislike: '……我繼續睡了。' } },
  { id: 'jesica', char: 'char_235_jesica', name: '傑西卡', zone: [31, 6, 35, 7], shop: true, gifts: { 50: ['seed_rice', 10], 100: ['sprinkler', 2] },
    love: ['ap_niangao', 'f_egg'], like: ['licorice', 'sugar2'], dislike: ['junk'],
    lines: ['歡、歡迎光臨！今天要買些什麼呢？', '這間雜貨店是可露希爾小姐交給我代管的……我會努力的！', '種苗要好好保存，不然會受潮喔。', '我、我其實很擅長算帳的！真的！', '{p}，你的作物賣得很好呢！'],
    close: ['多虧了{p}，雜貨店的生意越來越好了！我也越來越有自信了！', '如果是{p}的話……我想我可以不用那麼緊張了。'],
    gift: { love: '給、給我的嗎？謝謝你！', like: '謝謝，{p}！', neutral: '謝謝……', dislike: '啊……嗯……謝謝……？' } },
  { id: 'spot', char: 'char_284_spot', name: '斑點', zone: [32, 24, 44, 36], gifts: { 50: ['m_trap', 3], 100: ['m_stone', 1] },
    love: ['f_mixrice', 'iron2'], like: ['ori2', 'rock', 'f_hunter'], dislike: ['licorice'],
    lines: ['我在幫忙搬礦石。嘿咻——', '礦場那邊有些石頭特別硬，敲不動就換個地方。', '{p}，需要幫手就跟我說一聲。', '米格魯和泡普卡又跑去哪裡玩了……', '做完工作，吃頓飯，睡個好覺——這就是幸福啊。'],
    close: ['跟你一起幹活特別有勁！下次礦場見！', '{p}，你是個值得信賴的夥伴。這話我可是認真的。'],
    gift: { love: '這太好了，謝謝你！', like: '謝啦，{p}。', neutral: '嗯，收下了。', dislike: '這個嘛……我用不太到。' } },
];

// ───────── 商人 ─────────
// m.kind：shop＝一般商品、upgrade＝工具升級、art／catalog／black＝每日輪替、buyer＝收購
// m.days：營業的星期（0＝週一）；m.open／close：營業時間（分鐘）；m.stall：攤位左上角格；m.face：攤位朝向（s＝朝南、n＝朝北）
const M = (o) => ({ zone: [o.m.stall[0], o.m.stall[1] + (o.m.face === 'n' ? -1 : 2), o.m.stall[0] + 2, o.m.stall[1] + (o.m.face === 'n' ? -1 : 2)], ...o });
export const MERCHANTS = [
  M({ id: 'perfumer', char: 'char_181_flower', name: '調香師', gifts: { 50: ['d_foliage', 1], 100: ['ap_tea', 1] },
    m: { title: '調香師的花圃', kind: 'shop', color: 0xf27cc8, days: [0, 1, 3, 4, 5, 6], open: 420, close: 1140, stall: [50, 3], face: 's',
      sells: ['seed_mush', 'seed_pepper', 'seed_flax', 'd_foliage', 'd_flowerbed', 's_pot'], buys: { types: ['crop'], mult: 1.25 } },
    love: ['horn', 'licorice'], like: ['mushroom', 'egg', 'pepper'], dislike: ['ori', 'junk'],
    lines: ['歡迎來到我的花圃，{p}。今天的花香是薰衣草調喔。', '魔甘草原本只長在灌木叢裡，我花了好久才讓它在田裡也長得好。', '觀賞植物是我培育的室外品種，放在家門口很好看。', '週三我會去採集香料，花圃休息一天。', '你身上的泥土味，我很喜歡。'],
    close: ['{p}，要不要試試我新調的香水？我把你田裡的花香也加進去了。', '有你在，羅德島的花才開得這麼好。'],
    gift: { love: '好特別的香氣……我要把它做成今年最好的香氛。', like: '謝謝，很香呢。', neutral: '謝謝你，{p}。', dislike: '這個味道……有點嗆呢。' } }),
  M({ id: 'gummy', char: 'char_196_sunbr', name: '古米', gifts: { 50: ['f_hunter', 3], 100: ['f_feast', 1] },
    m: { title: '古米的移動廚房', kind: 'shop', color: 0xf0a23a, days: [0, 1, 2, 3, 4, 5, 6], open: 540, close: 1260, stall: [56, 3], face: 's',
      sells: ['f_ration', 'f_wrap', 'feed'], unlocks: ['ap_niangao', 'f_eastern', 'f_laterano', 'f_feast'], buys: { types: ['meat', 'food', 'artisan'], mult: 1.3 } },
    love: ['rice', 'beef', 'f_feast'], like: ['venison', 'mushroom', 'egg'], dislike: ['junk', 'ori'],
    lines: ['{p}！肚子餓了吧？古米今天做了大份量的燉菜！', '稻穀和肉是基本，再加點野紅角就很香了。', '想學新菜嗎？古米有食譜卡！', '食材越新鮮，料理越好吃！', '烏薩斯的大家都很能吃，古米每天都要煮好多好多。'],
    close: ['{p}種的菜最好吃了！古米要用它們做一桌子大餐！', '以後{p}的便當就交給古米吧！每天都不一樣喔！'],
    gift: { love: '哇！這個好！古米今晚就做成好吃的！', like: '謝謝{p}！可以入菜呢！', neutral: '謝謝你！', dislike: '這個……不能吃吧？' } }),
  M({ id: 'nian', char: 'char_2014_nian', name: '年', gifts: { 50: ['ap_hotpot', 2], 100: ['ap_hotpot', 3] },
    m: { title: '年的鍛造鋪', kind: 'upgrade', color: 0xe0474c, days: [0, 1, 2, 4, 5], open: 480, close: 1200, stall: [62, 3], face: 's',
      upgrades: ['hoe', 'can', 'axe', 'pick', 'net'], sells: ['net', 'ap_hotpot'] },
    love: ['inker', 'mn2', 'pepper'], like: ['iron2', 'f_yan', 'f_jerky'], dislike: ['licorice'],
    lines: ['喲，{p}！工具鈍了？拿來給本姑娘瞧瞧。', '鐵礦石、裝置、錳礦，材料夠就能打出好東西。', '辣的東西最棒了！野紅角可以多拿點來。', '週四週日本姑娘要去喝酒——咳，去採礦，不開店。', '這口小冶煉爐？拿來煮火鍋剛剛好啊。'],
    close: ['{p}的工具用得很愛惜嘛，本姑娘看得出來。下次升級給你打折。', '……這片田地，讓我想起很久以前的事。好啦，不說這個了！'],
    gift: { love: '好東西！夠意思！', like: '哦，不錯嘛。', neutral: '收下啦。', dislike: '甜的？給本姑娘？……你認真的？' } }),
  M({ id: 'mayer', char: 'char_242_otter', name: '梅爾', gifts: { 50: ['m_pump', 1], 100: ['sprinkler2', 2] },
    m: { title: '梅爾工作室', kind: 'shop', color: 0x2ec4d6, days: [0, 1, 2, 3, 4, 5], open: 540, close: 1080, stall: [68, 3], face: 's',
      sells: ['sprinkler', 'm_pump', 'm_trap', 'm_lure'], unlocks: ['sprinkler2', 'm_trap2', 'm_wood', 'm_stone', 'm_iron'], buys: { ids: ['junk', 'iron2', 'water'], mult: 1.4 } },
    love: ['junk', 'iron2'], like: ['ketone', 'shard', 'f_crabrice'], dislike: ['mushroom'],
    lines: ['{p}！要不要看看梅爾的新發明？營養液噴灑器，一次澆九格！', '破損裝置別丟掉，梅爾會高價收購喔！', '蟹蟹抽水泵要放在水邊才抽得到清水喔。', '全自動切木站的設計圖……要很多裝置才做得出來。', '設計圖買回去就能在製造站自己做囉。'],
    close: ['{p}，你是第一個認真聽梅爾講解原理的人！', '下一個發明，梅爾想做一台會自己收成的機器……要當第一個試用者嗎？'],
    gift: { love: '這、這是珍貴的零件！謝謝你！', like: '可以用來做實驗呢！', neutral: '謝謝～', dislike: '蘑菇……梅爾不太會處理這種東西……' } }),
  M({ id: 'croissant', char: 'char_201_moeshd', name: '可頌', gifts: { 50: ['box', 1], 100: ['d_vending', 1] },
    m: { title: '企鵝物流家具型錄', kind: 'catalog', color: 0xf4c430, days: [1, 3, 5], open: 540, close: 1200, stall: [74, 3], face: 's', n: 4 },
    love: ['f_pie', 'ap_niangao'], like: ['biscuit', 'gold', 'sugar2'], dislike: ['fish_ray'],
    lines: ['企鵝物流家具型錄，今天也是限時特價喔～！', '{p}要不要訂一台食品供給站？放在田邊超方便的！', '每次來的商品都不一樣，錯過要等下次喔！', '老闆說這些都是「正規管道」來的，絕對沒問題！', '可頌的盾牌也能拿來搬貨喔！'],
    close: ['{p}是可頌的 VIP 客戶！下次有好貨第一個通知你～', '跟{p}做生意最開心了，因為你從來不砍價！'],
    gift: { love: '哇！可頌最喜歡甜點了！', like: '謝謝惠顧……不對，是謝謝你！', neutral: '收到～', dislike: '魚？可頌不太……算了，謝謝。' } }),
  M({ id: 'eyja', char: 'char_180_amgoat', name: '艾雅法拉', gifts: { 50: ['finder', 2], 100: ['map_diamond', 1] },
    m: { title: '火山學研究站', kind: 'shop', color: 0xff8a2a, days: [1, 3, 5, 6], open: 600, close: 1140, stall: [50, 9], face: 'n',
      sells: ['map_stone', 'map_iron', 'map_wood', 'map_diamond', 'finder', 'glow'], buys: { types: ['mat'], mult: 1.25 } },
    love: ['mn2', 'ketone', 'shard'], like: ['mn', 'stone', 'ap_tea'], dislike: ['fish_bone'],
    lines: ['{p}，你好！今天有挖到什麼有趣的石頭嗎？', '有了分佈圖，才知道哪些礦脈可以開採喔。', '東邊的礦區有深層源石，要小心敲。', '尋寶儀會告訴你地底下埋著金屬箱的地方。', '火山岩的紋理……每一道都是大地的記憶。'],
    close: ['和{p}一起研究礦石的時候，時間過得特別快呢。', '這片土地的地質很穩定……我想，大家可以在這裡安心生活很久。'],
    gift: { love: '這是……！太珍貴了，我要好好研究！', like: '謝謝你，{p}！', neutral: '謝謝～', dislike: '嗯……這個我不太懂該怎麼研究呢。' } }),
  M({ id: 'bison', char: 'char_325_bison', name: '拜松', gifts: { 50: ['gold', 3], 100: ['box', 3] },
    m: { title: '拜松商行收購處', kind: 'buyer', color: 0x7a5236, days: [0, 2, 4], open: 480, close: 1080, stall: [56, 9], face: 'n', n: 3, mult: 2 },
    love: ['gold', 'f_eastern'], like: ['wood', 'ap_bun', 'sugar2'], dislike: ['junk'],
    lines: ['{p}，你好。今天商行在收購的貨品都寫在清單上了。', '收購價是市價的兩倍，數量不限——家父的商行很有誠意的。', '粗製赤金雖然還沒加工，商行一樣收。', '這是商行的規矩，每次來收的東西都不一樣。', '能天使小姐……又欠了企鵝物流多少錢……'],
    close: ['和{p}做生意很愉快。以後商行的合約都優先找你。', '在這裡，我不是誰的繼承人，只是一個普通的買家。這樣很好。'],
    gift: { love: '這是上等貨。謝謝你，{p}。', like: '很實用，謝謝。', neutral: '謝謝。', dislike: '這個……商行恐怕收不了。' } }),
  M({ id: 'rope', char: 'char_236_rope', name: '暗索', gifts: { 50: ['box', 2], 100: ['finder', 3] },
    m: { title: '暗索的流動攤', kind: 'black', color: 0x5a3a7a, days: [4, 5], open: 1080, close: 1440, stall: [62, 9], face: 'n', n: 4, buys: { ids: ['shard', 'gold'], mult: 1.6 } },
    love: ['shard', 'box', 'horn'], like: ['biscuit', 'ap_bun', 'junk'], dislike: ['f_odd'],
    lines: ['噓——{p}，晚上好。今天的貨，白天可看不到喔。', '別問來源，問就是「撿到的」。', '駄獸盲盒？打開之前，誰也不知道換得到什麼。', '晶瑩碎片我高價收，有多少拿多少。', '嘿嘿，這價錢可是看在你的面子上。'],
    close: ['{p}，你是好人……好人就該拿到好貨。這個算你便宜。', '說真的，我很羨慕你能在這裡安安穩穩地過日子。'],
    gift: { love: '哇喔！這可是好東西！', like: '嘿嘿，謝啦。', neutral: '收下了～', dislike: '這是什麼東西啦……' } }),
  M({ id: 'dusk', char: 'char_2015_dusk', name: '夕', gifts: { 50: ['inker', 1], 100: ['d_paint_photo', 1] },
    m: { title: '夕的畫攤', kind: 'art', color: 0x3b6f5a, days: [6], open: 600, close: 1200, stall: [41, 18], face: 'n', n: 2 },
    love: ['ap_tea', 'mushroom', 'f_eastern'], like: ['licorice', 'egg'], dislike: ['junk', 'ori'],
    lines: ['……週日，出來曬曬太陽。', '畫中的山水，比外面安靜多了。', '你要買畫？挑吧。別在我面前討價還價。', '這片田……可以入畫。', '夕墨？想要就拿去。別拿去給年看。'],
    close: ['……你的田，我畫了一幅。不給你看。', '{p}，你身上沒有俗氣。這很難得。'],
    gift: { love: '……嗯。這個，我收下。', like: '還行。', neutral: '放著吧。', dislike: '拿走。' } }),
  M({ id: 'skadi', char: 'char_263_skadi', name: '斯卡蒂', gifts: { 50: ['f_sashimi', 2], 100: ['f_crabsteam', 2] },
    m: { title: '深海漁具', kind: 'shop', color: 0x8a2a3a, days: [2, 5], open: 360, close: 1080, stall: [63, 47], face: 'n',
      sells: ['ap_can'], upgrades: ['rod'], buys: { types: ['fish'], mult: 1.3 } },
    love: ['f_sashimi', 'sea_excu', 'f_crabsteam'], like: ['fish_box', 'sea_bow', 'crab'], dislike: ['licorice', 'biscuit'],
    lines: ['……海的聲音，今天很平靜。', '要釣海裡的東西，需要好的釣竿。我可以幫你。', '有些魚只在夜裡或雨天靠岸。', '週三、週六，我會在海邊。', '……{p}，別離海太近。'],
    close: ['和你待在一起的時候，我好像能聽見除了海以外的聲音。', '{p}……謝謝你，從來不害怕我。'],
    gift: { love: '……謝謝。我很喜歡。', like: '嗯，好。', neutral: '……收下了。', dislike: '太甜了。' } }),
];
// 傑西卡雜貨店的家具、可頌型錄的家具池、夕的畫作、暗索的貨源
export const BASIC_FURNITURE = ['d_pot', 'd_bench', 'd_planter', 'd_greenbox', 'd_woodpile', 's_pot', 'fu_sunflower', 'fu_plant', 'fu_bench', 'fu_table'];
export const CATALOG = ['d_pylon', 'd_bbq', 'd_fountain', 'd_lamp', 'd_flowerbed', 'd_foliage', 'd_trophy', 'd_vending', 's_fountain', 's_bench', 's_pot', 'glow', 'fu_grill', 'fu_brazier', 'fu_planter'];
export const PAINTINGS = ['d_paint_scroll', 'd_paint_poem', 'd_paint_photo', 'd_paint_draft', 'inker'];
export const BLACK = [['box', 1], ['box', 1], ['m_trap2', .8], ['finder', .8], ['horn', .9], ['supermeat', .9], ['shard', 1.1], ['sprinkler2', .75], ['d_trophy', .7], ['d_vending', .7], ['f_feast', .8], ['m_lure', .7], ['mn2', 1]];
// 拜松的收購清單池
export const WANTED = ['rice', 'licorice', 'mushroom', 'pepper', 'egg', 'venison', 'beef', 'crab', 'poultry', 'wood', 'rock', 'iron', 'ori2', 'gold', 'water', 'sugar2', 'f_ration', 'f_hunter', 'f_wrap', 'fish_crab', 'fish_jelly', 'sea_hond', 'bug_jaw', 'bug_acid', 'bug_shell', 'flax', 'fabric', 'wool', 'fur', 'leather', 'dragon', 'flower', 'snake'];
NPCS.push(...MERCHANTS);

// 節慶：週日輪流舉辦（第幾週的週日 % 2）
export const FESTIVALS = [
  { id: 'bugfest', name: '環廊源石蟲慶典', open: 540, close: 960, host: 'popka', desc: '帶著源石蟲到廣場登記，依蟲的珍稀度累計分數。', prizes: [[300, ['ap60', 1]], [900, ['m_lure', 3]], [1800, ['s_heart', 1]]] },
  { id: 'fishfest', name: '海岸釣魚大會', open: 540, close: 960, host: 'skadi', desc: '在大會時間內釣魚，每條魚依售價計分。', prizes: [[300, ['ap60', 1]], [900, ['f_crabsteam', 2]], [1800, ['d_trophy', 1]]] },
];

export const WEEK = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];
