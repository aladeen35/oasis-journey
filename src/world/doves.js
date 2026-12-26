// «قرية الحمام» — the village on the Nile bank where the third tale «يا حمام يا دمام» happens.
// The same river and banks as the Sultan's town (see nile.js) but a village: mud houses, a dovecote, the great haraz
// tree where the doves gather, a cattle pen with seven humped Butana bulls, a berseem field, the healer's hut and
// the envious witch's house. Also the bulls, the doves and the crows, built and animated in code.
import * as THREE from "three";
import { her, mats, rng, stick, COLLIDERS, WALLS, wallRect, tukul, zariba, palms } from "./world.js";
import { nileHeight, house, shadeTree, fields, sagia, felucca, angareeb, zeerStand, zEdge, WATER_Y } from "./nile.js";

const TAU = Math.PI * 2;
export const DOVES = {
  spawn: new THREE.Vector3(0, 0, 17), aunt: new THREE.Vector3(9.2, 0, 6.6), tree: new THREE.Vector3(0, 0, -6), cote: new THREE.Vector3(-14, 0, 1),
  healer: new THREE.Vector3(-25, 0, 18), healerHut: new THREE.Vector3(-27.5, 0, 21), witch: new THREE.Vector3(23.6, 0, 19.4), witchHouse: new THREE.Vector3(25, 0, 23),
  pen: new THREE.Vector3(26, 0, -3), berseem: new THREE.Vector3(10, 0, -19.5), square: new THREE.Vector3(0, 0, 8), sagia: new THREE.Vector3(-16, 0, -31.5),
};
export const DOVES_BOUNDS = { x: 0, z: 6, r: 60 };
const H = (x, z) => nileHeight(x, z);

/* ---------------- props ---------------- */
// a dovecote (برج حمام): a tapering mud tower studded with clay pots for nests, perches of palm ribs, a white crown
export function dovecote() {
  const M = mats(), g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(1.8 - 0.75 * t + (i === 10 ? -0.2 : 0), t * 5.2)); }
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), M.mud); g.add(body);
  const pot = new THREE.CylinderGeometry(0.11, 0.13, 0.32, 10, 1, true); pot.rotateZ(Math.PI / 2); const potM = new THREE.MeshStandardMaterial({ color: 0xa65a34, roughness: 0.8, side: THREE.DoubleSide });
  const dark = new THREE.MeshBasicMaterial({ color: 0x120a06 });
  for (let row = 0; row < 7; row++) { const y = 1.2 + row * 0.55, r = 1.8 - 0.75 * (y / 5.2); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + row * 0.35; const p = new THREE.Mesh(pot, potM); p.position.set(Math.cos(a) * r, y, Math.sin(a) * r); p.rotation.y = -a; g.add(p); const h = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), dark); h.position.set(Math.cos(a) * (r + 0.165), y, Math.sin(a) * (r + 0.165)); h.rotation.y = Math.PI / 2 - a; g.add(h); } }
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.2, y = 2.2 + (k % 3) * 1.1, r = 1.8 - 0.75 * (y / 5.2); g.add(stick(new THREE.Vector3(Math.cos(a) * (r - 0.2), y, Math.sin(a) * (r - 0.2)), new THREE.Vector3(Math.cos(a) * (r + 0.6), y + 0.05, Math.sin(a) * (r + 0.6)), 0.025, M.pole)); }
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.9, 16), new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.9 })); crown.position.y = 5.6; g.add(crown);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return her(g, "dovecote");
}
// a bundle of fresh berseem (clover) carried on the head
export function berseemBundle() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x4f8a2e, roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), m); b.scale.set(1.3, 0.55, 0.9); b.position.y = 0.12; g.add(b);
  for (let i = 0; i < 10; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 4), m); l.position.set((Math.random() - 0.5) * 0.6, 0.2, (Math.random() - 0.5) * 0.4); l.rotation.set(Math.random(), 0, Math.random() - 0.5); g.add(l); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
// a white dove feather
export function feather() {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.05, 0.12, 0.012, 0.26); s.lineTo(-0.012, 0.26); s.quadraticCurveTo(-0.05, 0.12, 0, 0);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide, emissive: 0x333333 }));
  const g = new THREE.Group(); m.rotation.x = -Math.PI / 2 + 0.25; m.position.y = 0.03; g.add(m); return g;
}

