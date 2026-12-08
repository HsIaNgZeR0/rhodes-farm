// 地圖配置與 3D 場景建構。1 格地磚＝1 單位；x 向東、z 向南，鏡頭從南方斜看。
// 畫風：卡通著色＋後製描邊（look.js），地面是一整張手繪感的貼圖，建築走羅德島本艦的工業風。
import * as THREE from '../vendor/three.module.min.js';
import { ROCKS, CROPS, MERCHANTS, ITEMS, FRUITS, NPCS, STATIONS } from './data.js';
import { toon, gradientMap, Batch, artColor, realMat } from './look.js';
import { makeCropMesh } from './crop-art.js';
import { flowerPetals, flowerStem, flowerCenter, grassTuft, leafyCrown, leafCardCrown, acCrown, leafTex, needleTex, pineTier, trunkGeo, rockGeo, crystalGeo } from './nature-art.js';
import { FRONTIER_W,FRONTIER_H,expandFrontier,isGreenBed } from './frontier-data.js';
import { expandExploration } from './expedition-data.js';
import { TOWN,inYard,inTown,configureTown,applyTownMap } from './town-data.js';

export const W = FRONTIER_W, H = FRONTIER_H;
const MAP_SIZE = { w: W, h: H };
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
  { id: 'house', label: '宿舍', x: 5, z: 2, w: 5, d: 4, h: 2.9, wall: 0xe8e4dc, roof: 0x3a3f4a, accent: 0xf0a23a, door: [7.5, 6.1], prompt: '回宿舍休息' },
  { id: 'craft', label: '製造站', x: 14, z: 2, w: 5, d: 4, h: 3.1, wall: 0xd4d8de, roof: 0x2b2f36, accent: 0xf4c430, door: [16.5, 6.1], prompt: '使用製造站' },
  { id: 'shop', label: '雜貨店', x: 30, z: 2, w: 6, d: 4, h: 2.7, wall: 0xf0efe9, roof: 0x24282f, accent: 0x2ec4d6, door: [33, 6.1], prompt: '逛雜貨店', awning: true },
  { id: 'clinic', label: '醫療部', x: 39, z: 2, w: 5, d: 4, h: 2.8, wall: 0xf6f6f4, roof: 0x2b2f36, accent: 0x3fb8c8, door: [41.5, 6.1], prompt: '查看醫療部' },
];
export const SPOTS = {
  bin: { x: 11, z: 5, prompt: '打開貿易站出貨箱' },
  board: { x: 34, z: 9, prompt: '查看委託板' },
  museum: { x: 38, z: 9, prompt: '參觀羅德島資料室（捐贈收藏）' },
};

// 先保存舊版生成配置，讓重排商圈不改動外圍天然資源的亂數順序。
const BASE_BUILDINGS=BUILDINGS.map(b=>({...b,door:[...b.door]}));
const BASE_SPOTS=Object.fromEntries(Object.entries(SPOTS).map(([id,p])=>[id,{...p}]));
const BASE_MERCHANTS=MERCHANTS.map(n=>({...n,m:{...n.m,stall:[...n.m.stall]}}));
configureTown(BUILDINGS,SPOTS,MERCHANTS,NPCS,STATIONS);
const globalBuildings=BUILDINGS,globalSpots=SPOTS,globalMerchants=MERCHANTS;

// 海岸線：越往西，海越靠南（西南角是森林）
export const isSea = (x, z) => z >= 53 + Math.max(0, 26 - x) * .5;
// 地區（捕蟲、釣魚、捕獵籠用）
export function regionOf(x, z) {
  if(inTown(x,z)||inYard(x,z))return 'grass';
  if(x>=98&&z>=3&&z<=28)return 'forest';
  if(x>=103&&z>=31&&z<=45)return 'sand';
  if (isSea(x, z) || (z >= 44 && x >= 26)) return 'beach';
  if (z >= 40 && x < 26) return 'forest';
  if (x >= 49 && z >= 14 && z <= 38) return 'sand';
  if (x >= 28 && x <= 46 && z >= 22 && z <= 38) return 'sand';
  return 'grass';
}

export function generate(seed = 20261205) {
  // 保留舊區域的亂數順序，避免擴建後樹木、礦石與舊存檔錯位。
  const W = 80, H = 64, BUILDINGS=BASE_BUILDINGS,SPOTS=BASE_SPOTS,MERCHANTS=BASE_MERCHANTS;
  const R = rng(seed);
  const tiles = Array.from({ length: MAP_SIZE.h }, () => new Uint8Array(MAP_SIZE.w));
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
  blockStatic.add(key(SPOTS.museum.x, SPOTS.museum.z));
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

  // ───── 場景裝飾（不可破壞，會擋路）─────
  const decos = [];
  const okAt = (x, z, floorOk) => x >= 0 && z >= 0 && x < W && z < H && !blockStatic.has(key(x, z)) && !objs.has(key(x, z)) && tiles[z][x] !== T.WATER && tiles[z][x] !== T.PATH && (floorOk || tiles[z][x] !== T.FLOOR);
  const deco = (type, x, z, r = 0, w = 1, d = 1, floorOk = false) => {
    for (let dz = 0; dz < d; dz++) for (let dx = 0; dx < w; dx++) if (!okAt(x + dx, z + dz, floorOk)) return false;
    for (let dz = 0; dz < d; dz++) for (let dx = 0; dx < w; dx++) blockStatic.add(key(x + dx, z + dz));
    decos.push({ type, x, z, r, w, d }); return true;
  };
  // 北側建築周邊
  deco('crates', 12, 4); deco('barrels', 10, 5); deco('bush', 4, 5);
  deco('container', 20, 4, 0, 2, 1); deco('barrels', 19, 2); deco('tower', 24, 2, 0, 2, 2);
  deco('crates', 28, 3); deco('bush', 29, 5); deco('bush', 36, 5); deco('crates', 37, 5);
  deco('container', 45, 3, 0, 2, 1); deco('bush', 44, 5); deco('tank', 38, 2);
  // 廣場
  for (const [x, z] of [[31, 12], [43, 12], [31, 17], [43, 17]]) deco('planter', x, z, 0, 1, 1, true);
  deco('flag', 29, 11, 0, 1, 1, true); deco('flag', 45, 11, 0, 1, 1, true); deco('flag', 29, 17, 0, 1, 1, true); deco('flag', 45, 17, 0, 1, 1, true);
  // 農田周邊
  deco('hay', 3, 11); deco('hay', 3, 12, 1.2); deco('signpost', 25, 5, 0); deco('tank', 2, 16); deco('compost', 3, 20);
  deco('bush', 12, 22); deco('signpost', 13, 22, 1.57); deco('bush', 24, 24);
  // 池塘
  deco('signpost', 17, 25, .4); deco('logseat', 4, 28, .3);
  // 舊礦場
  deco('drill', 30, 24, 0, 2, 2); deco('drill', 43, 35, 0, 2, 2); deco('cart', 36, 37); deco('crates', 45, 24); deco('signpost', 28, 21, 0); deco('barrels', 29, 37);
  // 東部礦區
  deco('drill', 54, 17, 0, 2, 2); deco('drill', 73, 34, 0, 2, 2); deco('container', 75, 17, 0, 2, 1); deco('cart', 66, 30); deco('barrels', 52, 36); deco('crates', 70, 16); deco('signpost', 59, 13, 0);
  // 市集
  for (const [x, z] of [[54, 3], [60, 4], [66, 3], [72, 4], [77, 3]]) deco('crates', x, z, 0, 1, 1, true);
  for (const [x, z] of [[67, 9], [72, 9], [77, 9]]) deco('table', x, z, 0, 1, 1, true);
  deco('flag', 47, 2, 0, 1, 1, true); deco('flag', 78, 2, 0, 1, 1, true);
  // 海灘
  deco('umbrella', 34, 48); deco('umbrella', 44, 49); deco('umbrella', 71, 48); deco('boat', 52, 50, .4); deco('lifeguard', 40, 46); deco('boat', 30, 51, -.6);
  deco('signpost', 62, 44, 0); deco('barrels', 57, 49); deco('crates', 63, 48);
  // 南方森林營地
  deco('tent', 16, 51, -.5); deco('tent', 9, 55, .8); deco('fire', 11, 51); deco('logseat', 10, 50, 0); deco('logseat', 12, 50, 1.6);
  deco('log', 5, 47, .5); deco('log', 21, 58, -.3); deco('stump', 18, 42); deco('stump', 7, 60); deco('signpost', 24, 46, 0);
  // 電線桿：沿著中央道路
  const poles = [];
  for (const z of [24, 30, 36, 42]) if (deco('pole', 28, z)) poles.push([28.5, z + .5]);
  // 草地上的大石頭與灌木
  const RD = rng(seed + 7);
  for (let i = 0, n = 0; i < 600 && n < 26; i++) {
    const x = 2 + Math.floor(RD() * (W - 4)), z = 2 + Math.floor(RD() * (H - 4));
    if (inFarm(x, z) || tiles[z][x] !== T.GRASS || Math.abs(x - 26.5) < 3) continue;
    if (deco(RD() < .5 ? 'boulder' : 'bush', x, z, RD() * 6)) n++;
  }
  // 池塘睡蓮（在水面上，不擋路）
  const lilies = [];
  for (let i = 0; i < 40; i++) { const x = 4 + Math.floor(RD() * 15), z = 27 + Math.floor(RD() * 10); if (tiles[z][x] === T.WATER && RD() < .6) lilies.push([x + RD(), z + RD(), RD() * 6]); }
  // 海上浮標
  const buoys = [[38, 58], [52, 60], [70, 57], [76, 61], [46, 62]];

  // 礦場岩石（舊礦場：基礎礦；東部礦區：較稀有）
  let n = 0;
  while (n < 40) {
    const x = 29 + Math.floor(R() * 17), z = 23 + Math.floor(R() * 15);
    if (!free(x, z) || tiles[z][x] !== T.SAND) continue;
    const r = R(), kind = r < .5 ? 'ori' : r < .76 ? 'big' : r < .9 ? 'iron' : 'mn';
    objs.set(key(x, z), { type: 'rock', kind, x, z, rot: R() * 6.28 }); n++;
  }
  n = 0;
  while (n < 60) {
    const x = 51 + Math.floor(R() * 27), z = 16 + Math.floor(R() * 21);
    if (!free(x, z) || tiles[z][x] !== T.SAND) continue;
    const r = R(), kind = r < .2 ? 'ori' : r < .36 ? 'big' : r < .56 ? 'iron' : r < .72 ? 'ketone' : r < .86 ? 'mn' : 'deep';
    objs.set(key(x, z), { type: 'rock', kind, x, z, rot: R() * 6.28 }); n++;
  }
  // 農田碎石
  n = 0;
  while (n < 14) {
    const x = FARM.x0 + Math.floor(R() * (FARM.x1 - FARM.x0 + 1)), z = FARM.z0 + Math.floor(R() * (FARM.z1 - FARM.z0 + 1));
    if (!free(x, z)) continue;
    objs.set(key(x, z), { type: 'rock', kind: 'pebble', x, z, rot: R() * 6.28 }); n++;
  }
  // 東側拓展區沿市集道路延伸，保留空間容納新增區域與玩家設施。
  for (let z=0;z<64;z++) for(let x=80;x<96;x++) {
    tiles[z][x]=z>=53?T.WATER:z>=46?T.SAND:T.GRASS;
    if(z<2 || x===95 && z<46) objs.set(key(x,z),{type:'tree',x,z,fixed:true,s:1,rot:0});
  }
  for(let z=6;z<=7;z++) for(let x=78;x<=94;x++) {
    tiles[z][x]=T.PATH;objs.delete(key(x,z));blockStatic.delete(key(x,z));
  }
  for(let z=8;z<=38;z++) for(let x=82;x<=83;x++)tiles[z][x]=T.PATH;
  for(let z=10;z<=36;z++) for(let x=84;x<=93;x++)tiles[z][x]=T.FLOOR;
  lamps.push([81,10],[81,22],[81,35]);
  const map={ tiles, objs, blockStatic, lamps, benches, decos, poles, lilies, buoys };
  expandExploration(map,T,key,rng);
  applyTownMap(map,T,key,globalBuildings,globalSpots,globalMerchants,{buildings:BASE_BUILDINGS,spots:BASE_SPOTS,merchants:BASE_MERCHANTS});
  expandFrontier(map,T,key,rng);
  return map;
}

// ───────────── 3D 建構 ─────────────
const M = (c, o = {}) => toon(c, o);
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  trunk: new THREE.CylinderGeometry(.11, .16, .8, 7).translate(0, .4, 0),
  crown: new THREE.SphereGeometry(.62, 12, 8),
  cone: new THREE.LatheGeometry([[0, -.6], [.50, -.58], [.62, -.49], [.45, -.25], [.30, .03], [.16, .32], [0, .6]].map(([x, y]) => new THREE.Vector2(x, y)), 12),
  rock: rockGeo(2, .9),
  crystal: new THREE.OctahedronGeometry(.16, 0),
  post: new THREE.BoxGeometry(.12, .62, .12).translate(0, .31, 0),
  rail: new THREE.BoxGeometry(1, .07, .06),
  cyl: new THREE.CylinderGeometry(.5, .5, 1, 16),
  cyl6: new THREE.CylinderGeometry(.5, .5, 1, 8),
  sphere: new THREE.SphereGeometry(.5, 16, 12),
  ball: leafyCrown(.36, 3).scale(1.1, 1.1, 1.1),
  coneS: new THREE.ConeGeometry(.5, 1, 10),
  smooth: new THREE.SphereGeometry(.5, 18, 14),
  // 倒角方塊：讓擺設、設施不再是銳利的紙盒邊
  rbox: (() => { const g = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4), p = g.attributes.position, v = new THREE.Vector3(), r = .12; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const c = new THREE.Vector3(Math.max(-.5 + r, Math.min(.5 - r, v.x)), Math.max(-.5 + r, Math.min(.5 - r, v.y)), Math.max(-.5 + r, Math.min(.5 - r, v.z))); const d = v.clone().sub(c); if (d.length() > 1e-5) v.copy(c.add(d.normalize().multiplyScalar(r))); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; })(),
};
const vcMats = new Map();
const vcMat = c => { if (!vcMats.has(c)) vcMats.set(c, realMat({ color: artColor(c), gradientMap, vertexColors: true })); return vcMats.get(c); };
const MAT = {
  trunk: M(0x7a5236), fence: M(0xd2b88e), window: realMat({ color: 0x8fc8e0, emissive: 0xffd27a, emissiveIntensity: 0, gradientMap }),
  dark: M(0x5a4636), stone: M(0xc4c0b8), water: realMat({ color: 0x3fc0dc, transparent: true, opacity: .8, shininess: 90, specular: 0x666666 }),
};
export const windowMat = MAT.window;
const glowMat = c => realMat({ color: c, emissive: c, emissiveIntensity: .3, gradientMap });

// 地面配色
const PAL = {
  // 比照基建／生息演算的平塗地面：明亮乾淨的草綠、暖米色道路
  grass: [0.42, 0.66, 0.30], grassFarm: [0.48, 0.69, 0.33], grassForest: [0.33, 0.55, 0.27],
  path: [0.86, 0.77, 0.60], sand: [0.90, 0.82, 0.64], quarry: [0.74, 0.67, 0.56], floor: [0.80, 0.82, 0.81], shore: [0.56, 0.70, 0.60],
};
export const tileTop = t => t === T.WATER ? -.45 : t === T.PATH ? -.02 : t === T.FLOOR ? .04 : 0;

