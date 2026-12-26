// «مدينة السلطان» — the town on the Nile where the tale of Wad al-Sultan happens.
// River and its green banks to the north, fields, the market square, mud-brick houses with painted iron doors,
// the Sultan's palace (walled courtyard, throne under a shade, kitchen, hen coop), and south-east the
// woodcutter's grass hut among acacia trees. Everything is built in code from shaped primitives.
import * as THREE from "three";
import { mergeGeometries } from "three/addons";
import { her, mats, rng, stick, fbm, sstepX as sstep, COLLIDERS, WALLS, wallRect, tukul, palms, POND } from "./world.js";

const TAU = Math.PI * 2;
/* ---------------- layout ---------------- */
export const NILE = {
  spawn: new THREE.Vector3(0, 0, 12), square: new THREE.Vector3(0, 0, 2),
  palace: new THREE.Vector3(0, 0, 26), gate: new THREE.Vector3(0, 0, 15.6), throne: new THREE.Vector3(0, 0, 33.2),
  sultana: new THREE.Vector3(3.4, 0, 31.2), kitchen: new THREE.Vector3(8.2, 0, 30.4), zeer: new THREE.Vector3(10.6, 0, 33.4), mat: new THREE.Vector3(6.2, 0, 33.6),
  coop: new THREE.Vector3(-8.6, 0, 31), neem: new THREE.Vector3(-4.2, 0, 22.6),
  wazir: new THREE.Vector3(16.3, 0, 5.9), qadi: new THREE.Vector3(-18.6, 0, 5.9),
  river: new THREE.Vector3(-7, 0, -28.5), grove: new THREE.Vector3(-33, 0, -6), woods: new THREE.Vector3(34, 0, 38), hut: new THREE.Vector3(27, 0, 46),
  landing: new THREE.Vector3(-17, 0, -30), sagia: new THREE.Vector3(13, 0, -31.5),
};
export const NILE_BOUNDS = { x: 0, z: 8, r: 62 };
export const WATER_Y = -0.3;
export const zEdge = x => -34 + 3 * Math.sin(x * 0.03) + 1.6 * Math.sin(x * 0.071 + 1);
export const zFar = x => zEdge(x) - 72 + 5 * Math.sin(x * 0.017 + 2);
// ground height: river bed between the two banks, a soft muddy bank, the flood plain, the town terrace, dunes beyond
export function nileHeight(x, z) {
  const zn = zEdge(x), zf = zFar(x);
  if (z < zn && z > zf) { const d = Math.min(zn - z, z - zf); return -0.55 - 1.9 * sstep(0, 9, d); }
  const n = fbm(x * 0.05, z * 0.05, 3);
  if (z <= zf) { const d = zf - z; return THREE.MathUtils.lerp(-0.55, 0.5 + n * 0.4 + 4 * sstep(25, 90, d) * (0.6 + n), sstep(0, 6, d)); }
  const d = z - zn;
  let h = THREE.MathUtils.lerp(-0.55, 0.28 + n * 0.1, sstep(0, 6, d));
  h += 0.18 * sstep(16, 26, d); // the town sits on a low terrace above the fields
  const r = Math.hypot(x - NILE_BOUNDS.x, z - NILE_BOUNDS.z);
  const dunes = Math.pow(1 - Math.abs(fbm(x * 0.012 + 3, z * 0.012, 3)), 2) * 9 + fbm(x * 0.03, z * 0.03, 2) * 2;
  h += dunes * sstep(58, 110, r) * sstep(10, 40, d);
  return h;
}
// signed distance to the water's edge (negative in the river), for the wet sand colour
export function nileWet(x, z) { const zn = zEdge(x), zf = zFar(x); if (z < zn && z > zf) return -Math.min(zn - z, z - zf); return z >= zn ? z - zn : zf - z; }
// earth (1) or sand (0): silt fields and the town's packed earth; open desert stays sand
export function nileDirt(x, z, f) {
  const d = z - zEdge(x); if (d < 0) return 0;
  let e = sstep(2, 6, d) * (1 - sstep(60, 75, Math.abs(x)));
  const town = (1 - sstep(38, 50, Math.abs(x))) * (1 - sstep(44, 56, z)) * 0.9;
  const paths = Math.max(1 - sstep(1.4, 2.6, Math.abs(x)) * 1, 1 - sstep(1.6, 3, Math.abs(z - 2 - (x > 0 ? 0 : 0)))) * (z < 50 ? 1 : 0);
  e = Math.max(e * (d < 26 ? 1 : 0.0), town, paths * 0.9) + f(x * 0.07, z * 0.07, 2) * 0.25;
  // the woodcutter's ground is sandy with patches of earth
  const w = 1 - sstep(10, 18, Math.hypot(x - NILE.woods.x, z - NILE.woods.z)); e = e * (1 - w * 0.6);
  return Math.max(0, Math.min(1, e));
}
export const nileGround = (x, z) => nileHeight(x, z);

