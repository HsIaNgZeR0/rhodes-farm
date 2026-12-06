// 羅德島田園記：主程式（場景、玩家、幹員、農務、時間與存檔）
import * as THREE from '../vendor/three.module.min.js';
import { ITEMS, CROPS, ROCKS, RECIPES, SHOP, UPGRADES, NPCS, PLAYABLE, ICON, WEEK, FISH, SEA_FISH, SKILLS, SKILL_XP, DEX_REWARDS, STATIONS, ASSIGN_MIN_TRUST, BASIC_FURNITURE, CATALOG, PAINTINGS, BLACK, WANTED, MERCHANTS, UNLOCKS, MBOX, BUGS, LURE_BUGS, MIGRATE, REFUND, CROP_MIGRATE, TREASURE, BUNDLES, BUNDLE_FINAL, ANIMALS, TRAP_TABLE, FESTIVALS, FRUITS, TREE_DAYS, PROCESS, QUALITY_BASE, MUSEUM_MINERALS, MUSEUM_REWARDS } from './data.js';
import { W, H, T, FARM, BUILDINGS, SPOTS, generate, buildScene, key, inFarm, rng, makeCrop, makeRock, makePlaced, makeDigSpot, makeFestBooth, makeMailbox, makeBottle, windowMat, tileTop, regionOf, isSea } from './world.js';
import { ChibiAtlas } from './chibi.js';
import { Post, makeSky } from './look.js';
import { UI } from './ui.js';
import { InteractionHints } from './interaction-hints.js';
import { WHEEL_MAX, normalizeWheel, insertWheel } from './wheel-config.js';
import { createCreature, updateCreatures, updateCreaturePreviews, warmCreatures } from './creatures.js';
import { installLifeSystems } from './life-systems.js';
import { installVisitors } from './visitor-systems.js';
import { installExpeditions } from './expedition-systems.js';
import { installFood } from './food-systems.js';
import { TOWN } from './town-data.js';
import { installFrontier } from './frontier-systems.js';
import { installTown } from './town-systems.js';
import { installFurniture } from './furniture-systems.js';
import { installRoomRenderer } from './room-renderer.js';
import { installOutings } from './outing-systems.js';
import { installCompanions } from './companion-systems.js';
import { installMoments } from './moment-systems.js';
import { installStory } from './story-systems.js';
import { installAnimals } from './animal-systems.js';
import { installHearts } from './heart-systems.js';
import { installDorm } from './dorm-systems.js';

const SAVE_KEY = 'rhodesFarm.save.v1';
const MIN_PER_SEC = 2 / 3;          // 遊戲分鐘／現實秒；完整一天（20 小時）約 30 分鐘
const DAY_START = 360, DAY_END = 1560; // 06:00 ～ 隔日 02:00
const REACH = 1.75;

const G = window.RF = { ITEMS, CROPS, RECIPES, SHOP, UPGRADES, NPCS, PLAYABLE, ICON, WEEK, FISH, SEA_FISH, SKILLS, SKILL_XP, DEX_REWARDS, STATIONS, ASSIGN_MIN_TRUST, FURNITURE: BASIC_FURNITURE, CATALOG, PAINTINGS, MERCHANTS, UNLOCKS, BUGS, state: null, npcs: [], paused: true };

// ───────── 渲染器與場景 ─────────
const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
// 正式站關閉同步的著色器錯誤檢查（它會強迫每次編譯等 GPU 完成，造成卡頓）；本機開發保留以便除錯
renderer.debug.checkShaderErrors = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd8f0);
scene.fog = new THREE.Fog(0x9fd8f0, 60, 180);
const camera = new THREE.PerspectiveCamera(32, 1, .5, 400);
G.scene = scene; G.camera = camera; // 測試掛鉤
// 自由視角：yaw＝水平旋轉（0＝從南方看）、pitch＝俯角、dist＝距離
const cam = { yaw: 0, pitch: .68, dist: 18.5, tYaw: 0, tPitch: .68, tDist: 18.5 };
const CAM_LIMIT = { pMin: .28, pMax: 1.35, dMin: 7, dMax: 30 };
const screenSign = (dx, dz) => Math.sign(dx * Math.cos(cam.yaw) - dz * Math.sin(cam.yaw)) || 1;
const hemi = new THREE.HemisphereLight(0xeef6ff, 0x8a9670, 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff3dd, 2.2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 });
sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
scene.add(sun, sun.target);
const post = new Post(renderer);
const sky = makeSky(scene);
G.post = post;

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  post.setSize(w, h, renderer.getPixelRatio());
  camera.fov = w < h ? 44 : 32; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const map = generate();
const world = buildScene(scene, map);
const texLoader = new THREE.TextureLoader();
const texCache = new Map();
const iconTex = id => { if (!texCache.has(id)) { const t = texLoader.load(ICON(id)); t.colorSpace = THREE.SRGBColorSpace; texCache.set(id, t); } return texCache.get(id); };

// ───────── 狀態 ─────────
function newState(char) {
  const inv = Array(30).fill(null);
  [['hoe', 1], ['can', 1], ['axe', 1], ['pick', 1], ['rod', 1], ['net', 1], ['seed_rice', 10], ['seed_licorice', 10], ['biscuit', 3], ['m_trap', 1]].forEach(([id, n], i) => inv[i] = { id, n });
  const npc = {}; for (const n of NPCS) npc[n.id] = { trust: 0, talk: 0, gift: 0, got: [] };
  return {
    v: 2, relics: [], mach: {}, pens: {}, treasure: [], marked: [], bundles: {}, fest: null, char: 'amiya', day: 1, skills: { farm: 0, mine: 0, forage: 0, fish: 0, bug: 0 }, seen: {}, dexGot: [], assign: {}, craftOut: [], unlocked: [], hold: 'hoe', recent: [], time: DAY_START, money: 500, sanity: 175, maxSan: 175, staminaRebalance:1, relaxedPace:1, inv,
    soil: {}, removed: {}, placed: {}, forage: {}, water: 20, tools: { can: 0, hoe: 0, pick: 0, axe: 0, rod: 0, net: 0 },
    npc, requests: [], bin: [], weather: 'sun', px: TOWN.home[0], pz: TOWN.home[1], clinic: 0, stats: { earned: 0, harvested: 0, shipped: 0 },
  };
}
const S = () => G.state;

// ───────── 背包 ─────────
G.count = id => S().inv.reduce((a, s) => a + (s && s.id === id ? s.n : 0), 0);
// 交易前試算容量；製作時連同即將消耗的材料一起計算，不更動實際背包。
G.canReceive = (id, n = 1, consumed = []) => {
  const it = ITEMS[id];
  if (!it || !Number.isSafeInteger(n) || n <= 0) return false;
  if (it.type === 'relic' || it.type === 'permit') return true;
  const inv = S().inv.map(s => s && { ...s });
  for (const [mat, amount] of consumed) {
    let left = amount;
    for (let i = inv.length - 1; i >= 0 && left > 0; i--) {
      const s = inv[i]; if (!s || s.id !== mat) continue;
      const used = Math.min(left, s.n); s.n -= used; left -= used;
      if (!s.n) inv[i] = null;
    }
  }
  if (it.type !== 'tool' && inv.some(s => s?.id === id)) return true;
  return inv.filter(s => !s).length >= (it.type === 'tool' ? n : 1);
};
G.addItem = (id, n = 1, quiet) => {
  const inv = S().inv; let left = n;
  if (!ITEMS[id] || !Number.isSafeInteger(n) || n<=0) return 0;
  if (ITEMS[id].type === 'relic' || ITEMS[id].type === 'permit') {
    if (!S().relics.includes(id)) { S().relics.push(id); markSeen(id); UI.toast(ITEMS[id].icon, `${ITEMS[id].type === 'relic' ? '獲得遺物' : '取得分佈圖'}：${ITEMS[id].name}（${ITEMS[id].desc}）`); }
    else G.money(1500, true);
    return n;
  }
  if (ITEMS[id].type !== 'tool') for (const s of inv) if (s && s.id === id) { s.n += left; left = 0; break; }
  while (left > 0) { const i = inv.indexOf(null); if (i < 0) break; inv[i] = { id, n: ITEMS[id].type === 'tool' ? 1 : left }; left -= inv[i].n; }
  if (left > 0) UI.toast(null, '背包已滿！');
  if (!quiet && n - left > 0) UI.toast(ITEMS[id].icon, `${ITEMS[id].name} ×${n - left}`);
  if (n - left > 0) markSeen(id);
  UI.hotbar(); return n - left;
};

// 一次性獎勵與已消耗的資源：背包放不下就送倉庫，避免永久遺失。
G.grantItem=(id,n=1)=>{if(!ITEMS[id]||!Number.isSafeInteger(n)||n<=0)return 0;const got=G.addItem(id,n,true),left=n-got;if(left){const s=S();s.storage||={};s.storage[id]=(s.storage[id]||0)+left;markSeen(id);UI.toast(ITEMS[id].icon,ITEMS[id].name+' ×'+left+' 已送入倉庫。');}return n;};

// ───────── 圖鑑 ─────────
G.dexIds = () => Object.keys(ITEMS).filter(id => ITEMS[id].type !== 'tool' && ITEMS[id].type !== 'seed' && ITEMS[id].type !== 'sapling' && !ITEMS[id].q);
G.dexCount = () => G.dexIds().filter(id => S().seen[id]).length;
function markSeen(id) {
  const s = S(); if (s.seen[id] || ITEMS[id].type === 'tool' || ITEMS[id].type === 'seed') return;
  s.seen[id] = s.day;
  UI.toast(ITEMS[id].icon, `圖鑑新增：${ITEMS[id].name}`);
  const n = G.dexCount();
  for (const r of DEX_REWARDS) if (n >= r.n && !s.dexGot.includes(r.n)) {
    s.dexGot.push(r.n);
    if (r.money) G.money(r.money);
    if (r.san) s.maxSan += r.san;
    if (r.item) G.grantItem(r.item[0], r.item[1], true);
    UI.toast('GOLD', `圖鑑收集 ${r.n} 種！獲得 ${r.text}`);
  }
}

// ───────── 技能 ─────────
G.skillLv = k => { const xp = S().skills[k] || 0; let lv = 0; while (lv < SKILL_XP.length && xp >= SKILL_XP[lv]) lv++; return lv; };
G.gainXp = (k, n) => {
  const s = S(), before = G.skillLv(k);
  s.skills[k] = (s.skills[k] || 0) + n;
  const after = G.skillLv(k);
  if (after > before) { s.maxSan += 2; UI.toast('AP_GAMEPLAY', `${SKILLS[k].name}升到 Lv.${after}！理智上限 +2`); UI.hud(true); }
};
const chance = p => Math.random() < p;

// ───────── 舒適度（家具） ─────────
G.comfort = () => Object.values(S().placed).reduce((a, id) => a + (ITEMS[id]?.comfort || 0), 0);
G.maxSan = () => S().maxSan + Math.min(40, G.comfort() * 2);
G.removeItem = (id, n = 1) => {
  if (!ITEMS[id] || !Number.isSafeInteger(n) || n<=0 || G.count(id) < n) return false;
  const inv = S().inv;
  for (let i = inv.length - 1; i >= 0 && n > 0; i--) { const s = inv[i]; if (s && s.id === id) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) inv[i] = null; } }
  UI.hotbar(); return true;
};
// 星露谷：銀星／金星作物照樣能交委託、做料理（先用一般品質，再用高品質）
G.variants = id => [id, id + '_q1', id + '_q2'].filter(x => ITEMS[x]);
G.countAny = id => G.variants(id).reduce((a, x) => a + G.count(x), 0);
G.removeAny = (id, n = 1) => {
  if (!ITEMS[id] || !Number.isSafeInteger(n) || n<=0 || G.countAny(id) < n) return false;
  for (const x of G.variants(id)) { const k = Math.min(n, G.count(x)); if (k) { G.removeItem(x, k); n -= k; } }
  return true;
};
// 手持道具（動森式）：記住「拿著什麼」而不是第幾格，用完就自動變空手
G.selected = () => {
  const s = S(); if (!s.hold) return null;
  const sl = s.inv.find(x => x && x.id === s.hold);
  if (!sl) { s.hold = null; return null; }
  return sl;
};
G.holdItem = id => {
  const s = S(); s.hold = id || null;
  if (id && ITEMS[id].type !== 'tool') { s.recent = [id, ...s.recent.filter(x => x !== id)].slice(0, 5); }
  UI.hotbar();
};
const TOOL_ORDER = ['hoe', 'can', 'axe', 'pick', 'rod', 'net'];
// 自訂輪盤沿用舊存檔道具 ID，取得過的道具不需重新獲得。
G.WHEEL_MAX = WHEEL_MAX;
G.wheelItems = () => S().wheelSlots.map(id => id && G.count(id) ? id : null);
G.setWheelSlot = (id, index) => {
  if (!ITEMS[id] || !G.count(id)) return false;
  const slots = insertWheel(S().wheelSlots, id, index);
  if (!slots) { UI.toast(null, `輪盤最多 ${WHEEL_MAX} 格，請先移除一個快捷項目。`); return false; }
  S().wheelSlots = slots; UI.hotbar(); return true;
};
G.clearWheelSlot = index => { S().wheelSlots[index] = null; UI.hotbar(); };
G.canCap = () => [20, 40, 60][S().tools.can] || 20;
G.priceOf = id => ITEMS[id].price ?? Math.max(10, Math.round(ITEMS[id].sell * 2.5 / 10) * 10);
// 無效的動作（揮空、敲不動、地上沒東西）不扣理智：先用 G.canAct() 檢查，確定有效果後才 G.spendSanity()
G.canAct = () => { if (S().sanity <= 0) { UI.toast('AP_GAMEPLAY', '理智耗盡，先吃餅乾、調味乾糧或回宿舍休息吧……'); return false; } return true; };
G.spendSanity = c => {
  const s = S();
  if (s.sanity <= 0) { UI.toast('AP_GAMEPLAY', '理智耗盡，先吃點東西或回去休息吧……'); return false; }
  const skill = s.hold === 'pick' ? 'mine' : s.hold === 'axe' ? 'forage' : ['hoe','can'].includes(s.hold) ? 'farm' : null;
  const reduction = Math.min(.6, (skill ? G.perk(skill,'energy') : 0) + G.foodBonus('energy'));
  s.sanity = Math.max(0, s.sanity - c * (1 - reduction));
  if (s.sanity === 0) UI.toast('AP_GAMEPLAY', '理智見底了！動作會變慢。');
  return true;
};
G.money = d => { S().money += d; UI.hud(true); };

// ───────── 物件與地塊 ─────────
const rockMeshes = new Map(), cropMeshes = new Map(), placedMeshes = new Map(), forageMeshes = new Map();
const objAt = (x, z) => { const o = map.objs.get(key(x, z)); return o && !o.removed ? o : null; };
const tileAt = (x, z) => G.dormTile?.(x, z) ?? ((x < 0 || z < 0 || x >= W || z >= H) ? -1 : map.tiles[z][x]);
function blocked(x, z) {
  const t = tileAt(x, z);
  if (t < 0 || t === T.WATER) return true;
  const k = key(x, z);
  if (map.blockStatic.has(k) || G.visitorBlocked?.(x,z) || G.expeditionBlocked?.(x,z) || G.townBlocked?.(x,z) || G.frontierBlocked?.(x,z) || G.companionBlocked?.(x,z) || G.dormBlocked?.(x,z) || S()?.placed[k] || S()?.foot?.[k]) return true;
  return !!objAt(x, z);
}
G.blocked = blocked;
function walkable(px, pz, r = .26) {
  for (const [dx, dz] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (blocked(Math.floor(px + dx), Math.floor(pz + dz))) return false;
  return true;
}

function refreshObjects() {
  renderer.shadowMap.needsUpdate = true;
  const s = S();
  for (const o of map.objs.values()) {
    if (o.type === 'fence') continue;
    const k = key(o.x, o.z), gone = s.removed[k] != null;
    o.removed = gone;
    if (o.type === 'tree') { gone ? world.hideTree(o) : world.showTree(o); o.hp = 3; o.faded = false; }
    if (o.type === 'rock') {
      o.hp = ROCKS[o.kind].hp;
      let m = rockMeshes.get(k);
      if (!m) { m = makeRock(o); scene.add(m); rockMeshes.set(k, m); }
      m.visible = !gone;
    }
  }
  refreshSoil();
  for (const [k, m] of placedMeshes) if (!s.placed[k]) { m.removeFromParent(); placedMeshes.delete(k); }
  for (const [k, id] of Object.entries(s.placed)) {
    const st = ITEMS[id]?.type === 'sapling' ? treeStage(k) : 0, old = placedMeshes.get(k);
    if (old && (old.userData.stage !== st || old.userData.itemId !== id)) { old.removeFromParent(); placedMeshes.delete(k); }
    if (!placedMeshes.has(k)) { const [x, z] = k.split(',').map(Number); const m = makePlaced(id, x, z, st); m.userData.stage = st; m.userData.itemId=id; m.userData.spinners=[];m.traverse(c=>{if(c.userData.spin)m.userData.spinners.push(c);}); m.rotation.y = 0; scene.add(m); placedMeshes.set(k, m); }
  }
  for (const [k, m] of forageMeshes) if (!s.forage[k]) { scene.remove(m); forageMeshes.delete(k); }
  for (const [k, id] of Object.entries(s.forage)) if (!forageMeshes.has(k)) {
    const [x, z] = k.split(',').map(Number);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(ITEMS[id].icon), alphaTest: .3 }));
    sp.scale.set(.6, .6, .6); sp.position.set(x + .5, .5, z + .5); sp.userData.ph = Math.random() * 6; scene.add(sp); forageMeshes.set(k, sp);
  }
  // 設施產物提示（頭上浮著產物圖示，像星露谷的機器）
  for (const m of outMarks.values()) scene.remove(m); outMarks.clear();
  for (const k of Object.keys(s.placed)) {
    const o = G.machOut(k); if (!o) continue;
    const [x, z] = k.split(',').map(Number), id = Object.keys(o)[0];
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(ITEMS[id].icon), alphaTest: .3 }));
    sp.scale.setScalar(.55); sp.position.set(x + .5, sizeOf(s.placed[k]) > 1 ? 2.2 : 1.6, z + .5); sp.userData.ph = Math.random() * 6; scene.add(sp); outMarks.set(k, sp);
  }
  refreshPens(); refreshTreasure(); refreshBooth(); refreshBottle();
}
const outMarks = new Map();
const BUG_SCALE = .55; // 野外源石蟲的顯示大小（原本 1 太大）
function cropStage(c) { const d = CROPS[c.id].days; return c.age >= d ? 3 : c.age === 0 ? 0 : c.age < d * .5 ? 1 : 2; }
function refreshSoil() {
  renderer.shadowMap.needsUpdate = true;
  const s = S(), list = [];
  for (const [k, v] of Object.entries(s.soil)) { const [x, z] = k.split(',').map(Number); list.push({ x, z, wet: v.wet, fert: v.fert }); }
  world.setSoil(list);
  for (const [k, m] of cropMeshes) { const c = s.soil[k]?.crop; if (!c || m.userData.sig !== c.id + cropStage(c)) { scene.remove(m); cropMeshes.delete(k); } }
  for (const [k, v] of Object.entries(s.soil)) {
    if (!v.crop || cropMeshes.has(k)) continue;
    const [x, z] = k.split(',').map(Number), st = cropStage(v.crop);
    const m = makeCrop(v.crop.id, st); m.position.set(x + .5, .05, z + .5); m.scale.setScalar(1.35); m.rotation.y = (x * 7 + z * 3) % 6;
    m.userData.sig = v.crop.id + st; scene.add(m); cropMeshes.set(k, m);
  }
}

// ───────── 粒子 ─────────
const parts = [];
const pGeo = new THREE.BoxGeometry(.08, .08, .08);
function burst(x, y, z, color, n = 10, up = 2.5) {
  const mat = new THREE.MeshBasicMaterial({ color });
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(pGeo, mat); m.position.set(x, y, z);
    m.userData = { vx: (Math.random() - .5) * 2.4, vy: Math.random() * up + 1, vz: (Math.random() - .5) * 2.4, life: .6 + Math.random() * .4 };
    scene.add(m); parts.push(m);
  }
}
function updateParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const m = parts[i], u = m.userData; u.life -= dt;
    if (u.life <= 0) { scene.remove(m); parts.splice(i, 1); continue; }
    u.vy -= 9 * dt; m.position.x += u.vx * dt; m.position.y = Math.max(.03, m.position.y + u.vy * dt); m.position.z += u.vz * dt;
    m.scale.setScalar(Math.min(1, u.life * 2));
  }
}

