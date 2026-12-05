// 地圖配置與 3D 場景建構。1 格地磚＝1 單位；x 向東、z 向南，鏡頭從南方斜看。
import * as THREE from '../vendor/three.module.min.js';
import { ROCKS, CROPS, MERCHANTS, ITEMS } from './data.js';

export const W = 80, H = 64;
export const T = { GRASS: 0, PATH: 1, SAND: 2, WATER: 3, FLOOR: 4 };
export const FARM = { x0: 5, z0: 9, x1: 24, z1: 21 };

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const key = (x, z) => x + ',' + z;
export const inFarm = (x, z) => x >= FARM.x0 && x <= FARM.x1 && z >= FARM.z0 && z <= FARM.z1;

// 建築：x,z＝左上角格，w,d＝寬深，door＝互動點
export const BUILDINGS = [
  { id: 'house', label: '宿舍', x: 5, z: 2, w: 5, d: 4, h: 2.4, wall: 0xe9e2d4, roof: 0x3a3f4a, accent: 0xf0a23a, door: [7.5, 6.1], prompt: '回宿舍休息' },
  { id: 'craft', label: '製造站', x: 14, z: 2, w: 5, d: 4, h: 2.8, wall: 0xdfe3e8, roof: 0x2b2f36, accent: 0xf4c430, door: [16.5, 6.1], prompt: '使用製造站' },
  { id: 'shop', label: '雜貨店', x: 30, z: 2, w: 6, d: 4, h: 2.6, wall: 0xf2f2f0, roof: 0x24282f, accent: 0x2ec4d6, door: [33, 6.1], prompt: '逛雜貨店', awning: true },
  { id: 'clinic', label: '醫療部', x: 39, z: 2, w: 5, d: 4, h: 2.6, wall: 0xf7f7f7, roof: 0x2b2f36, accent: 0xe0474c, door: [41.5, 6.1], prompt: '查看醫療部' },
];
export const SPOTS = {
  bin: { x: 11, z: 5, prompt: '打開貿易站出貨箱' },
  board: { x: 34, z: 9, prompt: '查看委託板' },
};

// 海岸線：越往西，海越靠南（西南角是森林）
export const isSea = (x, z) => z >= 53 + Math.max(0, 26 - x) * .5;
// 地區（捕蟲、釣魚用）
export function regionOf(x, z) {
  if (isSea(x, z) || (z >= 44 && x >= 26)) return 'beach';
  if (z >= 40 && x < 26) return 'forest';
  if (x >= 49 && z >= 14 && z <= 38) return 'sand';
  if (x >= 28 && x <= 46 && z >= 22 && z <= 38) return 'sand';
  return 'grass';
}