/* ---------------- materials ---------------- */
let NM = null;
function canvasTex(w, h, draw, srgb = true, rep = null) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 4; return t;
}
// a Sudanese painted iron door: two leaves, bold frame, diamonds and a sunburst in the top panel
function doorTexture(base, trim, seed) {
  return canvasTex(128, 256, (g, w, h) => {
    const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.strokeStyle = trim; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); g.beginPath(); g.moveTo(w / 2, 5); g.lineTo(w / 2, h - 5); g.stroke();
    // top panels: half sunburst on each leaf
    for (const cx of [w / 4, w * 3 / 4]) {
      g.save(); g.beginPath(); g.rect(cx - w / 4 + 6, 12, w / 2 - 12, 60); g.clip();
      for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; g.strokeStyle = i % 2 ? trim : "rgba(255,255,255,.75)"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, 70); g.lineTo(cx + Math.cos(a) * 60, 70 + Math.sin(a) * 60); g.stroke(); }
      g.restore();
      // lower panels: diamonds
      g.fillStyle = trim; for (let y = 100; y < 230; y += 34) { g.beginPath(); g.moveTo(cx, y); g.lineTo(cx + 16, y + 15); g.lineTo(cx, y + 30); g.lineTo(cx - 16, y + 15); g.closePath(); g.fill(); }
    }
    // weathering: rust specks and paint wear
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${90 + r() * 60},${50 + r() * 30},20,${0.08 + r() * 0.2})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
    g.fillStyle = "#1a1a1a"; g.fillRect(w / 2 + 6, h / 2, 4, 14); // latch
  });
}
// a woven palm-leaf mat (برش) for shades and floors
function matTexture(a = "#d9b97a", b = "#b88d4f", c2 = "#7a2f2a") {
  return canvasTex(128, 128, (g, w) => {
    for (let y = 0; y < w; y += 8) for (let x = 0; x < w; x += 8) { g.fillStyle = (x + y) % 16 ? a : b; g.fillRect(x, y, 8, 8); g.fillStyle = "rgba(60,40,15,.25)"; g.fillRect(x, y + 7, 8, 1); }
    g.fillStyle = c2; for (let y = 24; y < w; y += 48) g.fillRect(0, y, w, 4);
  }, true, [3, 3]);
}
// a carpet with a red field, dark border and gold lozenges (for the throne dais)
function carpetTexture() {
  return canvasTex(256, 256, (g, w) => {
    g.fillStyle = "#8a1d22"; g.fillRect(0, 0, w, w); g.strokeStyle = "#1c2440"; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, w - 22);
    g.strokeStyle = "#E9B85A"; g.lineWidth = 3; g.strokeRect(26, 26, w - 52, w - 52);
    g.fillStyle = "#E9B85A"; for (let y = 60; y < w - 40; y += 46) for (let x = 60; x < w - 40; x += 46) { g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 10, y); g.lineTo(x, y + 14); g.lineTo(x - 10, y); g.closePath(); g.fill(); }
    g.fillStyle = "#1c2440"; g.beginPath(); g.moveTo(w / 2, 70); g.lineTo(w / 2 + 40, w / 2); g.lineTo(w / 2, w - 70); g.lineTo(w / 2 - 40, w / 2); g.closePath(); g.fill();
  });
}
export function leafTexture(h1, h2, seed, l0 = 26) {
  if (seed < 10) return canvasTex(256, 256, (g, w) => { // a spray of small leaves on twigs, round in outline
    const r = rng(seed); g.clearRect(0, 0, w, w); g.strokeStyle = "#5b4a30"; g.lineWidth = 2; g.lineCap = "round";
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + r() * 0.4, R = 70 + r() * 48, bx = Math.cos(a) * R, by = Math.sin(a) * R; g.beginPath(); g.moveTo(128, 128); g.quadraticCurveTo(128 + bx * 0.5 + (r() - 0.5) * 30, 128 + by * 0.5 + (r() - 0.5) * 30, 128 + bx, 128 + by); g.stroke();
      for (let k = 0; k < 34; k++) { const t = 0.18 + r() * 0.88, side = r() < 0.5 ? 1 : -1, x = 128 + bx * t + (r() - 0.5) * 22, y = 128 + by * t + (r() - 0.5) * 22, l = 6 + r() * 6; g.fillStyle = `hsl(${h1 + r() * (h2 - h1)},${34 + r() * 22}%,${l0 + r() * 20}%)`; g.beginPath(); g.ellipse(x, y, l, l * 0.42, a + side * (0.7 + r() * 0.5), 0, TAU); g.fill(); } }
  });
  return canvasTex(128, 128, (g, w) => {
    const r = rng(seed); g.clearRect(0, 0, w, w);
    for (let i = 0; i < 240; i++) { const x = 8 + r() * 112, y = 8 + r() * 112, a = r() * TAU, l = 5 + r() * 7; g.fillStyle = `hsl(${h1 + r() * (h2 - h1)},${35 + r() * 25}%,${22 + r() * 22}%)`; g.beginPath(); g.ellipse(x, y, l, l * 0.38, a, 0, TAU); g.fill(); }
  });
}
// limewash over mud plaster: a pale, softly blotched wall that the colour of each house tints
function limewash() {
  return canvasTex(512, 512, (g, w) => {
    const r = rng(77); g.fillStyle = "#e9e4dc"; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * w, q = 20 + r() * 80, k = r() < 0.5, c = g.createRadialGradient(x, y, 0, x, y, q); c.addColorStop(0, k ? "rgba(255,252,244,.22)" : "rgba(150,128,104,.13)"); c.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = c; for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { g.setTransform(1, 0, 0, 1, dx, dy); g.fillRect(x - q, y - q, q * 2, q * 2); } g.setTransform(1, 0, 0, 1, 0, 0); }
    g.lineWidth = 1; for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(110,85,60,${0.04 + r() * 0.07})`; const x = r() * w, y = r() * w, a = r() * TAU, l = 10 + r() * 34; g.beginPath(); g.arc(x, y, l, a, a + 0.9); g.stroke(); } // hand strokes
  }, true, [2, 1]);
}
// the painted fronts of Nubian houses: four designs in one atlas (1 = door side at 68% of the width), hand-drawn shapes
const MURALS = 4;
function muralAtlas() {
  return canvasTex(1024, 512 * MURALS, (g, W2) => {
    const H = 512, P = [["#1f6f9a", "#c2452d", "#f3b53a", "#fbf6ea"], ["#a02a73", "#1f7a5a", "#f0a02e", "#fbf6ea"], ["#c2452d", "#1f6f9a", "#fbf6ea", "#2a2433"], ["#1f7a5a", "#d9672b", "#f7d25a", "#fbf6ea"]];
    for (let k = 0; k < MURALS; k++) {
      const [a, b, c, d] = P[k], r = rng(400 + k), dx = W2 * 0.68; g.save(); g.translate(0, k * H); g.beginPath(); g.rect(0, 2, W2, H - 4); g.clip();
      const tri = (x, y, q, h, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x, y); g.lineTo(x + q / 2, y - h); g.lineTo(x + q, y); g.fill(); };
      const dia = (x, y, q, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x, y - q); g.lineTo(x + q * 0.7, y); g.lineTo(x, y + q); g.lineTo(x - q * 0.7, y); g.fill(); };
      const plate = (x, y, q) => { [[1, a], [0.8, d], [0.6, b], [0.36, c]].forEach(([m, f]) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, q * m, 0, TAU); g.fill(); }); g.strokeStyle = b; g.lineWidth = 2; for (let i = 0; i < 12; i++) { const n = i / 12 * TAU; g.beginPath(); g.moveTo(x + Math.cos(n) * q * 0.82, y + Math.sin(n) * q * 0.82); g.lineTo(x + Math.cos(n) * q, y + Math.sin(n) * q); g.stroke(); } };
      // the frieze under the roof, and the painted skirt with a zigzag
      for (let i = 0; i < 32; i++) { tri(i * 32, 74, 32, 30, i % 2 ? a : b); } g.fillStyle = c; g.fillRect(0, 78, W2, 6); g.fillStyle = a; g.fillRect(0, 90, W2, 4);
      g.fillStyle = a; g.fillRect(0, H - 92, W2, 92); for (let i = 0; i < 22; i++) tri(i * 47, H - 88, 47, 26, i % 2 ? a : b); g.strokeStyle = c; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 44; i++) g.lineTo(i * 23.5, H - 50 + (i % 2 ? 11 : -11)); g.stroke();
      // the stepped crown over the door with a plate in the middle
      for (let i = 0; i < 5; i++) { g.fillStyle = [a, d, b, d, c][i]; const w = 330 - i * 58; g.fillRect(dx - w / 2, 158 - i * 13, w, 14); } plate(dx, 128, 24);
      for (const s of [-1, 1]) { g.fillStyle = b; g.fillRect(dx + s * 156 - 9, 172, 18, H - 264); for (let y = 190; y < H - 105; y += 30) dia(dx + s * 156, y, 10, c); }
      // around the window
      const wx = W2 * 0.24; g.strokeStyle = b; g.lineWidth = 9; g.strokeRect(wx - 92, 112, 184, 176); for (let i = 0; i < 9; i++) { dia(wx - 84 + i * 21, 304, 9, i % 2 ? a : c); }
      // pictures of the river and the desert on the open wall
      const mx = W2 * 0.43, my = 246;
      if (k === 0) { g.fillStyle = b; g.beginPath(); g.moveTo(mx - 68, 342); g.quadraticCurveTo(mx - 20, 318, mx + 26, 334); g.lineTo(mx + 74, 330); g.lineTo(mx + 28, 350); g.quadraticCurveTo(mx - 20, 364, mx - 96, 352); g.fill(); for (const q of [-34, 14]) { g.fillRect(mx + q, 348, 7, 20); } g.fillStyle = d; g.beginPath(); g.arc(mx + 32, 334, 3.5, 0, TAU); g.fill(); plate(mx, my - 40, 44); }
      if (k === 1) { g.fillStyle = b; g.fillRect(mx - 5, my - 30, 10, 140); for (let i = 0; i < 9; i++) { const n = Math.PI + i / 8 * Math.PI; g.strokeStyle = b; g.lineWidth = 7; g.beginPath(); g.moveTo(mx, my - 30); g.quadraticCurveTo(mx + Math.cos(n) * 42, my - 40 + Math.sin(n) * 46, mx + Math.cos(n) * 66, my - 14 + Math.sin(n) * 30); g.stroke(); } g.fillStyle = c; for (const q of [-14, 0, 14]) { g.beginPath(); g.arc(mx + q, my - 12, 7, 0, TAU); g.fill(); } }
      if (k === 2) { g.fillStyle = a; g.beginPath(); g.arc(mx, my - 24, 46, 0.7, TAU - 0.7, false); g.arc(mx + 20, my - 24, 34, TAU - 0.9, 0.9, true); g.fill(); g.beginPath(); for (let i = 0; i < 10; i++) { const n = i / 10 * TAU - Math.PI / 2, q = i % 2 ? 8 : 20; g.lineTo(mx + 34 + Math.cos(n) * q, my - 24 + Math.sin(n) * q); } g.fillStyle = b; g.fill(); for (let i = 0; i < 5; i++) dia(mx - 60 + i * 30, 340, 16, i % 2 ? a : b); }
      if (k === 3) { for (const s of [-1, 1]) { g.fillStyle = s < 0 ? a : b; g.beginPath(); g.ellipse(mx + s * 34, my + 60, 26, 15, s * 0.2, 0, TAU); g.fill(); g.beginPath(); g.arc(mx + s * 14, my + 44, 10, 0, TAU); g.fill(); g.beginPath(); g.moveTo(mx + s * 52, my + 56); g.lineTo(mx + s * 82, my + 46); g.lineTo(mx + s * 78, my + 72); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(mx + s * 5, my + 42); g.lineTo(mx - s * 3, my + 46); g.lineTo(mx + s * 5, my + 50); g.fill(); } plate(mx, my - 40, 42); }
      // sun-faded paint
      g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.7})`; g.fillRect(r() * W2, r() * H, 1 + r() * 4, 1 + r() * 3); } g.restore();
    }
  });
}
function nmats() {
  if (NM) return NM;
  const M = mats(), LW = limewash();
  NM = {
    ...Object.fromEntries(Object.entries({ plaster: 0xf0bd78, lime: 0xf1e8d8, red: 0xd98658, sky: 0x9fd0d8, rose: 0xf0b49c }).map(([k, c]) => [k, new THREE.MeshStandardMaterial({ map: LW, normalMap: M.mud.normalMap, normalScale: new THREE.Vector2(0.55, 0.55), color: c, roughness: 0.95 })])),
    mural: new THREE.MeshStandardMaterial({ map: muralAtlas(), alphaTest: 0.5, roughness: 0.92 }),
    trimW: new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.9 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x6b4728, roughness: 0.75 }), woodL: new THREE.MeshStandardMaterial({ color: 0x9c7348, roughness: 0.8 }),
    mat: new THREE.MeshStandardMaterial({ map: matTexture(), roughness: 1, side: THREE.DoubleSide }),
    carpet: new THREE.MeshStandardMaterial({ map: carpetTexture(), roughness: 1 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.35, metalness: 0.8 }),
    clay: new THREE.MeshStandardMaterial({ color: 0xb4643a, roughness: 0.8 }), clayDark: new THREE.MeshStandardMaterial({ color: 0x7c3f22, roughness: 0.6 }),
    rope: M.rope, pole: M.pole, straw: M.straw, rock: M.rock, thatch: M.thatch,
    acacia: new THREE.MeshStandardMaterial({ map: leafTexture(70, 95, 4), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 }),
    neem: new THREE.MeshStandardMaterial({ map: leafTexture(74, 104, 8, 25), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85 }),
    crop: new THREE.MeshStandardMaterial({ map: leafTexture(85, 120, 12), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 }),
    bark: new THREE.MeshStandardMaterial({ map: barkTexture(), roughness: 0.95 }), barkDry: new THREE.MeshStandardMaterial({ color: 0x8a7458, roughness: 1 }),
    hull: new THREE.MeshStandardMaterial({ color: 0x3a5d74, roughness: 0.6 }), hullIn: new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.8, side: THREE.DoubleSide }),
    sail: new THREE.MeshStandardMaterial({ color: 0xefe7d6, roughness: 0.95, side: THREE.DoubleSide }),
  };
  return NM;
}
const shadowAll = (g, cast = true) => { g.traverse(o => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = true; } }); return g; };