/* ---------------- the whole region ---------------- */
export function buildDoves(scene, statics, { palmsQ = 50, lod = true, shadows = true } = {}) {
  const R = rng(37), D = DOVES;
  const put = (o, x, z, ry = 0, y = 0, parent = statics) => { o.position.set(x, H(x, z) + y, z); o.rotation.y = ry; parent.add(o); return o; };
  const out = { spots: D, ticks: [] };
  // the great haraz tree where the doves gather, and the dovecote
  put(shadeTree(71, { s: 1.55, neem: false }), D.tree.x, D.tree.z, 0.4); COLLIDERS.push({ x: D.tree.x, z: D.tree.z, r: 0.6 });
  put(dovecote(), D.cote.x, D.cote.z, 0); COLLIDERS.push({ x: D.cote.x, z: D.cote.z, r: 1.9 });
  // village houses round the little square; the aunt's house has a blue door
  const doors = [["#2f5d8a", "#F2C14E"], ["#1f7a5a", "#f6f2ea"], ["#b03a2e", "#F2C14E"], ["#e0b23a", "#2f5d8a"], ["#4a6fa5", "#ffffff"]];
  const hs = [[9.2, 10.4, Math.PI, 5.2, 4.2, "lime"], [-9.5, 10.6, Math.PI, 5.0, 4.0, "plaster"], [-16.5, 7, Math.PI / 2, 4.6, 4.0, "red"], [16.5, 6.5, -Math.PI / 2, 4.6, 4.0, "plaster"], [-4.5, 24, Math.PI, 5.4, 4.4, "lime"], [7, 25, Math.PI, 4.8, 4.0, "red"]];
  hs.forEach(([x, z, ry, w, d, m], i) => { put(house({ w, d, mat: m, door: doors[i % doors.length], seed: 40 + i }), x, z, ry, -0.04); wallRect(x, z, w, d, ry, 0.12); });
  // the envious witch's house: dark plaster, a purple door, odd gourds hanging by the door
  put(house({ w: 5, d: 4.2, mat: "red", door: ["#4a2a5e", "#9A7AB0"], seed: 77 }), D.witchHouse.x, D.witchHouse.z, Math.PI + 0.3, -0.04); wallRect(D.witchHouse.x, D.witchHouse.z, 5, 4.2, Math.PI + 0.3, 0.12);
  const gm = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.6 });
  for (let i = 0; i < 4; i++) { const gd = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), gm); gd.scale.set(1, 1.4, 1); put(gd, D.witchHouse.x - 2 + i * 0.35 - 0.6, D.witchHouse.z - 2.4, 0, 1.9 - (i % 2) * 0.2, scene); }
  // the healer's grass hut with herbs drying on a line
  put(tukul({ stage: 3, door: 0.7, r: 2.0, roofH: 2.6 }), D.healerHut.x, D.healerHut.z, 0, -0.1); COLLIDERS.push({ x: D.healerHut.x, z: D.healerHut.z, r: 2.4 });
  const herbs = new THREE.Group(); herbs.add(stick(new THREE.Vector3(-1.2, 1.8, 0), new THREE.Vector3(1.2, 1.8, 0), 0.01, mats().rope)); for (const x of [-1.3, 1.3]) herbs.add(stick(new THREE.Vector3(x, 0, 0), new THREE.Vector3(x, 1.85, 0), 0.04, mats().pole));
  for (let i = 0; i < 7; i++) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 5), new THREE.MeshStandardMaterial({ color: [0x6a7a3a, 0x8a6a3a, 0x5a6a4a][i % 3] })); h.position.set(-1 + i * 0.33, 1.62, 0); h.rotation.x = Math.PI; herbs.add(h); }
  put(herbs, D.healer.x + 1.5, D.healer.z - 0.8, 0.5);
  put(angareeb(), D.healer.x - 1.3, D.healer.z - 0.6, 0.9); wallRect(D.healer.x - 1.3, D.healer.z - 0.6, 1.95, 0.9, 0.9, 0.05); for (let k = 1; k <= 4; k++) WALLS.at(-k).h = 0.5;
  put(zeerStand(), 3.5, 11.8, 0); COLLIDERS.push({ x: 3.5, z: 11.8, r: 0.9 });
  // the cattle pen: a round thorn fence with a gap toward the village, a trough
  const gapA = Math.atan2(D.square.z - D.pen.z, D.square.x - D.pen.x);
  scene.add(zariba(D.pen.x, D.pen.z, 8, gapA + 0.35, gapA + TAU - 0.35, 51));
  // fields along the river, the berseem patch greener; palms on the bank; the sagia and a boat
  fields(scene, [[-44, -25, -2.5, -14], [2.5, -25, 44, -14]], 9, [[D.berseem, 2.5]]);
  const pp = []; for (let i = 0; i < 300 && pp.length < palmsQ; i++) { const x = -60 + R() * 120, z = zEdge(x) + 3 + R() * 6; if (Math.abs(x) < 4 || Math.hypot(x - D.sagia.x, z - D.sagia.z) < 5 || pp.some(p => Math.hypot(p.x - x, p.z - z) < 3)) continue; pp.push({ x, z, ry: R() * TAU, s: 0.85 + R() * 0.35 }); }
  for (let i = 0; i < 20; i++) { const x = -150 + R() * 300, z = zEdge(x) - 80 - R() * 12; pp.push({ x, z, ry: R() * TAU, s: 0.9 + R() * 0.3 }); }
  palms(scene, pp, { lod, shadows });
  const sg = sagia(); put(sg, D.sagia.x, D.sagia.z, 0, 0, scene); out.ticks.push(sg.userData.tick); COLLIDERS.push({ x: D.sagia.x, z: D.sagia.z, r: 1.6 });
  const boat = felucca(); boat.position.set(12, WATER_Y - 0.28, zEdge(12) - 6); boat.rotation.y = -0.4; scene.add(boat);
  // white feathers dropped about the village (the doves have been here)
  out.feathers = [];
  const fs = [[4, 14], [-6, 15], [12, 13.5], [-12, 4], [-18, 12], [14, -2], [-4, -1], [20, 12], [-20, 0], [6, 3]];
  fs.forEach(([x, z], i) => out.feathers.push({ id: "q" + i, obj: put(feather(), x, z, R() * TAU, 0, scene) }));
  return out;
}