export function generate(seed = 20261205) {
  const R = rng(seed);
  const tiles = Array.from({ length: H }, () => new Uint8Array(W));
  const objs = new Map();         // 可破壞或固定物件
  const blockStatic = new Set();  // 建築等永久阻擋
  const set = (x, z, t) => { if (x >= 0 && z >= 0 && x < W && z < H) tiles[z][x] = t; };

  // 東邊市集的地板（先鋪，道路再蓋上去）
  for (let z = 2; z <= 11; z++) for (let x = 47; x <= 78; x++) set(x, z, T.FLOOR);
  // 道路
  for (let x = 3; x <= 78; x++) set(x, 6, T.PATH), set(x, 7, T.PATH);
  for (let z = 6; z <= 46; z++) set(26, z, T.PATH), set(27, z, T.PATH);
  for (let x = 9; x <= 27; x++) set(x, 23, T.PATH);
  for (let z = 22; z <= 23; z++) set(14, z, T.PATH), set(15, z, T.PATH);
  for (let z = 12; z <= 49; z++) set(60, z, T.PATH), set(61, z, T.PATH);  // 市集 → 礦區 → 海岸
  for (let x = 5; x <= 27; x++) set(x, 44, T.PATH), set(x, 45, T.PATH);    // 森林小徑
  // 廣場
  for (let z = 8; z <= 20; z++) for (let x = 29; x <= 45; x++) set(x, z, T.FLOOR);
  for (let x = 28; x <= 28; x++) for (let z = 12; z <= 14; z++) set(x, z, T.FLOOR);
  // 舊礦場
  for (let z = 22; z <= 38; z++) for (let x = 28; x <= 46; x++) {
    const edge = Math.min(z - 22, 38 - z, x - 28, 46 - x);
    if (edge > 1 || R() < .55) set(x, z, T.SAND);
  }
  // 東部礦區
  for (let z = 15; z <= 37; z++) for (let x = 50; x <= 78; x++) {
    if (tiles[z][x] === T.PATH) continue;
    const edge = Math.min(z - 15, 37 - z, x - 50, 78 - x);
    if (edge > 1 || R() < .5) set(x, z, T.SAND);
  }
  // 海岸與海
  for (let z = 40; z < H; z++) for (let x = 0; x < W; x++) {
    if (isSea(x, z)) set(x, z, T.WATER);
    else if (z >= 44 && x >= 24 && tiles[z][x] !== T.PATH && (z >= 46 || R() < .6)) set(x, z, T.SAND);
  }
  // 棧橋
  for (let z = 50; z <= 59; z++) set(60, z, T.FLOOR), set(61, z, T.FLOOR);
  // 池塘
  for (let z = 25; z <= 38; z++) for (let x = 3; x <= 20; x++) {
    const dx = (x + .5 - 11) / 5.4, dz = (z + .5 - 31.5) / 3.6;
    if (dx * dx + dz * dz < 1) set(x, z, T.WATER);
  }
  // 建築阻擋
  for (const b of BUILDINGS) for (let z = b.z; z < b.z + b.d; z++) for (let x = b.x; x < b.x + b.w; x++) blockStatic.add(key(x, z));
  blockStatic.add(key(SPOTS.bin.x, SPOTS.bin.z));
  blockStatic.add(key(SPOTS.board.x, SPOTS.board.z));
  for (let z = 13; z <= 15; z++) for (let x = 36; x <= 38; x++) blockStatic.add(key(x, z));
  // 商人攤位
  for (const m of MERCHANTS) { const [sx, sz] = m.m.stall; for (let z = sz; z < sz + 2; z++) for (let x = sx; x < sx + 3; x++) blockStatic.add(key(x, z)); }
  const lamps = [[30, 9], [44, 9], [30, 19], [44, 19], [12, 8], [22, 8], [13, 24], [48, 5], [54, 5], [60, 5], [66, 5], [72, 5], [48, 8], [66, 8], [72, 8], [58, 46], [67, 46], [61, 59], [25, 46], [8, 46]];
  for (const [x, z] of lamps) blockStatic.add(key(x, z));
  const benches = [[33, 16], [40, 16], [40, 11], [70, 10], [75, 10], [64, 45], [12, 47]];
  for (const [x, z] of benches) blockStatic.add(key(x, z));

  // 農田柵欄（北側與南側留入口）
  const fence = [];
  for (let x = FARM.x0 - 1; x <= FARM.x1 + 1; x++) {
    if (![7, 8, 14, 15, 20, 21].includes(x)) fence.push([x, FARM.z0 - 1]);
    if (![14, 15].includes(x)) fence.push([x, FARM.z1 + 1]);
  }
  for (let z = FARM.z0; z <= FARM.z1; z++) { fence.push([FARM.x0 - 1, z]); if (z !== 15 && z !== 16) fence.push([FARM.x1 + 1, z]); }
  for (const [x, z] of fence) if (tiles[z][x] !== T.PATH) blockStatic.add(key(x, z)), objs.set(key(x, z), { type: 'fence', x, z, fixed: true });

  const free = (x, z) => x >= 0 && z >= 0 && x < W && z < H && !blockStatic.has(key(x, z)) && !objs.has(key(x, z)) && tiles[z][x] !== T.WATER && tiles[z][x] !== T.PATH && tiles[z][x] !== T.FLOOR;
  // 外圍森林
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    const edge = Math.min(x, z, W - 1 - x, H - 1 - z);
    if (edge <= 1 && free(x, z) && R() < .9) objs.set(key(x, z), { type: 'tree', x, z, fixed: true, pine: R() < .5, s: .85 + R() * .45 });
  }
  // 西南樹林（可砍）
  for (let z = 24; z <= 37; z++) for (let x = 2; x <= 25; x++) {
    if (!free(x, z)) continue;
    const nearPond = (() => { const dx = (x + .5 - 11) / 7, dz = (z + .5 - 31.5) / 5; return dx * dx + dz * dz < 1; })();
    if (!nearPond && R() < .22) objs.set(key(x, z), { type: 'tree', x, z, pine: R() < .4, s: .8 + R() * .4 });
  }
  // 南方森林（可砍，林間留一塊空地）
  for (let z = 40; z <= 62; z++) for (let x = 2; x <= 25; x++) {
    if (!free(x, z)) continue;
    const clear = Math.hypot(x - 13, z - 53) < 4.5;
    if (!clear && R() < .36) objs.set(key(x, z), { type: 'tree', x, z, pine: R() < .55, s: .85 + R() * .5 });
  }
  // 古樹（不能砍）
  objs.set(key(13, 53), { type: 'tree', x: 13, z: 53, fixed: true, pine: false, s: 2.1 });
  // 建築之間與廣場外圍零星樹、草地上的樹
  for (const [x, z] of [[2, 9], [3, 14], [2, 19], [12, 3], [21, 3], [23, 4], [37, 3], [46, 12], [46, 16], [28, 18], [28, 9], [47, 14], [48, 20], [47, 27], [48, 33], [46, 41], [40, 41], [34, 40], [30, 42], [52, 40], [72, 40], [77, 42]]) if (free(x, z)) objs.set(key(x, z), { type: 'tree', x, z, pine: R() < .5, s: .9 + R() * .3 });
  for (let i = 0; i < 40; i++) { const x = 28 + Math.floor(R() * 50), z = 38 + Math.floor(R() * 6); if (free(x, z) && tiles[z][x] === T.GRASS && R() < .5) objs.set(key(x, z), { type: 'tree', x, z, pine: R() < .4, s: .8 + R() * .4 }); }
  // 礦場岩石（舊礦場：基礎礦；東部礦區：較稀有）
  let n = 0;
  while (n < 40) {
    const x = 29 + Math.floor(R() * 17), z = 23 + Math.floor(R() * 15);
    if (!free(x, z) || tiles[z][x] !== T.SAND) continue;
    const r = R(), kind = r < .5 ? 'ori' : r < .76 ? 'iron' : r < .92 ? 'ketone' : 'mn';
    objs.set(key(x, z), { type: 'rock', kind, x, z, rot: R() * 6.28 }); n++;
  }
  n = 0;
  while (n < 60) {
    const x = 51 + Math.floor(R() * 27), z = 16 + Math.floor(R() * 21);
    if (!free(x, z) || tiles[z][x] !== T.SAND) continue;
    const r = R(), kind = r < .22 ? 'ori' : r < .42 ? 'iron' : r < .58 ? 'ketone' : r < .74 ? 'mn' : r < .9 ? 'geo' : 'deep';
    objs.set(key(x, z), { type: 'rock', kind, x, z, rot: R() * 6.28 }); n++;
  }
  // 農田碎石
  n = 0;
  while (n < 14) {
    const x = FARM.x0 + Math.floor(R() * (FARM.x1 - FARM.x0 + 1)), z = FARM.z0 + Math.floor(R() * (FARM.z1 - FARM.z0 + 1));
    if (!free(x, z)) continue;
    objs.set(key(x, z), { type: 'rock', kind: 'pebble', x, z, rot: R() * 6.28 }); n++;
  }
  return { tiles, objs, blockStatic, lamps, benches };
}