/* ---------------- buildings ---------------- */
// a flat-roofed mud house: plaster walls, a parapet with a white band, a painted iron door, small barred windows
export function house({ w = 5.5, d = 4.4, h = 3.1, mat = "plaster", door = ["#2f5d8a", "#F2C14E"], seed = 1, crenel = false } = {}) {
  const N = nmats(), g = new THREE.Group(), body = N[mat === "plaster" ? ["plaster", "sky", "plaster", "rose"][seed % 4] : mat];
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), body); box.position.y = h / 2; g.add(box);
  const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.16, d + 0.08), N.trimW); band.position.y = h - 0.05; g.add(band);
  const par = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.45, d + 0.04), body); par.position.y = h + 0.2; g.add(par);
  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.32, d + 0.16), N.red); base.position.y = 0.16; g.add(base);
  if (crenel) { // stepped merlons along the front
    const geo = new THREE.BoxGeometry(0.34, 0.36, 0.22); for (let x = -w / 2 + 0.3; x <= w / 2 - 0.25; x += 0.62) { const m = new THREE.Mesh(geo, N.trimW); m.position.set(x, h + 0.6, d / 2 - 0.02); g.add(m); }
  }
  // the painted front
  { const k = seed % MURALS, pg = new THREE.PlaneGeometry(w - 0.04, h - 0.18), uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, (MURALS - 1 - k + uv.getY(i)) / MURALS); const mu = new THREE.Mesh(pg, N.mural); mu.position.set(0, (h - 0.18) / 2 + 0.02, d / 2 + 0.008); g.add(mu); }
  // the mastaba: a mud bench beside the door
  { const L = w * 0.4, mb = new THREE.Mesh(new THREE.BoxGeometry(L, 0.42, 0.5), body); mb.position.set(-w / 2 + L / 2 + 0.1, 0.21, d / 2 + 0.25); g.add(mb); const t = new THREE.Mesh(new THREE.BoxGeometry(L + 0.04, 0.05, 0.54), N.trimW); t.position.set(mb.position.x, 0.44, mb.position.z); g.add(t); }
  // the door on the front (+z) face
  const dm = new THREE.MeshStandardMaterial({ map: doorTexture(door[0], door[1], seed), roughness: 0.55, metalness: 0.35 });
  const dr = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 2.15), dm); dr.position.set(w * 0.18, 1.12, d / 2 + 0.03); g.add(dr);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.35, 0.08), N.trimW); frame.position.set(w * 0.18, 1.17, d / 2 - 0.02); g.add(frame);
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 0.5), N.red); step.position.set(w * 0.18, 0.09, d / 2 + 0.25); g.add(step);
  // windows: dark opening, wooden shutters, a white surround
  for (const x of [-w * 0.26, w * 0.42].slice(0, w > 4.6 ? 2 : 1)) {
    if (Math.abs(x - w * 0.18) < 1.2) continue;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ color: 0x1b140f, roughness: 1 })); win.position.set(x, 1.85, d / 2 + 0.032); g.add(win);
    const sur = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.82, 0.05), N.trimW); sur.position.set(x, 1.85, d / 2 - 0.0); g.add(sur);
    for (let i = -1; i <= 1; i++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.6, 0.025), N.wood); bar.position.set(x + i * 0.16, 1.85, d / 2 + 0.05); g.add(bar); }
  }
  // roof drain spouts (مزاريب)
  for (const x of [-w / 2 + 0.6, w / 2 - 0.6]) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.55, 6), N.wood); sp.rotation.x = Math.PI / 2; sp.position.set(x, h - 0.1, d / 2 + 0.25); g.add(sp); }
  return her(shadowAll(g), "jalous");
}
// the palace enclosure: thick walls with white crenellations, round corner towers, an arched gate with studded doors
export function palace() {
  const N = nmats(), g = new THREE.Group(); const W = 26, D = 20, H = 3.8, T = 0.6; const gateW = 3.4;
  const seg = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), m = new THREE.Mesh(new THREE.BoxGeometry(L, H, T), N.plaster); m.position.set((x0 + x1) / 2, H / 2, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); g.add(m);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(L, 0.14, T + 0.1), N.trimW); cap.position.set(m.position.x, H, m.position.z); cap.rotation.y = m.rotation.y; g.add(cap);
    const n = Math.floor(L / 0.9); const geo = new THREE.ConeGeometry(0.26, 0.55, 4); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, c = new THREE.Mesh(geo, N.trimW); c.position.set(x0 + (x1 - x0) * t, H + 0.32, z0 + (z1 - z0) * t); c.rotation.y = Math.PI / 4 + m.rotation.y; g.add(c); }
  };
  const x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
  seg(x0, z0, -gateW / 2 - 0.6, z0); seg(gateW / 2 + 0.6, z0, x1, z0); seg(x1, z0, x1, z1); seg(x1, z1, x0, z1); seg(x0, z1, x0, z0);
  for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) {
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.3, H + 1.6, 18), N.plaster); tw.position.set(x, (H + 1.6) / 2, z); g.add(tw);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.22, 18), N.trimW); b.position.set(x, H + 1.0, z); g.add(b);
    const top = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.9, 18), N.trimW); top.position.set(x, H + 2.05, z); g.add(top);
  }
  // a painted band of triangles inside and outside the front wall
  { const shp = new THREE.BufferGeometry(), v = [], q = 0.5; const L = (W - gateW - 2.6) / 2; for (const s of [-1, 1]) for (const f of [-1, 1]) for (let i = 0; i * q < L - q; i++) { const x = s * (gateW / 2 + 1.4 + i * q), z = z0 + f * (T / 2 + 0.012), y = 2.7; const A = [x, y, z], B2 = [x + s * q, y, z], C = [x + s * q / 2, y + 0.42, z]; v.push(...(s * f > 0 ? [...A, ...B2, ...C] : [...B2, ...A, ...C])); }
    shp.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); shp.computeVertexNormals(); g.add(new THREE.Mesh(shp, new THREE.MeshStandardMaterial({ color: 0xa8392a, roughness: 0.95, side: THREE.DoubleSide }))); }
  // gate: two tall pylons and an arch, a white trim band, the doors swung inward
  for (const s of [-1, 1]) {
    const py = new THREE.Mesh(new THREE.BoxGeometry(1.2, H + 1.9, 1.3), N.plaster); py.position.set(s * (gateW / 2 + 0.6), (H + 1.9) / 2, z0); g.add(py);
    const pc = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.2, 1.42), N.trimW); pc.position.set(py.position.x, H + 1.9, z0); g.add(pc);
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 4), N.trimW); m.position.set(py.position.x + (k - 1) * 0.4, H + 2.25, z0); m.rotation.y = Math.PI / 4; g.add(m); }
    const door = new THREE.Mesh(new THREE.BoxGeometry(gateW / 2, 2.9, 0.12), N.wood); door.position.set(s * (gateW / 2 + 0.05) - s * 0.0, 1.45, z0 + 0.95); door.rotation.y = s * 1.35; door.position.x = s * (gateW / 2 - 0.15); door.position.z = z0 + gateW / 4 + 0.3; g.add(door);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), N.gold); st.position.set(-gateW / 4 + 0.25 + j * 0.55, 0.5 + i * 0.65, 0.07); door.add(st); }
  }
  const archShape = new THREE.Shape(); archShape.moveTo(-gateW / 2 - 1.2, 0); archShape.lineTo(gateW / 2 + 1.2, 0); archShape.lineTo(gateW / 2 + 1.2, 1.6); archShape.lineTo(-gateW / 2 - 1.2, 1.6); archShape.closePath();
  const hole = new THREE.Path(); hole.moveTo(-gateW / 2, 0); hole.lineTo(gateW / 2, 0); hole.quadraticCurveTo(gateW / 2, 1.1, 0, 1.25); hole.quadraticCurveTo(-gateW / 2, 1.1, -gateW / 2, 0); archShape.holes.push(hole);
  const arch = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape, { depth: 1.3, bevelEnabled: false }), N.plaster); arch.position.set(0, 3.0, z0 - 0.65); g.add(arch);
  const archT = new THREE.Mesh(new THREE.BoxGeometry(gateW + 2.5, 0.18, 1.42), N.trimW); archT.position.set(0, 4.65, z0); g.add(archT);
  shadowAll(g);
  return { group: g, W, D, gateW };
}
// the Sultan's throne under a shade of poles and palm mats, on a carpeted dais
export function throne() {
  const N = nmats(), g = new THREE.Group();
  const dais = new THREE.Mesh(new THREE.BoxGeometry(5, 0.32, 3.2), N.red); dais.position.y = 0.16; g.add(dais);
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.6), N.carpet); carpet.rotation.x = -Math.PI / 2; carpet.position.y = 0.325; g.add(carpet);
  // the chair: carved frame, cushioned seat, gold finials; its seat is at 0.47 m above the dais
  const ch = new THREE.Group(); ch.position.set(0, 0.32, 0.55); g.add(ch);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.7), N.wood); seat.position.y = 0.4; ch.add(seat);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.62), new THREE.MeshStandardMaterial({ color: 0x1f6d6a, roughness: 0.9 })); cushion.position.y = 0.48; ch.add(cushion);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.2, 0.1), N.wood); back.position.set(0, 1.0, -0.33); ch.add(back);
  const backC = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.8), N.carpet); backC.position.set(0, 1.0, -0.275); ch.add(backC);
  for (const x of [-0.45, 0.45]) { for (const z of [-0.3, 0.3]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.4, 8), N.wood); l.position.set(x, 0.2, z); ch.add(l); }
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.66), N.wood); arm.position.set(x, 0.72, 0); ch.add(arm);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), N.wood); post.position.set(x, 0.57, 0.28); ch.add(post);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), N.gold); fin.position.set(x, 1.63, -0.33); ch.add(fin); }
  // shade (راكوبة): six poles, beams, a mat roof
  for (const x of [-2.3, 0, 2.3]) for (const z of [-1.4, 1.4]) g.add(stick(new THREE.Vector3(x, 0.3, z), new THREE.Vector3(x, 3.1, z), 0.07, N.pole));
  for (const z of [-1.4, 1.4]) g.add(stick(new THREE.Vector3(-2.5, 3.05, z), new THREE.Vector3(2.5, 3.05, z), 0.06, N.pole));
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.4), N.mat); roof.rotation.x = -Math.PI / 2; roof.position.y = 3.16; g.add(roof);
  const fringe = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.18, 3.4), N.straw); fringe.position.y = 3.2; fringe.scale.y = 0.5; g.add(fringe);
  shadowAll(g);
  return { group: g, seatY: 0.32 + 0.47, seatZ: 0.55 };
}
// the angareeb: a wooden bed-frame strung with rope, used as a seat (seat at about 0.47 m)
export function angareeb() {
  const N = nmats(), g = new THREE.Group();
  for (const x of [-0.9, 0.9]) for (const z of [-0.42, 0.42]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.48, 8), N.woodL); l.position.set(x, 0.24, z); g.add(l); }
  for (const z of [-0.42, 0.42]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.95, 8), N.woodL); r.rotation.z = Math.PI / 2; r.position.set(0, 0.43, z); g.add(r); }
  for (const x of [-0.9, 0.9]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8), N.woodL); r.rotation.x = Math.PI / 2; r.position.set(x, 0.43, 0); g.add(r); }
  const web = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.82), new THREE.MeshStandardMaterial({ map: matTexture("#d8c39a", "#c2a878", "#8a5a32"), roughness: 1, side: THREE.DoubleSide })); web.rotation.x = -Math.PI / 2; web.position.y = 0.44; g.add(web);
  return her(shadowAll(g), "angareb");
}
// clay water jars in a wooden stand (مزيرة), each with a lid and a dark damp bottom
export function zeerStand() {
  const N = nmats(), g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector2(0.06 + 0.32 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.95) * (t > 0.9 ? 0.55 : 1), t * 0.85)); }
  const jg = new THREE.LatheGeometry(pts, 22);
  for (const x of [-0.45, 0.45]) {
    const j = new THREE.Mesh(jg, N.clay); j.position.set(x, 0.22, 0); g.add(j);
    const wet = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8, 0, TAU, Math.PI * 0.55, Math.PI * 0.45), N.clayDark); wet.position.set(x, 0.42, 0); wet.scale.set(1.5, 1, 1.5); g.add(wet);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 16), N.woodL); lid.position.set(x, 1.09, 0); g.add(lid);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.08, 10, 1, true), N.gold); cup.position.set(x + 0.08, 1.15, 0); g.add(cup);
  }
  for (const x of [-0.92, 0.92]) for (const z of [-0.3, 0.3]) g.add(stick(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 0.95, z), 0.04, N.wood));
  for (const y of [0.25, 0.7]) for (const z of [-0.3, 0.3]) g.add(stick(new THREE.Vector3(-0.95, y, z), new THREE.Vector3(0.95, y, z), 0.03, N.wood));
  return her(shadowAll(g), "zeer");
}
// the kitchen hearth: three stones (لدايات) holding a pot over a small fire
export function hearth() {
  const N = nmats(), g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.4; const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), N.rock); s.position.set(Math.cos(a) * 0.28, 0.12, Math.sin(a) * 0.28); s.scale.set(1, 1.3, 1); g.add(s); }
  const ash = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), new THREE.MeshStandardMaterial({ color: 0x3a3330, roughness: 1 })); ash.rotation.x = -Math.PI / 2; ash.position.y = 0.01; g.add(ash);
  return her(shadowAll(g), "kanoon");
}
// a palm-leaf fan (هبّابة) hung on the kitchen wall
export function fanMesh() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ map: matTexture("#d9b97a", "#c49a5a", "#2f6d4a"), roughness: 1, side: THREE.DoubleSide });
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.13, 0.02); s.quadraticCurveTo(0.17, 0.16, 0.12, 0.28); s.lineTo(-0.12, 0.28); s.quadraticCurveTo(-0.17, 0.16, -0.13, 0.02); s.closePath();
  const f = new THREE.Mesh(new THREE.ShapeGeometry(s), m); f.position.y = 0.16; g.add(f);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), nmats().woodL); h.position.y = 0.08; g.add(h);
  return g;
}
// a cloth bundle (صُرّة) tied at the top
export function bundleMesh(color = 0xC8501E) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), m); b.scale.set(1, 0.75, 1); b.position.y = 0.075; g.add(b);
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.08, 8), m); knot.position.y = 0.17; g.add(knot);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 6), m); ear.position.set(s * 0.035, 0.2, 0); ear.rotation.z = -s * 0.9; g.add(ear); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
// a boiled egg; `half` gives an egg cut lengthwise, showing the white and the yolk
export function eggMesh(half = false) {
  const shell = new THREE.MeshStandardMaterial({ color: 0xf2e7d2, roughness: 0.55 });
  if (!half) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 10), shell); e.scale.set(1, 1.3, 1); e.castShadow = true; return e; }
  const g = new THREE.Group();
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 10, 0, Math.PI), shell); e.scale.set(1, 1.3, 1); g.add(e);
  const cut = new THREE.Mesh(new THREE.CircleGeometry(0.027, 14), new THREE.MeshStandardMaterial({ color: 0xfbf8f0, roughness: 0.7 })); cut.scale.set(1, 1.3, 1); g.add(cut);
  const yolk = new THREE.Mesh(new THREE.CircleGeometry(0.013, 12), new THREE.MeshStandardMaterial({ color: 0xf0b429, roughness: 0.6 })); yolk.position.z = 0.001; g.add(yolk);
  cut.rotation.y = yolk.rotation.y = Math.PI / 2; cut.position.x = 0.0005; yolk.position.set(0.001, 0, 0);
  return g;
}
// a straw nest in the coop holding one egg
export function nest() {
  const N = nmats(), g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.055, 6, 14), N.straw); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; g.add(ring);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), N.straw); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.02; g.add(floor);
  const e = eggMesh(); e.position.y = 0.055; e.rotation.z = 1.2; g.add(e); g.userData.egg = e;
  return shadowAll(g);
}
// the hen coop: a low mud wall with a mat roof over one half
export function coop() {
  const N = nmats(), g = new THREE.Group();
  const add = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, d), N.plaster); m.position.set(x, 0.45, z); g.add(m); };
  add(5, 0.3, 0, -1.7); add(0.3, 3.4, -2.5, 0); add(0.3, 3.4, 2.5, 0); add(1.6, 0.3, -1.7, 1.7); add(1.6, 0.3, 1.7, 1.7);
  for (const x of [-2.4, 2.4]) g.add(stick(new THREE.Vector3(x, 0.9, -1.7), new THREE.Vector3(x, 1.8, -1.7), 0.05, N.pole), stick(new THREE.Vector3(x, 0.9, -0.2), new THREE.Vector3(x, 1.6, -0.2), 0.05, N.pole));
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.7), N.mat); roof.rotation.x = -Math.PI / 2 + 0.2; roof.position.set(0, 1.72, -0.95); g.add(roof);
  return shadowAll(g);
}
// a market stall: four poles, a mat shade, a low table with produce
export function stall(seed, goods = "onion") {
  const N = nmats(), g = new THREE.Group(), r = rng(seed);
  for (const x of [-1.2, 1.2]) for (const z of [-0.9, 0.9]) g.add(stick(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 2.4 + (z > 0 ? 0 : 0.2), z), 0.05, N.pole));
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.2), N.mat); roof.rotation.x = -Math.PI / 2 + 0.09; roof.position.y = 2.5; g.add(roof);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.1), N.woodL); top.position.set(0, 0.7, 0.2); g.add(top);
  for (const x of [-1, 1]) for (const z of [-0.3, 0.7]) g.add(stick(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 0.68, z), 0.035, N.wood));
  const col = { onion: [0x8a3a6a, 0xb0567f], tomato: [0xc8321e, 0xe0542e], lemon: [0xd8c23a, 0xe8d65a], dates: [0x6a2a12, 0x8a3e16] }[goods];
  const geo = new THREE.SphereGeometry(0.05, 8, 6), mat = new THREE.MeshStandardMaterial({ color: col[0], roughness: 0.6 }), mat2 = new THREE.MeshStandardMaterial({ color: col[1], roughness: 0.6 });
  for (let p = 0; p < 3; p++) for (let i = 0; i < 18; i++) { const a = r() * TAU, d = r() * 0.22, m = new THREE.Mesh(geo, i % 3 ? mat : mat2); m.position.set(-0.7 + p * 0.7 + Math.cos(a) * d, 0.78 + (0.22 - d) * 0.6, 0.2 + Math.sin(a) * d * 0.8); g.add(m); }
  // a clay pot and a basket beside the stall, a toub hanging from the beam
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), N.clay); pot.scale.y = 1.1; pot.position.set(1.5, 0.27, 0.6); g.add(pot);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), new THREE.MeshStandardMaterial({ color: [0x1f6d6a, 0xc8501e, 0x7a4a9a, 0xe9b85a][seed % 4], roughness: 0.95, side: THREE.DoubleSide })); cloth.position.set(-0.6, 1.75, -0.9); g.add(cloth);
  return shadowAll(g);
}