// 一整張手繪感的地面貼圖：每格 24px，區域之間柔和過渡，再疊上草葉、碎石、鋪面
function paintGround(map) {
  const S = 24, cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
  const g = cv.getContext('2d'), R = rng(99);
  const rgb = (c, v = 0) => `rgb(${Math.round(Math.min(1, c[0] + v) * 255)},${Math.round(Math.min(1, c[1] + v) * 255)},${Math.round(Math.min(1, c[2] + v) * 255)})`;
  const base = (t, x, z) => {
    if (t === T.GRASS) return inFarm(x, z) ? PAL.grassFarm : regionOf(x, z) === 'forest' ? PAL.grassForest : PAL.grass;
    if (t === T.PATH) return PAL.path;
    if (t === T.SAND) return regionOf(x, z) === 'sand' ? PAL.quarry : PAL.sand;
    if (t === T.WATER) return PAL.shore;
    return PAL.floor;
  };
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { g.fillStyle = rgb(base(map.tiles[z][x], x, z), (R() - .5) * .03); g.fillRect(x * S, z * S, S, S); }
  // 柔化區域邊界
  try { g.filter = 'blur(6px)'; g.drawImage(cv, 0, 0); g.filter = 'none'; } catch (e) { }
  // 草地的深淺色塊
  for (let i = 0; i < 900; i++) {
    const x = R() * W, z = R() * H, t = map.tiles[Math.floor(z)][Math.floor(x)];
    if (t !== T.GRASS) continue;
    const r = (1 + R() * 3) * S, gr = g.createRadialGradient(x * S, z * S, 0, x * S, z * S, r);
    const lighter = R() < .5;
    gr.addColorStop(0, lighter ? 'rgba(220,229,184,.16)' : 'rgba(57,86,74,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x * S - r, z * S - r, r * 2, r * 2);
  }
  // 草葉筆觸
  g.lineCap = 'round';
  // 筆觸減量：小人是平塗上色，地面細節太密會顯得像寫實貼圖
  for (let i = 0; i < 7000; i++) {
    const x = R() * W, z = R() * H, t = map.tiles[Math.floor(z)][Math.floor(x)];
    if (t !== T.GRASS) continue;
    g.strokeStyle = R() < .5 ? 'rgba(60,112,70,.32)' : 'rgba(214,236,160,.3)'; g.lineWidth = 1.4;
    const px = x * S, pz = z * S, a = -1.2 + R() * .5;
    g.beginPath(); g.moveTo(px, pz); g.lineTo(px + Math.cos(a) * 3.5, pz + Math.sin(a) * 4); g.stroke();
  }
  // 沙地、道路的碎石點
  for (let i = 0; i < 4500; i++) {
    const x = R() * W, z = R() * H, t = map.tiles[Math.floor(z)][Math.floor(x)];
    if (t !== T.SAND && t !== T.PATH) continue;
    g.fillStyle = R() < .5 ? 'rgba(120,95,70,.35)' : 'rgba(255,245,220,.4)';
    g.beginPath(); g.arc(x * S, z * S, .6 + R() * 1.4, 0, 6.3); g.fill();
  }
  // 道路邊緣的深色描線（只畫在與草地相鄰的邊）
  g.strokeStyle = 'rgba(70,55,45,.55)'; g.lineWidth = 2;
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    if (map.tiles[z][x] !== T.PATH) continue;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const t = map.tiles[z + dz]?.[x + dx]; if (t !== T.GRASS) continue;
      g.beginPath();
      if (dx) { const ex = (x + (dx > 0 ? 1 : 0)) * S; g.moveTo(ex, z * S); g.lineTo(ex, z * S + S); }
      else { const ez = (z + (dz > 0 ? 1 : 0)) * S; g.moveTo(x * S, ez); g.lineTo(x * S + S, ez); }
      g.stroke();
    }
  }
  // 廣場、市集、棧橋的鋪面（清楚的磚縫）
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    if (map.tiles[z][x] !== T.FLOOR) continue;
    const pier = x >= 60 && x <= 61 && z >= 50;
    g.fillStyle = pier ? '#a0784f' : (x + z) % 2 ? '#d8d6d0' : '#cfcdc6'; g.fillRect(x * S, z * S, S, S);
    g.strokeStyle = pier ? 'rgba(60,40,20,.5)' : 'rgba(120,118,110,.55)'; g.lineWidth = 1;
    if (pier) { for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x * S, z * S + k * 4); g.lineTo(x * S + S, z * S + k * 4); g.stroke(); } }
    else { g.strokeRect(x * S + .5, z * S + .5, S - 1, S - 1); g.beginPath(); g.moveTo(x * S + 8, z * S); g.lineTo(x * S + 8, z * S + 8); g.stroke(); }
  }
  // 水邊的淺色浪花帶（從透明水面看得到）
  g.fillStyle = 'rgba(220,245,240,.55)';
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    if (map.tiles[z][x] !== T.WATER) continue;
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => { const t = map.tiles[z + dz]?.[x + dx]; return t != null && t !== T.WATER; });
    if (near) g.fillRect(x * S + 2, z * S + 2, S - 4, S - 4);
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// 草叢、小花的貼圖（交叉面片）
function tuftTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  if (kind === 'grass') {
    for (let i = 0; i < 9; i++) { const x = 10 + i * 5 + Math.random() * 3, h = 30 + Math.random() * 26; g.fillStyle = i % 2 ? '#5fa84a' : '#79c05a'; g.beginPath(); g.moveTo(x - 3, 64); g.quadraticCurveTo(x - 1, 64 - h * .6, x + (Math.random() - .5) * 10, 64 - h); g.quadraticCurveTo(x + 1, 64 - h * .5, x + 3, 64); g.fill(); }
  } else {
    for (let i = 0; i < 5; i++) { const x = 12 + i * 10; g.strokeStyle = '#4f9a40'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 2, 34 + (i % 2) * 8); g.stroke(); }
    for (let i = 0; i < 5; i++) { const x = 14 + i * 10, y = 32 + (i % 2) * 8; g.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; g.beginPath(); g.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.2, 0, 6.3); g.fill(); } g.fillStyle = '#fff2a0'; g.beginPath(); g.arc(x, y, 2.4, 0, 6.3); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function crossGeo(w, h) {
  const a = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), b = a.clone().rotateY(Math.PI / 2);
  const pos = [...a.attributes.position.array, ...b.attributes.position.array], uv = [...a.attributes.uv.array, ...b.attributes.uv.array];
  // 正反兩面各一份（反面繞序相反），法線都朝上，避免雙面材質把背面法線翻到地下而變黑
  const fwd = [...a.index.array, ...[...b.index.array].map(i => i + 4)], rev = [];
  for (let i = 0; i < fwd.length; i += 3) rev.push(fwd[i], fwd[i + 2], fwd[i + 1]);
  const idx = [...fwd, ...rev];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); // 法線朝上：跟地面一樣受光
  geo.setIndex(idx); return geo;
}