// ───────────── 3D 建構 ─────────────
const M = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  trunk: new THREE.CylinderGeometry(.11, .16, .8, 6).translate(0, .4, 0),
  crown: new THREE.IcosahedronGeometry(.62, 0),
  cone: new THREE.ConeGeometry(.62, 1.2, 7),
  rock: new THREE.DodecahedronGeometry(.36, 0),
  crystal: new THREE.OctahedronGeometry(.16, 0),
  post: new THREE.BoxGeometry(.12, .62, .12).translate(0, .31, 0),
  rail: new THREE.BoxGeometry(1, .07, .06),
};
const MAT = {
  trunk: M(0x7a5236), crown: M(0x5daa4e, { flatShading: true }), crown2: M(0x4b9447, { flatShading: true }), pine: M(0x3e7f4a, { flatShading: true }),
  fence: M(0xc8b08a), soilDry: M(0x8b5a3a), soilWet: M(0x4f321f), window: new THREE.MeshLambertMaterial({ color: 0x9fd4e8, emissive: 0xffd27a, emissiveIntensity: 0 }),
  dark: M(0x1f2329), stone: M(0xb7b4ad), water: new THREE.MeshLambertMaterial({ color: 0x3aa0d0, transparent: true, opacity: .78 }),
};
export const windowMat = MAT.window;

function tileColor(t, x, z, R) {
  const v = (R() - .5) * .06;
  const c = new THREE.Color();
  if (t === T.GRASS) c.setRGB(.42 + v + ((x + z) % 2 ? .02 : 0), .66 + v, .32 + v * .5);
  else if (t === T.PATH) c.setRGB(.78 + v, .68 + v, .5 + v);
  else if (t === T.SAND) c.setRGB(.68 + v, .55 + v, .42 + v);
  else if (t === T.WATER) c.setRGB(.36, .48, .42);
  else c.setRGB(.8 + v * .5 + ((x + z) % 2 ? .03 : 0), .8 + v * .5, .78 + v * .5);
  return c;
}
export const tileTop = t => t === T.WATER ? -.45 : t === T.PATH ? -.03 : t === T.FLOOR ? .04 : 0;

export function buildScene(scene, map) {
  const R = rng(7);
  const root = new THREE.Group(); scene.add(root);
  // 地面
  const ground = new THREE.InstancedMesh(GEO.box, M(0xffffff), W * H);
  ground.receiveShadow = true;
  const m4 = new THREE.Matrix4();
  let i = 0;
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    const t = map.tiles[z][x], top = tileTop(t);
    m4.makeTranslation(x + .5, top - .5, z + .5);
    ground.setMatrixAt(i, m4); ground.setColorAt(i, tileColor(t, x, z, R)); i++;
  }
  root.add(ground);
  // 遠處地面（北半）與大海（南半）
  const far = new THREE.Mesh(new THREE.PlaneGeometry(700, 360), M(0x7c9a62));
  far.rotation.x = -Math.PI / 2; far.position.set(W / 2, -.06, 50 - 180); far.receiveShadow = true; root.add(far);
  const farL = new THREE.Mesh(new THREE.PlaneGeometry(300, 30), M(0x7c9a62));
  farL.rotation.x = -Math.PI / 2; farL.position.set(-150, -.06, 65); root.add(farL);
  // 池塘水面
  const water = new THREE.Mesh(new THREE.PlaneGeometry(20, 16, 20, 16), MAT.water);
  water.rotation.x = -Math.PI / 2; water.position.set(11, -.16, 31.5); root.add(water);
  const seaMat = new THREE.MeshLambertMaterial({ color: 0x2f8fc0, transparent: true, opacity: .82 });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 320), seaMat);
  sea.rotation.x = -Math.PI / 2; sea.position.set(W / 2, -.16, 50 + 160); root.add(sea);

  // 耕地
  const soil = new THREE.InstancedMesh(new THREE.BoxGeometry(.96, .07, .96), M(0xffffff), 600);
  soil.count = 0; soil.receiveShadow = true; soil.frustumCulled = false; root.add(soil);
  soil.setColorAt(0, new THREE.Color(0x8b5a3a)); // 先建立 instanceColor，讓著色器編譯時就帶顏色

  // 樹（instanced）
  const trees = [...map.objs.values()].filter(o => o.type === 'tree');
  const tTrunk = new THREE.InstancedMesh(GEO.trunk, MAT.trunk, trees.length);
  const tCrown = new THREE.InstancedMesh(GEO.crown, MAT.crown, trees.length);
  const tCrown2 = new THREE.InstancedMesh(GEO.crown, MAT.crown2, trees.length);
  const tPine = new THREE.InstancedMesh(GEO.cone, MAT.pine, trees.length * 2);
  for (const im of [tTrunk, tCrown, tCrown2, tPine]) { im.castShadow = true; im.receiveShadow = true; root.add(im); }
  trees.forEach((o, n) => { o.ti = n; });
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const treeMatrix = (o, visible, shake = 0) => {
    const s = visible ? o.s : 0, px = o.x + .5 + shake, pz = o.z + .5;
    const mk = (y, sx, sy) => new THREE.Matrix4().compose(new THREE.Vector3(px, y * s, pz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.x * 1.7 + o.z), new THREE.Vector3(sx * s || 0, sy * s || 0, sx * s || 0));
    tTrunk.setMatrixAt(o.ti, visible ? mk(0, 1, 1) : zero);
    if (o.pine) {
      tPine.setMatrixAt(o.ti * 2, visible ? mk(1.25, 1, 1) : zero);
      tPine.setMatrixAt(o.ti * 2 + 1, visible ? mk(1.85, .75, .8) : zero);
      tCrown.setMatrixAt(o.ti, zero); tCrown2.setMatrixAt(o.ti, zero);
    } else {
      tCrown.setMatrixAt(o.ti, visible ? mk(1.25, 1.05, 1) : zero);
      tCrown2.setMatrixAt(o.ti, visible ? new THREE.Matrix4().compose(new THREE.Vector3(px + .18 * s, 1.75 * s, pz + .1), new THREE.Quaternion(), new THREE.Vector3(.62 * s, .6 * s, .62 * s)) : zero);
      tPine.setMatrixAt(o.ti * 2, zero); tPine.setMatrixAt(o.ti * 2 + 1, zero);
    }
    for (const im of [tTrunk, tCrown, tCrown2, tPine]) im.instanceMatrix.needsUpdate = true;
  };
  for (const o of trees) treeMatrix(o, true);

  // 柵欄
  const fences = [...map.objs.values()].filter(o => o.type === 'fence');
  const fPost = new THREE.InstancedMesh(GEO.post, MAT.fence, fences.length);
  const fRail = new THREE.InstancedMesh(GEO.rail, MAT.fence, fences.length * 4);
  let ri = 0;
  const fset = new Set(fences.map(o => key(o.x, o.z)));
  fences.forEach((o, n) => {
    fPost.setMatrixAt(n, new THREE.Matrix4().makeTranslation(o.x + .5, 0, o.z + .5));
    if (fset.has(key(o.x + 1, o.z))) for (const y of [.22, .45]) fRail.setMatrixAt(ri++, new THREE.Matrix4().makeTranslation(o.x + 1, y, o.z + .5));
    if (fset.has(key(o.x, o.z + 1))) for (const y of [.22, .45]) fRail.setMatrixAt(ri++, new THREE.Matrix4().compose(new THREE.Vector3(o.x + .5, y, o.z + 1), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), new THREE.Vector3(1, 1, 1)));
  });
  fRail.count = ri;
  for (const im of [fPost, fRail]) { im.castShadow = true; root.add(im); }

  // 建築
  const buildings = [];
  for (const b of BUILDINGS) {
    const g = makeBuilding(b);
    // 每棟建築用自己的材質，被淡化時不影響其他建築
    g.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.userData.op = m.material.opacity; } });
    g.userData.box = new THREE.Box3().setFromObject(g);
    g.userData.fade = 1;
    root.add(g); buildings.push(g);
  }
  root.add(makeBin(SPOTS.bin.x, SPOTS.bin.z));
  root.add(makeBoard(SPOTS.board.x, SPOTS.board.z));
  root.add(makeFountain(37.5, 14.5));
  const lampLights = [];
  for (const [x, z] of map.lamps) { const l = makeLamp(x + .5, z + .5); root.add(l); lampLights.push(l.userData.bulb); }
  for (const [x, z] of map.benches) root.add(makeBench(x + .5, z + .5));
  root.add(makeLandship());
  // 棧橋
  const pier = new THREE.Mesh(GEO.box, M(0x9a7350)); pier.scale.set(2, .18, 10); pier.position.set(61, .02, 55); pier.receiveShadow = pier.castShadow = true; root.add(pier);
  for (let z = 50.5; z < 60; z += 2) for (const x of [60.05, 61.95]) { const p = new THREE.Mesh(GEO.box, MAT.trunk); p.scale.set(.16, 1.2, .16); p.position.set(x, -.4, z); root.add(p); }
  // 商人攤位
  const stalls = {};
  for (const m of MERCHANTS) { const g = makeStall(m); root.add(g); stalls[m.id] = g; }
  // 遠方台地
  const mesaMat = M(0xa08a6c, { flatShading: true });
  for (let k = 0; k < 16; k++) {
    const ang = k / 16 * Math.PI * 2, r = 95 + (k % 3) * 18;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(6 + k % 4 * 3, 10 + k % 5 * 3, 8 + (k * 7) % 12, 6), mesaMat);
    m.position.set(W / 2 + Math.cos(ang) * r, 3, H / 2 + Math.sin(ang) * r); root.add(m);
  }

  return {
    root, ground, soil, water, sea, stalls, lampLights, buildings, trees,
    hideTree: o => treeMatrix(o, false), showTree: o => treeMatrix(o, true), shakeTree: (o, s) => treeMatrix(o, true, s),
    setSoil(list) {
      const c = new THREE.Color();
      soil.count = Math.min(600, list.length);
      list.slice(0, 600).forEach((s, n) => {
        soil.setMatrixAt(n, new THREE.Matrix4().makeTranslation(s.x + .5, .02, s.z + .5));
        soil.setColorAt(n, c.set(s.wet ? (s.fert === 'fert_fast' ? 0x48402a : s.fert === 'fert_wet' ? 0x3a3a3a : 0x4f321f) : (s.fert === 'fert_fast' ? 0x8a7040 : s.fert === 'fert_wet' ? 0x6f5a52 : 0x8b5a3a)));
      });
      soil.instanceMatrix.needsUpdate = true; if (soil.instanceColor) soil.instanceColor.needsUpdate = true;
    },
  };
}