/* ---------------- trees and fields ---------------- */
// leaf clusters for a canopy: flattened spheres of crossed leaf cards, merged into one geometry
export function canopy(points, flat, size, seed) {
  const r = rng(seed), parts = [], c = points.reduce((o, p) => [o[0] + p[0] / points.length, Math.min(o[1], p[1]), o[2] + p[2] / points.length], [0, 1e9, 0]), v = new THREE.Vector3();
  for (const [x, y, z, s] of points) for (let k = 0; k < 9; k++) {
    const q = size * s * (0.4 + r() * 0.22), p = new THREE.PlaneGeometry(q, q); p.rotateX(-Math.PI / 2 + (r() - 0.5) * (flat < 0.5 ? 1.3 : 2.6)); p.rotateY(r() * TAU);
    const a = r() * TAU, d = Math.sqrt(r()) * size * 0.52 * s, px = x + Math.cos(a) * d, py = y + (r() - 0.5) * size * flat * s, pz = z + Math.sin(a) * d; p.translate(px, py, pz);
    v.set(px - c[0], (py - c[1]) * 1.4 + 0.8, pz - c[2]).normalize(); const n = p.attributes.normal; for (let i = 0; i < 4; i++) n.setXYZ(i, v.x * 0.75, v.y * 0.75 + 0.35, v.z * 0.75); parts.push(p);
  }
  return mergeGeometries(parts);
}
// furrowed bark: long dark cracks between pale grey-brown ridges
function barkTexture() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"), r = rng(31); g.fillStyle = "#7d6450"; g.fillRect(0, 0, 256, 256); g.lineCap = "round";
  for (let i = 0; i < 420; i++) { const x = r() * 256, y = r() * 256, l = 20 + r() * 60, b = (r() - 0.5) * 10; g.strokeStyle = i % 5 < 3 ? "rgba(44,30,22,.5)" : "rgba(190,165,140,.35)"; g.lineWidth = 1 + r() * 3.2; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.beginPath(); g.moveTo(y + ox, x + oy); g.quadraticCurveTo(y + ox + l / 2, x + oy + b, y + ox + l, x + oy); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 4; return t;
}
// a bough: a bent tube that thins toward its end
export function bough(a, b, r0, r1, sag, mat, side = 0) {
  const m = a.clone().lerp(b, 0.5); m.y += sag; m.x += side; m.z -= side * 0.6; const c = new THREE.QuadraticBezierCurve3(a, m, b), n = r0 > 0.07 ? 8 : 4, k = r0 > 0.2 ? 11 : r0 > 0.07 ? 8 : 5, t = new THREE.TubeGeometry(c, n, 1, k), P = t.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { const h = Math.floor(i / (k + 1)) / n, q = c.getPointAt(h), R = r0 + (r1 - r0) * h; v.fromBufferAttribute(P, i).sub(q).multiplyScalar(R).add(q); P.setXYZ(i, v.x, v.y, v.z); }
  return new THREE.Mesh(t, mat);
}
// a flared foot where the trunk meets the ground
function foot(r, h, mat) { const g = new THREE.CylinderGeometry(r * 0.94, r * 1.7, h, 11, 3, true), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * 0.3, u.getX(i)); return new THREE.Mesh(g, mat).translateY(h / 2 - 0.12); }
function branchesTo(ends, base, rad, mat, g) { for (const e of ends) g.add(stick(base, e, rad, mat)); }
// umbrella thorn acacia (طلح/سنط): forked crooked trunk, a wide flat crown; `dry` leaves only bare branches
export function acacia(seed, { dry = false, s = 1 } = {}) {
  const N = nmats(), g = new THREE.Group(), r = rng(seed); const H = (3.4 + r() * 1.4) * s;
  const fork = new THREE.Vector3((r() - 0.5) * 0.4, H * 0.45, (r() - 0.5) * 0.4);
  const B = dry ? N.barkDry : N.bark, low = fork.clone().multiplyScalar(0.82); g.add(foot(0.17 * s, 0.4 * s, B), bough(new THREE.Vector3(0, -0.1, 0), fork, 0.18 * s, 0.13 * s, 0, B, (r() - 0.5) * 0.35));
  const tops = [];
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + r() * 0.8, d = (1.2 + r() * 1.3) * s; const e = new THREE.Vector3(Math.cos(a) * d, H * (0.82 + r() * 0.15), Math.sin(a) * d); g.add(bough(low, e, 0.115 * s, 0.05 * s, 0.35 * s, B)); tops.push(e);
    for (let k = 0; k < 2; k++) { const e2 = e.clone().add(new THREE.Vector3((r() - 0.5) * 1.4 * s, 0.25 + r() * 0.3, (r() - 0.5) * 1.4 * s)); g.add(bough(e, e2, 0.048 * s, 0.018 * s, 0.05, B)); tops.push(e2); } }
  if (!dry) { const pts = tops.map(t => [t.x, t.y + 0.15, t.z, 1.2 + r() * 0.5]); const c = new THREE.Mesh(canopy(pts, 0.25, 1.9 * s, seed), N.acacia); g.add(c); }
  g.userData.h = H; return her(shadowAll(g), "hashab");
}
// a big shade tree (haraz / neem): thick trunk and a dense round crown
export function shadeTree(seed, { s = 1, neem = true } = {}) {
  const N = nmats(), g = new THREE.Group(), r = rng(seed); const H = 4.4 * s;
  const top = new THREE.Vector3(0, H * 0.55, 0); g.add(foot(0.34 * s, 0.6 * s, N.bark), bough(new THREE.Vector3(0, -0.1, 0), top, 0.36 * s, 0.27 * s, 0, N.bark, (r() - 0.5) * 0.3));
  const pts = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + r(), d = 1.6 * s; const e = new THREE.Vector3(Math.cos(a) * d, H * (0.8 + r() * 0.2), Math.sin(a) * d); g.add(bough(top.clone().multiplyScalar(0.84), e, 0.22 * s, 0.07 * s, 0.4 * s, N.bark)); pts.push([e.x, e.y, e.z, 1.5]); }
  for (let i = 0; i < 14; i++) { const a = r() * TAU, d = r() * 2.6 * s; pts.push([Math.cos(a) * d, H * (0.85 + r() * 0.45), Math.sin(a) * d, 1.3 + r() * 0.6]); }
  const c = new THREE.Mesh(canopy(pts, 0.8, 2.0 * s, seed + 5), neem ? N.neem : N.acacia); g.add(c);
  return shadowAll(g);
}
// rows of young crops (beans, onions) on the silt fields
export function fields(scene, rects, seed = 3, avoid = []) {
  const N = nmats(), r = rng(seed), places = [];
  for (const [x0, z0, x1, z1] of rects) for (let z = z0; z < z1; z += 0.9) for (let x = x0; x < x1; x += 0.55 + r() * 0.15) { if (avoid.some(([p, rr]) => Math.hypot(x - p.x, z - p.z) < rr)) continue; places.push([x + (r() - 0.5) * 0.12, z + (r() - 0.5) * 0.1, 0.5 + r() * 0.4]); }
  const parts = []; for (let k = 0; k < 3; k++) { const p = new THREE.PlaneGeometry(0.5, 0.42); p.translate(0, 0.21, 0); p.rotateY(k * Math.PI / 3); parts.push(p); }
  const geo = mergeGeometries(parts); const nn = geo.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0);
  const im = new THREE.InstancedMesh(geo, N.crop, places.length); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  places.forEach(([x, z, sc], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * TAU); s.setScalar(sc); m.compose(new THREE.Vector3(x, nileHeight(x, z) - 0.02, z), q, s); im.setMatrixAt(i, m); });
  im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); return im;
}

