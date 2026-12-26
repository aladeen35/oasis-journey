// «الخلاء والجبل» — the wilderness of the second tale, «فاطمة السمحة والغول».
// Fatna's village of grass huts to the south, a dry wadi with a well, the great baobab with the "old woman's" hut,
// and to the north a rocky mountain with the ghoul's cave. Also the ghoul and the hyenas, built and animated in code.
import * as THREE from "three";
import { mergeGeometries } from "three/addons";
import { her, mats, rng, stick, fbm, sstepX as sstep, COLLIDERS, WALLS, wallRect, tukul, zariba, cookPot } from "./world.js";
import { angareeb, canopy, leafTexture } from "./nile.js";

const TAU = Math.PI * 2;
export const WILD = {
  spawn: new THREE.Vector3(0, 0, 38), village: new THREE.Vector3(0, 0, 47), mother: new THREE.Vector3(3.2, 0, 41.5), fire: new THREE.Vector3(-1.5, 0, 45),
  well: new THREE.Vector3(14, 0, 19.5), nimair: new THREE.Vector3(12.4, 0, 18.2),
  baobab: new THREE.Vector3(-11, 0, 2), hut: new THREE.Vector3(-4, 0, -2.5), oldwoman: new THREE.Vector3(-4.6, 0, 0.6), hollow: new THREE.Vector3(-11, 0, 4.1),
  check: new THREE.Vector3(2.5, 0, -1.5), arena: new THREE.Vector3(0, 0, -24), cave: new THREE.Vector3(0, 0, -30.5), post: new THREE.Vector3(0, 0, -29.6),
  mountain: new THREE.Vector3(0, 0, -60),
};
export const WILD_BOUNDS = { x: 0, z: 6, r: 62 };
const wadiZ = x => 20 + 4 * Math.sin(x * 0.05 + 0.6);
function mountainH(x, z) { const d2 = (x - WILD.mountain.x) ** 2 + (z - WILD.mountain.z) ** 2; return 17 * Math.exp(-d2 / (2 * 23 * 23)) + 4 * Math.exp(-((x + 30) ** 2 + (z + 45) ** 2) / 400) + 5 * Math.exp(-((x - 32) ** 2 + (z + 48) ** 2) / 500); }
const ARENA_Y = (() => mountainH(WILD.arena.x, WILD.arena.z) + 0.3)();
export function wildHeight(x, z) {
  const n = fbm(x * 0.04, z * 0.04, 3);
  let h = 0.3 + n * 0.5;
  // the mountain, its rocky skin, and a flat shelf in front of the cave where the duel happens
  const m = mountainH(x, z); h += m * (1 + 0.18 * fbm(x * 0.15, z * 0.15, 2));
  const da = Math.hypot(x - WILD.arena.x, z - WILD.arena.z), ka = 1 - sstep(8, 13, da); h = h * (1 - ka) + ARENA_Y * ka;
  // the dry wadi: a shallow sandy channel with soft banks
  const dw = Math.abs(z - wadiZ(x)); h -= 1.0 * (1 - sstep(2.5, 6.5, dw));
  // the village sits on level ground; dunes rise beyond the play area
  const dv = Math.hypot(x - WILD.village.x, z - WILD.village.z), kv = 1 - sstep(11, 18, dv); h = h * (1 - kv) + 0.35 * kv;
  const r = Math.hypot(x - WILD_BOUNDS.x, z - WILD_BOUNDS.z);
  h += (Math.pow(1 - Math.abs(fbm(x * 0.012 + 7, z * 0.012, 3)), 2) * 10 + 2) * sstep(58, 105, r) * (z > -30 ? 1 : 0.4);
  return h;
}
// darker, rockier colouring on the mountain (the terrain's "wet" tint) and earth in the village and the wadi
export const wildWet = (x, z) => { const m = mountainH(x, z); return m > 3 ? -2 - m * 0.2 : 6 + Math.abs(z - wadiZ(x)) * 0.3; };
export function wildDirt(x, z, f) {
  const dv = Math.hypot(x - WILD.village.x, z - WILD.village.z), dw = Math.abs(z - wadiZ(x));
  let e = Math.max(1 - sstep(9, 15, dv), (1 - sstep(1.2, 2.4, Math.abs(x - (z > 25 ? 0 : -3))) ) * (z > -2 && z < 44 ? 0.75 : 0), 1 - sstep(4, 11, Math.hypot(x - WILD.hut.x, z - WILD.hut.z)));
  e = Math.max(e, (mountainH(x, z) > 2.5 ? 1 : 0)) * (dw < 4 ? 0.2 : 1);
  return Math.max(0, Math.min(1, e + f(x * 0.08, z * 0.08, 2) * 0.2));
}

