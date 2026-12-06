// 作物模型（重製）：彎曲葉片、漸層頂點色，每株合併成單一網格（一次繪製），依作物＋階段快取幾何。
import * as THREE from '../vendor/three.module.min.js';
import { gradientMap, artColor } from './look.js';

const MAT = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap, vertexColors: true, side: THREE.DoubleSide });
const cache = new Map();
const _c0 = new THREE.Color(), _c1 = new THREE.Color();

// 決定性亂數：同作物同階段長相固定，田裡靠擺放旋轉做變化
function rng(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h; };

class Builder {
  constructor() { this.parts = []; }
  // 依零件本地高度由低到高套 c0→c1 漸層
  add(geo, c0, c1 = c0, m = new THREE.Matrix4()) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    g.computeBoundingBox(); const { min, max } = g.boundingBox, span = Math.max(1e-4, max.y - min.y);
    _c0.set(artColor(c0)); _c1.set(artColor(c1));
    const p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - min.y) / span; col[i * 3] = _c0.r + (_c1.r - _c0.r) * t; col[i * 3 + 1] = _c0.g + (_c1.g - _c0.g) * t; col[i * 3 + 2] = _c0.b + (_c1.b - _c0.b) * t; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.applyMatrix4(m); this.parts.push(g); geo.dispose();
  }
  build() {
    let n = 0; for (const g of this.parts) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    for (const g of this.parts) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); bg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    bg.computeBoundingSphere(); return bg;
  }
}

const M4 = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1, sy = s, sz = s) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(s, sy, sz));

// 葉片：沿 +y 生長、向 +z 下垂、中肋對摺；len 長、wid 寬、droop 下垂、fold 對摺
function leafGeo(len, wid, droop = .4, fold = .25, seg = 7, shape = 'lance') {
  const pos = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const w = shape === 'oval' ? wid * Math.sin(Math.PI * Math.min(1, u * 1.05)) : shape === 'blade' ? wid * (1 - u * .92) : wid * Math.sin(Math.PI * Math.pow(u, .7)) * (1 - u * .25);
    const a = droop * u * u * 1.6, y = len * u * Math.cos(a * .6), z = len * Math.sin(a) * .7;
    for (const v of [-1, 0, 1]) pos.push(v * w, y - Math.abs(v) * w * fold * .3, z - Math.abs(v) * w * fold);
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 1, c = a + 3, d = a + 4; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// 旋轉體（菇傘、辣椒、根）
const lathe = (pts, seg = 10) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
// 彎曲：依高度把頂點往 +z 推
function bend(g, k) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) + k * y * y); } g.computeVertexNormals(); return g; }
// 細莖：錐管，可彎
function stemGeo(h, r0, r1, lean = 0, seg = 5) { const g = new THREE.CylinderGeometry(r1, r0, h, seg, 4, true).translate(0, h / 2, 0); return lean ? bend(g, lean / h) : g; }
function lighten(hex, k) { const c = new THREE.Color(hex); c.lerp(new THREE.Color(0xfff4c8), k); return c.getHex(); }
function darken(hex, k) { const c = new THREE.Color(hex); c.multiplyScalar(1 - k); return c.getHex(); }

const SOIL = 0x5e4330, SOIL_HI = 0x7a5a40;

function seedMound(b, r) {
  b.add(new THREE.SphereGeometry(.17, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), SOIL, SOIL_HI, M4(0, 0, 0, 0, 0, 0, 1, .35, 1));
  for (let i = 0; i < 3; i++) { const a = r() * 6.28, d = .03 + r() * .06; b.add(new THREE.SphereGeometry(.022, 6, 4), 0xd8c08a, 0xf0dcae, M4(Math.cos(a) * d, .055, Math.sin(a) * d, 0, 0, 0, 1, .7, 1)); }
}
// 發芽：兩片圓子葉＋一片新葉
function sprout(b, c, r) {
  b.add(stemGeo(.12, .012, .009, .02), 0x8fb860, 0xb8d880);
  for (const sgn of [-1, 1]) b.add(leafGeo(.11, .05, .9, .15, 5, 'oval'), c.leaf, lighten(c.leaf, .25), M4(0, .11, 0, sgn > 0 ? 0 : Math.PI, 1.05, 0));
  b.add(leafGeo(.06, .022, .3, .2, 4), c.leaf, lighten(c.leaf, .3), M4(0, .12, 0, Math.PI / 2 + r() * .4, .2, 0));
}