function labelTex(text, bg = '#24282f', fg = '#ffffff', accent = '#2ec4d6') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 64);
  g.fillStyle = accent; g.fillRect(0, 0, 10, 64); g.fillRect(0, 56, 256, 8);
  g.fillStyle = fg; g.font = 'bold 34px "Noto Sans TC","Microsoft JhengHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 133, 30);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const hex = n => '#' + n.toString(16).padStart(6, '0');

function makeBuilding(b) {
  const g = new THREE.Group();
  const cx = b.x + b.w / 2, cz = b.z + b.d / 2;
  const wall = new THREE.Mesh(GEO.box, M(b.wall));
  wall.scale.set(b.w - .2, b.h, b.d - .2); wall.position.set(cx, b.h / 2, cz); wall.castShadow = wall.receiveShadow = true; g.add(wall);
  // 底座
  const base = new THREE.Mesh(GEO.box, M(0x5b6068)); base.scale.set(b.w, .25, b.d); base.position.set(cx, .12, cz); base.receiveShadow = true; g.add(base);
  // 屋頂（羅德島風格：深色平頂＋外挑）
  const roof = new THREE.Mesh(GEO.box, M(b.roof)); roof.scale.set(b.w + .3, .3, b.d + .3); roof.position.set(cx, b.h + .15, cz); roof.castShadow = true; g.add(roof);
  const roof2 = new THREE.Mesh(GEO.box, M(b.roof)); roof2.scale.set(b.w * .55, .5, b.d * .5); roof2.position.set(cx - b.w * .12, b.h + .55, cz - .2); roof2.castShadow = true; g.add(roof2);
  // 色帶
  const band = new THREE.Mesh(GEO.box, M(b.accent)); band.scale.set(b.w - .1, .14, b.d - .1); band.position.set(cx, b.h - .25, cz); g.add(band);
  // 門
  const door = new THREE.Mesh(GEO.box, MAT.dark); door.scale.set(.9, 1.4, .1); door.position.set(b.door[0], .95, b.z + b.d - .08); g.add(door);
  const doorFrame = new THREE.Mesh(GEO.box, M(b.accent)); doorFrame.scale.set(1.1, .1, .14); doorFrame.position.set(b.door[0], 1.7, b.z + b.d - .07); g.add(doorFrame);
  // 窗
  for (const wx of [b.x + .9, b.x + b.w - .9]) {
    if (Math.abs(wx - b.door[0]) < 1) continue;
    const w = new THREE.Mesh(GEO.box, MAT.window); w.scale.set(.8, .6, .08); w.position.set(wx, 1.35, b.z + b.d - .08); g.add(w);
  }
  // 招牌
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2, .5), new THREE.MeshBasicMaterial({ map: labelTex(b.label, '#24282f', '#fff', hex(b.accent)) }));
  sign.position.set(cx, b.h + .62, b.z + b.d + .08); sign.rotation.x = -.25; g.add(sign);
  if (b.awning) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 16; const x = c.getContext('2d');
    for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#ffffff' : hex(b.accent); x.fillRect(k * 16, 0, 16, 16); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(b.w - .4, .9), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
    aw.position.set(cx, 1.95, b.z + b.d + .3); aw.rotation.x = -1.0; aw.castShadow = true; g.add(aw);
  }
  // 羅德島標誌（簡化的菱形）
  const logo = new THREE.Mesh(new THREE.OctahedronGeometry(.28, 0), M(0xffffff)); logo.scale.set(1, 1.3, .2); logo.position.set(b.x + b.w - .6, b.h - .75, b.z + b.d - .02); g.add(logo);
  return g;
}