// 雨
const RAIN_N = 900;
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RAIN_N * 6), 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xc8dcf0, transparent: true, opacity: .55 }));
rain.frustumCulled = false; scene.add(rain);
const rainDrops = Array.from({ length: RAIN_N }, () => ({ x: Math.random() * 40 - 20, y: Math.random() * 14, z: Math.random() * 40 - 20 }));

// 目標格游標
const cursor = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, .04, 1)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9 }));
scene.add(cursor);

// ───────── 角色 ─────────
let atlas = null, playerAtlas = null;
const player = { x: TOWN.home[0], z: TOWN.home[1], fx: 0, fz: 1, lock: 0, chibi: null, moving: false };

async function spawnActors() {
  // 重開生活時釋放舊角色與圖集，避免重複場景與 WebGL 資源堆積。
  if(player.chibi){scene.remove(player.chibi.group);player.chibi.dispose();}
  for(const a of G.npcs){scene.remove(a.chibi.group);a.chibi.dispose();}
  atlas?.dispose();playerAtlas?.dispose();
  atlas = G.atlas = new ChibiAtlas({ size: 960, cell: 192, fps:24 });
  playerAtlas = G.playerAtlas = new ChibiAtlas({size:256,cell:256,fps:30});
  const me = NPCS.find(n => n.id === S().char);
  player.chibi = await playerAtlas.create(me.char);
  scene.add(player.chibi.group);
  G.npcs = [];
  const R = rng(S().day * 31 + 5);
  await Promise.all(NPCS.filter(n => n.id !== S().char).map(async def => {
    const c = await atlas.create(def.char);
    scene.add(c.group);
    const a = { def, chibi: c, x: 0, z: 0, tx: 0, tz: 0, mode: 'idle', timer: R() * 3, face: 1, talking: false };
    placeNpc(a, R); G.npcs.push(a);
  }));
}
function zoneTile(z, R) {
  for (let k = 0; k < 40; k++) {
    const x = z[0] + Math.floor(R() * (z[2] - z[0] + 1)), y = z[1] + Math.floor(R() * (z[3] - z[1] + 1));
    if (!blocked(x, y) && !S().soil[key(x, y)]) return [x + .5, y + .5];
  }
  return [(z[0] + z[2]) / 2 + .5, (z[1] + z[3]) / 2 + .5];
}
// 被派駐的幹員白天待在崗位附近
const zoneOf = a => { const st = S().assign?.[a.def.id]; return st ? STATIONS[st].zone : a.def.zone; };
function placeNpc(a, R = Math.random) { const [x, z] = zoneTile(zoneOf(a), R); a.x = a.tx = x; a.z = a.tz = z; a.mode = 'idle'; a.timer = 1 + R() * 3; }
G.npcById = id => G.npcs.find(n => n.def.id === id);
const weekday = () => (S().day - 1) % 7;
G.weekday = weekday;
// 商人：營業日＋營業時間；其他幹員：07:00～21:30
G.merchantOpen = def => { const m = def.m, t = S().time; return m.days.includes(weekday()) && t >= m.open && t < m.close; };
const npcPresent = a => { if (a.def.m) return G.merchantOpen(a.def); const t = S().time; return t >= (S().day===1?360:420) && t < 1290; };

function updateNpcs(dt) {
  for (const a of G.npcs) {
    if(G.companionActor?.(a,dt))continue;
    const here = npcPresent(a);
    a.chibi.show(here);
    if (!here) { continue; }
    if (a.talking) { a.chibi.setAnim('Relax'); a.chibi.face(screenSign(player.x - a.x, player.z - a.z)); }
    else if (a.mode === 'walk') {
      const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz);
      if (d < .08) { a.mode = 'idle'; a.timer = 2 + Math.random() * 5; }
      else {
        const sp = 1.5 * dt, nx = a.x + dx / d * Math.min(sp, d), nz = a.z + dz / d * Math.min(sp, d);
        if (walkable(nx, nz, .2)) { a.x = nx; a.z = nz; } else { a.mode = 'idle'; a.timer = 1.5; }
        // 步伐節奏配合實際移速，腳不會在地上滑
        a.chibi.setAnim('Move', true, Math.max(.6, Math.min(1.6, 1.5 * (a.chibi.duration('Move') || 1) / 2.8))); a.chibi.face(screenSign(dx, dz));
      }
    } else {
      a.timer -= dt;
      if (a.mode === 'idle') a.chibi.setAnim('Relax');
      if (a.timer <= 0 && a.def.m) { // 商人：守在攤位前，偶爾整理貨物
        const r = Math.random();
        if (r < .35) { const [x, z] = zoneTile(a.def.zone, Math.random); a.tx = x; a.tz = z; a.mode = 'walk'; }
        else if (r < .6) { a.mode = 'work'; a.timer = 2 + Math.random() * 2; a.chibi.setAction('work',true); }
        else { a.mode = 'idle'; a.timer = 2 + Math.random() * 4; a.chibi.face(screenSign(0, a.def.m.face === 'n' ? -1 : 1) * (Math.random() < .5 ? 1 : -1)); }
      } else if (a.timer <= 0) {
        const r = Math.random(), working = !!S().assign?.[a.def.id];
        if (working && r < .4) { a.mode = 'work'; a.timer = 3 + Math.random() * 3; a.chibi.setAnim('Interact'); }
        else if (a.def.sleepy && !working && r < .45) { a.mode = 'sleep'; a.timer = 8 + Math.random() * 10; a.chibi.setAnim('Sleep'); }
        else if (r < .62) { const [x, z] = zoneTile(zoneOf(a), Math.random); a.tx = x; a.tz = z; a.mode = 'walk'; }
        else if (r < .78 && !a.def.shop) { a.mode = 'sit'; a.timer = 5 + Math.random() * 6; a.chibi.setAnim('Sit'); }
        else { a.mode = 'idle'; a.timer = 2 + Math.random() * 4; }
      }
    }
    a.chibi.group.position.set(a.x, groundY(a.x, a.z), a.z);
  }
}
const groundY = (x, z) => { const t = tileAt(Math.floor(x), Math.floor(z)); return t < 0 ? 0 : Math.max(0, tileTop(t)); };