export function buildScene(scene, map) {
  const R = rng(7);
  const root = new THREE.Group(); scene.add(root);
  // 地面：一整張貼圖的網格，水邊的頂點往下壓成自然的岸
  const gGeo = new THREE.PlaneGeometry(W, H, W, H).rotateX(-Math.PI / 2).translate(W / 2, 0, H / 2);
  const gp = gGeo.attributes.position;
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
    let wN = 0, fN = 0, tot = 0;
    for (const [dx, dz] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const t = map.tiles[j + dz]?.[i + dx]; if (t == null) continue; tot++; if (t === T.WATER) wN++; if (t === T.FLOOR) fN++; }
    const y = wN === tot && tot ? -.6 : wN ? -.24 : fN === tot && tot ? .04 : 0;
    gp.setY(j * (W + 1) + i, y);
  }
  gGeo.computeVertexNormals();
  const ground = new THREE.Mesh(gGeo, realMat({ map: paintGround(map), gradientMap }));
  ground.receiveShadow = true; root.add(ground);
  // 寫實細節：每兩格重複一次的細草／土粒紋理，乘在整張地面貼圖上
  const detail = (() => { const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), R2 = rng(77); c.fillStyle = '#c8c8c8'; c.fillRect(0, 0, S, S);
    for (let i = 0; i < 14; i++) { const x = R2() * S, y = R2() * S, r = 30 + R2() * 60, gr = c.createRadialGradient(x, y, 0, x, y, r), v = R2() < .5 ? 150 : 225; gr.addColorStop(0, `rgba(${v},${v},${v},.5)`); gr.addColorStop(1, 'rgba(200,200,200,0)'); c.fillStyle = gr; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); }
    for (let i = 0; i < 3200; i++) { const x = R2() * S, y = R2() * S, v = 70 + Math.floor(R2() * 185), a = -1.9 + R2() * .7, l = 3 + R2() * 7; c.strokeStyle = `rgba(${v},${v},${v},.6)`; c.lineWidth = 1.6 + R2() * 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    for (let i = 0; i < 500; i++) { const v = R2() < .5 ? 90 : 235; c.fillStyle = `rgba(${v},${v},${v},.25)`; c.beginPath(); c.arc(R2() * S, R2() * S, .5 + R2() * 1.6, 0, 6.3); c.fill(); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })();
  ground.material.onBeforeCompile = sh => {
    sh.uniforms.detailMap = { value: detail }; sh.uniforms.detailRep = { value: new THREE.Vector2(W / 3, H / 3) };
    sh.fragmentShader = 'uniform sampler2D detailMap; uniform vec2 detailRep;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= texture2D(detailMap, vMapUv * detailRep).rgb * 1.27;');
  };
  // 遠處地面（北半）與大海（南半）
  const farMat = M(0x78b456);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(700, 360), farMat);
  far.rotation.x = -Math.PI / 2; far.position.set(W / 2, -.03, -180); far.receiveShadow = true; root.add(far);
  const farL = new THREE.Mesh(new THREE.PlaneGeometry(300, 30), farMat);
  farL.rotation.x = -Math.PI / 2; farL.position.set(-150, -.03, 65); root.add(farL);
  for (const [x, w] of [[-150, 300], [W + 150, 300]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, x > W ? 56 : 70), farMat); s.rotation.x = -Math.PI / 2; s.position.set(x, -.03, x > W ? 25 : 32); root.add(s); }
  // 池塘水面
  // 水面：手繪波光條紋貼圖，主迴圈緩慢平移（world.waterTex）
  const ripple = (() => { const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), R2 = rng(5); c.fillStyle = '#cfd6da'; c.fillRect(0, 0, S, S); c.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const x = R2() * S, y = R2() * S, w = 14 + R2() * 36; c.strokeStyle = `rgba(255,255,255,${.35 + R2() * .5})`; c.lineWidth = 1.5 + R2() * 2.2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3 - R2() * 3, x + w, y); c.stroke(); for (const dx of [-S, S]) { c.beginPath(); c.moveTo(x + dx, y); c.quadraticCurveTo(x + dx + w / 2, y - 3, x + dx + w, y); c.stroke(); } }
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(150,170,180,.25)'; c.beginPath(); c.ellipse(R2() * S, R2() * S, 10 + R2() * 20, 3 + R2() * 4, 0, 0, 6.3); c.fill(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const pondTex = ripple.clone(); pondTex.repeat.set(5, 4); pondTex.needsUpdate = true;
  MAT.water.map = pondTex; MAT.water.color.setHex(0x4cc0e4); MAT.water.opacity = .82; MAT.water.needsUpdate = true;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(20, 16, 20, 16), MAT.water);
  water.rotation.x = -Math.PI / 2; water.position.set(11, -.16, 31.5); root.add(water);
  const seaTex = ripple.clone(); seaTex.repeat.set(120, 55); seaTex.needsUpdate = true;
  const seaMat = realMat({ color: 0x3cbade, map: seaTex, transparent: true, opacity: .97, shininess: 90, specular: 0x555555 });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 320), seaMat);
  sea.rotation.x = -Math.PI / 2; sea.position.set(W / 2, -.16, 50 + 160); root.add(sea);

  // 耕地
  // 耕地：微隆起的畦面＋三道犁溝、土粒貼圖（星露谷的翻土質感）
  const soilGeo = new THREE.PlaneGeometry(1, 1, 16, 18).rotateX(-Math.PI / 2);
  { const p = soilGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.min(1, (.49 - Math.abs(x)) / .07, (.49 - Math.abs(z)) / .07), ed = e * e * (3 - 2 * e); p.setY(i, .012 + ed * (.05 + .022 * Math.cos(z / .98 * Math.PI * 6))); } soilGeo.computeVertexNormals(); }
  const soilTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), R2 = rng(31); g.fillStyle = '#e6e0da'; g.fillRect(0, 0, 64, 64); for (const v of [0, 21.3, 42.7, 64]) { const gr = g.createLinearGradient(0, v - 6, 0, v + 6); gr.addColorStop(0, 'rgba(60,40,28,0)'); gr.addColorStop(.5, 'rgba(60,40,28,.38)'); gr.addColorStop(1, 'rgba(60,40,28,0)'); g.fillStyle = gr; g.fillRect(0, v - 6, 64, 12); } for (let i = 0; i < 260; i++) { const v = R2(); g.fillStyle = v < .5 ? `rgba(70,50,35,${.18 + R2() * .2})` : `rgba(255,245,230,${.25 + R2() * .25})`; g.beginPath(); g.ellipse(R2() * 64, R2() * 64, .6 + R2() * 1.8, .5 + R2() * 1.2, R2() * 3, 0, 6.3); g.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const soil = new THREE.InstancedMesh(soilGeo, realMat({ color: 0xffffff, map: soilTex, gradientMap }), 600);
  soil.count = 0; soil.receiveShadow = true; soil.frustumCulled = false; root.add(soil);
  soil.setColorAt(0, new THREE.Color(0x8b5a3a)); // 先建立 instanceColor，讓著色器編譯時就帶顏色

  // 樹木依 12×12 區域合批，畫面外區塊可剔除；松樹不再占用闊葉樹的空白實例。
  const trees = [...map.objs.values()].filter(o => o.type === 'tree');
  // 樹冠用凹凸葉團、松樹用鋸齒裙層、樹幹有根部外擴；頂點色做底暗頂亮的遮蔽感
  const crownMat = realMat({ color: 0xffffff, gradientMap, vertexColors: true });
  const trunkMat = realMat({ color: artColor(0x7a5236), gradientMap, vertexColors: true });
  // 動森風：圓滾平滑的樹冠團、層層圓錐的杉樹，不用葉片貼圖
  const NG = { crown: acCrown(.62, 1), top: acCrown(.5, 7, 2), side: acCrown(.5, 13, 2), pine: pineTier(0), trunk: trunkGeo() };
  const pineMat = crownMat;
  const leafMat = crownMat;
  const chunks = new Map(), treeLayers = [], cc = new THREE.Color();
  for (const o of trees) {
    const tile = key(Math.floor(o.x / 12), Math.floor(o.z / 12));
    if (!chunks.has(tile)) chunks.set(tile, { x: Math.floor(o.x / 12) * 12, z: Math.floor(o.z / 12) * 12, members: [] });
    chunks.get(tile).members.push(o);
  }
  for (const chunk of chunks.values()) {
    const leaves = chunk.members.filter(o => !o.pine), pines = chunk.members.filter(o => o.pine);
    const layer = (name, geo, mat, count) => {
      if (!count) return null;
      const mesh = new THREE.InstancedMesh(geo, mat, count); mesh.name = name;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(chunk.x + 6, 2, chunk.z + 6), 12);
      mesh.userData.treeTiles = chunk.members.map(o => key(o.x, o.z));
      treeLayers.push(mesh); root.add(mesh); return mesh;
    };
    chunk.trunk = layer('樹幹', NG.trunk, trunkMat, chunk.members.length);
    chunk.crown = layer('樹冠', NG.crown, leafMat, leaves.length);
    chunk.top = layer('樹冠上層', NG.top, leafMat, leaves.length);
    chunk.side = layer('樹冠側層', NG.side, leafMat, leaves.length);
    chunk.pine = layer('松樹冠', NG.pine, pineMat, pines.length * 3);
    chunk.members.forEach((o, i) => { o.ti = i; o.chunk = chunk; o.v = R(); });
    leaves.forEach((o, i) => o.li = i); pines.forEach((o, i) => o.li = i);
  }
  const paintTrees = season => {
    for (const o of trees) {
      const { crown, top, side, pine } = o.chunk, n = o.li, v = o.v;
      if (o.pine) {
        for (let k = 0; k < 3; k++) pine.setColorAt(n * 3 + k, season === 3 && k === 2 ? cc.setHSL(.6,.2,.92) : cc.setHSL(.38+v*.04,season===3?.28:.5,.34+k*.06+v*.04));
      } else {
        if (season === 2) { crown.setColorAt(n,cc.setHSL(.02+v*.1,.7,.45+v*.06)); top.setColorAt(n,cc.setHSL(.05+v*.08,.75,.55)); }
        else if (season === 3) { crown.setColorAt(n,cc.setHSL(.3,.12,.62+v*.05)); top.setColorAt(n,cc.setHSL(.6,.25,.92)); }
        else if (season === 0 && v > .72) { crown.setColorAt(n,cc.setHSL(.95,.32,.75)); top.setColorAt(n,cc.setHSL(.96,.36,.82)); }
        else { crown.setColorAt(n,cc.setHSL(.29+v*.04-(season===0?.02:0),.55,.42+v*.06+(season===0?.05:0))); top.setColorAt(n,cc.setHSL(.27+v*.04,.58,.5+v*.05)); }
        crown.getColorAt(n,cc); side.setColorAt(n,cc.multiplyScalar(.94));
      }
    }
    for (const mesh of treeLayers) if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
  paintTrees(1);
  const zero = new THREE.Matrix4().makeScale(0,0,0), up = new THREE.Vector3(0,1,0);
  const treeMatrix = (o, visible, shake = 0) => {
    visible = visible && !o.removed;
    const s = visible ? o.s : 0, px = o.x+.5+shake, pz = o.z+.5, {trunk,crown,top,side,pine}=o.chunk;
    const mk=(y,sx,sy,dx=0,dz=0)=>new THREE.Matrix4().compose(new THREE.Vector3(px+dx*s,y*s,pz+dz*s),new THREE.Quaternion().setFromAxisAngle(up,o.x*1.7+o.z),new THREE.Vector3(sx*s,sy*s,sx*s));
    trunk.setMatrixAt(o.ti,visible?mk(0,1,o.pine?1:1.1):zero);trunk.instanceMatrix.needsUpdate=true;
    if(o.pine){pine.setMatrixAt(o.li*3,visible?mk(1.05,1.05,.95):zero);pine.setMatrixAt(o.li*3+1,visible?mk(1.6,.82,.85):zero);pine.setMatrixAt(o.li*3+2,visible?mk(2.1,.58,.7):zero);pine.instanceMatrix.needsUpdate=true;}
    else {crown.setMatrixAt(o.li,visible?mk(1.48,1.16,.96):zero);top.setMatrixAt(o.li,visible?mk(1.85,.86,.76,.27,-.08):zero);side.setMatrixAt(o.li,visible?mk(1.55,.88,.72,-.43,.15):zero);for(const mesh of [crown,top,side])mesh.instanceMatrix.needsUpdate=true;}
  };
  for(const o of trees)treeMatrix(o,true);

  // 柵欄
  const fences = [...map.objs.values()].filter(o => o.type === 'fence');
  // 木柵欄：尖頂方柱（帶頂部倒角）＋圓角橫木
  // 動森風：圓木樁＋圓潤頂蓋
  const postGeo = (() => { const g = new THREE.CylinderGeometry(.08, .09, .6, 12, 1).translate(0, .3, 0), t = new THREE.SphereGeometry(.08, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .7, 1).translate(0, .6, 0); const a = g.toNonIndexed(), b = t.toNonIndexed(), out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute([...a.attributes.position.array, ...b.attributes.position.array], 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute([...a.attributes.normal.array, ...b.attributes.normal.array], 3)); return out; })();
  const railGeo = new THREE.CapsuleGeometry(.04, .96, 4, 10).rotateZ(Math.PI / 2).scale(1, 1, .85);
  const fPost = new THREE.InstancedMesh(postGeo, MAT.fence, fences.length);
  const fRail = new THREE.InstancedMesh(railGeo, M(0xc8ad84), fences.length * 4);
  let ri = 0;
  const fset = new Set(fences.map(o => key(o.x, o.z)));
  fences.forEach((o, n) => {
    fPost.setMatrixAt(n, new THREE.Matrix4().makeTranslation(o.x + .5, 0, o.z + .5));
    if (fset.has(key(o.x + 1, o.z))) for (const y of [.22, .45]) fRail.setMatrixAt(ri++, new THREE.Matrix4().makeTranslation(o.x + 1, y, o.z + .5));
    if (fset.has(key(o.x, o.z + 1))) for (const y of [.22, .45]) fRail.setMatrixAt(ri++, new THREE.Matrix4().compose(new THREE.Vector3(o.x + .5, y, o.z + 1), new THREE.Quaternion().setFromAxisAngle(up, Math.PI / 2), new THREE.Vector3(1, 1, 1)));
  });
  fRail.count = ri;
  for (const im of [fPost, fRail]) { im.castShadow = true; root.add(im); }

  // 草叢與小花
  const blockedAt = (x, z) => map.blockStatic.has(key(x, z)) || map.objs.has(key(x, z));
  const tufts = [], flowers = [];
  const RG = rng(4242);
  for (let z = 1; z < H - 1; z++) for (let x = 1; x < W - 1; x++) {
    if (map.tiles[z][x] !== T.GRASS || inFarm(x, z) || inYard(x,z) || isGreenBed(x,z) || x>=134&&x<=155&&z>=60&&z<=73) continue;
    const forest = regionOf(x, z) === 'forest';
    const n = blockedAt(x, z) ? 1 : (forest ? 3 : 2);
    for (let k = 0; k < n; k++) if (RG() < .55) tufts.push([x + .1 + RG() * .8, z + .1 + RG() * .8, .7 + RG() * .6]);
    if (!blockedAt(x, z) && RG() < (forest ? .06 : .1)) flowers.push([x + .2 + RG() * .6, z + .2 + RG() * .6, 1.2 + RG() * .5]);
  }
  const inst = (geo, mat, list, colorFn) => {
    const im = new THREE.InstancedMesh(geo, mat, list.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    list.forEach(([x, z, s], i) => { q.setFromAxisAngle(up, (x * 13 + z * 7) % 6.28); m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s, s)); im.setMatrixAt(i, m4); if (colorFn) im.setColorAt(i, colorFn(c, i)); });
    im.receiveShadow = true; root.add(im); return im;
  };
  // 動森風：立體圓潤草葉與小花（花瓣、花莖、花心分開上色）
  const tuftIm = inst(grassTuft, realMat({ vertexColors: true }), tufts, (c, i) => c.setHSL(.27 + (i % 7) * .006, .55, .42 + (i % 5) * .03));
  const flowerCols = [0xff9ac0, 0xffffff, 0xffe066, 0x9ab8ff, 0xffb46a, 0xd8a0ff];
  const flowerIm = inst(flowerPetals, realMat({}), flowers, (c, i) => c.setHex(flowerCols[i % flowerCols.length]));
  const flowerStemIm = inst(flowerStem, realMat({ color: 0x4f9a40 }), flowers), flowerCenterIm = inst(flowerCenter, realMat({ color: 0xffd84a }), flowers);
  // 季節：地面與草叢整體調色（貼圖顏色 × 材質顏色）
  const SEASON_TINT = [
    { ground: 0xf4fff0, far: 0x66924a, tuft: 0xf0fff0, flowers: true },
    { ground: 0xffffff, far: 0x5e8a44, tuft: 0xffffff, flowers: true },
    // 秋：暖金色草地；冬：明亮雪白＋偏藍的影色（比照基建冬季活動的配色）
    { ground: 0xf8e2b8, far: 0xc89a48, tuft: 0xffc47a, flowers: false },
    { ground: 0x8e9cb4, far: 0xe4ecf4, tuft: 0x9aa8be, flowers: false, snow: 0xb2bdcc },
  ];
  const setSeason = i => {
    const t = SEASON_TINT[i];
    ground.material.color.setHex(t.ground); farMat.color.setHex(t.far); tuftIm.material.color.setHex(t.tuft);
    ground.material.emissive.setHex(t.snow || 0); tuftIm.material.emissive.setHex(t.snow || 0);
    flowerIm.visible = flowerStemIm.visible = flowerCenterIm.visible = t.flowers; paintTrees(i);
  };

  // 建築
  const buildings = [];
  const lampLights = [];
  for (const b of BUILDINGS) {
    const g = makeBuilding(b, lampLights);
    // 每棟建築用自己的材質，被淡化時不影響其他建築
    // 每棟建築用自己的材質（同一來源材質只複製一份），再依材質合併網格：淡化照常、繪製呼叫大減
    const own = new Map();
    g.traverse(m => { if (!m.isMesh || Array.isArray(m.material)) return; let c = own.get(m.material); if (!c) { const glow = lampLights.includes(m.material) || m.material === MAT.window; c = m.material.clone(); if (glow) lampLights.push(c); own.set(m.material, c); } m.material = c; });
    const merged = mergeByMaterial(g); g.clear(); g.add(...merged.children);
    g.traverse(m => { if (m.isMesh) m.userData.op = m.material.opacity; });
    g.userData.box = new THREE.Box3().setFromObject(g);
    g.userData.fade = 1;
    root.add(g); buildings.push(g);
  }
  root.add(makeBin(SPOTS.bin.x, SPOTS.bin.z));
  root.add(makeBoard(SPOTS.board.x, SPOTS.board.z));
  root.add(makeMuseum(SPOTS.museum.x, SPOTS.museum.z));
  root.add(makeFountain(...TOWN.hub));

  // 路燈與長椅全是靜態小物件：依材質合併成少數網格，省下上百次繪製呼叫（燈泡共用一個發光材質，夜晚照常點亮）
  const props = new THREE.Group();
  for (const [x, z] of map.lamps) props.add(makeLamp(x + .5, z + .5));
  if (map.lamps.length) lampLights.push(LAMP_BULB);
  for (const [x, z] of map.benches) props.add(makeBench(x + .5, z + .5));
  root.add(mergeByMaterial(props));
  root.add(makeLandship());
  // 棧橋
  // 棧橋：一片片木板（深淺交錯、留縫）、底下橫樑與圓木樁、樁頂繩圈
  const pb = new Batch(), PB = (col, x, y, z, sx, sy, sz, geo = GEO.box) => pb.add(geo, col, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)));
  { let i = 0; for (let z = 50.1; z < 59.95; z += .33, i++) PB([0x9a7350, 0xa98058, 0x8e6a49][i % 3], 61 + ((i * 7) % 3 - 1) * .02, .07, z + .15, 2.02, .08, .3); }
  for (const x of [60.25, 61.75]) PB(0x6e5038, x, -.02, 55, .14, .1, 10);
  for (let z = 50.3; z < 60; z += 2) for (const x of [60.02, 61.98]) { PB(0x7a5a3c, x, -.25, z, .2, 1.1, .2, GEO.cyl); PB(0xd8c8a0, x, .26, z, .23, .05, .23, GEO.cyl); }
  pb.build(root);
  // 商人攤位
  const stalls = {};
  for (const m of MERCHANTS) { const g = mergeByMaterial(makeStall(m)); root.add(g); stalls[m.id] = g; } // 攤位是靜態造型，合併後招牌貼圖保留
  // 場景裝飾（合批成少數網格）
  const batch = new Batch(), fires = [];
  for (const d of map.decos) buildDeco(batch, d, fires, lampLights);
  for (const f of fires) { const fm = new THREE.MeshBasicMaterial({ color: 0xffa040 }); const fl = new THREE.Mesh(new THREE.OctahedronGeometry(.2, 0), fm); fl.position.set(f.x, .38, f.z); fl.scale.set(1, 1.7, 1); root.add(fl); f.mesh = fl; }
  // 電線
  for (let k = 0; k + 1 < map.poles.length; k++) {
    const [x1, z1] = map.poles[k], [x2, z2] = map.poles[k + 1];
    for (const off of [-.35, .35]) {
      const a = new THREE.Vector3(x1 + off, 2.75, z1), b = new THREE.Vector3(x2 + off, 2.75, z2), mid = a.clone().add(b).multiplyScalar(.5); mid.y -= .35;
      for (const [p, q] of [[a, mid], [mid, b]]) {
        const len = p.distanceTo(q), m4 = new THREE.Matrix4().lookAt(p, q, up);
        m4.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); m4.setPosition(p.clone().add(q).multiplyScalar(.5));
        batch.add(GEO.cyl6, 0x22252a, m4.multiply(new THREE.Matrix4().makeScale(.025, len, .025)));
      }
    }
  }
  // 睡蓮、浮標
  for (const [x, z, r] of map.lilies) { batch.add(GEO.cyl, 0x5aa850, new THREE.Matrix4().compose(new THREE.Vector3(x, -.14, z), new THREE.Quaternion().setFromAxisAngle(up, r), new THREE.Vector3(.42, .02, .42))); if (r > 4.5) batch.add(GEO.ball, 0xffb0d0, new THREE.Matrix4().compose(new THREE.Vector3(x + .05, -.08, z), new THREE.Quaternion(), new THREE.Vector3(.14, .1, .14))); }
  for (const [x, z] of map.buoys) { batch.add(GEO.cyl, 0xe0474c, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(.4, .5, .4))); batch.add(GEO.cyl, 0xffffff, new THREE.Matrix4().compose(new THREE.Vector3(x, .3, z), new THREE.Quaternion(), new THREE.Vector3(.3, .18, .3))); }
  batch.build(root);
  // 遠方台地
  const mesaMat = M(0xc09a74);
  for (let k = 0; k < 16; k++) {
    const ang = k / 16 * Math.PI * 2, r = 45 + (k % 3) * 18; // 依地圖大小放在邊界外，地圖擴大後才不會壓到農田
    const m = new THREE.Mesh(new THREE.CylinderGeometry(6 + k % 4 * 3, 10 + k % 5 * 3, 8 + (k * 7) % 12, 7), mesaMat);
    m.position.set(W / 2 + Math.cos(ang) * (W / 2 + r), 3, H / 2 + Math.sin(ang) * (H / 2 + r));
    if (Math.hypot(m.position.x - 212, m.position.z - 20) < 50) continue; // 避開地圖外的宿舍室內
    root.add(m);
  }

  return {
    root, ground, soil, water, sea, waterTex: [pondTex, seaTex], stalls, lampLights, buildings, trees, fires, setSeason,
    hideTree: o => treeMatrix(o, false), showTree: o => treeMatrix(o, true), shakeTree: (o, s) => treeMatrix(o, true, s),
    setSoil(list) {
      const c = new THREE.Color();
      soil.count = Math.min(600, list.length);
      list.slice(0, 600).forEach((s, n) => {
        soil.setMatrixAt(n, new THREE.Matrix4().makeTranslation(s.x + .5, 0, s.z + .5));
        soil.setColorAt(n, c.set(s.wet ? 0x6a4630 : 0xa87a52));
      });
      soil.instanceMatrix.needsUpdate = true; if (soil.instanceColor) soil.instanceColor.needsUpdate = true;
    },
  };
}