function makeBin(x, z) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(GEO.box, M(0x2b2f36)); body.scale.set(.9, .6, .7); body.position.set(x + .5, .3, z + .5); body.castShadow = true; g.add(body);
  const lid = new THREE.Mesh(GEO.box, M(0xf4c430)); lid.scale.set(.96, .12, .76); lid.position.set(x + .5, .66, z + .5); g.add(lid);
  const stripe = new THREE.Mesh(GEO.box, M(0xffffff)); stripe.scale.set(.92, .08, .72); stripe.position.set(x + .5, .38, z + .5); g.add(stripe);
  return g;
}
function makeBoard(x, z) {
  const g = new THREE.Group();
  for (const dx of [.15, .85]) { const p = new THREE.Mesh(GEO.post, MAT.trunk); p.scale.set(1, 2.2, 1); p.position.set(x + dx, 0, z + .5); g.add(p); }
  const board = new THREE.Mesh(GEO.box, M(0x2b2f36)); board.scale.set(1, .7, .08); board.position.set(x + .5, 1.05, z + .5); board.castShadow = true; g.add(board);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(.8, .5), new THREE.MeshBasicMaterial({ map: labelTex('委託', '#f2efe6', '#24282f', '#e0474c') }));
  paper.position.set(x + .5, 1.05, z + .55); g.add(paper);
  return g;
}
function makeFountain(x, z) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.5, .4, 16), MAT.stone); rim.position.set(x, .2, z); rim.castShadow = rim.receiveShadow = true; g.add(rim);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, .05, 16), MAT.water); w.position.set(x, .38, z); g.add(w);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(.18, .25, 1.1, 8), MAT.stone); pillar.position.set(x, .7, z); pillar.castShadow = true; g.add(pillar);
  const top = new THREE.Mesh(new THREE.OctahedronGeometry(.3, 0), new THREE.MeshLambertMaterial({ color: 0x2ec4d6, emissive: 0x2ec4d6, emissiveIntensity: .5 })); top.position.set(x, 1.45, z); g.add(top);
  return g;
}
function makeLamp(x, z) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 2, 6), MAT.dark); pole.position.set(x, 1, z); pole.castShadow = true; g.add(pole);
  const bulbMat = new THREE.MeshLambertMaterial({ color: 0xfff1c8, emissive: 0xffc860, emissiveIntensity: 0 });
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(.28, .3, .28), bulbMat); bulb.position.set(x, 2.05, z); g.add(bulb);
  g.userData.bulb = bulbMat;
  return g;
}
function makeBench(x, z) {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(GEO.box, M(0xa77b52)); seat.scale.set(.95, .08, .4); seat.position.set(x, .38, z); seat.castShadow = true; g.add(seat);
  for (const dx of [-.38, .38]) { const l = new THREE.Mesh(GEO.box, MAT.dark); l.scale.set(.08, .36, .36); l.position.set(x + dx, .18, z); g.add(l); }
  return g;
}
// 商人攤位：3×2 格，櫃台在正面，條紋遮陽棚＋招牌
function makeStall(def) {
  const m = def.m, g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const col = m.color, add = (geo, mat, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; inner.add(o); return o; };
  // 以攤位中心為原點、正面朝 +z
  add(GEO.box, M(0x8a6a4a), 0, .45, .55, 2.9, .9, .5);              // 櫃台
  add(GEO.box, M(col), 0, .93, .55, 3.0, .08, .58);                  // 檯面
  add(GEO.box, M(0x5b6068), 0, .9, -.75, 2.9, 1.8, .2);               // 背板
  for (const y of [.75, 1.25]) add(GEO.box, M(0xc8b08a), 0, y, -.55, 2.7, .06, .3); // 貨架
  for (const [x, z] of [[-1.4, .75], [1.4, .75], [-1.4, -.8], [1.4, -.8]]) add(GEO.box, MAT.dark, x, 1.15, z, .1, 2.3, .1);
  // 貨架上的小貨物
  for (let k = 0; k < 6; k++) add(GEO.box, M([0xf4c430, 0x2ec4d6, 0xe0474c, 0x7bd88f, 0xffffff, col][k]), -1.1 + k * .44, k % 2 ? 1.36 : .86, -.55, .22, .2, .2);
  // 條紋遮陽棚
  const c = document.createElement('canvas'); c.width = 128; c.height = 16; const x2 = c.getContext('2d');
  for (let k = 0; k < 8; k++) { x2.fillStyle = k % 2 ? '#ffffff' : hex(col); x2.fillRect(k * 16, 0, 16, 16); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.9), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
  aw.position.set(0, 2.25, .05); aw.rotation.x = -1.25; aw.castShadow = true; inner.add(aw);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .55), new THREE.MeshBasicMaterial({ map: labelTex(m.title.length > 7 ? m.title.slice(0, 7) : m.title, '#24282f', '#fff', hex(col)) }));
  sign.position.set(0, 2.65, .95); sign.rotation.x = -.2; inner.add(sign);
  // 背面也掛一塊招牌（從另一側看也認得出是誰的攤位）
  const back = sign.clone(); back.position.set(0, 1.55, -.87); back.rotation.set(0, Math.PI, 0); inner.add(back);
  const [sx, sz] = m.stall;
  g.position.set(sx + 1.5, 0, sz + 1);
  if (m.face === 'n') g.rotation.y = Math.PI;
  return g;
}

