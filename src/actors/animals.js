// Animals built from shaped primitives (no third-party models): a dromedary camel and a donkey that walk with
// real gaits and can be ridden, desert hares that hop and flee, fish for the pond. Also their furniture:
// animal pen, water trough, hare hutch, fishing jetty.
import * as THREE from "three";
import { mergeGeometries } from "three/addons";
import { mats, rng, groundAt, stick } from "../world/world.js";
import { Rig, eyes } from "./skin.js";

const TAU = Math.PI * 2;

// soft fur: base colour with fine darker strands and a lighter belly gradient
function furTexture(base, dark, seed) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) { const x = r() * 128, y = r() * 128; g.strokeStyle = r() < 0.5 ? dark : "rgba(255,240,215,.35)"; g.globalAlpha = 0.12 + r() * 0.18; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y + 3 + r() * 5); g.stroke(); }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t;
}
const MAT = {};
function furMat(kind) {
  if (!MAT[kind]) {
    const spec = { camel: ["#c99a62", "rgba(90,55,25,1)", 3], donkey: ["#8d8680", "rgba(40,36,34,1)", 5], hare: ["#b88a5c", "rgba(70,45,25,1)", 8] }[kind];
    MAT[kind] = new THREE.MeshStandardMaterial({ map: furTexture(spec[0], spec[1], spec[2]), roughness: 0.92 });
  }
  return MAT[kind];
}
const dark = () => MAT.dark || (MAT.dark = new THREE.MeshStandardMaterial({ color: 0x1d1612, roughness: 0.5 }));
const eyeM = () => MAT.eye || (MAT.eye = new THREE.MeshStandardMaterial({ color: 0x0b0806, roughness: 0.15 }));

