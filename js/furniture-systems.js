import * as THREE from '../vendor/three.module.min.js';
import { ITEMS } from './data.js';
import { FURNI_SETS, FURNI_IDS } from './furniture-data.js';
// ───────── 官方家具系列的互動 ─────────
// 坐下／躺下休息（星露谷的椅子、床）、桌上擺料理（動森可在桌面擺放物品）、烤箱類可當料理爐。
// 只給用途相符的家具（furniture-data.js 的 act），其他家具維持純擺設。
export function installFurniture(G, UI, { scene, iconTex, sitAt }) {
  const S = () => G.state, sprites = new Map();
  G.FURNI_SETS = FURNI_SETS; G.FURNI_IDS = FURNI_IDS;
  const isFood = id => ITEMS[id]?.type === 'food' || !!G.FOOD_BUFFS?.[id];
  const held = () => { const sl = G.selected(); return sl && isFood(sl.id) ? sl.id : null; };
  // 料理以看板顯示在桌面上；桌子被收回時料理退回背包（放不下就丟進倉庫）
  const sync = () => {
    const s = S(), food = s.furniFood ||= {};
    for (const [k, id] of Object.entries(food)) {
      if (ITEMS[s.placed[k]]?.furni?.act === 'table') continue;
      delete food[k];
      if (G.canReceive(id, 1)) G.addItem(id, 1, true); else { s.storage ||= {}; s.storage[id] = (s.storage[id] || 0) + 1; }
    }
    for (const [k, sp] of sprites) if (food[k] !== sp.userData.id) { scene.remove(sp); sprites.delete(k); }
    for (const [k, id] of Object.entries(food)) if (!sprites.has(k)) {
      const [x, z] = k.split(',').map(Number), top = ITEMS[s.placed[k]].furni.top || .8;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(ITEMS[id].icon), alphaTest: .3 }));
      sp.scale.set(.5, .5, 1); sp.position.set(x + .5, top + .28, z + .5); sp.userData.id = id; scene.add(sp); sprites.set(k, sp);
    }
  };
  const rest = (x, z, bed) => { sitAt(x + .5, z + .55); if (bed) G.player.chibi?.setAnim('Sleep'); };
  G.furniInteractions = () => {
    const s = S(); if (!s) return []; sync();
    const list = [];
    for (const [k, id] of Object.entries(s.placed)) {
      const f = ITEMS[id]?.furni; if (!f?.act) continue;
      const [x, z] = k.split(',').map(Number), name = ITEMS[id].name;
      if ((f.act === 'sit' || f.act === 'bed') && !G.player.sitting) list.push({ x: x + .5, z: z + .5, label: f.act === 'bed' ? `在${name}上躺一下` : `坐在${name}上休息`, run: () => rest(x, z, f.act === 'bed') });
      else if (f.act === 'cook') list.push({ x: x + .5, z: z + .5, label: `使用${name}（製作）`, run: () => UI.open('craft') });
      else if (f.act === 'table') {
        const on = s.furniFood[k];
        if (on) list.push({ x: x + .5, z: z + .5, label: `拿回桌上的${ITEMS[on].name}`, run: () => {
          if (!G.canReceive(on, 1)) { UI.toast(null, '背包已滿。'); return; }
          delete s.furniFood[k]; G.addItem(on, 1); sync(); G.save();
        } });
        else list.push({ x: x + .5, z: z + .5, label: held() ? `把${ITEMS[held()].name}擺上${name}` : `${name}：手上拿著料理可以擺上桌`, run: () => {
          const fid = held(); if (!fid) { UI.toast(ITEMS[id].icon, '先把料理拿在手上，再對桌子互動就能擺上去。'); return; }
          G.removeItem(fid, 1); s.furniFood[k] = fid; sync(); UI.toast(ITEMS[fid].icon, `把${ITEMS[fid].name}擺在${name}上。`); UI.hud(true); G.save();
        } });
      }
    }
    return list;
  };
}
