// «المرعى» — the acacia savanna of the fourth tale «محمد اليتيم»: Mohammed's village of grass huts, the stingy
// merchant's compound with its sheep pen and great water jars, a well with a trough, and the open pasture to the
// north with acacias, thorn bushes, a rocky hill and the hunter's net. Also the sheep, the gazelles, the dog and the ants.
import * as THREE from "three";
import { mergeGeometries } from "three/addons";
import { mats, rng, stick, fbm, sstepX as sstep, COLLIDERS, WALLS, wallRect, tukul, zariba } from "./world.js";
import { house, acacia, zeerStand, angareeb } from "./nile.js";
import { boulder, bush, smallWell } from "./wild.js";
import { trough } from "../actors/animals.js";

const TAU = Math.PI * 2;
export const SAV = {
  spawn: new THREE.Vector3(0, 0, 30), grandma: new THREE.Vector3(5.2, 0, 33.4), hut: new THREE.Vector3(8, 0, 37),
  merchant: new THREE.Vector3(-15.5, 0, 13.6), house: new THREE.Vector3(-18, 0, 18), jars: new THREE.Vector3(-12.6, 0, 15.6), pen: new THREE.Vector3(-27, 0, 4),
  well: new THREE.Vector3(11, 0, 9), dog: new THREE.Vector3(13.2, 0, 11), donkey: new THREE.Vector3(21, 0, -3),
  nestTree: new THREE.Vector3(-6, 0, -8), chick: new THREE.Vector3(-5, 0, -6.6), anthill: new THREE.Vector3(-10, 0, 5.5), seeds: new THREE.Vector3(-12.8, 0, 9.2),
  pasture: new THREE.Vector3(3, 0, -17), lost: [new THREE.Vector3(-26, 0, -27), new THREE.Vector3(36, 0, -15), new THREE.Vector3(-39, 0, -4)],
  net: new THREE.Vector3(15, 0, -30), mother: new THREE.Vector3(32, 0, -42), hill: new THREE.Vector3(-30, 0, -36), square: new THREE.Vector3(0, 0, 22),
};
export const SAV_BOUNDS = { x: 0, z: 2, r: 60 };
// a gentle rolling plain, a rocky hill to the north-west, a dry hollow (khor) east of the pasture
export function savHeight(x, z) {
  let h = 0.3 + fbm(x * 0.025, z * 0.025, 3) * 1.4 + fbm(x * 0.09, z * 0.09, 2) * 0.25;
  h += 7 * Math.exp(-((x - SAV.hill.x) ** 2 + (z - SAV.hill.z) ** 2) / 260);
  h -= 0.9 * Math.exp(-((x - 30) ** 2 + (z + 12) ** 2) / 120);
  for (const [p, r] of [[SAV.square, 16], [SAV.house, 10], [SAV.pen, 9], [SAV.well, 5]]) { const k = 1 - sstep(r, r + 8, Math.hypot(x - p.x, z - p.z)); h = h * (1 - k) + 0.35 * k; }
  const d = Math.hypot(x - SAV_BOUNDS.x, z - SAV_BOUNDS.z); h += (Math.pow(1 - Math.abs(fbm(x * 0.012 + 3, z * 0.012, 3)), 2) * 9 + 1) * sstep(58, 100, d);
  return h;
}
export const savWet = (x, z) => 6 + Math.hypot(x - 30, z + 12) * 0.2;
// earth in the village and the merchant's yard and on the paths; grass-and-sand elsewhere
export function savDirt(x, z, f) {
  let e = Math.max(1 - sstep(10, 16, Math.hypot(x - SAV.square.x, z - SAV.square.z)), 1 - sstep(7, 12, Math.hypot(x - SAV.house.x, z - SAV.house.z)), 1 - sstep(6, 10, Math.hypot(x - SAV.pen.x, z - SAV.pen.z)), 1 - sstep(4, 7, Math.hypot(x - SAV.well.x, z - SAV.well.z)));
  e = Math.max(e, (1 - sstep(1.2, 2.4, Math.abs(x - 0.5 * Math.sin(z * 0.1)))) * (z > -12 ? 0.7 : 0));
  return Math.max(0, Math.min(1, e + 0.35 + f(x * 0.06, z * 0.06, 2) * 0.35));
}