/* ---------------- materials ---------------- */
let WM = null;
function canvasTex(w, h, draw, rep = null) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 4; return t; }
function furTex(base, dark, light, seed, rep = [3, 3]) {
  return canvasTex(256, 256, (g, w) => { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * w, l = 4 + r() * 9; g.strokeStyle = r() < 0.55 ? dark : light; g.globalAlpha = 0.18 + r() * 0.3; g.lineWidth = 0.8 + r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 4, y + l * 0.5, x + (r() - 0.5) * 6, y + l); g.stroke(); }
    g.globalAlpha = 1; }, rep);
}
function wmats() {
  if (WM) return WM;
  const M = mats();
  WM = {
    rock: new THREE.MeshStandardMaterial({ map: M.rock.map, normalMap: M.rock.normalMap, color: 0xf0e0c8, roughness: 0.95 }), rockDark: new THREE.MeshStandardMaterial({ map: M.rock.map, normalMap: M.rock.normalMap, color: 0xc8b49a, roughness: 0.95 }),
    bark: new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (g, w) => { // smooth, greyish pink skin with soft folds and old scars
      g.fillStyle = "#a08d80"; g.fillRect(0, 0, w, w); const r = rng(3); const soft = (x, y, q, c) => { const k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, c); k.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = k; for (const dx of [-w, 0, w]) { g.setTransform(1, 0, 0, 1, dx, 0); g.fillRect(x - q, y - q, q * 2, q * 2); } g.setTransform(1, 0, 0, 1, 0, 0); };
      for (let i = 0; i < 160; i++) soft(r() * w, r() * w, 20 + r() * 60, r() < 0.5 ? "rgba(196,172,156,.3)" : "rgba(98,78,72,.24)");
      g.lineCap = "round"; for (let i = 0; i < 130; i++) { const x = r() * w, y = r() * w, l = 30 + r() * 110, b = (r() - 0.5) * 22; for (const [o, c] of [[0, "rgba(70,54,50,.3)"], [3, "rgba(222,200,184,.25)"]]) { g.strokeStyle = c; g.lineWidth = 1.5 + r() * 2.5; g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + b + o, y + l / 2, x + o + b * 0.3, y + l); g.stroke(); } }
      for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(74,56,52,.35)"; g.beginPath(); g.ellipse(r() * w, r() * w, 5 + r() * 9, 3 + r() * 5, 0, 0, TAU); g.fill(); } }, [3, 1]), roughness: 0.88 }),
    pod: new THREE.MeshStandardMaterial({ color: 0x9a8a62, roughness: 0.7 }),
    leaf: new THREE.MeshStandardMaterial({ map: leafTexture(78, 104, 6, 28), alphaTest: 0.45, roughness: 0.9, side: THREE.DoubleSide }),
    dark: new THREE.MeshBasicMaterial({ color: 0x070504 }),
    rope: M.rope, pole: M.pole, cloth: M.cloth, straw: M.straw, clay: new THREE.MeshStandardMaterial({ color: 0xb4643a, roughness: 0.8 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd9b04a, roughness: 0.3, metalness: 0.85 }),
    print: new THREE.MeshBasicMaterial({ color: 0x4a3220, transparent: true, opacity: 0.55, depthWrite: false }),
    claw: new THREE.MeshBasicMaterial({ color: 0x2a1a10, transparent: true, opacity: 0.6, depthWrite: false }),
  };
  return WM;
}
const shadowAll = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