function grain(b, c, stage, r, flax) {
  const mature = stage === 3, n = stage === 1 ? 5 : flax ? 10 : 13;
  const base = mature && !flax ? 0xb8a050 : c.leaf, tip = mature && !flax ? 0xe8d27a : lighten(c.leaf, .3);
  const H = stage === 1 ? .22 : stage === 2 ? .5 : .62;
  for (let k = 0; k < n; k++) {
    const a = k * 2.399 + r() * .3, d = .02 + Math.sqrt(k / n) * .11, h = H * (.75 + r() * .35), lean = (r() - .5) * .25;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (flax) {
      // 亞麻：細直莖、互生小葉、頂端藍色五瓣花
      b.add(stemGeo(h, .009, .006, lean * .5), darken(c.leaf, .15), c.leaf, M4(x, 0, z, a));
      for (let j = 1; j < 5; j++) b.add(leafGeo(.07, .012, .2, .2, 3), c.leaf, lighten(c.leaf, .25), M4(x, h * j / 5.5, z, a + j * 2.1, .9, 0));
      if (mature && k % 2 === 0) {
        const fy = h + .01;
        for (let p = 0; p < 5; p++) b.add(leafGeo(.045, .028, -.2, 0, 3, 'oval'), 0x6f8fe0, 0xa8c0ff, M4(x, fy, z, p * 1.2566, 1.35, 0));
        b.add(new THREE.SphereGeometry(.012, 5, 4), 0xf0e080, 0xf0e080, M4(x, fy + .008, z));
      } else if (stage >= 2) b.add(new THREE.SphereGeometry(.018, 6, 4), 0x9ab860, 0xb8d880, M4(x, h + .01, z, 0, 0, 0, 1, 1.4, 1));
      continue;
    }
    // 稻：細長葉叢＋下垂稻穗
    b.add(leafGeo(h, .022, .9 + r() * .5, .35, 7, 'blade'), darken(base, .1), tip, M4(x, 0, z, a + Math.PI / 2, -.08 + lean, 0));
    if (stage >= 2 && (mature || k % 2 === 0)) {
      const sh = h * 1.05;
      b.add(stemGeo(sh, .008, .006, .06), base, tip, M4(x, 0, z, a));
      for (let j = 0; j < 7; j++) {
        const t = j / 6, py = sh + .02 - t * t * .14, pz = .06 + t * .09;
        b.add(new THREE.SphereGeometry(.017, 6, 4), mature ? c.fruit : 0xb8c86a, mature ? lighten(c.fruit, .25) : 0xd0dc90, M4(x + Math.sin(a) * pz, py, z + Math.cos(a) * pz, a, .6, 0, 1, 1.7, 1));
      }
    }
  }
}

function root(b, c, stage, r) {
  // 魔甘草：羽狀複葉蓮座，成熟時露出肥厚根頭與紫色花穗
  const n = 6, L = stage === 2 ? .3 : .34;
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2 + r() * .4, tilt = .55 + r() * .25;
    const stem = new THREE.Matrix4().makeRotationX(tilt).premultiply(new THREE.Matrix4().makeRotationY(a));
    b.add(stemGeo(L, .01, .006), darken(c.leaf, .2), c.leaf, stem);
    for (let j = 1; j <= 4; j++) {
      const p = new THREE.Vector3(0, L * j / 4.6, 0).applyMatrix4(stem);
      for (const sgn of [-1, 1]) b.add(leafGeo(.07, .03, .3, .1, 4, 'oval'), c.leaf, lighten(c.leaf, .3), M4(p.x, p.y, p.z, a + sgn * 1.25, tilt * .4 + .6, 0));
    }
    const tp = new THREE.Vector3(0, L, 0).applyMatrix4(stem);
    b.add(leafGeo(.075, .032, .3, .1, 4, 'oval'), c.leaf, lighten(c.leaf, .3), M4(tp.x, tp.y, tp.z, a, tilt + .3, 0));
  }
  if (stage === 3) {
    b.add(lathe([[0, -.02], [.07, .0], [.09, .05], [.075, .1], [.03, .13], [0, .135]], 10), darken(c.fruit, .2), c.fruit, M4(0, 0, 0, 0, 0, 0, 1.2, 1, 1.2));
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + .5, x = Math.cos(a) * .05, z = Math.sin(a) * .05, h = .38 + r() * .08;
      b.add(stemGeo(h, .008, .005, .04), darken(c.leaf, .15), c.leaf, M4(x, .05, z, a));
      for (let j = 0; j < 6; j++) b.add(new THREE.SphereGeometry(.018, 6, 4), 0x9a6ac8, 0xc8a0f0, M4(x, .05 + h - j * .035, z, 0, 0, 0, 1, 1.3, 1));
    }
  }
}

