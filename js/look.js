// 畫面風格：讓 3D 環境貼近 Spine 小人的 2D 動畫風格
//   1. 卡通著色（MeshToonMaterial＋五階柔和明暗）
//   2. 後製描邊：以深度的拉普拉斯值找輪廓，畫上「比底色更深的同色線」，像手繪線稿
//   3. 調色：統一低彩度的暖灰底色、夜色與柔和暗角
//   4. 漸層天空與雲
import * as THREE from '../vendor/three.module.min.js';

// 放寬中間色階：保留動畫明暗分區，減少模型表面像硬塑膠的強烈切面。
// 比照基建小人的賽璐珞上色：一階明確的影色＋亮面，邊界乾淨。
// 精緻卡通：影色→過渡→亮面三區，線性取樣讓交界有一點柔邊，不像硬切的塑膠
const tones = new Uint8Array([150, 150, 168, 214, 240, 255, 255, 255]);
export const gradientMap = new THREE.DataTexture(tones, 8, 1, THREE.RedFormat);
gradientMap.minFilter = gradientMap.magFilter = THREE.LinearFilter;
gradientMap.needsUpdate = true;

// 模型色盤統一：基建小人的配色乾淨、偏亮、彩度適中。
// 灰濁的中間色提高彩度與明度；近黑、近白與高彩度色（標誌、警示黃）維持原樣。
const _c = new THREE.Color(), _hsl = {};
export function artColor(color) {
  _c.set(color).getHSL(_hsl);
  let { h, s, l } = _hsl;
  // 動森風：色彩乾淨飽滿、偏明亮
  if (l > .08 && l < .95) {
    s = Math.min(1, s + (1 - s) * .16 * (1 - s));
    l = l + (1 - l) * .08 * (l > .2 ? 1 : l / .2);
  }
  return _c.setHSL(h, s, l).getHex();
}