// ───────── 輸入 ─────────
const keys = new Set();
G.sneakLocked = false;
const joy = { x: 0, z: 0 };
let hoverTile = null, pointerMouse = false;
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  G.sneakLocked = e.getModifierState('CapsLock');
  if (k === 'capslock' && !e.repeat && G.state) UI.toast(null, G.sneakLocked ? '慢行已開啟（Caps Lock）' : '慢行已關閉（Caps Lock）');
  if (UI.wheelOpen()) {
    if (/^[0-9]$/.test(k)) { const w = G.wheelItems(), i = (Number(k) + 9) % 10; if (i < w.length) G.holdItem(w[i]); UI.wheel(false); }
    else if (k === 'escape' || k === 'tab') UI.wheel(false);
    e.preventDefault(); return;
  }
  // 功能列快捷鍵（同一鍵再按關閉；開著終端時按別的分類鍵直接切換）
  if (k === 'p' && !e.repeat && (UI.isFrozen?.() || !G.paused)) { UI.togglePause?.(); e.preventDefault(); return; }
  if (UI.isFrozen?.()) return;
  if (k === 't' && !G.paused && !UI.isOpen() && G.inDorm?.()) { UI.open('dorm'); return; }
  const HOT = { i: 'bag', tab: 'bag', b: 'bag', l: 'quest', o: 'crew', u: 'skill', n: 'dex', g: 'guide', m: 'map', h: 'help', '?': 'help' }[k];
  if (UI.isOpen()) {
    if (k === 'escape') { UI.close(); e.preventDefault(); }
    else if (HOT && ['inv', 'map', 'help'].includes(UI.current())) { UI.hudOpen(HOT); e.preventDefault(); }
    return;
  }
  if (G.paused) return;
  if (fishing && (k === ' ' || k === 'j' || k === 'e' || k === 'k')) {
    e.preventDefault(); G.hold = true;
    if (!e.repeat && fishing.phase !== 'reel') fishAction();
    return;
  }
  keys.add(k);
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (k === ' ' || k === 'j') { useTool(); e.preventDefault(); }
  else if (k === 'e' || k === 'k' || k === 'enter') interact();
  else if (HOT) { UI.hudOpen(HOT); e.preventDefault(); }
  else if (k === 'escape') UI.open('menu');
  else if (/^[0-9]$/.test(k)) { const w = G.wheelItems(), i = (Number(k) + 9) % 10; if (i < w.length) G.holdItem(w[i]); }
  else if (k === 'q' && !e.repeat) { UI.wheel(true, true); e.preventDefault(); }
  else if (k === 'z') cam.tYaw += Math.PI / 4;
  else if (k === 'c') cam.tYaw -= Math.PI / 4;
  else if (k === 'x') { cam.tYaw = Math.round(cam.tYaw / (Math.PI * 2)) * Math.PI * 2; cam.tPitch = .68; cam.tDist = 18.5; }
  else if (k === '-') cam.tDist = Math.min(CAM_LIMIT.dMax, cam.tDist + 2);
  else if (k === '=' || k === '+') cam.tDist = Math.max(CAM_LIMIT.dMin, cam.tDist - 2);
});
addEventListener('keyup', e => { const k = e.key.toLowerCase(); keys.delete(k); if (k === 'q') UI.releaseWheel(); if (k === ' ' || k === 'j' || k === 'e' || k === 'k') G.hold = false; });
addEventListener('blur', () => { keys.clear(); UI.wheel(false); G.hold = false; });
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
// 拖曳轉動鏡頭；沒拖動的點擊才算使用工具／互動。
// 觸控（主流手遊配置）：左半螢幕＝浮動搖桿（按到哪裡就出現在哪裡），右半螢幕＝滑動轉視角、雙指縮放。
const ptrs = new Map();
let pinch0 = 0, dist0 = 0;
const JOY_R = 52;
const joyEl = document.getElementById('joy'), knobEl = joyEl?.querySelector('i');
const touchJoy = { id: null, ox: 0, oy: 0 };
function joyShow(x, y) { joyEl.classList.add('on'); joyEl.style.left = x + 'px'; joyEl.style.top = y + 'px'; knobEl.style.transform = ''; }
function joyReset() { touchJoy.id = null; joy.x = joy.z = 0; joyEl.classList.remove('on'); joyEl.style.left = joyEl.style.top = ''; knobEl.style.transform = ''; }
canvas.addEventListener('pointerdown', e => {
  if (G.paused || UI.isOpen()) return;
  if (fishing && fishing.phase !== 'wait' && !(e.pointerType !== 'mouse' && e.clientX < innerWidth * .45)) {
    if (fishing.phase === 'reel') G.hold = true; else fishAction();
    return;
  }
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { }
  if (e.pointerType !== 'mouse' && touchJoy.id == null && e.clientX < innerWidth * .45) {
    touchJoy.id = e.pointerId; touchJoy.ox = e.clientX; touchJoy.oy = e.clientY; joyShow(e.clientX, e.clientY); return;
  }
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: 0, btn: e.button, type: e.pointerType });
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); dist0 = cam.tDist; }
});
canvas.addEventListener('pointermove', e => {
  pointerMouse = e.pointerType === 'mouse';
  if (e.pointerId === touchJoy.id) {
    let dx = e.clientX - touchJoy.ox, dy = e.clientY - touchJoy.oy; const d = Math.hypot(dx, dy);
    // 手指拉超過半徑時，搖桿底座跟著手指走（主流手遊的手感）
    if (d > JOY_R) { touchJoy.ox += dx * (1 - JOY_R / d); touchJoy.oy += dy * (1 - JOY_R / d); dx = e.clientX - touchJoy.ox; dy = e.clientY - touchJoy.oy; joyShow(touchJoy.ox, touchJoy.oy); }
    knobEl.style.transform = `translate(${dx}px,${dy}px)`;
    joy.x = dx / JOY_R; joy.z = dy / JOY_R;
    return;
  }
  const p = ptrs.get(e.pointerId);
  if (p) {
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY; p.moved = Math.max(p.moved, Math.hypot(p.x - p.sx, p.y - p.sy));
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch0 > 0) cam.tDist = Math.max(CAM_LIMIT.dMin, Math.min(CAM_LIMIT.dMax, dist0 * pinch0 / d));
    } else if (p.moved > 6) {
      const sens = p.type === 'mouse' ? 1 : 1.25;
      cam.tYaw -= dx * .008 * sens;
      cam.tPitch = Math.max(CAM_LIMIT.pMin, Math.min(CAM_LIMIT.pMax, cam.tPitch + dy * .005 * sens));
      // 觸控轉視角要跟手，不做平滑延遲
      if (p.type !== 'mouse') { cam.yaw = cam.tYaw; cam.pitch = cam.tPitch; }
    }
  }
  if (!pointerMouse) return;
  mousePos = [e.clientX, e.clientY]; pickHover();
});
// 滑鼠→地格：記住滑鼠位置，每格畫面都用目前的鏡頭重算（角色走動、鏡頭平滑時才不會停在舊格子）；
// 先打 y=0 平面，再依該格實際高度（水面、步道、地板）修正一次。
let mousePos = null;
function pickHover() {
  if (!mousePos) { hoverTile = null; return; }
  const r = canvas.getBoundingClientRect();
  ndc.set((mousePos[0] - r.left) / r.width * 2 - 1, -((mousePos[1] - r.top) / r.height) * 2 + 1);
  camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera);
  plane.constant = 0; if (!ray.ray.intersectPlane(plane, hit)) { hoverTile = null; return; }
  for (let k = 0; k < 2; k++) {
    const h = tileTop(tileAt(Math.floor(hit.x), Math.floor(hit.z)));
    if (Math.abs(h + plane.constant) < 1e-3) break;
    plane.constant = -h; if (!ray.ray.intersectPlane(plane, hit)) break;
  }
  hoverTile = [Math.floor(hit.x), Math.floor(hit.z)];
}
const ptrEnd = e => {
  G.hold = false;
  if (e.pointerId === touchJoy.id) { joyReset(); return; }
  const p = ptrs.get(e.pointerId); if (!p) return;
  ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0;
  if (e.type !== 'pointerup' || p.moved > 6 || p.type !== 'mouse' || G.paused || UI.isOpen()) return;
  if (p.btn === 0) useTool(); else if (p.btn === 2) interact();
};
canvas.addEventListener('pointerup', ptrEnd);
canvas.addEventListener('pointercancel', ptrEnd);
canvas.addEventListener('pointerleave', () => { hoverTile = null; mousePos = null; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => {
  if (G.paused || UI.isOpen()) return;
  if (e.shiftKey) { const w = G.wheelItems(), i = w.indexOf(S().hold || null); G.holdItem(w[(i + (e.deltaY > 0 ? 1 : w.length - 1)) % w.length]); return; }
  cam.tDist = Math.max(CAM_LIMIT.dMin, Math.min(CAM_LIMIT.dMax, cam.tDist * (e.deltaY > 0 ? 1.1 : .9)));
}, { passive: true });
G.refreshSoil = () => refreshSoil(); G.cam = cam; G.world = world; G.mapInfo = { map, W, H, T, BUILDINGS };
G.FESTIVALS = FESTIVALS;
G.joyReset = joyReset;
G.joy = joy; G.useTool = () => useTool(); G.interact = () => interact();

// ───────── 目標格 ─────────
function targetTile() {
  const px = Math.floor(player.x), pz = Math.floor(player.z);
  if (hoverTile && pointerMouse) {
    const [hx, hz] = hoverTile;
    if (Math.hypot(hx + .5 - player.x, hz + .5 - player.z) <= REACH && !(hx === px && hz === pz)) return [hx, hz];
  }
  // 斜向移動時 fx/fz 可能是小數，取整數方向，否則目標格不是整數（宿舍擺家具會失敗）
  return [px + Math.round(player.fx), pz + Math.round(player.fz)];
}

// ───────── 工具使用 ─────────
function act(kind) {
  player.lock = .55;
  const held=S().hold;
  player.chibi.setAction(kind && kind!=='Interact'?kind:['axe','pick','hoe','can','net'].includes(held)?held:'gather');
}
function faceTo(x, z) {
  const dx = x + .5 - player.x, dz = z + .5 - player.z;
  if (Math.abs(dx) > Math.abs(dz)) { player.fx = Math.sign(dx); player.fz = 0; } else { player.fx = 0; player.fz = Math.sign(dz); }
  player.chibi.face(screenSign(dx, dz));
}
function lineTiles(x, z, n) {
  const out = [[x, z]];
  for (let i = 1; i < n; i++) out.push([x + player.fx * i, z + player.fz * i]);
  return out;
}
function useTool() {
  if (fishing) { fishAction(); return; }
  if (G.paused || UI.isOpen() || player.lock > 0) return;
  standUp();
  const [x, z] = targetTile(), k = key(x, z), s = S();
  faceTo(x, z);
  if(G.frontierTool(x,z))return;
  // 收成 / 採集優先
  if (harvest(x, z)) return;
  const slot = G.selected();
  if (!slot) return;
  const it = ITEMS[slot.id];
  if (G.dormTile?.(x, z) != null && ['machine', 'place', 'sapling', 'seed', 'animal', 'fert'].includes(it.type)) { UI.toast(it.icon, '宿舍裡只能擺放家具。'); return; }
  if (it.type === 'bait' || it.type === 'tackle') { if (G.equipFishing(slot.id)) UI.toast(it.icon, `已裝備${it.name}。`); return; }
  if (slot.id === 'net') { swingNet(); UI.hud(true); return; }
  if (slot.id === 'hoe') {
    if (!G.canAct()) return;
    if (digTreasure(x, z)) { G.spendSanity(2); return; }
    act(); let did = 0;
    for (const [tx, tz] of lineTiles(x, z, [1, 3, 5][s.tools.hoe] || 1)) {
      const kk = key(tx, tz);
      if (G.canFarmTile(tx,tz) && tileAt(tx, tz) === T.GRASS && !blocked(tx, tz) && !s.soil[kk]) { s.soil[kk] = { wet: G.wetWeather()&&!G.isGreenBed(tx,tz) ? 1 : 0, crop: null }; did++; burst(tx + .5, .1, tz + .5, 0x8b5a3a, 8); }
    }
    if (did) { G.gainXp('farm', did); G.spendSanity(2); }
    if (!did && !G.canFarmTile(x,z)) UI.toast(null, '只能在農田或家園範圍內翻土。');
    refreshSoil();
  } else if (slot.id === 'can') {
    if (nearWater(x, z)) { s.water = G.canCap(); act(); burst(x + .5, 0, z + .5, 0x7fc8ec, 12); UI.toast(null, '澆水壺已裝滿。'); UI.hotbar(); return; }
    if (s.water <= 0) { UI.toast(null, '澆水壺空了，到池塘或噴泉旁裝水。'); return; }
    if (!G.canAct()) return;
    act(); let did = 0;
    for (const [tx, tz] of lineTiles(x, z, [1, 3, 5][s.tools.can] || 1)) {
      const so = s.soil[key(tx, tz)];
      if (so && !so.wet && s.water > 0) { did++; so.wet = 1; s.water--; burst(tx + .5, .3, tz + .5, 0x7fc8ec, 8, 1); }
    }
    if (!did) burst(x + .5, .3, z + .5, 0x7fc8ec, 6, 1); else { G.gainXp('farm', did); G.spendSanity(1); }
    refreshSoil(); UI.hotbar();
  } else if (slot.id === 'axe') {
    const o = objAt(x, z);
    if (!G.canAct()) return;
    act();
    if (o?.type === 'tree' && !o.fixed) {
      G.spendSanity(3);
      o.hp -= 1 + s.tools.axe; burst(x + .5, 1, z + .5, 0x5daa4e, 8);
      shakeTree(o); G.gainXp('forage', 1);
      if (o.hp <= 0) {
        s.removed[k] = s.day + 5; o.removed = true; world.hideTree(o); burst(x + .5, .5, z + .5, 0x7a5236, 16);
        const n = 3 + Math.floor(Math.random() * 3) + Math.floor(G.skillLv('forage') / 2);
        G.grantItem('wood', s.relics.includes('map_wood') && regionOf(x, z) === 'forest' ? n * 2 : n);
        G.gainXp('forage', 6); G.task('chop');
      }
    } else if (o?.type === 'tree') UI.toast(null, '這是外圍的防風林，不能砍。');
  } else if (slot.id === 'pick') {
    if(G.placedKeyAt(k)){
      // 防誤拆：加工中或欄裡有動物時，3 秒內再揮一次才回收
      const pk=G.placedKeyAt(k),busy=s.mach[pk]?.proc||s.pens?.[pk]?.length;
      if(busy&&!(G._armDis?.k===pk&&performance.now()-G._armDis.t<3000)){G._armDis={k:pk,t:performance.now()};UI.toast(null,s.pens?.[pk]?.length?'欄裡還有動物，3 秒內再揮一次才會回收。':'正在加工中，3 秒內再揮一次才會回收（進度會消失）。');return;}
      G._armDis=null;act('pick');G.dismantle(k);return;}
    const o = objAt(x, z);
    if (!G.canAct()) return;
    act();
    if (o?.type === 'rock' && ROCKS[o.kind].permit && !s.relics.includes(ROCKS[o.kind].permit)) {
      const r = ROCKS[o.kind]; burst(x + .5, .4, z + .5, r.body, 4);
      UI.toast(ITEMS[r.permit].icon, `${r.name}要有「${ITEMS[r.permit].name}」才能開採（艾雅法拉有賣）。`);
    } else if (o?.type === 'rock' && k === s.mrock && (s.mrockHits || 0) < 8) {
      // 動森：金錢石——每天有一顆石頭敲了會掉錢，連敲 8 下
      s.mrockHits = (s.mrockHits || 0) + 1; G.spendSanity(3);
      const v = Math.round(s.mrockHits * 15 * (1 + G.luck() * .3) / 10) * 10;
      G.money(v); s.stats.earned += v; burst(x + .5, .6, z + .5, 0xf4c430, 14, 3);
      const m = rockMeshes.get(k); if (m) m.userData.shake = .25;
      UI.toast('GOLD', s.mrockHits === 8 ? `金錢石敲完了！最後一下 +${v} 龍門幣` : `敲出了 ${v} 龍門幣！（${s.mrockHits}/8）`);
      if (s.mrockHits === 1) G.task('mrock');
    } else if (o?.type === 'rock') {
      const r = ROCKS[o.kind]; G.spendSanity(3);
      o.hp -= 1 + s.tools.pick; burst(x + .5, .4, z + .5, r.crystal, 8);
      const m = rockMeshes.get(k); m.userData.shake = .25;
      if (o.hp <= 0) {
        s.removed[k] = o.kind === 'pebble' ? 9999 : s.day + 3; o.removed = true; m.visible = false; burst(x + .5, .3, z + .5, r.body, 18);
        const lv = G.skillLv('mine');
        r.drops.forEach(([id, a, b, p], i) => { if (Math.random() < p) G.grantItem(id, a + Math.floor(Math.random() * (b - a + 1)) + (i === 0 && chance(lv * .05 + G.perk('mine','yield') + G.foodBonus('mine')) ? 1 : 0) + (i === 0 && s.relics.includes('r_mine') && chance(.25) ? 1 : 0)); });
        G.gainXp('mine', r.hp * 3); G.task('mine');
      }
    } else if (G.placedKeyAt(k)) {
      G.dismantle(k);
    }
    else if (s.soil[k] && !s.soil[k].crop) { delete s.soil[k]; refreshSoil(); burst(x + .5, .1, z + .5, 0x6aa84f, 8); UI.toast(null, '已把這格耕地填平。'); }
  } else if (it.type === 'seed') {
    const so = s.soil[k];
    if (!so) { UI.toast(null, '要先用鋤頭翻土才能播種。'); return; }
    if (so.crop) return;
    so.crop = { id: it.crop, age: 0 }; G.removeItem(slot.id, 1); act('Interact'); refreshSoil();
    burst(x + .5, .1, z + .5, 0x6b4a2e, 6, 1);
  } else if (slot.id === 'rod') {
    castRod(x, z);
  } else if (it.type === 'box') {
    G.removeItem(slot.id, 1); act('Interact'); burst(player.x, 1, player.z, 0xf4c430, 20);
    let r = Math.random() * MBOX.reduce((a, b) => a + b[2], 0), pick = MBOX[0];
    for (const e of MBOX) { r -= e[2]; if (r <= 0) { pick = e; break; } }
    if (pick[0] === 'money') { G.money(pick[1]); UI.toast('GOLD', `盲盒換到了 ${pick[1]} 龍門幣！`); }
    else { G.grantItem(pick[0], pick[1], true); UI.toast(ITEMS[pick[0]].icon, `盲盒換到了 ${ITEMS[pick[0]].name} ×${pick[1]}！`); }
  } else if (it.type === 'scout') {
    G.removeItem(slot.id, 1); act('Interact'); burst(player.x, 1.2, player.z, slot.id === 'glow' ? 0x9bff7a : 0x7fe3f0, 24, 3);
    const found = s.treasure.filter(t => slot.id === 'finder' || Math.hypot(t.x + .5 - player.x, t.z + .5 - player.z) <= 10);
    for (const t of found) t.seen = 1;
    refreshTreasure();
    UI.toast(it.icon, found.length ? `偵察到 ${found.length} 處埋沒金屬箱！${slot.id === 'finder' ? '（地圖上也標出來了）' : ''}` : '附近沒有埋沒金屬箱。');
  } else if (it.type === 'animal' || it.type === 'feed') {
    const pk = Object.keys(s.placed).find(pk => ITEMS[s.placed[pk]].cap && penHit(pk, x, z));
    if (!pk) { UI.toast(it.icon, it.type === 'animal' ? '對著獸欄使用，把牠放進去。' : '對著獸欄使用來餵食。'); return; }
    if (it.type === 'animal') G.penAdd(pk, slot.id); else G.penFeed(pk);
  } else if (it.type === 'fert') {
    const so = s.soil[k];
    if (!so) { UI.toast(it.icon, '肥料要施在翻好的耕地上。'); return; }
    if (so.fert) { UI.toast(it.icon, `這格已經施過${ITEMS[so.fert].name}了。`); return; }
    so.fert = slot.id; G.removeItem(slot.id, 1); act('Interact'); refreshSoil(); burst(x + .5, .15, z + .5, slot.id === 'fert_q' ? 0x7bd88f : 0x2ec4d6, 10);
    UI.toast(it.icon, `施了${it.name}。`);
  } else if (it.type === 'sapling') {
    if (G.isGreenBed(x,z) || !G.canFarmTile(x,z) || tileAt(x, z) !== T.GRASS || blocked(x, z) || s.soil[k] || G.placedKeyAt(k) || (Math.floor(player.x) === x && Math.floor(player.z) === z)) { UI.toast(it.icon, '樹苗要種在農田或家園的空草地，溫室種植床不種果樹。'); return; }
    s.placed[k] = slot.id; s.mach[k] = { age: 0 }; G.removeItem(slot.id, 1); refreshObjects(); act('Interact'); burst(x + .5, .3, z + .5, 0x6ab85a, 12);
    UI.toast(it.icon, `種下了${it.name}，${TREE_DAYS} 天後長成。`);
  } else if (it.type === 'machine') {
    placeMachine(slot, it, x, z, k);
  } else if (it.type === 'food' || G.FOOD_BUFFS[slot.id]) {
    G.eat(slot.id);
  } else if (it.type === 'place') {
    if (blocked(x, z) || s.soil[k]?.crop || !G.canFarmTile(x,z) || (Math.floor(player.x) === x && Math.floor(player.z) === z)) { UI.toast(null, '這裡不能放置（只能放在農田或家園的空地）。'); return; }
    delete s.soil[k]; s.placed[k] = slot.id; G.removeItem(slot.id, 1); refreshObjects(); burst(x + .5, .3, z + .5, 0x2ec4d6, 10);
  } else if (it.type === 'decor') {
    if (G.dormPlace?.(x, z, slot.id)) { UI.hud(true); return; } // 宿舍室內由 dorm-systems 處理（大型家具佔 3×3）
    const t = tileAt(x, z);
    if (blocked(x, z) || s.soil[k] || s.forage[k] || t === T.WATER || (Math.abs(x + .5 - player.x) < .6 && Math.abs(z + .5 - player.z) < .6)) { UI.toast(null, '這裡不能擺放家具。'); return; }
    s.placed[k] = slot.id; G.removeItem(slot.id, 1); refreshObjects(); burst(x + .5, .3, z + .5, 0xf4c430, 12);
    UI.toast(it.icon, `擺放了${it.name}。舒適度 ${G.comfort()}（用十字鎬可收回）`);
  }
  UI.hud(true);
}

G.eat = (id,confirmed=false) => {
  const p=G.foodPreview(id),s=S(),it=ITEMS[id];
  if(!p.usable){UI.toast(it?.icon,p.reason);return false;}
  if(p.replaces&&!confirmed){UI.open('food',id);return false;}
  G.removeItem(id,1);s.sanity=Math.min(G.maxSan(),s.sanity+p.restore);
  player.chibi?.setAction('eat');player.lock=.6;G.applyFoodBuff(id);
  UI.toast(it.icon,`${p.def?.channel==='drink'?'飲用':'吃下'}${it.name}${p.restore?'，實際恢復 '+G.foodAmount(p.restore)+' 理智':''}${p.def?'，'+G.foodChannel(p.def)+'效果至 '+G.foodTime(p.until):''}`);
  UI.hud(true);G.save();return true;
};

// ───────── 坐下休息（長椅） ─────────
function sitAt(x, z) {
  player.sitFrom = { x: player.x, z: player.z };
  player.x = x; player.z = z; player.sitting = true; player.chibi.setAnim('Sit');
  UI.toast('AP_GAMEPLAY', '坐下休息，理智慢慢回復中……（移動即可起身）');
}
function standUp() {
  if (!player.sitting) return;
  player.sitting = false; player.chibi.setAnim('Relax');
  if (player.sitFrom) { player.x = player.sitFrom.x; player.z = player.sitFrom.z; }
}

// ───────── 釣魚 ─────────
// fishing：null｜{ phase:'wait'|'bite'|'reel', t, x, z, fish, bar, vel, pos, fv, prog }
let fishing = null;
const bobber = new THREE.Group();
{
  const top = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshLambertMaterial({ color: 0xe0474c }));
  const bot = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffffff }));
  top.scale.y = .8; bobber.add(top, bot); bobber.visible = false; scene.add(bobber);
}
const lineGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
const fishLine = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xf2f2f2 }));
fishLine.frustumCulled = false; fishLine.visible = false; scene.add(fishLine);
function castRod(x, z) {
  // 沿著面向找 1～4 格內的水面
  let wx = null, wz = null;
  for (let i = 0; i < 4; i++) {
    const tx = x + player.fx * i, tz = z + player.fz * i;
    if (tileAt(tx, tz) === T.WATER) { wx = tx; wz = tz; break; }
  }
  if (wx == null) { UI.toast(null, '要面向池塘或大海才能拋竿。'); return; }
  if (!G.spendSanity(2)) return;
  act();
  const lv = G.skillLv('fish'), s = S();
  player.chibi.setAction('cast');
  const rig = G.prepareFishing();
  const wait = (1.2 + Math.random() * (3.6 - lv * .2)) * (1 - .18 * s.tools.rod) * rig.wait;
  fishing = { phase: 'wait', t: wait, x: wx + .5, z: wz + .5, sea: isSea(wx, wz), rig };
  bobber.position.set(fishing.x, -.12, fishing.z); bobber.visible = true; fishLine.visible = true;
  setTimeout(() => { if (fishing?.phase === 'wait') player.chibi.setAction('fishwait',true); }, 450);
}
function pickFish() {
  const s = S(), lv = G.skillLv('fish') + s.tools.rod, night = s.time >= 1080;
  const pool = (fishing?.sea ? SEA_FISH : FISH).filter(f => !f.lv || lv >= f.lv).map(f => ({ f, w: f.w * (f.w <= 10 ? fishing.rig.rare : 1) * (night && f.night ? f.night : 1) * (G.wetWeather() && f.rain ? f.rain * (s.weather === 'storm' ? 1.5 : 1) : 1) }));
  let r = Math.random() * pool.reduce((a, p) => a + p.w, 0);
  for (const p of pool) { r -= p.w; if (r <= 0) return p.f; }
  return pool[0].f;
}
function endFishing(msg) {
  fishing = null; bobber.visible = false; fishLine.visible = false; G.hold = false;
  UI.fishGame(null); player.chibi.setAnim('Relax'); player.lock = .3;
  if (msg) UI.toast(null, msg);
}
function fishAction() {
  if (!fishing) return;
  if (fishing.phase === 'wait') { endFishing('收竿了。'); return; }
  if (fishing.phase === 'bite') {
    if (Math.random() < .08) { G.addItem('junk', 1); G.gainXp('fish', 2); endFishing('釣到了……一個舊零件。'); return; }
    const f = pickFish(), lv = G.skillLv('fish');
    Object.assign(fishing, { phase: 'reel', fish: f, bar: .5, vel: 0, pos: .5, fv: 0, ft: 0, prog: .3, size: Math.min(.65, .24 + lv * .018 + S().tools.rod * .05 + fishing.rig.bar + G.perk('fish','bar')) });
    player.chibi.setAction('fishreel',true);
    UI.fishGame(fishing);
  }
}
G.fishHold = v => { G.hold = v; };
function updateFishing(dt) {
  const f = fishing; if (!f) return;
  const bob = Math.sin(clock.elapsedTime * 3) * .02;
  if (f.phase === 'wait') {
    f.t -= dt; bobber.position.y = -.12 + bob;
    if (f.t <= 0) { f.phase = 'bite'; f.t = 1.1; UI.toast(null, '！上鉤了！快按「使用」'); UI.prompt('！ 上鉤了！按使用'); }
  } else if (f.phase === 'bite') {
    f.t -= dt; bobber.position.y = -.2 + Math.sin(clock.elapsedTime * 30) * .05;
    if (f.t <= 0) endFishing('魚跑掉了……');
  } else if (f.phase === 'reel') {
    const d = f.fish.diff;
    // 魚：隨機改變目標，難度越高動得越兇
    f.ft -= dt;
    if (f.ft <= 0) { f.target = Math.random(); f.ft = .4 + Math.random() * (1.6 - d * .22); }
    f.fv += ((f.target - f.pos) * (2 + d * 1.4) - f.fv * 2.2) * dt;
    f.pos = Math.max(0, Math.min(1, f.pos + f.fv * dt));
    // 綠框：按住往上，放開往下掉
    f.vel += (G.hold ? 2.6 : -2.4) * dt;
    f.bar += f.vel * dt;
    if (f.bar < f.size / 2) { f.bar = f.size / 2; f.vel = Math.max(0, f.vel) * -.3; }
    if (f.bar > 1 - f.size / 2) { f.bar = 1 - f.size / 2; f.vel = Math.min(0, f.vel) * -.3; }
    const inside = Math.abs(f.pos - f.bar) < f.size / 2;
    f.prog += (inside ? .28 : -(.16 + d * .035) * f.rig.loss) * dt;
    f.inside = inside;
    bobber.position.y = -.2 + Math.sin(clock.elapsedTime * 18) * .04;
    if (f.prog >= 1) {
      const it = ITEMS[f.fish.id];
      G.addItem(f.fish.id, 1); G.gainXp('fish', Math.round(d * 8));
      S().stats.fish = (S().stats.fish || 0) + 1; G.task('fish');
      if (f.fish.id === 'fish_chest') { G.addItem('gold', 3, true); G.money(1000); UI.toast('GOLD', '寶箱恐魚吐出了 1000 龍門幣和粗製赤金 ×3！'); }
      G.festScore('fishfest', it.sell);
      burst(f.x, .2, f.z, 0x7fc8ec, 16);
      endFishing(`釣到了 ${it.name}！`); return;
    } else if (f.prog <= 0) { endFishing('魚掙脫了……'); return; }
    UI.fishGame(f);
  }
  // 釣線
  const p = lineGeo.attributes.position.array;
  p.set([player.x + player.fx * .3, 1.1, player.z + player.fz * .3, bobber.position.x, bobber.position.y + .05, bobber.position.z]);
  lineGeo.attributes.position.needsUpdate = true;
}
// ───────── 捕蟲 ─────────
// 小蟲在玩家附近依地區、時間與天氣生成；走太快靠近會被嚇跑（跑步更容易），慢慢走（Caps Lock／輕推搖桿）比較安全。
const bugs = [];
const isNight = () => { const t = S().time; return t >= 1140 || t < 300; };
function bugSpotOk(def, x, z) {
  const t = tileAt(x, z);
  if (t < 0 || t === T.WATER || t === T.PATH || t === T.FLOOR || blocked(x, z)) return false;
  if (def.hab === 'any') return true;
  if (def.hab === 'farm') return inFarm(x, z);
  return regionOf(x, z) === def.hab && !(def.hab === 'grass' && inFarm(x, z));
}
function spawnBug() {
  const s = S(), night = isNight();
  // 引誘器吸引來的稀有源石蟲：玩家靠近時才現身
  for (const l of s.lured || []) {
    if (Math.hypot(l.x + .5 - player.x, l.z + .5 - player.z) > 22) continue;
    s.lured.splice(s.lured.indexOf(l), 1);
    const def = BUGS.find(b => b.id === l.id), mesh = createCreature(def.id); mesh.scale.setScalar(BUG_SCALE); mesh.position.set(l.x + .5, 0, l.z + .5); scene.add(mesh);
    bugs.push({ def, x: l.x + .5, z: l.z + .5, tx: l.x + .5, tz: l.z + .5, t: 3, flee: 0, mesh, ph: 0, lured: 1 });
    return;
  }
  const midday = s.time >= 600 && s.time <= 960;
  const pool = BUGS.filter(b => (!b.night || night) && (!b.rain || G.wetWeather()) && (!b.wind || s.weather === 'wind') && (!b.sun || (s.weather === 'sun' && midday)));
  for (let tries = 0; tries < 24; tries++) {
    let r = Math.random() * pool.reduce((a, b) => a + b.w, 0), def = pool[0];
    for (const b of pool) { r -= b.w; if (r <= 0) { def = b; break; } }
    const a = Math.random() * Math.PI * 2, d = 7 + Math.random() * 14;
    const x = Math.floor(player.x + Math.cos(a) * d), z = Math.floor(player.z + Math.sin(a) * d);
    if (!bugSpotOk(def, x, z)) continue;
    const mesh = createCreature(def.id); mesh.scale.setScalar(BUG_SCALE); mesh.position.set(x + .5, 0, z + .5); scene.add(mesh);
    bugs.push({ def, x: x + .5, z: z + .5, tx: x + .5, tz: z + .5, t: Math.random() * 2, flee: 0, mesh, ph: Math.random() * 6 });
    return;
  }
}
function removeBug(b) { b.mesh.userData.disposeCreature?.(); scene.remove(b.mesh); bugs.splice(bugs.indexOf(b), 1); }
function clearBugs() { while (bugs.length) removeBug(bugs[0]); }
let bugTimer = 0;
function updateBugs(dt) {
  bugTimer -= dt;
  if (bugTimer <= 0) { bugTimer = 2.5; if (bugs.length < 12) spawnBug(); }
  const night = isNight(), lv = G.skillLv('bug'), tt = clock.elapsedTime;
  for (let i = bugs.length - 1; i >= 0; i--) {
    const b = bugs[i], dp = Math.hypot(b.x - player.x, b.z - player.z);
    if (dp > 34 || (b.def.night && !night && !b.lured)) { removeBug(b); continue; }
    // 被嚇到
    const scare = (player.gait === 'run' ? 4.4 - lv * .12 : player.gait === 'walk' ? 3.2 - lv * .12 : player.gait === 'sneak' ? .9 : 0) * Math.max(.2,1 - G.perk('bug','stealth') - G.foodBonus('stealth'));
    if (!b.flee && dp < scare) { b.flee = 1.6; b.mesh.userData.inner.position.y = .25; }
    if (b.flee > 0) {
      b.flee -= dt;
      const dx = b.x - player.x, dz = b.z - player.z, d = Math.hypot(dx, dz) || 1, sp = (b.def.fly ? 4.6 : 3.4) * dt;
      const nx = b.x + dx / d * sp, nz = b.z + dz / d * sp;
      if (!blocked(Math.floor(nx), Math.floor(nz)) || b.def.fly) { b.x = nx; b.z = nz; b.mesh.userData.facing = screenSign(dx, dz); }
      if (b.flee <= 0) { if (Math.random() < .5 || dp > 9) { burst(b.x, .3, b.z, 0xffffff, 4); removeBug(b); continue; } b.flee = 0; b.tx = b.x; b.tz = b.z; }
    } else {
      b.t -= dt;
      if (b.t <= 0) {
        b.t = 1.5 + Math.random() * 3;
        const nx = b.x + (Math.random() - .5) * 2.4, nz = b.z + (Math.random() - .5) * 2.4;
        if (bugSpotOk(b.def, Math.floor(nx), Math.floor(nz)) || b.def.fly) { b.tx = nx; b.tz = nz; }
      }
      const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
      if (d > .05) { const sp = Math.min(d, .7 * dt); b.x += dx / d * sp; b.z += dz / d * sp; b.mesh.userData.facing = screenSign(dx, dz); }
    }
    const inner = b.mesh.userData.inner;
    inner.position.y = b.def.fly ? .55 + Math.sin(tt * 3 + b.ph) * .15 : Math.abs(Math.sin(tt * 6 + b.ph)) * .05;
    inner.traverse(c => { if (c.userData.wing) c.rotation.x = Math.PI / 2 + c.userData.wing * (.3 + Math.abs(Math.sin(tt * 30)) * .7); });
    b.mesh.position.set(b.x, groundY(b.x, b.z), b.z);
  }
}
function swingNet() {
  if (!G.canAct()) return;
  act('Interact');
  const s = S(), lv = G.skillLv('bug');
  let cx = player.x + player.fx * .9, cz = player.z + player.fz * .9;
  if (hoverTile && pointerMouse) { const hx = hoverTile[0] + .5, hz = hoverTile[1] + .5; if (Math.hypot(hx - player.x, hz - player.z) <= REACH + .3) { cx = hx; cz = hz; } }
  const range = .95 + s.tools.net * .3 + lv * .04 + G.perk('bug','reach') + G.foodBonus('reach');
  let best = null, bd = range;
  for (const b of bugs) { const d = Math.hypot(b.x - cx, b.z - cz); if (d < bd) { bd = d; best = b; } }
  burst(cx, .4, cz, 0xffffff, 6, 1);
  if (!best) return; // 揮空不扣理智
  G.spendSanity(1);
  const p = (best.flee ? .55 : .9) + s.tools.net * .04;
  if (Math.random() > p) { best.flee = 1.4; UI.toast(ITEMS[best.def.id].icon, '差一點……被牠逃掉了！'); return; }
  const it = ITEMS[best.def.id];
  if (G.addItem(best.def.id, 1, true) === 0) return;
  UI.toast(it.icon, `抓到了 ${it.name}！`);
  if (best.def.id === 'sea_chest') { G.grantItem('gold', 2, true); G.money(2000); UI.toast('GOLD', '寄居磐蟹背上的寶箱裡有 2000 龍門幣和粗製赤金 ×2！'); }
  burst(best.x, .4, best.z, best.def.col[1], 14);
  G.gainXp('bug', Math.max(3, Math.round(it.sell / 12)));
  s.stats.bugs = (s.stats.bugs || 0) + 1; G.task('bug');
  removeBug(best);
}
G.bugs = bugs;