// 動森風木牌：奶油底、代表色粗框、咖啡色字
function labelTex(text, bg = '#fff6df', fg = '#6b5838', accent = '#2ec4d6') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = accent; g.fillRect(0, 0, 256, 64);
  g.fillStyle = bg; g.beginPath(); g.roundRect(7, 7, 242, 50, 16); g.fill();
  g.fillStyle = fg; g.font = 'bold 34px "Noto Sans TC","Microsoft JhengHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 133, 30);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const hex = n => '#' + n.toString(16).padStart(6, '0');
// 程式繪製的表面筆觸與面板縫：只用在環境建材，不取代官方道具圖示。
const surfaceCache = new Map();
function surfaceTex(kind) {
  if (surfaceCache.has(kind)) return surfaceCache.get(kind);
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const ctx = cv.getContext('2d'), R = rng(kind === 'roof' ? 162 : 419);
  ctx.fillStyle = '#f8f8f5'; ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = R() > .5 ? 'rgba(255,255,255,.15)' : 'rgba(45,62,74,.035)';
    ctx.fillRect(R() * 128, R() * 128, 2 + R() * 10, .5 + R() * 2);
  }
  const shade = ctx.createLinearGradient(0, 0, 0, 128);
  shade.addColorStop(0, 'rgba(255,255,255,.16)'); shade.addColorStop(.72, 'rgba(38,52,64,0)'); shade.addColorStop(1, 'rgba(38,52,64,.12)');
  ctx.fillStyle = shade; ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(34,45,58,.17)'; ctx.lineWidth = 1;
  const step = kind === 'roof' ? 32 : 64;
  for (let x = 0; x <= 128; x += step) {
    ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, 128); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(x + 1.5, 0, 1, 128);
    for (const y of [5, 123]) { ctx.fillStyle = 'rgba(40,53,66,.24)'; ctx.fillRect(x + 5, y, 1.5, 1.5); }
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  surfaceCache.set(kind, tex); return tex;
}
// 黃黑警示斜紋
let hazardTex = null;
function hazard() {
  if (hazardTex) return hazardTex;
  const c = document.createElement('canvas'); c.width = 64; c.height = 16; const g = c.getContext('2d');
  g.fillStyle = '#f4c430'; g.fillRect(0, 0, 64, 16); g.fillStyle = '#26292e';
  for (let x = -16; x < 64; x += 16) { g.beginPath(); g.moveTo(x, 16); g.lineTo(x + 8, 16); g.lineTo(x + 16, 0); g.lineTo(x + 8, 0); g.fill(); }
  hazardTex = new THREE.CanvasTexture(c); hazardTex.colorSpace = THREE.SRGBColorSpace; hazardTex.wrapS = THREE.RepeatWrapping; return hazardTex;
}
// 羅德島標誌（簡化）：白色菱形框＋中間的豎線
function riLogo(g, x, y, z, s = 1, col = 0xffffff) {
  const m = M(col);
  const add = (sx, sy, px, py, rz) => { const o = new THREE.Mesh(GEO.box, m); o.scale.set(sx * s, sy * s, .04); o.position.set(x + px * s, y + py * s, z); o.rotation.z = rz; g.add(o); };
  add(.42, .07, -.14, .14, Math.PI / 4); add(.42, .07, .14, .14, -Math.PI / 4); add(.42, .07, -.14, -.14, -Math.PI / 4); add(.42, .07, .14, -.14, Math.PI / 4);
  add(.07, .3, 0, 0, 0);
}

// 羅德島工業風建築：灰白面板＋深色底座、警示斜紋、青色燈帶、屋頂空調與天線，每棟有自己的特徵
function makeBuilding(b, glows) {
  const g = new THREE.Group();
  const cx = b.x + b.w / 2, cz = b.z + b.d / 2, front = b.z + b.d - .1;
  const add = (geo, mat, x, y, z, sx, sy, sz, cast = true) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
  const wallM = M(b.wall, { map: surfaceTex('wall') }), darkM = M(0x566070), midM = M(0x9aa2ab), accM = M(b.accent);
  // 底座、主牆、牆裙
  add(GEO.rbox, darkM, cx, .15, cz, b.w, .3, b.d);
  add(GEO.rbox, wallM, cx, b.h / 2 + .15, cz, b.w - .2, b.h, b.d - .2);
  add(GEO.rbox, midM, cx, .55, cz, b.w - .16, .5, b.d - .16);
  // 轉角立柱與腰線：替方盒加上結構感
  for (const px of [b.x + .1, b.x + b.w - .1]) for (const pz of [b.z + .1, front]) add(GEO.rbox, darkM, px, b.h / 2 + .15, pz, .2, b.h + .02, .2);
  add(GEO.rbox, midM, cx, b.h * .62 + .15, front + .02, b.w - .3, .07, .05, false);
  // 正面直向面板縫
  for (let px = b.x + 1; px < b.x + b.w - .5; px += 1) add(GEO.rbox, M(0xb8bcc4), px, b.h / 2 + .4, front + .01, .04, b.h - .6, .02, false);
  // 警示斜紋帶
  const hz = realMat({ map: hazard().clone(), gradientMap }); hz.map.repeat.set(b.w * 1.5, 1); hz.map.needsUpdate = true;
  add(GEO.rbox, hz, cx, .86, front + .02, b.w - .2, .12, .02, false);
  // 青色燈帶（夜裡發光）
  const strip = glowMat(0x5ee6f0); glows.push(strip);
  add(GEO.rbox, strip, cx, b.h + .02, front + .03, b.w - .3, .06, .04, false);
  // 屋頂：外挑平頂＋女兒牆
  // 動森風：屋頂用各棟的代表色，厚實圓潤
  const roofCol = new THREE.Color(b.accent).lerp(new THREE.Color(0xffffff), .12).getHex();
  add(GEO.rbox, M(roofCol, { map: surfaceTex('roof') }), cx, b.h + .32, cz, b.w + .4, .36, b.d + .4);
  add(GEO.rbox, M(roofCol), cx, b.h + .55, b.z - .05, b.w + .3, .2, .14);
  add(GEO.rbox, accM, cx, b.h + .17, front + .2, b.w + .32, .08, .06, false);
  // 門
  add(GEO.rbox, MAT.dark, b.door[0], .95, front + .02, .95, 1.5, .08);
  add(GEO.rbox, MAT.window, b.door[0], 1.2, front + .07, .7, .5, .02, false);
  add(GEO.rbox, accM, b.door[0], 1.78, front + .05, 1.15, .1, .12);
  add(GEO.rbox, hz, b.door[0], .32, front + .09, 1.05, .06, .02, false);
  // 窗（含窗框）
  for (const wx of [b.x + .95, b.x + b.w - .95]) {
    if (Math.abs(wx - b.door[0]) < 1.1) continue;
    add(GEO.rbox, darkM, wx, 1.5, front + .02, .95, .72, .05);
    add(GEO.rbox, MAT.window, wx, 1.5, front + .05, .8, .58, .03, false);
    add(GEO.rbox, darkM, wx, 1.5, front + .07, .04, .58, .02, false); add(GEO.rbox, darkM, wx, 1.52, front + .07, .8, .04, .02, false);
    add(GEO.rbox, M(0xeaf6ff), wx - .22, 1.66, front + .068, .18, .05, .01, false);
    add(GEO.rbox, midM, wx, 1.1, front + .08, 1, .06, .12);
  }
  // 側面窗
  add(GEO.rbox, MAT.window, b.x + .02, 1.5, cz, .04, .5, .9, false);
  add(GEO.rbox, MAT.window, b.x + b.w - .02, 1.5, cz, .04, .5, .9, false);
  // 招牌
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .52), new THREE.MeshBasicMaterial({ map: labelTex(b.label, '#fff6df', '#6b5838', hex(b.accent)) }));
  sign.position.set(cx, b.h + .78, front + .1); sign.rotation.x = -.22; g.add(sign);
  riLogo(g, b.x + b.w - .55, b.h - .45, front + .04, .9, 0x2b2f36);
  // 屋頂設備：空調外機與天線
  const ac = (x, z) => { add(GEO.rbox, M(0xd9dbde), x, b.h + .66, z, .7, .45, .5); const fan = add(GEO.cyl, darkM, x, b.h + .66, z + .26, .36, .02, .36, false); fan.rotation.x = Math.PI / 2; };
  ac(b.x + .7, b.z + .8);
  add(GEO.cyl6, darkM, b.x + b.w - .5, b.h + 1.3, b.z + .5, .05, 1.6, .05);
  add(GEO.rbox, darkM, b.x + b.w - .5, b.h + 1.7, b.z + .5, .4, .04, .04);
  const blink = glowMat(0xff4a3a); glows.push(blink); add(GEO.sphere, blink, b.x + b.w - .5, b.h + 2.12, b.z + .5, .1, .1, .1, false);
  // 牆上的管線
  add(GEO.cyl6, midM, b.x + .12, b.h / 2 + .3, front - .3, .07, b.h - .2, .07);

  if (b.id === 'house') {
    // 宿舍：二樓陽台、欄杆、盆栽、太陽能板、曬衣繩
    add(GEO.rbox, darkM, cx, 2.05, front + .45, b.w - .6, .1, .8);
    for (let k = 0; k <= 8; k++) add(GEO.rbox, midM, b.x + .4 + k * (b.w - .8) / 8, 2.32, front + .82, .04, .45, .04, false);
    add(GEO.rbox, accM, cx, 2.55, front + .82, b.w - .7, .05, .05, false);
    for (const px of [b.x + .8, b.x + b.w - .8]) { add(GEO.cyl, M(0xc06a3a), px, 2.25, front + .45, .26, .3, .26); add(GEO.ball, M(0x5aa860), px, 2.55, front + .45, .4, .36, .4); }
    for (let k = 0; k < 3; k++) { const p = add(GEO.rbox, M(0x2b3f66), b.x + 1.3 + k * 1.1, b.h + .62, b.z + 2.2, .95, .04, 1.3); p.rotation.x = -.35; add(GEO.rbox, M(0x9fb8e0), b.x + 1.3 + k * 1.1, b.h + .64, b.z + 2.2, .9, .01, .02, false).rotation.x = -.35; }
    add(GEO.rbox, M(0xf0a23a), b.x + b.w - .9, 2.95, front + .5, .5, .6, .05);
  } else if (b.id === 'craft') {
    // 製造站：大捲門、雙煙囪、側面輸送管、門口的貨箱
    add(GEO.rbox, M(0x8a9099), b.x + 1.15, 1.2, front + .03, 1.6, 1.9, .06);
    for (let k = 0; k < 8; k++) add(GEO.rbox, darkM, b.x + 1.15, .4 + k * .23, front + .07, 1.55, .03, .02, false);
    add(GEO.rbox, hz, b.x + 1.15, 2.25, front + .07, 1.7, .14, .02, false);
    for (const [px, h] of [[b.x + 1, 1.9], [b.x + 1.8, 1.4]]) {
      add(GEO.cyl, M(0x6a7078), px, b.h + h / 2 + .4, b.z + 1, .42, h, .42);
      add(GEO.cyl, accM, px, b.h + h * .7 + .4, b.z + 1, .46, .12, .46, false);
      add(GEO.cyl, darkM, px, b.h + h + .42, b.z + 1, .46, .06, .46, false);
    }
    const pipe = add(GEO.cyl6, M(0xb8bcc4), b.x + b.w + .05, 1.4, cz, .16, b.d - .4, .16); pipe.rotation.x = Math.PI / 2;
    add(GEO.rbox, M(0x9a7048), b.x + b.w - .4, .35, front + .5, .55, .55, .55);
    add(GEO.rbox, M(0x3a6aa0), b.x + b.w - .4, .85, front + .5, .45, .45, .45);
  } else if (b.id === 'shop') {
    // 雜貨店：條紋遮陽棚、大櫥窗、門口的立牌
    const c = document.createElement('canvas'); c.width = 128; c.height = 16; const x = c.getContext('2d');
    for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#ffffff' : hex(b.accent); x.fillRect(k * 16, 0, 16, 16); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const aw = new THREE.Mesh(awningGeo(b.w - .3, 1), realMat({ map: tex, side: THREE.DoubleSide, gradientMap }));
    aw.position.set(cx, 2.1, front + .4); aw.rotation.x = -1.0; aw.castShadow = true; g.add(aw);
    const val = new THREE.Mesh(new THREE.PlaneGeometry(b.w - .3, .26), valanceMat(b.accent)); val.position.set(cx, 1.68, front + .82); g.add(val);
    add(GEO.rbox, MAT.window, b.x + 1.25, 1.25, front + .05, 1.7, 1, .03, false);
    for (let k = 0; k < 4; k++) add(GEO.rbox, M([0xf4c430, 0xe0474c, 0x7bd88f, 0x2ec4d6][k]), b.x + .65 + k * .4, .95, front - .05, .26, .3, .2, false);
    add(GEO.rbox, darkM, b.x + b.w - .5, .55, front + .5, .5, .8, .06).rotation.x = -.15;
    add(GEO.rbox, accM, b.x + b.w - .5, .7, front + .54, .42, .3, .02, false);
  } else if (b.id === 'clinic') {
    // 醫療部：青色十字燈箱、衛星天線、側面的醫療貨櫃
    const crossM = glowMat(0x3fd0e0); glows.push(crossM);
    add(GEO.rbox, M(0xffffff), b.x + 1, 2.2, front + .05, .9, .9, .08);
    add(GEO.rbox, crossM, b.x + 1, 2.2, front + .1, .6, .18, .03, false);
    add(GEO.rbox, crossM, b.x + 1, 2.2, front + .1, .18, .6, .03, false);
    const dish = add(GEO.sphere, M(0xe8e8e8), b.x + 1.4, b.h + 1.0, b.z + 2, .9, .45, .9); dish.rotation.x = -.7;
    add(GEO.cyl6, darkM, b.x + 1.4, b.h + .7, b.z + 2, .06, .5, .06);
    add(GEO.rbox, M(0xf6f6f4), b.x + b.w + .45, .7, b.z + 1.5, .7, 1.1, 2.2);
    add(GEO.rbox, crossM, b.x + b.w + .81, .8, b.z + 1.5, .02, .12, .5, false);
  }
  return g;
}

