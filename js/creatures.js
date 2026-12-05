// 原版生物 Spine：場景、背包、圖鑑與捕獲通知共用同一份模型對應。
import * as THREE from '../vendor/three.module.min.js';
import { ENEMY_MODEL, ITEMS } from './data.js';
import { ChibiAtlas } from './chibi.js';

const path = key => ({ base: `assets/enemy_spine/${key}/`, file: key });
const atlases = [], actors = new Set();
const inverse = new THREE.Quaternion();
function worldAtlas() {
  let atlas = atlases.find(a => (a.reserved || 0) - a.free.length < 64);
  if (!atlas) { atlas = new ChibiAtlas({ path, size: 2048, fitBounds: true }); atlases.push(atlas); }
  return atlas;
}
export function createCreature(id) {
  const model = ENEMY_MODEL[id];
  if (!model) throw new Error('缺少原版生物模型：' + id);
  const root = new THREE.Group(), inner = new THREE.Group(); root.add(inner);
  root.userData.inner = inner; root.userData.creatureId = id; root.userData.model = model[0];
  const actor = { root, api: null, disposed: false, x: null, z: null };
  actors.add(actor);
  actor.ready = worldAtlas().create(model[0], model[1]).then(api => {
    if (actor.disposed) { api.dispose(); return; }
    actor.api = api; inner.add(api.group); api.setAnim('Relax');
  }).catch(error => { root.userData.modelError = error.message; console.error('生物模型載入失敗', id, error); });
  root.userData.disposeCreature = () => { actor.disposed = true; actors.delete(actor); actor.api?.dispose(); };
  return root;
}
export function updateCreatures(dt, camera) {
  for (const actor of actors) {
    if (!actor.api) continue;
    const { root, api } = actor;
    const moving = actor.x !== null && Math.hypot(root.position.x - actor.x, root.position.z - actor.z) > .001;
    actor.x = root.position.x; actor.z = root.position.z;
    api.setAnim(moving ? 'Move' : 'Relax'); api.face(root.userData.facing || 1);
    // 動物容器仍可用來控制移動方向；看板則保持面向鏡頭。
    api.group.getWorldQuaternion(inverse).invert(); api.mesh.quaternion.copy(inverse).multiply(camera.quaternion);
  }
  for (const atlas of atlases) atlas.update(dt);
}

let previewAtlas = null, previewTime = 0;
const previews = new Map();
export function hasCreature(id) { return !!ENEMY_MODEL[id]; }
export const creatureIdForIcon = icon => Object.keys(ENEMY_MODEL).find(id => ITEMS[id]?.icon === icon);
export function updateCreaturePreviews(dt) {
  previewTime += dt; if (previewTime < 1 / 12) return;
  const step = previewTime; previewTime = 0;
  const canvases = [...document.querySelectorAll('canvas[data-creature]')].filter(c => c.getClientRects().length);
  if (!canvases.length) return;
  if (!previewAtlas) previewAtlas = new ChibiAtlas({ path, size: 2048, fitBounds: true });
  for (const canvas of canvases) {
    const id = canvas.dataset.creature, model = ENEMY_MODEL[id]; if (!model || previews.has(model[0])) continue;
    const record = { api: null, error: null }; previews.set(model[0], record);
    record.promise = previewAtlas.create(model[0]).then(api => { record.api = api; }).catch(error => { record.error = error; console.error('收藏模型載入失敗', id, error); });
  }
  previewAtlas.update(step);
  for (const canvas of canvases) {
    const record = previews.get(ENEMY_MODEL[canvas.dataset.creature]?.[0]);
    if (!record?.api) { if (record?.error) canvas.dataset.modelError = record.error.message; continue; }
    const { col, row } = record.api.slot, ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(previewAtlas.canvas, col * 256, previewAtlas.SIZE - (row + 1) * 256, 256, 256, 0, 0, canvas.width, canvas.height);
    canvas.dataset.modelReady = 'true';
  }
}
