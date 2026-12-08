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

// 葉片貼圖：一簇簇小葉（白～灰，乘上實例色），透明背景；左下角留一塊實心區給樹冠內核取樣
export const leafTex = (() => {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) {
    const x = 20 + R() * 216, y = 20 + R() * 216; if (Math.hypot(x - 128, y - 128) > 110) continue;
    const a = R() * 6.28, l = 9 + R() * 9, v = 172 + Math.floor(R() * 83);
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = `rgb(${v - 10},${v},${v - 25})`; c.beginPath(); c.ellipse(0, 0, l, l * .42, 0, 0, 6.3); c.fill();
    c.strokeStyle = `rgba(40,50,30,.35)`; c.lineWidth = 1; c.beginPath(); c.moveTo(-l, 0); c.lineTo(l, 0); c.stroke();
    c.restore();
  }
  c.fillStyle = 'rgb(150,160,130)'; c.fillRect(0, S - 12, 12, 12);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
})();
// 松針貼圖：沿旋轉體 v 方向向下斜的細針，重複貼在松樹層上
export const needleTex = (() => {
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  let sd = 23; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#9aa592'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) { const x = R() * S, y = R() * S, v = 110 + Math.floor(R() * 145), l = 5 + R() * 8, a = Math.PI / 2 + (R() - .5) * .9; c.strokeStyle = `rgb(${v - 8},${v},${v - 14})`; c.lineWidth = .8 + R() * .6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); t.anisotropy = 4; return t;
})();
// 寫實樹冠：實心內核＋一圈朝外的葉片卡（透明裁切），法線取球面方向，光照柔和
export function leafCardCrown(r = .62, seed = 1, n = 46) {
  let sd = seed * 977 + 3; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const pos = [], nor = [], uv = [], col = [], idx = [];
  const core = smooth(new THREE.IcosahedronGeometry(r * .8, 2)); core.computeVertexNormals();
  const cp = core.attributes.position, cn = core.attributes.normal;
  for (let i = 0; i < cp.count; i++) { pos.push(cp.getX(i), cp.getY(i) * .9, cp.getZ(i)); nor.push(cn.getX(i), cn.getY(i), cn.getZ(i)); uv.push(.02, .02); const k = .55 + .35 * (cp.getY(i) / (r * .8) * .5 + .5); col.push(k, k, k); }
  for (let i = 0; i < core.index.count; i++) idx.push(core.index.getX(i));
  const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + .5) / n, rr = Math.sqrt(1 - y * y), th = i * 2.39996 + R() * .5;
    d.set(Math.cos(th) * rr, y, Math.sin(th) * rr).normalize();
    const c0 = d.clone().multiplyScalar(r * (.82 + R() * .2)); c0.y *= .9;
    t1.crossVectors(d, Math.abs(d.y) > .9 ? new THREE.Vector3(1, 0, 0) : up).normalize(); t2.crossVectors(d, t1).normalize();
    const roll = R() * 6.28, ca = Math.cos(roll), sa = Math.sin(roll), s = r * (.62 + R() * .25);
    const a = t1.clone().multiplyScalar(ca).add(t2.clone().multiplyScalar(sa)).multiplyScalar(s), b = t1.clone().multiplyScalar(-sa).add(t2.clone().multiplyScalar(ca)).multiplyScalar(s);
    const base = pos.length / 3, shade = .62 + .45 * (d.y * .5 + .5);
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const p = c0.clone().addScaledVector(a, u).addScaledVector(b, v).addScaledVector(d, .08 * s);
      pos.push(p.x, p.y, p.z); const nn = p.clone().normalize(); nor.push(nn.x, nn.y, nn.z); uv.push((u + 1) / 2, (v + 1) / 2); col.push(shade, shade, shade);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
  return g;
}