/* ---------------- props ---------------- */
// a hunter's net strung between two stakes, a little gazelle caught in it
export function hunterNet() {
  const M = mats(), g = new THREE.Group();
  for (const x of [-0.9, 0.9]) g.add(stick(new THREE.Vector3(x, -0.1, 0), new THREE.Vector3(x, 0.95, 0), 0.04, M.pole));
  const c = document.createElement("canvas"); c.width = c.height = 64; const x2 = c.getContext("2d"); x2.strokeStyle = "#c8b088"; x2.lineWidth = 2; for (let i = 0; i <= 64; i += 8) { x2.beginPath(); x2.moveTo(i, 0); x2.lineTo(i, 64); x2.stroke(); x2.beginPath(); x2.moveTo(0, i); x2.lineTo(64, i); x2.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
  const net = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.0, 8, 4), new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.3, transparent: true, side: THREE.DoubleSide, roughness: 1 }));
  const p = net.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 0.95) / 1.9 * Math.PI) * 0.25 * (0.5 - p.getY(i) / 1));
  net.position.y = 0.45; g.add(net); g.userData.net = net;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
// the anthill: a low cone of red earth with a dark hole
export function anthill() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xa0603a, roughness: 1 });
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.45, 16), m); c.position.y = 0.2; g.add(c);
  const h = new THREE.Mesh(new THREE.CircleGeometry(0.06, 10), new THREE.MeshBasicMaterial({ color: 0x120a06 })); h.rotation.x = -Math.PI / 2 + 0.6; h.position.set(0, 0.38, 0.05); g.add(h);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
// the spilled sesame mixed with sand, and the merchant's sack that the ants fill
export function sesameSpill() {
  const g = new THREE.Group(); const sand = new THREE.MeshStandardMaterial({ color: 0xd8b880, roughness: 1 }), ses = new THREE.MeshStandardMaterial({ color: 0xf2e6c4, roughness: 0.8 });
  const heap = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 8, 0, TAU, 0, Math.PI / 2), sand); heap.scale.y = 0.35; g.add(heap); g.userData.heap = heap;
  const seeds = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 4, 3), ses, 160); const m = new THREE.Matrix4(), r = rng(2);
  for (let i = 0; i < 160; i++) { const a = r() * TAU, d = r() * 0.55; m.makeTranslation(Math.cos(a) * d, 0.02 + (0.6 - d) * 0.3 * r(), Math.sin(a) * d); seeds.setMatrixAt(i, m); } g.add(seeds); g.userData.seeds = seeds;
  const sack = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.7, 14), new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 1 })); sack.position.set(1.2, 0.35, 0.2); g.add(sack);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 14), ses); fill.position.set(1.2, 0.05, 0.2); g.add(fill); g.userData.fill = fill;
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}