// an ellipsoid whose vertices can be pushed by a shaping function
function blob(rx, ry, rz, shape = null, ws = 22, hs = 16) {
  const g = new THREE.SphereGeometry(1, ws, hs); const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.set(v.x * rx, v.y * ry, v.z * rz); if (shape) shape(v); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
/* ---------------- ridden animals ---------------- */
export class Mount {
  // kind: "camel" | "donkey"
  constructor(kind, { saddle = 0xb3322a } = {}) {
    this.kind = kind; this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    this.phase = 0; this.speed = 0; this.legs = []; this.t = Math.random() * 10;
    if (kind === "camel") this._camel(saddle); else this._donkey(saddle);
    this.root.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
  }
  _camel(saddleCol) {
    const H = 1.32, R = new Rig(this.body), T = "#cda06a", D = "#8a5c34", L = "#e0bd8c", N = "#2b211b"; // hip height; tan, dark wool, pale, foot pads
    this.seat = new THREE.Vector3(0, 2.18, -0.05); this.stride = 2.1; this.speedK = 1.75; this.radius = 0.85; this.pace = true;
    // deep chest, tucked belly, one hump
    R.chain(R.root, [[0, 1.46, 0.6, 0.27], [0, 1.5, 0.25, 0.37], [0, 1.56, -0.2, 0.36], [0, 1.56, -0.6, 0.28], [0, 1.46, -0.82, 0.19]], T, 0.86);
    R.limb(R.root, [0, 1.3, 0.62], [0, 1.24, 0.3], 0.2, 0.24, T).limb(R.root, [0, 1.72, -0.08], [0, 1.98, -0.12], 0.32, 0.17, D, 0.8);
    R.chain(R.root, [[0, 1.5, -0.98, 0.04], [0, 1.2, -1.06, 0.026], [0, 1.0, -1.06, 0.035], [0, 0.86, -1.05, 0.02]], D);
    // the long neck dips from the chest and rises to the head, with a dark mane under the throat
    const nk = this.neck = R.bone(R.root, [0, 1.6, 0.72]), hd = this.head = R.bone(nk, [0, 2.36, 1.56]);
    R.chain(nk, [[0, 1.5, 0.66, 0.24], [0, 1.4, 0.98, 0.175], [0, 1.52, 1.28, 0.14], [0, 1.82, 1.46, 0.115], [0, 2.14, 1.53, 0.095], [0, 2.34, 1.55, 0.09]], T, 0.85);
    R.chain(nk, [[0, 1.33, 1.06, 0.08], [0, 1.45, 1.36, 0.07], [0, 1.75, 1.56, 0.05]], D, 0.7);
    R.chain(hd, [[0, 2.42, 1.57, 0.105], [0, 2.4, 1.72, 0.09], [0, 2.33, 1.9, 0.066], [0, 2.29, 2.0, 0.066]], T, 0.92).chain(hd, [[0, 2.31, 1.68, 0.06], [0, 2.24, 1.88, 0.042], [0, 2.22, 1.96, 0.045]], L, 0.9);
    for (const s of [-1, 1]) R.limb(hd, [s * 0.07, 2.49, 1.53], [s * 0.125, 2.57, 1.49], 0.026, 0.012, D).limb(hd, [s * 0.062, 2.475, 1.66], [s * 0.066, 2.465, 1.72], 0.03, 0.024, T).limb(hd, [s * 0.028, 2.31, 2.05], [s * 0.03, 2.3, 2.05], 0.014, 0.012, N);
    // legs: long and slim with knobby knees and broad padded feet
    for (const [s, front] of [[1, true], [-1, true], [1, false], [-1, false]]) {
      const x = s * 0.2, z = front ? 0.5 : -0.62, kz = front ? z + 0.02 : z - 0.1, hip = R.bone(R.root, [x, H, z]), knee = R.bone(hip, [x, 0.66, kz]);
      R.chain(hip, front ? [[x * 0.95, 1.5, z + 0.02, 0.17], [x, 1.16, z, 0.105], [x, 0.7, kz, 0.066]] : [[x * 0.9, 1.5, z - 0.02, 0.24], [x, 1.14, z + 0.02, 0.15], [x, 0.7, kz, 0.062]], T);
      R.limb(knee, [x, 0.68, kz + (front ? 0.02 : -0.01)], [x, 0.62, kz + (front ? 0.02 : -0.01)], 0.076, 0.07, front ? D : T).chain(knee, [[x, 0.62, kz, 0.054], [x, 0.3, z, 0.042], [x, 0.12, z, 0.052]], T).chain(knee, [[x, 0.075, z - 0.02, 0.07], [x, 0.06, z + 0.1, 0.058]], D, 1.25);
      this.legs.push({ hip, knee, front, side: s });
    }
    R.build("camel", 0.034, 0.09); eyes(hd, 0.083, 0.07, 0.135, 0.021);
    this._saddle(R.drape(-0.56, 0.34, 1.6, 1.75, 0.022, saddleCol, 0xe9b85a), new THREE.Vector3(0, 2.13, -0.1), 0.4);
  }
  _donkey(saddleCol) {
    const H = 0.74, R = new Rig(this.body), T = "#96908a", W = "#ded8cf", D = "#2e2825"; // grey coat, pale belly and muzzle, dark mane and shoulder cross
    this.seat = new THREE.Vector3(0, 1.18, -0.08); this.stride = 1.25; this.speedK = 1.4; this.radius = 0.6; this.pace = false;
    R.chain(R.root, [[0, 0.93, 0.42, 0.21], [0, 0.93, 0.1, 0.255], [0, 0.94, -0.22, 0.25], [0, 0.97, -0.46, 0.2]], T, 0.88).chain(R.root, [[0, 0.76, 0.3, 0.12], [0, 0.74, -0.1, 0.14], [0, 0.8, -0.3, 0.1]], W, 0.95);
    for (const s of [-1, 1]) R.limb(R.root, [s * 0.05, 1.15, 0.3], [s * 0.195, 0.95, 0.33], 0.02, 0.014, D);
    R.chain(R.root, [[0, 1.02, -0.65, 0.028], [0, 0.72, -0.72, 0.02]], T).limb(R.root, [0, 0.68, -0.72], [0, 0.48, -0.71], 0.035, 0.015, D);
    const nk = this.neck = R.bone(R.root, [0, 1.05, 0.42]), hd = this.head = R.bone(nk, [0, 1.42, 0.78]);
    R.chain(nk, [[0, 1.0, 0.42, 0.18], [0, 1.2, 0.62, 0.125], [0, 1.4, 0.76, 0.095]], T, 0.78).chain(nk, [[0, 1.2, 0.42, 0.03], [0, 1.38, 0.59, 0.035], [0, 1.53, 0.74, 0.03]], D, 0.6);
    R.chain(hd, [[0, 1.44, 0.79, 0.105], [0, 1.36, 0.92, 0.088], [0, 1.26, 1.04, 0.062]], T, 0.85).limb(hd, [0, 1.23, 1.07], [0, 1.18, 1.12], 0.064, 0.058, W).limb(hd, [0, 1.32, 0.82], [0, 1.24, 0.92], 0.07, 0.05, T, 0.8);
    for (const s of [-1, 1]) { R.chain(hd, [[s * 0.055, 1.52, 0.75, 0.026], [s * 0.085, 1.66, 0.73, 0.04], [s * 0.1, 1.8, 0.72, 0.014]], T).limb(hd, [s * 0.1, 1.79, 0.72], [s * 0.102, 1.82, 0.72], 0.016, 0.01, D).limb(hd, [s * 0.075, 1.425, 0.87], [s * 0.076, 1.42, 0.88], 0.026, 0.022, W).limb(hd, [s * 0.03, 1.22, 1.155], [s * 0.03, 1.215, 1.156], 0.012, 0.01, D); }
    for (const [s, front] of [[1, true], [-1, true], [1, false], [-1, false]]) {
      const x = s * 0.13, z = front ? 0.36 : -0.4, kz = front ? z + 0.01 : z - 0.07, hip = R.bone(R.root, [x, H, z]), knee = R.bone(hip, [x, 0.38, kz]);
      R.chain(hip, front ? [[x * 0.9, 0.88, z, 0.12], [x, 0.68, z, 0.075], [x, 0.4, kz, 0.045]] : [[x * 0.85, 0.92, z - 0.02, 0.17], [x, 0.7, z + 0.02, 0.1], [x, 0.4, kz, 0.045]], T);
      R.limb(knee, [x, 0.39, kz], [x, 0.36, kz], 0.05, 0.046, T).chain(knee, [[x, 0.36, kz, 0.036], [x, 0.17, z, 0.029], [x, 0.11, z, 0.036]], W).chain(knee, [[x, 0.075, z + 0.01, 0.038], [x, 0.045, z + 0.025, 0.044]], D);
      this.legs.push({ hip, knee, front, side: s });
    }
    R.build("donkey", 0.022, 0.055); eyes(hd, 0.083, 0.0, 0.1, 0.017);
    this._saddle(R.drape(-0.34, 0.2, 0.95, 1.6, 0.016, saddleCol, 0xe9b85a), new THREE.Vector3(0, 1.17, -0.07), 0.24);
  }
  // a woven saddle blanket with a wooden frame and tassels
  _saddle(cloth, at, w) {
    const M = mats(), g = new THREE.Group(); g.add(cloth);
    const f = new THREE.Group(); f.position.copy(at); g.add(f);
    for (const s of [-1, 1]) { // two forked wooden bows joined by side bars
      const top = new THREE.Vector3(0, w * 0.42, s * w * 0.72); for (const e of [-1, 1]) f.add(stick(new THREE.Vector3(e * w * 0.72, -w * 0.62, s * w * 0.8), top, 0.022, M.pole));
      f.add(stick(new THREE.Vector3(s * w * 0.46, -w * 0.16, -w * 0.95), new THREE.Vector3(s * w * 0.46, -w * 0.16, w * 0.95), 0.02, M.pole));
    }
    const pad = new THREE.Mesh(blob(w * 0.52, w * 0.2, w * 0.66), new THREE.MeshStandardMaterial({ color: 0xe8dcc2, roughness: 1 })); pad.position.y = w * 0.06; f.add(pad);
    const col = [0xe9b85a, 0x1f6d6a, 0xa02a73].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
    cloth.userData.edge.forEach((p, i) => { const t = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.1, 6), col[(i >> 1) % 3]); t.position.copy(p); t.position.y -= 0.045; g.add(t); });
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    this.body.add(g);
  }
  // per frame: speed in m/s along the animal's facing
  update(dt, speed = 0) {
    this.t += dt; this.speed += (speed - this.speed) * (1 - Math.exp(-dt * 8));
    const s = this.speed, k = Math.min(1, s / 1.2);
    this.phase = (this.phase + dt * s / this.stride * TAU) % TAU;
    for (const l of this.legs) {
      // camels pace (both legs of one side together); donkeys walk in four beats
      const off = this.pace ? (l.side > 0 ? 0 : Math.PI) : (l.front ? 0 : Math.PI * 0.5) + (l.side > 0 ? 0 : Math.PI);
      const ph = this.phase + off, sw = Math.sin(ph);
      l.hip.rotation.x = -sw * 0.42 * k;
      const lift = Math.max(0, Math.cos(ph)) * k; // the swing half of the cycle bends the joint
      l.knee.rotation.x = (l.front ? 1 : -1) * lift * 0.9;
    }
    // body bob and sway; the camel's neck rocks with the pace, the head looks around when standing
    const bob = Math.abs(Math.sin(this.phase)) * 0.05 * k;
    this.body.position.y = bob; this.body.rotation.z = this.pace ? Math.sin(this.phase) * 0.05 * k : 0;
    if (this.neck) this.neck.rotation.x = Math.sin(this.phase * 2) * 0.06 * k + (1 - k) * 0.05 * Math.sin(this.t * 0.6);
    if (this.head) this.head.rotation.y = (1 - k) * 0.35 * Math.sin(this.t * 0.35);
  }
  // world position of the rider's seat
  seatWorld(out = new THREE.Vector3()) { this.root.updateMatrixWorld(true); return out.copy(this.seat).add(this.body.position).applyMatrix4(this.root.matrixWorld); }
}