/* ---------------- landmarks ---------------- */
// the baobab (تبلدي): a swollen bottle trunk, a few thick crooked limbs, sparse leaves and hanging gourd-like pods; a hollow at its foot
export function baobab(seed = 4) {
  const W = wmats(), g = new THREE.Group(), r = rng(seed);
  const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(1.55 + 0.6 * Math.sin(t * Math.PI * 0.85) - 0.9 * t * t + (t < 0.06 ? (0.06 - t) * 6 : 0), t * 6.2)); }
  const trunk = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), W.bark); g.add(trunk);
  const top = new THREE.Vector3(0, 5.9, 0), ends = [];
  // a limb: a bent tube that thins toward its end
  const limb = (a, b, r0, r1, sag) => { const m = a.clone().lerp(b, 0.5); m.y += sag; const c = new THREE.QuadraticBezierCurve3(a, m, b), t = new THREE.TubeGeometry(c, 8, 1, 9), P = t.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { const k = Math.floor(i / 10) / 8, q = c.getPointAt(k), R = r0 + (r1 - r0) * k; v.fromBufferAttribute(P, i).sub(q).multiplyScalar(R).add(q); P.setXYZ(i, v.x, v.y, v.z); } return new THREE.Mesh(t, W.bark); };
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * 0.5, d = 2.6 + r() * 1.6, e = new THREE.Vector3(Math.cos(a) * d, 7.2 + r() * 1.5, Math.sin(a) * d); g.add(limb(top.clone().add(new THREE.Vector3(Math.cos(a) * 0.3, -0.5, Math.sin(a) * 0.3)), e, 0.52, 0.2, 0.7)); ends.push(e);
    for (let k = 0; k < 2; k++) { const e2 = e.clone().add(new THREE.Vector3((r() - 0.5) * 2.2, 0.6 + r() * 0.8, (r() - 0.5) * 2.2)); g.add(limb(e, e2, 0.19, 0.06, 0.12)); ends.push(e2); } }
  // sparse leaves on the branch ends, pods hanging on long stalks
  g.add(new THREE.Mesh(canopy(ends.map(e => [e.x, e.y + 0.25, e.z, 0.8 + r() * 0.35]), 0.42, 2.1, seed + 9), W.leaf));
  for (let i = 0; i < 12; i++) { const e = ends[Math.floor(r() * ends.length)], L = 0.4 + r() * 0.6; g.add(stick(e, e.clone().add(new THREE.Vector3(0, -L, 0)), 0.01, W.pole)); const pod = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), W.pod); pod.scale.set(1, 1.7, 1); pod.position.copy(e).add(new THREE.Vector3(0, -L - 0.2, 0)); g.add(pod); }
  // the hollow: a dark opening on the south side, big enough for two girls to hide
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), W.dark); hole.scale.y = 1.5; hole.position.set(0, 1.05, 1.98); g.add(hole);
  return her(shadowAll(g), "tabaldi");
}
// a boulder: a lumpy dodecahedron, flattened a little
export function boulder(seed, s = 1) {
  const W = wmats(), r = rng(seed); const geo = new THREE.DodecahedronGeometry(1, 1); const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(0.8 + fbm(v.x * 1.7 + seed, v.z * 1.7, 2) * 0.5 + 0.12); p.setXYZ(i, v.x, v.y * 0.72, v.z); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, r() < 0.5 ? W.rock : W.rockDark); m.scale.setScalar(s); m.rotation.y = r() * TAU; m.castShadow = m.receiveShadow = true; return m;
}
// a thorny bush: a low dense clump, enough to hide a crouching child
export function bush(seed, s = 1) {
  const r = rng(seed), parts = [];
  for (let i = 0; i < 26; i++) { const p = new THREE.PlaneGeometry(0.7, 0.5); p.rotateX(-Math.PI / 2 + (r() - 0.5) * 2); p.rotateY(r() * TAU); const a = r() * TAU, d = r() * 0.7; p.translate(Math.cos(a) * d, 0.25 + r() * 0.6, Math.sin(a) * d); parts.push(p); }
  const geo = mergeGeometries(parts); const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  const mat = bush.mat || (bush.mat = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w) => { const rr = rng(21); for (let i = 0; i < 260; i++) { g.fillStyle = `hsl(${60 + rr() * 30},${28 + rr() * 20}%,${22 + rr() * 18}%)`; g.beginPath(); g.ellipse(8 + rr() * 112, 8 + rr() * 112, 2 + rr() * 4, 1 + rr() * 2, rr() * 6, 0, 7); g.fill(); } g.strokeStyle = "#5a4630"; for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(rr() * w, rr() * w); g.lineTo(rr() * w, rr() * w); g.stroke(); } }), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.95 }));
  const m = new THREE.Mesh(geo, mat); m.scale.setScalar(s); m.castShadow = true; return m;
}
// the cave: a ring of great rocks arched over a dark mouth, a post inside where Fatna is tied
export function cave() {
  const W = wmats(), g = new THREE.Group();
  const add = (x, y, z, s, sd) => { const b = boulder(sd, s); b.position.set(x, y, z); g.add(b); };
  // the arch: rocks stepping up each side and a capstone
  [[-3.2, 0.6, 0, 1.6], [-3.0, 2.2, 0.2, 1.3], [-2.2, 3.4, 0.1, 1.2], [3.2, 0.6, 0, 1.6], [3.0, 2.2, 0.2, 1.3], [2.2, 3.4, 0.1, 1.2], [0, 4.1, 0, 1.8], [-1.0, 4.4, -1, 1.5], [1.2, 4.6, -1.2, 1.6]].forEach(([x, y, z, s], i) => add(x, y, z, s, 300 + i));
  for (let i = 0; i < 8; i++) add(-5 + i * 1.4, 1.4 + Math.sin(i) * 0.8, -2.2 - (i % 2), 2 + (i % 3) * 0.4, 320 + i);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 12, 0, TAU, 0, Math.PI / 2), W.dark); mouth.scale.set(1, 1.5, 0.9); mouth.rotation.x = -Math.PI / 2; mouth.position.set(0, 0.2, -0.6); g.add(mouth);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.4, 20), new THREE.MeshStandardMaterial({ color: 0x3a2e24, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.03, -0.4); g.add(floor);
  // the post and its rope
  const post = stick(new THREE.Vector3(0, 0, 0.9), new THREE.Vector3(0, 2.0, 0.9), 0.08, W.pole); g.add(post);
  const rope = new THREE.Group(); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 6, 16), W.rope); t.rotation.x = Math.PI / 2; t.position.set(0, 0.9 + i * 0.12, 0.9); rope.add(t); } g.add(rope);
  // bones? no: a heap of the ghoul's stolen things — pots, a basket, a drum
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), W.clay); pot.position.set(-1.6, 0.3, 0.2); g.add(pot);
  g.userData.rope = rope; return shadowAll(g);
}
// a village well: a low round mud kerb with a wooden frame and a rope
export function smallWell() {
  const M = mats(), g = new THREE.Group();
  const k = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.7, 20, 1, true), M.mud); k.position.y = 0.35; g.add(k);
  const kin = new THREE.Mesh(new THREE.CircleGeometry(0.85, 20), new THREE.MeshBasicMaterial({ color: 0x0a0806 })); kin.rotation.x = -Math.PI / 2; kin.position.y = 0.3; g.add(kin);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 6, 24), M.mud); lip.rotation.x = Math.PI / 2; lip.position.y = 0.7; g.add(lip);
  for (const s of [-1, 1]) g.add(stick(new THREE.Vector3(s * 1.1, 0, 0), new THREE.Vector3(s * 0.95, 2.0, 0), 0.06, M.pole));
  g.add(stick(new THREE.Vector3(-1.1, 1.95, 0), new THREE.Vector3(1.1, 1.95, 0), 0.05, M.pole)); g.add(stick(new THREE.Vector3(0, 1.95, 0), new THREE.Vector3(0, 0.9, 0), 0.01, M.rope));
  return shadowAll(g);
}
// a footprint pair pressed in the sand, small (a girl's) or huge with claws (the ghoul's)
export function prints(big = false) {
  const W = wmats(), g = new THREE.Group(), geo = new THREE.CircleGeometry(1, 12);
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(geo, big ? W.claw : W.print); f.rotation.x = -Math.PI / 2; f.scale.set(big ? 0.22 : 0.06, big ? 0.36 : 0.12, 1); f.position.set(s * (big ? 0.28 : 0.1), 0.02, s * (big ? 0.5 : 0.22)); g.add(f);
    if (big) for (let k = -1; k <= 1; k++) { const c = new THREE.Mesh(geo, W.claw); c.rotation.x = -Math.PI / 2; c.scale.set(0.04, 0.12, 1); c.position.set(s * 0.28 + k * 0.12, 0.02, s * 0.5 + 0.48); g.add(c); }
  }
  g.renderOrder = 2; return g;
}
// Fatna's silver-and-gold bracelet dropped by the hut
export function bracelet() { const W = wmats(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 24), W.gold); t.rotation.x = Math.PI / 2 - 0.2; t.castShadow = true; return t; }
export function brokenJar() { const W = wmats(), g = new THREE.Group(), r = rng(8); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6, r() * 6, 1.1, 0.3, 1.2), W.clay); s.material.side = THREE.DoubleSide; s.position.set((r() - 0.5) * 0.8, 0.06, (r() - 0.5) * 0.8); s.rotation.set(r() * 3, r() * 3, r() * 3); g.add(s); } return shadowAll(g); }