function makeBin(x, z) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(GEO.rbox, M(0x2b2f36)); body.scale.set(.9, .6, .7); body.position.set(x + .5, .3, z + .5); body.castShadow = true; g.add(body);
  const lid = new THREE.Mesh(GEO.rbox, M(0xf4c430)); lid.scale.set(.96, .12, .76); lid.position.set(x + .5, .66, z + .5); g.add(lid);
  const stripe = new THREE.Mesh(GEO.rbox, M(0xffffff)); stripe.scale.set(.92, .08, .72); stripe.position.set(x + .5, .38, z + .5); g.add(stripe);
  return g;
}
function makeBoard(x, z) {
  const g = new THREE.Group();
  for (const dx of [.15, .85]) { const p = new THREE.Mesh(GEO.post, MAT.trunk); p.scale.set(1, 2.2, 1); p.position.set(x + dx, 0, z + .5); g.add(p); }
  const roof = new THREE.Mesh(GEO.rbox, M(0x3a3f4a)); roof.scale.set(1.25, .08, .4); roof.position.set(x + .5, 1.5, z + .5); roof.castShadow = true; g.add(roof);
  const board = new THREE.Mesh(GEO.rbox, M(0x2b2f36)); board.scale.set(1, .7, .08); board.position.set(x + .5, 1.05, z + .5); board.castShadow = true; g.add(board);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(.8, .5), new THREE.MeshBasicMaterial({ map: labelTex('委託', '#f2efe6', '#24282f', '#e0474c') }));
  paper.position.set(x + .5, 1.05, z + .55); g.add(paper);
  return g;
}
// 羅德島資料室展櫃（動森博物館的入口）：玻璃展櫃＋招牌
function makeMuseum(x, z) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(GEO.rbox, M(0x3d424b)); base.scale.set(1, .5, .7); base.position.set(x + .5, .25, z + .5); base.castShadow = base.receiveShadow = true; g.add(base);
  const glass = new THREE.Mesh(GEO.rbox, realMat({ color: 0xbfe6ea, gradientMap, transparent: true, opacity: .45 })); glass.scale.set(.92, .6, .62); glass.position.set(x + .5, .8, z + .5); g.add(glass);
  const cols = [0xff8a2a, 0x2ec4d6, 0xe8c860];
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(GEO.crystal, M(cols[i])); c.scale.set(.7, 1.1, .7); c.position.set(x + .22 + i * .28, .66, z + .5); g.add(c); }
  const top = new THREE.Mesh(GEO.rbox, M(0x2b2f36)); top.scale.set(1.05, .06, .75); top.position.set(x + .5, 1.13, z + .5); g.add(top);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(.9, .3), new THREE.MeshBasicMaterial({ map: labelTex('資料室', '#fff6df', '#6b5838', '#2ec4d6') }));
  sign.position.set(x + .5, 1.4, z + .86); g.add(sign);
  return g;
}
function makeFountain(x, z) {
  // 兩層石造噴泉：線腳收邊的外池、雕花柱、上層水盤與溢流水幕
  const g = new THREE.Group(), L = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  const trim = toon(0xc9c2b4), stone = toon(0xe2dccf), teal = toon(0x2a8f9c);
  const put = (geo, mat, y = 0, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
  put(L([[1.62, 0], [1.66, .06], [1.6, .1], [1.55, .14], [1.55, .36], [1.6, .4], [1.62, .46], [1.5, .5], [1.36, .5], [1.34, .44], [1.3, .1], [0, .1]]), stone);
  put(L([[1.7, 0], [1.72, .03], [1.66, .05], [0, .05]]), trim, 0);
  const w = put(new THREE.CircleGeometry(1.33, 40).rotateX(-Math.PI / 2), MAT.water, .38, false);
  put(L([[.34, 0], [.3, .12], [.22, .2], [.2, .5], [.24, .56], [.2, .62], [.16, .9], [.22, .96], [.12, 1.02], [0, 1.02]], 16), trim, .1);
  put(L([[0, 0], [.18, .02], [.5, .12], [.72, .26], [.76, .3], [.7, .32], [.5, .24], [0, .2]], 32), stone, 1.0);
  put(new THREE.CircleGeometry(.66, 32).rotateX(-Math.PI / 2), MAT.water, 1.27, false);
  // 溢流水幕：上層水盤邊緣往下落的半透明水
  const sheet = new THREE.MeshBasicMaterial({ color: 0xbfeaf2, transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false });
  put(new THREE.CylinderGeometry(.74, .95, .86, 32, 1, true), sheet, .86, false);
  put(L([[.08, 0], [.11, .14], [.06, .26], [0, .3]], 12), teal, 1.24);
  const top = put(new THREE.OctahedronGeometry(.2, 0), glowMat(0x2ec4d6), 1.72); top.userData.spin = true;
  void w; return g;
}
const LAMP_IRON = M(0x2f3a40);
const LAMP_BULB = realMat({ color: 0xfff1c8, emissive: 0xffc860, emissiveIntensity: 0, gradientMap });
// 把群組內的網格依材質合併（只保留位置與法線，適用沒有貼圖的靜態小物件）
function mergeByMaterial(group) {
  group.updateMatrixWorld(true);
  const byMat = new Map();
  const out = new THREE.Group(), keep = [];
  // 有貼圖、多重材質或缺法線的網格保持原樣（只套上世界座標）
  group.traverse(o => { if (!o.isMesh) return; if (Array.isArray(o.material) || o.material.map || !o.geometry.attributes.normal || o.isInstancedMesh || o.isSkinnedMesh) { keep.push(o); return; } const e = byMat.get(o.material) || { parts: [], shadow: false }; e.parts.push(o); e.shadow ||= o.castShadow; byMat.set(o.material, e); });
  for (const o of keep) { const c = o.clone(false); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); out.add(c); }
  for (const [mat, { parts, shadow }] of byMat) {
    const geos = parts.map(o => (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld));
    const n = geos.reduce((a, g) => a + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    let k = 0; for (const g of geos) { pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3); k += g.attributes.position.count; g.dispose(); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); bg.computeBoundingSphere();
    const m = new THREE.Mesh(bg, mat); m.castShadow = shadow; m.receiveShadow = true; out.add(m);
  }
  return out;
}
function makeLamp(x, z) {
  const g = new THREE.Group();
  // 鑄鐵燈柱：線腳底座、收細燈桿、裝飾環，頂端四角燈籠＋屋頂與尖飾
  const L = (pts, seg) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  const iron = LAMP_IRON, bulbMat = LAMP_BULB;
  const add = (geo, mat, y, sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; g.add(m); return m; };
  add(L([[.2, 0], [.2, .06], [.15, .1], [.15, .22], [.09, .28], [.07, .34], [0, .34]], 10), iron, 0);
  add(new THREE.CylinderGeometry(.04, .055, 1.6, 8), iron, 1.12);
  add(L([[.075, 0], [.1, .04], [.075, .08], [0, .08]], 10), iron, .9, false);
  add(L([[.04, 0], [.12, .05], [.13, .08], [0, .08]], 10), iron, 1.9, false);
  add(new THREE.CylinderGeometry(.13, .09, .3, 4, 1).rotateY(Math.PI / 4), bulbMat, 2.13, false);
  add(new THREE.ConeGeometry(.21, .16, 4).rotateY(Math.PI / 4), iron, 2.36);
  add(new THREE.SphereGeometry(.035, 6, 4), iron, 2.47, false);
  g.userData.bulb = bulbMat;
  return g;
}
function makeBench(x, z) {
  const g = new THREE.Group();
  // 公園長椅：分條木板座面與椅背、鑄鐵側架與扶手
  const wood = [M(0xb5875a), M(0xa77b52)], box = (mat, px, py, pz, sx, sy, sz, rx = 0) => { const m = new THREE.Mesh(GEO.rbox, mat); m.scale.set(sx, sy, sz); m.position.set(x + px, py, z + pz); m.rotation.x = rx; m.castShadow = true; g.add(m); };
  for (let i = 0; i < 3; i++) box(wood[i % 2], 0, .4, .13 - i * .13, 1, .045, .11);
  for (let i = 0; i < 2; i++) box(wood[(i + 1) % 2], 0, .58 + i * .14, -.22 - i * .02, 1, .1, .04, -.18);
  for (const dx of [-.42, .42]) { box(LAMP_IRON, dx, .2, .1, .05, .4, .05); box(LAMP_IRON, dx, .2, -.12, .05, .4, .05); box(LAMP_IRON, dx, .56, -.2, .05, .5, .05, -.18); box(LAMP_IRON, dx, .55, -.02, .05, .04, .32); box(LAMP_IRON, dx, .38, 0, .05, .04, .36); }
  return g;
}

// 場景裝飾：每種裝飾由幾個基本形狀組成，全部丟進合批
function buildDeco(batch, d, fires, glows) {
  const cx = d.x + d.w / 2, cz = d.z + d.d / 2, rot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), d.r);
  const P = (geo, col, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => {
    const local = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    const world = new THREE.Matrix4().compose(new THREE.Vector3(cx, 0, cz), rot, new THREE.Vector3(1, 1, 1)).multiply(local);
    batch.add(geo, col, world);
  };
  const B = GEO.rbox, C = GEO.cyl, S = GEO.ball;
  switch (d.type) {
    case 'crates':
      P(B, 0x9a7048, -.12, .25, .05, .5, .5, .5); P(B, 0x7a5636, -.12, .25, .31, .52, .08, .02);
      P(B, 0x3a6aa0, .2, .2, -.15, .4, .4, .4); P(B, 0xb08458, -.05, .68, 0, .38, .36, .38, 0, .4);
      break;
    case 'barrels':
      for (const [x, z, c] of [[-.18, -.1, 0xd8742a], [.18, .05, 0x3a6aa0], [-.02, .25, 0xd8742a]]) { P(C, c, x, .3, z, .32, .6, .32); P(C, 0x2a2e35, x, .45, z, .34, .04, .34); P(C, 0x2a2e35, x, .15, z, .34, .04, .34); }
      break;
    case 'container':
      P(B, 0x2f6f9a, 0, .6, 0, 1.9, 1.15, .95);
      for (let k = 0; k < 9; k++) P(B, 0x285e84, -.85 + k * .21, .6, .48, .06, 1.05, .03);
      P(B, 0xffffff, .5, .85, .5, .6, .14, .02); P(B, 0xf4c430, -.5, .3, .5, .5, .06, .02);
      break;
    case 'tower':
      for (const [x, z] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) P(B, 0x4a4f58, x, 1.1, z, .1, 2.2, .1);
      P(B, 0x4a4f58, 0, 1.0, 0, 1.3, .06, 1.3);
      P(C, 0xd9dbde, 0, 2.7, 0, 1.6, 1.2, 1.6); P(C, 0x2ec4d6, 0, 2.85, 0, 1.62, .12, 1.62);
      P(GEO.coneS, 0x3a3f4a, 0, 3.55, 0, 1.75, .5, 1.75);
      break;
    case 'tank':
      P(C, 0xc8ccd2, 0, .55, 0, .7, 1.1, .7); P(C, 0x3a3f4a, 0, 1.12, 0, .74, .06, .74); P(C, 0xf0a23a, 0, .6, 0, .72, .08, .72);
      P(C, 0x8a9099, .4, .25, 0, .1, .5, .1);
      break;
    case 'planter':
      P(B, 0xb4b0a8, 0, .25, 0, .9, .5, .9); P(B, 0x5a3a24, 0, .51, 0, .8, .04, .8);
      P(S, 0x4f9a4a, 0, .8, 0, .7, .55, .7); P(S, 0x6ab85a, .15, 1.0, .05, .4, .35, .4);
      for (let k = 0; k < 5; k++) { const a = k * 1.25; P(S, [0xff9ac0, 0xffe066, 0xffffff][k % 3], Math.cos(a) * .3, .75 + (k % 2) * .15, Math.sin(a) * .3, .12, .12, .12); }
      break;
    case 'flag':
      P(C, 0x2a2e35, 0, .02, 0, .3, .06, .3); P(GEO.cyl6, 0xd9dbde, 0, 1.5, 0, .06, 3, .06);
      P(B, 0x2b2f36, .4, 2.55, 0, .75, .9, .02); P(B, 0x2ec4d6, .4, 2.15, 0, .75, .08, .03); P(B, 0xffffff, .4, 2.6, 0, .25, .25, .03, 0, 0, Math.PI / 4);
      break;
    case 'hay':
      P(C, 0xe0c060, 0, .32, 0, .62, .8, .62, 0, 0, Math.PI / 2); P(C, 0xc8a848, 0, .32, 0, .64, .06, .64, 0, 0, Math.PI / 2);
      break;
    case 'compost':
      P(B, 0x7a5636, 0, .3, 0, .85, .6, .85); P(B, 0x5a3a24, 0, .58, 0, .75, .04, .75); P(S, 0x6a8a3a, .1, .65, .1, .4, .2, .4);
      break;
    case 'signpost':
      P(B, 0x7a5236, 0, .7, 0, .1, 1.4, .1);
      P(B, 0xe8dcc0, .25, 1.15, 0, .55, .16, .05); P(B, 0xe8dcc0, -.2, .9, 0, .5, .16, .05, 0, 2.6, 0);
      P(B, 0xf0a23a, .25, 1.15, .03, .5, .04, .02);
      break;
    case 'logseat':
      P(C, 0x8a5a36, 0, .2, 0, .4, .9, .4, 0, 0, Math.PI / 2); P(C, 0xd8b088, .46, .2, 0, .36, .02, .36, 0, 0, Math.PI / 2);
      break;
    case 'log':
      P(C, 0x7a5236, 0, .22, 0, .44, 1.6, .44, 0, 0, Math.PI / 2); P(S, 0x5a9a4a, .3, .45, .1, .3, .15, .3);
      break;
    case 'stump':
      P(C, 0x7a5236, 0, .18, 0, .55, .36, .55); P(C, 0xd8b088, 0, .37, 0, .5, .02, .5);
      break;
    case 'drill':
      for (const [x, z] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) P(B, 0x4a4f58, x * .8, 1.4, z * .8, .1, 2.8, .1, x * -.06, 0, z * .06);
      for (const y of [.8, 1.6, 2.4]) { P(B, 0xf4c430, 0, y, .56, 1.1, .06, .06); P(B, 0xf4c430, 0, y, -.56, 1.1, .06, .06); P(B, 0xf4c430, .56, y, 0, .06, .06, 1.1); P(B, 0xf4c430, -.56, y, 0, .06, .06, 1.1); }
      P(B, 0x3d424b, 0, 2.95, 0, .9, .5, .9); P(C, 0x8a9099, 0, 1.3, 0, .2, 2.6, .2); P(GEO.coneS, 0xb8bcc4, 0, .1, 0, .3, .25, .3, Math.PI, 0, 0);
      P(B, 0x26292e, 0, .05, 0, 1.6, .1, 1.6);
      break;
    case 'cart':
      P(B, 0x5a5f68, 0, .45, 0, .8, .45, .55); P(B, 0x3d424b, 0, .7, 0, .86, .06, .6);
      for (const [x, z] of [[-.28, .3], [.28, .3], [-.28, -.3], [.28, -.3]]) P(C, 0x26292e, x, .18, z, .24, .06, .24, Math.PI / 2, 0, 0);
      P(GEO.ball, 0xff8a2a, -.1, .78, 0, .3, .22, .3); P(GEO.ball, 0x7a7d84, .15, .78, .05, .28, .2, .28);
      P(B, 0x8a6a4a, 0, .03, -.3, 1, .04, .08); P(B, 0x8a6a4a, 0, .03, .3, 1, .04, .08);
      break;
    case 'umbrella':
      P(GEO.cyl6, 0xe8e8e8, 0, 1.0, 0, .05, 2, .05); P(GEO.coneS, 0xe0474c, 0, 2.05, 0, 1.6, .45, 1.6); P(GEO.coneS, 0xffffff, 0, 2.08, 0, .9, .35, .9);
      P(B, 0xffffff, .55, .2, .35, .45, .08, .9, -.15, 0, 0); P(B, 0x2ec4d6, -.55, .2, .35, .45, .08, .9, -.15, 0, 0);
      break;
    case 'boat':
      P(S, 0xf0efe9, 0, .25, 0, .8, .5, 1.8); P(B, 0x2f6f9a, 0, .35, 0, .62, .1, 1.4); P(B, 0x8a6a4a, 0, .42, 0, .7, .04, .2);
      break;
    case 'lifeguard':
      for (const [x, z] of [[-.35, -.35], [.35, -.35], [-.35, .35], [.35, .35]]) P(B, 0xe8e8e8, x, .9, z, .08, 1.8, .08);
      P(B, 0xe0474c, 0, 1.85, 0, .9, .12, .9); P(B, 0xe0474c, 0, 2.15, -.4, .9, .5, .06); P(B, 0xffffff, 0, 2.5, 0, 1.1, .08, 1.1);
      break;
    case 'tent':
      P(B, 0xf0a23a, 0, .55, -.3, 1.4, .06, .95, -.95, 0, 0); P(B, 0xd88a2a, 0, .55, .3, 1.4, .06, .95, .95, 0, 0);
      P(B, 0x3a2a1a, 0, .4, .62, .5, .7, .02);
      break;
    case 'fire': {
      for (let k = 0; k < 4; k++) P(C, 0x6a4a2a, 0, .1, 0, .12, .7, .12, Math.PI / 2, k * .8, 0);
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; P(GEO.rock, 0x8a8f98, Math.cos(a) * .38, .06, Math.sin(a) * .38, .4, .3, .4); }
      fires.push({ x: cx, z: cz });
      break;
    }
    case 'table':
      P(B, 0xa77b52, 0, .55, 0, .9, .06, .6); P(B, 0x3d424b, 0, .27, 0, .08, .55, .08);
      P(B, 0xa77b52, 0, .3, .5, .9, .05, .22); P(B, 0xa77b52, 0, .3, -.5, .9, .05, .22);
      P(GEO.cyl6, 0xe8e8e8, 0, 1.2, 0, .04, 1.3, .04); P(GEO.coneS, 0x2ec4d6, 0, 1.9, 0, 1.3, .35, 1.3);
      break;
    case 'pole':
      P(GEO.cyl6, 0x6a5036, 0, 1.45, 0, .12, 2.9, .12); P(B, 0x6a5036, 0, 2.7, 0, .06, .06, .9, 0, 0, 0);
      P(C, 0xe8e8e8, 0, 2.78, -.35, .06, .1, .06); P(C, 0xe8e8e8, 0, 2.78, .35, .06, .1, .06);
      break;
    case 'boulder':
      P(GEO.rock, 0x9a9890, 0, .22, 0, 1.4, 1.0, 1.2); P(GEO.rock, 0xaeaca4, .25, .15, .2, .7, .5, .6); P(S, 0x6a9a4a, -.15, .45, -.05, .3, .12, .3);
      break;
    case 'bush':
      P(S, 0x4f9a4a, 0, .35, 0, .85, .65, .8); P(S, 0x62ae52, .2, .55, .1, .5, .45, .5); P(S, 0x5aa850, -.22, .45, -.12, .5, .4, .5);
      if ((d.x + d.z) % 3 === 0) for (let k = 0; k < 4; k++) P(S, 0xe5552f, Math.cos(k * 1.6) * .32, .5 + (k % 2) * .15, Math.sin(k * 1.6) * .32, .09, .09, .09);
      break;
  }
}

