// «عرديب ساسو» — the bush of the fifth tale: Mohammed al-Shatir's and his sister Fatima's lone hut under a giant
// tamarind (عرديب), the dogs' shade, tamarind and dom trees with pods to gather, a small hamlet to the east with the
// blacksmith's open forge, and a rocky ridge to the north where the ghoul lives.
import * as THREE from "three";
import { her, mats, rng, stick, fbm, sstepX as sstep, COLLIDERS, WALLS, wallRect, tukul, zariba } from "./world.js";
import { acacia, shadeTree, angareeb } from "./nile.js";
import { boulder, bush } from "./wild.js";

const TAU = Math.PI * 2;
export const TAM = {
  spawn: new THREE.Vector3(0, 0, 26), hut: new THREE.Vector3(0, 0, 4), door: new THREE.Vector3(0, 0, 6.9), sister: new THREE.Vector3(1.2, 0, 8.2),
  tree: new THREE.Vector3(4.5, 0, 0.5), kennel: new THREE.Vector3(-7, 0, 11), hide: new THREE.Vector3(-4.5, 0, 15), square: new THREE.Vector3(0, 0, 14),
  grove: new THREE.Vector3(-6, 0, -20), forge: new THREE.Vector3(30, 0, 16), smith: new THREE.Vector3(28.6, 0, 18.2), hamlet: new THREE.Vector3(34, 0, 22),
  ridge: new THREE.Vector3(0, 0, -44), lair: new THREE.Vector3(-4, 0, -38), retreat: [new THREE.Vector3(-17, 0, -6), new THREE.Vector3(-20, 0, 1), new THREE.Vector3(-4, 0, -30)],
};
// six tamarind and dom trees in the bush, each with a pod to gather beneath it
export const PODS = [[-14, -12], [-4, -24], [9, -16], [-20, -26], [16, -6], [2, -30]];
export const TAM_BOUNDS = { x: 2, z: 0, r: 58 };
export function tamHeight(x, z) {
  let h = 0.35 + fbm(x * 0.03, z * 0.03, 3) * 1.2 + fbm(x * 0.1, z * 0.1, 2) * 0.2;
  // the ridge of black rocks to the north, a dry wadi along its foot
  const rz = TAM.ridge.z + 4 * Math.sin(x * 0.08); h += 9 * Math.exp(-((z - rz) ** 2) / 60) * (0.7 + 0.3 * fbm(x * 0.05, 3, 2));
  h -= 0.7 * Math.exp(-((z - rz - 10) ** 2) / 12);
  for (const [p, r] of [[TAM.hut, 9], [TAM.forge, 6], [TAM.hamlet, 8], [TAM.square, 6]]) { const k = 1 - sstep(r, r + 7, Math.hypot(x - p.x, z - p.z)); h = h * (1 - k) + 0.35 * k; }
  const d = Math.hypot(x - TAM_BOUNDS.x, z - TAM_BOUNDS.z); h += (Math.pow(1 - Math.abs(fbm(x * 0.012 + 5, z * 0.012, 3)), 2) * 9 + 1) * sstep(56, 96, d);
  return h;
}
export const tamWet = () => 8;
export function tamDirt(x, z, f) {
  let e = Math.max(1 - sstep(7, 12, Math.hypot(x - TAM.hut.x, z - TAM.hut.z)), 1 - sstep(5, 9, Math.hypot(x - TAM.forge.x, z - TAM.forge.z)), 1 - sstep(6, 10, Math.hypot(x - TAM.hamlet.x, z - TAM.hamlet.z)));
  e = Math.max(e, (1 - sstep(1.0, 2.2, Math.abs(z - 16 - 2 * Math.sin(x * 0.12)))) * (x > 0 && x < 30 ? 0.8 : 0));
  return Math.max(0, Math.min(1, e + 0.3 + f(x * 0.06, z * 0.06, 2) * 0.35));
}

/* ---------------- props ---------------- */
// a tamarind pod cluster: three curved brown pods, the fruit of the tale's tree
export function pods() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x7a4f2a, roughness: 0.85 });
  for (let i = 0; i < 3; i++) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.09, 0, 0), new THREE.Vector3(0, 0.025, 0.03), new THREE.Vector3(0.09, 0, 0.01)]); const p = new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.016, 6), m); p.position.set((i - 1) * 0.035, 0.02, (i - 1) * 0.04); p.rotation.y = i * 0.7; g.add(p); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
