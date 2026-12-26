// Things a character holds, placed on the hands every frame after the pose is final:
// a palm-leaf basket that fills with dates, stones hugged in both arms, a wooden bucket (empty or full) and a digging hoe.
import * as THREE from "three";
import { model, mats, dateCluster, stonePickup, strawBundle, branch } from "../world/world.js";
import { heldHare, fish } from "./animals.js";
import { eggMesh, bundleMesh, fanMesh } from "../world/nile.js";

const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const BASKET_DATES = 6;

// woven palm-leaf texture for the basket (قفة)
let weaveTex = null;
function weave() {
  if (weaveTex) return weaveTex;
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#c9a265" : "#e2c48a"; g.fillRect(x * 8, y * 8, 8, 8); g.fillStyle = "rgba(90,60,25,.25)"; g.fillRect(x * 8, y * 8 + 7, 8, 1); }
  weaveTex = new THREE.CanvasTexture(c); weaveTex.colorSpace = THREE.SRGBColorSpace; weaveTex.wrapS = weaveTex.wrapT = THREE.RepeatWrapping; weaveTex.repeat.set(4, 1);
  return weaveTex;
}
function basket() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ map: weave(), roughness: 0.95, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.085, 0.13, 18, 1, true), m); body.position.y = 0.065; g.add(body);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(0.085, 18), m); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.004; g.add(floor);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.008, 5, 24), mats().rope); rim.rotation.x = Math.PI / 2; rim.position.y = 0.13; g.add(rim);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.009, 5, 20, Math.PI), mats().rope); handle.position.y = 0.13; g.add(handle);
  const dates = [];
  for (let i = 0; i < BASKET_DATES; i++) { const d = dateCluster(); d.scale.setScalar(0.55); const a = i * 2.4; d.position.set(Math.cos(a) * 0.04 * (i % 3), 0.03 + Math.floor(i / 3) * 0.045, Math.sin(a) * 0.04 * (i % 3)); d.rotation.y = a; d.visible = false; g.add(d); dates.push(d); }
  g.userData.dates = dates; g.userData.top = 0.13 + 0.115; // handle apex above the base
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function stones() {
  const g = new THREE.Group(); const out = [];
  [[0, 0, 0], [0.07, 0.1, 0.02], [-0.06, 0.11, -0.02]].forEach(([x, y, z], i) => { const s = stonePickup(40 + i); s.scale.setScalar(0.4); s.position.set(x * 0.8, y * 0.75, z); s.rotation.set(i, i * 2, 0); s.visible = false; g.add(s); out.push(s); });
  g.userData.stones = out; return g;
}
// a long-handled hoe (طورية): wooden handle, iron blade at the far end
function hoe() {
  const M = mats(); const g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1, 8), M.pole); h.position.y = 0.5; g.add(h);
  // the blade leaves the handle at a right angle (local +z), so it points at the ground on the down-swing
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.012, 0.17), M.metal); blade.position.set(0, 0.99, 0.085); g.add(blade);
  const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), M.metal); eye.position.y = 0.98; g.add(eye);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
// wooden bucket (Poly Haven, CC0) with a water surface; handle apex at `top`
export async function bucket(scale = 0.62) {
  const b = await model("wooden_bucket_01"); b.scale.setScalar(scale);
  const g = new THREE.Group(); g.add(b);
  const w = new THREE.Mesh(new THREE.CircleGeometry(0.158, 20), new THREE.MeshPhysicalMaterial({ color: 0x1d5a63, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 }));
  w.rotation.x = -Math.PI / 2; w.position.y = 0.3 * scale; w.scale.setScalar(scale); w.visible = false; g.add(w);
  g.userData.water = w; g.userData.top = 0.55 * scale;
  return g;
}

