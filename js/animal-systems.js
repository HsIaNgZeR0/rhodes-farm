// ───────── 獸欄加深（星露谷動物：好感心數、產品品質、飢餓心情、畜舍升級、懷孕生產） ─────────
// 既有欄位：s.pens[k] = [{ id, love(0~100), fed(日), pet(日) }]。新增 s.penLv[k]（0～2）。
// 產品品質沿用作物的 _q1／_q2 命名，G.variants 會自動計入料理、委託、送禮。
export const ANIMAL_PRODUCTS = ['venison', 'beef', 'crab', 'egg', 'poultry', 'wool', 'wings', 'dragon', 'snake', 'flower'];
export const PEN_UPGRADES = [
  { lv: 1, name: '自動餵食槽', money: 3000, need: [['wood', 30], ['iron', 5]], text: '每晚自動從口袋或倉庫取用馴獸口糧，替還沒吃飯的狩獵物補上一餐。' },
  { lv: 2, name: '獸欄擴建', money: 6000, need: [['wood', 50], ['iron', 10], ['rock', 30]], text: '可多住 2 隻。' },
];
export function installAnimals(G, UI) {
  const S = () => G.state, ITEMS = G.ITEMS;
  for (const id of ANIMAL_PRODUCTS) {
    const b = ITEMS[id]; if (!b || ITEMS[id + '_q1']) continue;
    for (const [q, tag, k] of [[1, '銀星', 1.25], [2, '金星', 1.5]]) ITEMS[`${id}_q${q}`] = { ...b, name: `${b.name}（${tag}）`, q, base: id, sell: Math.round(b.sell * k), desc: `${tag}品質的${b.name}，售價 ×${k}。好感高的狩獵物比較容易產出。也能拿去做料理、交委託。` };
  }
  G.PEN_UPGRADES = PEN_UPGRADES;
  G.initAnimals = s => { s.penLv ||= {}; for (const pen of Object.values(s.pens || {})) for (const a of pen) { a.love ??= 0; a.fed ??= 0; a.pet ??= 0; } };
  G.penLv = k => S().penLv?.[k] || 0;
  G.penCap = k => (ITEMS[S().placed[k]]?.cap || 0) + (G.penLv(k) >= 2 ? 2 : 0);
  G.animalHearts = a => Math.min(5, Math.floor((a.love || 0) / 20));
  // 心情：昨天有吃飯、今天被摸過＝開心；昨天沒吃飯＝餓
  G.animalMood = a => { const d = S().day; if (a.fed !== d && a.fed !== d - 1) return 'hungry'; return a.pet === d ? 'happy' : 'ok'; };
  // 產品品質（星露谷：好感與心情決定品質）
  G.animalQuality = (a, id, hungry, r = Math.random) => {
    if (!ITEMS[id + '_q1'] || hungry) return id;
    const love = (a.love || 0) / 100, x = r();
    if (x < love * .3) return id + '_q2';
    if (x < love * .75) return id + '_q1';
    return id;
  };
  G.penUpgradeNext = k => PEN_UPGRADES.find(u => u.lv === G.penLv(k) + 1) || null;
  G.penUpgrade = k => {
    const s = S(), up = G.penUpgradeNext(k); if (!up || !ITEMS[s.placed[k]]?.cap) return false;
    if (s.money < up.money || up.need.some(([id, n]) => G.craftCount(id) < n)) { UI.toast(null, '龍門幣或材料不足。'); return false; }
    G.money(-up.money); for (const [id, n] of up.need) G.consumeSupplies(id, n);
    s.penLv ||= {}; s.penLv[k] = up.lv; UI.toast(null, `完成「${up.name}」！${up.text}`); G.save(); return true;
  };
  // 過夜（在產出前執行）：自動餵食、懷孕生產；回傳要放進結算的訊息
  G.penNight = (k, R = Math.random) => {
    const s = S(), pen = s.pens[k] || [], lines = [], y = s.day - 1;
    if (G.penLv(k) >= 1 && pen.some(a => a.fed !== y)) {
      const fromBag = G.count('feed') > 0, fromStore = !fromBag && G.storageCount('feed') > 0;
      if (fromBag || fromStore) {
        if (fromBag) G.removeItem('feed', 1); else { s.storage.feed--; if (!s.storage.feed) delete s.storage.feed; }
        for (const a of pen) if (a.fed !== y) { a.fed = y; a.love = Math.min(100, a.love + 2); }
        lines.push(`${ITEMS[s.placed[k]].name}的自動餵食槽用掉了 1 份馴獸口糧。`);
      } else lines.push(`${ITEMS[s.placed[k]].name}的自動餵食槽沒有馴獸口糧了。`);
    }
    if (pen.length < G.penCap(k)) {
      const seen = new Set();
      for (const a of pen) {
        if (seen.has(a.id) || a.love < 60) continue;
        const mate = pen.find(b => b !== a && b.id === a.id && b.love >= 60);
        if (!mate) continue; seen.add(a.id);
        if (R() < .06) { pen.push({ id: a.id, love: 20, fed: y, pet: 0, born: s.day }); lines.push(`${ITEMS[s.placed[k]].name}裡誕生了一隻小${G.ANIMALS[a.id].name}！`); break; }
      }
    }
    return lines;
  };
}
