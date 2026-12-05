// 基建小人渲染：把每位幹員的 PRTS 基建 Spine 畫進同一張離屏 WebGL 圖集（4×4 格），
// 再以 Three.js 看板平面取用各自那一格，讓小人能和樹木、建築正確前後遮擋。
import * as THREE from '../vendor/three.module.min.js';

const SIZE = 1024, CELL = 256, COLS = SIZE / CELL;
const WORLD_CELL = 2.1;          // 一格在世界中的寬度（1 格地磚＝1）
const FOOT = 14;                  // 腳底距格子底邊的像素

export class ChibiAtlas {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.canvas.height = SIZE;
    const gl = this.canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true, preserveDrawingBuffer: true });
    if (!gl || !window.spine?.webgl) throw new Error('WebGL / Spine 無法使用');
    this.gl = gl;
    this.ctx = new spine.webgl.ManagedWebGLRenderingContext(gl);
    this.renderer = new spine.webgl.SceneRenderer(this.canvas, this.ctx, true);
    this.slots = [];
    this.cache = new Map();
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.generateMipmaps = false;
    this.material = new THREE.MeshBasicMaterial({ map: this.texture, alphaTest: 0.35, side: THREE.DoubleSide, fog: true });
    this.acc = 0;
  }

  loadData(ch) {
    if (this.cache.has(ch)) return this.cache.get(ch);
    const base = `assets/spine/${ch}/`, file = `build_${ch}`;
    const p = new Promise((res, rej) => {
      const am = new spine.webgl.AssetManager(this.ctx, base);
      am.loadBinary(file + '.skel'); am.loadTextureAtlas(file + '.atlas');
      const t0 = performance.now();
      const wait = () => {
        if (am.isLoadingComplete()) {
          try {
            const atlas = am.get(file + '.atlas');
            const bin = new spine.SkeletonBinary(new spine.AtlasAttachmentLoader(atlas));
            const data = bin.readSkeletonData(am.get(file + '.skel'));
            const sk = new spine.Skeleton(data); sk.setToSetupPose();
            const st = new spine.AnimationState(new spine.AnimationStateData(data));
            const relax = data.findAnimation('Relax') ? 'Relax' : data.animations[0].name;
            st.setAnimation(0, relax, true); st.update(0); st.apply(sk); sk.updateWorldTransform();
            const off = new spine.Vector2(), size = new spine.Vector2(); sk.getBounds(off, size, []);
            res({ data, h: size.y, w: size.x });
          } catch (e) { rej(e); }
        } else if (am.hasErrors() || performance.now() - t0 > 20000) rej(new Error('小人載入失敗 ' + ch));
        else setTimeout(wait, 30);
      };
      wait();
    });
    this.cache.set(ch, p);
    return p;
  }

  // 建立一個角色，回傳 { mesh, setAnim, face }
  async create(ch, height = 1.55) {
    // 先保留格位（多位幹員同時載入時，不能等載完才決定位置）
    this.reserved = (this.reserved || 0) + 1;
    const idx = this.reserved - 1;
    if (idx >= COLS * COLS) throw new Error('小人圖集已滿');
    const info = await this.loadData(ch);
    const sk = new spine.Skeleton(info.data);
    const st = new spine.AnimationState(new spine.AnimationStateData(info.data));
    st.data.defaultMix = 0.15;
    const has = n => !!info.data.findAnimation(n);
    // 小人在格子中約 190px 高
    const scale = Math.min(190 / Math.max(80, info.h), 230 / Math.max(60, info.w));
    sk.scaleX = sk.scaleY = scale;
    const col = idx % COLS, row = Math.floor(idx / COLS);
    const slot = { sk, st, col, row, scale, face: 1, anim: '', has, visible: true };
    this.slots.push(slot);

    // 看板平面：底邊對齊腳底
    const w = WORLD_CELL * height / 1.55;
    const geo = new THREE.PlaneGeometry(w, w);
    geo.translate(0, w / 2 - (FOOT / CELL) * w, 0);
    const u0 = col / COLS, v0 = row / COLS, d = 1 / COLS;
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * d, v0 + uv.getY(i) * d);
    const mesh = new THREE.Mesh(geo, this.material);
    mesh.castShadow = false;
    // 角色陰影
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02;
    const group = new THREE.Group(); group.add(mesh, shadow);

    const api = {
      group, mesh, slot,
      setAnim(name, loop = true, speed = 1) {
        if (!has(name)) name = has('Relax') ? 'Relax' : info.data.animations[0].name;
        if (slot.anim === name && loop) return;
        slot.anim = name;
        const e = st.setAnimation(0, name, loop); e.timeScale = speed;
        if (!loop) { st.addAnimation(0, has('Relax') ? 'Relax' : name, true, 0); slot.anim = name + '#once'; }
      },
      face(dir) { if (dir) slot.face = dir > 0 ? 1 : -1; },
      show(v) { slot.visible = v; group.visible = v; },
      duration: n => info.data.findAnimation(n)?.duration || 0,
    };
    api.setAnim('Relax');
    return api;
  }

  // 每幀：推進動畫並重畫圖集（約 30fps 上傳一次貼圖）
  update(dt) {
    for (const s of this.slots) s.st.update(dt);
    this.acc += dt;
    if (this.acc < 1 / 30) return;
    this.acc = 0;
    const gl = this.gl, r = this.renderer;
    gl.viewport(0, 0, SIZE, SIZE);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const cam = r.camera; cam.position.x = SIZE / 2; cam.position.y = SIZE / 2; cam.viewportWidth = SIZE; cam.viewportHeight = SIZE; cam.update();
    gl.enable(gl.SCISSOR_TEST);
    for (const s of this.slots) {
      if (!s.visible) continue;
      const x0 = s.col * CELL, y0 = s.row * CELL;
      gl.scissor(x0, y0, CELL, CELL);
      s.st.apply(s.sk);
      s.sk.scaleX = s.scale * s.face; s.sk.scaleY = s.scale;
      s.sk.x = x0 + CELL / 2; s.sk.y = y0 + FOOT;
      s.sk.updateWorldTransform();
      r.begin(); r.drawSkeleton(s.sk, true); r.end();
    }
    gl.disable(gl.SCISSOR_TEST);
    this.texture.needsUpdate = true;
  }
}