function bush(b, c, stage, r) {
  // 野紅角：寬葉灌木，生長期開白花，成熟垂掛彎角果
  const H = stage === 2 ? .45 : .55;
  b.add(stemGeo(H * .8, .025, .012, 0, 6), darken(c.leaf, .35), darken(c.leaf, .1));
  for (let t = 0; t < 3; t++) {
    const y = H * (.3 + t * .27), n = 6 - t;
    for (let k = 0; k < n; k++) {
      const a = k / n * 6.283 + t * .7 + r() * .3, sz = .2 * (1 - t * .15);
      b.add(leafGeo(sz, sz * .42, .5, .3, 6, 'oval'), darken(c.leaf, .1), lighten(c.leaf, .22), M4(Math.cos(a) * .03, y, Math.sin(a) * .03, a, 1 - t * .2, 0));
    }
  }
  b.add(leafGeo(.12, .05, .2, .3, 5, 'oval'), c.leaf, lighten(c.leaf, .3), M4(0, H * .95, 0, r() * 6, .25, 0));
  if (stage === 2) for (let k = 0; k < 4; k++) {
    const a = k * 1.57 + .4, x = Math.cos(a) * .12, z = Math.sin(a) * .12, y = H * .7;
    for (let p = 0; p < 5; p++) b.add(leafGeo(.03, .02, -.3, 0, 3, 'oval'), 0xf4f0e0, 0xffffff, M4(x, y, z, p * 1.2566, 1.9, 0));
  }
  if (stage === 3) for (let k = 0; k < 6; k++) {
    const a = k / 6 * 6.283 + .3, d = .13 + (k % 2) * .04, y = H * (.55 + (k % 3) * .12);
    const g = bend(lathe([[0, 0], [.02, .015], [.027, .06], [.024, .12], [.014, .17], [0, .2]], 8), 2.2);
    b.add(g, lighten(c.fruit, .15), darken(c.fruit, .12), M4(Math.cos(a) * d, y, Math.sin(a) * d, a + Math.PI, Math.PI - .15, 0));
    b.add(new THREE.CylinderGeometry(.03, .02, .025, 6), 0x4a8a3a, 0x6aaa4a, M4(Math.cos(a) * d, y + .005, Math.sin(a) * d));
  }
}

function mush(b, c, stage, r) {
  // 木屑菌：段木（樹皮＋年輪切面）上叢生菇
  if (stage >= 2) {
    b.add(new THREE.CylinderGeometry(.1, .11, .52, 9, 1, true), 0x5a3a24, 0x7a5236, M4(0, .1, 0, .3, 0, Math.PI / 2));
    for (const s of [-1, 1]) b.add(new THREE.CircleGeometry(.1, 9), 0xc8a070, 0xe0c08a, M4(s * .26 * Math.cos(.3), .1, -s * .26 * Math.sin(.3), .3 + s * Math.PI / 2, 0, 0));
    b.add(leafGeo(.08, .025, .5, .2, 3), 0x5a8a3a, 0x8ab85a, M4(.12, .17, .04, 1.2, .9, 0));
  }
  const n = stage === 1 ? 2 : stage === 2 ? 4 : 6, big = stage === 1 ? .45 : stage === 2 ? .75 : 1;
  for (let k = 0; k < n; k++) {
    const t = n > 1 ? k / (n - 1) - .5 : 0, s = big * (.65 + r() * .45) * (k % 2 ? .75 : 1);
    const x = t * .4 * Math.cos(.3), z = -t * .4 * Math.sin(.3) + (r() - .5) * .08, y0 = stage >= 2 ? .17 : 0, sh = .13 * s;
    b.add(lathe([[.025 * s, 0], [.03 * s, sh * .5], [.022 * s, sh]], 7), 0xe8dcc4, 0xf6efe0, M4(x, y0, z));
    const cap = lathe([[0, 0], [.07 * s, .002], [.11 * s, .012], [.12 * s, .03], [.1 * s, .06], [.06 * s, .085], [0, .095 * s]], 12);
    b.add(cap, 0xf0e4cc, stage === 3 ? darken(c.fruit, .45) : 0xb08a68, M4(x, y0 + sh - .005, z, r() * 6, (r() - .5) * .25, (r() - .5) * .25));
  }
}

export function makeCropGeometry(id, stage, c) {
  const key = id + ':' + stage; if (cache.has(key)) return cache.get(key);
  const b = new Builder(), r = rng(hash(key));
  if (stage === 0) seedMound(b, r);
  else if (c.shape === 'grain') grain(b, c, stage, r, id === 'flax');
  else if (c.shape === 'mush') mush(b, c, stage, r);
  else if (stage === 1) sprout(b, c, r);
  else if (c.shape === 'root') root(b, c, stage, r);
  else bush(b, c, stage, r);
  const g = b.build(); cache.set(key, g); return g;
}

export function makeCropMesh(id, stage, c) {
  const m = new THREE.Mesh(makeCropGeometry(id, stage, c), MAT);
  m.scale.setScalar(1.18); m.castShadow = true; m.receiveShadow = true; return m;
}