/* ---------------- the bulls: humped Butana zebu with long curved horns and a dewlap ---------------- */
const BULL_COL = [0xe9e2d6, 0xb0562e, 0x6b3a22, 0xd8cdb8, 0x3a2a22, 0xc89a68, 0x8a4a2a];
const BEAD_COL = ["#1F6D6A", "#B03A2E", "#E9B85A", "#6B3F8C", "#2F5D8A", "#1f7a5a", "#C8501E"];
export class Bull {
  constructor(i) {
    const col = BULL_COL[i % BULL_COL.length], m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }), dark = new THREE.MeshStandardMaterial({ color: 0x1d1612, roughness: 0.6 }), horn = new THREE.MeshStandardMaterial({ color: 0xd9ccb0, roughness: 0.5 });
    const blob = (rx, ry, rz) => { const g = new THREE.SphereGeometry(1, 16, 12); g.scale(rx, ry, rz); return g; };
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    const torso = new THREE.Mesh(blob(0.42, 0.44, 0.95), m); torso.position.y = 1.05; this.body.add(torso);
    const hump = new THREE.Mesh(blob(0.24, 0.28, 0.28), m); hump.position.set(0, 1.48, 0.55); this.body.add(hump);
    const dew = new THREE.Mesh(blob(0.12, 0.3, 0.32), m); dew.position.set(0, 0.72, 0.82); this.body.add(dew);
    this.head = new THREE.Group(); this.head.position.set(0, 1.18, 1.05); this.body.add(this.head);
    const skull = new THREE.Mesh(blob(0.2, 0.22, 0.33), m); skull.position.z = 0.15; skull.rotation.x = 0.5; this.head.add(skull);
    const muz = new THREE.Mesh(blob(0.15, 0.12, 0.12), dark); muz.position.set(0, -0.15, 0.42); this.head.add(muz);
    for (const s of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.12, 0.16, 0), new THREE.Vector3(s * 0.42, 0.28, -0.05), new THREE.Vector3(s * 0.55, 0.62, 0.05), new THREE.Vector3(s * 0.45, 0.88, 0.12)]);
      const hg = new THREE.TubeGeometry(curve, 12, 0.045, 7); const hp = hg.attributes.position; // taper toward the tip
      this.head.add(new THREE.Mesh(hg, horn));
      const ear = new THREE.Mesh(blob(0.1, 0.04, 0.06), m); ear.position.set(s * 0.25, 0.04, 0.0); ear.rotation.z = s * 0.5; this.head.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), dark); eye.position.set(s * 0.16, 0.06, 0.22); this.head.add(eye);
      void hp;
    }
    // a necklace of coloured beads: each brother had his own colour
    const beads = new THREE.Group(); const bm = new THREE.MeshStandardMaterial({ color: new THREE.Color(BEAD_COL[i]), roughness: 0.3 });
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), bm); b.position.set(Math.cos(a) * 0.27, Math.sin(a) * 0.3, 0); beads.add(b); }
    beads.position.set(0, 1.05, 0.78); beads.rotation.x = -0.35; this.body.add(beads);
    const tail = stick(new THREE.Vector3(0, 1.3, -0.92), new THREE.Vector3(0, 0.55, -1.0), 0.03, m); this.body.add(tail);
    this.legs = [];
    for (const [x, z, front] of [[0.24, 0.62, 1], [-0.24, 0.62, 1], [0.24, -0.66, 0], [-0.24, -0.66, 0]]) {
      const hip = new THREE.Group(); hip.position.set(x, 0.86, z); const g = new THREE.CylinderGeometry(0.07, 0.11, 0.86, 8); g.translate(0, -0.43, 0); hip.add(new THREE.Mesh(g, m)); const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.08, 8), dark); hoof.position.y = -0.86; hip.add(hoof); this.body.add(hip); this.legs.push({ hip, front, side: x > 0 ? 1 : -1 });
    }
    this.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    this.ph = Math.random() * TAU; this.t = Math.random() * 9; this.sp = 0; this.color = BEAD_COL[i];
  }
  update(dt, speed) {
    this.t += dt; this.sp += (speed - this.sp) * (1 - Math.exp(-dt * 5)); const k = Math.min(1, this.sp / 1.2);
    this.ph += dt * this.sp / 1.6 * TAU;
    for (const l of this.legs) { const off = (l.front ? 0 : Math.PI * 0.5) + (l.side > 0 ? 0 : Math.PI); l.hip.rotation.x = -Math.sin(this.ph + off) * 0.4 * k; }
    this.body.position.y = Math.abs(Math.sin(this.ph)) * 0.03 * k;
    // grazing when standing: the head goes down and comes up to chew
    const graze = (1 - k) * Math.max(0, Math.sin(this.t * 0.4)); this.head.rotation.x = graze * 0.9; this.head.rotation.y = (1 - k) * 0.2 * Math.sin(this.t * 0.7);
  }
}

