// ───────── 主線「試驗區復興計畫」（星露谷社區中心＋動森前幾天由狸克帶領的開島引導） ─────────
// 每章數個目標，全部達成自動發獎並寄出下一章的委託信。目標條件只讀既有存檔欄位，舊存檔已達成的會直接算完成。
// 委託信由「羅德島後勤部」署名，屬本作原創情境，不是原作劇情。
const fishSeen = (s, G) => Object.keys(s.seen).filter(id => G.ITEMS[id]?.type === 'fish').length;
const talked = s => Object.values(s.npc).filter(r => r.talk > 0).length;
const trustN = (s, n) => Object.values(s.npc).filter(r => r.trust >= n).length;
const decor = (s, G) => Object.values(s.placed).filter(id => G.ITEMS[id]?.type === 'decor').length + (s.dorm?.store || []).reduce((a, f) => a + Object.values(f?.placed || {}).filter(id => G.ITEMS[id]?.type === 'decor').length, 0);
const bundles = G => G.BUNDLES.filter(b => G.bundleState(b.id).done).length;
const topSkill = G => Math.max(...['farm', 'mine', 'forage', 'fish', 'bug'].map(G.skillLv));
// goal：[說明, 目標數, (s,G)=>目前數]
export const STORY = [
  { id: 'c1', title: '第一章・開墾', letter: '歡迎來到試驗區。這片地荒了很久，後勤部希望你先把它重新種起來：翻土、播種、澆水，等作物長好就收成，放進出貨箱，隔天早上就會結算成龍門幣。附近的幹員也都很好相處，記得去打聲招呼。',
    goals: [['種下 6 格作物', 6, s => Object.values(s.soil).filter(o => o.crop).length], ['和 3 位幹員聊天', 3, talked], ['收成作物 3 次', 3, s => s.stats.harvested], ['用出貨箱賣出 5 件東西', 5, s => s.stats.shipped]],
    reward: { money: 600, item: ['fert_q', 5], text: '600 龍門幣、品質肥料 ×5' } },
  { id: 'c2', title: '第二章・熟悉周遭', letter: '田裡上軌道了，接下來去周圍走走吧。池塘和海邊可以釣魚，草叢裡有源石蟲，礦場的岩石能敲出材料。也別忘了準備一點小禮物給照顧你的幹員。',
    goals: [['釣到 2 種魚', 2, fishSeen], ['捕到 3 隻蟲', 3, s => s.stats.bugs || 0], ['任一技能達到 2 級', 2, (s, G) => topSkill(G)], ['送禮物給幹員', 1, s => Object.values(s.npc).filter(r => r.gift > 0).length]],
    reward: { money: 1200, item: ['sprinkler', 2], text: '1200 龍門幣、灑水器 ×2' } },
  { id: 'c3', title: '第三章・資料與委託', letter: '後勤部和資料室都在收集試驗區的紀錄。把找到的礦物、化石帶去資料室捐贈，也可以看看委託板上的補給委託——每完成一組，羅德島的運作就更穩定一點。',
    goals: [['資料室捐贈 3 件', 3, s => (s.museum || []).length], ['完成 1 組補給委託', 1, (s, G) => bundles(G)], ['圖鑑收集 25 種', 25, (s, G) => G.dexCount()]],
    reward: { money: 2500, item: ['m_keg', 1], text: '2500 龍門幣、發酵槽 ×1' } },
  { id: 'c4', title: '第四章・羅德島的一份子', letter: '大家已經把你當成自己人了。把宿舍布置得舒服一點、和幹員們更熟一些吧。宿舍若住不下，管理面板可以擴建。',
    goals: [['1 位幹員信賴達到 50%', 1, s => trustN(s, 50)], ['擺放 6 件家具', 6, decor], ['宿舍擴建到 3 層', 3, s => s.dorm?.floors || 2], ['累計收入 20000 龍門幣', 20000, s => s.stats.earned]],
    reward: { san: 10, money: 3000, text: '理智上限 +10、3000 龍門幣' } },
  { id: 'c5', title: '第五章・試驗區的豐收', letter: '這是最後一份計畫書了。完成所有補給委託、充實資料室，並和更多幹員建立深厚的信賴。做到這些，試驗區就真正屬於大家了。',
    goals: [['完成全部補給委託', 6, (s, G) => bundles(G)], ['資料室捐贈 15 件', 15, s => (s.museum || []).length], ['任一技能達到 8 級', 8, (s, G) => topSkill(G)], ['3 位幹員信賴達到 100%', 3, s => trustN(s, 100)]],
    reward: { san: 20, money: 20000, text: '理智上限 +20、20000 龍門幣' } },
];