/* ---------------- the region ---------------- */
export function buildSavanna(scene, statics, { shadows = true } = {}) {
  const R = rng(19), S = SAV, H = savHeight;
  const put = (o, x, z, ry = 0, y = 0, parent = statics) => { o.position.set(x, H(x, z) + y, z); o.rotation.y = ry; parent.add(o); return o; };
  const out = { spots: S, ticks: [] };
  // Mohammed's village: grandmother's hut and her neighbours', an angareeb outside
  [[S.hut.x, S.hut.z, -2.6], [-7, 38, 2.2], [-12, 30, 1.6], [14, 28, -1.9], [0, 44, 3.1]].forEach(([x, z, d]) => { put(tukul({ stage: 3, door: d, r: 2.0, roofH: 2.6 }), x, z, 0, -0.1); COLLIDERS.push({ x, z, r: 2.4 }); });
  put(angareeb(), S.grandma.x + 1.6, S.grandma.z + 0.8, 0.4); wallRect(S.grandma.x + 1.6, S.grandma.z + 0.8, 1.95, 0.9, 0.4, 0.05); for (let k = 1; k <= 4; k++) WALLS.at(-k).h = 0.5;
  // the merchant's compound: a big mud house, three great jars (أزيار) on a stand, a sheep pen of thorns
  put(house({ w: 7, d: 5, mat: "lime", door: ["#7a3a1e", "#E9B85A"], seed: 61, crenel: true, h: 3.4 }), S.house.x, S.house.z, Math.PI * 0.9, -0.04); wallRect(S.house.x, S.house.z, 7, 5, Math.PI * 0.9, 0.12);
  out.jars = []; for (let i = 0; i < 3; i++) { const z = zeerStand(); z.scale.setScalar(1.2); put(z, S.jars.x + i * 2.4, S.jars.z, -0.3); COLLIDERS.push({ x: S.jars.x + i * 2.4, z: S.jars.z, r: 1.1 }); out.jars.push(new THREE.Vector3(S.jars.x + i * 2.4, 0, S.jars.z)); }
  const gapA = Math.atan2(S.square.z - S.pen.z, S.square.x - S.pen.x); scene.add(zariba(S.pen.x, S.pen.z, 6.5, gapA + 0.4, gapA + TAU - 0.4, 71));
  // the well and its trough, a dry bowl for the dog
  put(smallWell(), S.well.x, S.well.z, 0.3); COLLIDERS.push({ x: S.well.x, z: S.well.z, r: 1.2 });
  const tr = trough(); put(tr.group, S.well.x - 2.6, S.well.z + 0.6, 1.4, -0.02); COLLIDERS.push({ x: S.well.x - 2.6, z: S.well.z + 0.6, r: 0.95 }); out.trough = tr; tr.set(0.2);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.12, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a4a2a, roughness: 0.8, side: THREE.DoubleSide })); put(bowl, S.dog.x - 0.8, S.dog.z + 0.3, 0, 0.06, scene);
  const bw = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), new THREE.MeshPhysicalMaterial({ color: 0x1d5a63, roughness: 0.05, clearcoat: 1 })); bw.rotation.x = -Math.PI / 2; put(bw, S.dog.x - 0.8, S.dog.z + 0.3, 0, 0.09, scene); bw.visible = false; out.bowlWater = bw;
  // the ants' hill and the sesame spilled in the merchant's yard
  put(anthill(), S.anthill.x, S.anthill.z, 0); COLLIDERS.push({ x: S.anthill.x, z: S.anthill.z, r: 0.5 });
  out.spill = put(sesameSpill(), S.seeds.x, S.seeds.z, 0.3, 0, scene);
  // the pasture: acacias (the sparrows' nest in one), thorn bushes, the rocky hill, the hunter's net
  put(acacia(77, { s: 1.25 }), S.nestTree.x, S.nestTree.z, 0.5); COLLIDERS.push({ x: S.nestTree.x, z: S.nestTree.z, r: 0.4 });
  const nest = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.07, 6, 14), mats().straw); nest.rotation.x = Math.PI / 2; put(nest, S.nestTree.x + 0.6, S.nestTree.z + 0.3, 0, 2.6, scene); out.nest = nest;
  for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 14 + R() * 42, x = Math.cos(a) * d, z = -4 + Math.sin(a) * d * 0.9; if (z > 18 || Math.hypot(x - S.net.x, z - S.net.z) < 6 || Math.hypot(x - S.nestTree.x, z - S.nestTree.z) < 6 || Math.hypot(x - S.donkey.x, z - S.donkey.z) < 5) continue; put(acacia(300 + i, { s: 0.8 + R() * 0.6 }), x, z, R() * TAU); if (Math.hypot(x, z - SAV_BOUNDS.z) < SAV_BOUNDS.r) COLLIDERS.push({ x, z, r: 0.3 }); }
  for (let i = 0; i < 40; i++) { const a = R() * TAU, d = 10 + R() * 48, x = Math.cos(a) * d, z = -6 + Math.sin(a) * d; if (z > 16 && Math.abs(x) < 20) continue; put(bush(400 + i, 0.6 + R() * 0.6), x, z, R() * TAU); }
  for (let i = 0; i < 30; i++) { const a = R() * TAU, d = R() * 11, x = S.hill.x + Math.cos(a) * d, z = S.hill.z + Math.sin(a) * d; const b = boulder(500 + i, 0.6 + R() * 1.4); put(b, x, z, 0, 0.1); COLLIDERS.push({ x, z, r: b.scale.x * 0.9 }); }
  out.net = put(hunterNet(), S.net.x, S.net.z, 0.4, 0, scene); COLLIDERS.push({ x: S.net.x, z: S.net.z - 0.6, r: 0.6 });
  // a long grass sea for the pasture
  return out;
}

