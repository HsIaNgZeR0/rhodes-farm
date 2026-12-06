// 互動辨識：參考動森的近距離操作提示；僅顯示遊戲實際提供的操作。
import * as THREE from '../vendor/three.module.min.js';

const COLORS = { use: '#70dfdc', talk: '#70dfdc', ready: '#f4d487', tool: '#efb477' };
function badgeTexture(kind) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 96;
  const g = cv.getContext('2d'), color = COLORS[kind];
  g.fillStyle = 'rgba(255,250,236,.95)'; g.strokeStyle = color; g.lineWidth = 5;
  g.beginPath(); g.arc(48, 48, 36, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#6b5838'; g.fillStyle = '#6b5838'; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
  if (kind === 'talk') {
    g.beginPath(); g.roundRect(27, 31, 43, 30, 9); g.stroke();
    g.beginPath(); g.moveTo(36, 62); g.lineTo(31, 70); g.lineTo(48, 62); g.stroke();
    for (const x of [38, 49, 60]) { g.beginPath(); g.arc(x, 46, 2, 0, Math.PI * 2); g.fill(); }
  } else if (kind === 'ready') {
    g.beginPath(); g.moveTo(30, 49); g.lineTo(43, 61); g.lineTo(66, 35); g.stroke();
  } else if (kind === 'tool') {
    g.beginPath(); g.moveTo(35, 69); g.lineTo(58, 32); g.moveTo(32, 30); g.quadraticCurveTo(55, 21, 70, 47); g.stroke();
  } else {
    g.beginPath(); g.moveTo(48, 27); g.lineTo(68, 48); g.lineTo(48, 69); g.lineTo(28, 48); g.closePath(); g.stroke();
  }
  const texture = new THREE.CanvasTexture(cv); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}

export class InteractionHints {
  constructor(scene) {
    this.group = new THREE.Group(); this.group.name = '互動提示'; this.group.visible = false; scene.add(this.group);
    this.textures = Object.fromEntries(Object.keys(COLORS).map(k => [k, badgeTexture(k)]));
    // 固定上限並共用貼圖，避免森林中大量樹木造成提示與繪製負擔。
    this.pool = Array.from({ length: 12 }, () => {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: true }));
      this.group.add(sprite); return sprite;
    });
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.43, .47, 40), new THREE.MeshBasicMaterial({ color: 0x70dfdc, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide }));
    this.ring.rotation.x = -Math.PI / 2; this.group.add(this.ring);
    this.labelCanvas = document.createElement('canvas'); this.labelCanvas.width = 768; this.labelCanvas.height = 96;
    this.labelTexture = new THREE.CanvasTexture(this.labelCanvas); this.labelTexture.colorSpace = THREE.SRGBColorSpace;
    this.label = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.labelTexture, transparent: true, depthWrite: false, depthTest: false }));
    this.label.renderOrder = 20;
    this.label.scale.set(4.4, .55, 1); this.group.add(this.label); this.lastText = '';
  }

  update(candidates, focus, time, visible) {
    this.group.visible = visible;
    if (!visible) return;
    const unique = new Map();
    for (const candidate of candidates) if (!unique.has(candidate.id)) unique.set(candidate.id, candidate);
    if (focus) unique.set(focus.id, { ...focus, distance: -1 });
    const list = [...unique.values()].sort((a, b) => a.distance - b.distance).slice(0, this.pool.length);
    this.group.userData.targets = list.map(({ id, kind }) => ({ id, kind }));
    this.group.userData.focus = focus?.label || null;
    this.pool.forEach((sprite, i) => {
      const target = list[i]; sprite.visible = !!target;
      if (!target) return;
      const active = target.id === focus?.id, size = active ? .48 : .29;
      if (sprite.material.map !== this.textures[target.kind]) { sprite.material.map = this.textures[target.kind]; sprite.material.needsUpdate = true; }
      sprite.material.color.setHex(target.disabled ? 0x8a969c : 0xffffff);
      sprite.material.opacity = target.disabled ? .38 : active ? 1 : Math.max(.25, .72 - target.distance * .045);
      sprite.scale.setScalar(size * (active ? 1 + Math.sin(time * 3) * .045 : 1));
      sprite.position.set(target.x, target.y + Math.sin(time * 2 + i) * .025, target.z);
    });
    this.ring.visible = this.label.visible = !!focus;
    if (!focus) return;
    this.ring.position.set(focus.x, focus.ground + .065, focus.z);
    this.ring.material.color.set(COLORS[focus.kind]);
    this.ring.scale.setScalar(1 + Math.sin(time * 3) * .04);
    this.label.position.set(focus.x, focus.y + .55, focus.z);
    const text = `${focus.kind === 'tool' ? '工具' : '互動'}　${focus.label}`;
    if (text !== this.lastText) {
      this.lastText = text;
      const g = this.labelCanvas.getContext('2d'); g.clearRect(0, 0, 768, 96);
      g.font = '600 30px "Microsoft JhengHei",sans-serif';
      // 過長的配方提示留在原本畫面下方；物件標籤保留短而清楚的名稱。
      const short = text.length > 23 ? text.slice(0, 22) + '…' : text;
      const width = Math.min(750, g.measureText(short).width + 46), left = (768 - width) / 2;
      g.fillStyle = 'rgba(255,250,236,.97)'; g.beginPath(); g.roundRect(left, 14, width, 66, 33); g.fill();
      g.fillStyle = COLORS[focus.kind]; g.fillRect(left + 12, 29, 4, 35);
      g.fillStyle = '#6b5838'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(short, 390, 47);
      this.labelTexture.needsUpdate = true;
    }
  }
}