// 密集商圈把同材質的靜態攤位零件合併，保留招牌貼圖與原本材質，減少繪製呼叫。
function mergeStallParts(parent){
 const groups=new Map();for(const m of [...parent.children]){if(!m.isMesh||Array.isArray(m.material))continue;m.updateMatrix();const g=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrix),id=m.material.uuid+'|'+m.castShadow+'|'+m.receiveShadow+'|'+m.renderOrder;
  if(!groups.has(id))groups.set(id,{parts:[],material:m.material,cast:m.castShadow,receive:m.receiveShadow,order:m.renderOrder});groups.get(id).parts.push(g);parent.remove(m);
 }
 for(const rec of groups.values()){const geo=new THREE.BufferGeometry();for(const name of ['position','normal','uv']){const size=name==='uv'?2:3,arrays=rec.parts.map(g=>g.getAttribute(name)?.array),n=arrays.reduce((n,a)=>n+(a?.length||0),0);if(!n)continue;const buf=new Float32Array(n);let at=0;for(const a of arrays)if(a){buf.set(a,at);at+=a.length;}geo.setAttribute(name,new THREE.BufferAttribute(buf,size));}geo.computeBoundingSphere();const m=new THREE.Mesh(geo,rec.material);m.castShadow=rec.cast;m.receiveShadow=rec.receive;m.renderOrder=rec.order;parent.add(m);for(const g of rec.parts)g.dispose();}
}

// 商人攤位：3×2 格，櫃台在正面，條紋遮陽棚＋招牌
// 遮陽棚：中段微微下垂的布面；垂邊：條紋＋波浪下緣（透明裁切）
function awningGeo(w, d) { const g = new THREE.PlaneGeometry(w, d, 12, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + .5, v = p.getY(i) / d + .5; p.setZ(i, -Math.sin(Math.PI * v) * .1 - Math.abs(Math.sin(Math.PI * u * 4)) * .03); } g.computeVertexNormals(); return g; }
const valanceCache = new Map();
function valanceMat(col) {
  if (valanceCache.has(col)) return valanceCache.get(col);
  const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d');
  for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#ffffff' : hex(col); x.beginPath(); x.moveTo(k * 32, 0); x.lineTo(k * 32 + 32, 0); x.lineTo(k * 32 + 32, 18); x.quadraticCurveTo(k * 32 + 16, 40, k * 32, 18); x.fill(); }
  x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, 256, 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = realMat({ map: t, alphaTest: .5, side: THREE.DoubleSide, gradientMap }); valanceCache.set(col, m); return m;
}
function makeStall(def) {
  const m = def.m, g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const col = m.color, add = (geo, mat, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; inner.add(o); return o; };
  // 以攤位中心為原點、正面朝 +z
  add(GEO.rbox, M(0x8a6a4a), 0, .45, .55, 2.9, .9, .5);              // 櫃台
  add(GEO.rbox, M(col), 0, .93, .55, 3.0, .08, .58);                  // 檯面
  add(GEO.rbox, M(0x5b6068), 0, .9, -.75, 2.9, 1.8, .2);               // 背板
  for (const y of [.75, 1.25]) add(GEO.rbox, M(0xc8b08a), 0, y, -.55, 2.7, .06, .3); // 貨架
  for (const [x, z] of [[-1.4, .75], [1.4, .75], [-1.4, -.8], [1.4, -.8]]) add(GEO.rbox, MAT.dark, x, 1.15, z, .1, 2.3, .1);
  // 貨架上的小貨物
  for (let k = 0; k < 6; k++) add(GEO.rbox, M([0xf4c430, 0x2ec4d6, 0xe0474c, 0x7bd88f, 0xffffff, col][k]), -1.1 + k * .44, k % 2 ? 1.36 : .86, -.55, .22, .2, .2);
  // 櫃台上的小物、旁邊的木箱
  add(GEO.rbox, M(0xf2efe6), -.9, 1.05, .55, .3, .16, .24); add(GEO.cyl, M(col), .9, 1.08, .5, .2, .22, .2);
  add(GEO.rbox, M(0x9a7048), 1.75, .25, .4, .45, .5, .45);
  // 條紋遮陽棚
  const c = document.createElement('canvas'); c.width = 128; c.height = 16; const x2 = c.getContext('2d');
  for (let k = 0; k < 8; k++) { x2.fillStyle = k % 2 ? '#ffffff' : hex(col); x2.fillRect(k * 16, 0, 16, 16); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const aw = new THREE.Mesh(awningGeo(3.2, 1.9), realMat({ map: tex, side: THREE.DoubleSide, gradientMap }));
  aw.position.set(0, 2.25, .05); aw.rotation.x = -1.25; aw.castShadow = true; inner.add(aw);
  const val = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .3), valanceMat(col)); val.position.set(0, 1.83, .97); inner.add(val);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .55), new THREE.MeshBasicMaterial({ map: labelTex(m.title.length > 7 ? m.title.slice(0, 7) : m.title, '#fff6df', '#6b5838', hex(col)) }));
  sign.position.set(0, 2.65, .95); sign.rotation.x = -.2; inner.add(sign);
  // 背面也掛一塊招牌（從另一側看也認得出是誰的攤位）
  const back = sign.clone(); back.position.set(0, 1.55, -.87); back.rotation.set(0, Math.PI, 0); inner.add(back);
  const [sx, sz] = m.stall;
  g.position.set(sx + 1.5, 0, sz + 1);
  if (m.face === 'n') g.rotation.y = Math.PI;
  mergeStallParts(inner);
  return g;
}

// 背景的羅德島本艦（簡化剪影）
function makeLandship() {
  const g = new THREE.Group();
  const hull = M(0x4a505a), white = M(0xd9dbde), glow = new THREE.MeshBasicMaterial({ color: 0x7fe3f0 });
  const add = (geo, mat, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m; };
  add(GEO.rbox, hull, 0, 6, 0, 120, 12, 26);
  add(GEO.rbox, hull, -8, 15, 0, 70, 8, 20);
  add(GEO.rbox, white, -14, 21, 0, 34, 5, 14);
  add(GEO.rbox, hull, 30, 21, 0, 10, 18, 10);
  add(GEO.rbox, white, 30, 31, 0, 6, 4, 6);
  add(GEO.rbox, white, 0, 12.5, 13.2, 118, 1.2, .5);
  for (let k = 0; k < 14; k++) add(GEO.rbox, glow, -52 + k * 8, 8, 13.3, 3, .6, .3);
  // 履帶
  for (let k = 0; k < 6; k++) add(new THREE.CylinderGeometry(4, 4, 28, 12).rotateX(Math.PI / 2), M(0x23262b), -50 + k * 20, 1, 0, 1, 1, 1);
  g.position.set(W / 2 + 6, 0, -70);
  return g;
}

// 作物模型：stage 0 種下、1 發芽、2 生長、3 成熟
export function makeCrop(id, stage) {
  const c = CROPS[id], g = new THREE.Group();
  if (!c) return g;
  g.add(makeCropMesh(id, stage, c)); return g;
}
const rockMats = new Map();
const rockMat = c => { if (!rockMats.has(c)) rockMats.set(c, realMat({ color: artColor(c), gradientMap, vertexColors: true })); return rockMats.get(c); };
const ORE_SPOT = new THREE.SphereGeometry(.5, 9, 6); // 礦斑很小，低面數即可
export function makeRock(o) {
  const r = ROCKS[o.kind], g = new THREE.Group();
  const s = r.small ? .55 : o.kind === 'big' ? 1.25 : 1;
  // 雜訊塑形的圓潤岩塊（形狀依座標變化）＋六角晶簇；頂點色帶出底部陰影與石面斑駁
  const seed = (o.x * 7 + o.z * 13) % 6, rm = rockMat(r.body);
  const body = new THREE.Mesh(rockGeo(seed, .78), rm);
  body.scale.set(1.15 * s, 1 * s, 1 * s); body.position.y = .2 * s; body.rotation.y = o.rot || 0; body.castShadow = body.receiveShadow = true; g.add(body);
  const pb = new THREE.Mesh(rockGeo((seed + 3) % 6, .7), rm); pb.scale.setScalar(.38 * s); pb.position.set(-.3 * s, .06, .22 * s); pb.rotation.y = seed; pb.castShadow = true; g.add(pb);
  if (o.kind === 'big') { const b2 = new THREE.Mesh(rockGeo((seed + 1) % 6, .8), rockMat(0x9a948a)); b2.scale.set(.75, .7, .65); b2.position.set(.22, .5, .1); b2.rotation.y = 1; b2.castShadow = true; g.add(b2); }
  else {
    // 動森風礦石：不再是外突的尖晶，改成半嵌在石面上的圓潤礦斑（像動森的礦石岩）
    const cm = realMat({ color: r.crystal, emissive: r.crystal, emissiveIntensity: .18, shininess: 70 });
    const n = r.small ? 2 : 4;
    for (let k = 0; k < n; k++) {
      const c = new THREE.Mesh(ORE_SPOT, cm), a = (o.rot || 0) + k * 2.1 + .4, el = k === 0 ? 1.2 : .55;
      const sz = (k === 0 ? .2 : .13) * s;
      c.scale.set(sz * 1.15, sz * .85, sz);
      c.position.set(Math.cos(a) * Math.cos(el) * .34 * s * 1.1, .2 * s + Math.sin(el) * .25 * s, Math.sin(a) * Math.cos(el) * .34 * s);
      g.add(c);
    }
  }
  g.position.set(o.x + .5, 0, o.z + .5);
  return g;
}