function shakeTree(o) {
  let t = 0;
  const iv = setInterval(() => {
    // 砍倒當下仍有搖晃計時器；不可再把已移除的樹寫回實例矩陣。
    if (o.removed || o.faded) { clearInterval(iv); return; }
    t++; world.shakeTree(o, Math.sin(t * 2) * .06 * (6 - t) / 6);
    if (t >= 6) { clearInterval(iv); if (!o.removed && !o.faded) world.showTree(o); }
  }, 30);
}
function nearWater(x, z) {
  if (tileAt(x, z) === T.WATER || G.frontierWater(x,z)) return true;
  if (Math.abs(x+.5-TOWN.hub[0])<=1.5 && Math.abs(z+.5-TOWN.hub[1])<=1.5) return true; // 噴泉
  const pid = S().placed[key(x, z)];
  if (pid === 'd_fountain' || pid === 's_fountain') return true;
  return false;
}
// 收成品質（星露谷銀星／金星）：農耕等級與基礎肥料提高機率
function harvestQuality(so, id) {
  if (!ITEMS[id + '_q1']) return id;
  const lv = G.skillLv('farm'), f = so?.fert === 'fert_q', r = Math.random();
  const gold = Math.min(.8,.02 + lv * .012 + (f ? .12 : 0) + G.foodBonus('quality')), silver = Math.min(1-gold,.12 + lv * .03 + (f ? .25 : 0));
  return r < gold ? id + '_q2' : r < gold + silver ? id + '_q1' : id;
}
function harvest(x, z) {
  const s = S(), k = key(x, z), so = s.soil[k];
  if (s.forage[k]) {
    const id = s.forage[k];
    if (!G.addItem(id, chance(G.skillLv('forage') * .05 + G.perk('forage','yield') + G.foodBonus('forage')) ? 2 : 1)) return true;
    delete s.forage[k]; act('gather'); refreshObjects(); burst(x + .5, .4, z + .5, 0xffffff, 6);
    G.gainXp('forage', 4); G.task('forage'); return true;
  }
  if (so?.crop && cropStage(so.crop) === 3) {
    const c = CROPS[so.crop.id]; const n = 1 + (Math.random() < .2 + G.skillLv('farm') * .04 + G.perk('farm','yield') + G.foodBonus('farm') ? 1 : 0) + (s.relics.includes('r_more') && chance(.2) ? 1 : 0);
    const qid = harvestQuality(so, c.item);
    if (qid !== c.item) { if (!G.addItem(qid, 1)) return true; if (n > 1) G.grantItem(c.item, n - 1); }
    else if (G.addItem(c.item, n) === 0) return true;
    s.stats.harvested += n; G.gainXp('farm', 3 + c.days); G.task('harvest', n);
    if (c.regrow) so.crop.age = c.days - c.regrow; else { so.crop = null; so.fert = null; }
    act('gather'); refreshSoil(); burst(x + .5, .4, z + .5, c.fruit, 12); return true;
  }
  return false;
}

// ───────── 互動 ─────────
function interactables() {
  if(G.inDorm?.())return [...G.dormInteractions(),...G.furniInteractions()];
  const list = [...G.visitorInteractions(),...G.expeditionInteractions(),...G.townInteractions(),...G.frontierInteractions(),...G.furniInteractions(),...G.companionInteractions()];
  for (const a of G.npcs) if (a.chibi.group.visible) list.push({ x: a.x, z: a.z, label: `與 ${a.def.name} 交談`, run: () => UI.open('talk', a), npc: a });
  for (const b of BUILDINGS) list.push({ x: b.door[0], z: b.door[1], label: b.id === 'house' ? '進入宿舍' : b.prompt, run: () => G.buildingDoor?.(b) || UI.open(b.id) });
  list.push(...G.dormInteractions());
  list.push({ x: SPOTS.bin.x + .5, z: SPOTS.bin.z + 1, label: SPOTS.bin.prompt, run: () => UI.open('bin') });
  list.push({ x: SPOTS.board.x + .5, z: SPOTS.board.z + 1, label: SPOTS.board.prompt, run: () => UI.open('board') });
  list.push({ x: SPOTS.museum.x + .5, z: SPOTS.museum.z + 1, label: SPOTS.museum.prompt, run: () => UI.open('museum') });
  list.push({ x: TOWN.mail[0], z: TOWN.mail[1]+.5, ready: G.mailUnread() > 0, label: G.mailUnread() ? `查看信箱（${G.mailUnread()} 封新信）` : '查看信箱', run: () => UI.open('mail') });
  if (!player.sitting) for (const [x, z] of map.benches) list.push({ x: x + .5, z: z + .5, label: '坐下休息', run: () => sitAt(x + .5, z + .72) });
  for (const def of MERCHANTS) {
    const [sx, sz] = def.m.stall, fz = def.m.face === 'n' ? sz - .3 : sz + 2.3, open = G.merchantOpen(def);
    list.push({ x: sx + 1.5, z: fz, disabled: !open, label: open ? `逛逛「${def.m.title}」` : `${def.m.title}（休息中）`, run: () => open ? UI.open('merchant', G.npcById(def.id)) : UI.toast(null, `${def.m.title}：${G.scheduleText(def)}`) });
  }
  for (const [k, id] of Object.entries(S().placed)) {
    const [x, z] = k.split(',').map(Number);
    if ((id === 'd_bench' || id === 's_bench') && !player.sitting) list.push({ x: x + .5, z: z + .5, label: '坐下休息', run: () => sitAt(x + .5, z + .72) });
    if (id === 'd_bbq') list.push({ x: x + .5, z: z + .5, label: '使用戶外烤爐（製作）', run: () => UI.open('craft') });
    const it = ITEMS[id];
    if (it.cap) { for (const [dx, dz] of [[0, -1.6], [0, 1.6], [-1.6, 0], [1.6, 0]]) list.push({ x: x + .5 + dx, z: z + .5 + dz, hintKey: 'pen:' + k, ready: !!G.machOut(k), label: `查看${it.name}`, run: () => UI.open('pen', k) }); continue; }
    if (it.type === 'sapling') {
      const age = S().mach[k]?.age || 0, f = FRUITS[it.fruit], sn = '春夏秋冬'[f.season];
      if (G.machOut(k)) list.push({ x: x + .5, z: z + .5, ready: true, label: `採收${f.name}`, run: () => G.collectMach(k) });
      else list.push({ x: x + .5, z: z + .5, label: age < TREE_DAYS ? `${f.name}樹（還要 ${TREE_DAYS - age} 天長成）` : `${f.name}樹（${sn}天結果）`, run: () => UI.toast(it.icon, age < TREE_DAYS ? `再 ${TREE_DAYS - age} 天就會長成。` : `${f.name}樹在${sn}天每天結一顆果實，樹上最多掛 3 顆。`) });
      continue;
    }
    if (it.type !== 'machine') continue;
    if (G.machOut(k)) list.push({ x: x + .5, z: z + .5, ready: true, label: `收取${it.name}的產物`, run: () => G.collectMach(k) });
    else if (PROCESS[id]) { const pr = S().mach[k]?.proc; list.push({ x: x + .5, z: z + .5, label: pr ? `${it.name}（${ITEMS[pr.out].name}，還要 ${pr.left} 天）` : `${it.name}：放入手上的作物或果實`, run: () => G.process(k) }); }
    else if (SMELT[id]) list.push({ x: x + .5, z: z + .5, label: S().mach[k]?.job ? `${it.name}（熔煉中）` : `${it.name}：放入清水×1＋${ITEMS[SMELT[id][0]].name}×${SMELT[id][1]}`, run: () => G.smelt(k) });
  }
  const f = G.festOn();
  if (f) list.push({ x: TOWN.festival[0], z: TOWN.festival[1], label: f.id === 'bugfest' ? `${f.name}：登記源石蟲` : `${f.name}：查看分數`, run: () => UI.open('fest') });
  return list;
}
function nearest(list = interactables()) {
  let best = null, bd = 2.2;
  for (const it of list) { const d = Math.hypot(it.x - player.x, it.z - player.z); if (d < bd) { bd = d; best = it; } }
  return best;
}
function interact() {
  if (fishing) { fishAction(); return; }
  if (G.paused || UI.isOpen()) return;
  const [x, z] = targetTile();
  if (harvest(x, z)) return;
  if (pickBottle(x, z)) return;
  if (G.starNow && wishStar()) return;
  const n = nearest();
  const o = objAt(x, z);
  if (o?.type === 'tree' && !n?.npc) { faceTo(x, z); shakeForDrops(o, x, z); return; }
  if (n) { if (n.npc) { n.npc.talking = true; player.chibi.face(screenSign(n.npc.x - player.x, n.npc.z - player.z)); } n.run(); }
}
G.endTalk = () => { for (const a of G.npcs) a.talking = false; };

// ───────── 可互動物件辨識（動森的靠近提示） ─────────
const interactionHints = new InteractionHints(scene);
let hintElapsed = 1, hintSignature = '', hintCandidates = [], hintFocus = null;
function updateInteractionHints(list, nearestTarget, tx, tz, visible, dt) {
  if (!visible) { interactionHints.update([], null, 0, false); return; }
  const s = S(), candidates = [];
  hintElapsed += dt;
  const signature = `${tx},${tz}|${s.hold}|${s.day}|${nearestTarget?.label}|${s.soil[key(tx,tz)]?.crop?.age}|${s.forage[key(tx,tz)]}|${G.starNow}`;
  if (signature === hintSignature && hintElapsed < .12) { interactionHints.update(hintCandidates, hintFocus, clock.elapsedTime, true); return; }
  hintSignature = signature; hintElapsed = 0;
  const hint = (id, x, z, label, kind = 'use', height = 1.15, extra = {}) => ({
    id, x, z, label, kind, ground: groundY(x, z), y: groundY(x, z) + height,
    distance: Math.hypot(x - player.x, z - player.z), ...extra,
  });
  const fromInteraction = it => hint(it.hintKey || (it.npc ? 'npc:' + it.npc.def.id : `use:${it.x},${it.z}`), it.x, it.z,
    it.label, it.ready ? 'ready' : it.npc ? 'talk' : 'use', it.npc ? 2.05 : 1.15, { disabled: it.disabled });
  for (const it of list) candidates.push(fromInteraction(it));
  let target = null;
  for (const [k, id] of Object.entries(s.forage)) {
    const [x, z] = k.split(',').map(Number), item = hint('forage:' + k, x + .5, z + .5, `採集${ITEMS[id].name}`, 'ready', .9);
    candidates.push(item); if (x === tx && z === tz) target = item;
  }
  for (const [k, soil] of Object.entries(s.soil)) if (soil.crop && cropStage(soil.crop) === 3) {
    const [x, z] = k.split(',').map(Number), item = hint('crop:' + k, x + .5, z + .5, `收成${CROPS[soil.crop.id].name}`, 'ready');
    candidates.push(item); if (x === tx && z === tz) target = item;
  }
  const bottle = s.bottle;
  if (bottle) { const item = hint('bottle', bottle.x + .5, bottle.z + .5, '撿起漂流瓶', 'ready', .8); candidates.push(item); if (!target && bottle.x === tx && bottle.z === tz) target = item; }
  for(let nz=Math.max(0,Math.floor(player.z)-7);nz<=Math.min(H-1,Math.floor(player.z)+7);nz++)for(let nx=Math.max(0,Math.floor(player.x)-7);nx<=Math.min(W-1,Math.floor(player.x)+7);nx++){
    const o=map.objs.get(key(nx,nz));if(!o)continue;
    if (o.removed || (o.type !== 'tree' && o.type !== 'rock') || Math.hypot(o.x + .5 - player.x, o.z + .5 - player.z) > 7) continue;
    const tree = o.type === 'tree', item = hint(`resource:${o.x},${o.z}`, o.x + .5, o.z + .5,
      tree ? '搖一搖樹' : `用十字鎬開採${ROCKS[o.kind].name}`, tree ? 'use' : 'tool', tree ? 2.4 * o.s : .9);
    candidates.push(item);
    if (!target && o.x === tx && o.z === tz && tree && !nearestTarget?.npc) target = item;
  }
  if (!target && nearestTarget) target = fromInteraction(nearestTarget);
  if (!target && s.hold === 'pick') {
    const rock = objAt(tx, tz), pk = G.placedKeyAt(key(tx, tz));
    if (rock?.type === 'rock') target = candidates.find(c => c.id === `resource:${tx},${tz}`);
    else if (pk) target = hint('remove:' + pk, tx + .5, tz + .5, `收回${ITEMS[s.placed[pk]].name}`, 'tool');
  }
  if (G.starNow || player.sitting) target = null;
  hintCandidates = candidates.filter(c => c.distance <= 8); hintFocus = target;
  interactionHints.update(hintCandidates, hintFocus, clock.elapsedTime, true);
}