// 動森風樹冠：圓滾滾的一大團，表面只有幾個柔和大鼓包，底部略收平
export function acCrown(r = .62, seed = 1, detail = 3) {
  const g = smooth(new THREE.IcosahedronGeometry(r, detail)), p = g.attributes.position, v = new THREE.Vector3();
  const bumps = []; let sd = seed * 131 + 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) { const y = R() * 1.6 - .5, a = R() * 6.28, rr = Math.sqrt(Math.max(0, 1 - y * y)); bumps.push(new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr).normalize()); }
  for (let k = 0; k < p.count; k++) {
    v.fromBufferAttribute(p, k); const n = v.clone().normalize();
    let d = 1; for (const b of bumps) d += Math.max(0, n.dot(b) - .7) / .3 * .1;
    v.multiplyScalar(d); if (v.y < -r * .45) v.y = -r * .45 + (v.y + r * .45) * .45; v.y *= .92;
    p.setXYZ(k, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return shadeByHeight(g, .74, 1.05);
}

// 動森風杉樹層：圓潤平滑的裙狀錐，邊緣微微捲起，沒有鋸齒
export function pineTier() {
  const g = new THREE.LatheGeometry([[0, -.56], [.42, -.6], [.6, -.54], [.64, -.46], [.5, -.24], [.32, .06], [.16, .36], [.04, .58], [0, .6]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
  g.computeVertexNormals();
  return shadeByHeight(g, .7, 1.06);
}

// 樹幹：圓潤平滑、往上略收、根部微微外擴
export function trunkGeo() {
  const g = new THREE.LatheGeometry([[.2, 0], [.16, .05], [.135, .16], [.12, .5], [.11, .82], [0, .86]].map(([x, y]) => new THREE.Vector2(x, y)), 9);
  g.computeVertexNormals();
  return shadeByHeight(g, .78, 1);
}

// 岩石：雜訊塑形的圓潤石塊，底部壓平；回傳快取（依 seed）
const rockCache = new Map();
export function rockGeo(seed = 0, flat = .78) {
  const k = seed + ':' + flat; if (rockCache.has(k)) return rockCache.get(k);
  // 動森風：圓潤的鵝卵石形，起伏很小、表面平滑
  const g = smooth(new THREE.IcosahedronGeometry(.38, 3)), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    const d = 1 + (noise(n.x * 1.1 + seed * 3.1, n.y * 1.1, n.z * 1.1 + seed) - .5) * .32;
    v.multiplyScalar(d); v.y *= flat; if (v.y < -.12) v.y = -.12 + (v.y + .12) * .2;
    // 切面：量化法線方向製造幾道大平面，像岩石的節理
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  shadeByHeight(g, .78, 1.05);
  rockCache.set(k, g); return g;
}

// 動森風小花：五片圓潤花瓣（吃實例色）＋花莖與黃色花心（固定色，分兩個網格）
const nonIdx = g => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; };
export const flowerPetals = (() => {
  const parts = [];
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; parts.push(nonIdx(new THREE.SphereGeometry(.055, 6, 3).scale(1, .4, .8).translate(Math.cos(a) * .06, .3, Math.sin(a) * .06))); }
  return merge(parts);
})();
export const flowerStem = (() => merge([nonIdx(new THREE.CylinderGeometry(.012, .016, .3, 4, 1, true).translate(0, .15, 0)), nonIdx(new THREE.SphereGeometry(.07, 5, 3).scale(1.2, .35, .5).translate(.06, .08, 0))]))();
export const flowerCenter = (() => merge([nonIdx(new THREE.SphereGeometry(.035, 6, 3).scale(1, .6, 1).translate(0, .315, 0))]))();
// 動森風草叢：幾片圓潤的立體草葉（扁錐），不再是貼圖片
export const grassTuft = (() => {
  const parts = [];
  for (let k = 0; k < 4; k++) { const a = k * 2.4, h = .2 + (k % 3) * .05, r = k ? .06 : 0; parts.push(nonIdx(new THREE.ConeGeometry(.035, h, 3, 1, true).scale(1, 1, .45).translate(0, h / 2, 0).rotateZ(Math.cos(a) * .35).rotateX(Math.sin(a) * .35).translate(Math.cos(a) * r, 0, Math.sin(a) * r))); }
  return shadeByHeight(merge(parts), .7, 1.08);
})();

// 動森風圓角方塊（單位尺寸），給各地區的建築與道具共用
export const roundBox = (() => {
  const g = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3(), r = .12;
  // 法線直接取「離內核最近點」的方向，面與倒角之間圓滑相接，同時保留貼圖 UV
  const nm = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-.5 + r, Math.min(.5 - r, v.x)), Math.max(-.5 + r, Math.min(.5 - r, v.y)), Math.max(-.5 + r, Math.min(.5 - r, v.z))); const d = v.clone().sub(c); if (d.lengthSq() > 1e-8) { d.normalize(); v.copy(c).addScaledVector(d, r); nm.setXYZ(i, d.x, d.y, d.z); } p.setXYZ(i, v.x, v.y, v.z); }
  return g;
})();

// 晶簇單柱：六角柱＋尖頂
export const crystalGeo = (() => {
  const body = new THREE.CylinderGeometry(.1, .12, .3, 6).translate(0, .15, 0), tip = new THREE.ConeGeometry(.1, .16, 6).translate(0, .38, 0);
  return merge([body, tip].map(x => { const n = x.toNonIndexed(); n.computeVertexNormals(); return shadeByHeight(n, .85, 1.15); }));
})();
