// Characters: realistic Rocketbox avatars (MIT) driven by motion-capture clips, adapted from the Ameer Gift museum.
// Speed-matched walk/jog blending, lean and bank layered on top, head look-at, name label above the head.
import * as THREE from "three";
import { GLTFLoader, MeshoptDecoder, SkeletonUtils, mergeGeometries } from "three/addons";
import { url } from "../core/paths.js";
import { wearRobe, wearCurls, satchel, wearStraps } from "./robe.js";

const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const loadGLB = url => new Promise((res, rej) => loader.load(url, res, undefined, rej));
export const KIND_H = { man: 1.76, woman: 1.66, boy: 1.3, girl: 1.28 };

function cv(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
function canvasTex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function blobShadow(size = 64) {
  const [c, g] = cv(size, size); const gr = g.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2 - 1);
  gr.addColorStop(0, "rgba(40,24,10,0.55)"); gr.addColorStop(1, "rgba(40,24,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// name tag above a character; color marks the player on the map and in the list
export function makeLabel(name, color = "#F2C46D") {
  const [c, g] = cv(512, 128); const t = canvasTex(c);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  spr.scale.set(0.96, 0.24, 1); spr.renderOrder = 10;
  const draw = () => {
    g.clearRect(0, 0, 512, 128); g.font = "800 58px Baloo, sans-serif"; g.direction = "rtl"; g.textAlign = "center";
    g.lineJoin = "round"; g.lineWidth = 14; g.strokeStyle = "rgba(28,21,55,.88)"; g.strokeText(name, 256, 74, 480); g.fillStyle = "#FFF6DE"; g.fillText(name, 256, 74, 480);
    const w = Math.min(480, g.measureText(name).width); g.fillStyle = "rgba(28,21,55,.88)"; rr(g, 252 - w / 2 , 94, w + 8, 16, 8); g.fill(); g.fillStyle = color; rr(g, 256 - w / 2, 98, w, 8, 4); g.fill(); t.needsUpdate = true;
  };
  draw(); document.fonts?.load("800 58px Baloo", name).then(draw).catch(() => {});
  return spr;
}

/* ---------- library ---------- */
export class AvatarLib {
  constructor(base) { this.base = base; this.manifest = null; this.cache = new Map(); this.anims = new Map(); }
  async init() {
    try { this.manifest = await (await fetch(this.base + "models/avatars.json")).json(); } catch (e) { this.manifest = { avatars: [], anims: {} }; }
    return this.manifest;
  }
  info(id) { return (this.manifest?.avatars || []).find(a => a.id === id); }
  async real(id) {
    if (!this.cache.has(id)) {
      const a = this.info(id); if (!a) throw new Error("unknown avatar " + id);
      this.cache.set(id, loadGLB(url(this.base + a.file)).then(g => ({ gltf: g, info: a })));
    }
    return this.cache.get(id);
  }
  async clips(g) {
    if (!this.anims.has(g)) {
      const a = this.manifest.anims[g];
      this.anims.set(g, loadGLB(url(this.base + a.file)).then(gl => ({ clips: gl.animations, meta: a.clips })));
    }
    return this.anims.get(g);
  }
}

const tmpQ = new THREE.Quaternion(), tmpQ2 = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
// rotate a bone by a world-space rotation, keeping the result in its local frame
function worldRotate(bone, axis, angle) {
  if (!bone || !angle) return;
  bone.parent.getWorldQuaternion(tmpQ);
  tmpQ2.setFromAxisAngle(axis, angle);
  bone.quaternion.premultiply(tmpQ.clone().invert().multiply(tmpQ2).multiply(tmpQ));
}

// Sudanese imma: a white turban wound in layers, fixed to the head bone so it follows every movement
let immaGeo = null, immaMat = null;
function immaParts() {
  if (immaGeo) return [immaGeo, immaMat];
  const c = document.createElement("canvas"); c.width = 64; c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#F7F6F1"; g.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 256; y += 3) { g.fillStyle = `rgba(150,145,135,${0.05 + Math.random() * 0.12})`; g.fillRect(0, y, 64, 1); } // fabric folds
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  immaMat = new THREE.MeshStandardMaterial({ map: tex, color: 0xffffff, roughness: 0.9 });
  const parts = [];
  // one long cloth wound round and round: flat folded bands that cross each other over the forehead, low and wide
  const p = new THREE.Vector3();
  for (let k = 0; k < 13; k++) {
    const h = k / 12, side = k % 2 ? 1 : -1, tilt = side * (0.3 - 0.14 * h), R = 0.079 + 0.029 * Math.sin((0.22 + h * 0.7) * Math.PI) - 0.026 * h * h, y = -0.006 + 0.1 * h, t = new THREE.TorusGeometry(1, 1, 12, 72), P = t.attributes.position;
    for (let i = 0; i <= 12; i++) for (let q = 0; q <= 72; q++) { // tube angle a, turn angle b
      const a = -i / 12 * Math.PI * 2, b = q / 72 * Math.PI * 2, fold = 1 + 0.07 * Math.sin(a * 4 + k * 2 + 0.6 * Math.sin(b * 2 + k)), w = (0.021 + 0.003 * Math.sin(b * 3 + k * 1.7)) * fold, u = 0.0125 * fold;
      const rr = R + Math.cos(a) * u - Math.sin(a) * 0.007 * (h > 0.5 ? h : 0); p.set(Math.cos(b) * rr, y + Math.sin(a) * w + Math.cos(b) * Math.tan(tilt) * R * 0.55, Math.sin(b) * rr * 1.08); P.setXYZ(i * 73 + q, p.x, p.y, p.z);
    }
    t.computeVertexNormals(); parts.push(t);
  }
  const dome = new THREE.SphereGeometry(0.094, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(1, 0.72, 1.06); dome.translate(0, 0.05, 0); parts.push(dome);
  immaGeo = mergeGeometries(parts);
  return [immaGeo, immaMat];
}
function attachImma(obj) {
  let head = null, neck = null; obj.traverse(o => { if (o.isBone && o.name === "Bip01_Head") head = o; if (o.isBone && o.name === "Bip01_Neck") neck = o; });
  if (!head) return;
  obj.updateMatrixWorld(true);
  const hp = head.getWorldPosition(new THREE.Vector3()), np = neck ? neck.getWorldPosition(new THREE.Vector3()) : hp.clone().add(new THREE.Vector3(0, -0.08, 0));
  const up = hp.clone().sub(np).normalize(); if (up.y < 0.5) up.set(0, 1, 0);
  const [geo, mat] = immaParts();
  const t = new THREE.Mesh(geo, mat); t.name = "imma"; t.castShadow = true; t.frustumCulled = false;
  // the band sits on the forehead line, about 13 cm above the head bone pivot, slightly back
  t.position.copy(hp).addScaledVector(up, 0.159).add(new THREE.Vector3(0, 0, -0.018));
  obj.add(t); t.updateMatrixWorld(true); head.attach(t);
}

/* ---------- accessories fixed to bones: turban sizes, shawl, sword, cane, axe, prayer beads ---------- */
// each is built once and shared; a bone carries it so it follows the mocap exactly
const ACC = {};
function cloth(hex, stripe = null) {
  const c = document.createElement("canvas"); c.width = 64; c.height = 256; const g = c.getContext("2d");
  g.fillStyle = hex; g.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 256; y += 2) { g.fillStyle = `rgba(0,0,0,${0.03 + Math.random() * 0.06})`; g.fillRect(0, y, 64, 1); } // weave
  if (stripe) { g.fillStyle = stripe; g.fillRect(0, 0, 5, 256); g.fillRect(59, 0, 5, 256); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(8, 0, 2, 256); g.fillRect(54, 0, 2, 256); } // woven border along both edges
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, side: THREE.DoubleSide });
}
// a shawl laid over both shoulders, its two ends hanging down the chest (a ribbon swept along a path)
function shawlGeo() {
  if (ACC.shawl) return ACC.shawl;
  const pts = [[-0.12, -0.42, 0.13], [-0.13, -0.18, 0.14], [-0.135, -0.02, 0.105], [-0.135, 0.03, 0.0], [-0.09, 0.045, -0.085], [0, 0.045, -0.105], [0.09, 0.045, -0.085], [0.135, 0.03, 0.0], [0.135, -0.02, 0.105], [0.13, -0.18, 0.14], [0.12, -0.42, 0.13]].map(p => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(pts); const N = 60, W = 0.115, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = curve.getPointAt(t), tg = curve.getTangentAt(t);
    const out = new THREE.Vector3(p.x, 0, p.z).normalize(); if (out.lengthSq() < 0.1) out.set(0, 0, 1);
    out.lerp(new THREE.Vector3(p.x * 2.2, 1, 0).normalize(), THREE.MathUtils.smoothstep(p.y, -0.06, 0.03) * 0.86).normalize(); // lies flat over the shoulders, not standing like a collar
    const side = new THREE.Vector3().crossVectors(tg, out).normalize(); const w = W * (t < 0.12 || t > 0.88 ? 1 : 0.85);
    for (const s of [-1, 1]) { const q = p.clone().addScaledVector(side, s * w / 2).addScaledVector(out, 0.012); pos.push(q.x, q.y, q.z); uv.push(s < 0 ? 0 : 1, t); }
  }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return (ACC.shawl = g);
}
// a Sudanese straight sword in its leather sheath, hung at the left hip
function swordMesh() {
  if (ACC.sword) return ACC.sword.clone();
  const g = new THREE.Group(), leather = new THREE.MeshStandardMaterial({ color: 0x5a3519, roughness: 0.6 }), metal = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.35, metalness: 0.8 });
  const sheath = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.78, 0.018), leather); sheath.position.y = -0.39; g.add(sheath);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 4), leather); tip.rotation.x = Math.PI; tip.position.y = -0.82; g.add(tip);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.03), metal); guard.position.y = 0.01; g.add(guard);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.13, 8), leather); grip.position.y = 0.085; g.add(grip);
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), metal); pommel.position.y = 0.16; g.add(pommel);
  for (const y of [-0.12, -0.5]) { const ring = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.022), metal); ring.position.y = y; g.add(ring); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); ACC.sword = g; return g.clone();
}
function caneMesh() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.55 });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 1.05, 8), m); s.position.y = -0.48; g.add(s);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), m); knob.position.y = 0.06; g.add(knob);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
function axeMesh() {
  const g = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ color: 0x7a5434, roughness: 0.7 }), iron = new THREE.MeshStandardMaterial({ color: 0x5c5c5e, roughness: 0.45, metalness: 0.7 });
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.78, 8), wood); h.position.y = -0.3; g.add(h);
  const bladeShape = new THREE.Shape(); bladeShape.moveTo(0, -0.035); bladeShape.lineTo(0.15, -0.07); bladeShape.quadraticCurveTo(0.17, 0, 0.15, 0.07); bladeShape.lineTo(0, 0.035); bladeShape.closePath();
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: 0.012, bevelEnabled: false }), iron); blade.position.set(0, -0.66, -0.006); blade.rotation.z = -Math.PI / 2; g.add(blade);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
function beadsMesh() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.4 });
  const geo = new THREE.SphereGeometry(0.009, 6, 4);
  for (let i = 0; i < 33; i++) { const a = i / 33 * Math.PI * 2; const b = new THREE.Mesh(geo, m); b.position.set(Math.cos(a) * 0.04, -0.06 + Math.sin(a) * 0.07, 0); g.add(b); }
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.05, 6), new THREE.MeshStandardMaterial({ color: 0x1f6d6a })); tassel.position.y = -0.16; g.add(tassel); return g;
}
// attach `obj` to a bone at an offset given in the avatar's rest pose (model space, metres)
function onBone(root, boneName, obj, offset, rot = null) {
  let bone = null; root.traverse(o => { if (o.isBone && o.name === boneName) bone = o; }); if (!bone) return;
  root.updateMatrixWorld(true);
  const bp = bone.getWorldPosition(new THREE.Vector3()); obj.position.copy(bp).add(offset); if (rot) obj.rotation.set(...rot);
  root.add(obj); obj.updateMatrixWorld(true); bone.attach(obj);
}
// spec.acc: ["imma" | "immaBig", "shawl:#hex:#stripe", "sword", "cane", "axe", "beads"]
function attachAccessories(obj, acc, kind) {
  for (const a of acc) {
    const [name, c1, c2] = a.split(":");
    if (name === "imma" || name === "immaBig") { attachImma(obj); if (name === "immaBig") obj.traverse(o => { if (o.name === "imma") o.scale.multiply(new THREE.Vector3(1.14, 1.25, 1.14)); }); }
    else if (name === "shawl") { const m = new THREE.Mesh(shawlGeo(), cloth(c1 || "#F2E6C8", c2 || null)); m.castShadow = true; m.frustumCulled = false; m.name = "shawl"; atNeck(obj, m); }
    else if (name === "robe") wearRobe(obj, kind + ":" + obj.userData.avatarId, c1, c2);
    else if (name === "curls") wearCurls(obj);
    else if (name === "bag") { const bag = satchel(); onBone(obj, "Bip01_Spine2", bag, new THREE.Vector3(0, -0.02, -0.165)); wearStraps(obj); }
    else if (name === "sword") onBone(obj, "Bip01_Pelvis", swordMesh(), new THREE.Vector3(0.2, 0.06, 0.02), [0.42, 0, 0.14]);
    else if (name === "cane") onBone(obj, "Bip01_R_Hand", caneMesh(), new THREE.Vector3(-0.08, -0.02, 0.03), [0, 0, 0]);
    else if (name === "axe") onBone(obj, "Bip01_R_Hand", axeMesh(), new THREE.Vector3(-0.08, 0.0, 0.03), [0, Math.PI / 2, 0]);
    else if (name === "beads") onBone(obj, "Bip01_L_Hand", beadsMesh(), new THREE.Vector3(0.08, -0.03, 0.02));
  }
}
// the shawl is modelled around the base of the neck: place it there in the rest pose, then let the upper spine carry it
function atNeck(obj, m) {
  let neck = null, sp = null; obj.traverse(o => { if (o.isBone && o.name === "Bip01_Neck") neck = o; if (o.isBone && o.name === "Bip01_Spine2") sp = o; });
  if (!neck || !sp) return;
  obj.updateMatrixWorld(true); const np = neck.getWorldPosition(new THREE.Vector3());
  m.position.set(np.x, np.y - 0.06, np.z + 0.01); obj.add(m); m.updateMatrixWorld(true); sp.attach(m);
}