// 背景的羅德島本艦（簡化剪影）
function makeLandship() {
  const g = new THREE.Group();
  const hull = M(0x3b4049, { flatShading: true }), white = M(0xd9dbde), glow = new THREE.MeshBasicMaterial({ color: 0x7fe3f0 });
  const add = (geo, mat, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m; };
  add(GEO.box, hull, 0, 6, 0, 120, 12, 26);
  add(GEO.box, hull, -8, 15, 0, 70, 8, 20);
  add(GEO.box, white, -14, 21, 0, 34, 5, 14);
  add(GEO.box, hull, 30, 21, 0, 10, 18, 10);
  add(GEO.box, white, 30, 31, 0, 6, 4, 6);
  add(GEO.box, white, 0, 12.5, 13.2, 118, 1.2, .5);
  for (let k = 0; k < 14; k++) add(GEO.box, glow, -52 + k * 8, 8, 13.3, 3, .6, .3);
  // 履帶
  for (let k = 0; k < 6; k++) add(new THREE.CylinderGeometry(4, 4, 28, 12).rotateX(Math.PI / 2), M(0x23262b), -50 + k * 20, 1, 0, 1, 1, 1);
  g.position.set(W / 2 + 6, 0, -70);
  return g;
}

// 作物模型：stage 0 種下、1 發芽、2 生長、3 成熟
const cropGeo = { sphere: new THREE.SphereGeometry(.12, 8, 6), leaf: new THREE.ConeGeometry(.07, .3, 4), stem: new THREE.CylinderGeometry(.02, .03, .5, 5).translate(0, .25, 0), cap: new THREE.SphereGeometry(.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2) };
const cropMats = new Map();
const cmat = c => { if (!cropMats.has(c)) cropMats.set(c, M(c, { flatShading: true })); return cropMats.get(c); };
export function makeCrop(id, stage) {
  const c = CROPS[id], g = new THREE.Group();
  if (stage === 0) {
    for (const [dx, dz] of [[-.12, -.08], [.1, .06], [0, .14]]) { const s = new THREE.Mesh(cropGeo.sphere, cmat(0x6b4a2e)); s.scale.setScalar(.35); s.position.set(dx, .08, dz); g.add(s); }
    return g;
  }
  const big = stage === 1 ? .5 : stage === 2 ? .85 : 1;
  if (c.shape === 'mush') {
    const n = stage === 1 ? 1 : 3;
    for (let k = 0; k < n; k++) {
      const a = k * 2.1, r = n > 1 ? .14 : 0;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .22 * big, 6).translate(0, .11 * big, 0), cmat(c.leaf)); stem.position.set(Math.cos(a) * r, .05, Math.sin(a) * r); g.add(stem);
      const cap = new THREE.Mesh(cropGeo.cap, cmat(stage === 3 ? c.fruit : 0xc9a27a)); cap.scale.setScalar(big * (k ? .7 : 1)); cap.position.set(Math.cos(a) * r, .05 + .22 * big, Math.sin(a) * r); g.add(cap);
    }
    return g;
  }
  if (c.shape === 'grain') {
    const n = stage === 1 ? 4 : 9;
    for (let k = 0; k < n; k++) {
      const a = k * 2.4, r = .05 + (k % 3) * .06, hgt = (.35 + (k % 2) * .1) * big;
      const st = new THREE.Mesh(new THREE.CylinderGeometry(.012, .018, hgt, 4).translate(0, hgt / 2, 0), cmat(stage === 3 ? 0xc8a850 : c.leaf)); st.position.set(Math.cos(a) * r, .04, Math.sin(a) * r); st.rotation.z = Math.cos(a) * .15; g.add(st);
      if (stage >= 2) { const ear = new THREE.Mesh(cropGeo.leaf, cmat(stage === 3 ? c.fruit : 0xb8c86a)); ear.scale.set(.7, .6, .7); ear.position.set(Math.cos(a) * r, .04 + hgt + .05, Math.sin(a) * r); g.add(ear); }
    }
    g.traverse(m => { if (m.isMesh) m.castShadow = true; });
    return g;
  }
  const leaves = c.shape === 'bush' ? 7 : 5;
  for (let k = 0; k < leaves; k++) {
    const l = new THREE.Mesh(cropGeo.leaf, cmat(c.leaf));
    const a = k / leaves * Math.PI * 2;
    l.scale.set(big, big * (c.shape === 'bush' ? 1.4 : 1.1), big);
    l.position.set(Math.cos(a) * .1 * big, .17 * big + .04, Math.sin(a) * .1 * big);
    l.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5);
    g.add(l);
  }
  if (c.shape === 'bush' && stage >= 2) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.26 * big, 0), cmat(c.leaf)); b.position.y = .32 * big; g.add(b); }
  if (stage === 3) {
    if (c.shape === 'root') { const r = new THREE.Mesh(cropGeo.sphere, cmat(c.fruit)); r.scale.set(1.3, 1, 1.3); r.position.y = .08; g.add(r); }
    else if (c.shape === 'flower') {
      const stem = new THREE.Mesh(cropGeo.stem, cmat(c.leaf)); stem.position.y = .05; g.add(stem);
      for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(cropGeo.sphere, cmat(c.fruit)); const a = k / 5 * Math.PI * 2; p.scale.set(.8, .4, .8); p.position.set(Math.cos(a) * .1, .56, Math.sin(a) * .1); g.add(p); }
      const ctr = new THREE.Mesh(cropGeo.sphere, cmat(0xffe066)); ctr.scale.setScalar(.5); ctr.position.y = .58; g.add(ctr);
    } else {
      const n = c.shape === 'bush' ? 5 : 3;
      for (let k = 0; k < n; k++) { const f = new THREE.Mesh(cropGeo.sphere, cmat(c.fruit)); const a = k / n * Math.PI * 2 + .4; f.scale.setScalar(c.shape === 'bush' ? .65 : .9); f.position.set(Math.cos(a) * .16, .3 + (k % 2) * .12, Math.sin(a) * .16); g.add(f); }
    }
  }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return g;
}