/* ---------------- river things ---------------- */
// a Nile sailing boat moored at the bank: planked hull, a mast, the long yard with its furled sail
export function felucca() {
  const N = nmats(), g = new THREE.Group();
  const L = 6.4, B = 1.7, D = 0.8, pos = [], idx = [], S = 16;
  for (let i = 0; i <= S; i++) { const t = i / S, x = (t - 0.5) * L, w = B / 2 * Math.pow(Math.sin(Math.PI * (0.06 + t * 0.88)), 0.7), sheer = 0.25 * Math.pow(Math.abs(t - 0.5) * 2, 2);
    for (let j = 0; j <= 6; j++) { const a = j / 6 * Math.PI; pos.push(x, D * 0.5 + sheer - Math.sin(a) * D * (0.4 + 0.6 * w / (B / 2)), Math.cos(a) * w); } }
  for (let i = 0; i < S; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j, b = a + 7; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); hg.setIndex(idx); hg.computeVertexNormals();
  const hull = new THREE.Mesh(hg, N.hull); g.add(hull); const inner = new THREE.Mesh(hg, N.hullIn); inner.scale.set(0.98, 0.97, 0.94); inner.position.y = 0.02; g.add(inner);
  const gun = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 4, 40), N.wood); gun.scale.set(L / 2 * 0.94, B / 2 * 0.95, 1); gun.rotation.x = Math.PI / 2; gun.position.y = D * 0.52; g.add(gun);
  for (const x of [-1.6, 0, 1.6]) { const th = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, B * 0.85), N.woodL); th.position.set(x, D * 0.35, 0); g.add(th); }
  const mast = new THREE.Vector3(1.2, D * 0.3, 0); g.add(stick(mast, new THREE.Vector3(1.2, 6.2, 0), 0.07, N.woodL));
  const y0 = new THREE.Vector3(-2.8, 1.4, 0.1), y1 = new THREE.Vector3(3.6, 7.2, 0.1); g.add(stick(y0, y1, 0.05, N.woodL));
  const furl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, y0.distanceTo(y1) * 0.9, 10), N.sail); furl.position.copy(y0).lerp(y1, 0.5); furl.position.z = 0.2; furl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), y1.clone().sub(y0).normalize()); g.add(furl);
  return shadowAll(g);
}
// the sagia: a wooden water wheel with clay pots on its rim, turning slowly over the bank
export function sagia() {
  const N = nmats(), g = new THREE.Group(), wheel = new THREE.Group(); wheel.position.y = 2.1; g.add(wheel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.07, 6, 40), N.wood); wheel.add(rim);
  const rim2 = rim.clone(); rim2.position.z = 0.5; wheel.add(rim2);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; for (const z of [0, 0.5]) wheel.add(stick(new THREE.Vector3(0, 0, z), new THREE.Vector3(Math.cos(a) * 1.8, Math.sin(a) * 1.8, z), 0.04, N.wood)); }
  const potG = new THREE.SphereGeometry(0.13, 10, 8); potG.scale(1, 1.25, 1);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, p = new THREE.Mesh(potG, N.clay); p.position.set(Math.cos(a) * 1.92, Math.sin(a) * 1.92, 0.25); p.rotation.z = a; wheel.add(p); }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.6, 10), N.wood); axle.rotation.x = Math.PI / 2; axle.position.set(0, 0, 0.25); wheel.add(axle);
  for (const z of [-0.5, 1.0]) { g.add(stick(new THREE.Vector3(-1.1, 0, z), new THREE.Vector3(0, 2.2, z), 0.08, N.wood)); g.add(stick(new THREE.Vector3(1.1, 0, z), new THREE.Vector3(0, 2.2, z), 0.08, N.wood)); }
  const trough = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 3), N.plaster); trough.position.set(0, 2.0, 2.0); g.add(trough);
  g.userData.tick = (t, dt) => { wheel.rotation.z -= dt * 0.35; };
  return her(shadowAll(g), "sagia");
}

