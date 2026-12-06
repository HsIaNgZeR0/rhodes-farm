import { DORM, DORM_UPGRADES, DORM_POINTS, dormInside, dormReserved, dormFixed, dormFootprint } from './dorm-data.js';
import { buildDormArt } from './dorm-art.js';
// ───────── 多層宿舍（動森房屋增建、星露谷房屋升級） ─────────
// 室內在地圖外 x200～224 的獨立區域；每層各自保存家具，目前樓層的家具放在 s.placed，其他樓層收在 s.dorm.store。
// 一開始開放 2 層，之後在管理台用龍門幣＋材料擴建到 5 層。
export function installDorm(G, UI, { scene, T, refreshObjects }) {
  const S = () => G.state, key = (x, z) => x + ',' + z, BED = [204, 16];
  const inBox = (x, z) => x >= DORM.x && x < DORM.x + DORM.w && z >= DORM.z && z < DORM.z + DORM.d;
  const door = (x, z) => x >= 211 && x <= 214 && z === 29;
  let art = null;
  G.DORM = DORM; G.DORM_UPGRADES = DORM_UPGRADES;
  const ensure = () => { const s = S(); if (!s) return null; s.dorm ||= {}; const d = s.dorm; d.floors = Math.max(2, Math.min(DORM.maxFloors, d.floors || 2)); d.cur = Math.max(0, Math.min(d.floors - 1, d.cur || 0)); d.store ||= []; for (let i = 0; i < DORM.maxFloors; i++) d.store[i] ||= { placed: {}, food: {} };
    // 開局（含舊存檔）送一張最基礎的床「實用氣墊」，擺在 1 樓原本固定床的位置；睡覺要用床
    if (!d.bedGiven) { d.bedGiven = 1; const k = key(BED[0], BED[1]), fl = d.cur === 0 ? s.placed : d.store[0].placed; if (!fl[k]) fl[k] = 'fx_warehouse_bed_01'; else G.addItem?.('fx_warehouse_bed_01', 1, true); }
    return d; };
  G.initDorm = s => { ensure(); };
  // 地形：室內地板可走，牆外圍不可走
  G.dormTile = (x, z) => inBox(x, z) ? (dormInside(x, z) || door(x, z) ? T.FLOOR : -1) : null;
  G.dormBlocked = (x, z) => inBox(x, z) && dormFixed(x, z);
  G.inDorm = () => { const p = G.player; return !!p && inBox(Math.floor(p.x), Math.floor(p.z)); };
  // 放置限制：只能擺家具，不能壓到入口、樓梯、管理台走道；大型家具佔 3×3
  G.dormNoPlace = (x, z, id) => {
    if (!inBox(x, z)) return null;
    const s = S(), it = G.ITEMS[id];
    if (it?.type !== 'decor') return '宿舍裡只能擺放家具。';
    for (const [tx, tz] of dormFootprint(id, x, z, G.ITEMS)) {
      const k = key(tx, tz);
      if (!dormInside(tx, tz) || dormReserved(tx, tz) || dormFixed(tx, tz)) return '這裡是走道或固定設備，家具要擺在空地上。';
      if ((s.placed[k] && k !== key(x, z)) || s.foot[k]) return '這裡已經有家具了。';
      if (Math.abs(tx + .5 - G.player.x) < .6 && Math.abs(tz + .5 - G.player.z) < .6) return '腳下不能擺家具，往旁邊挪一點。';
    }
    return null;
  };
  // 在宿舍內擺放：大型家具以目標格為中心會壓到自己，往面向方向推一格（同獸欄）
  G.dormPlace = (x, z, id) => {
    if (!inBox(x, z)) return false;
    const p = G.player, big = dormFootprint(id, x, z, G.ITEMS).length > 1;
    if (big) { x += p.fx; z += p.fz; }
    const msg = G.dormNoPlace(x, z, id), it = G.ITEMS[id];
    if (msg) { UI.toast(it.icon, msg); return true; }
    S().placed[key(x, z)] = id; G.removeItem(id, 1); syncFoot(); refreshObjects();
    UI.toast(it.icon, `擺放了${it.name}。舒適度 ${G.comfort()}（用十字鎬可收回）`); G.save(); return true;
  };
  // 大型家具的佔地格（s.foot）每幀對齊一次：補上新擺的、清掉已收回的
  const syncFoot = () => {
    const s = S();
    for (const [k, parent] of Object.entries(s.foot)) { const [x, z] = k.split(',').map(Number); if (inBox(x, z) && !s.placed[parent]) delete s.foot[k]; }
    for (const [k, id] of Object.entries(s.placed)) {
      const [x, z] = k.split(',').map(Number); if (!inBox(x, z)) continue;
      for (const [tx, tz] of dormFootprint(id, x, z, G.ITEMS)) { const fk = key(tx, tz); if (fk !== k && !s.placed[fk]) s.foot[fk] = k; }
    }
  };
  // 舒適度：其他樓層的家具也算
  const baseComfort = G.comfort;
  G.comfort = () => { const d = ensure(); let n = baseComfort(); if (d) d.store.forEach((f, i) => { if (i !== d.cur) for (const id of Object.values(f.placed)) n += G.ITEMS[id]?.comfort || 0; }); return n; };
  // 換樓層：把目前樓層的家具（和桌上料理）收進 store，再取出目標樓層
  const setFloor = to => {
    const s = S(), d = ensure(); if (to === d.cur || to < 0 || to >= d.floors) return;
    const cur = d.store[d.cur] = { placed: {}, food: {} }; s.furniFood ||= {};
    for (const [k, id] of Object.entries(s.placed)) { const [x, z] = k.split(',').map(Number); if (!inBox(x, z)) continue; cur.placed[k] = id; delete s.placed[k]; if (s.furniFood[k]) { cur.food[k] = s.furniFood[k]; delete s.furniFood[k]; } }
    for (const k of Object.keys(s.foot)) { const [x, z] = k.split(',').map(Number); if (inBox(x, z)) delete s.foot[k]; }
    const next = d.store[to]; Object.assign(s.placed, next.placed); Object.assign(s.furniFood, next.food); d.store[to] = { placed: {}, food: {} };
    const st = to > d.cur ? DORM_POINTS.down : DORM_POINTS.up; // 上樓後站在新樓層的下樓梯前，反之亦然
    d.cur = to; syncFoot(); refreshObjects(); art?.setFloor(d.cur, d.floors);
    G.player.x = st[0]; G.player.z = st[1] + .8;
    UI.toast(null, `來到宿舍 ${to + 1} 樓。`); G.save();
  };
  G.dormFloor = setFloor;
  const enter = () => { const d = ensure(); G.player.x = DORM.spawn[0]; G.player.z = DORM.spawn[1]; G.player.fx = 0; G.player.fz = -1; art?.setFloor(d.cur, d.floors); UI.toast(null, `回到宿舍（目前在 ${d.cur + 1} 樓，共 ${d.floors} 層）。`); };
  const leave = () => { G.player.x = DORM.outside[0]; G.player.z = DORM.outside[1]; G.player.fx = 0; G.player.fz = 1; };
  G.dormEnter = enter;
  // 宿舍大門：外面點門＝進屋（取代原本直接開休息面板）
  G.buildingDoor = b => { if (b.id !== 'house') return false; enter(); return true; };
  G.dormUpgrade = () => {
    const s = S(), d = ensure(), up = DORM_UPGRADES.find(u => u.floor === d.floors + 1);
    if (!up) { UI.toast(null, '宿舍已經擴建到最高層了。'); return false; }
    if (s.money < up.money || up.need.some(([id, n]) => G.countAny(id) < n)) { UI.toast(null, '龍門幣或材料不足。'); return false; }
    G.money(-up.money); for (const [id, n] of up.need) G.removeAny(id, n);
    d.floors = up.floor; art?.setFloor(d.cur, d.floors); UI.toast(null, `宿舍擴建完成！現在有 ${d.floors} 層。`); G.save(); return true;
  };
  G.dormInteractions = () => {
    const d = ensure(); if (!d || !G.inDorm()) return [];
    if (!art) { art = buildDormArt(scene); art.setFloor(d.cur, d.floors); }
    syncFoot();
    const P = DORM_POINTS, list = [
      { x: P.exit[0], z: P.exit[1] - .4, label: '走出宿舍', run: leave },
      { x: P.desk[0], z: P.desk[1] + .3, label: '宿舍管理台（擴建樓層）', run: () => UI.open('dorm') },
      { x: P.storage[0] + 1, z: P.storage[1], label: '打開倉庫', run: () => UI.open('storage') },
    ];
    if (d.cur > 0) list.push({ x: P.down[0], z: P.down[1], label: `下樓（到 ${d.cur} 樓）`, run: () => setFloor(d.cur - 1) });
    if (d.cur < d.floors - 1) list.push({ x: P.up[0], z: P.up[1], label: `上樓（到 ${d.cur + 2} 樓）`, run: () => setFloor(d.cur + 1) });
    else list.push({ x: P.up[0], z: P.up[1], label: d.floors < DORM.maxFloors ? '樓梯上鎖中（到管理台擴建）' : '已經是頂樓了', run: () => UI.toast(null, d.floors < DORM.maxFloors ? '在管理台擴建下一層後才能上樓。' : '這裡是頂樓。') });
    return list;
  };
  G.updateDorm = () => { if (art) art.labels.forEach(l => l.visible = G.inDorm()); };
}