/* ---------------- desert hares ---------------- */
let HARE_GEO = null;
function hareGeometry() {
  if (HARE_GEO) return HARE_GEO;
  const parts = [];
  const body = blob(0.11, 0.1, 0.17, v => { if (v.z < 0) v.y += 0.02; }); body.translate(0, 0.14, 0); parts.push(body);
  const head = blob(0.07, 0.065, 0.085); head.translate(0, 0.24, 0.15); parts.push(head);
  for (const s of [-1, 1]) { const e = blob(0.022, 0.1, 0.01, null, 8, 6); e.rotateX(-0.35); e.rotateZ(s * 0.18); e.translate(s * 0.03, 0.36, 0.11); parts.push(e); }
  for (const s of [-1, 1]) { const hl = blob(0.035, 0.06, 0.1); hl.translate(s * 0.08, 0.06, -0.08); parts.push(hl); const fl = blob(0.02, 0.05, 0.03); fl.translate(s * 0.05, 0.04, 0.12); parts.push(fl); }
  HARE_GEO = mergeGeometries(parts.map(p => p.toNonIndexed())); HARE_GEO.computeVertexNormals();
  return HARE_GEO;
}
export class Hare {
  constructor(home, seed) {
    const r = rng(seed); this.home = home; this.r = r;
    this.root = new THREE.Group(); this.body = new THREE.Mesh(hareGeometry(), furMat("hare")); this.body.castShadow = true; this.root.add(this.body);
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 1 })); tail.position.set(0, 0.17, -0.18); this.body.add(tail);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), eyeM()); e.position.set(s * 0.05, 0.26, 0.2); this.body.add(e); }
    const a = r() * TAU, d = r() * 8; this.x = home.x + Math.cos(a) * d; this.z = home.z + Math.sin(a) * d; this.yaw = r() * TAU;
    this.hop = 0; this.wait = r() * 2; this.tx = this.x; this.tz = this.z; this.flee = 0; this.caught = false;
  }
  // a hare nibbles for a while (head down, it hears only running feet) then sits up and looks around (it sees any movement).
  // it bolts from a rider, from a runner, or from anyone who moves while it is watching
  update(dt, threats) {
    if (this.caught) return;
    this.watchT = (this.watchT ?? 2 + this.r() * 2) - dt;
    if (this.watchT <= 0) { this.watching = !this.watching; this.watchT = this.watching ? 1.1 + this.r() * 1.1 : 2.4 + this.r() * 2.4; }
    let fx = 0, fz = 0, alarmed = false;
    for (const t of threats) {
      const dx = this.x - t.x, dz = this.z - t.z, d = Math.hypot(dx, dz);
      const scared = t.mounted ? d < 9 : (t.sp > 2.45 && d < 5) || (this.watching && t.sp > 0.35 && d < 5.5) || d < 0.6;
      if (scared) { alarmed = true; fx += dx / (d + 0.1); fz += dz / (d + 0.1); }
    }
    if (alarmed) { this.flee = 1.1; this.watching = true; this.watchT = 1.5; const l = Math.hypot(fx, fz) || 1; this.tx = this.x + fx / l * 4; this.tz = this.z + fz / l * 4; }
    this.flee -= dt; this.wait -= dt;
    const hx = this.tx - this.home.x, hz = this.tz - this.home.z, hd = Math.hypot(hx, hz); if (hd > 13) { this.tx = this.home.x + hx / hd * 13; this.tz = this.home.z + hz / hd * 13; }
    const dx = this.tx - this.x, dz = this.tz - this.z, d = Math.hypot(dx, dz);
    const moving = d > 0.15 && (this.flee > 0 || (this.wait <= 0 && !this.watching));
    if (moving) {
      const sp = this.flee > 0 ? 4.6 : 1.1; const st = Math.min(d, sp * dt); this.x += dx / d * st; this.z += dz / d * st;
      let a = Math.atan2(dx, dz) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.yaw += a * (1 - Math.exp(-dt * 12));
      this.hop += dt * (this.flee > 0 ? 9 : 6);
    } else if (this.wait <= 0 && !this.watching) { const a = this.r() * TAU, dd = 0.6 + this.r() * 1.6; this.tx = this.x + Math.cos(a) * dd; this.tz = this.z + Math.sin(a) * dd; this.wait = 1.5 + this.r() * 3; }
    const h = moving ? Math.abs(Math.sin(this.hop)) : 0;
    this.root.position.set(this.x, groundAt(this.x, this.z) + h * (this.flee > 0 ? 0.22 : 0.12), this.z); this.root.rotation.y = this.yaw;
    // sitting up to watch, or head down nibbling
    const want = moving ? -Math.cos(this.hop) * 0.25 : this.watching ? -0.45 : 0.18 + Math.sin(performance.now() * 0.006 + this.home.x) * 0.03;
    this.body.rotation.x += (want - this.body.rotation.x) * (1 - Math.exp(-dt * 10));
  }
}
// a hare held in the arms (for carrying)
export function heldHare() { const m = new THREE.Mesh(hareGeometry(), furMat("hare")); m.castShadow = true; m.scale.setScalar(0.9); return m; }