/* ---------------- doves and crows ---------------- */
export class Bird {
  constructor({ crow = false, white = false, ring = false } = {}) {
    const col = crow ? 0x1a1a1e : white ? 0xfbfbf8 : 0x9aa0a8, m = new THREE.MeshStandardMaterial({ color: col, roughness: crow ? 0.35 : 0.8, metalness: crow ? 0.2 : 0 });
    const s = crow ? 1.5 : 1; this.root = new THREE.Group(); this.body = new THREE.Group(); this.body.scale.setScalar(s); this.root.add(this.body);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), m); b.scale.set(0.8, 0.75, 1.4); this.body.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), m); h.position.set(0, 0.06, 0.1); this.body.add(h);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.035, 5), new THREE.MeshStandardMaterial({ color: crow ? 0x111111 : 0xd88a7a })); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.055, 0.155); this.body.add(beak);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 4), m); tail.rotation.x = -Math.PI / 2 - 0.2; tail.position.set(0, 0.01, -0.14); tail.scale.set(1.5, 1, 0.3); this.body.add(tail);
    if (ring) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 6, 12), new THREE.MeshStandardMaterial({ color: 0xd9b04a, metalness: 0.8, roughness: 0.3 })); r.position.set(0, -0.06, 0.02); r.rotation.x = Math.PI / 2; this.body.add(r); }
    const wg = new THREE.PlaneGeometry(0.2, 0.09); wg.translate(0.1, 0, 0); this.wings = [];
    for (const sd of [-1, 1]) { const w = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, side: THREE.DoubleSide })); w.scale.x = sd; w.rotation.x = -Math.PI / 2; w.position.set(sd * 0.04, 0.03, 0); this.body.add(w); this.wings.push(w); }
    this.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    this.t = Math.random() * 10; this.flying = false; this.pos = new THREE.Vector3(); this.yaw = 0; this.crow = crow;
  }
  // flap while flying, fold and bob while perched
  update(dt) {
    this.t += dt;
    const f = this.flying ? Math.sin(this.t * (this.crow ? 14 : 22)) * 1.0 : 0.05 * Math.sin(this.t * 2);
    this.wings[0].rotation.z = f; this.wings[1].rotation.z = -f;
    this.wings.forEach(w => { w.scale.y = this.flying ? 1 : 0.55; });
    this.body.rotation.x = this.flying ? 0 : 0.06 * Math.sin(this.t * 3) - (this.peck ? 0.5 * Math.max(0, Math.sin(this.t * 6)) : 0);
    this.root.position.copy(this.pos); this.root.rotation.y = this.yaw;
  }
}