/* ---------------- whole region ---------------- */
// builds the town into `statics` (merged later) and returns the parts that change or move
export function buildNile(scene, statics, { palmsQ = 60, lod = true, shadows = true } = {}) {
  const N = nmats(), R = rng(17);
  POND.y = WATER_Y;
  const put = (o, x, z, ry = 0, y = 0, parent = statics) => { o.position.set(x, nileHeight(x, z) + y, z); o.rotation.y = ry; parent.add(o); return o; };
  const out = { ticks: [], spots: NILE };
  // palace
  const P = palace(); put(P.group, NILE.palace.x, NILE.palace.z, 0, -0.05);
  const px0 = NILE.palace.x - P.W / 2, px1 = NILE.palace.x + P.W / 2, pz0 = NILE.palace.z - P.D / 2, pz1 = NILE.palace.z + P.D / 2, gw = P.gateW / 2 + 0.6;
  const seg = (ax, az, bx, bz, r = 0.45) => WALLS.push({ ax, az, bx, bz, r, h: 3.8 });
  seg(px0, pz0, -gw, pz0); seg(gw, pz0, px1, pz0); seg(px1, pz0, px1, pz1); seg(px1, pz1, px0, pz1); seg(px0, pz1, px0, pz0);
  for (const [x, z] of [[px0, pz0], [px1, pz0], [px1, pz1], [px0, pz1]]) COLLIDERS.push({ x, z, r: 1.3 });
  for (const s of [-1, 1]) COLLIDERS.push({ x: s * (P.gateW / 2 + 0.6), z: pz0, r: 0.75 });
  const T = throne(); put(T.group, NILE.throne.x, NILE.throne.z, Math.PI, 0); wallRect(NILE.throne.x, NILE.throne.z, 5, 3.2, 0, 0.05); WALLS.at(-4).h = WALLS.at(-3).h = WALLS.at(-2).h = WALLS.at(-1).h = 0.4;
  out.throneSeat = new THREE.Vector3(NILE.throne.x, nileHeight(NILE.throne.x, NILE.throne.z) + T.seatY, NILE.throne.z - T.seatZ);
  // kitchen corner: hearth with a pot, the zeer stand, a mat with a low table for wrapping, wood pile, fan on a peg
  put(hearth(), NILE.kitchen.x, NILE.kitchen.z, 0, 0.01); COLLIDERS.push({ x: NILE.kitchen.x, z: NILE.kitchen.z, r: 0.55 });
  put(zeerStand(), NILE.zeer.x, NILE.zeer.z, Math.PI / 2 + 0.2, 0); COLLIDERS.push({ x: NILE.zeer.x, z: NILE.zeer.z, r: 0.9 });
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), N.mat); mat.rotation.x = -Math.PI / 2; put(mat, NILE.mat.x, NILE.mat.z, 0, 0.02);
  const wood = new THREE.Group(); for (let i = 0; i < 12; i++) wood.add(stick(new THREE.Vector3(-0.6, 0.06 + (i % 4) * 0.09, -0.3 + Math.floor(i / 4) * 0.12), new THREE.Vector3(0.6, 0.06 + (i % 4) * 0.09, -0.3 + Math.floor(i / 4) * 0.12 + (R() - 0.5) * 0.1), 0.045, N.bark)); put(wood, NILE.kitchen.x + 2.6, NILE.kitchen.z - 1.4, 0.3);
  // coop and courtyard tree
  put(coop(), NILE.coop.x, NILE.coop.z, 0, 0); wallRect(NILE.coop.x, NILE.coop.z - 1.7, 5, 0.3, 0, 0.15); WALLS.push({ ax: NILE.coop.x - 2.5, az: NILE.coop.z - 1.7, bx: NILE.coop.x - 2.5, bz: NILE.coop.z + 1.7, r: 0.18, h: 0.9 }, { ax: NILE.coop.x + 2.5, az: NILE.coop.z - 1.7, bx: NILE.coop.x + 2.5, bz: NILE.coop.z + 1.7, r: 0.18, h: 0.9 });
  put(shadeTree(31, { s: 1.15 }), NILE.neem.x, NILE.neem.z, 0.7, 0); COLLIDERS.push({ x: NILE.neem.x, z: NILE.neem.z, r: 0.45 });
  // town houses around the square (front faces the square), with painted doors in Sudanese colours
  const doors = [["#2f5d8a", "#F2C14E"], ["#1f7a5a", "#f6f2ea"], ["#b03a2e", "#F2C14E"], ["#e0b23a", "#2f5d8a"], ["#4a6fa5", "#ffffff"], ["#2e8b8b", "#E9B85A"]];
  const houses = [
    [17.5, 9.5, Math.PI, 6.4, 5, "lime", true], [-17.5, 9.5, Math.PI, 6.4, 5, "lime", true], // the vizier's and the judge's houses
    [27, 0, -Math.PI / 2, 5, 4.2, "plaster"], [27, 9, -Math.PI / 2, 5.4, 4.4, "red"], [-27, 0, Math.PI / 2, 5, 4.2, "plaster"], [-27, 9.5, Math.PI / 2, 5.4, 4.4, "lime"],
    [10, -6, 0, 5.2, 4.2, "red"], [-10, -6, 0, 5.2, 4.2, "plaster"], [20, -6, 0, 4.6, 4, "lime"], [-20, -6, 0, 4.6, 4, "red"],
    [22, 20, Math.PI, 5, 4.4, "plaster"], [-22, 20, Math.PI, 5, 4.4, "red"], [23, 32, -Math.PI / 2, 5.4, 4.6, "lime"], [-23, 32, Math.PI / 2, 5.4, 4.6, "plaster"],
  ];
  houses.forEach(([x, z, ry, w, d, m, cren], i) => { put(house({ w, d, mat: m, door: doors[i % doors.length], seed: i + 3, crenel: !!cren, h: cren ? 3.4 : 3.0 }), x, z, ry, -0.04); wallRect(x, z, w, d, ry, 0.12); });
  // market stalls around the square, a big clay jar for drinking water under its own little roof (سبيل)
  [[-6, -1.5, 0.15, "onion"], [-6.5, 4.5, -0.1, "tomato"], [6, -1.5, -0.15, "dates"], [6.5, 4.5, 0.1, "lemon"]].forEach(([x, z, ry, k], i) => { put(stall(i + 2, k), x, z, ry + (x > 0 ? -Math.PI / 2 : Math.PI / 2)); COLLIDERS.push({ x, z, r: 1.2 }); });
  const sabil = new THREE.Group(); sabil.add(zeerStand()); sabil.add(stick(new THREE.Vector3(-1, 0, 0.5), new THREE.Vector3(-1, 2, 0.5), 0.05, N.pole), stick(new THREE.Vector3(1, 0, 0.5), new THREE.Vector3(1, 2, 0.5), 0.05, N.pole));
  const sroof = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), N.mat); sroof.rotation.x = -Math.PI / 2; sroof.position.y = 2.05; sabil.add(sroof); put(shadowAll(sabil), -3.4, -4.6, 0.2); COLLIDERS.push({ x: -3.4, z: -4.6, r: 1.1 });
  // angareebs: in the shade by the river, in the palm grove, at the woodcutter's hut (picnic seats), and a few in town
  out.seats = {};
  const seat = (key, x, z, ry) => { put(angareeb(), x, z, ry); wallRect(x, z, 1.95, 0.9, ry, 0.05); for (let k = 1; k <= 4; k++) WALLS.at(-k).h = 0.5; out.seats[key] = { x, z, ry, y: nileHeight(x, z) + 0.45 }; };
  seat("river", NILE.river.x, NILE.river.z + 1.6, 0); seat("grove", NILE.grove.x, NILE.grove.z + 1.4, 0.15); seat("woods", NILE.hut.x + 3.6, NILE.hut.z - 4.5, -0.5);
  seat("bench1", -3.4, 10.6, 0); seat("bench2", 3.4, 10.6, 0);
  // the river tree and the town trees
  put(shadeTree(41, { s: 1.35, neem: false }), NILE.river.x, NILE.river.z - 1.6, 0.3); COLLIDERS.push({ x: NILE.river.x, z: NILE.river.z - 1.6, r: 0.5 });
  [[-12, 14, 3], [12, 14, 5], [30, 22, 7], [-30, 22, 9]].forEach(([x, z, s]) => { put(shadeTree(s, { s: 0.95 }), x, z, s); COLLIDERS.push({ x, z, r: 0.42 }); });
  // fields between the town and the river, a path down the middle
  fields(scene, [[-44, -25, -2.5, -14], [2.5, -25, 44, -14]], 7, [[NILE.river, 5.5], [NILE.landing, 4], [NILE.sagia, 4]]);
  // palms: along the bank, the grove in the west, the far bank
  const pp = [];
  for (let i = 0; i < 300 && pp.length < palmsQ; i++) {
    const zone = R(); let x, z;
    if (zone < 0.35) { x = -60 + R() * 120; z = zEdge(x) + 3 + R() * 5; }
    else if (zone < 0.65) { x = NILE.grove.x + (R() - 0.5) * 22; z = NILE.grove.z + (R() - 0.5) * 18; }
    else { x = -150 + R() * 300; z = zFar(x) - 4 - R() * 14; }
    if (Math.abs(x) < 3.5 && z > -30) continue; if (Math.hypot(x - NILE.grove.x, z - NILE.grove.z - 1.4) < 3) continue;
    if (Math.hypot(x - NILE.landing.x, z - NILE.landing.z) < 5 || Math.hypot(x - NILE.sagia.x, z - NILE.sagia.z) < 5 || Math.hypot(x - NILE.river.x, z - NILE.river.z) < 5) continue;
    if (pp.some(p => Math.hypot(p.x - x, p.z - z) < 3)) continue;
    pp.push({ x, z, ry: R() * TAU, s: 0.85 + R() * 0.35 });
  }
  palms(scene, pp, { lod, shadows });
  // the landing and the sagia on the river bank, the boat on the water
  const boat = felucca(); boat.position.set(NILE.landing.x - 2, WATER_Y - 0.28, NILE.landing.z - 5.5); boat.rotation.y = 0.35; scene.add(boat); out.boat = boat;
  for (const dx of [-1.2, 1.2]) put(stick(new THREE.Vector3(0, -0.4, 0), new THREE.Vector3(0, 0.9, 0), 0.07, N.wood), NILE.landing.x + dx, NILE.landing.z - 1.5);
  const sg = sagia(); put(sg, NILE.sagia.x, NILE.sagia.z, 0, 0, scene); out.ticks.push(sg.userData.tick); COLLIDERS.push({ x: NILE.sagia.x, z: NILE.sagia.z, r: 1.6 });
  // the woodcutter's place: his grass hut, a woodpile, acacias, three dry trees to cut
  const hut = tukul({ stage: 3, door: -2.3, r: 2.0, roofH: 2.6 }); put(hut, NILE.hut.x, NILE.hut.z, 0, -0.1); COLLIDERS.push({ x: NILE.hut.x, z: NILE.hut.z, r: 2.4 });
  const pile = new THREE.Group(); for (let i = 0; i < 20; i++) pile.add(stick(new THREE.Vector3(-0.9, 0.07 + (i % 5) * 0.1, -0.4 + Math.floor(i / 5) * 0.2), new THREE.Vector3(0.9, 0.07 + (i % 5) * 0.1, -0.4 + Math.floor(i / 5) * 0.2), 0.05, N.barkDry));
  put(pile, NILE.hut.x - 3.4, NILE.hut.z - 1.2, 0.4); COLLIDERS.push({ x: NILE.hut.x - 3.4, z: NILE.hut.z - 1.2, r: 1.0 }); out.woodpile = new THREE.Vector3(NILE.hut.x - 3.4, 0, NILE.hut.z - 1.2);
  out.dry = [];
  for (let i = 0, k = 0; i < 60 && (out.dry.length < 3 || k < 16); i++) {
    const a = R() * TAU, d = 4 + R() * 13, x = NILE.woods.x + Math.cos(a) * d, z = NILE.woods.z + Math.sin(a) * d;
    if (Math.hypot(x - NILE_BOUNDS.x, z - NILE_BOUNDS.z) > NILE_BOUNDS.r - 3 || Math.hypot(x - NILE.hut.x, z - NILE.hut.z) < 5 || COLLIDERS.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 2.5)) continue;
    if (out.dry.length < 3 && d > 6) { const t = acacia(90 + i, { dry: true, s: 0.85 }); put(t, x, z, R() * TAU, 0, scene); COLLIDERS.push({ x, z, r: 0.35 }); out.dry.push({ x, z, obj: t, id: "t" + out.dry.length }); }
    else { put(acacia(50 + i, { s: 0.9 + R() * 0.4 }), x, z, R() * TAU); COLLIDERS.push({ x, z, r: 0.3 }); k++; }
  }
  // scattered acacias in the open desert to the south and east
  for (let i = 0; i < 18; i++) { const a = R() * TAU, d = 50 + R() * 40, x = Math.cos(a) * d, z = 8 + Math.abs(Math.sin(a)) * d; put(acacia(200 + i, { s: 0.8 + R() * 0.5 }), x, z, R() * TAU); }
  return out;
}