// the blacksmith's forge: an open shade of poles and straw, a clay hearth, an anvil on a log, a goatskin bellows
export function forge() {
  const M = mats(), g = new THREE.Group();
  for (const [x, z] of [[-2, -1.6], [2, -1.6], [-2, 1.6], [2, 1.6]]) g.add(stick(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 2.3, z), 0.07, M.pole));
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 3.9), M.straw); roof.position.y = 2.38; g.add(roof);
  const hearth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.45, 16), M.mud); hearth.position.set(-0.9, 0.22, 0); g.add(hearth);
  const coal = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), new THREE.MeshStandardMaterial({ color: 0x2a0d04, emissive: 0xff4a10, emissiveIntensity: 1.4 })); coal.rotation.x = -Math.PI / 2; coal.position.set(-0.9, 0.46, 0); g.add(coal); g.userData.coal = coal;
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.5, 12), M.wood); log.position.set(0.8, 0.25, 0); g.add(log);
  const anvil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.2), M.metal); anvil.position.set(0.8, 0.58, 0); g.add(anvil);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 8), M.metal); horn.rotation.z = Math.PI / 2; horn.position.set(1.1, 0.6, 0); g.add(horn);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 1 })); b.scale.set(1, 0.6, 1.4); b.position.set(-1.6, 0.18, s * 0.3); g.add(b); }
  const hammer = new THREE.Group(); hammer.add(stick(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, 0, 0), 0.015, M.pole)); const hh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.12), M.metal); hh.position.x = 0.3; hammer.add(hh); hammer.position.set(0.7, 0.67, 0.05); g.add(hammer);
  g.traverse(o => { if (o.isMesh && o !== coal) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
// a big tamarind: a thick short trunk and a wide, dense, dark crown
export function tamarind(seed, s = 1) { const t = shadeTree(seed, { s, neem: true }); t.traverse(o => { if (o.isMesh && o.material?.color && o.geometry.type !== "TubeGeometry" && o.geometry.type !== "CylinderGeometry") { o.material = o.material.clone(); o.material.color.multiplyScalar(0.8); } }); return her(t, "ardeb"); }

/* ---------------- the region ---------------- */
export function buildTamar(scene, statics, { shadows = true } = {}) {
  const R = rng(23), S = TAM, H = tamHeight;
  const put = (o, x, z, ry = 0, y = 0, parent = statics) => { o.position.set(x, H(x, z) + y, z); o.rotation.y = ry; parent.add(o); return o; };
  const out = { spots: S, ticks: [], pods: [] };
  // the hut, its door to the south (toward the yard), a thorn fence round the yard, the great tamarind over it
  put(tukul({ stage: 3, door: -Math.PI / 2, r: 2.4, roofH: 3.0 }), S.hut.x, S.hut.z, 0, -0.1); COLLIDERS.push({ x: S.hut.x, z: S.hut.z, r: 2.7 });
  scene.add(zariba(S.hut.x, S.hut.z + 2, 8.5, Math.PI / 2 + 0.5, Math.PI / 2 + TAU - 0.5, 41));
  put(tamarind(91, 1.9), S.tree.x, S.tree.z, 0.6); COLLIDERS.push({ x: S.tree.x, z: S.tree.z, r: 0.7 });
  put(angareeb(), S.hut.x + 3.6, S.hut.z + 4.2, 0.3); wallRect(S.hut.x + 3.6, S.hut.z + 4.2, 1.95, 0.9, 0.3, 0.05); for (let k = 1; k <= 4; k++) WALLS.at(-k).h = 0.5;
  // the dogs' shade: a low straw roof on four posts, a water trough of clay
  const M = mats(), kg = new THREE.Group();
  for (const [x, z] of [[-1.3, -1], [1.3, -1], [-1.3, 1], [1.3, 1]]) kg.add(stick(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 1.3, z), 0.05, M.pole));
  const kr = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 2.4), M.straw); kr.position.y = 1.36; kg.add(kr); kg.traverse(o => { if (o.isMesh) o.castShadow = true; }); put(kg, S.kennel.x, S.kennel.z, 0.2);
  // the hiding bush, west of the yard gate
  put(bush(7, 1.6), S.hide.x - 1.2, S.hide.z - 1.0, 0); put(bush(8, 1.3), S.hide.x + 0.6, S.hide.z - 1.4, 1);
  // the bush: tamarinds and dom palms with pods beneath, acacias and shrubs scattered
  PODS.forEach(([x, z], i) => { put(tamarind(200 + i, 1.0 + (i % 3) * 0.15), x, z, i); COLLIDERS.push({ x, z, r: 0.45 }); const p = pods(); out.pods.push(put(p, x + 1.6, z + 1.2, i, 0.01, scene)); p.userData.id = "t" + i; });
  for (let i = 0; i < 30; i++) { const a = R() * TAU, d = 12 + R() * 44, x = TAM_BOUNDS.x + Math.cos(a) * d, z = Math.sin(a) * d * 0.9; if (z > 8 && x > 18) continue; if (PODS.some(([px, pz]) => Math.hypot(x - px, z - pz) < 5) || Math.hypot(x - S.hut.x, z - S.hut.z) < 12) continue; put(acacia(320 + i, { s: 0.7 + R() * 0.6, dry: R() < 0.4 }), x, z, R() * TAU); COLLIDERS.push({ x, z, r: 0.3 }); }
  for (let i = 0; i < 46; i++) { const a = R() * TAU, d = 8 + R() * 48, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.hypot(x - S.hut.x, z - S.hut.z) < 9 || Math.hypot(x - S.forge.x, z - S.forge.z) < 6) continue; put(bush(600 + i, 0.5 + R() * 0.7), x, z, R() * TAU); }
  // black boulders along the ridge, the ghoul's lair a dark cleft
  for (let i = 0; i < 44; i++) { const x = -48 + R() * 96, z = S.ridge.z + 4 * Math.sin(x * 0.08) + (R() - 0.5) * 10; const b = boulder(700 + i, 0.8 + R() * 1.8); b.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.45); } }); put(b, x, z, R() * TAU, 0.1); if (z > S.ridge.z - 3) COLLIDERS.push({ x, z, r: b.scale.x * 0.9 }); }
  // the hamlet: the blacksmith's forge and three huts
  out.forge = put(forge(), S.forge.x, S.forge.z, 0.2); COLLIDERS.push({ x: S.forge.x - 0.9, z: S.forge.z, r: 0.7 }, { x: S.forge.x + 0.8, z: S.forge.z, r: 0.35 });
  [[S.hamlet.x + 4, S.hamlet.z - 3, -2.4], [S.hamlet.x - 2, S.hamlet.z + 6, 1.6], [S.hamlet.x + 7, S.hamlet.z + 6, 2.6]].forEach(([x, z, d]) => { put(tukul({ stage: 3, door: d, r: 2.0, roofH: 2.6 }), x, z, 0, -0.1); COLLIDERS.push({ x, z, r: 2.3 }); });
  return out;
}
