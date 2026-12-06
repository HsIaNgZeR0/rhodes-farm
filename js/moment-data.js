// ───────── 幹員日常小插曲資料（星露谷：好友會順手送東西、寄信；動森：鄰居回禮與久未見面的來信） ─────────
// 所有台詞皆為本作依原作人格改寫的生活情境，不是官方台詞；送出的東西取自幹員的職業或既有攤位商品，
// 不新增也不代表官方喜好。條件只在「當天第一次聊天」時檢查，每則有自己的冷卻天數。
// when：lowSan 理智低於三成／rain 雨天／sun 晴天／morning 6:00～10:00／noon 11:00～15:00／night 18:00 後／
//       season 季節（0 春～3 冬）／away 至少幾天沒聊天
export const MOMENTS = [
  { id: 'amiya_snack', npc: 'amiya', trust: 20, cd: 4, when: { lowSan: true }, gift: ['biscuit', 2],
    text: '{p}，你的臉色不太好……這兩塊口糧先拿著吧，休息一下再繼續也不遲。' },
  { id: 'kaltsit_check', npc: 'kaltsit', trust: 50, cd: 6, when: { lowSan: true }, gift: ['ap60', 1],
    text: '理智指數偏低。這是處方，不是禮物——按時服用，今天不要再勉強。' },
  { id: 'hibisc_breakfast', npc: 'hibisc', trust: 30, cd: 5, when: { morning: true }, gift: ['f_ration', 1],
    text: '早安！我就知道你又沒吃早餐——這份是照營養比例配好的，不准剩下喔！' },
  { id: 'myrrh_rain', npc: 'myrrh', trust: 30, cd: 6, when: { rain: true }, gift: ['seed_licorice', 3],
    text: '下雨天正適合移栽草藥……我多分了一些魔甘草種子，種在濕潤的地方會長得很好。' },
  { id: 'kroos_can', npc: 'kroos', trust: 30, cd: 5, when: { noon: true }, gift: ['ap_can', 1],
    text: '午餐時間～我的罐頭多帶了一個，分你吧。吃飽了才有力氣嘛，嘿嘿。' },
  { id: 'popka_share', npc: 'popka', trust: 30, cd: 6, gift: ['biscuit', 1],
    text: '泡普卡今天分到點心了！{p}也一起吃吧，大家一起吃比較好吃！' },
  { id: 'durin_mush', npc: 'durin', trust: 30, cd: 7, when: { night: true }, gift: ['seed_mush', 2],
    text: '晚上了……我比較清醒……這是不太需要陽光的菇種，送你……呼啊……' },
  { id: 'texas_delivery', npc: 'texas', trust: 50, cd: 7, gift: ['ap_bun', 1],
    text: '……送貨回程多了一份。給你。不用謝。' },
  { id: 'angel_sunny', npc: 'angel', trust: 30, cd: 5, when: { sun: true }, gift: ['ap_bun', 1],
    text: '天氣這麼好當然要吃點好的！這個給你～下次換你請我喔！' },
  { id: 'chen_patrol', npc: 'chen', trust: 30, cd: 6, when: { away: 3 }, gift: ['seed_pepper', 3],
    text: '這幾天沒看到你在田裡。……別誤會，巡邏時順手拿到的，種得出來再說。' },
  { id: 'spot_haul', npc: 'spot', trust: 30, cd: 5, gift: ['stone', 5],
    text: '礦場那邊多搬了幾塊石頭，我想你蓋東西用得上。……就這樣。' },
  { id: 'jesica_sample', npc: 'jesica', trust: 30, cd: 7, gift: ['seed_rice', 3],
    text: '這、這是這次進貨附的樣品種子……我核對過品質了，請放心使用！' },
  { id: 'perfumer_spring', npc: 'perfumer', trust: 30, cd: 7, when: { season: 0 }, gift: ['seed_flax', 2],
    text: '春天的花圃最熱鬧了。亞麻開花時是淡淡的藍色，你也試著種一些吧。' },
  { id: 'gummy_extra', npc: 'gummy', trust: 30, cd: 5, when: { night: true }, gift: ['f_wrap', 1],
    text: '收攤前還剩一份！{p}一定還沒吃晚餐吧？拿去拿去，趁熱吃！' },
  { id: 'eyja_shard', npc: 'eyja', trust: 50, cd: 7, when: { rain: true }, gift: ['shard', 1],
    text: '雨水沖刷過的岩層會露出新的結晶……這是今天觀測時找到的，給你當樣本。' },
  { id: 'nian_spice', npc: 'nian', trust: 30, cd: 6, when: { season: 3 }, gift: ['pepper', 2],
    text: '冬天就該吃點辣的暖暖身子！本姑娘的私藏，分你兩根。' },
  { id: 'skadi_sea', npc: 'skadi', trust: 50, cd: 7, when: { morning: true }, gift: ['bait_mix', 3],
    text: '……早上的海很安靜。這些餌，你釣魚時用得上。' },
];
// 收到「最喜歡」的禮物後，隔天起第一次聊天會回禮（動森鄰居回禮）
export const RETURN_GIFT = ['biscuit', 2];
export const RETURN_TEXT = '上次你送的東西，我很喜歡。這是一點回禮，請收下。';
// 久未見面的來信（星露谷好友來信）：信賴 50 以上、連續 5 天沒聊天時寄一次
export const MISS_DAYS = 5;
export const MISS_GIFT = ['ap_tea', 1];
export const MISS_TEXT = '最近都沒在附近遇到你，一切還好嗎？田裡忙也要記得休息。有空的話，來找我聊聊吧。';