function bricks() {
  const g = new THREE.Group(); const geo = new THREE.BoxGeometry(0.22, 0.085, 0.13); const out = [];
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(geo, mats().brick); b.position.set((i % 2 ? 0.012 : -0.012), i * 0.088, 0); b.rotation.y = (i % 2 ? 0.08 : -0.06); b.castShadow = true; b.visible = false; g.add(b); out.push(b); }
  g.userData.items = out; return g;
}
function sticks() {
  const g = new THREE.Group(); const out = [];
  for (let i = 0; i < 3; i++) { const b = branch(i); b.scale.setScalar(0.85); b.position.set(0, i * 0.05, (i - 1) * 0.04); b.rotation.set(0, (i - 1) * 0.15, 0); b.visible = false; g.add(b); out.push(b); }
  g.userData.items = out; return g;
}
// a carved wooden bowl of porridge (عصيدة) with a little sauce in the middle
function bowl() {
  const g = new THREE.Group(); const pts = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(0.04 + 0.12 * Math.sin(t * Math.PI / 2), t * 0.07)); }
  const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), new THREE.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.6, side: THREE.DoubleSide })); g.add(b);
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xdcb98a, roughness: 0.8 })); f.scale.y = 0.45; f.position.y = 0.05; g.add(f);
  const sauce = new THREE.Mesh(new THREE.CircleGeometry(0.045, 14), new THREE.MeshStandardMaterial({ color: 0x8a3b1c, roughness: 0.3 })); sauce.rotation.x = -Math.PI / 2; sauce.position.y = 0.1; g.add(sauce);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
function stirrer() {
  const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.95, 6), mats().pole); m.position.y = 0.475; g.add(m);
  const end = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mats().pole); end.scale.y = 1.6; end.position.y = 0.95; g.add(end); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

// a palm-rib fishing rod (about 2 m) with its tip marked for the line
function rod() {
  const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.016, 2.1, 6), mats().pole); m.position.y = 0.85; g.add(m);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 8), mats().rope); grip.position.y = -0.05; g.add(grip);
  const tip = new THREE.Object3D(); tip.position.y = 1.9; g.add(tip); g.userData.tip = tip;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
// a burning torch: a stick wrapped in cloth with a bright flame (no light of its own, the bloom makes it glow)
let flameMat = null;
function torch() {
  const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.75, 6), mats().pole); m.position.y = 0.3; g.add(m);
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.12, 8), mats().rope); wrap.position.y = 0.68; g.add(wrap);
  flameMat = flameMat || new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.3, 0.3), transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false });
  const f = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 8), flameMat); f.position.y = 0.84; g.add(f);
  const f2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.6, 0.9), toneMapped: false })); f2.position.y = 0.76; g.add(f2);
  g.userData.flame = f; g.traverse(o => { if (o.isMesh && o !== f && o !== f2) o.castShadow = true; }); return g;
}
// up to three fish on a string, hanging from the hand
function fishString() {
  const g = new THREE.Group(); const out = [];
  for (let i = 0; i < 3; i++) { const f = fish([0x9fb8b5, 0xb8a68a, 0x8fa9c2][i]); f.rotation.x = Math.PI / 2; f.position.set((i - 1) * 0.05, -0.2 - i * 0.03, 0); f.visible = false; g.add(f); out.push(f); }
  const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 4), mats().rope); str.position.y = -0.06; g.add(str);
  g.userData.items = out; return g;
}

// a basket of eggs (the date basket with eggs inside)
function eggBasket() {
  const g = basket(); g.userData.dates.forEach(d => d.removeFromParent()); const eggs = [];
  for (let i = 0; i < 9; i++) { const e = eggMesh(); const a = i * 2.4, r = 0.035 * (i % 3); e.position.set(Math.cos(a) * r, 0.035 + Math.floor(i / 3) * 0.04, Math.sin(a) * r); e.rotation.z = 1.3; e.visible = false; g.add(e); eggs.push(e); }
  g.userData.eggs = eggs; return g;
}
function bundles() { const g = new THREE.Group(), out = []; for (let i = 0; i < 3; i++) { const b = bundleMesh([0xC8501E, 0x1f6d6a, 0x7a4a9a][i]); b.scale.setScalar(0.85); b.position.set((i - 1) * 0.08, -0.17 - (i % 2) * 0.03, 0.02 * i); b.visible = false; g.add(b); out.push(b); } g.userData.items = out; return g; }
function axeTool() {
  const g = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ color: 0x7a5434, roughness: 0.7 }), iron = new THREE.MeshStandardMaterial({ color: 0x5c5c5e, roughness: 0.45, metalness: 0.7 });
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.85, 8), wood); h.position.y = 0.42; g.add(h);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.16), iron); b.position.set(0, 0.8, 0.07); g.add(b);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.15, 0.03), iron); edge.position.set(0, 0.8, 0.16); g.add(edge);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

