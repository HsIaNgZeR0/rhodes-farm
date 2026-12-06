// 自然物件的精緻幾何：樹冠、松樹層、樹幹、岩石、晶簇。
// 頂點色只當明暗倍率（底部暗、頂部亮，模擬環境遮蔽），實際顏色仍由實例色或材質色決定。
import * as THREE from '../vendor/three.module.min.js';

// 平滑 3D 雜訊（值雜訊＋三次插值），只在建模時用
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf), L = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => h3(xi + dx, yi + dy, zi + dz);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
const fbm = (x, y, z) => noise(x, y, z) * .65 + noise(x * 2.1, y * 2.1, z * 2.1) * .35;

// 依高度寫入明暗倍率；lo 底部、hi 頂部
function shadeByHeight(g, lo = .72, hi = 1.06, extra) {
  g.computeBoundingBox(); const { min, max } = g.boundingBox, span = Math.max(1e-4, max.y - min.y);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { let t = (p.getY(i) - min.y) / span; t = t * t * (3 - 2 * t); let k = lo + (hi - lo) * t; if (extra) k *= extra(p.getX(i), p.getY(i), p.getZ(i)); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
// 多面體預設不共用頂點，算出來是硬切面；合併同位置頂點後再算法線才會圓滑
function smooth(g) {
  const p = g.attributes.position, map = new Map(), pos = [], idx = [];
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; let j = map.get(k); if (j === undefined) { j = pos.length / 3; map.set(k, j); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } idx.push(j); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setIndex(idx); g.dispose(); return out;
}
function merge(list) {
  const geos = list.map(g => g.index ? g.toNonIndexed() : g);
  let n = 0; for (const g of geos) n += g.attributes.position.count;
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color']) { if (!geos.every(g => g.attributes[name])) continue; const a = new Float32Array(n * 3); let o = 0; for (const g of geos) { a.set(g.attributes[name].array, o); o += g.attributes[name].array.length; } out.setAttribute(name, new THREE.BufferAttribute(a, 3)); }
  out.computeBoundingSphere(); return out;
}

// 闊葉樹冠：一顆凹凸的葉團（大團＋幾個小團），表面有葉簇起伏
export function leafyCrown(r = .62, seed = 1) {
  const lumps = [[0, 0, 0, 1], [.42, -.12, .18, .62], [-.36, -.08, -.3, .58], [.05, .3, -.12, .6], [-.2, -.2, .4, .5]];
  const parts = lumps.map(([x, y, z, s], i) => {
    const g = smooth(new THREE.IcosahedronGeometry(r * s, 3)), p = g.attributes.position, v = new THREE.Vector3();
    for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const n = v.clone().normalize(); const d = 1 + (fbm(n.x * 2.6 + seed + i, n.y * 2.6, n.z * 2.6) - .5) * .34; v.multiplyScalar(d); v.y *= .9; p.setXYZ(k, v.x + x * r, v.y + y * r, v.z + z * r); }
    g.computeVertexNormals(); return g;
  });
  const g = merge(parts);
  return shadeByHeight(g, .7, 1.08);
}

// 松樹層：外緣鋸齒、略下垂的裙狀錐
export function pineTier(seed = 0) {
  const seg = 24, g = new THREE.LatheGeometry([[0, -.6], [.5, -.6], [.64, -.5], [.48, -.28], [.32, .02], [.17, .32], [0, .62]].map(([x, y]) => new THREE.Vector2(x, y)), seg);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < .01) continue;
    const a = Math.atan2(z, x), tooth = (Math.cos(a * 12 + seed) * .5 + .5);
    if (y < -.45) { p.setY(i, y - tooth * .1); const k = 1 + tooth * .1; p.setX(i, x * k); p.setZ(i, z * k); }
    else { const k = 1 + (fbm(x * 3 + seed, y * 3, z * 3) - .5) * .18; p.setX(i, x * k); p.setZ(i, z * k); }
  }
  g.computeVertexNormals();
  return shadeByHeight(g, .62, 1.1);
}

// 樹幹：根部外擴、往上收細、微彎
export function trunkGeo() {
  const g = new THREE.LatheGeometry([[.24, 0], [.17, .06], [.14, .18], [.12, .5], [.1, .82], [0, .84]].map(([x, y]) => new THREE.Vector2(x, y)), 9);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x); if (y < .1) { const k = 1 + Math.max(0, Math.cos(a * 4)) * .35 * (1 - y / .1); p.setX(i, x * k); p.setZ(i, z * k); } p.setX(i, p.getX(i) + y * y * .06); }
  g.computeVertexNormals();
  return shadeByHeight(g, .7, 1, (x, y, z) => .92 + .08 * Math.cos(Math.atan2(z, x) * 7));
}

// 岩石：雜訊塑形的圓潤石塊，底部壓平；回傳快取（依 seed）
const rockCache = new Map();
export function rockGeo(seed = 0, flat = .78) {
  const k = seed + ':' + flat; if (rockCache.has(k)) return rockCache.get(k);
  const g = smooth(new THREE.IcosahedronGeometry(.38, 2)), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    const d = 1 + (fbm(n.x * 1.8 + seed * 3.1, n.y * 1.8, n.z * 1.8 + seed) - .5) * .55;
    v.multiplyScalar(d); v.y *= flat; if (v.y < -.12) v.y = -.12 + (v.y + .12) * .2;
    // 切面：量化法線方向製造幾道大平面，像岩石的節理
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  shadeByHeight(g, .66, 1.08, (x, y, z) => .9 + fbm(x * 6 + seed, y * 6, z * 6) * .2);
  rockCache.set(k, g); return g;
}

// 晶簇單柱：六角柱＋尖頂
export const crystalGeo = (() => {
  const body = new THREE.CylinderGeometry(.1, .12, .3, 6).translate(0, .15, 0), tip = new THREE.ConeGeometry(.1, .16, 6).translate(0, .38, 0);
  return merge([body, tip].map(x => { const n = x.toNonIndexed(); n.computeVertexNormals(); return shadeByHeight(n, .85, 1.15); }));
})();