/* ---------------- the whole region ---------------- */
export function buildWild(scene, statics, { shadows = true } = {}) {
  const W = wmats(), M = mats(), R = rng(29);
  const put = (o, x, z, ry = 0, y = 0, parent = statics) => { o.position.set(x, wildHeight(x, z) + y, z); o.rotation.y = ry; parent.add(o); return o; };
  const out = { spots: WILD, ticks: [] };
  // Fatna's village: grass huts in a ring, a thorn fence, the cooking fire and an angareeb
  [[-6, 50, 1.2], [6, 51, -1.4], [-7.5, 42, 2.4], [8, 43.5, -2.2]].forEach(([x, z, d]) => { put(tukul({ stage: 3, door: d, r: 2.1, roofH: 2.7 }), x, z, 0, -0.1); COLLIDERS.push({ x, z, r: 2.5 }); });
  scene.add(zariba(WILD.village.x, WILD.village.z, 11.5, 0.2 - Math.PI / 2 + 0.55, 0.2 - Math.PI / 2 + TAU - 0.55, 41));
  put(angareeb(), 3.2, 46.5, -0.4); wallRect(3.2, 46.5, 1.95, 0.9, -0.4, 0.05); for (let k = 1; k <= 4; k++) WALLS.at(-k).h = 0.5;
  // the wadi: smooth pebbles in its bed, a well on its bank where Wad al-Nimair waters his camel
  for (let i = 0; i < 40; i++) { const x = -55 + R() * 110, z = wadiZ(x) + (R() - 0.5) * 4; const b = boulder(500 + i, 0.15 + R() * 0.25); put(b, x, z, 0, 0.02); }
  put(smallWell(), WILD.well.x, WILD.well.z, 0.4); COLLIDERS.push({ x: WILD.well.x, z: WILD.well.z, r: 1.2 });
  // the baobab and the "old woman's" hut in its shade
  put(baobab(), WILD.baobab.x, WILD.baobab.z, 0, -0.2); COLLIDERS.push({ x: WILD.baobab.x, z: WILD.baobab.z, r: 2.1 });
  put(tukul({ stage: 3, door: 0.4, r: 1.9, roofH: 2.4 }), WILD.hut.x, WILD.hut.z, 0, -0.1); COLLIDERS.push({ x: WILD.hut.x, z: WILD.hut.z, r: 2.3 });
  const pot = cookPot(); pot.group.scale.setScalar(0.7); put(pot.group, WILD.hut.x + 2.9, WILD.hut.z + 2.2, 0, 0.42); COLLIDERS.push({ x: WILD.hut.x + 2.9, z: WILD.hut.z + 2.2, r: 0.6 });
  // the mountain: boulders on its slopes, the cave in its south face, a ring of rocks round the shelf before it
  out.rocks = [];
  const rock = (x, z, s, sd, solid = true) => { const b = boulder(sd, s); put(b, x, z, 0, s * 0.2); if (solid) { const c = { x, z, r: s * 0.95, rock: true }; COLLIDERS.push(c); out.rocks.push(c); } return b; };
  // the mountain is clad in rock: big blocks on the upper slopes, scree lower down
  for (let i = 0; i < 230; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 42, x = WILD.mountain.x + Math.cos(a) * d * 1.25, z = WILD.mountain.z + Math.sin(a) * d * 0.85; const mh = mountainH(x, z); if (mh < 4 || Math.hypot(x - WILD.arena.x, z - WILD.arena.z) < 12.5 || Math.hypot(x - WILD.cave.x, z - WILD.cave.z) < 6) continue; rock(x, z, (0.7 + R() * 1.4) * (0.6 + mh / 10), 600 + i, Math.hypot(x - WILD_BOUNDS.x, z - WILD_BOUNDS.z) < WILD_BOUNDS.r); }
  const cv = cave(); put(cv, WILD.cave.x, WILD.cave.z, 0, -0.2); out.cave = cv;
  wallRect(WILD.cave.x, WILD.cave.z - 1.0, 7.5, 3.2, 0, 0.3); WALLS.splice(WALLS.length - 2, 1); // the mouth side (south) stays open
  for (let i = 0; i < 11; i++) { const a = Math.PI * 0.08 + i / 10 * Math.PI * 0.84, x = WILD.arena.x + Math.cos(a) * 10.5, z = WILD.arena.z + Math.sin(a) * 6.5 + 1; if (Math.abs(x) < 3.2 && z > WILD.arena.z) continue; rock(x, z, 1.1 + (i % 3) * 0.35, 700 + i); }
  // the hyenas' ground between the baobab and the mountain: rocks and thorn bushes to hide behind
  out.bushes = [];
  [[-8, -7, 1.6], [4, -6, 1.3], [-2, -11, 1.7], [9, -12, 1.2], [-12, -14, 1.5], [3, -16, 1.4], [-6, -18, 1.2], [8, -19, 1.5]].forEach(([x, z, s], i) => rock(x, z, s, 800 + i));
  [[-4, -8], [6, -9], [-10, -11], [1, -13], [10, -16], [-3, -15.5], [-9, -17.5], [5, -20], [-14, -5], [12, -7]].forEach(([x, z], i) => { put(bush(900 + i, 1.1), x, z, R() * TAU, 0, scene); out.bushes.push({ x, z, r: 1.1 }); });
  // scattered acacias and bushes elsewhere, and dry grass
  for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 14 + R() * 45, x = Math.cos(a) * d, z = 10 + Math.sin(a) * d; if (z < -10 || Math.hypot(x - WILD.village.x, z - WILD.village.z) < 13 || Math.hypot(x - WILD.baobab.x, z - WILD.baobab.z) < 6) continue; put(bush(1000 + i, 0.8 + R() * 0.6), x, z, R() * TAU); }
  // clues around the hut: Fatna's bracelet, a broken water jar, the ghoul's clawed prints
  out.clues = [
    { id: "k0", obj: put(bracelet(), WILD.hut.x - 2.2, WILD.hut.z + 2.8, 0.4, 0.03, scene), text: "سوار فاطمة، وتحته حفرة صغيرة فيها لقمٌ مدفونة! البنات دفنّ الطعام ولم يأكلنه." },
    { id: "k1", obj: put(brokenJar(), WILD.hut.x + 2.4, WILD.hut.z - 2.0, 0, 0, scene), text: "قادوس من طين نيّ، ذاب وانكسر من الماء. من يطلب ماءً في وعاء كهذا؟ هذه حيلة ذكيّة!" },
    { id: "k2", obj: put(prints(true), WILD.hut.x - 0.6, WILD.hut.z - 3.6, 2.6, 0, scene), text: "آثار أقدام ضخمة بمخالب! تخرج من باب كوخ العجوز وتذهب نحو الجبل." },
  ];
  // the trail of small footprints from the village to the baobab
  out.trail = [];
  const path = [[0.6, 36], [-0.8, 31], [0.4, 26], [-1.6, 21.5], [-3.2, 16], [-5.6, 11.5], [-8.2, 8.2], [-10.4, 5.6]];
  path.forEach(([x, z], i) => { const nx = path[Math.min(path.length - 1, i + 1)], yaw = Math.atan2(nx[0] - x, nx[1] - z) + (i === path.length - 1 ? 0 : 0); const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const p = prints(false); p.position.set((k - 1) * 0.55, 0, k * 0.5 - 0.5); p.rotation.y = 0.2 * (k - 1); g.add(p); } out.trail.push({ id: "p" + i, obj: put(g, x, z, yaw + Math.PI, 0, scene) }); });
  return out;
}