// 共用材質入口：動森風格（名稱沿用，所有模型都經過這裡）
// 平滑明暗＋包覆光（暗面不會太黑）＋淡淡的光澤與邊緣亮光，避免黏土般的死霧面
export function realMat(o = {}) {
  const { gradientMap: _g, flatShading, roughness, metalness, ...rest } = o;
  const m = new THREE.MeshPhongMaterial({ shininess: 22, specular: 0x1c1c1c, ...rest });
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader
      // 包覆光：把 N·L 往暗面延伸，影子柔和明亮
      .replace('#include <lights_phong_pars_fragment>', THREE.ShaderChunk.lights_phong_pars_fragment.replace(
        'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
        'float dotNL = saturate( ( dot( geometryNormal, directLight.direction ) + 0.35 ) / 1.35 );'))
      .replace('#include <opaque_fragment>', `
        // 邊緣亮光：輪廓處帶一點天空色，讓物件像動森的柔亮塑面
        float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6);
        outgoingLight += diffuseColor.rgb * rim * 0.22;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'acnh-v1';
  return m;
}
const toonCache = new Map();
// 共用材質；同色同參數共用一個材質（名稱保留 toon 以相容舊呼叫）
export function toon(color, o = {}) {
  color = artColor(color);
  const { flatShading, ...rest } = o;
  const k = color + JSON.stringify(rest, (key, v) => (v && v.isTexture ? v.uuid : v));
  if (!Object.keys(rest).some(x => x === 'map' || x === 'transparent' || x === 'emissive') && toonCache.has(k)) return toonCache.get(k);
  const m = realMat({ color, ...rest });
  if (!rest.map && !rest.transparent && !rest.emissive) toonCache.set(k, m);
  return m;
}

// ───────── 靜態合批：把大量小裝飾合成「每種顏色一個網格」，減少繪製次數 ─────────
export class Batch {
  constructor() { this.groups = new Map(); }
  add(geo, color, matrix, opts = {}) {
    const k = color + (opts.emissive ? 'e' + opts.emissive : '');
    if (!this.groups.has(k)) this.groups.set(k, { color, opts, parts: [] });
    this.groups.get(k).parts.push([geo, matrix.clone()]);
  }
  build(parent, { castShadow = true, receiveShadow = true } = {}) {
    const out = [];
    for (const { color, opts, parts } of this.groups.values()) {
      let n = 0;
      const geos = parts.map(([g, m]) => { const ng = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m); n += ng.attributes.position.count; return ng; });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
      let o = 0;
      for (const g of geos) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; g.dispose(); }
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      bg.computeBoundingSphere();
      const mat = opts.emissive ? realMat({ color: artColor(color), emissive: opts.emissive, emissiveIntensity: opts.ei ?? .6 }) : toon(color);
      const mesh = new THREE.Mesh(bg, mat); mesh.castShadow = castShadow; mesh.receiveShadow = receiveShadow;
      parent.add(mesh); out.push(mesh);
    }
    this.groups.clear();
    return out;
  }
}

// ───────── 後製：描邊＋調色 ─────────
const POST_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const POST_FS = `
uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 res; uniform float near; uniform float far; uniform float thick; uniform float night;
varying vec2 vUv;
float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
float D(vec2 o){ return lin(texture2D(tDepth, vUv + o).x); }
void main(){
  vec3 c = texture2D(tColor, vUv).rgb;
  vec2 px = thick / res;
  float d0 = D(vec2(0.0));
  float dl = D(vec2(-px.x, 0.0)), dr = D(vec2(px.x, 0.0)), du = D(vec2(0.0, px.y)), dd = D(vec2(0.0, -px.y));
  float lap = (dl + dr + du + dd - 4.0 * d0) / max(d0, 0.001);
  // 動森風：不畫線稿；接觸處一點柔和遮蔽，整體明亮、色彩飽滿
  c *= 1.0 - smoothstep(0.01, 0.06, lap) * (1.0 - smoothstep(60.0, 160.0, d0)) * 0.12;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, 1.14);
  c = (c - 0.5) * 1.03 + 0.52;
  c *= mix(vec3(1.025, 1.01, 0.99), vec3(0.93, 0.98, 1.07), night);
  c += vec3(0.008, 0.010, 0.014) * (1.0 - smoothstep(0.0, 0.4, l));
  vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.23;
  gl_FragColor = linearToOutputTexel(vec4(max(c, 0.0), 1.0));
}`;
export class Post {
  constructor(renderer) {
    this.r = renderer;
    // 無 HDR 泛光需求，使用一般色彩緩衝與描邊後製，避免高解析度浮點 MSAA 的頻寬成本。
    this.rt = new THREE.WebGLRenderTarget(4, 4, { samples: 0, type: THREE.UnsignedByteType });
    this.rt.depthTexture = new THREE.DepthTexture(4, 4);
    this.rt.depthTexture.type = THREE.UnsignedIntType;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { tColor: { value: this.rt.texture }, tDepth: { value: this.rt.depthTexture }, res: { value: new THREE.Vector2(4, 4) }, near: { value: .5 }, far: { value: 400 }, thick: { value: 1 }, night: { value: 0 } },
      vertexShader: POST_VS, fragmentShader: POST_FS, depthTest: false, depthWrite: false,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); this.quad.frustumCulled = false;
    this.qs = new THREE.Scene(); this.qs.add(this.quad);
    this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.enabled = true;
  }
  setSize(w, h, dpr) {
    this.rt.setSize(Math.round(w * dpr), Math.round(h * dpr));
    this.mat.uniforms.res.value.set(Math.round(w * dpr), Math.round(h * dpr));
    this.mat.uniforms.thick.value = Math.max(1.2, dpr * 1.1);
  }
  render(scene, camera) {
    if (!this.enabled) { this.r.setRenderTarget(null); this.r.render(scene, camera); return; }
    this.mat.uniforms.near.value = camera.near; this.mat.uniforms.far.value = camera.far;
    this.r.setRenderTarget(this.rt); this.r.render(scene, camera);
    this.r.setRenderTarget(null); this.r.render(this.qs, this.qc);
  }
}

// ───────── 天空：上下漸層的天球＋雲 ─────────
export function makeSky(scene) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color(0x5ab0e8) }, hor: { value: new THREE.Color(0xcdeaf6) }, sunDir: { value: new THREE.Vector3(.4, .6, .3).normalize() }, sunCol: { value: new THREE.Color(0xfff2cc) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vP;
      void main(){ float h = clamp(vP.y, -0.2, 1.0); vec3 c = mix(hor, top, smoothstep(0.0, 0.55, h)); c = mix(c, hor * 0.92, smoothstep(0.0, -0.2, h));
      float s = max(dot(vP, sunDir), 0.0); c += sunCol * (pow(s, 24.0) * 0.35 + pow(s, 400.0) * 0.8);
      gl_FragColor = linearToOutputTexel(vec4(c, 1.0)); }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(330, 32, 16), mat);
  dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);
  // 雲：扁平的卡通雲團，慢慢飄
  const clouds = new THREE.Group(); scene.add(clouds);
  const cm = realMat({ color: 0xffffff, fog: false, emissive: 0x8aa0b8, emissiveIntensity: .35 });
  const geo = new THREE.IcosahedronGeometry(1, 2);
  for (let i = 0; i < 16; i++) {
    const c = new THREE.Group();
    const n = 3 + (i % 3);
    for (let k = 0; k < n; k++) { const b = new THREE.Mesh(geo, cm); const r = 5 + ((i * 7 + k * 3) % 5); b.scale.set(r * 1.3, r * .6, r); b.position.set((k - n / 2) * 7, (k % 2) * 2, ((k * 5) % 3) * 2); c.add(b); }
    const a = i / 16 * Math.PI * 2;
    c.position.set(40 + Math.cos(a) * (120 + (i % 4) * 25), 55 + (i % 3) * 10, 32 + Math.sin(a) * (110 + (i % 5) * 20));
    clouds.add(c);
  }
  return {
    dome, mat, clouds,
    update(camPos, top, hor, dt, night) {
      dome.position.copy(camPos);
      mat.uniforms.top.value.copy(top); mat.uniforms.hor.value.copy(hor);
      cm.color.setScalar(1 - night * .65); cm.emissiveIntensity = .35 * (1 - night * .7);
      for (const c of clouds.children) { c.position.x += dt * .6; if (c.position.x > 220) c.position.x -= 360; }
    },
  };
}