export function makeRock(o) {
  const r = ROCKS[o.kind], g = new THREE.Group();
  const s = r.small ? .55 : 1;
  const body = new THREE.Mesh(GEO.rock, M(r.body, { flatShading: true }));
  body.scale.set(1.15 * s, .85 * s, 1 * s); body.position.y = .24 * s; body.rotation.y = o.rot || 0; body.castShadow = body.receiveShadow = true; g.add(body);
  const cm = new THREE.MeshLambertMaterial({ color: r.crystal, emissive: r.crystal, emissiveIntensity: .35, flatShading: true });
  const n = r.small ? 1 : 3;
  for (let k = 0; k < n; k++) {
    const c = new THREE.Mesh(GEO.crystal, cm); const a = (o.rot || 0) + k * 2.1;
    c.scale.set(.8 * s, (1.6 + k * .4) * s, .8 * s); c.position.set(Math.cos(a) * .18 * s, .45 * s, Math.sin(a) * .18 * s); c.rotation.set(Math.cos(a) * .4, a, Math.sin(a) * .4); c.castShadow = true; g.add(c);
  }
  g.position.set(o.x + .5, 0, o.z + .5);
  return g;
}

// 可放置物：灌溉裝置與家具。glow＝夜間發光材質（交給主程式調亮度）
export function makePlaced(id, x, z) {
  if (id === 'sprinkler') return makeSprinkler(x, z);
  const g = new THREE.Group(), add = (geo, mat, px, py, pz, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
  const glowMat = c => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .3 });
  if (id === 'd_bench') {
    add(GEO.box, M(0xa77b52), 0, .4, 0, .95, .08, .42);
    add(GEO.box, M(0xa77b52), 0, .7, -.18, .95, .3, .06);
    for (const dx of [-.38, .38]) add(GEO.box, MAT.dark, dx, .2, 0, .08, .4, .38);
  } else if (id === 'd_pot') {
    add(new THREE.CylinderGeometry(.22, .16, .34, 10), M(0xc06a3a), 0, .17, 0);
    add(new THREE.IcosahedronGeometry(.32, 0), M(0x5aa860, { flatShading: true }), 0, .58, 0);
    add(new THREE.IcosahedronGeometry(.2, 0), M(0x6fc070, { flatShading: true }), .12, .82, .05);
  } else if (id === 'd_planter') {
    add(GEO.box, M(0x8a6240), 0, .18, 0, .9, .36, .55);
    add(GEO.box, M(0x4f321f), 0, .37, 0, .82, .04, .47);
    const cols = [0xf7a8c6, 0xffe066, 0xf27c5c, 0xb48cf0, 0xffffff];
    for (let k = 0; k < 8; k++) { add(GEO.crystal, M(0x5aa860), -.33 + (k % 4) * .22, .48, k < 4 ? -.1 : .12, .5, 1, .5); add(new THREE.SphereGeometry(.07, 6, 4), M(cols[k % 5]), -.33 + (k % 4) * .22, .62, k < 4 ? -.1 : .12); }
  } else if (id === 'd_tree') {
    add(new THREE.CylinderGeometry(.24, .2, .26, 8), M(0x9aa1aa), 0, .13, 0);
    add(new THREE.CylinderGeometry(.06, .08, .8, 6), MAT.trunk, 0, .6, 0);
    add(new THREE.SphereGeometry(.42, 10, 8), M(0x4f9a4a, { flatShading: true }), 0, 1.25, 0);
    add(new THREE.SphereGeometry(.28, 8, 6), M(0x5daa4e, { flatShading: true }), 0, 1.72, 0);
  } else if (id === 'd_pylon') {
    add(new THREE.CylinderGeometry(.28, .34, .25, 6), MAT.dark, 0, .12, 0);
    add(new THREE.CylinderGeometry(.08, .1, 1.1, 6), M(0xd9dbde), 0, .78, 0);
    const gm = glowMat(0x2ec4d6); g.userData.glow = gm;
    const core = add(new THREE.OctahedronGeometry(.24, 0), gm, 0, 1.55, 0, 1, 1.4, 1); core.userData.spin = true;
  } else if (id === 'd_bbq') {
    add(GEO.box, M(0x3a3f47), 0, .55, 0, .9, .28, .55);
    for (const [dx, dz] of [[-.36, -.2], [.36, -.2], [-.36, .2], [.36, .2]]) add(GEO.box, MAT.dark, dx, .22, dz, .06, .44, .06);
    const gm = glowMat(0xff7a2a); g.userData.glow = gm;
    add(GEO.box, gm, 0, .71, 0, .8, .05, .45);
    add(new THREE.CylinderGeometry(.05, .05, .6, 6), M(0x8a8f98), .3, 1.0, -.2);
  } else if (id === 'd_lamp') {
    add(new THREE.CylinderGeometry(.16, .2, .14, 8), MAT.dark, 0, .07, 0);
    add(new THREE.CylinderGeometry(.04, .05, 1.5, 6), MAT.dark, 0, .82, 0);
    const gm = glowMat(0xffc860); g.userData.glow = gm;
    add(new THREE.OctahedronGeometry(.18, 0), gm, 0, 1.68, 0, 1, 1.3, 1);
  } else if (id === 'd_flowerbed' || id === 'd_greenbox') {
    add(GEO.box, M(id === 'd_flowerbed' ? 0x6b7078 : 0x8a6240), 0, .16, 0, .92, .32, .62);
    add(GEO.box, M(0x4f321f), 0, .33, 0, .84, .04, .54);
    for (let k = 0; k < 10; k++) {
      const px = -.34 + (k % 5) * .17, pz = k < 5 ? -.12 : .12;
      add(GEO.crystal, M(0x4f9a4a), px, .45, pz, .55, 1.1, .55);
      if (id === 'd_flowerbed') add(new THREE.SphereGeometry(.06, 6, 4), M(k % 3 ? 0x6a9ae8 : 0xcfe0ff), px, .6, pz);
    }
  } else if (id === 'd_foliage') {
    add(new THREE.CylinderGeometry(.2, .15, .3, 8), M(0xe9e2d4), 0, .15, 0);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const l = add(new THREE.SphereGeometry(.2, 6, 4), M(0x3f8e4e, { flatShading: true }), Math.cos(a) * .16, .5 + (k % 2) * .12, Math.sin(a) * .16, 1, .35, .6); l.rotation.y = -a; }
  } else if (id === 'd_trophy') {
    add(GEO.box, M(0x2b2f36), 0, .25, 0, .4, .5, .4);
    const gold = new THREE.MeshLambertMaterial({ color: 0xf4c430, emissive: 0x6a4a10, emissiveIntensity: .4 });
    add(new THREE.CylinderGeometry(.05, .08, .25, 8), gold, 0, .62, 0);
    add(new THREE.CylinderGeometry(.2, .08, .3, 10), gold, 0, .88, 0);
    for (const dx of [-.22, .22]) add(new THREE.TorusGeometry(.07, .02, 4, 8), gold, dx, .9, 0);
  } else if (id === 'd_vending') {
    add(GEO.box, M(0xe0474c), 0, .8, 0, .8, 1.6, .6);
    const gm = glowMat(0xcfefff); g.userData.glow = gm;
    add(GEO.box, gm, -.08, .95, .31, .5, .9, .02);
    for (let k = 0; k < 6; k++) add(GEO.box, M([0x2ec4d6, 0xf4c430, 0x7bd88f][k % 3]), -.22 + (k % 3) * .14, .7 + Math.floor(k / 3) * .4, .33, .08, .14, .02);
    add(GEO.box, MAT.dark, .28, .55, .31, .12, .5, .02);
  } else if (id === 'd_woodpile') {
    for (let k = 0; k < 6; k++) { const r = k < 3 ? 0 : 1; const l = add(new THREE.CylinderGeometry(.1, .1, .8, 7), MAT.trunk, -.22 + (k % 3) * .22 + r * .11, .1 + r * .18, 0); l.rotation.z = Math.PI / 2; }
  } else if (id.startsWith('d_paint')) {
    // 畫架＋畫布
    for (const dx of [-.25, .25]) { const l = add(GEO.box, MAT.trunk, dx, .65, .05, .05, 1.3, .05); l.rotation.x = -.12; }
    const bk = add(GEO.box, MAT.trunk, 0, .6, -.2, .05, 1.2, .05); bk.rotation.x = .3;
    add(GEO.box, M(0xf2efe6), 0, 1.0, .02, .78, .58, .04);
    const art = ITEMS[id]?.art || 0x3b6f5a;
    add(GEO.box, M(art), 0, 1.0, .05, .66, .46, .01);
    add(GEO.box, M(0xffffff), -.12, 1.06, .06, .3, .1, .01);
    add(GEO.box, MAT.trunk, 0, .68, .08, .8, .05, .1);
  } else if (id === 'sprinkler2') {
    add(GEO.box, M(0x4d5560), 0, .12, 0, .6, .24, .6);
    add(new THREE.CylinderGeometry(.05, .05, .5, 6), M(0xb8c2cc), 0, .5, 0);
    const gm = glowMat(0x2ec4d6); g.userData.glow = gm;
    const core = add(new THREE.OctahedronGeometry(.16, 0), gm, 0, .82, 0); core.userData.spin = true;
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; const arm = add(GEO.box, M(0xb8c2cc), Math.cos(a) * .2, .7, Math.sin(a) * .2, .4, .04, .04); arm.rotation.y = -a; }
  } else if (id === 'd_fountain') {
    add(new THREE.CylinderGeometry(.46, .5, .3, 14), MAT.stone, 0, .15, 0);
    add(new THREE.CylinderGeometry(.4, .4, .04, 14), MAT.water, 0, .3, 0);
    add(new THREE.CylinderGeometry(.08, .1, .55, 8), MAT.stone, 0, .55, 0);
    add(new THREE.SphereGeometry(.14, 10, 6), MAT.water, 0, .88, 0);
  }
  g.position.set(x + .5, 0, z + .5);
  return g;
}