/* ---------- one avatar in the world ---------- */
export class Avatar {
  // spec: {kind, id (real variant), look:[skin,hair,outfit] (lite), h (height scale), name, photo}
  constructor(lib, spec, { shadows = false } = {}) {
    this.lib = lib; this.spec = { ...spec }; this.shadows = shadows;
    this.root = new THREE.Group(); this.model = new THREE.Group(); this.root.add(this.model);
    if (!Avatar.blobTex) Avatar.blobTex = canvasTex(blobShadow());
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: Avatar.blobTex, transparent: true, depthWrite: false, opacity: 0.9 }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.012; this.blob.scale.setScalar(0.95); this.root.add(this.blob);
    this.label = null; this.ready = false; this.kind = spec.kind;
    this.speed = 0; this.phase = 0; this.breath = Math.random() * 6; this.lean = 0; this.bank = 0; this.sitting = false; this.lookAt = null; this.lookW = 0;
  }
  get height() { return (KIND_H[this.kind] || 1.7) * (this.spec.h || 1); }
  async load() {
    const s = this.spec; this.kind = s.kind;
    let ok = false;
    if (s.id) { try { await this._loadReal(s.id); ok = true; } catch (e) { console.warn("avatar failed, using a simple figure", e); } }
    if (!ok) this._loadSimple();
    this.model.scale.setScalar(s.h || 1);
    this.setLabel(s.name, s.color);
    this.ready = true; return this;
  }
  _clear() { while (this.model.children.length) { const c = this.model.children[0]; this.model.remove(c); c.traverse?.(o => { if (o.isMesh) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose?.()); } }); } this.mixer = null; this.rig = null; this.actions = null; }
  async _loadReal(id) {
    const { gltf, info } = await this.lib.real(id);
    const { clips, meta } = await this.lib.clips(info.g);
    this._clear();
    const obj = SkeletonUtils.clone(gltf.scene);
    obj.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = this.shadows; o.receiveShadow = false; const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { m.envMapIntensity = 0.7; if (m.alphaTest) { m.transparent = true; m.alphaTest = 0.04; m.depthWrite = true; } }); } });
    if (info.accessory === "imma" && !this.spec.acc) attachImma(obj);
    obj.userData.avatarId = id;
    if (this.spec.acc) attachAccessories(obj, this.spec.acc, this.kind);
    this.model.add(obj); this.real = true; this.info = info;
    this.mixer = new THREE.AnimationMixer(obj); this.actions = {}; this.meta = meta;
    const ratio = info.hip && meta.idle?.hip ? info.hip / meta.idle.hip : 1;
    for (const c of clips) {
      let clip = c;
      if (Math.abs(ratio - 1) > 0.02) { // children: shorter legs, scale the hip height track
        clip = c.clone(); const t = clip.tracks.find(t => /Bip01\.position$/.test(t.name)); if (t) { t.values = t.values.slice(); for (let i = 0; i < t.values.length; i++) t.values[i] *= ratio; }
      }
      const a = this.mixer.clipAction(clip); a.enabled = true; a.setEffectiveWeight(0); a.play(); this.actions[c.name] = a;
    }
    for (const k of ["talk", "listen", "crouch", "think"]) if (this.actions[k]) this.actions[k].setEffectiveWeight(0);
    for (const k of ["wave", "clap", "look", "cheer", "shrug"]) if (this.actions[k]) { this.actions[k].stop(); this.actions[k].setLoop(THREE.LoopOnce, 1); this.actions[k].clampWhenFinished = false; }
    this.bones = {}; obj.traverse(o => { if (o.isBone) this.bones[o.name] = o; });
    this.w = { idle: 1, walk: 0, jog: 0, sit: 0 };
    this.walkSpeed = (meta.walk?.speed || 1.35) * ratio; this.jogSpeed = (meta.jog?.speed || 2.3) * ratio;
    this.blob.scale.setScalar(this.kind === "boy" || this.kind === "girl" ? 0.75 : 0.95);
  }
  // fallback when a model cannot load: a soft capsule figure
  _loadSimple() {
    this._clear(); this.real = false;
    const h = KIND_H[this.kind] || 1.7, m = new THREE.MeshStandardMaterial({ color: 0xe8dcc6, roughness: 0.8 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(h * 0.16, h * 0.55, 4, 12), m); body.position.y = h * 0.45; body.castShadow = this.shadows;
    const head = new THREE.Mesh(new THREE.SphereGeometry(h * 0.075, 16, 12), new THREE.MeshStandardMaterial({ color: 0x8a5a3c, roughness: 0.7 })); head.position.y = h * 0.92; head.castShadow = this.shadows;
    this.model.add(body, head); this.simple = true;
  }
  setLabel(name, color) {
    if (this.label) { this.root.remove(this.label); this.label.material.map.dispose(); this.label = null; }
    if (!name) return;
    this.label = makeLabel(name, color); this.label.position.y = this.height + 0.32; this.root.add(this.label);
  }
  setHeightScale(h) { this.spec.h = h; this.model.scale.setScalar(h); if (this.label) this.label.position.y = this.height + 0.3; }
  // a looped pose that holds until cleared: talk, listen, crouch, think (null returns to idle/walk)
  setPose(name) { if (name && !this.actions?.[name]) name = null; this.pose = name; }
  emote(name) {
    if (this.sitting && name !== "sit") return;
    if (this.real && this.actions?.[name]) { const a = this.actions[name]; a.reset(); a.setEffectiveWeight(1); a.fadeIn(0.3); a.play(); this.emoting = name; this.emoteT = a.getClip().duration; }
    else if (!this.real) { this.emoting = name; this.emoteT = 2.2; }
  }
  // per-frame: speed in m/s, turnRate rad/s, accel m/s²
  // work: 0..1 weight of a procedural bend-and-swing layer used for digging, picking up and carrying
  update(dt, { speed = 0, turnRate = 0, accel = 0, sitting = false, lookAt = null, work = 0 } = {}) {
    if (!this.ready) return;
    // the name keeps a readable, modest size on screen: smaller up close, larger far away, gone beyond 40 m
    if (this.label && Avatar.cam) { const d = Avatar.cam.position.distanceTo(this.root.position), k = THREE.MathUtils.clamp(d / 7, 0.34, 2.2); this.label.scale.set(0.96 * k, 0.24 * k, 1); this.label.visible = !Avatar.hideNames && d < 40 && d > 0.9; }
    this.breath += dt * 1.6; this.sitting = sitting;
    this.lean += (THREE.MathUtils.clamp(accel * 0.02 + speed * 0.025, -0.1, 0.14) - this.lean) * (1 - Math.exp(-dt * 6));
    this.bank += (THREE.MathUtils.clamp(-turnRate * speed * 0.03, -0.14, 0.14) - this.bank) * (1 - Math.exp(-dt * 6));
    if (this.emoting) { this.emoteT -= dt; if (this.emoteT <= 0 || speed > 0.3) { if (this.real && this.actions?.[this.emoting]) this.actions[this.emoting].fadeOut(0.35); this.emoting = null; } }
    this.workW = (this.workW || 0) + (work - (this.workW || 0)) * (1 - Math.exp(-dt * 10)); this.workT = (this.workT || 0) + dt;
    this.holdW = (this.holdW || 0) + ((this.carryW || 0) * (1 - Math.min(1, work)) - (this.holdW || 0)) * (1 - Math.exp(-dt * 8));
    if (this.real) { this._updateReal(dt, speed, sitting, lookAt); if (this.holdW > 0.01) this._hold(); if (this.workW > 0.01) this._work(); }
    else if (this.simple) { this.phase += dt * speed * 4; this.model.position.y = Math.abs(Math.sin(this.phase)) * 0.04 * Math.min(1, speed); }
    this.gear?.update();
  }
  // world position of a hand (the palm, a little past the wrist bone)
  hand(side, out = new THREE.Vector3()) {
    const b = this.bones?.[`Bip01_${side}_Hand`];
    if (b) { b.getWorldPosition(out); const f = this.bones[`Bip01_${side}_Forearm`]; if (f) { const fw = f.getWorldPosition(tmpV2); out.addScaledVector(out.clone().sub(fw).normalize(), 0.07); } return out; }
    return this.root.localToWorld(out.set(side === "L" ? 0.24 : -0.24, this.height * 0.45, 0.04));
  }
  // top of the head (a load carried on the head rests here)
  headTop(out = new THREE.Vector3()) {
    const b = this.bones?.Bip01_Head;
    if (b) { b.getWorldPosition(out); out.y += this.kind === "boy" || this.kind === "girl" ? 0.13 : 0.16; if (this.info?.accessory === "imma") out.y += 0.08; return out; }
    return this.root.localToWorld(out.set(0, this.height + 0.02, 0));
  }
  // both forearms forward, hugging a load against the belly
  _hold() {
    const b = this.bones, w = this.holdW;
    const fwd = tmpV.set(Math.sin(this.root.rotation.y), 0, Math.cos(this.root.rotation.y)), right = new THREE.Vector3(fwd.z, 0, -fwd.x);
    this.model.updateMatrixWorld(true);
    worldRotate(b.Bip01_L_UpperArm, right, -0.35 * w); worldRotate(b.Bip01_R_UpperArm, right, -0.35 * w);
    worldRotate(b.Bip01_L_UpperArm, fwd, -0.12 * w); worldRotate(b.Bip01_R_UpperArm, fwd, 0.12 * w);
    worldRotate(b.Bip01_L_Forearm, right, -1.15 * w); worldRotate(b.Bip01_R_Forearm, right, -1.15 * w);
  }
  _updateReal(dt, speed, sitting, lookAt) {
    const A = this.actions, ws = this.walkSpeed, js = this.jogSpeed;
    let wIdle = 0, wWalk = 0, wJog = 0, wSit = sitting ? 1 : 0;
    if (!sitting) {
      if (speed < 0.08) wIdle = 1;
      else if (speed < ws) { const t = THREE.MathUtils.smoothstep(speed, 0.08, ws * 0.7); wIdle = 1 - t; wWalk = t; }
      else { const t = THREE.MathUtils.clamp((speed - ws) / (js - ws), 0, 1); wWalk = 1 - t; wJog = t; }
    }
    const k = 1 - Math.exp(-dt * 8), W = this.w;
    W.idle += (wIdle - W.idle) * k; W.walk += (wWalk - W.walk) * k; W.jog += (wJog - W.jog) * k; W.sit += (wSit - W.sit) * (1 - Math.exp(-dt * 5));
    const emoteW = this.emoting && A[this.emoting] ? A[this.emoting].getEffectiveWeight() : 0;
    // looped pose layer, faded in and out; walking cancels it
    this.poseW = this.poseW || {};
    for (const k of ["talk", "listen", "crouch", "think"]) { if (!A[k]) continue; const want = this.pose === k && speed < 0.3 && !sitting ? 1 : 0; const w = (this.poseW[k] || 0) + (want - (this.poseW[k] || 0)) * (1 - Math.exp(-dt * 5)); this.poseW[k] = w; A[k].setEffectiveWeight(w * (1 - Math.min(1, emoteW))); }
    const poseSum = Math.min(1, Object.values(this.poseW).reduce((s, v) => s + v, 0));
    const base = (1 - Math.min(1, emoteW)) * (1 - poseSum);
    A.idle?.setEffectiveWeight(W.idle * base); A.walk?.setEffectiveWeight(W.walk); A.jog?.setEffectiveWeight(W.jog); A.sit?.setEffectiveWeight(W.sit);
    A.look?.setEffectiveWeight(0);
    // speed-matched cadence: feet do not slide
    if (A.walk) A.walk.timeScale = speed > 0.08 ? THREE.MathUtils.clamp(speed / ws, 0.55, 1.5) : 1;
    if (A.jog) A.jog.timeScale = speed > ws ? THREE.MathUtils.clamp(speed / js, 0.7, 1.4) : 1;
    if (A.walk && A.jog && W.walk > 0.05 && W.jog > 0.05) A.jog.time = (A.walk.time / A.walk.getClip().duration) * A.jog.getClip().duration;
    this.mixer.update(dt);
    // procedural layers on top of the mocap: lean into acceleration, bank into turns, look at the nearest painting
    const b = this.bones;
    const fwd = tmpV.set(Math.sin(this.root.rotation.y), 0, Math.cos(this.root.rotation.y));
    const right = new THREE.Vector3(fwd.z, 0, -fwd.x);
    this.root.updateMatrixWorld(true);
    worldRotate(b.Bip01_Spine1, right, this.lean * 0.6);
    this.sneakW = (this.sneakW || 0) + ((this.sneak ? 1 : 0) - (this.sneakW || 0)) * (1 - Math.exp(-dt * 6));
    if (this.sneakW > 0.01) { worldRotate(b.Bip01_Spine1, right, 0.42 * this.sneakW); worldRotate(b.Bip01_Spine2 || b.Bip01_Spine1, right, 0.15 * this.sneakW); worldRotate(b.Bip01_Head, right, -0.45 * this.sneakW); worldRotate(b.Bip01_L_UpperArm, right, -0.3 * this.sneakW); worldRotate(b.Bip01_R_UpperArm, right, -0.3 * this.sneakW); }
    worldRotate(b.Bip01_Spine1, fwd, this.bank);
    const want = lookAt && !sitting ? 1 : 0; this.lookW += (want - this.lookW) * (1 - Math.exp(-dt * 3));
    if (lookAt) this._lastLook = lookAt;
    if (this.lookW > 0.01 && this._lastLook && b.Bip01_Head) {
      const head = b.Bip01_Head.getWorldPosition(new THREE.Vector3());
      const d = this._lastLook.clone().sub(head); const yawTo = Math.atan2(d.x, d.z) - this.root.rotation.y; const yw = Math.atan2(Math.sin(yawTo), Math.cos(yawTo));
      const yawC = THREE.MathUtils.clamp(yw, -1.0, 1.0) * this.lookW; const pitch = THREE.MathUtils.clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.4, 0.35) * this.lookW;
      worldRotate(b.Bip01_Neck, UP, yawC * 0.4); worldRotate(b.Bip01_Head, UP, yawC * 0.6);
      const r2 = new THREE.Vector3(Math.cos(this.root.rotation.y + yawC), 0, -Math.sin(this.root.rotation.y + yawC));
      worldRotate(b.Bip01_Head, r2, -pitch * 0.8);
    }
  }
  _work() {
    const b = this.bones, w = this.workW, sw = Math.sin(this.workT * 7.5);
    const fwd = tmpV.set(Math.sin(this.root.rotation.y), 0, Math.cos(this.root.rotation.y)), right = new THREE.Vector3(fwd.z, 0, -fwd.x);
    if (this.workStyle === "pick") return; // the crouch pose does the bending
    if (this.workStyle === "strike") {
      // one-handed overhead strike with the stick: raise, then bring it down hard
      const ph = Math.min(1, this.workT * 2.4 % 1.2), up = ph < 0.45 ? ph / 0.45 : 1 - (ph - 0.45) / 0.25, e = Math.max(0, Math.min(1, up));
      worldRotate(b.Bip01_R_UpperArm, right, -w * (0.6 + 2.0 * e)); worldRotate(b.Bip01_R_Forearm, right, -w * 0.5 * e);
      worldRotate(b.Bip01_Spine1, right, w * (0.25 - 0.35 * e)); worldRotate(b.Bip01_Spine1, UP, -w * 0.25);
      return;
    }
    if (this.workStyle === "chop") {
      // a two-handed side swing at waist height: wind up over the right shoulder, cut across to the left
      const ph = (this.workT * 1.35) % 1, k = ph < 0.6 ? -Math.sin(ph / 0.6 * Math.PI / 2) : -1 + 2 * Math.pow((ph - 0.6) / 0.4, 0.6), sw2 = THREE.MathUtils.clamp(k, -1, 1);
      worldRotate(b.Bip01_Spine1, UP, w * 0.55 * sw2); worldRotate(b.Bip01_Spine2 || b.Bip01_Spine1, UP, w * 0.25 * sw2);
      worldRotate(b.Bip01_Spine1, right, w * 0.12);
      worldRotate(b.Bip01_L_UpperArm, right, -w * 1.1); worldRotate(b.Bip01_R_UpperArm, right, -w * 1.1);
      worldRotate(b.Bip01_L_UpperArm, fwd, -w * 0.25); worldRotate(b.Bip01_R_UpperArm, fwd, w * 0.25);
      worldRotate(b.Bip01_L_Forearm, right, -w * 0.4); worldRotate(b.Bip01_R_Forearm, right, -w * 0.4);
      return;
    }
    if (this.workStyle === "fan") {
      // crouched by the hearth, right forearm flicking the fan
      worldRotate(b.Bip01_Spine1, right, w * 0.6); worldRotate(b.Bip01_Head, right, -w * 0.2);
      worldRotate(b.Bip01_R_UpperArm, right, -w * 0.8); worldRotate(b.Bip01_R_Forearm, fwd, w * 0.5 * Math.sin(this.workT * 14));
      return;
    }
    worldRotate(b.Bip01_Spine1, right, w * (0.55 + 0.22 * sw));
    worldRotate(b.Bip01_Spine2 || b.Bip01_Spine1, right, w * 0.2);
    worldRotate(b.Bip01_L_UpperArm, right, -w * (0.9 + 0.35 * sw)); worldRotate(b.Bip01_R_UpperArm, right, -w * (0.9 + 0.35 * sw));
    worldRotate(b.Bip01_Head, right, -w * 0.25);
  }
  dispose() { this.gear?.dispose(); this._clear(); if (this.label) this.label.material.map.dispose(); this.root.parent?.remove(this.root); }
}