// ───────── 生息演算設施：建築、獸欄、挖寶、補給委託、節慶 ─────────
const sizeOf = id => ITEMS[id]?.cap ? 3 : 1;
// 多格建築（獸欄 3×3）：中心格記在 placed，其餘格記在 foot
function footprint(x, z, n) { const r = (n - 1) / 2, out = []; for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) out.push([x + dx, z + dz]); return out; }
G.placedKeyAt = k => S().placed[k] ? k : S().foot?.[k] || null;
function penHit(pk, x, z) { const [px, pz] = pk.split(',').map(Number); return Math.abs(px - x) <= 1 && Math.abs(pz - z) <= 1; }
function placeMachine(slot, it, x, z, k) {
  const s = S(), id = slot.id, n = sizeOf(id);
  // 多格建築以目標格為中心時會蓋到自己腳下，往面向方向推開
  if (n > 1) { const r = (n - 1) / 2, px = Math.floor(player.x), pz = Math.floor(player.z); if (Math.abs(px - x) <= r && Math.abs(pz - z) <= r) { x += player.fx * r; z += player.fz * r; k = key(x, z); } }
  const tiles = footprint(x, z, n);
  const bad = tiles.some(([tx, tz]) => blocked(tx, tz) || s.soil[key(tx, tz)] || s.forage[key(tx, tz)] || tileAt(tx, tz) === T.WATER || (Math.abs(tx + .5 - player.x) < .7 && Math.abs(tz + .5 - player.z) < .7));
  if (bad) { UI.toast(it.icon, n > 1 ? `${it.name}需要 3×3 的空地。` : '這裡不能部署。'); return; }
  const reg = regionOf(x, z), t = tileAt(x, z);
  if (id === 'm_pump' && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => tileAt(x + dx, z + dz) === T.WATER)) { UI.toast(it.icon, '蟹蟹抽水泵要部署在水邊。'); return; }
  if (id === 'm_lure' && (t !== T.GRASS || inFarm(x, z))) { UI.toast(it.icon, '源石蟲引誘器I 僅能部署在草地上（農田外）。'); return; }
  if ((id === 'm_trap' || id === 'm_trap2') && (!TRAP_TABLE[reg] || inFarm(x, z))) { UI.toast(it.icon, '捕獵籠要放在森林、草原、沙灘或礦區。'); return; }
  s.placed[k] = id; s.foot ||= {};
  for (const [tx, tz] of tiles) if (tx !== x || tz !== z) s.foot[key(tx, tz)] = k;
  if (it.cap) s.pens[k] = [];
  G.removeItem(id, 1); refreshObjects(); act('Interact'); burst(x + .5, .3, z + .5, 0x2ec4d6, 12);
  UI.toast(it.icon, `部署了${it.name}。（用十字鎬可收回）`);
}
function removePlaced(k) { const s = S(); for (const [fk, c] of Object.entries(s.foot || {})) if (c === k) delete s.foot[fk]; delete s.placed[k]; delete s.mach[k]; delete s.pens[k]; if (s.penLv) delete s.penLv[k]; }
// ───────── 放置物完整回收（動森家具收回，星露谷設施退料） ─────────
G.recoveryPlan = tile => {
  const s=S(), k=G.placedKeyAt(tile), id=k&&s.placed[k];if(!ITEMS[id])return null;
  const m=s.mach[k]||{}, items={};
  const add=(id,n)=>{if(!ITEMS[id]||!Number.isInteger(n)||n<0)throw Error('回收資料不完整，已保留原設施。');if(n)items[id]=(items[id]||0)+n;};
  add(id,1);for(const a of s.pens[k]||[])add(a.id,1);
  for(const [out,n]of Object.entries(m.outs||{}))add(out,n);
  if(m.proc){const input=m.proc.input||ITEMS[m.proc.out]?.from;add(input,1);}
  if(m.job){const inputs=m.jobInput||[['water',1],SMELT[id]];for(const [input,n]of inputs)add(input,n);}
  return {k,id,items};
};
G.dismantle = tile => {
  const s=S();let plan;try{plan=G.recoveryPlan(tile);}catch(e){UI.toast(null,e.message);return false;}if(!plan)return false;
  // 先取得整份退件並移除場景紀錄，再入袋，避免連點或回呼重複退還。
  removePlaced(plan.k);let stored=0;
  G.inventoryBatch(()=>{for(const [id,n]of Object.entries(plan.items)){
    const got=G.addItem(id,n,true),left=n-got;
    if(left){s.storage[id]=(s.storage[id]||0)+left;markSeen(id);stored+=left;}
  }});
  refreshObjects();UI.hud(true);
  UI.toast(ITEMS[plan.id].icon,'已回收'+ITEMS[plan.id].name+'及內含物。'+(stored?'背包放不下的 '+stored+' 件已送入倉庫。':''));return true;
};
G.machOut = k => { const o = S().mach[k]?.outs; return o && Object.keys(o).length ? o : null; };
G.collectMach = k => {
  const s = S(), o = G.machOut(k); if (!o) return;
  for (const [id, n] of Object.entries(o)) {
    const left = n - G.addItem(id, n);
    if (left) o[id] = left; else delete o[id];
  }
  refreshObjects();
};
const addOut = (k, id, n) => { const s = S(); s.mach[k] ||= {}; const o = s.mach[k].outs ||= {}; o[id] = Math.min((o[id] || 0) + n, 30); };
const SMELT = { m_smelt1: ['iron', 2], m_smelt2: ['rock', 5], m_smelt3: ['wood', 8] };
G.smelt = k => {
  const s = S(), id = s.placed[k], [mat, n] = SMELT[id];
  if (s.mach[k]?.job) return UI.toast(ITEMS[id].icon, '正在熔煉中，明天早上就好。');
  if (G.count('water') < 1 || G.count(mat) < n) return UI.toast(ITEMS[id].icon, `需要 清水×1 與 ${ITEMS[mat].name}×${n}。`);
  G.removeItem('water', 1); G.removeItem(mat, n); s.mach[k] ||= {}; s.mach[k].job = 1; s.mach[k].jobInput=[['water',1],[mat,n]];
  UI.toast(ITEMS.gold.icon, `${ITEMS[id].name}開始熔煉，明天早上會產出粗製赤金。`); refreshObjects();
};
// ───────── 天氣（星露谷）：晴、雨、雷雨、強風、冬天下雪 ─────────
G.wetWeather = () => S().weather === 'rain' || S().weather === 'storm';
const WEATHER_TEXT = { sun: '今天天氣晴朗。', rain: '今天下雨，作物會自動澆到水；黑水源石蟲等雨天生物會出現。', storm: '今天有雷雨！作物會自動澆到水，雨天的魚更容易上鉤。', wind: '今天颳強風，海灘的震風蟲出來了。', snow: '今天下雪，作物不會自動澆水，記得照顧冬季作物。' };
function rollWeather(day) {
  const se = Math.floor((day - 1) / SEASON_LEN) % 4, r = rng(day * 7919)();
  if (se === 3) return r < .25 ? 'snow' : r < .33 ? 'wind' : 'sun';
  if (r < (se === 1 ? .1 : .05)) return 'storm';
  if (r < .22) return 'rain';
  if (r < (se === 1 ? .26 : .32)) return 'wind';
  return 'sun';
}
G.rollWeather = rollWeather;
// ───────── 果樹（星露谷） ─────────
const treeStage = k => { const a = S().mach[k]?.age || 0; return a >= TREE_DAYS ? 2 : a >= TREE_DAYS / 2 ? 1 : 0; };
// ───────── 加工設施（星露谷酒桶、醃漬罐） ─────────
const procInput = id => { const b = ITEMS[id]?.base || id; return QUALITY_BASE.includes(b) ? b : null; };
G.process = k => {
  const s = S(), id = s.placed[k], P = PROCESS[id], it = ITEMS[id];
  if(!P)return false;
  const pr = s.mach[k]?.proc;
  if (pr) return UI.toast(it.icon, `${it.name}正在${P.verb}${ITEMS[pr.out].name}，還要 ${pr.left} 天。`);
  const held = s.hold && procInput(s.hold) && G.count(s.hold) ? s.hold : null;
  if (!held) return UI.toast(it.icon, `先拿著要加工的作物再互動；不會自動挑選背包材料。高品質原料不提高成品品質。可投入：${QUALITY_BASE.map(b => ITEMS[b].name).join('、')}。`);
  const out = P.pre + procInput(held);
  G.removeItem(held, 1); s.mach[k] ||= {}; s.mach[k].proc = { out, input:held, left: P.days };
  UI.toast(ITEMS[out].icon, `放入了${ITEMS[held].name}，${P.days} 天後做成${ITEMS[out].name}（基礎售價 ${ITEMS[out].sell} 龍門幣${ITEMS[held].q?'；原料品質不會傳給成品':''}）。`); refreshObjects();
};
// ───────── 羅德島資料室（動森博物館捐贈） ─────────
G.museumGroups = () => [['漁獲', [...FISH, ...SEA_FISH].map(f => f.id)], ['小蟲', BUGS.map(b => b.id)], ['礦物', MUSEUM_MINERALS]];
G.museumAll = () => G.museumGroups().flatMap(([, ids]) => ids);
G.MUSEUM_REWARDS = MUSEUM_REWARDS;
G.donate = id => {
  const s = S(); s.museum ||= [];
  if (!G.museumAll().includes(id) || s.museum.includes(id) || !G.count(id)) return false;
  G.removeItem(id, 1); s.museum.push(id);
  const n = s.museum.length; UI.toast(ITEMS[id].icon, `捐贈了${ITEMS[id].name}！資料室收藏 ${n} 件。`);
  for (const r of MUSEUM_REWARDS) if (r.n === n) { if (r.money) G.money(r.money); if (r.item) G.grantItem(r.item[0], r.item[1], true); UI.toast(r.item ? ITEMS[r.item[0]].icon : 'GOLD', `資料室收藏達 ${n} 件：獲得${r.text}！`); }
  return true;
};
// 獸欄
G.penAdd =(k, an) => {
  if (!ANIMALS[an] || !G.count(an) || !ITEMS[S().placed[k]]?.cap) return;
  const s = S(), pen = s.pens[k] ||= [], def = ITEMS[s.placed[k]];
  if (ITEMS[an].big && !def.big) return UI.toast(ITEMS[an].icon, `${ANIMALS[an].name}太大了，要住大型獸欄。`);
  if (pen.length >= G.penCap(k)) return UI.toast(def.icon, `${def.name}已經住滿了（${G.penCap(k)} 隻）。`);
  pen.push({ id: an, love: 0, fed: 0, pet: 0 }); G.removeItem(an, 1); refreshPens();
  UI.toast(ITEMS[an].icon, `把${ANIMALS[an].name}放進了${def.name}。`);
};
G.penFeed = k => {
  const s = S(), pen = s.pens[k] || [];
  if (!pen.length) return UI.toast(ITEMS.feed.icon, '獸欄裡沒有狩獵物。');
  if (pen.every(a => a.fed === s.day)) return UI.toast(ITEMS.feed.icon, '今天已經餵過了。');
  if (!G.removeItem('feed', 1)) return UI.toast(ITEMS.feed.icon, '沒有馴獸口糧。（雜貨店、古米有賣，也能自己做）');
  for (const a of pen) { a.fed = s.day; a.love = Math.min(100, a.love + 3); }
  UI.toast(ITEMS.feed.icon, '餵了馴獸口糧，大家吃得很開心！今天比較容易產出食材。'); burst(...penCenter(k), 0xf4c430, 14);
};
G.penPet = (k, i) => {
  const s = S(), a = s.pens[k]?.[i]; if (!a) return;
  if (a.pet === s.day) return UI.toast(ITEMS[a.id].icon, '今天已經摸過了。');
  a.pet = s.day; a.love = Math.min(100, a.love + 6); G.gainXp('forage', 2);
  UI.toast(ITEMS[a.id].icon, `${ANIMALS[a.id].name}蹭了蹭你的手。好感 ${a.love}`);
  const m = penMeshes.get(k)?.[i]; if (m) { m.userData.hop = .6; burst(m.position.x, .9, m.position.z, 0xff7a9a, 8, 1.2); }
};
G.penRelease = (k, i) => { const s = S(), a = s.pens[k]?.[i]; if (!a) return; if (G.addItem(a.id, 1, true)) { s.pens[k].splice(i, 1); refreshPens(); } };
const penCenter = k => { const [x, z] = k.split(',').map(Number); return [x + .5, .5, z + .5]; };
const penMeshes = new Map();
function refreshPens() {
  const s = S();
  for (const [k, arr] of penMeshes) { for (const m of arr) { m.userData.disposeCreature?.(); scene.remove(m); } penMeshes.delete(k); }
  for (const [k, pen] of Object.entries(s.pens || {})) {
    if (!s.placed[k]) continue;
    const [x, z] = k.split(',').map(Number);
    penMeshes.set(k, pen.map((a, i) => { const m = createCreature(a.id); m.position.set(x - .4 + (i % 2) * 1.6, 0, z - .4 + Math.floor(i / 2) * 1.4); m.userData = { ...m.userData, cx: x + .5, cz: z + .5, tx: m.position.x, tz: m.position.z, t: Math.random() * 3, hop: 0 }; scene.add(m); return m; }));
  }
}
function updatePens(dt) {
  const tt = clock.elapsedTime;
  for (const arr of penMeshes.values()) for (const m of arr) {
    const u = m.userData; u.t -= dt;
    if (u.t <= 0) { u.t = 2 + Math.random() * 4; u.tx = u.cx + (Math.random() - .5) * 2; u.tz = u.cz + (Math.random() - .5) * 2; }
    const dx = u.tx - m.position.x, dz = u.tz - m.position.z, d = Math.hypot(dx, dz);
    if (d > .05) { const sp = Math.min(d, .5 * dt); m.position.x += dx / d * sp; m.position.z += dz / d * sp; m.userData.facing = screenSign(dx, dz); }
    u.hop = Math.max(0, u.hop - dt);
    u.inner.position.y = (d > .05 ? Math.abs(Math.sin(tt * 8)) * .06 : 0) + Math.sin(u.hop * Math.PI / .6) * .35;
  }
}
G.ANIMALS = ANIMALS;
// 挖寶（埋沒金屬箱）
const treasureMeshes = new Map();
function refreshTreasure() {
  const s = S();
  for (const [k, m] of treasureMeshes) { scene.remove(m); treasureMeshes.delete(k); }
  for (const t of s.treasure || []) { const m = makeDigSpot(); m.position.set(t.x + .5, groundY(t.x + .5, t.z + .5) + .02, t.z + .5); m.visible = !!t.seen; scene.add(m); treasureMeshes.set(key(t.x, t.z), m); }
}
function updateTreasure() {
  for (const t of S().treasure || []) { const m = treasureMeshes.get(key(t.x, t.z)); if (m) m.visible = t.seen || Math.hypot(t.x + .5 - player.x, t.z + .5 - player.z) < 6; }
}
function digTreasure(x, z) {
  const s = S(), i = (s.treasure || []).findIndex(t => t.x === x && t.z === z);
  if (i < 0) return false;
  s.treasure.splice(i, 1); act(); burst(x + .5, .3, z + .5, 0x8b6a3a, 16);
  let r = Math.random() * TREASURE.reduce((a, b) => a + b[3], 0), pick = TREASURE[0];
  for (const e of TREASURE) { r -= e[3]; if (r <= 0) { pick = e; break; } }
  const [id, a, b] = pick;
  if (id === 'money') { G.money(a); UI.toast('GOLD', `挖出了埋沒金屬箱！裡面有 ${a} 龍門幣。`); }
  else if (id === 'relic') {
    const left = Object.keys(ITEMS).filter(k => ITEMS[k].type === 'relic' && !s.relics.includes(k));
    if (left.length) G.grantItem(left[Math.floor(Math.random() * left.length)], 1); else G.grantItem('gold', 5);
  } else { const n = a + Math.floor(Math.random() * (b - a + 1)); G.grantItem(id, n, true); UI.toast(ITEMS[id].icon, `挖出了埋沒金屬箱！裡面有 ${ITEMS[id].name} ×${n}。`); }
  G.gainXp('forage', 8); s.stats.dug = (s.stats.dug || 0) + 1; refreshTreasure(); return true;
}
function placeTreasure(R) {
  const s = S(); s.treasure = [];
  for (let i = 0; i < 600 && s.treasure.length < 3; i++) {
    const x = 2 + Math.floor(R() * (W - 4)), z = 2 + Math.floor(R() * (H - 4)), t = tileAt(x, z);
    if ((t !== T.GRASS && t !== T.SAND) || inFarm(x, z) || blocked(x, z) || s.forage[key(x, z)]) continue;
    s.treasure.push({ x, z, seen: 0 });
  }
}
// 補給委託
G.BUNDLES = BUNDLES;
G.bundleState = id => (S().bundles[id] ||= { got: {}, done: 0 });
G.bundleGive = (id, idx) => {
  const b = BUNDLES.find(x => x.id === id), st = G.bundleState(id), [it, n] = b.need[idx];
  const have = st.got[it] || 0, give = Math.min(n - have, G.countAny(it));
  if (give <= 0) return;
  G.removeAny(it, give); st.got[it] = have + give;
  if (!st.done && b.need.every(([i2, n2]) => (st.got[i2] || 0) >= n2)) {
    st.done = 1; const r = b.reward;
    if (r.item) G.grantItem(r.item[0], r.item[1], true);
    if (r.money) G.money(r.money);
    if (r.san) S().maxSan += r.san;
    if (r.relic) G.addItem(r.relic, 1);
    UI.toast('GOLD', `「${b.name}」完成！獲得 ${b.text}`);
    if (BUNDLES.every(x => G.bundleState(x.id).done) && !S().bundleFinal) { S().bundleFinal = 1; G.grantItem(BUNDLE_FINAL.item[0], 1, true); G.money(BUNDLE_FINAL.money); UI.toast('GOLD', `所有補給委託完成！獲得 ${BUNDLE_FINAL.text}`); }
  }
};
// 節慶：每個週日輪流舉辦
let booth = null, boothKind = null;
function refreshBooth() {
  const f = G.festToday?.(), kind = f?.id || null;
  if (kind === boothKind) return;
  if (booth) { scene.remove(booth); booth = null; }
  boothKind = kind;
  if (kind) { booth = makeFestBooth(kind); booth.position.set(TOWN.festival[0],groundY(...TOWN.festival),TOWN.festival[1]-.6); scene.add(booth); }
}
G.festToday = () => { const s = S(); if ((s.day - 1) % 7 !== 6) return null; return FESTIVALS[Math.floor((s.day - 1) / 7) % 2]; };
G.festOn = () => { const f = G.festToday(), t = S().time; return f && t >= f.open && t < f.close ? f : null; };
G.festState = () => { const s = S(), f = G.festToday(); if (!f) return null; if (s.fest?.day !== s.day) s.fest = { day: s.day, id: f.id, pts: 0, got: [] }; return s.fest; };
G.festScore = (id, pts) => {
  const f = G.festOn(); if (!f || f.id !== id) return;
  const st = G.festState(); st.pts += pts;
  UI.toast(null, `${f.name}：+${pts} 分（累計 ${st.pts}）`);
  for (const [th, [it, n]] of f.prizes) if (st.pts >= th && !st.got.includes(th)) { st.got.push(th); G.grantItem(it, n, true); UI.toast(ITEMS[it].icon, `${f.name}達到 ${th} 分！獲得 ${ITEMS[it].name} ×${n}`); }
};
G.festRegister = i => {
  const s = S(), sl = s.inv[i]; if (G.festOn()?.id!=='bugfest'||!sl || !ITEMS[sl.id].fest) return false;
  const pts = ITEMS[sl.id].sell * sl.n; G.removeItem(sl.id, sl.n); G.festScore('bugfest', pts);
};

// ───────── 動森／星露谷的招牌玩法 ─────────
// 季節（星露谷：一季 28 天，作物分當季；動森：景色隨季節變化）
const SEASONS = ['春', '夏', '秋', '冬'], SEASON_LEN = 28;
G.SEASONS = SEASONS;
G.season = () => Math.floor((S().day - 1) / SEASON_LEN) % 4;
G.seasonDay = () => (S().day - 1) % SEASON_LEN + 1;
G.cropInSeason = id => !CROPS[id].seasons || CROPS[id].seasons.includes(G.season());
let seasonShown = -1;
function applySeason() { const se = G.season(); if (se !== seasonShown) { seasonShown = se; world.setSeason(se); } }

// 每日運勢（星露谷的電視占卜）：影響金錢石、搖樹、漂流瓶
G.luck = () => S().luck || 0;
G.luckText = () => {
  const l = G.luck();
  return l > .6 ? ['大吉', '今天做什麼都會很順利！金錢石、搖樹和漂流瓶都特別大方。'] : l > .2 ? ['吉', '運氣不錯，是適合出門的一天。'] : l > -.2 ? ['平', '普普通通的一天。'] : l > -.6 ? ['小凶', '今天可能有點不順，別太勉強。'] : ['凶', '運氣很差……搖樹大概什麼也掉不下來。'];
};

// 每日目標（動森的 Nook 里程任務）
const TASKS = [
  { id: 'fish', text: '釣到 {n} 條魚', n: [2, 4], r: 150 }, { id: 'bug', text: '抓到 {n} 隻蟲', n: [2, 4], r: 150 },
  { id: 'harvest', text: '收成 {n} 個作物', n: [4, 8], r: 150 }, { id: 'forage', text: '採集 {n} 次野外食材', n: [2, 3], r: 120 },
  { id: 'chop', text: '砍倒 {n} 棵樹', n: [1, 2], r: 120 }, { id: 'mine', text: '敲碎 {n} 顆石頭', n: [3, 5], r: 150 },
  { id: 'talk', text: '和 {n} 位幹員聊天', n: [3, 5], r: 120 }, { id: 'gift', text: '送禮物給 {n} 位幹員', n: [1, 2], r: 150 },
  { id: 'shake', text: '搖 {n} 棵樹', n: [3, 5], r: 100 }, { id: 'mrock', text: '找到今天的金錢石', n: [1, 1], r: 200 },
  { id: 'bottle', text: '撿到海邊的漂流瓶', n: [1, 1], r: 200 },
];
function makeTasks(R) {
  const s = S(), pool = TASKS.filter(t => t.id !== 'bottle' || s.bottle);
  s.tasks = { day: s.day, bonus: 0, list: pickN(pool, 3, R).map(t => { const n = t.n[0] + Math.floor(R() * (t.n[1] - t.n[0] + 1)); return { id: t.id, text: t.text.replace('{n}', n), n, got: 0, r: t.r }; }) };
}
G.task = (id, n = 1) => {
  const s = S(), T = s.tasks; if (!T || T.day !== s.day) return;
  for (const t of T.list) if (t.id === id && t.got < t.n) {
    t.got = Math.min(t.n, t.got + n);
    if (t.got >= t.n) { G.money(t.r); s.stats.earned += t.r; UI.toast('GOLD', `每日目標達成：${t.text}（+${t.r} 龍門幣）`); }
  }
  if (!T.bonus && T.list.every(t => t.got >= t.n)) { T.bonus = 1; G.grantItem('box', 1, true); UI.toast(ITEMS.box.icon, `今天的每日目標全部達成！獲得 ${ITEMS.box.name} ×1`); }
};

// 搖樹（動森）：每棵樹每天一次，可能掉樹枝、錢袋、羽獸蛋，偶爾掉出家具
function shakeForDrops(o, x, z) {
  const s = S(), k = key(x, z); s.shook ||= [];
  shakeTree(o); act('Interact');
  burst(x + .5, 1.6, z + .5, [0x9ad86a, 0x7cc66a, 0xf09040, 0xffffff][G.season()], 10, 1);
  if (s.shook.includes(k)) { UI.toast(null, '樹搖了搖……什麼也沒掉下來。'); return; }
  s.shook.push(k); G.task('shake');
  const r = Math.random() - G.luck() * .1;
  if (r < .1) { const v = Math.round((100 + Math.max(0, G.luck()) * 300) / 10) * 10; G.money(v); s.stats.earned += v; UI.toast('GOLD', `樹上掉下了一個錢袋！+${v} 龍門幣`); }
  else if (r < .18 && G.season() !== 3) { G.grantItem('egg', 1, true); UI.toast(ITEMS.egg.icon, '樹上的羽獸巢晃了一下，掉下一顆羽獸蛋。'); }
  else if (r < .22) { const id = CATALOG[Math.floor(Math.random() * CATALOG.length)]; G.grantItem(id, 1, true); UI.toast(ITEMS[id].icon, `樹上掉下了${ITEMS[id].name}！？不知道是誰放上去的。`); }
  else if (r < .62) { G.grantItem('wood', 1, true); UI.toast(ITEMS.wood.icon, '掉下了一根樹枝。（木材 ×1）'); }
  else UI.toast(null, '樹搖了搖……什麼也沒掉下來。');
}