// 野外的蟲：源石蟲造型（橢圓身體＋背上晶體），會飛的加一對翅膀
const bugGeo = { body: new THREE.SphereGeometry(.13, 10, 7), crys: new THREE.OctahedronGeometry(.07, 0), wing: new THREE.PlaneGeometry(.22, .12) };
export function makeBug(def) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const body = new THREE.Mesh(bugGeo.body, M(def.col[0], { flatShading: true })); body.scale.set(1.25, .7, .9); body.position.y = .09; body.castShadow = true; inner.add(body);
  const cm = new THREE.MeshLambertMaterial({ color: def.col[1], emissive: def.col[1], emissiveIntensity: def.night ? .9 : .35, flatShading: true });
  for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(bugGeo.crys, cm); c.position.set(-.06 + k * .06, .17 + (k === 1 ? .03 : 0), 0); c.scale.set(.8, 1.3, .8); inner.add(c); }
  const eye = new THREE.Mesh(new THREE.SphereGeometry(.025, 6, 4), MAT.dark); eye.position.set(.15, .12, 0); inner.add(eye);
  if (def.fly) {
    const wm = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .6, side: THREE.DoubleSide });
    for (const s of [-1, 1]) { const w = new THREE.Mesh(bugGeo.wing, wm); w.position.set(0, .2, s * .1); w.rotation.x = Math.PI / 2 + s * .4; w.userData.wing = s; inner.add(w); }
  }
  g.userData.inner = inner;
  return g;
}

export function makeSprinkler(x, z) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.2, .26, .2, 8), M(0x4d5560)); base.position.y = .1; g.add(base);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .35, 6), M(0xb8c2cc)); pipe.position.y = .37; g.add(pipe);
  const head = new THREE.Mesh(new THREE.OctahedronGeometry(.12, 0), new THREE.MeshLambertMaterial({ color: 0x2ec4d6, emissive: 0x2ec4d6, emissiveIntensity: .4 })); head.position.y = .58; g.add(head);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  g.position.set(x + .5, 0, z + .5);
  return g;
}