/* ---------------- fish ---------------- */
export function fish(color = 0x9fb8b5) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(blob(0.035, 0.06, 0.16, v => { v.x *= 1 - Math.max(0, -v.z) * 2; }), new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.35 }));
  const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.14, 0, 0.07, -0.24, 0, -0.07, -0.24], 3)); tg.computeVertexNormals();
  const tail = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ color, roughness: 0.4, side: THREE.DoubleSide }));
  g.add(b, tail); g.userData.tail = tail; return g;
}

/* ---------------- places ---------------- */
// the animal pen: a round thorn fence with an opening, a stone-and-wood water trough
export function trough() {
  const M = mats(); const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 0.6), M.brick); box.position.y = 0.22; g.add(box);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.42), new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 1 })); inner.position.y = 0.43; g.add(inner);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.4), new THREE.MeshPhysicalMaterial({ color: 0x1d5a63, roughness: 0.05, clearcoat: 1 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.3; g.add(water);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o !== water; o.receiveShadow = true; } });
  return { group: g, set(level) { water.visible = level > 0; water.position.y = 0.3 + 0.13 * Math.min(1, level); } };
}
export function hutch() {
  const M = mats(); const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.9), M.pole); base.position.y = 0.3; g.add(base);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.06, 1.05), M.pole); roof.position.y = 0.95; roof.rotation.x = 0.12; g.add(roof);
  for (const [x, z] of [[-0.65, -0.4], [0.65, -0.4], [-0.65, 0.4], [0.65, 0.4]]) g.add(stick(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 0.97, z), 0.035, M.pole));
  for (let i = 0; i < 9; i++) { const x = -0.6 + i * 0.15; g.add(stick(new THREE.Vector3(x, 0.34, 0.42), new THREE.Vector3(x, 0.92, 0.42), 0.01, M.rope)); }
  const hay = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.8), M.straw); hay.position.y = 0.36; g.add(hay);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