/* ---------------- the ghoul ---------------- */
// Big, shaggy and hunched, long arms with blunt claws, two round amber eyes under a heavy brow, small tusks, a ragged wrap.
// Fearsome in outline, but never shown hurting anyone: he grabs, roars, stumbles, and in the end runs away.
export class Ghoul {
  constructor({ kid = false } = {}) {
    const fur = new THREE.MeshStandardMaterial({ map: furTex("#4a3a2c", "rgba(20,14,10,1)", "rgba(120,100,80,1)", 7), roughness: 1 });
    const skin = new THREE.MeshStandardMaterial({ color: 0x6a5a48, roughness: 0.8 }), dark = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.6 });
    const eyeM = new THREE.MeshStandardMaterial({ color: kid ? 0xfff0a0 : 0xffc23a, emissive: kid ? 0x806010 : 0xa05a00, emissiveIntensity: 0.9, roughness: 0.2 });
    const tusk = new THREE.MeshStandardMaterial({ color: 0xf1e6cc, roughness: 0.4 }), wrap = new THREE.MeshStandardMaterial({ color: 0x5a2a20, roughness: 0.95, side: THREE.DoubleSide });
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.body.position.y = 1.15; this.root.add(this.body);
    const blob = (rx, ry, rz) => { const g = new THREE.SphereGeometry(1, 18, 14); g.scale(rx, ry, rz); return g; };
    // torso and belly, a shaggy hump of hair on the back
    this.chest = new THREE.Group(); this.chest.position.y = 0.35; this.body.add(this.chest);
    const torso = new THREE.Mesh(blob(0.62, 0.7, 0.5), fur); torso.position.y = 0.25; this.chest.add(torso);
    const belly = new THREE.Mesh(blob(0.5, 0.55, 0.42), skin); belly.position.set(0, 0.0, 0.12); this.body.add(belly);
    for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 6), fur); const a = (i / 13 - 0.5) * 2.2; c.position.set(Math.sin(a) * 0.45, 0.65 + Math.cos(a) * 0.2, -0.32); c.rotation.set(-0.9, 0, -a * 0.5); this.chest.add(c); }
    // ragged wrap round the hips, jagged hem
    const wg = new THREE.CylinderGeometry(0.58, 0.72, 0.75, 22, 3, true); const wp = wg.attributes.position; for (let i = 0; i < wp.count; i++) if (wp.getY(i) < -0.3) wp.setY(i, wp.getY(i) - (i % 3) * 0.08); wg.computeVertexNormals();
    const w = new THREE.Mesh(wg, wrap); w.position.y = -0.35; this.body.add(w);
    // head on a short neck, pushed forward
    this.head = new THREE.Group(); this.head.position.set(0, 0.95, 0.28); this.chest.add(this.head);
    const skull = new THREE.Mesh(blob(0.36, 0.34, 0.36), fur); this.head.add(skull);
    const face = new THREE.Mesh(blob(0.3, 0.26, 0.2), skin); face.position.set(0, -0.04, 0.2); this.head.add(face);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.14), dark); brow.position.set(0, 0.1, 0.33); brow.rotation.x = 0.25; this.head.add(brow);
    this.eyes = [];
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(kid ? 0.085 : 0.07, 12, 10), eyeM); e.position.set(s * 0.12, 0.02, 0.34); this.head.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), dark); p.position.set(s * 0.12, 0.02, 0.41); this.head.add(p); this.eyes.push(e); }
    const nose = new THREE.Mesh(blob(0.07, 0.05, 0.06), dark); nose.position.set(0, -0.07, 0.4); this.head.add(nose);
    for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), fur); ear.position.set(s * 0.33, 0.18, -0.02); ear.rotation.z = -s * 1.0; this.head.add(ear); }
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.15, 0.12); this.head.add(this.jaw);
    const jaw = new THREE.Mesh(blob(0.24, 0.08, 0.2), skin); jaw.position.set(0, -0.04, 0.1); this.jaw.add(jaw);
    const mouth = new THREE.Mesh(blob(0.18, 0.05, 0.12), dark); mouth.position.set(0, 0.02, 0.14); this.jaw.add(mouth);
    for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.028, kid ? 0.07 : 0.11, 6), tusk); t.position.set(s * 0.12, 0.07, 0.2); this.jaw.add(t); }
    // arms: shoulder → elbow → hand with three blunt claws; legs: hip → knee → broad foot
    const limb = (len, r0, r1) => { const g = new THREE.CylinderGeometry(r1, r0, len, 10); g.translate(0, -len / 2, 0); return new THREE.Mesh(g, fur); };
    this.arms = [];
    for (const s of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(s * 0.62, 0.55, 0.0); this.chest.add(sh);
      sh.add(limb(0.75, 0.17, 0.14)); const el = new THREE.Group(); el.position.y = -0.75; sh.add(el);
      el.add(limb(0.7, 0.14, 0.12)); const hand = new THREE.Group(); hand.position.y = -0.72; el.add(hand);
      const palm = new THREE.Mesh(blob(0.14, 0.12, 0.1), skin); hand.add(palm);
      for (let k = -1; k <= 1; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 6), dark); c.position.set(k * 0.07, -0.13, 0.05); c.rotation.x = 0.4; hand.add(c); }
      this.arms.push({ sh, el, s });
    }
    this.legs = [];
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(s * 0.32, -0.45, 0); this.body.add(hip);
      hip.add(limb(0.5, 0.2, 0.16)); const kn = new THREE.Group(); kn.position.y = -0.5; hip.add(kn); kn.add(limb(0.42, 0.15, 0.12));
      const foot = new THREE.Mesh(blob(0.16, 0.08, 0.26), skin); foot.position.set(0, -0.44, 0.1); kn.add(foot);
      this.legs.push({ hip, kn, s });
    }
    this.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    // dizzy stars when stunned
    this.stars = new THREE.Group(); this.stars.position.set(0, 2.7, 0.2); this.stars.visible = false; this.root.add(this.stars);
    const sm = new THREE.MeshBasicMaterial({ color: 0xffe066, toneMapped: false });
    for (let i = 0; i < 5; i++) { const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.08), sm); st.userData.a = i / 5 * TAU; this.stars.add(st); }
    this.t = 0; this.ph = 0; this.state = "idle"; this.k = 0; this.speed = 0;
  }
  // per frame: state is set by the fight controller; k (0..1) is how far into that state
  update(dt, state, k = 0, speed = 0) {
    this.t += dt; this.state = state; this.speed += (speed - this.speed) * (1 - Math.exp(-dt * 6));
    const s = this.speed, walk = Math.min(1, s / 1.6), run = state === "charge" || state === "flee";
    this.ph += dt * (s / (run ? 1.4 : 1.1)) * TAU;
    const sw = Math.sin(this.ph), breath = Math.sin(this.t * 2.2) * 0.03;
    // defaults: hunched, arms hanging
    let lean = 0.35, armX = [0.15, 0.15], armZ = [0.25, -0.25], elbow = [-0.35, -0.35], headX = -0.15, jaw = 0.05, bodyY = 1.15, bodyRz = 0;
    if (state === "idle" || state === "walk" || state === "charge" || state === "flee") {
      armX = [0.15 - sw * 0.6 * walk, 0.15 + sw * 0.6 * walk]; bodyY = 1.15 + Math.abs(Math.cos(this.ph)) * 0.08 * walk; bodyRz = sw * 0.06 * walk;
      if (run) { lean = 0.65; headX = 0.1; jaw = 0.25; armX = [0.6 - sw * 0.9, 0.6 + sw * 0.9]; }
    }
    if (state === "windup") { const e = Math.min(1, k * 1.4); lean = 0.1 - 0.25 * e; armX = [-2.4 * e, -2.4 * e]; armZ = [0.4 * e, -0.4 * e]; elbow = [-0.6 * e, -0.6 * e]; headX = -0.35 * e; jaw = 0.35 * e; }
    if (state === "swipe") { const e = Math.min(1, k * 2.5); lean = -0.15 + 0.9 * e; armX = [-2.4 + 3.2 * e, -2.4 + 3.2 * e]; armZ = [0.4 - 0.3 * e, -0.4 + 0.3 * e]; elbow = [-0.6 + 0.4 * e, -0.6 + 0.4 * e]; jaw = 0.4; }
    if (state === "recover") { lean = 0.75 + Math.sin(this.t * 6) * 0.05; armX = [0.5, 0.5]; elbow = [-0.2, -0.2]; headX = 0.2; jaw = 0.3 + Math.sin(this.t * 6) * 0.1; }
    if (state === "roar") { const e = Math.sin(Math.min(1, k) * Math.PI); lean = -0.3 * e; armX = [-0.6 * e, -0.6 * e]; armZ = [1.1 * e, -1.1 * e]; headX = -0.6 * e; jaw = 0.1 + 0.7 * e; }
    if (state === "stunned") { lean = 0.5; bodyY = 0.85; armX = [0.4, 0.4]; armZ = [0.5, -0.5]; headX = 0.3 + Math.sin(this.t * 3) * 0.2; bodyRz = Math.sin(this.t * 2.5) * 0.18; jaw = 0.2; }
    if (state === "sleep") { lean = 0.9; bodyY = 0.75; armX = [0.9, 0.9]; elbow = [-1.2, -1.2]; headX = 0.6; jaw = 0.08 + Math.sin(this.t * 1.2) * 0.05; }
    if (state === "hit") { lean = -0.25; headX = -0.4; jaw = 0.5; }
    const kk = 1 - Math.exp(-dt * 12), lerp = (o, p, v) => { o[p] += (v - o[p]) * kk; };
    lerp(this.body.position, "y", bodyY + breath); lerp(this.body.rotation, "z", bodyRz); lerp(this.chest.rotation, "x", lean); lerp(this.head.rotation, "x", headX); lerp(this.jaw.rotation, "x", jaw);
    this.arms.forEach((a, i) => { lerp(a.sh.rotation, "x", armX[i]); lerp(a.sh.rotation, "z", armZ[i]); lerp(a.el.rotation, "x", elbow[i]); });
    const crouch = state === "stunned" || state === "sleep";
    this.legs.forEach((l, i) => { const ph = this.ph + (i ? Math.PI : 0); lerp(l.hip.rotation, "x", crouch ? -1.2 : -Math.sin(ph) * 0.55 * Math.max(walk, run ? 1 : 0)); lerp(l.kn.rotation, "x", crouch ? 1.6 : Math.max(0, Math.cos(ph)) * 0.8 * Math.max(walk, run ? 1 : 0)); });
    this.stars.visible = state === "stunned"; if (this.stars.visible) { this.stars.rotation.y += dt * 3; this.stars.children.forEach(st => { const a = st.userData.a; st.position.set(Math.cos(a) * 0.45, Math.sin(this.t * 4 + a) * 0.06, Math.sin(a) * 0.45); }); }
    this.eyes.forEach(e => { e.scale.y = state === "sleep" ? 0.15 : state === "stunned" ? 0.5 + 0.5 * Math.abs(Math.sin(this.t * 4)) : 1; });
  }
}