// 漂流瓶（動森）：海灘偶爾會漂來瓶子，裡面有紙條、食譜或小禮物
const BOTTLE_NOTES = [
  '給撿到這個瓶子的人：我們的移動城市明天就要出發了。希望你那裡風平浪靜。',
  '今天又在甲板上看了一整天的雲。如果你也看著同一片天空，那我們就算見過面了。',
  '這是我第一次自己做料理。做法寫在背面，送給你。',
  '聽說羅德島的人會幫助感染者。如果你是羅德島的人……謝謝你們。',
  '瓶子會漂到哪裡呢？就漂到一個會有人笑著打開它的地方吧。',
  '我在荒野裡撿到很多漂亮的石頭，分你一點。不要告訴隊長。',
];
let bottleMesh = null;
function refreshBottle() {
  if (bottleMesh) { scene.remove(bottleMesh); bottleMesh = null; }
  const b = S().bottle; if (!b) return;
  bottleMesh = makeBottle(); bottleMesh.position.set(b.x + .5, groundY(b.x + .5, b.z + .5), b.z + .5); scene.add(bottleMesh);
}
function placeBottle(R) {
  const s = S(); s.bottle = null;
  if (R() > .45 + G.luck() * .2) return;
  for (let i = 0; i < 300; i++) {
    const x = 28 + Math.floor(R() * 50), z = 47 + Math.floor(R() * 7);
    if (tileAt(x, z) !== T.SAND || blocked(x, z) || s.forage[key(x, z)] || ![[0, 1], [1, 0], [-1, 0], [0, 2]].some(([dx, dz]) => tileAt(x + dx, z + dz) === T.WATER)) continue;
    s.bottle = { x, z, n: Math.floor(R() * BOTTLE_NOTES.length) }; return;
  }
}
function pickBottle(x, z) {
  const s = S(), b = s.bottle; if (!b || b.x !== x || b.z !== z) return false;
  s.bottle = null; refreshBottle(); act(); faceTo(x, z); burst(x + .5, .3, z + .5, 0x9fe0d0, 10);
  const locked = Object.keys(UNLOCKS).filter(u => !s.unlocked.includes(u));
  let extra, note = BOTTLE_NOTES.filter((_, i) => i !== 2)[b.n % (BOTTLE_NOTES.length - 1)];
  if (locked.length && Math.random() < .5) { note = BOTTLE_NOTES[2]; const u = locked[Math.floor(Math.random() * locked.length)]; s.unlocked.push(u); extra = { id: u, text: `紙條背面寫著「${ITEMS[u].name}」的做法！（已學會，到製造站就能製作）` }; }
  else {
    const g = [['shard', 2], ['seed_pepper', 3], ['seed_mush', 3], ['biscuit', 2], ['glow', 1], ['gold', 1]][Math.floor(Math.random() * 6)];
    G.grantItem(g[0], g[1], true); extra = { id: g[0], text: `瓶子裡還塞著 ${ITEMS[g[0]].name} ×${g[1]}。` };
  }
  G.task('bottle');
  UI.open('note', { title: '漂流瓶裡的紙條', text: note, extra });
  return true;
}

// 流星許願（動森）：晴朗的夜晚偶爾會有流星雨，許的願隔天會變成海灘上的星之碎片
let starT = 0, nextStar = 4, starWished = false;
G.starNow = false;
function spawnStar() {
  const el = document.createElement('div'); el.className = 'shooting-star';
  el.style.left = (10 + Math.random() * 55) + '%'; el.style.top = (4 + Math.random() * 18) + '%';
  document.body.appendChild(el); setTimeout(() => el.remove(), 1700);
  G.starNow = true; starWished = false; starT = 1.6;
}
function wishStar() {
  const s = S(); if (starWished) return false;
  starWished = true; act('Interact');
  if ((s.wishes || 0) >= 10) { UI.toast(null, '今晚已經許了很多願了。'); return true; }
  s.wishes = (s.wishes || 0) + 1;
  UI.toast(null, `向流星許了願……（今晚第 ${s.wishes} 個）`);
  return true;
}
// 信箱（星露谷／動森）：幹員寄來的信、後勤部的通知
let mailbox = null;
const MAIL_GIFTS = [['biscuit', 2], ['ap_tea', 1], ['f_ration', 2], ['seed_pepper', 4], ['seed_mush', 4], ['feed', 2], ['glow', 1], ['ap_bun', 1]];
G.mailUnread = () => (S().mail || []).filter(m => !m.read).length;
G.readMail = i => { const m = S().mail[i]; if (!m) return; m.read = 1; };
G.takeMail = i => { const m = S().mail[i]; if (!m?.item || m.got || !G.canReceive(m.item[0],m.item[1])) return; if (G.addItem(m.item[0], m.item[1], true)) { m.got = 1; UI.toast(ITEMS[m.item[0]].icon, `收下了 ${ITEMS[m.item[0]].name} ×${m.item[1]}`); } };
G.sendMail = (...a) => sendMail(...a);
function sendMail(from, text, item) { const s = S(); s.mail ||= []; s.mail.unshift({ day: s.day, from, text, item: item || null, read: 0, got: 0 }); s.mail = s.mail.slice(0, 30); }
function seasonLetter() {
  const se = G.season(), crops = Object.values(CROPS).filter(c => c.seasons?.includes(se)).map(c => c.name).join('、');
  sendMail('羅德島後勤部', `${SEASONS[se]}季開始了。這一季適合種植：${crops}。不在季節裡的作物也能種，但生長速度只有一半。\n${['春天的花開了，記得多出門走走。', '夏天日照充足，別忘了補充水分。', '秋天是收穫的季節，樹葉也變成橘紅色了。', '冬天天氣冷，荒地上的植物都休息了。'][se]}`, [['seed_rice', 'seed_pepper', 'seed_mush', 'seed_licorice'][se], 5]);
}
function updateSeasonFx(dt, live) {
  applySeason();
  const s = S(), t = s.time;
  if (mailbox) mailbox.userData.flag.rotation.z = G.mailUnread() ? 0 : -Math.PI / 2;
  if (bottleMesh) bottleMesh.children[0].position.y = .06 + Math.sin(clock.elapsedTime * 2) * .02;
  if (G.starNow) { starT -= dt; if (starT <= 0) G.starNow = false; }
  else if (live && s.starNight && s.weather === 'sun' && (t >= 1200 || t < 180)) { nextStar -= dt; if (nextStar <= 0) { nextStar = 5 + Math.random() * 12; spawnStar(); } }
}
// 每天早上的新事件
function newDayEvents(R, sum) {
  const s = S();
  // 流星許的願 → 海灘上的晶瑩碎片
  if (s.wishes) {
    let n = 0;
    for (let i = 0; i < 400 && n < s.wishes; i++) { const x = 28 + Math.floor(R() * 50), z = 44 + Math.floor(R() * 10); if (tileAt(x, z) !== T.SAND || blocked(x, z) || s.forage[key(x, z)]) continue; s.forage[key(x, z)] = 'shard'; n++; }
    if (n) sum.lines.push(`昨晚許的願實現了……海灘上散落著 ${n} 個晶瑩碎片。`);
  }
  s.wishes = 0; G.starNow = false; document.querySelectorAll('.shooting-star').forEach(e => e.remove());
  s.starNight = s.weather === 'sun' && R() < .25;
  s.luck = Math.round((R() * 2 - 1) * 100) / 100;
  s.shook = [];
  const rocks = [...map.objs.values()].filter(o => o.type === 'rock' && s.removed[key(o.x, o.z)] == null && !ROCKS[o.kind].permit);
  s.mrock = null;
  if (rocks.length) { const o = rocks[Math.floor(R() * rocks.length)]; s.mrock = key(o.x, o.z); }
  s.mrockHits = 0;
  placeBottle(R);
  makeTasks(R);
  // 信
  if (G.seasonDay() === 1) seasonLetter();
  const friends = NPCS.filter(n => n.id !== s.char && s.npc[n.id].trust >= 30);
  if (friends.length && R() < .35) {
    const d = friends[Math.floor(R() * friends.length)];
    sendMail(d.name, fmt(d.close[0], G.playerName()) + '\n——隨信附上一點小東西。', MAIL_GIFTS[Math.floor(R() * MAIL_GIFTS.length)]);
  }
  const [lt] = G.luckText();
  sum.lines.push(`明天：${SEASONS[G.season()]}季第 ${G.seasonDay()} 天・今日運勢「${lt}」${s.starNight ? '・晴朗的夜空，可能會有流星' : ''}`);
  if (s.bottle) sum.lines.push('海邊好像漂來了什麼東西。');
  if (G.mailUnread()) sum.lines.push('信箱裡有新的信。');
}

// ───────── 基建派駐 ─────────
G.stationCount = st => Object.values(S().assign).filter(v => v === st).length;
G.assignTo = (id, st) => {
  const s = S();
  if (st && NPCS.find(n => n.id === id)?.m) return '商人有自己的店要顧，沒辦法派駐。';
  if (st && s.npc[id].trust < ASSIGN_MIN_TRUST) return `信賴達到 ${ASSIGN_MIN_TRUST}% 才能派駐。`;
  if (st && s.assign[id] !== st && G.stationCount(st) >= 2) return `${STATIONS[st].name}已經有 2 名幹員了。`;
  if (st) s.assign[id] = st; else delete s.assign[id];
  const a = G.npcById(id); if (a) placeNpc(a);
  return st ? `已派駐到${STATIONS[st].name}。` : '已解除派駐。';
};
G.tradeBonus = () => Object.entries(S().assign).filter(([, st]) => st === 'trade').reduce((a, [id]) => a + 5 + Math.floor(S().npc[id].trust / 40), 0);
G.collectCraft = () => {
  const s = S();
  s.craftOut = s.craftOut.map(([id, n]) => [id, n - G.addItem(id, n)]).filter(([, n]) => n > 0);
};

// ───────── 幹員好感、送禮、委託 ─────────
const fmt = (t, p) => t.replaceAll('{p}', p);
G.playerName = () => NPCS.find(n => n.id === S().char).name;
G.trustAdd = (id, d) => {
  const r = S().npc[id]; r.trust = Math.max(0, Math.min(200, r.trust + d));
  const def = NPCS.find(n => n.id === id), msgs = [];
  for (const th of [50, 100, 150, 200]) if (r.trust >= th && !r.got.includes(th)) {
    r.got.push(th);
    const g = def.gifts?.[th] || (th === 50 ? ['seed_rice', 5] : th === 100 ? ['sprinkler', 1] : null);
    if (g) { G.grantItem(g[0], g[1], true); msgs.push(`${def.name}送給你 ${ITEMS[g[0]].name} ×${g[1]}`); }
    if (th === 150) { G.money(500); msgs.push(`${def.name}送給你 500 龍門幣`); }
    if (th === 200) { S().maxSan += 5; msgs.push(`與${def.name}的信賴達到 200%！理智上限 +5`); }
  }
  return msgs;
};
G.talkLine = a => {
  const s = S(), r = s.npc[a.def.id], p = G.playerName();
  let first = false;
  if (r.talk !== s.day) { r.talk = s.day; first = true; }
  const msgs = first ? G.trustAdd(a.def.id, 3) : [];
  if (first) G.task('talk');
  let line;
  if (r.trust >= 100 && Math.random() < .4) line = a.def.close[1];
  else if (r.trust >= 50 && Math.random() < .4) line = a.def.close[0];
  else line = a.def.lines[Math.floor(Math.random() * a.def.lines.length)];
  return { text: fmt(line, p), msgs };
};
// 星露谷式每日送禮：每位幹員每天一份，原料與料理依投入程度給予不同信賴。
G.giftPreview = (a,id) => {
  const it=ITEMS[id], base=it?.base||id, d=a.def;
  if(!it || !['crop','meat','mat','food','artisan','bug','fish'].includes(it.type) || /future/.test(id) || /藍圖|設計圖|食譜|配方|分佈圖/.test(it.name)) return {allowed:false,reason:'工具、設施、藍圖、資格、家具及其他功能道具不能作為禮物。'};
  const processed=RECIPES.some(r=>r.out===base)&&it.type==='mat';
  const tier=it.type==='food'?6:it.type==='artisan'||processed?4:2;
  const kind=d.dislike.includes(base)?'dislike':d.love.includes(base)?'love':d.like.includes(base)?'like':'neutral';
  const amount=kind==='dislike'?-2:tier+(kind==='love'?4:kind==='like'?2:0);
  const trust=S().npc[d.id].trust, delta=Math.max(0,Math.min(200,trust+amount))-trust;
  return {allowed:true,kind,amount,delta,label:{love:'最喜歡',like:'喜歡',neutral:'普通',dislike:'不喜歡'}[kind]};
};
G.giftReact = (a, slotIdx) => {
  const s = S(), slot = s.inv[slotIdx]; if (!slot) return null;
  const r = s.npc[a.def.id];
  const preview=G.giftPreview(a,slot.id);
  if(!preview.allowed)return {text:preview.reason,msgs:[]};
  if (r.gift === s.day) return { text: '今天已經送過禮物了。', msgs: [] };
  const id = slot.id, d = a.def;
  const kind=preview.kind;
  G.removeItem(id, 1); r.gift = s.day; G.task('gift');
  player.chibi?.setAction('give');a.chibi?.setAction('receive');
  const msgs = G.trustAdd(d.id, preview.amount);
  return { text: fmt(d.gift[kind], G.playerName()), kind, msgs };
};
G.requestFor = id => S().requests.find(q => q.npc === id && !q.done);
G.deliver = a => {
  const q = G.requestFor(a.def.id); if (!q || G.countAny(q.item) < q.n) return null;
  G.removeAny(q.item, q.n); q.done = true; G.money(q.reward); S().stats.earned += q.reward;
  const msgs = G.trustAdd(a.def.id, 6);
  return { text: `謝謝你，${G.playerName()}！這是說好的報酬。`, msgs: [`獲得 ${q.reward} 龍門幣`, ...msgs] };
};
function makeRequests() {
  const s = S(), R = rng(s.day * 977);
  s.requests = s.requests.filter(q => !q.done && q.until >= s.day);
  const pool = ['rice', 'licorice', 'ori', 'wood'];
  if (s.day >= 3) pool.push('mushroom', 'rock', 'ori2', 'f_ration', 'fish_crab');
  if (s.day >= 4) pool.push('bug_slime', 'egg', 'water');
  if (s.day >= 5) pool.push('pepper', 'iron', 'venison', 'f_hunter', 'fish_ray');
  if (s.day >= 6) pool.push('crab', 'beef', 'sea_diaman', 'bug_jaw', 'f_crabrice');
  if (s.day >= 8) pool.push('gold', 'iron2', 'sugar2', 'f_pie', 'f_wrap');
  if (s.day >= 10) pool.push('ketone', 'f_mixrice', 'sea_bow', 'bug_wing', 'f_yan');
  const who = NPCS.filter(n => n.id !== s.char && !n.m);
  while (s.requests.length < 3) {
    const npc = who[Math.floor(R() * who.length)].id; if (s.requests.some(q => q.npc === npc)) continue;
    const item = pool[Math.floor(R() * pool.length)], v = ITEMS[item].sell;
    const n = v < 20 ? 5 + Math.floor(R() * 6) : v < 60 ? 2 + Math.floor(R() * 4) : 1 + Math.floor(R() * 2);
    s.requests.push({ npc, item, n, reward: Math.ceil(v * n * 1.8 / 10) * 10 + 30, until: s.day + 2, done: false });
  }
}

// ───────── 商店、製造、出貨 ─────────
G.buy = (id, n, unit) => {
  if (!ITEMS[id] || !Number.isSafeInteger(n) || n <= 0) return false;
  if (ITEMS[id].type === 'tool' && G.count(id)) { UI.toast(null, `你已經有${ITEMS[id].name}了。`); return false; }
  const p = Math.round((unit ?? G.priceOf(id)) * (S().relics.includes('r_trade') ? .9 : 1)) * n; if (S().money < p) { UI.toast('GOLD', '龍門幣不足。'); return false; }
  if (!G.canReceive(id, n)) { UI.toast(null, '背包已滿，請先騰出空間再購買。'); return false; }
  G.money(-p); G.addItem(id, n); return true;
};
// ───────── 商人 ─────────
const hashId = s => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7);
const pickN = (arr, n, R) => { const a = [...arr], out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(R() * a.length), 1)[0]); return out; };
G.scheduleText = def => `營業日 ${def.m.days.length === 7 ? '每天' : def.m.days.map(d => WEEK[d]).join('、')}　${String(def.m.open / 60 | 0).padStart(2, '0')}:00～${String(def.m.close / 60 | 0).padStart(2, '0')}:00`;
// 今天的商品：[{ id, price }]
G.merchantStock = def => {
  const m = def.m, s = S(), R = rng(s.day * 1009 + hashId(def.id));
  const off = p => Math.max(10, Math.round(p * (1 - .05 * G.merchantTier(def)) / 10) * 10);
  if (m.kind === 'catalog') return pickN(CATALOG, m.n, R).map(id => ({ id, price: off(G.priceOf(id)) }));
  if (m.kind === 'art') return pickN(PAINTINGS, m.n, rng(Math.floor((s.day - 1) / 7) * 77 + 3)).map(id => ({ id, price: G.priceOf(id) }));
  if (m.kind === 'black') return pickN(BLACK, m.n, R).map(([id, k]) => ({ id, price: off(G.priceOf(id) * k) }));
  return (m.sells || []).map(id => ({ id, price: off(G.priceOf(id)) }));
};
// 熟客（星露谷好感折扣）：信賴 50／100 起，商品 −5%／−10%，收購倍率 +0.1／+0.2
G.merchantTier = def => { const t = S().npc[def.id]?.trust || 0; return t >= 100 ? 2 : t >= 50 ? 1 : 0; };
// 收購：回傳此商人對某物品的倍率（0＝不收）
G.buyMult = (def, id) => {
  const m = def.m, it = ITEMS[id]; if (!it?.sell) return 0;
  if (m.kind === 'buyer') return G.wanted(def).includes(id) ? +(m.mult + .1 * G.merchantTier(def)).toFixed(2) : 0;
  const b = m.buys; if (!b) return 0;
  return (b.ids?.includes(id) || b.types?.includes(it.type)) ? +(b.mult + .1 * G.merchantTier(def)).toFixed(2) : 0;
};
G.wanted = def => pickN(WANTED, def.m.n, rng(S().day * 2027 + 11));
G.sellTo = (def, i, n) => {
  const s = S(), sl = s.inv[i]; if (!sl) return; const k = G.buyMult(def, sl.id); if (!k) return;
  n = Math.min(n, sl.n); const v = Math.round(G.salePrice(sl.id) * k) * n;
  G.removeItem(sl.id, n); G.money(v); s.stats.earned += v; UI.toast('GOLD', `賣出 ${ITEMS[sl.id].name} ×${n}，+${v} 龍門幣`);
};
G.unlock = id => {
  const s = S(), [price] = UNLOCKS[id];
  if (s.unlocked.includes(id)) return;
  if (s.money < price) { UI.toast('GOLD', '龍門幣不足。'); return; }
  G.money(-price); s.unlocked.push(id); UI.toast(ITEMS[id].icon, `學會了「${ITEMS[id].name}」的做法！到製造站就能製作。`);
};
G.sellSlot = (i, n) => { const s = S(), sl = s.inv[i]; if (!sl || !ITEMS[sl.id].sell) return; n = Math.min(n, sl.n); if (!G.salePrice(sl.id)) { UI.toast(null, ITEMS[sl.id].type === 'future' ? '週日沒有收購價，週一再來賣。' : '這個賣不出去。'); return; } const v = G.salePrice(sl.id) * n; G.removeItem(sl.id, n); G.money(v); s.stats.earned += v; UI.toast('GOLD', `+${v} 龍門幣`); };
G.canCraft = r => (!r.lock || S().unlocked.includes(r.lock)) && r.need.every(([id, n]) => G.count(id) >= n);
G.craft = r => {
  if (!G.canCraft(r)) return false;
  const refund = ITEMS[r.out].type === 'food' && S().relics.includes('r_cook') && chance(.15);
  if (!G.canReceive(r.out, r.n, refund ? [] : r.need)) { UI.toast(null, '背包放不下成品，請先騰出空間再製作。'); return false; }
  if (!refund) for (const [id, n] of r.need) G.removeItem(id, n);
  G.addItem(r.out, r.n);
  if (refund) UI.toast(ITEMS.r_cook.icon, '一百個小訣竅派上用場了！材料全數返還。');
  return true;
};
G.upgrade = tool => {
  const s = S(), u = UPGRADES[tool][s.tools[tool]]; if (!u) return false;
  if (s.money < u.cost || !u.mats.every(([id, n]) => G.count(id) >= n)) { UI.toast(null, '材料或龍門幣不足。'); return false; }
  G.money(-u.cost); for (const [id, n] of u.mats) G.removeItem(id, n); s.tools[tool]++; if (tool === 'can') s.water = G.canCap();
  UI.toast(null, `${ITEMS[tool].name}升級為「${u.name}」！`); return true;
};
// ───────── 源石錠期貨（動森大頭菜行情） ─────────
// 動森：週日上午向曹賣買大頭菜，週一至週六上午、下午各一個收購價，四種走勢（波動、遞減、小高峰、大高峰），隔週日爛掉。
// 這裡換成週日 12:00 前在雜貨店買「源石錠期貨」，價格每半天變一次，下週日變成「過期的期貨」。
const TURNIP_BUNDLE = 10;
G.TURNIP_BUNDLE = TURNIP_BUNDLE;
G.TURNIP_PATTERNS = ['波動', '遞減', '小高峰', '大高峰'];
function turnipRoll(week) {
  let seed = (week + 1) * 2654435761 >>> 0;
  const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const buy = 90 + Math.floor(R() * 21), rnd = (a, b) => Math.round(buy * (a + R() * (b - a)));
  const pattern = [0, 0, 1, 2, 2, 3][Math.floor(R() * 6)];
  let p = [];
  if (pattern === 0) p = Array.from({ length: 12 }, (_, i) => rnd(i % 4 < 2 ? .9 : .6, i % 4 < 2 ? 1.4 : .85));
  else if (pattern === 1) { let r = .9 - R() * .05; for (let i = 0; i < 12; i++) { p.push(Math.round(buy * r)); r -= .03 + R() * .02; } }
  else {
    const peak = 2 + Math.floor(R() * 6), up = pattern === 3 ? [[.9, 1.4], [1.4, 2], [2, 6], [1.4, 2], [.9, 1.4]] : [[.9, 1.4], [.9, 1.4], [1.4, 2], [1.4, 2], [1.3, 1.6]];
    let r = .85 - R() * .1;
    for (let i = 0; i < 12; i++) {
      const k = i - peak;
      if (k >= 0 && k < 5) p.push(rnd(...up[k])); else { p.push(Math.round(buy * r)); r -= .03 + R() * .02; if (r < .4) r = .4; }
    }
  }
  return { week, buy, prices: p.map(v => Math.max(9, v)), pattern };
}
G.turnipSync = () => {
  // 動森以週日為一週開頭：第 7 天（週日）買進，第 8～13 天賣，第 14 天（下個週日）過期
  const s = S(), week = Math.floor(s.day / 7);
  if (s.turnip?.week === week) return s.turnip;
  // 動森：上週的大頭菜爛掉（口袋、倉庫、出貨箱都算）
  const rot = 'ori_future', bad = 'ori_future_x';
  let lost = 0;
  for (const sl of s.inv) if (sl && sl.id === rot) { sl.id = bad; lost += sl.n; }
  if (s.storage?.[rot]) { lost += s.storage[rot]; s.storage[bad] = (s.storage[bad] || 0) + s.storage[rot]; delete s.storage[rot]; }
  for (const b of s.bin) if (b.id === rot) { b.id = bad; lost += b.n; }
  if (lost && s.turnip) UI.toast(null, `上週的源石錠期貨過期了（${lost} 份）。`);
  s.turnip = turnipRoll(week);
  return s.turnip;
};
// 本週第幾個半天（週一上午＝0…週六下午＝11）；週日回傳 -1
G.turnipSlot = () => { const wd = weekday(); return wd === 6 ? -1 : wd * 2 + (S().time >= 720 ? 1 : 0); };
G.turnipPrice = () => { const t = G.turnipSync(), i = G.turnipSlot(); return i < 0 ? 0 : t.prices[i]; };
G.turnipCanBuy = () => weekday() === 6 && S().time < 720;
G.buyTurnip = bundles => {
  const s = S(), t = G.turnipSync(); bundles = Math.max(1, bundles | 0);
  if (!G.turnipCanBuy()) { UI.toast(null, '期貨只在週日 12:00 前販售。'); return false; }
  const cost = t.buy * TURNIP_BUNDLE * bundles;
  if (s.money < cost) { UI.toast(null, '龍門幣不足。'); return false; }
  if (!G.canReceive('ori_future', TURNIP_BUNDLE * bundles)) { UI.toast(null, '背包放不下。'); return false; }
  G.money(-cost); G.addItem('ori_future', TURNIP_BUNDLE * bundles);
  t.bought = (t.bought || 0) + TURNIP_BUNDLE * bundles; t.spent = (t.spent || 0) + cost;
  return true;
};
G.ship = (i, all) => { const s = S(), sl = s.inv[i]; if (!sl || !ITEMS[sl.id].sell) return;
  if (ITEMS[sl.id].type === 'future') { UI.toast(null, '期貨只能在雜貨店依當下行情賣出。'); return; } const n = all ? sl.n : 1; G.removeItem(sl.id, n); const b = s.bin.find(e => e.id === sl.id); b ? b.n += n : s.bin.push({ id: sl.id, n }); };
