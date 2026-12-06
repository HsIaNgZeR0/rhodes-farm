// 基建小人渲染：把每位幹員的 PRTS 基建 Spine 畫進同一張離屏 WebGL 圖集（5×5 格），
// 再以 Three.js 看板平面取用各自那一格，讓小人能和樹木、建築正確前後遮擋。
import {poseAction,drawAction} from './action-motion.js';
import * as THREE from '../vendor/three.module.min.js';

const CELL = 256;
const WORLD_CELL = 2.1;          // 一格在世界中的寬度（1 格地磚＝1）
const FOOT = 14;                  // 腳底距格子底邊的像素

// 動畫名稱別名：幹員基建小人用 Relax／Move，敵人用 Idle／Move_Loop 等
const ALIAS = { Relax: ['Relax', 'Idle', 'Idle_A', 'Default', 'Idle_Loop'], Move: ['Move', 'Move_A', 'Move_Loop', 'Run_Loop', 'Move_Begin'], Interact: ['Interact', 'Attack', 'Attack_A', 'Skill'] };

export class ChibiAtlas {
  // opts.path(ch) → { base, file }；opts.size 圖集邊長（格數＝size/256）
  constructor(opts = {}) {
    this.path = opts.path || (ch => ({ base: `assets/spine/${ch}/`, file: `build_${ch}` }));
    this.fitBounds = !!opts.fitBounds || !!opts.iconFit;
    this.iconFit = !!opts.iconFit;
    this.fps = opts.fps || 24;
    const cell = this.CELL = opts.cell || CELL;
    const SIZE = this.SIZE = opts.size || 1280; this.COLS = SIZE / cell; this.free = [];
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
    // 原圖已有線稿與明暗；保留少量底光，再接收場景光和建築陰影。
    this.material = new THREE.MeshLambertMaterial({ map: this.texture, color: 0xbfc3c8,
      emissive: 0xffffff, emissiveMap: this.texture, emissiveIntensity: .12,
      alphaTest: .18, alphaToCoverage: true, side: THREE.DoubleSide, fog: true });
    this.material.onBeforeCompile = shader => {
      // 看板會轉向鏡頭，受光法線固定朝上，避免旋轉視角就突然變黑或變亮。
      shader.vertexShader = shader.vertexShader.replace('#include <defaultnormal_vertex>',
        '#include <defaultnormal_vertex>\ntransformedNormal = normalize(mat3(viewMatrix) * vec3(0.0, 1.0, 0.0));');
    };
    this.material.customProgramCacheKey = () => 'chibi-ground-light-v1';
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const ctx = cv.getContext('2d'), gradient = ctx.createRadialGradient(32, 32, 3, 32, 32, 31);
    gradient.addColorStop(0, 'rgba(34,42,46,.48)'); gradient.addColorStop(.45, 'rgba(34,42,46,.22)'); gradient.addColorStop(1, 'rgba(34,42,46,0)');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 64, 64);
    this.shadowTexture = new THREE.CanvasTexture(cv);
    this.shadowMaterial = new THREE.MeshBasicMaterial({ map: this.shadowTexture, transparent: true, depthWrite: false, opacity: .8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    // 投影：用同一張圖集的剪影平鋪在地上，朝太陽反方向（場景太陽在東南上方）。
    // 主場景陰影貼圖不逐幀更新，所以小人改用平面剪影，邊緣俐落、貼近賽璐珞畫風。
    this.castMaterial = new THREE.MeshBasicMaterial({ map: this.texture, color: 0x1a2030, transparent: true, opacity: .5,
      alphaTest: .35, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.acc = 0;
  }

  loadData(ch) {
    if (this.cache.has(ch)) return this.cache.get(ch);
    const { base, file } = this.path(ch);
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
            const relax = ALIAS.Relax.find(n => data.findAnimation(n)) || data.animations[0].name;
            st.setAnimation(0, relax, true); st.update(0); st.apply(sk); sk.updateWorldTransform();
            const off = new spine.Vector2(), size = new spine.Vector2(); sk.getBounds(off, size, []);
            res({ data, h: size.y, w: size.x, ox: off.x, oy: off.y });
          } catch (e) { rej(e); }
        } else if (am.hasErrors() || performance.now() - t0 > 60000) rej(new Error('小人載入失敗 ' + ch + ' ' + JSON.stringify(am.getErrors())));
        else setTimeout(wait, 30);
      };
      wait();
    });
    p.catch(() => this.cache.delete(ch)); // 失敗不永久快取，下次出現可重試
    this.cache.set(ch, p);
    return p;
  }

  // 建立一個角色，回傳 { mesh, setAnim, face }
  async create(ch, height = 1.55) {
    // 先保留格位（多位幹員同時載入時，不能等載完才決定位置）
    const COLS = this.COLS, CELL = this.CELL, FOOT = 14 * CELL / 256;
    let idx;
    if (this.free.length) idx = this.free.pop();
    else { this.reserved = (this.reserved || 0) + 1; idx = this.reserved - 1; }
    if (idx >= COLS * COLS) throw new Error('小人圖集已滿');
    let info;
    try { info = await this.loadData(ch); } catch (e) { this.free.push(idx); throw e; }
    const sk = new spine.Skeleton(info.data);
    const st = new spine.AnimationState(new spine.AnimationStateData(info.data));
    st.data.defaultMix = 0.22; // 動作切換交叉淡入，走停之間不會頓一下
    const has = n => !!info.data.findAnimation(n);
    const pick = n => has(n) ? n : (ALIAS[n] || []).find(has) || ALIAS.Relax.find(has) || info.data.animations[0].name;
    // 以 256px 格中的 190px 高為基準，場景小圖集按比例縮放。
    // 收藏預覽以最長邊佔格子八成；場景小人維持腳底與世界比例。
    const scale = this.iconFit ? .8 * CELL / Math.max(1,info.h,info.w) : Math.min(190 / Math.max(80, info.h), 230 / Math.max(60, info.w)) * CELL / 256;
    sk.scaleX = sk.scaleY = scale;
    const col = idx % COLS, row = Math.floor(idx / COLS);
    const slot = { sk, st, col, row, scale, ox: this.fitBounds ? info.ox + info.w / 2 : 0, oy: this.fitBounds ? info.oy + (this.iconFit ? info.h / 2 : 0) : 0, face: 1, anim: '', has, visible: true };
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
    mesh.receiveShadow = true;
    // 腳底以柔邊接觸陰影落地，不再出現硬邊的圓形底盤。
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(.95 * height / 1.55, .62 * height / 1.55), this.shadowMaterial);
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.025;
    const cast = new THREE.Mesh(geo, this.castMaterial);
    cast.rotation.set(-Math.PI / 2, 0.985, 0, 'YXZ'); cast.scale.set(1, .85, 1); cast.position.y = 0.03; cast.renderOrder = 1;
    const group = new THREE.Group(); group.add(mesh, shadow, cast);

    const api = {
      group, mesh, slot,
      setAnim(name, loop = true, speed = 1) {
        if(slot.motion){if(!slot.motion.loop && slot.motion.time<slot.motion.duration)return;slot.motion=null;}
        name = pick(name);
        if (slot.anim === name && loop) { const current=st.getCurrent(0);if(current)current.timeScale=speed;return; }
        slot.anim = name;
        const e = st.setAnimation(0, name, loop); e.timeScale = speed;
        if (!loop) { st.addAnimation(0, pick('Relax'), true, 0); slot.anim = name + '#once'; }
      },
      setAction(kind,loop=false) {
        if(slot.motion?.kind===kind && loop)return;
        slot.motion=null;api.setAnim('Relax');slot.motion={kind,time:0,duration:.55,loop};
      },
      face(dir) { if (dir) slot.face = dir > 0 ? 1 : -1; },
      show(v) { slot.visible = v; group.visible = v; },
      setCulled(v) { slot.culled = v; mesh.visible = shadow.visible = cast.visible = !v; },
      // 釋放格位（蟲消失時），讓之後生成的敵人可以重用
      dispose: () => { const i = this.slots.indexOf(slot); if (i >= 0) this.slots.splice(i, 1); this.free.push(idx); geo.dispose(); shadow.geometry.dispose(); },
      duration: n => info.data.findAnimation(n)?.duration || 0,
    };
    api.setAnim('Relax');
    return api;
  }

  dispose() {
    this.material.dispose();this.shadowMaterial.dispose();this.castMaterial.dispose();
    this.texture.dispose();this.shadowTexture.dispose();this.renderer.dispose();
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  // 每幀：推進動畫並重畫圖集（約 24fps 上傳一次貼圖）
  update(dt) {
    const active = this.slots.filter(s => s.visible && !s.culled);
    if (!active.length) return;
    // 轉身不再瞬間翻面：像紙片人一樣快速轉過去（約 0.12 秒）
    for (const s of active) {s.st.update(dt);if(s.motion)s.motion.time+=dt;
      s.faceCur ??= s.face; s.faceCur += (s.face - s.faceCur) * Math.min(1, dt * 22); if (Math.abs(s.face - s.faceCur) < .02) s.faceCur = s.face;}
    this.acc += dt;
    if (this.acc < 1 / this.fps) return;
    this.acc = 0;
    const gl = this.gl, r = this.renderer, SIZE = this.SIZE, CELL = this.CELL, FOOT = 14 * CELL / 256;
    gl.viewport(0, 0, SIZE, SIZE);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const cam = r.camera; cam.position.x = SIZE / 2; cam.position.y = SIZE / 2; cam.viewportWidth = SIZE; cam.viewportHeight = SIZE; cam.update();
    gl.enable(gl.SCISSOR_TEST);
    for (const s of active) {
      const x0 = s.col * CELL, y0 = s.row * CELL;
      gl.scissor(x0, y0, CELL, CELL);
      s.sk.setBonesToSetupPose();
      s.st.apply(s.sk);
      poseAction(s);
      const fc = this.iconFit ? s.face : (s.faceCur ?? s.face);
      s.sk.scaleX = s.scale * fc; s.sk.scaleY = s.scale;
      s.sk.x = x0 + CELL / 2 - s.ox * s.scale * fc; s.sk.y = y0 + (this.iconFit ? CELL / 2 : FOOT) - s.oy * s.scale;
      s.sk.updateWorldTransform();
      r.begin(); r.drawSkeleton(s.sk, true); drawAction(r,s,CELL); r.end();
    }
    gl.disable(gl.SCISSOR_TEST);
    this.texture.needsUpdate = true;
  }
}
