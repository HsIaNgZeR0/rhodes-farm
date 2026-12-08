// 原版生物 Spine：場景、背包、圖鑑與捕獲通知共用同一份模型對應。
import * as THREE from '../vendor/three.module.min.js';
import { ENEMY_MODEL, ITEMS } from './data.js';
import { ChibiAtlas } from './chibi.js';

const path = key => ({ base: `assets/enemy_spine/${key}/`, file: key });
const atlases = [], actors = new Set();
const inverse = new THREE.Quaternion();
function worldAtlas() {
  let atlas = atlases.find(a => (a.reserved || 0) - a.free.length < 16);
  if (!atlas) { atlas = new ChibiAtlas({ path, size: 512, cell: 128, fitBounds: true, fps: 16 }); atlases.push(atlas); }
  return atlas;
}
export async function warmCreatures() {
  const atlas = worldAtlas();
  await Promise.all(['bug_slime','bug_jaw','bug_berry','an_hopper','an_crab','an_bird'].map(id => atlas.loadData(ENEMY_MODEL[id][0])));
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
const bounds = new THREE.Sphere(new THREE.Vector3(), 2);
export function updateCreatures(dt, camera, frustum) {
  for (const actor of actors) {
    if (!actor.api) continue;
    const { root, api } = actor;
    bounds.center.copy(root.position);
    const culled = frustum && !frustum.intersectsSphere(bounds);
    api.setCulled(!!culled); if (culled) continue;
    const moving = actor.x !== null && Math.hypot(root.position.x - actor.x, root.position.z - actor.z) > .001;
    actor.x = root.position.x; actor.z = root.position.z;
    api.setAnim(moving ? 'Move' : 'Relax'); api.face(root.userData.facing || 1);
    // 動物容器仍可用來控制移動方向；看板則保持面向鏡頭。
    inverse.copy(root.quaternion).invert(); api.mesh.quaternion.copy(inverse).multiply(camera.quaternion);
  }
  for (const atlas of atlases) atlas.update(dt);
}

let previewAtlas = null, previewTime = 0;
const previews = new Map();
let previewNodes = [], previewDirty = true;
const visiblePreviews = new Set();
const previewObserver = new IntersectionObserver(entries => {
  for (const entry of entries) entry.isIntersecting ? visiblePreviews.add(entry.target) : visiblePreviews.delete(entry.target);
});
new MutationObserver(() => { previewDirty = true; }).observe(document.documentElement, { childList: true, subtree: true });
export function hasCreature(id) { return !!ENEMY_MODEL[id]; }
export const creatureIdForIcon = icon => Object.keys(ENEMY_MODEL).find(id => ITEMS[id]?.icon === icon);
export function updateCreaturePreviews(dt) {
  previewTime += dt; if (previewTime < 1 / 12) return;
  const step = previewTime; previewTime = 0;
  if (previewDirty) {
    previewDirty = false;
    const nodes = [...document.querySelectorAll('canvas[data-creature]')], next = new Set(nodes);
    for (const node of previewNodes) if (!next.has(node)) { previewObserver.unobserve(node); visiblePreviews.delete(node); }
    const old = new Set(previewNodes);
    for (const node of nodes) if (!old.has(node)) previewObserver.observe(node);
    previewNodes = nodes;
  }
  const canvases = [...visiblePreviews].filter(c => c.isConnected);
  if (!canvases.length) return;
  if (!previewAtlas) previewAtlas = new ChibiAtlas({ path, size: 2048, fitBounds: true, iconFit: true });
  for (const canvas of canvases) {
    const id = canvas.dataset.creature, model = ENEMY_MODEL[id]; if (!model || previews.has(model[0])) continue;
    const record = { api: null, error: null }; previews.set(model[0], record);
    record.promise = previewAtlas.create(model[0]).then(api => { record.api = api; }).catch(error => { record.error = error; console.error('收藏模型載入失敗', id, error); });
  }
  const shown = new Set(canvases.map(c => ENEMY_MODEL[c.dataset.creature]?.[0]));
  for (const [key, record] of previews) if (record.api) record.api.slot.visible = shown.has(key);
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