G.unship = i => { const s = S(), b = s.bin[i]; if (!b) return; const got = G.addItem(b.id, b.n, true); b.n -= got; if (!b.n) s.bin.splice(i, 1); };
G.clinic = () => {
  const s = S();
  if (s.clinic === s.day) return '今天已經接受過治療了。明天再來。';
  if (s.money < 100) return '治療需要 100 龍門幣。';
  G.money(-100); s.clinic = s.day; s.sanity = Math.min(G.maxSan(), s.sanity + 50); UI.hud(true);
  return '凱爾希替你做了檢查，開了一支理智合劑。理智 +50。';
};

// ───────── 一天的結束 ─────────
G.endDay = (passout = false) => {
  const s = S(), sum = { day: s.day, items: [], total: 0, passout, lines: [] };
  for (const b of s.bin) { const v = G.salePrice(b.id) * b.n; sum.items.push({ id: b.id, n: b.n, v }); sum.total += v; s.stats.shipped += b.n; }
  const tb = G.tradeBonus();
  if (tb && sum.total) { sum.bonus = Math.round(sum.total * tb / 100); sum.total += sum.bonus; sum.lines.push(`貿易站派駐加成 +${tb}%（+${sum.bonus} 龍門幣）`); }
  s.bin = []; s.money += sum.total; s.stats.earned += sum.total;
  if (fishing) endFishing(); standUp(); clearBugs();
  if (passout) { const lost = Math.min(300, Math.floor(s.money * .05)); s.money -= lost; sum.lines.push(`你在外面昏倒了，被巡邏的幹員送回宿舍。醫療費 ${lost} 龍門幣。`); }
  // 作物生長
  for (const [k, so] of Object.entries(s.soil)) {
    if (so.crop && so.wet && (G.isGreenBed(...k.split(',').map(Number)) || G.cropInSeason(so.crop.id) || s.day % 2 === 0)) so.crop.age++;
    if (so.crop && so.wet && so.fert === 'fert_s' && Math.random() < 1 / 3) so.crop.age++;
    if (!so.crop && !so.wet && Math.random() < .12) delete s.soil[k];
    else so.wet = 0;
  }
  s.day++;
  s.buff = null; s.drinkBuff=null; G.syncWeekly(); G.turnipSync();
  // 物件重生
  for (const [k, d] of Object.entries(s.removed)) if (d <= s.day) delete s.removed[k];
  // 野外採集物
  const R = rng(s.day * 131);
  s.forage = {};
  for (let i = 0, n = 0; i < 200 && n < 5; i++) {
    const x = 2 + Math.floor(R() * 26), z = 23 + Math.floor(R() * 15);
    if (blocked(x, z) || tileAt(x, z) !== T.GRASS) continue;
    s.forage[key(x, z)] = R() < .4 ? 'licorice' : R() < .6 ? 'mushroom' : 'egg'; n++;
  }
  // 南方森林的灌木叢：野紅角、魔甘草、木屑菌、羽獸蛋，偶爾有乳香腺；海灘：沖上岸的破損裝置
  for (let i = 0, n = 0; i < 300 && n < 7; i++) {
    const x = 2 + Math.floor(R() * 24), z = 40 + Math.floor(R() * 22);
    if (blocked(x, z) || tileAt(x, z) !== T.GRASS) continue;
    const r = R(); s.forage[key(x, z)] = r < .05 ? 'horn' : r < .35 ? 'pepper' : r < .6 ? 'mushroom' : r < .8 ? 'egg' : 'licorice'; n++;
  }
  for (let i = 0, n = 0; i < 200 && n < 2; i++) {
    const x = 28 + Math.floor(R() * 50), z = 46 + Math.floor(R() * 8);
    if (blocked(x, z) || tileAt(x, z) !== T.SAND) continue;
    s.forage[key(x, z)] = 'junk'; n++;
  }
  // 生息演算設施
  const DAILY = { m_planterx: ['rice', 3], d_greenbox: ['rice', 1], m_pump: ['water', 3], m_wood: ['wood', 5], m_stone: ['rock', 4], m_iron: ['iron', 2] };
  s.lured = [];
  for (const [k, id] of Object.entries(s.placed)) {
    const [x, z] = k.split(',').map(Number);
    if (DAILY[id]) addOut(k, ...DAILY[id]);
    if (PROCESS[id] && s.mach[k]?.proc && --s.mach[k].proc.left <= 0) { addOut(k, s.mach[k].proc.out, 1); delete s.mach[k].proc; }
    if (ITEMS[id].type === 'sapling') {
      const m = s.mach[k] ||= { age: 0 }, fid = ITEMS[id].fruit; m.age = (m.age || 0) + 1;
      if (m.age >= TREE_DAYS && G.season() === FRUITS[fid].season && (m.outs?.[fid] || 0) < 3) addOut(k, fid, 1);
    }
    if (SMELT[id] && s.mach[k]?.job) { s.mach[k].job = 0; delete s.mach[k].jobInput; addOut(k, 'gold', 1 + (s.relics.includes('r_gold') && Math.random() < .35 ? 1 : 0)); }
    if (id === 'm_trap' || id === 'm_trap2') {
      const tbl = TRAP_TABLE[regionOf(x, z)] || TRAP_TABLE.grass, pool = id === 'm_trap' ? tbl.filter(([a]) => !ITEMS[a].big) : tbl;
      removePlaced(k);
      if (id === 'm_trap2' || Math.random() < .7) {
        let r = Math.random() * pool.reduce((a, b) => a + b[1], 0), got = pool[0][0];
        for (const [a, w] of pool) { r -= w; if (r <= 0) { got = a; break; } }
        if (G.addItem(got, 1, true)) sum.lines.push(`${ITEMS[id].name}抓到了${ANIMALS[got].name}！（已放進背包，對著獸欄使用就能畜養）`);
        else { s.storage[got]=(s.storage[got]||0)+1; markSeen(got); sum.lines.push(`捕獲了${ANIMALS[got].name}，背包已滿，已送到倉庫。`); }
      } else sum.lines.push(`${ITEMS[id].name}什麼也沒抓到，壞掉了。`);
    }
    if (id === 'm_lure') { removePlaced(k); s.lured.push({ x, z: z + 1, id: LURE_BUGS[Math.floor(Math.random() * LURE_BUGS.length)] }); sum.lines.push('源石蟲引誘器I 觸發了！有稀有的源石蟲被吸引過來。'); }
    if (ITEMS[id].cap) {
      let got = 0; sum.lines.push(...G.penNight(k));
      for (const a of s.pens[k] || []) {
        if (a.born === s.day) continue; // 剛出生的隔天才開始產出
        const hungry = a.fed !== s.day - 1, d = ANIMALS[a.id], p = d.p * (hungry ? .6 : 1.7) * (1 + a.love / 150);
        if (a.pet !== s.day - 1) a.love = Math.max(0, a.love - 1);
        if (hungry) a.love = Math.max(0, a.love - 2); // 星露谷：沒吃飯會不開心
        if (Math.random() < p) { const [oid, on] = d.out[Math.floor(Math.random() * d.out.length)]; addOut(k, G.animalQuality(a, oid, hungry), on); got++; }
        if (d.rare && Math.random() < d.rare[1] * (1 + a.love / 100)) { addOut(k, d.rare[0], 1); got++; }
      }
      if (got) sum.lines.push(`${ITEMS[id].name}裡的狩獵物產出了食材，記得去收。`);
    }
  }
  placeTreasure(R);
  const fNext = (s.day) % 7 === 6 ? FESTIVALS[Math.floor(s.day / 7) % 2] : null;
  if (fNext) sum.lines.push(`明天（週日）9:00～16:00 是「${fNext.name}」！${fNext.desc}`);
  // 天氣
  s.weather = rollWeather(s.day);
  if (G.wetWeather()) for (const [k,so] of Object.entries(s.soil)) if(!G.isGreenBed(...k.split(',').map(Number))) so.wet = 1;
  for (const [k, id] of Object.entries(s.placed)) {
    if (id !== 'sprinkler' && id !== 'sprinkler2') continue;
    const [x, z] = k.split(',').map(Number);
    const around = id === 'sprinkler2' ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dz] of around) { const so = s.soil[key(x + dx, z + dz)]; if (so) so.wet = 1; }
  }
  sum.lines.push(WEATHER_TEXT[s.weather]);
  newDayEvents(R, sum);
  G.visitorDawn(sum);
  G.expeditionSync();
  // 基建派駐
  const PROD = [['ori', 3], ['wood', 4], ['sugar', 2], ['ori2', 1], ['rock', 3], ['junk', 1]];
  for (const [id, st] of Object.entries(s.assign)) {
    const def = NPCS.find(n => n.id === id), tr = s.npc[id].trust;
    if (!def || id === s.char) { delete s.assign[id]; continue; }
    s.npc[id].trust = Math.min(200, tr + 1);
    if (st === 'farm') {
      let n = 6 + Math.floor(tr / 25), done = 0;
      for (const so of Object.values(s.soil)) if (n > 0 && so.crop && !so.wet) { so.wet = 1; n--; done++; }
      if (done) sum.lines.push(`${def.name}一早替 ${done} 格作物澆了水。`);
    } else if (st === 'craft') {
      const [it, n] = PROD[Math.floor(Math.random() * PROD.length)], q = n * (1 + Math.floor(tr / 80));
      const e = s.craftOut.find(x => x[0] === it); e ? e[1] += q : s.craftOut.push([it, q]);
      sum.lines.push(`${def.name}在製造站生產了 ${ITEMS[it].name} ×${q}（到製造站領取）。`);
    }
  }
  makeRequests();
  s.sanity = passout ? Math.round(G.maxSan() * .8) : s.time > 1440 ? Math.round(G.maxSan() * .9) : G.maxSan();
  s.time = DAY_START; [s.px,s.pz]=TOWN.home; s.water = s.water;
  player.x = s.px; player.z = s.pz; player.fx = 0; player.fz = 1;
  refreshObjects();
  const R2 = rng(s.day * 31 + 5); for (const a of G.npcs) placeNpc(a, R2);
  save();
  UI.open('summary', sum);
};

// ───────── 存檔 ─────────
function save() { const s = S(); if (!s) return; s.px = player.x; s.pz = player.z; try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { } }
G.save = save;
G.hasSave = () => { try { return !!JSON.parse(localStorage.getItem(SAVE_KEY))?.v; } catch (e) { return false; } };
addEventListener('pagehide', save);
setInterval(() => { if (!G.paused) save(); }, 30000);