/* ---------------- hyenas ---------------- */
let HY = null;
function hyMats() { return HY || (HY = { fur: new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w) => { g.fillStyle = "#a88a5c"; g.fillRect(0, 0, w, w); const r = rng(9); for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(50,35,20,.75)"; g.beginPath(); g.ellipse(r() * w, r() * w, 3 + r() * 4, 2 + r() * 3, r() * 3, 0, 7); g.fill(); } }, [2, 2]), roughness: 0.95 }), dark: new THREE.MeshStandardMaterial({ color: 0x2a1e14, roughness: 0.8 }) }); }
export class Hyena {
  constructor(path, seed) {
    const H = hyMats(); this.path = path; this.wi = 0; this.r = rng(seed);
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    const blob = (rx, ry, rz) => { const g = new THREE.SphereGeometry(1, 14, 10); g.scale(rx, ry, rz); return g; };
    // sloping back: high shoulders, low rump
    const torso = new THREE.Mesh(blob(0.2, 0.24, 0.5), H.fur); torso.position.set(0, 0.62, 0); torso.rotation.x = -0.22; this.body.add(torso);
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.5), H.dark); mane.position.set(0, 0.86, 0.12); mane.rotation.x = -0.25; this.body.add(mane);
    this.head = new THREE.Group(); this.head.position.set(0, 0.82, 0.48); this.body.add(this.head);
    const skull = new THREE.Mesh(blob(0.13, 0.13, 0.16), H.fur); this.head.add(skull);
    const muzzle = new THREE.Mesh(blob(0.08, 0.08, 0.13), H.dark); muzzle.position.set(0, -0.04, 0.15); this.head.add(muzzle);
    for (const s of [-1, 1]) { const ear = new THREE.Mesh(blob(0.06, 0.07, 0.02), H.fur); ear.position.set(s * 0.1, 0.13, -0.02); this.head.add(ear); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), H.dark); eye.position.set(s * 0.07, 0.04, 0.12); this.head.add(eye); }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 6), H.dark); tail.position.set(0, 0.55, -0.5); tail.rotation.x = -2.4; this.body.add(tail);
    this.legs = [];
    for (const [x, z, L] of [[0.12, 0.3, 0.62], [-0.12, 0.3, 0.62], [0.11, -0.32, 0.5], [-0.11, -0.32, 0.5]]) { const hip = new THREE.Group(); hip.position.set(x, L, z); const g = new THREE.CylinderGeometry(0.03, 0.05, L, 6); g.translate(0, -L / 2, 0); hip.add(new THREE.Mesh(g, H.fur)); this.body.add(hip); this.legs.push(hip); }
    this.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    // what it can see: a faint fan on the ground, and a "!" when it notices someone
    const fan = new THREE.Mesh(new THREE.CircleGeometry(1, 24, -0.65, 1.3), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
    fan.rotation.x = -Math.PI / 2; fan.rotation.z = Math.PI / 2; fan.position.y = 0.05; fan.scale.setScalar(this.range = 8.5); this.root.add(fan); this.fan = fan;
    const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g2 = c.getContext("2d"); g2.fillStyle = "#E5482F"; g2.beginPath(); g2.arc(32, 32, 30, 0, 7); g2.fill(); g2.fillStyle = "#fff"; g2.font = "900 48px sans-serif"; g2.textAlign = "center"; g2.fillText("!", 32, 50);
    this.alertS = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); this.alertS.scale.setScalar(0.5); this.alertS.position.y = 1.5; this.alertS.visible = false; this.root.add(this.alertS);
    this.x = path[0].x; this.z = path[0].z; this.yaw = 0; this.ph = 0; this.pause = 0; this.alert = 0; this.look = 0;
  }
  update(dt, hY) {
    const p = this.path[this.wi], dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz);
    let sp = 0;
    if (this.pause > 0) { this.pause -= dt; this.look += dt; }
    else if (d < 0.3) { this.wi = (this.wi + 1) % this.path.length; this.pause = 1.5 + this.r() * 1.5; }
    else { sp = 1.1; this.x += dx / d * sp * dt; this.z += dz / d * sp * dt; let a = Math.atan2(dx, dz) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.yaw += a * (1 - Math.exp(-dt * 4)); }
    // while paused it looks left and right
    const scan = this.pause > 0 ? Math.sin(this.look * 1.4) * 0.7 : 0; this.view = this.yaw + scan;
    this.ph += dt * sp * 7; this.legs.forEach((l, i) => { l.rotation.x = Math.sin(this.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 * Math.min(1, sp); });
    this.head.rotation.y = scan; this.fan.rotation.z = Math.PI / 2 + scan;
    this.root.position.set(this.x, hY(this.x, this.z), this.z); this.root.rotation.y = this.yaw;
    this.alertS.visible = this.alert > 0.05; this.alertS.material.opacity = Math.min(1, this.alert * 1.5);
  }
}
export { ARENA_Y };