// 官方宿舍家具：遊戲資源包拆出的 3D 網格（OBJ）＋貼圖，放在 assets/furni/<道具 id>/
// 來源：lizhiqi233-rgb/Arknights-CN-Unpacker（官方 building/diy/prefabs/furnitures 資源包）
const furniCache = new Map(), furniMats = new Map(), texLoader = new THREE.TextureLoader();
function parseObj(text, maxGroups = Infinity) {
  const v = [], vt = [], vn = [], pos = [], uv = [], nor = [];
  let groups = 0;
  for (const line of text.split('\n')) {
    const p = line.trim().split(/\s+/);
    if (p[0] === 'g') groups++;
    if (p[0] === 'v') v.push([+p[1], +p[2], +p[3]]);
    else if (p[0] === 'vt') vt.push([+p[1], +p[2]]);
    else if (p[0] === 'vn') vn.push([+p[1], +p[2], +p[3]]);
    else if (p[0] === 'f' && groups <= maxGroups) {
      const idx = p.slice(1).map(s => s.split('/').map(n => n ? (+n < 0 ? NaN : +n - 1) : -1));
      for (let k = 1; k + 1 < idx.length; k++) for (const q of [idx[0], idx[k], idx[k + 1]]) {
        // Unity 匯出的 OBJ 把 x 取反，這裡取回來
        const a = v[q[0]]; pos.push(-a[0], a[1], a[2]);
        const t = vt[q[1]] || [0, 0]; uv.push(t[0], t[1]);
        const n = vn[q[2]] || [0, 1, 0]; nor.push(-n[0], n[1], n[2]);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.computeBoundingBox();
  return g;
}
function loadFurni(id) {
  if (furniCache.has(id)) return furniCache.get(id);
  const it = ITEMS[id], base = `assets/furni/${id}/`;
  // 同系列家具共用一張貼圖與材質（assets/furni/_tex/）
  const url = new URL(base + it.model.tex, location.href).href;
  let mat = furniMats.get(url);
  if (!mat) { const tex = texLoader.load(url); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; mat = realMat({ map: tex, color: 0xfff8f0, side: THREE.DoubleSide, alphaTest: .4, shininess: 45, specular: 0x2a2a2a }); /* 動森家具：明亮、帶柔和亮漆光澤 */ furniMats.set(url, mat); }
  const p = fetch(base + 'model.obj').then(r => r.text()).then(t => {
    const g = parseObj(t, it.model.groups), b = g.boundingBox, w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) || 1, s = it.model.size / w;
    g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(s, s, s);
    return g;
  });
  const rec = { mat, geo: p }; furniCache.set(id, rec); return rec;
}
function makeFurniModel(id, x, z) {
  const g = new THREE.Group(), rec = loadFurni(id);
  rec.geo.then(geo => { const m = new THREE.Mesh(geo, rec.mat); m.castShadow = true; m.receiveShadow = true; m.rotation.y = ITEMS[id].model.rot || 0; g.add(m); });
  g.position.set(x + .5, .03, z + .5); // 稍微抬高，地毯類薄模型才不會和地面互相閃爍
  return g;
}
// 可放置物：灌溉裝置、家具、生息演算設施。glow＝夜間發光材質（交給主程式調亮度）
const SAPLING_CROWN = acCrown(.5, 5);
const SAPLING_LEAF = realMat({ color: artColor(0x5cb05a), vertexColors: true });
export function makePlaced(id, x, z, stage = 0) {
  if (id === 'sprinkler') return makeSprinkler(x, z);
  if (ITEMS[id]?.model) return makeFurniModel(id, x, z);
  const g = new THREE.Group(), add = (geo, mat, px, py, pz, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const B = GEO.rbox, C = GEO.cyl, S = GEO.smooth;
  const planterBox = (px, pz, w, rice) => {
    add(B, M(0x8a6240), px, .18, pz, w, .36, .55); add(B, M(0x4f321f), px, .37, pz, w - .08, .04, .47);
    // 種植箱裡放與田裡相同的作物模型
    const n = Math.max(2, Math.round(w * 3));
    for (let k = 0; k < n; k++) { const m = makeCropMesh(rice ? 'rice' : 'licorice', rice ? 3 : 2, CROPS[rice ? 'rice' : 'licorice']); m.scale.setScalar(.55); m.position.set(px - w / 2 + (k + .5) * w / n, .38, pz); m.rotation.y = k * 2.1; g.add(m); }
  };
  if (id === 'd_bench' || id === 's_bench') {
    const wood = M(id === 's_bench' ? 0xc89a68 : 0xa77b52);
    add(B, wood, 0, .4, 0, .95, .08, .42); add(B, wood, 0, .7, -.18, .95, .3, .06);
    for (const dx of [-.38, .38]) add(B, id === 's_bench' ? M(0x3a6aa0) : MAT.dark, dx, .2, 0, .08, .4, .38);
  } else if (id === 'd_pot') {
    add(new THREE.CylinderGeometry(.22, .16, .34, 10), M(0xc06a3a), 0, .17, 0);
    add(S, M(0x5aa860), 0, .58, 0, .64, .64, .64); add(S, M(0x6fc070), .12, .82, .05, .4, .4, .4);
  } else if (id === 's_pot') {
    add(new THREE.CylinderGeometry(.26, .2, .4, 12), M(0xe9e2d4), 0, .2, 0); add(C, M(0x2ec4d6), 0, .34, 0, .54, .05, .54);
    add(GEO.cyl6, MAT.trunk, 0, .6, 0, .06, .5, .06); add(S, M(0x4f9a4a), 0, 1.0, 0, .7, .6, .7); add(S, M(0x6ab85a), .1, 1.25, 0, .42, .38, .42);
  } else if (id === 'd_planter') {
    add(B, M(0x8a6240), 0, .18, 0, .9, .36, .55);
    add(B, M(0x4f321f), 0, .37, 0, .82, .04, .47);
    const cols = [0xf7a8c6, 0xffe066, 0xf27c5c, 0xb48cf0, 0xffffff];
    for (let k = 0; k < 8; k++) { add(GEO.crystal, M(0x5aa860), -.33 + (k % 4) * .22, .48, k < 4 ? -.1 : .12, .5, 1, .5); add(new THREE.SphereGeometry(.07, 6, 4), M(cols[k % 5]), -.33 + (k % 4) * .22, .62, k < 4 ? -.1 : .12); }
  } else if (id === 'd_pylon') {
    add(new THREE.CylinderGeometry(.28, .34, .25, 6), MAT.dark, 0, .12, 0);
    add(new THREE.CylinderGeometry(.08, .1, 1.1, 6), M(0xd9dbde), 0, .78, 0);
    const gm = glowMat(0x2ec4d6); g.userData.glow = gm;
    const core = add(new THREE.OctahedronGeometry(.24, 0), gm, 0, 1.55, 0, 1, 1.4, 1); core.userData.spin = true;
  } else if (id === 'd_bbq') {
    add(B, M(0x3a3f47), 0, .55, 0, .9, .28, .55);
    for (const [dx, dz] of [[-.36, -.2], [.36, -.2], [-.36, .2], [.36, .2]]) add(B, MAT.dark, dx, .22, dz, .06, .44, .06);
    const gm = glowMat(0xff7a2a); g.userData.glow = gm;
    add(B, gm, 0, .71, 0, .8, .05, .45);
    add(new THREE.CylinderGeometry(.05, .05, .6, 6), M(0x8a8f98), .3, 1.0, -.2);
  } else if (id === 'd_lamp') {
    // 無主的礦燈：掛在木架上的老式礦燈
    add(B, MAT.trunk, 0, .7, -.1, .08, 1.4, .08); add(B, MAT.trunk, 0, 1.38, .08, .08, .08, .4);
    add(C, M(0x5a5f68), 0, 1.05, .22, .26, .08, .26);
    const gm = glowMat(0xffc860); g.userData.glow = gm;
    add(C, gm, 0, .9, .22, .2, .26, .2); add(C, M(0x5a5f68), 0, .75, .22, .26, .06, .26);
    add(new THREE.TorusGeometry(.08, .015, 4, 10), M(0x5a5f68), 0, 1.2, .22);
  } else if (id === 'd_flowerbed') {
    // 亞麻幼苗：一排剛冒芽的小苗
    add(B, M(0x6b7078), 0, .16, 0, .92, .32, .62); add(B, M(0x4f321f), 0, .33, 0, .84, .04, .54);
    for (let k = 0; k < 10; k++) { const px = -.34 + (k % 5) * .17, pz = k < 5 ? -.12 : .12; add(GEO.crystal, M(0x6ab85a), px, .43, pz, .4, .8, .4); add(S, M(0x8fd06a), px + .03, .5, pz, .06, .03, .1); }
  } else if (id === 'd_greenbox') {
    planterBox(0, 0, .9, true);
  } else if (id === 'm_planterx') {
    planterBox(-.2, -.22, .62, true); planterBox(.22, .2, .62, true);
    add(B, M(0x3a6aa0), .3, .3, -.3, .3, .5, .3); add(C, M(0x2ec4d6), .3, .6, -.3, .12, .12, .12);
  } else if (id === 'd_foliage') {
    add(new THREE.CylinderGeometry(.2, .15, .3, 8), M(0xe9e2d4), 0, .15, 0);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const l = add(new THREE.SphereGeometry(.2, 8, 6), M(0x3f8e4e), Math.cos(a) * .16, .5 + (k % 2) * .12, Math.sin(a) * .16, 1, .35, .6); l.rotation.y = -a; }
    add(S, M(0xf7a8c6), 0, .72, 0, .14, .14, .14);
  } else if (id === 'd_trophy') {
    add(B, M(0x2b2f36), 0, .25, 0, .4, .5, .4);
    const gold = realMat({ color: 0xf4c430, emissive: 0x6a4a10, emissiveIntensity: .4, gradientMap });
    add(new THREE.CylinderGeometry(.05, .08, .25, 8), gold, 0, .62, 0);
    add(new THREE.CylinderGeometry(.2, .08, .3, 10), gold, 0, .88, 0);
    for (const dx of [-.22, .22]) add(new THREE.TorusGeometry(.07, .02, 4, 8), gold, dx, .9, 0);
  } else if (id === 'd_vending') {
    add(B, M(0xe0474c), 0, .8, 0, .8, 1.6, .6);
    const gm = glowMat(0xcfefff); g.userData.glow = gm;
    add(B, gm, -.08, .95, .31, .5, .9, .02);
    for (let k = 0; k < 6; k++) add(B, M([0x2ec4d6, 0xf4c430, 0x7bd88f][k % 3]), -.22 + (k % 3) * .14, .7 + Math.floor(k / 3) * .4, .33, .08, .14, .02);
    add(B, MAT.dark, .28, .55, .31, .12, .5, .02);
  } else if (id === 'd_woodpile') {
    for (let k = 0; k < 6; k++) { const r = k < 3 ? 0 : 1; const l = add(new THREE.CylinderGeometry(.1, .1, .8, 7), MAT.trunk, -.22 + (k % 3) * .22 + r * .11, .1 + r * .18, 0); l.rotation.z = Math.PI / 2; }
  } else if (id.startsWith('d_paint')) {
    for (const dx of [-.25, .25]) { const l = add(B, MAT.trunk, dx, .65, .05, .05, 1.3, .05); l.rotation.x = -.12; }
    const bk = add(B, MAT.trunk, 0, .6, -.2, .05, 1.2, .05); bk.rotation.x = .3;
    add(B, M(0xf2efe6), 0, 1.0, .02, .78, .58, .04);
    const art = ITEMS[id]?.art || 0x3b6f5a;
    add(B, M(art), 0, 1.0, .05, .66, .46, .01);
    add(B, M(0xffffff), -.12, 1.06, .06, .3, .1, .01);
    add(B, MAT.trunk, 0, .68, .08, .8, .05, .1);
  } else if (id === 'sprinkler2') {
    add(B, M(0x4d5560), 0, .12, 0, .6, .24, .6);
    add(new THREE.CylinderGeometry(.05, .05, .5, 6), M(0xb8c2cc), 0, .5, 0);
    const gm = glowMat(0x7bd88f); g.userData.glow = gm;
    const core = add(new THREE.OctahedronGeometry(.16, 0), gm, 0, .82, 0); core.userData.spin = true;
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; const arm = add(B, M(0xb8c2cc), Math.cos(a) * .2, .7, Math.sin(a) * .2, .4, .04, .04); arm.rotation.y = -a; }
  } else if (id === 'd_fountain' || id === 's_fountain') {
    const big = id === 's_fountain';
    add(new THREE.CylinderGeometry(.46, .5, .3, 16), MAT.stone, 0, .15, 0);
    add(new THREE.CylinderGeometry(.4, .4, .04, 16), MAT.water, 0, .3, 0);
    add(new THREE.CylinderGeometry(.08, .1, .55, 8), MAT.stone, 0, .55, 0);
    if (big) { add(C, MAT.stone, 0, .8, 0, .5, .08, .5); add(C, MAT.water, 0, .85, 0, .42, .02, .42); const gm = glowMat(0x7fe3f0); g.userData.glow = gm; add(new THREE.OctahedronGeometry(.12, 0), gm, 0, 1.05, 0).userData.spin = true; }
    else add(new THREE.SphereGeometry(.14, 10, 6), MAT.water, 0, .88, 0);
  } else if (id === 's_memorial') {
    // 「紀念」：擺滿強敵象徵物的展示架
    add(B, M(0x3d424b), 0, .5, -.1, .95, 1, .4); add(B, M(0x2b2f36), 0, 1.02, -.1, 1, .05, .45);
    for (const y of [.35, .7]) add(B, M(0x8a6a4a), 0, y, .02, .9, .04, .3);
    add(GEO.crystal, M(0xff8a2a), -.28, .5, .02, 1, 1.6, 1); add(GEO.rock, M(0x6a6a70), .05, .48, .02, .35, .3, .3);
    add(GEO.coneS, M(0xe8dcc0), .3, .5, .02, .12, .25, .12); add(B, M(0xe0474c), -.2, .82, .02, .2, .18, .12); add(S, M(0x7fe3f0), .2, .84, .02, .18, .18, .18);
    add(B, M(0xf4c430), 0, 1.15, -.1, .5, .18, .04);
  } else if (id === 's_heart') {
    add(C, M(0x3d424b), 0, .2, 0, .6, .4, .6); add(C, M(0xf4c430), 0, .42, 0, .64, .05, .64);
    const gm = glowMat(0xff7a2a); g.userData.glow = gm;
    const h = add(new THREE.OctahedronGeometry(.25, 0), gm, 0, .85, 0, 1, 1.3, 1); h.userData.spin = true;
    add(S, M(0x3a3a40), 0, .55, 0, .45, .25, .38);
  } else if (id === 'm_pump') {
    // 蟹蟹抽水泵：螃蟹造型的抽水機
    add(S, M(0xe0703a), 0, .35, 0, .8, .45, .65); add(S, M(0xf4c430), 0, .45, 0, .45, .2, .4);
    for (const s of [-1, 1]) { add(S, M(0xe0703a), s * .45, .3, .25, .25, .2, .22); add(GEO.crystal, M(0xe0703a), s * .55, .35, .38, .8, .8, .8); for (let k = 0; k < 3; k++) add(B, M(0xb85a2a), s * (.3 + k * .06), .12, -.15 + k * .12, .35, .04, .04).rotation.z = s * .6; }
    for (const s of [-1, 1]) add(S, MAT.dark, s * .12, .6, .25, .06, .06, .06);
    const p = add(C, M(0x8a9099), 0, .25, -.55, .12, .6, .12); p.rotation.x = Math.PI / 2;
    add(C, M(0x2ec4d6), 0, .75, -.1, .14, .3, .14);
  } else if (id === 'm_smelt1' || id === 'm_smelt2' || id === 'm_smelt3') {
    const accent = { m_smelt1: 0x9aa8b8, m_smelt2: 0xc4c0b8, m_smelt3: 0xa07040 }[id];
    add(B, M(0x5a5f68), 0, .3, 0, .85, .6, .75); add(B, M(accent), 0, .62, 0, .9, .06, .8);
    add(C, M(0x3d424b), -.1, .82, 0, .45, .4, .45);
    const gm = glowMat(0xff6a2a); g.userData.glow = gm; add(C, gm, -.1, 1.03, 0, .36, .03, .36);
    add(C, M(0x6a7078), .3, 1.1, -.2, .16, 1, .16); add(B, M(0xf4c430), 0, .3, .38, .5, .06, .02);
    add(B, M(0x26292e), -.1, .25, .38, .3, .25, .02);
  } else if (id === 'm_wood' || id === 'm_stone' || id === 'm_iron') {
    const top = { m_wood: 0x7a5236, m_stone: 0x9a948a, m_iron: 0x6a7a8a }[id];
    add(B, M(0x3d424b), 0, .3, 0, .9, .6, .9); add(B, M(0xf4c430), 0, .62, 0, .92, .05, .92);
    for (const [px, pz] of [[-.35, -.35], [.35, -.35], [-.35, .35], [.35, .35]]) add(B, M(0x5a5f68), px, 1.05, pz, .06, .9, .06);
    add(B, M(0x2b2f36), 0, 1.5, 0, .8, .12, .8);
    if (id === 'm_wood') { const saw = add(C, M(0xd9dbde), 0, .9, .2, .5, .03, .5); saw.rotation.x = Math.PI / 2; const l = add(C, M(top), 0, .78, -.1, .2, .7, .2); l.rotation.z = Math.PI / 2; }
    else { add(C, M(0x8a9099), 0, 1.1, 0, .12, .7, .12); add(GEO.rock, M(top), 0, .78, 0, .7, .5, .6); }
    const gm = glowMat(0x5ee6f0); g.userData.glow = gm; add(B, gm, .3, .4, .46, .2, .08, .02);
  } else if (id === 'm_pen' || id === 'm_pen2') {
    // 獸欄：3×3 圍欄＋飼料槽＋後方的小棚
    const big = id === 'm_pen2', wood = M(big ? 0x8a6a4a : 0xc8a878), r = 1.42;
    for (let k = 0; k <= 6; k++) { const t = -r + k * (2 * r / 6); for (const [px, pz] of [[t, -r], [t, r], [-r, t], [r, t]]) { if (Math.abs(pz - r) < .01 && Math.abs(px) < .3) continue; add(B, wood, px, .32, pz, .1, .64, .1); } }
    for (const y of [.25, .5]) { add(B, wood, 0, y, -r, 2 * r, .06, .05); add(B, wood, -r, y, 0, .05, .06, 2 * r); add(B, wood, r, y, 0, .05, .06, 2 * r); add(B, wood, -.85, y, r, 1.15, .06, .05); add(B, wood, .85, y, r, 1.15, .06, .05); }
    add(B, M(0x8a6240), .8, .15, .9, .8, .22, .3); add(B, M(0xe0c060), .8, .27, .9, .7, .04, .22);
    add(B, M(big ? 0x3a3f4a : 0x7a5236), -.6, 1.1, -1, 1.5, .08, .9).rotation.x = .25;
    for (const px of [-1.25, .05]) add(B, wood, px, .55, -1.3, .08, 1.1, .08);
    add(B, M(0xe0c060), -.6, .12, -1.0, 1.1, .1, .6);
    if (big) { add(B, M(0x2ec4d6), 0, .66, r, .6, .1, .04); }
  } else if (id === 'm_trap' || id === 'm_trap2') {
    const bar = M(id === 'm_trap2' ? 0x8a9099 : 0x7a5236);
    add(B, M(0x5a3a24), 0, .04, 0, .8, .08, .6);
    for (let k = 0; k < 6; k++) { add(B, bar, -.35 + k * .14, .3, .28, .03, .5, .03); add(B, bar, -.35 + k * .14, .3, -.28, .03, .5, .03); }
    add(B, bar, 0, .56, 0, .8, .04, .6);
    add(S, M(0xe5552f), 0, .14, 0, .16, .12, .16);
    if (id === 'm_trap2') add(B, M(0xf4c430), 0, .58, 0, .3, .03, .3);
  } else if (ITEMS[id]?.type === 'sapling') {
    // 果樹：stage 0 樹苗、1 小樹、2 成樹（成樹掛上當季顏色的果實點綴）
    const k = [.35, .65, 1][stage], fruit = FRUITS[ITEMS[id].fruit];
    add(GEO.cyl6, MAT.trunk, 0, .45 * k, 0, .1 * k + .03, .9 * k, .1 * k + .03);
    // 樹冠用與野外樹木相同的葉片卡
    add(SAPLING_CROWN, SAPLING_LEAF, 0, 1.05 * k + .1, 0, 1.1 * k, .9 * k, 1.1 * k);
    add(SAPLING_CROWN, SAPLING_LEAF, .18 * k, 1.35 * k + .1, .1 * k, .7 * k, .6 * k, .7 * k);
    if (stage === 2) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(S, M(fruit.hex), Math.cos(a) * .48, 1.05 + (i % 2) * .25, Math.sin(a) * .48, .14, .14, .14); }
  } else if (id === 'm_keg') {
    // 發酵槽：木桶＋鐵箍＋龍頭
    const wood = M(0xa8743f);
    add(new THREE.CylinderGeometry(.34, .34, .8, 12), wood, 0, .42, 0); add(new THREE.CylinderGeometry(.38, .38, .3, 12), wood, 0, .42, 0);
    for (const y of [.14, .7]) add(new THREE.CylinderGeometry(.36, .36, .05, 12), M(0x5a5f68), 0, y, 0);
    add(C, M(0x8a9099), 0, .3, .4, .08, .1, .08).rotation.x = Math.PI / 2; add(C, M(0xf4c430), 0, .86, 0, .2, .04, .2);
  } else if (id === 'm_jar') {
    // 保存罐：玻璃罐＋蓋子
    add(new THREE.CylinderGeometry(.28, .3, .62, 12), realMat({ color: 0xbfe6ea, gradientMap, transparent: true, opacity: .55 }), 0, .32, 0);
    add(new THREE.CylinderGeometry(.24, .26, .38, 12), M(0xe5552f), 0, .24, 0);
    add(C, M(0x5a5f68), 0, .68, 0, .3, .08, .3); add(B, M(0xf2ead8), 0, .4, .29, .3, .16, .01);
  } else if (id === 'm_lure') {
    add(B, M(0x5a5f68), 0, .4, 0, .08, .8, .08); add(C, M(0x3d424b), 0, .04, 0, .4, .08, .4);
    const gm = glowMat(0xff8a2a); g.userData.glow = gm;
    add(new THREE.OctahedronGeometry(.14, 0), gm, 0, .92, 0, 1, 1.3, 1).userData.spin = true;
  }
  g.position.set(x + .5, 0, z + .5);
  return g;
}