G.start = async (char, cont) => {
  G.resetRoomRenderer?.();
  let st = null;
  if (cont) { try { st = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { } }
  G.state = st?.v ? st : newState(char);
  const s = S();
  // 舊存檔補欄位
  for (const n of NPCS) s.npc[n.id] ||= { trust: 0, talk: 0, gift: 0, got: [] };
  s.char = 'amiya'; // 操作角色固定為阿米婭
  s.skills ||= { farm: 0, mine: 0, forage: 0, fish: 0 }; s.skills.bug ||= 0;
  s.tools.rod ||= 0; s.tools.net ||= 0; s.unlocked ||= []; s.recent ||= [];
  s.wheelSlots = normalizeWheel(s.wheelSlots || [...TOOL_ORDER, ...s.recent.slice(0, 2)], id => !!ITEMS[id]);
  if (s.hold === undefined) s.hold = s.inv[s.sel || 0]?.id || 'hoe';
  delete s.sel;
  if (!G.count('net')) G.addItem('net', 1, true);
  s.seen ||= {}; s.dexGot ||= []; s.assign ||= {}; s.craftOut ||= [];
  s.relics ||= []; s.mach ||= {}; s.pens ||= {}; s.treasure ||= []; s.bundles ||= {}; s.foot ||= {};
  if(!s.staminaRebalance){s.maxSan+=25;s.sanity=Math.min(s.sanity+25,s.maxSan+Math.min(40,G.comfort()*2));s.staminaRebalance=1;}
  if(!s.relaxedPace){s.maxSan+=50;s.sanity=Math.min(s.sanity+50,s.maxSan+Math.min(40,G.comfort()*2));s.relaxedPace=1;}
  G.initLifeState(s);
  G.initFood(s);
  G.initVisitors(s);
  G.initExpeditions(s);
  if ((s.v || 1) < 2) migrateItems(s);
  const townChanged=G.initTown(s,!!st);
  G.initFrontier(s);
  G.initDorm?.(s);
  const companionAdded=G.initCompanions(s);
  G.initMoments?.(s);
  G.initStory?.(s);
  G.initAnimals?.(s);
  G.initHearts?.(s);
  G.initOutings(s);
  delete s.assign.amiya;
  for (const sl of s.inv) if (sl && ITEMS[sl.id] && ITEMS[sl.id].type !== 'tool' && ITEMS[sl.id].type !== 'seed') s.seen[sl.id] ||= s.day;
  if (!G.count('rod')) G.addItem('rod', 1, true);
  if (!st) { makeRequests(); s.forage = {}; G.state.time = DAY_START; }
  player.x = s.px; player.z = s.pz;
  if (st && !s.treasure.length) placeTreasure(rng(s.day * 131 + 1));
  if (!s.tasks) { newDayEvents(rng(s.day * 53 + 9), { lines: [] }); if (G.seasonDay() !== 1) seasonLetter(); }
  if (!mailbox) { mailbox = makeMailbox(); mailbox.position.set(TOWN.mail[0],0,TOWN.mail[1]); scene.add(mailbox); }
  refreshObjects();
  G.prepareVisitorSites();
  UI.loading(true);
  try { await Promise.all([spawnActors(), warmCreatures()]); } catch (e) { console.error(e); UI.toast(null, '小人載入失敗：' + e.message); }
  // 載入畫面期間先把全場材質的著色器編譯好，避免第一次走到新區域時卡一下
  try { await renderer.compileAsync(scene, camera); } catch (e) { console.warn('預先編譯著色器失敗', e); }
  UI.loading(false);
  if (!st) { // 第一天：採集物
    const R = rng(1);
    for (let i = 0, n = 0; i < 200 && n < 4; i++) { const x = 2 + Math.floor(R() * 26), z = 23 + Math.floor(R() * 15); if (!blocked(x, z) && tileAt(x, z) === T.GRASS) { s.forage[key(x, z)] = ['licorice', 'mushroom', 'egg'][n % 3]; n++; } }
    placeTreasure(rng(2));
    refreshObjects();
  }
  G.paused = false;
  UI.hotbar(); UI.hud(true);
  if(townChanged){save();if(st)UI.toast(null,'中央商圈與家園已完成重排，原農田保留；搬移紀錄可在家園面板查看。');}
  if(companionAdded&&st)UI.toast(null,'幹員新增共同活動與相處記錄：交談時選「一起做點事」，或按 O 查看。');
  if (!st) UI.open('intro');
};
// 舊版（v1）存檔：誤用圖示的道具換成查證過的新道具，沒有對應的依原售價退款
function migrateItems(s) {
  let refund = 0;
  const conv = (id, n) => {
    if (ITEMS[id] && !MIGRATE[id] && !REFUND[id]) return [[id, n]];
    if (MIGRATE[id]) return [[MIGRATE[id][0], n * MIGRATE[id][1]]];
    refund += (REFUND[id] || 0) * n; return [];
  };
  const old = s.inv; s.inv = Array(old.length).fill(null);
  const add = (id, n) => { const e = s.inv.find(x => x && x.id === id && ITEMS[id].type !== 'tool'); if (e) e.n += n; else { const i = s.inv.indexOf(null); if (i >= 0) s.inv[i] = { id, n }; } };
  for (const sl of old) if (sl) for (const [id, n] of conv(sl.id, sl.n)) add(id, n);
  s.bin = (s.bin || []).flatMap(b => conv(b.id, b.n).map(([id, n]) => ({ id, n })));
  for (const [k, id] of Object.entries(s.placed)) { const c = conv(id, 1); if (c.length) s.placed[k] = c[0][0]; else delete s.placed[k]; }
  for (const so of Object.values(s.soil)) { delete so.fert; if (so.crop) { const c = CROP_MIGRATE[so.crop.id]; if (c) so.crop.id = c; else so.crop = null; if (so.crop) so.crop.age = Math.min(so.crop.age, CROPS[so.crop.id].days); } }
  s.forage = {}; s.craftOut = (s.craftOut || []).flatMap(([id, n]) => conv(id, n));
  s.requests = []; s.unlocked = (s.unlocked || []).filter(u => UNLOCKS[u]);
  for (const id of Object.keys(s.seen)) if (!ITEMS[id]) delete s.seen[id];
  if (refund) { s.money += refund; setTimeout(() => UI.toast('GOLD', `道具改版：舊道具已換新或退款（退回 ${refund} 龍門幣）`), 1500); }
  s.v = 2;
}
G.reset = () => { G.state = null; localStorage.removeItem(SAVE_KEY); location.reload(); };

// ───────── 主迴圈 ─────────
const clock = new THREE.Clock();
const camTarget = new THREE.Vector3(TOWN.home[0],0,TOWN.home[1]);
const skyKeys = [ // [分鐘, 地平線色, 天頂色, 太陽強度, 半球強度, 燈光]
  [360, 0xf6cfa8, 0x8ab4d8, 1.2, .8, .6], [450, 0xcdeaf6, 0x5aaee6, 2.0, 1.0, 0], [1020, 0xcdeaf6, 0x5aaee6, 2.0, 1.0, 0], [1110, 0xf8b07a, 0x6a88c0, 1.4, .8, .3],
  [1200, 0x5a5480, 0x2a2f5a, .5, .5, 1], [1290, 0x1e2444, 0x0c1028, .3, .4, 1], [1560, 0x141a33, 0x070a1a, .25, .36, 1],
];
const cA = new THREE.Color(), cB = new THREE.Color(), cT = new THREE.Color();
let lampLevel = 0, lastT = 0, flashT = 0;
function lighting() {
  const s = S(), t = s.time;
  let i = 0; while (i < skyKeys.length - 2 && t > skyKeys[i + 1][0]) i++;
  const a = skyKeys[i], b = skyKeys[i + 1], f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
  cA.setHex(a[1]).lerp(cB.setHex(b[1]), f);
  cT.setHex(a[2]).lerp(cB.setHex(b[2]), f);
  let sunI = a[3] + (b[3] - a[3]) * f, hemiI = a[4] + (b[4] - a[4]) * f, lamp = a[5] + (b[5] - a[5]) * f;
  if (s.weather === 'storm') { if (Math.random() < .004) flashT = 1; if (flashT > .01) { flashT *= .86; } else flashT = 0; }
  if (G.wetWeather() || s.weather === 'snow') { cA.lerp(cB.setHex(s.weather === 'snow' ? 0xc8d0d8 : s.weather === 'storm' ? 0x6a7480 : 0x8a96a2), .6); cT.lerp(cB.setHex(0x6a7682), .7); sunI *= .45; hemiI *= .9; lamp = Math.max(lamp, .4); }
  if (flashT) { sunI += flashT * 3; hemiI += flashT * 1.6; cA.lerp(cB.setHex(0xeef4ff), flashT * .5); }
  scene.background.copy(cA); scene.fog.color.copy(cA);
  const now = clock.elapsedTime, dt = Math.min(.1, now - lastT); lastT = now;
  sky.update(camera.position, cT, cA, dt, lamp);
  sky.mat.uniforms.sunDir.value.copy(sun.position).sub(sun.target.position).normalize();
  post.mat.uniforms.night.value = lamp;
  for (const fi of world.fires) { fi.mesh.scale.set(1 + Math.sin(now * 13 + fi.x) * .12, 1.6 + Math.sin(now * 9) * .3, 1); }
  // 柔和的主光配較足的環境光，讓場景與原作小人的繪製明暗接近。
  // 寫實：強日光＋較弱的天空補光，讓陰影與體積明顯
  sun.intensity = sunI * 1.1; hemi.intensity = hemiI * .85;
  sun.color.setHex(t > 1080 || t < 420 ? 0xffc49a : 0xfff3dd);
  windowMat.emissiveIntensity = lamp * 1.2; lampLevel = lamp;
  for (const m of world.lampLights) m.emissiveIntensity = lamp * 1.5;
}

function updatePlayer(dt) {
  let mx = 0, mz = 0;
  if (keys.has('w') || keys.has('arrowup')) mz -= 1;
  if (keys.has('s') || keys.has('arrowdown')) mz += 1;
  if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
  if (keys.has('d') || keys.has('arrowright')) mx += 1;
  mx += joy.x; mz += joy.z;
  // 輸入是「螢幕方向」，依鏡頭水平角轉成世界方向
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  [mx, mz] = [cy * mx + sy * mz, -sy * mx + cy * mz];
  const len = Math.hypot(mx, mz);
  player.lock = Math.max(0, player.lock - dt);
  if (fishing) {
    if (len > .3 && fishing.phase !== 'reel') endFishing('收竿了。');
    else { player.chibi.group.position.set(player.x, groundY(player.x, player.z), player.z); return; }
  }
  if (player.sitting) {
    if (len > .3) standUp();
    else {
      const s = S(); s.sanity = Math.min(G.maxSan(), s.sanity + dt * MIN_PER_SEC * .3);
      player.chibi.group.position.set(player.x, .12, player.z); return;
    }
  }
  const moving = len > .15 && player.lock <= 0;
  // Caps Lock 開啟或輕推搖桿＝躡手躡腳（捕蟲用）；按住 Shift＝跑步
  const sneak = G.sneakLocked || (len > .15 && len < .62 && (joy.x || joy.z));
  const run = !sneak && keys.has('shift');
  player.gait = !moving ? 'still' : sneak ? 'sneak' : run ? 'run' : 'walk';
  if (moving) {
    mx /= Math.max(1, len); mz /= Math.max(1, len);
    const tired = S().sanity <= 0 ? .55 : 1;
    const sp = 4.2 * dt * tired * (1 + G.perk('forage','speed') + G.foodBonus('speed')) * (sneak ? .45 : run ? 1.6 : 1);
    const ox=player.x, oz=player.z;
    const nx = player.x + mx * sp, nz = player.z + mz * sp;
    if (walkable(nx, player.z)) player.x = nx;
    if (walkable(player.x, nz)) player.z = nz;
    if (Math.abs(mx) > Math.abs(mz)) { player.fx = Math.sign(mx); player.fz = 0; } else { player.fx = 0; player.fz = Math.sign(mz); }
    const sx = mx * cy - mz * sy; if (Math.abs(sx) > .1) player.chibi.face(sx > 0 ? 1 : -1);
    // 每輪腳步約 2.8 格；依實際位移同步加速、慢走與滑牆時的步頻。
    const moved=Math.hypot(player.x-ox,player.z-oz),speed=moved/Math.max(dt,.0001);
    player.moveSpeed=speed;
    if(moved>.0001)player.chibi.setAnim('Move',true,Math.min(5,speed*(player.chibi.duration('Move')||1)/2.8));
    else {player.gait='still';player.chibi.setAnim('Relax');}
  } else {player.moveSpeed=0;if(player.lock<=0)player.chibi.setAnim('Relax');}
  player.chibi.group.position.set(player.x, groundY(player.x, player.z), player.z);
}

// 擋在鏡頭與角色之間的建築變半透明、樹木暫時隱藏
const occRay = new THREE.Ray(), headPos = new THREE.Vector3(), toCam = new THREE.Vector3(), occHit = new THREE.Vector3();
function fadeOccluders() {
  headPos.set(player.x, 1, player.z);
  toCam.copy(camera.position).sub(headPos);
  const camLen = toCam.length(); toCam.normalize();
  occRay.set(headPos, toCam);
  for (const g of world.buildings) {
    const hitB = occRay.intersectBox(g.userData.box, occHit);
    const want = hitB && headPos.distanceTo(occHit) < camLen ? .28 : 1;
    if (Math.abs(g.userData.fade - want) < .01) continue;
    g.userData.fade += (want - g.userData.fade) * .25;
    if (Math.abs(g.userData.fade - want) < .02) g.userData.fade = want;
    const f = g.userData.fade;
    g.traverse(m => {
      if (!m.isMesh) return;
      const tr = f < 1 || m.userData.op < 1;
      if (m.material.transparent !== tr) { m.material.transparent = tr; m.material.needsUpdate = true; }
      m.material.opacity = m.userData.op * f; m.material.depthWrite = f >= 1;
    });
  }
  const hx = toCam.x, hz = toCam.z, hl = Math.hypot(hx, hz) || 1, tanP = Math.tan(cam.pitch);
  for (const o of world.trees) {
    if (o.removed) continue;
    const dx = o.x + .5 - player.x, dz = o.z + .5 - player.z;
    const along = (dx * hx + dz * hz) / hl, lat = Math.abs(dx * hz - dz * hx) / hl;
    const block = along > .4 && along < 9 && lat < 1.05 && 2.5 * o.s > 1 + along * tanP;
    if (block !== !!o.faded) { o.faded = block; block ? world.hideTree(o) : world.showTree(o); }
  }
}

let promptText = '';
const viewFrustum = new THREE.Frustum(), viewProjection = new THREE.Matrix4(), actorBounds = new THREE.Sphere(new THREE.Vector3(), 2);
let shadowElapsed = 1, shadowX=NaN,shadowZ=NaN,shadowIndoor=false;
let frameAverage = 1 / 60, qualityElapsed = 0;
let lastRender=0;
function frame(now=performance.now()) {
  requestAnimationFrame(frame);
  if(UI.isFrozen?.())return;
  const interval=UI.isOpen()||G.paused?1000/30:1000/60;
  if(now-lastRender<interval-.5)return;
  lastRender=now-(now-lastRender)%interval;
  const elapsed = clock.getDelta();
  // 依實際前景幀時間調整解析度；介面仍維持原生解析度，避免弱裝置持續掉幀。
  if (!document.hidden && !UI.isOpen() && !G.paused && player.chibi && elapsed < .2) {
    frameAverage += (elapsed - frameAverage) * .025; qualityElapsed += elapsed;
    if (qualityElapsed > 3 && frameAverage > .028 && renderer.getPixelRatio() > .85) {
      renderer.setPixelRatio(Math.max(.85, renderer.getPixelRatio() * .8)); resize(); qualityElapsed = 0;
    }
  }
  wallClock();
  tick(Math.min(.05, elapsed));
}
// 遊戲時間依現實時間流動：打開介面、切到背景分頁也照走（只有過夜結算等 G.paused 時停）。
// 背景分頁不跑 requestAnimationFrame，改由計時器補上經過的時間。
let lastWall = performance.now();
function advanceClock(dt) {
  const s = S(); if (!s || !player.chibi || G.paused || UI.isOpen() || dt <= 0) return;
  s.time += dt * MIN_PER_SEC;
  if (s.time >= DAY_END) { s.time = DAY_END; G.endDay(true); }
}
function wallClock() { const now = performance.now(), d = (now - lastWall) / 1000; lastWall = now; advanceClock(d); }
setInterval(wallClock, 1000); // 依經過時間補差，前景重複呼叫也不會多算
// 測試用：在背景分頁中手動推進 n 幀
G.step = (n = 1, dt = 1 / 30) => { for (let i = 0; i < n; i++) { advanceClock(dt); tick(dt); } };
G.player = player;
function tick(dt) {
  if (!S() || !player.chibi) { // 標題畫面：鏡頭緩慢環繞
    const t = clock.elapsedTime;
    camera.position.set(22 + Math.sin(t * .06) * 12, 15, 30 + Math.cos(t * .06) * 4); camera.lookAt(22, 0, 12);
    sun.position.set(34, 26, 22); sun.target.position.set(22, 0, 12);
    sky.update(camera.position, new THREE.Color(0x5aaee6), new THREE.Color(0xcdeaf6), .016, 0);
    post.render(scene, camera); return;
  }
  const s = S();
  G.outingsContext();
  const indoors=!!G.inDorm?.();
  const live = !G.paused && !UI.isOpen();
  if (live) {
    updatePlayer(dt);
    if(!indoors){updateFishing(dt);updateBugs(dt);}
  } else if (player.lock <= 0 && !UI.isOpen('talk') && !player.sitting) player.chibi.setAnim('Relax');
  if (!indoors&&(live || UI.isOpen('talk'))) updateNpcs(dt);
  updateCreaturePreviews(dt);
  // 看板朝向鏡頭
  player.chibi.mesh.quaternion.copy(camera.quaternion);
  for (const a of G.npcs) a.chibi.mesh.quaternion.copy(camera.quaternion);
  // 鏡頭
  // 宿舍室內在地圖外，不套用地圖邊界；進出宿舍等遠距移動時鏡頭直接跳過去
  const camGoal = G.inDorm?.() ? new THREE.Vector3(player.x, 0, player.z) : new THREE.Vector3(Math.max(9, Math.min(W - 9, player.x)), 0, Math.max(6, Math.min(H - 4, player.z)));
  if (camTarget.distanceTo(camGoal) > 30) { camTarget.copy(camGoal); renderer.shadowMap.needsUpdate = true; } else camTarget.lerp(camGoal, Math.min(1, dt * 5));
  const k = Math.min(1, dt * 8);
  cam.yaw += (cam.tYaw - cam.yaw) * k; cam.pitch += (cam.tPitch - cam.pitch) * k; cam.dist += (cam.tDist - cam.dist) * k;
  const hd = cam.dist * Math.cos(cam.pitch);
  camera.position.set(camTarget.x + Math.sin(cam.yaw) * hd, cam.dist * Math.sin(cam.pitch) + .8, camTarget.z + Math.cos(cam.yaw) * hd);
  camera.lookAt(camTarget.x, .8, camTarget.z);
  camera.updateMatrixWorld();
  viewFrustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const a of G.npcs) { actorBounds.center.copy(a.chibi.group.position); a.chibi.setCulled(!viewFrustum.intersectsSphere(actorBounds)); }
  playerAtlas?.update(dt);
  if(!indoors)atlas?.update(live || UI.isOpen('talk') ? dt : dt * .3);
  if(!indoors)fadeOccluders();
  sun.position.set(camTarget.x + 12, 26, camTarget.z + 8); sun.target.position.copy(camTarget);
  if(indoors){hemi.intensity=1.7;sun.intensity=1.7;post.mat.uniforms.night.value=0;}else lighting();
  // 靜態場景陰影保留快取；移動與物件變化最遲在下一次更新反映。
  shadowElapsed += dt;
  // 靜止時沿用陰影；移動時限頻，避免每 0.2 秒無條件重畫整張場景造成頓挫。
  if(shadowIndoor!==indoors||!Number.isFinite(shadowX)||shadowElapsed>=.3&&Math.hypot(camTarget.x-shadowX,camTarget.z-shadowZ)>.3||shadowElapsed>=1&&!indoors&&G.npcs.some(a=>a.mode==='walk'&&Math.hypot(a.x-player.x,a.z-player.z)<20)){renderer.shadowMap.needsUpdate=true;shadowElapsed=0;shadowX=camTarget.x;shadowZ=camTarget.z;shadowIndoor=indoors;}
  // 游標
  if (pointerMouse) pickHover();
  const [tx, tz] = targetTile();
  cursor.position.set(tx + .5, Math.max(.02, tileTop(tileAt(tx, tz))) + .03, tz + .5);
  cursor.visible = live;
  // 提示
  const available = live ? interactables() : [];
  const n = live ? nearest(available) : null;
  updateInteractionHints(available, n, tx, tz, live && !fishing, dt);
  const so = s.soil[key(tx, tz)];
  const p = fishing ? (fishing.phase === 'wait' ? '等待魚上鉤……（按使用收竿）' : fishing.phase === 'bite' ? '！ 上鉤了！按使用' : '') : player.sitting ? '休息中・理智回復' : so?.crop && cropStage(so.crop) === 3 ? `收成 ${CROPS[so.crop.id].name}` : s.forage[key(tx, tz)] ? `採集 ${ITEMS[s.forage[key(tx, tz)]].name}` : s.treasure?.some(t => t.x === tx && t.z === tz && treasureMeshes.get(key(tx, tz))?.visible) ? '用鋤頭挖開埋沒金屬箱' : s.bottle && s.bottle.x === tx && s.bottle.z === tz ? '撿起漂流瓶' : G.starNow ? '★ 流星！按「互動」許願' : n?.npc ? n.label : (live && objAt(tx, tz)?.type === 'tree' && !s.shook?.includes(key(tx, tz))) ? '搖一搖樹' : n ? n.label : '';
  if(!indoors)updateSeasonFx(dt, live);
  if (p !== promptText) { promptText = p; UI.prompt(p); }
  // 搖晃與漂浮
  for (const m of rockMeshes.values()) if (m.userData.shake > 0) { m.userData.shake -= dt; m.position.x = Math.floor(m.position.x) + .5 + Math.sin(m.userData.shake * 80) * .05; }
  const tt = clock.elapsedTime;
  for (const sp of forageMeshes.values()) sp.position.y = .5 + Math.sin(tt * 2 + sp.userData.ph) * .08;
  for (const [k, sp] of outMarks) sp.position.y = (sizeOf(s.placed[k]) > 1 ? 2.2 : 1.6) + Math.sin(tt * 2.5 + sp.userData.ph) * .1;
  if(!indoors){
  updatePens(dt); updateTreasure();
  updateCreatures(live ? dt : dt * .3, camera, viewFrustum);
  G.updateVisitors(live ? dt : dt * .3, viewFrustum);
  G.updateExpeditions();
  G.updateTown();
  G.updateFrontier();
  G.updateCompanions();
  G.updateOutings();
  }
  G.updateDorm();
  G.syncRoomRenderer();
  world.water.material.opacity = .8 + Math.sin(tt) * .03;
  if (world.waterTex) { const [a, b] = world.waterTex; a.offset.set(tt * .012, Math.sin(tt * .3) * .02); b.offset.set(tt * .02, Math.sin(tt * .25) * .03); }
  // 家具：夜間發光、能源核心旋轉
  for (const m of placedMeshes.values()) {
    if (m.userData.glow) m.userData.glow.emissiveIntensity = .3 + lampLevel * 1.4 + Math.sin(tt * 3) * .1;
    for(const c of m.userData.spinners||[])c.rotation.y+=dt*1.5;
  }
  updateParts(dt);
  // 雨
  const snow = s.weather === 'snow';
  rain.visible = !indoors&&(G.wetWeather() || snow);
  if (rain.visible) {
    const pos = rainGeo.attributes.position.array, sp = snow ? 1.8 : s.weather === 'storm' ? 22 : 16;
    rain.material.color.setHex(snow ? 0xffffff : 0xc8dcf0); rain.material.opacity = snow ? .9 : .55;
    rainDrops.forEach((d, i) => {
      d.y -= dt * sp; if (d.y < 0) { d.y = 14; d.x = Math.random() * 40 - 20; d.z = Math.random() * 40 - 20; }
      const x = camTarget.x + d.x + (snow ? Math.sin(d.y * 1.3 + i) * .4 : 0), z = camTarget.z + d.z;
      pos.set(snow ? [x, d.y, z, x + .06, d.y + .06, z] : [x, d.y, z, x - (s.weather === 'storm' ? .15 : .05), d.y + .5, z], i * 6);
    });
    rainGeo.attributes.position.needsUpdate = true;
  }
  UI.hud();
  post.render(G.renderScene||scene,camera);
}

// ───────── 廣場傳送（擴大地圖的往返便利功能） ─────────
G.travelTo=(cx,cz,label='廣場')=>{
  if(!S()||!player.chibi)return false;
  // 先找安全落點，避免傳進玩家擺設、水面或建築。
  let landing=null;
  for(let r=0;r<=8&&!landing;r++)for(let dz=-r;dz<=r&&!landing;dz++)for(let dx=-r;dx<=r;dx++){
    if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
    const x=cx+dx,z=cz+dz;
    if(walkable(x,z)){landing={x,z};break;}
  }
  if(!landing){UI.toast(null,'附近沒有安全落點，請先移開部分擺設。');return false;}
  if(fishing)endFishing();standUp();UI.close();keys.clear();joy.x=joy.z=0;G.hold=false;
  player.x=landing.x;player.z=landing.z;player.lock=.35;player.gait='still';player.moveSpeed=0;
  player.chibi.slot.motion=null;player.chibi.setAnim('Relax');
  player.chibi.group.position.set(player.x,groundY(player.x,player.z),player.z);
  camTarget.set(player.x,0,player.z);renderer.shadowMap.needsUpdate=true;
  save();UI.toast(null,label==='廣場'?'已返回廣場。':`已抵達${label}。`);return true;
};

G.teleportPlaza=()=>G.travelTo(...TOWN.arrival,'中央廣場');

installAnimals(G, UI);
installLifeSystems(G, UI);
installFood(G,UI);
installVisitors(G,UI,{scene,camera,map,walkable});
installExpeditions(G,UI,{scene,camera,act});
installTown(G,UI,{scene,camera,map,walkable});
installFrontier(G,UI,{scene,camera,act});
installFurniture(G,UI,{scene,iconTex,sitAt});
installDorm(G,UI,{scene,T,refreshObjects});
installCompanions(G,UI,{scene,sitAt});
installOutings(G,UI,{sitAt,groundY,screenSign});
installMoments(G,UI);
installStory(G,UI);
installHearts(G,UI);
G.UI = UI; // 測試掛鉤
installRoomRenderer(G,{scene,hemi,sun,cursor,hints:interactionHints,placedMeshes});
UI.init(G);
requestAnimationFrame(frame);