/* ---------------- creatures ---------------- */
const blob = (rx, ry, rz) => { const g = new THREE.SphereGeometry(1, 14, 10); g.scale(rx, ry, rz); return g; };
function woolTex() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#efe6d2"; g.fillRect(0, 0, 128, 128); const r = rng(5);
  for (let i = 0; i < 420; i++) { g.strokeStyle = r() < 0.5 ? "rgba(180,165,135,.5)" : "rgba(255,255,250,.6)"; g.lineWidth = 1.5; g.beginPath(); g.arc(r() * 128, r() * 128, 2 + r() * 3, 0, 5); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t;
}
let WOOL = null;
// a desert sheep: woolly cream body, black head and legs (like the Sudanese desert breeds), drooping ears
export class Sheep {
  constructor(seed, s = 1) {
    WOOL = WOOL || new THREE.MeshStandardMaterial({ map: woolTex(), roughness: 1 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1e1814, roughness: 0.7 });
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.body.scale.setScalar(s); this.root.add(this.body);
    const b = new THREE.Mesh(blob(0.3, 0.28, 0.45), WOOL); b.position.y = 0.62; this.body.add(b);
    this.head = new THREE.Group(); this.head.position.set(0, 0.74, 0.44); this.body.add(this.head);
    const hd = new THREE.Mesh(blob(0.1, 0.12, 0.17), dark); hd.position.z = 0.08; hd.rotation.x = 0.5; this.head.add(hd);
    for (const sd of [-1, 1]) { const e = new THREE.Mesh(blob(0.08, 0.03, 0.04), dark); e.position.set(sd * 0.1, 0.02, 0); e.rotation.z = sd * -0.6; this.head.add(e); }
    this.legs = []; for (const [x, z] of [[0.13, 0.25], [-0.13, 0.25], [0.13, -0.25], [-0.13, -0.25]]) { const hip = new THREE.Group(); hip.position.set(x, 0.45, z); const g = new THREE.CylinderGeometry(0.03, 0.035, 0.45, 6); g.translate(0, -0.225, 0); hip.add(new THREE.Mesh(g, dark)); this.body.add(hip); this.legs.push(hip); }
    this.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    this.ph = seed; this.t = seed; this.sp = 0;
  }
  update(dt, speed) {
    this.t += dt; this.sp += (speed - this.sp) * (1 - Math.exp(-dt * 6)); this.ph += dt * this.sp * 5;
    this.legs.forEach((l, i) => { l.rotation.x = Math.sin(this.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 * Math.min(1, this.sp); });
    this.head.rotation.x = this.sp < 0.2 ? 0.6 + 0.2 * Math.sin(this.t * 1.3) : 0; // grazing
  }
}
// a dorcas gazelle: slender, sandy back, white belly, a dark stripe on the flank, lyre horns; the mother is white
export class Gazelle {
  constructor({ white = false, fawn = false } = {}) {
    const coat = new THREE.MeshStandardMaterial({ color: white ? 0xf6f2ea : 0xc89a5e, roughness: 0.85, emissive: white ? 0x403828 : 0 }), belly = new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.6 });
    const s = fawn ? 0.55 : white ? 1.15 : 1; this.root = new THREE.Group(); this.body = new THREE.Group(); this.body.scale.setScalar(s); this.root.add(this.body);
    const t = new THREE.Mesh(blob(0.17, 0.2, 0.42), coat); t.position.y = 0.72; this.body.add(t);
    const bl = new THREE.Mesh(blob(0.15, 0.1, 0.36), belly); bl.position.y = 0.62; this.body.add(bl);
    if (!white) for (const sd of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.05, 0.5), dark); st.position.set(sd * 0.16, 0.68, 0); this.body.add(st); }
    this.neck = new THREE.Group(); this.neck.position.set(0, 0.82, 0.36); this.body.add(this.neck);
    const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.4, 8), coat); nk.position.y = 0.17; nk.rotation.x = 0.35; this.neck.add(nk);
    const hd = new THREE.Mesh(blob(0.07, 0.07, 0.14), coat); hd.position.set(0, 0.38, 0.1); hd.rotation.x = 0.6; this.neck.add(hd);
    for (const sd of [-1, 1]) {
      const ear = new THREE.Mesh(blob(0.025, 0.08, 0.04), coat); ear.position.set(sd * 0.06, 0.46, 0.04); ear.rotation.z = sd * -0.5; this.neck.add(ear);
      if (!fawn) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(sd * 0.03, 0.44, 0.06), new THREE.Vector3(sd * 0.06, 0.6, 0.0), new THREE.Vector3(sd * 0.05, 0.72, 0.04)]); this.neck.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.012, 5), dark)); }
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), dark); eye.position.set(sd * 0.055, 0.4, 0.16); this.neck.add(eye);
    }
    this.legs = []; for (const [x, z] of [[0.09, 0.28], [-0.09, 0.28], [0.09, -0.3], [-0.09, -0.3]]) { const hip = new THREE.Group(); hip.position.set(x, 0.62, z); const g = new THREE.CylinderGeometry(0.018, 0.026, 0.62, 6); g.translate(0, -0.31, 0); hip.add(new THREE.Mesh(g, coat)); this.body.add(hip); this.legs.push(hip); }
    this.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    this.ph = 0; this.t = Math.random() * 9; this.sp = 0; this.struggle = 0;
  }
  update(dt, speed) {
    this.t += dt; this.sp += (speed - this.sp) * (1 - Math.exp(-dt * 6)); const k = Math.min(1, this.sp / 2);
    this.ph += dt * this.sp * 3.4; const bound = this.sp > 2.5;
    this.legs.forEach((l, i) => { l.rotation.x = bound ? (i < 2 ? -1 : 1) * Math.max(0, Math.sin(this.ph)) * 0.8 : Math.sin(this.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 * k; });
    this.body.position.y = bound ? Math.abs(Math.sin(this.ph)) * 0.25 : 0;
    this.neck.rotation.x = this.sp < 0.2 ? 0.15 * Math.sin(this.t * 0.8) : 0.25;
    if (this.struggle > 0) { this.body.rotation.z = Math.sin(this.t * 18) * 0.12 * this.struggle; this.neck.rotation.y = Math.sin(this.t * 9) * 0.4 * this.struggle; } else { this.body.rotation.z = 0; this.neck.rotation.y = 0; }
  }
}
// a lean saluki-like dog: lies panting until given water, then stands and wags
export class Dog {
  constructor() {
    const coat = new THREE.MeshStandardMaterial({ color: 0xc9a06a, roughness: 0.85 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a1c12 });
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    const t = new THREE.Mesh(blob(0.13, 0.14, 0.38), coat); t.position.y = 0.5; this.body.add(t);
    this.head = new THREE.Group(); this.head.position.set(0, 0.66, 0.38); this.body.add(this.head);
    const hd = new THREE.Mesh(blob(0.07, 0.08, 0.16), coat); hd.position.z = 0.06; this.head.add(hd);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), dark); nose.position.set(0, -0.01, 0.22); this.head.add(nose);
    for (const sd of [-1, 1]) { const ear = new THREE.Mesh(blob(0.03, 0.08, 0.04), coat); ear.position.set(sd * 0.07, 0.0, -0.02); ear.rotation.z = sd * 0.2; this.head.add(ear); }
    this.tongue = new THREE.Mesh(blob(0.025, 0.008, 0.05), new THREE.MeshStandardMaterial({ color: 0xd86a6a })); this.tongue.position.set(0, -0.06, 0.18); this.head.add(this.tongue);
    this.tail = new THREE.Group(); this.tail.position.set(0, 0.55, -0.36); this.body.add(this.tail); const tg = new THREE.CylinderGeometry(0.012, 0.02, 0.35, 5); tg.translate(0, -0.17, 0); const tl = new THREE.Mesh(tg, coat); tl.rotation.x = -2.4; this.tail.add(tl);
    this.legs = []; for (const [x, z] of [[0.07, 0.25], [-0.07, 0.25], [0.07, -0.25], [-0.07, -0.25]]) { const hip = new THREE.Group(); hip.position.set(x, 0.42, z); const g = new THREE.CylinderGeometry(0.018, 0.022, 0.42, 6); g.translate(0, -0.21, 0); hip.add(new THREE.Mesh(g, coat)); this.body.add(hip); this.legs.push(hip); }
    this.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    this.t = 0; this.ph = 0; this.sp = 0; this.lying = true;
  }
  update(dt, speed) {
    this.t += dt; this.sp += (speed - this.sp) * (1 - Math.exp(-dt * 6)); this.ph += dt * this.sp * 6;
    const lie = this.lying && this.sp < 0.1;
    this.body.position.y += ((lie ? -0.3 : 0) - this.body.position.y) * (1 - Math.exp(-dt * 6));
    this.legs.forEach((l, i) => { l.rotation.x = lie ? (i < 2 ? -1.3 : 1.3) : Math.sin(this.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.6 * Math.min(1, this.sp); });
    this.tongue.visible = this.lying; this.tongue.scale.y = 1 + 0.4 * Math.sin(this.t * 10); // panting
    this.tail.rotation.y = this.lying ? 0 : Math.sin(this.t * 14) * 0.7; this.head.rotation.x = lie ? 0.25 : 0;
  }
}
// a column of ants: small dark bodies marching from the hill to the spilled sesame and on to the sack
export class Ants {
  constructor(from, via, to, hY) {
    const parts = [blob(0.012, 0.01, 0.016), blob(0.009, 0.008, 0.01), blob(0.014, 0.011, 0.02)]; parts[1].translate(0, 0, 0.022); parts[2].translate(0, 0, -0.026);
    const geo = mergeGeometries(parts.map(p => p.toNonIndexed())); this.n = 140;
    this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0x1a0f0a, roughness: 0.5 }), this.n); this.mesh.frustumCulled = false;
    this.path = new THREE.CatmullRomCurve3([from, via, to].map(p => new THREE.Vector3(p.x, hY(p.x, p.z) + 0.02, p.z)));
    this.u = Array.from({ length: this.n }, (_, i) => i / this.n); this.off = Array.from({ length: this.n }, () => (Math.random() - 0.5) * 0.12);
    this.active = 0; this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.p = new THREE.Vector3(); this.tg = new THREE.Vector3();
  }
  update(dt) {
    const k = this.active; this.mesh.visible = k > 0.01;
    if (!this.mesh.visible) return;
    for (let i = 0; i < this.n; i++) {
      this.u[i] = (this.u[i] + dt * 0.06 * k) % 1; const u = this.u[i];
      this.path.getPointAt(u, this.p); this.path.getTangentAt(u, this.tg);
      this.p.x += this.tg.z * this.off[i]; this.p.z -= this.tg.x * this.off[i];
      this.q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(this.tg.x, this.tg.z));
      this.m.compose(this.p, this.q, new THREE.Vector3(1, 1, 1).multiplyScalar(i / this.n < k ? 1 : 0.0001)); this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
