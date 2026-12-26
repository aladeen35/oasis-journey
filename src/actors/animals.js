// Animals built from shaped primitives (no third-party models): a dromedary camel and a donkey that walk with
// real gaits and can be ridden, desert hares that hop and flee, fish for the pond. Also their furniture:
// animal pen, water trough, hare hutch, fishing jetty.
import * as THREE from "three";
import { mergeGeometries } from "three/addons";
import { mats, rng, groundAt, stick } from "../world/world.js";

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
// a two-segment leg: hip pivot at the top, knee pivot between, hoof at the bottom
function leg(upper, lower, r0, r1, r2, mat, hoofMat, pad = false) {
  const hip = new THREE.Group(), knee = new THREE.Group();
  const ug = new THREE.CylinderGeometry(r1, r0, upper, 10); ug.translate(0, -upper / 2, 0);
  const lg = new THREE.CylinderGeometry(r2, r1 * 0.9, lower, 10); lg.translate(0, -lower / 2, 0);
  const u = new THREE.Mesh(ug, mat), l = new THREE.Mesh(lg, mat);
  const joint = new THREE.Mesh(new THREE.SphereGeometry(r1 * 1.08, 10, 8), mat);
  knee.position.y = -upper; hip.add(u, knee); knee.add(joint, l);
  const hoof = new THREE.Mesh(pad ? new THREE.CylinderGeometry(r2 * 1.9, r2 * 2.1, 0.06, 12) : new THREE.CylinderGeometry(r2 * 1.1, r2 * 1.35, 0.09, 10), hoofMat);
  hoof.position.y = -lower - (pad ? 0.0 : 0.02); knee.add(hoof);
  for (const m of [u, l, joint, hoof]) m.castShadow = true;
  return { hip, knee, len: upper + lower };
}
function earPair(group, at, size, spread, tilt, mat) {
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(blob(size * 0.3, size, size * 0.12, null, 10, 8), mat);
    e.position.set(at.x + s * spread, at.y, at.z); e.rotation.set(-0.3, 0, s * tilt); e.castShadow = true; group.add(e);
  }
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
    const M = furMat("camel"), B = this.body, H = 1.32; // shoulder height
    this.seat = new THREE.Vector3(0, 2.18, -0.05); this.stride = 2.1; this.speedK = 1.75; this.radius = 0.85; this.pace = true;
    const torso = new THREE.Mesh(blob(0.42, 0.42, 0.88, v => { v.y += 0.06 * Math.cos(v.z * 2.2) - (v.y < 0 ? 0.08 * (1 - Math.abs(v.z)) : 0); }), M); torso.position.set(0, H + 0.2, -0.05);
    const hump = new THREE.Mesh(blob(0.34, 0.42, 0.5, v => { v.y *= v.y > 0 ? 1 : 0.4; }), M); hump.position.set(0, H + 0.52, -0.08);
    B.add(torso, hump);
    // neck: a curved tube that dips and rises to the head
    this.neck = new THREE.Group(); this.neck.position.set(0, H + 0.32, 0.7); B.add(this.neck);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.12, 0.38), new THREE.Vector3(0, 0.25, 0.75), new THREE.Vector3(0, 0.72, 0.9)]);
    const ng = new THREE.TubeGeometry(curve, 24, 1, 12); const np = ng.attributes.position, nv = new THREE.Vector3();
    // taper: thick at the chest, slim under the head (tube radius 1 is scaled by distance along the curve)
    const pts = curve.getSpacedPoints(24);
    for (let i = 0; i < np.count; i++) { nv.fromBufferAttribute(np, i); let best = 0, bd = 1e9; pts.forEach((q, k) => { const d = q.distanceToSquared(nv); if (d < bd) { bd = d; best = k; } }); const c = pts[best], k = best / 24, r = 0.21 - 0.12 * k; nv.sub(c).multiplyScalar(r).add(c); np.setXYZ(i, nv.x, nv.y, nv.z); }
    ng.computeVertexNormals(); const neck = new THREE.Mesh(ng, M); this.neck.add(neck);
    this.head = new THREE.Group(); this.head.position.set(0, 0.74, 0.92); this.neck.add(this.head);
    const skull = new THREE.Mesh(blob(0.12, 0.12, 0.2, v => { if (v.z > 0) { v.y *= 0.85; v.x *= 0.85; } }), M); skull.position.z = 0.06;
    const muzzle = new THREE.Mesh(blob(0.085, 0.08, 0.12), M); muzzle.position.set(0, -0.05, 0.27);
    const lip = new THREE.Mesh(blob(0.07, 0.03, 0.07), dark()); lip.position.set(0, -0.11, 0.3);
    this.head.add(skull, muzzle, lip);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), eyeM()); e.position.set(s * 0.1, 0.04, 0.12); this.head.add(e); }
    earPair(this.head, new THREE.Vector3(0, 0.12, -0.05), 0.07, 0.07, 0.6, M);
    // legs: long and slim, broad padded feet; front pair under the chest, hind pair under the rump
    const L = [[0.2, 0.55, true], [-0.2, 0.55, true], [0.2, -0.62, false], [-0.2, -0.62, false]];
    for (const [x, z, front] of L) {
      const l = leg(0.66, 0.66, 0.12, 0.075, 0.05, M, dark(), true); l.hip.position.set(x, H, z); B.add(l.hip);
      const thigh = new THREE.Mesh(blob(0.15, 0.3, 0.2), M); thigh.position.set(x * 0.85, H + 0.05, z * 0.97); B.add(thigh);
      this.legs.push({ ...l, front, side: x > 0 ? 1 : -1 });
    }
    const tail = stick(new THREE.Vector3(0, H + 0.25, -0.9), new THREE.Vector3(0, H - 0.25, -1.0), 0.025, M); B.add(tail);
    this._saddle(saddleCol, new THREE.Vector3(0, H + 0.86, -0.08), 0.44);
  }
  _donkey(saddleCol) {
    const M = furMat("donkey"), B = this.body, H = 0.74;
    this.seat = new THREE.Vector3(0, 1.18, -0.08); this.stride = 1.25; this.speedK = 1.4; this.radius = 0.6; this.pace = false;
    const torso = new THREE.Mesh(blob(0.27, 0.3, 0.6, v => { v.y -= v.y < 0 ? 0.04 : 0; }), M); torso.position.set(0, H + 0.2, 0);
    const belly = new THREE.Mesh(blob(0.22, 0.12, 0.42), new THREE.MeshStandardMaterial({ color: 0xd9d4cc, roughness: 0.9 })); belly.position.set(0, H + 0.0, 0);
    B.add(torso, belly);
    this.neck = new THREE.Group(); this.neck.position.set(0, H + 0.33, 0.45); B.add(this.neck);
    const ng = new THREE.CylinderGeometry(0.1, 0.17, 0.55, 12); ng.translate(0, 0.27, 0); const neck = new THREE.Mesh(ng, M); neck.rotation.x = 0.7; this.neck.add(neck);
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.5), dark()); mane.position.set(0, 0.32, -0.02); mane.rotation.x = 0.7 - Math.PI / 2 + 0.95; this.neck.add(mane);
    this.head = new THREE.Group(); this.head.position.set(0, 0.42, 0.34); this.neck.add(this.head);
    const skull = new THREE.Mesh(blob(0.1, 0.11, 0.2, v => { if (v.z > 0) v.y *= 0.8; }), M); skull.rotation.x = 0.5;
    const muzzle = new THREE.Mesh(blob(0.075, 0.07, 0.08), new THREE.MeshStandardMaterial({ color: 0xe4ded6, roughness: 0.8 })); muzzle.position.set(0, -0.12, 0.16);
    this.head.add(skull, muzzle);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), eyeM()); e.position.set(s * 0.085, 0.04, 0.05); this.head.add(e); }
    earPair(this.head, new THREE.Vector3(0, 0.2, -0.08), 0.15, 0.06, 0.25, M); // long ears
    const L = [[0.13, 0.38, true], [-0.13, 0.38, true], [0.13, -0.4, false], [-0.13, -0.4, false]];
    for (const [x, z, front] of L) { const l = leg(0.36, 0.36, 0.08, 0.05, 0.035, M, dark()); l.hip.position.set(x, H, z); B.add(l.hip); this.legs.push({ ...l, front, side: x > 0 ? 1 : -1 }); }
    const tail = stick(new THREE.Vector3(0, H + 0.3, -0.58), new THREE.Vector3(0, H - 0.15, -0.68), 0.018, M); B.add(tail);
    this._saddle(saddleCol, new THREE.Vector3(0, H + 0.47, -0.05), 0.3);
  }
  // a woven saddle blanket with a wooden frame and tassels
  _saddle(col, at, w) {
    const M = mats(); const g = new THREE.Group(); g.position.copy(at);
    const cloth = new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, side: THREE.DoubleSide });
    // a half-tube along the body, draped over the back (its arc is centred on the top)
    const drape = (r, len) => { const g = new THREE.CylinderGeometry(r, r, len, 20, 1, true, Math.PI - 1.25, 2.5); g.rotateX(Math.PI / 2); g.translate(0, -w * 0.55, 0); return g; };
    const blanket = new THREE.Mesh(drape(w * 1.05, w * 1.7), cloth);
    const stripe = new THREE.Mesh(drape(w * 1.07, w * 0.18), new THREE.MeshStandardMaterial({ color: 0xe9b85a, roughness: 0.7, side: THREE.DoubleSide }));
    g.add(blanket, stripe);
    [-1, 1].forEach(s => { const p = stick(new THREE.Vector3(-w * 0.6, 0, s * w * 0.55), new THREE.Vector3(w * 0.6, 0, s * w * 0.55), 0.03, M.pole); g.add(p); const h = stick(new THREE.Vector3(0, 0, s * w * 0.55), new THREE.Vector3(0, 0.14, s * w * 0.62), 0.025, M.pole); g.add(h); });
    for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.12, 6), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xe9b85a : 0x1f6d6a, roughness: 0.8 })); const a = -1.1 + i * 0.44; t.position.set(Math.sin(a) * w * 1.1, -w * 0.55 - Math.cos(a) * w * 1.1 - 0.05, w * 0.8 * (i % 2 ? 1 : -1)); t.rotation.x = Math.PI; g.add(t); }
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