// a plank jetty from the shore into the pond, pointing along +z
export function jetty(len = 4.5) {
  const M = mats(); const g = new THREE.Group(); const r = rng(13);
  for (let i = 0; i < Math.round(len / 0.22); i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.2 + (r() - 0.5) * 0.08, 0.06, 0.2), M.pole); p.position.set((r() - 0.5) * 0.04, 0, i * 0.22 + 0.1); p.rotation.y = (r() - 0.5) * 0.03; g.add(p); }
  for (const z of [0.3, len * 0.55, len - 0.15]) for (const x of [-0.55, 0.55]) g.add(stick(new THREE.Vector3(x, -1.6, z), new THREE.Vector3(x, 0.12, z), 0.05, M.pole));
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}

// trade goods strapped over a caravan camel's saddle: rolled cloth and two woven bags
export function packs(mount) {
  const M = mats(); const g = new THREE.Group(); g.position.copy(mount.seat); g.position.y -= 0.05;
  const cloth = [0x1f6d6a, 0xb3322a, 0xe9b85a];
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.0, 12), new THREE.MeshStandardMaterial({ color: cloth[Math.floor(Math.random() * 3)], roughness: 0.85 })); roll.rotation.z = Math.PI / 2; roll.position.y = 0.16; g.add(roll);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(blob(0.16, 0.24, 0.26), M.straw); b.position.set(s * 0.5, -0.3, 0); g.add(b); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  mount.body.add(g); return g;
}
// a dry thorn shrub to gather for the signal fire
export function thornBush(seed = 1) {
  const M = mats(); const g = new THREE.Group(); const r = rng(seed * 7 + 3);
  const dry = new THREE.MeshStandardMaterial({ color: 0x8a6a45, roughness: 1 });
  for (let i = 0; i < 9; i++) { const a = r() * TAU, l = 0.35 + r() * 0.35; g.add(stick(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * l * 0.7, 0.25 + r() * 0.4, Math.sin(a) * l * 0.7), 0.012 + r() * 0.01, i % 3 ? dry : M.pole)); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
// the signal pile on the hill: a cone of branches that grows with each bundle brought
export function signalPile(stages = 4) {
  const M = mats(); const g = new THREE.Group(); const r = rng(51); const layers = [];
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.25, 14), M.rock); base.position.y = 0.05; base.receiveShadow = true; g.add(base);
  for (let k = 0; k < stages; k++) {
    const L = new THREE.Group(); const n = 8 + k * 2;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.3, rr = 1.2 - k * 0.12; L.add(stick(new THREE.Vector3(Math.cos(a) * rr, 0.15, Math.sin(a) * rr), new THREE.Vector3(Math.cos(a) * 0.12, 0.8 + k * 0.35, Math.sin(a) * 0.12), 0.035, i % 2 ? M.pole : M.wood)); }
    L.traverse(o => { if (o.isMesh) o.castShadow = true; }); L.visible = false; g.add(L); layers.push(L);
  }
  return { group: g, set(n) { layers.forEach((l, i) => { l.visible = i < n; }); } };
}