// 野外的蟲：源石蟲造型（橢圓身體＋背上晶體），會飛的加一對翅膀
const bugGeo = { body: new THREE.SphereGeometry(.13, 10, 7), crys: new THREE.OctahedronGeometry(.07, 0), wing: new THREE.PlaneGeometry(.22, .12) };
export function makeBug(def) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const body = new THREE.Mesh(bugGeo.body, M(def.col[0])); body.scale.set(1.25, .7, .9); body.position.y = .09; body.castShadow = true; inner.add(body);
  const cm = realMat({ color: def.col[1], emissive: def.col[1], emissiveIntensity: def.night ? .9 : .35, gradientMap });
  for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(bugGeo.crys, cm); c.position.set(-.06 + k * .06, .17 + (k === 1 ? .03 : 0), 0); c.scale.set(.8, 1.3, .8); inner.add(c); }
  const eye = new THREE.Mesh(new THREE.SphereGeometry(.025, 6, 4), MAT.dark); eye.position.set(.15, .12, 0); inner.add(eye);
  if (def.fly) {
    const wm = realMat({ color: 0xffffff, transparent: true, opacity: .6, side: THREE.DoubleSide });
    for (const s of [-1, 1]) { const w = new THREE.Mesh(bugGeo.wing, wm); w.position.set(0, .2, s * .1); w.rotation.x = Math.PI / 2 + s * .4; w.userData.wing = s; inner.add(w); }
  }
  g.userData.inner = inner;
  return g;
}

// 獸欄裡的狩獵物：跳獸、苔生獸、岩殼蟹、熒羽獸的簡化造型（正面朝 +z）
export function makeAnimal(d) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const add = (geo, col, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, typeof col === 'number' ? M(col) : col); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; inner.add(m); return m; };
  const S = GEO.smooth, B = GEO.rbox;
  // 眼睛加反光點、臉頰加淡紅，讓動物有神
  const eyes = (y, z, w) => { for (const s of [-1, 1]) { add(S, 0x1a1a20, s * w, y, z, .07, .08, .05); add(S, 0xffffff, s * w + .012, y + .02, z + .022, .022, .022, .012); add(S, 0xf0a0a0, s * (w + .05), y - .05, z - .01, .06, .035, .03); } };
  if (d.shape === 'hopper') {
    add(S, d.body, 0, .38, 0, .5, .45, .62); add(S, d.belly, 0, .32, .12, .36, .3, .4);
    add(S, d.body, 0, .62, .3, .36, .34, .34); eyes(.66, .46, .09);
    for (const s of [-1, 1]) { add(GEO.coneS, d.horn, s * .1, .9, .26, .07, .3, .07).rotation.z = -s * .3; add(S, d.body, s * .16, .18, -.15, .16, .3, .3); }
    add(S, d.belly, 0, .4, -.32, .14, .14, .14);
  } else if (d.shape === 'moss') {
    add(S, d.body, 0, .4, 0, .7, .5, .8); add(S, d.belly, 0, .62, -.05, .55, .25, .6);
    for (let k = 0; k < 5; k++) add(S, k % 2 ? 0x6ab85a : 0x4f9a4a, Math.cos(k * 1.3) * .18, .72, Math.sin(k * 1.3) * .2, .2, .14, .2);
    add(S, d.body, 0, .45, .42, .34, .3, .3); eyes(.5, .56, .1);
    for (const s of [-1, 1]) { add(GEO.coneS, d.horn, s * .15, .62, .45, .07, .2, .07).rotation.z = -s * .9; for (const zz of [-.22, .22]) add(B, d.body, s * .22, .12, zz, .12, .24, .12); }
  } else if (d.shape === 'crab') {
    add(S, d.body, 0, .25, 0, .7, .3, .55); add(GEO.rock, d.belly, 0, .4, -.05, .9, .55, .8);
    if (d.horn === 0x9ff0ff) for (let k = 0; k < 3; k++) add(GEO.crystal, realMat({ color: 0x9ff0ff, emissive: 0x9ff0ff, emissiveIntensity: .4, gradientMap }), -.1 + k * .1, .55, -.05, .7, 1.2, .7);
    eyes(.38, .26, .1);
    for (const s of [-1, 1]) { add(S, d.horn, s * .38, .22, .25, .2, .16, .2); add(GEO.crystal, d.horn, s * .45, .25, .38, .9, .7, .9); for (let k = 0; k < 3; k++) add(B, d.body, s * .32, .1, -.15 + k * .12, .3, .04, .04).rotation.z = s * .5; }
  } else if (d.shape === 'bird') {
    add(S, d.body, 0, .38, 0, .48, .45, .55); add(S, d.belly, 0, .34, .12, .34, .32, .36);
    add(S, d.body, 0, .64, .18, .3, .3, .3); eyes(.68, .31, .07);
    add(GEO.coneS, 0xf4c430, 0, .63, .36, .06, .14, .06).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { add(S, d.body, s * .25, .42, -.02, .12, .26, .36).rotation.z = s * .3; add(B, 0xe8a030, s * .1, .08, 0, .04, .16, .04); }
    const tail = realMat({ color: d.horn, emissive: d.horn, emissiveIntensity: .5, gradientMap });
    add(S, tail, 0, .45, -.3, .14, .2, .26);
  }
  g.scale.setScalar(d.s || 1);
  g.userData.inner = inner;
  return g;
}

// 節慶攤位：桌子、帆布頂、三角旗串（節慶當天才出現在廣場）
export function makeFestBooth(kind) {
  const g = new THREE.Group(), col = kind === 'bugfest' ? 0xf4a030 : 0x2e8ad6;
  const add = (geo, c, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, typeof c === 'number' ? M(c) : c); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
  add(GEO.box, 0x8a5a3a, 0, .45, 0, 1.8, .1, .7); add(GEO.box, 0xf0e8d8, 0, .25, .34, 1.8, .4, .03);
  add(GEO.box, col, 0, .25, .36, 1.8, .12, .03);
  for (const s of [-1, 1]) for (const zz of [-.3, .3]) add(GEO.box, 0x5a5a62, s * .85, .9, zz, .06, 1.8, .06);
  for (let k = 0; k < 4; k++) add(GEO.box, k % 2 ? 0xffffff : col, -.675 + k * .45, 1.82, 0, .45, .06, .9);
  for (let k = 0; k < 7; k++) add(GEO.coneS, [col, 0xffffff, 0xff6a7a][k % 3], -.81 + k * .27, 1.66, .46, .1, .16, .03).rotation.x = Math.PI;
  // 桌上：瓶子／魚箱
  if (kind === 'bugfest') for (let k = 0; k < 3; k++) add(GEO.ball, glowMat(0x9ff0a0), -.5 + k * .5, .6, 0, .14, .18, .14);
  else for (let k = 0; k < 2; k++) add(GEO.box, 0x3a6a9a, -.35 + k * .7, .6, 0, .45, .2, .35);
  return g;
}

// 信箱：羅德島配色的金屬信箱，有信時旗子立起來
export function makeMailbox() {
  const g = new THREE.Group();
  const add = (geo, c, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, typeof c === 'number' ? M(c) : c); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
  add(GEO.box, 0x3a3f4a, 0, .45, 0, .08, .9, .08);
  add(GEO.box, 0xe8e4dc, 0, .98, 0, .34, .26, .5); add(GEO.box, 0x2ec4d6, 0, .98, .26, .3, .04, .02);
  add(GEO.box, 0x24282f, 0, 1.12, 0, .36, .04, .52);
  const flag = new THREE.Group(); flag.position.set(.2, .98, -.1); g.add(flag);
  const pole = new THREE.Mesh(GEO.box, M(0x3a3f4a)); pole.scale.set(.03, .3, .03); pole.position.y = .15; flag.add(pole);
  const cloth = new THREE.Mesh(GEO.box, M(0xe0474c)); cloth.scale.set(.03, .1, .14); cloth.position.set(0, .26, .07); flag.add(cloth);
  g.userData.flag = flag;
  return g;
}
// 漂流瓶：沙灘上斜插的瓶子，裡面捲著紙條
export function makeBottle() {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const glass = realMat({ color: 0x9fe0d0, gradientMap, transparent: true, opacity: .75 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .3, 10), glass); b.position.y = .15; inner.add(b);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(.04, .06, .1, 8), glass); n.position.y = .35; inner.add(n);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .05, 8), M(0x8a5a3a)); c.position.y = .42; inner.add(c);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .2, 8), M(0xf4ecd8)); p.position.y = .15; inner.add(p);
  inner.rotation.z = .9; inner.position.y = .06;
  return g;
}
// 埋沒金屬箱的位置：地面的十字裂痕
export function makeDigSpot() {
  const g = new THREE.Group(), m = M(0x4a3020), light = M(0x8a6a4a);
  for (const r of [Math.PI / 4, -Math.PI / 4]) { const b = new THREE.Mesh(GEO.box, m); b.scale.set(.6, .02, .07); b.rotation.y = r; b.position.y = .01; g.add(b); }
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .3; const p = new THREE.Mesh(GEO.rock, light); p.scale.setScalar(.12); p.position.set(Math.cos(a) * .3, .02, Math.sin(a) * .3); g.add(p); }
  return g;
}

export function makeSprinkler(x, z) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.2, .26, .2, 8), M(0x4d5560)); base.position.y = .1; g.add(base);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .35, 6), M(0xb8c2cc)); pipe.position.y = .37; g.add(pipe);
  const head = new THREE.Mesh(new THREE.OctahedronGeometry(.12, 0), glowMat(0x2ec4d6)); head.position.y = .58; g.add(head);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  g.position.set(x + .5, 0, z + .5);
  return g;
}