/* ---------------- hens ---------------- */
let HEN = null;
function henParts() {
  if (HEN) return HEN;
  const brown = new THREE.MeshStandardMaterial({ color: 0x9a5a2a, roughness: 0.9 }), white = new THREE.MeshStandardMaterial({ color: 0xeee6d8, roughness: 0.9 }), red = new THREE.MeshStandardMaterial({ color: 0xc8261e, roughness: 0.6 }), yel = new THREE.MeshStandardMaterial({ color: 0xe0a020, roughness: 0.6 });
  return (HEN = { brown, white, red, yel });
}
export class Hen {
  constructor(home, seed, { rooster = false, white = false } = {}) {
    const P = henParts(), r = rng(seed); this.r = r; this.home = home; this.rooster = rooster;
    const body = white ? P.white : P.brown; this.root = new THREE.Group(); this.body = new THREE.Group(); this.body.position.y = 0.2; this.root.add(this.body);
    const s = rooster ? 1.25 : 1;
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.13 * s, 12, 10), body); torso.scale.set(0.85, 0.9, 1.15); this.body.add(torso);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07 * s, rooster ? 0.3 : 0.16, 8), rooster ? new THREE.MeshStandardMaterial({ color: 0x1d3b2a, roughness: 0.4, metalness: 0.3 }) : body); tail.position.set(0, 0.08 * s, -0.14 * s); tail.rotation.x = -0.7; this.body.add(tail);
    this.head = new THREE.Group(); this.head.position.set(0, 0.13 * s, 0.11 * s); this.body.add(this.head);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.055 * s, 10, 8), body); this.head.add(head);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.045 * s * (rooster ? 1.8 : 1), 0.06 * s), P.red); comb.position.set(0, 0.055 * s, 0.0); this.head.add(comb);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.04, 6), P.yel); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.005, 0.06 * s); this.head.add(beak);
    const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.012 * s, 6, 4), P.red); wattle.scale.y = 1.6; wattle.position.set(0, -0.04, 0.045 * s); this.head.add(wattle);
    this.legs = [];
    for (const sx of [-1, 1]) { const l = new THREE.Group(); l.position.set(sx * 0.04, 0.2, 0); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 5), P.yel); m.position.y = -0.1; l.add(m); const f = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.008, 0.06), P.yel); f.position.set(0, -0.2, 0.015); l.add(f); this.root.add(l); this.legs.push(l); }
    this.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    this.x = home.x + (r() - 0.5) * 3; this.z = home.z + (r() - 0.5) * 2; this.yaw = r() * TAU; this.tx = this.x; this.tz = this.z; this.wait = r() * 2; this.peck = 0; this.ph = 0; this.scare = 0;
  }
  // wander, peck at the ground, scatter from a runner
  update(dt, threats, bound) {
    this.wait -= dt; this.scare -= dt;
    for (const t of threats) { const dx = this.x - t.x, dz = this.z - t.z, d = Math.hypot(dx, dz); if (d < (t.sp > 2.2 ? 2.2 : 0.9)) { this.scare = 0.8; this.tx = this.x + dx / (d + 0.1) * 2.2; this.tz = this.z + dz / (d + 0.1) * 2.2; this.peck = 0; } }
    if (this.wait <= 0 && this.scare <= 0) { const a = this.r() * TAU, d = 0.5 + this.r() * 1.8; this.tx = this.x + Math.cos(a) * d; this.tz = this.z + Math.sin(a) * d; this.wait = 1.2 + this.r() * 3; this.peck = this.r() < 0.6 ? 1.2 : 0; }
    const hx = this.tx - this.home.x, hz = this.tz - this.home.z, hd = Math.hypot(hx, hz); if (hd > bound) { this.tx = this.home.x + hx / hd * bound; this.tz = this.home.z + hz / hd * bound; }
    const dx = this.tx - this.x, dz = this.tz - this.z, d = Math.hypot(dx, dz), moving = d > 0.05;
    if (moving) { const sp = this.scare > 0 ? 2.4 : 0.55, st = Math.min(d, sp * dt); this.x += dx / d * st; this.z += dz / d * st; let a = Math.atan2(dx, dz) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.yaw += a * (1 - Math.exp(-dt * 10)); this.ph += dt * (this.scare > 0 ? 22 : 11); }
    else if (this.peck > 0) this.peck -= dt;
    this.root.position.set(this.x, nileHeight(this.x, this.z), this.z); this.root.rotation.y = this.yaw;
    // the head jerks forward and back as it walks; pecking dips it to the ground
    const step = moving ? Math.sin(this.ph) : 0; this.legs[0].rotation.x = step * 0.6; this.legs[1].rotation.x = -step * 0.6;
    const pk = !moving && this.peck > 0 ? Math.max(0, Math.sin(this.peck * 14)) : 0;
    this.body.rotation.x = pk * 0.7; this.head.position.z = (this.rooster ? 0.14 : 0.11) + (moving ? 0.02 * Math.sin(this.ph * 0.5) : 0);
    this.body.position.y = 0.2 + (moving ? Math.abs(step) * 0.015 : 0);
  }
}