// the wooden staff Wad al-Nimair gives: a straight stick with a knob, held in the right hand
function stickTool() { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 0.7 }); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.022, 1.15, 8), m); s.position.y = 0.45; g.add(s); const k = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), m); k.position.y = 1.03; g.add(k); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }

const KEYS = ["dates", "stones", "bucket", "tool", "bricks", "straw", "wood", "bowl", "hare", "fish", "eggs", "bundle"];
export class Gear {
  constructor(av) {
    this.av = av; this.state = Object.fromEntries(KEYS.map(k => [k, 0]));
    this.basket = basket(); this.stones = stones(); this.hoe = hoe(); this.bucket = null;
    this.bricks = bricks(); this.sticks = sticks(); this.bowl = bowl(); this.stirrer = stirrer();
    this.straw = strawBundle(); this.straw.scale.set(0.42, 0.5, 0.5);
    this.hare = heldHare(); this.rod = rod(); this.torch = torch(); this.fish = fishString();
    this.eggB = eggBasket(); this.bundles = bundles(); this.fan = fanMesh(); this.axe = axeTool(); this.stick = stickTool();
    this.all = [this.basket, this.stones, this.hoe, this.bricks, this.sticks, this.bowl, this.stirrer, this.straw, this.hare, this.rod, this.torch, this.fish, this.eggB, this.bundles, this.fan, this.axe, this.stick];
    for (const o of this.all) { o.visible = false; av.root.add(o); }
    bucket(av.kind === "boy" || av.kind === "girl" ? 0.58 : 0.72).then(b => { this.bucket = b; b.visible = false; av.root.add(b); this.set(this.state, true); }).catch(e => console.warn("bucket", e));
    av.gear = this;
  }
  // dates: count, stones 0..3, bucket 0 none / 1 empty / 2 full, tool 1 hoe / 2 stirring stick / 3 fishing rod / 4 torch,
  // bricks 0..4, straw 0/1 (on the head), wood 0..3, bowl 0/1, hare 0/1 (in the arms), fish 0..3 (on a string)
  set(s, force = false) {
    const n = { ...this.state, ...s }; const o = this.state;
    if (!force && KEYS.every(k => n[k] === o[k])) return;
    this.state = n;
    this.basket.visible = n.dates > 0; this.basket.userData.dates.forEach((d, i) => { d.visible = i < Math.min(n.dates, BASKET_DATES); });
    this.stones.visible = n.stones > 0; this.stones.userData.stones.forEach((d, i) => { d.visible = i < n.stones; });
    this.bricks.visible = n.bricks > 0; this.bricks.userData.items.forEach((d, i) => { d.visible = i < n.bricks; });
    this.sticks.visible = n.wood > 0; this.sticks.userData.items.forEach((d, i) => { d.visible = i < n.wood; });
    this.bowl.visible = !!n.bowl; this.straw.visible = !!n.straw;
    this.hoe.visible = n.tool === 1; this.stirrer.visible = n.tool === 2; this.rod.visible = n.tool === 3; this.torch.visible = n.tool === 4;
    this.fan.visible = n.tool === 5; this.axe.visible = n.tool === 6; this.stick.visible = n.tool === 7;
    this.eggB.visible = n.eggs > 0; this.eggB.userData.eggs.forEach((d, i) => { d.visible = i < n.eggs; });
    this.bundles.visible = n.bundle > 0; this.bundles.userData.items.forEach((d, i) => { d.visible = i < n.bundle; });
    this.hare.visible = !!n.hare; this.fish.visible = n.fish > 0; this.fish.userData.items.forEach((d, i) => { d.visible = i < n.fish; });
    if (this.bucket) { this.bucket.visible = n.bucket > 0 && !n.tool; this.bucket.userData.water.visible = n.bucket === 2; }
    this.av.carryW = n.stones > 0 || n.bricks > 0 || n.wood > 0 || n.bowl || n.hare ? 1 : 0;
  }
  // called by the avatar at the end of its update, once the pose is final
  update() {
    const av = this.av, root = av.root, s = this.state;
    if (KEYS.every(k => !s[k])) return;
    root.updateMatrixWorld(true);
    const L = av.hand("L", V1), R = av.hand("R", V2);
    const toLocal = v => root.worldToLocal(v);
    if (this.basket.visible) { this.basket.position.copy(toLocal(L.clone())); this.basket.position.y -= this.basket.userData.top - 0.02; this.basket.position.x += 0.02; }
    if (this.bucket?.visible) { this.bucket.position.copy(toLocal(R.clone())); this.bucket.position.y -= this.bucket.userData.top - 0.02; this.bucket.position.x -= 0.03; }
    // loads hugged against the belly sit between the forearms
    const hug = (o, dy = 0.03) => { const m = toLocal(L.clone().add(R).multiplyScalar(0.5)); o.position.set(m.x * 0.3, m.y + dy, Math.max(m.z - 0.05, 0.16)); };
    if (this.stones.visible) hug(this.stones);
    if (this.bricks.visible) hug(this.bricks, 0.0);
    if (this.sticks.visible) hug(this.sticks, 0.02);
    if (this.bowl.visible) hug(this.bowl, 0.0);
    if (this.eggB.visible) { this.eggB.position.copy(toLocal(L.clone())); this.eggB.position.y -= this.eggB.userData.top - 0.02; this.eggB.position.x += 0.02; }
    if (this.bundles.visible) { this.bundles.position.copy(toLocal((this.eggB.visible ? R : L).clone())); }
    if (this.stick.visible) { this.stick.position.copy(toLocal(R.clone())); const sw = av.workStyle === "strike" && av.workW > 0.2; this.stick.quaternion.setFromUnitVectors(UP, V3.set(0.05, sw ? 0.3 : -0.55, sw ? 1 : 0.5).normalize()); if (!sw) this.stick.position.y -= 0.02; }
    if (this.fan.visible) { const t = performance.now() * 0.001; this.fan.position.copy(toLocal(R.clone())); this.fan.quaternion.setFromUnitVectors(UP, V3.set(0.1 + 0.5 * Math.sin(t * 14), 0.5, 0.8).normalize()); }
    if (this.hare.visible) { hug(this.hare, -0.02); this.hare.rotation.y = 0; }
    if (this.fish.visible) { this.fish.position.copy(toLocal(L.clone())); this.fish.position.x += 0.02; }
    if (this.rod.visible) { this.rod.position.copy(toLocal(R.clone())); this.rod.quaternion.setFromUnitVectors(UP, V3.set(0.08, 0.75, 0.65).normalize()); }
    if (this.torch.visible) { this.torch.position.copy(toLocal(R.clone())); this.torch.position.y -= 0.12; this.torch.quaternion.setFromUnitVectors(UP, V3.set(-0.1, 0.95, 0.3).normalize()); const f = this.torch.userData.flame, t = performance.now() * 0.001; f.scale.set(1 + 0.15 * Math.sin(t * 17), 1 + 0.25 * Math.sin(t * 11), 1 + 0.15 * Math.cos(t * 13)); }
    if (this.straw.visible) { const h = toLocal(av.headTop(V3)); this.straw.position.set(h.x, h.y - 0.02, h.z); }
    for (const tool of [this.hoe, this.stirrer, this.axe]) if (tool.visible) {
      // the handle runs from behind the hands, through them, toward the ground in front
      const hands = toLocal(L.clone().add(R).multiplyScalar(0.5)), chest = V3.set(0, av.height * 0.72, 0.05);
      const dir = hands.clone().sub(chest).normalize();
      tool.position.copy(hands).addScaledVector(dir, -0.25);
      tool.quaternion.setFromUnitVectors(UP, dir);
    }
  }
  dispose() { for (const o of [...this.all, this.bucket]) o?.parent?.remove(o); }
}
