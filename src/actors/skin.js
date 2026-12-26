// Sculpts an animal as one smooth skin over bones. The body is described by round-ended limbs ("prims") that melt
// into each other; the surface is extracted once per kind (surface nets) and every vertex follows the nearest bones.
import * as THREE from "three";
import { rng } from "../world/world.js";

const CACHE = {}; let FUR = null;
function furMaterial() { // a neutral coat of fine strands; the colour comes from the vertices
  if (FUR) return FUR;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), r = rng(17); g.fillStyle = "#e9e9e9"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) { const x = r() * 256, y = r() * 256; g.strokeStyle = r() < 0.5 ? "#8f8a84" : "#ffffff"; g.globalAlpha = 0.1 + r() * 0.2; g.lineWidth = 0.8; for (const ox of [-256, 0, 256]) { g.beginPath(); g.moveTo(x + ox, y); g.lineTo(x + ox + (r() - 0.5) * 4, y + 5 + r() * 9); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return FUR = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.6, vertexColors: true, roughness: 0.93 });
}
// distance to a limb: a capsule whose radius changes from ra to rb, optionally narrowed sideways (sx < 1)
function dist(q, x, y, z) {
  const X = (x - q.a[0]) / q.sx, Y = y - q.a[1], Z = z - q.a[2], h = q.l2 ? Math.min(1, Math.max(0, (X * q.b[0] + Y * q.b[1] + Z * q.b[2]) / q.l2)) : 0;
  return (Math.hypot(X - q.b[0] * h, Y - q.b[1] * h, Z - q.b[2] * h) - q.ra - (q.rb - q.ra) * h) * q.s1;
}
export class Rig {
  constructor(body) { this.body = body; this.chains = 0; this.bones = []; this.prims = []; this.at = new Map(); this.root = this.bone(null, [0, 0, 0]); }
  // a bone at an absolute position (rest pose, body space)
  bone(parent, p) {
    const b = new THREE.Bone(), o = parent ? this.at.get(parent) : [0, 0, 0]; b.position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); (parent || this.body).add(b); this.at.set(b, p); this.bones.push(b); return b;
  }
  limb(bone, a, b, ra, rb, col, sx = 1, ch = this.chains++) {
    const d = [(b[0] - a[0]) / sx, b[1] - a[1], b[2] - a[2]]; this.prims.push({ ch, bone: this.bones.indexOf(bone), a, b: d, e: b, ra, rb, sx, s1: Math.min(1, sx), l2: d[0] ** 2 + d[1] ** 2 + d[2] ** 2, col: new THREE.Color(col) }); return this;
  }
  // a chain of limbs through [x, y, z, radius] points
  chain(bone, pts, col, sx = 1) { const ch = this.chains++; for (let i = 0; i + 1 < pts.length; i++) this.limb(bone, pts[i].slice(0, 3), pts[i + 1].slice(0, 3), pts[i][3], pts[i + 1][3], col, sx, ch); return this; }
  // a cloth laid over the back between z0 and z1, hanging a radians to each side of the top; follows the body's shape
  drape(z0, z1, yc, a, off, col, stripe) {
    const nz = 16, na = 26, pos = [], idx = [], cs = [], c1 = new THREE.Color(col), c2 = new THREE.Color(stripe), P = this.prims.filter(q => q.bone === 0), at = (t, z) => { let r = 1.2; const s = Math.sin(t), c = Math.cos(t); for (let i = 0; i < 40; i++) { let d = 1; for (const q of P) d = Math.min(d, dist(q, s * r, yc + c * r, z)); if (d < off) break; r -= Math.max(0.004, (d - off) * 0.8); } return r; };
    const R = Array.from({ length: nz + 1 }, (_, i) => Array.from({ length: na + 1 }, (_, j) => at((j / na * 2 - 1) * a, z0 + (z1 - z0) * i / nz)));
    for (let i = 0; i <= nz; i++) for (let j = 0; j <= na; j++) { let r = 0, n = 0; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const q = R[i + u]?.[j + v]; if (q) { r += q; n++; } } r = Math.max(r / n, R[i][j]); const t = (j / na * 2 - 1) * a; pos.push(Math.sin(t) * r, yc + Math.cos(t) * r, z0 + (z1 - z0) * i / nz); const e = Math.min(j, na - j), band = e === 2 || e === 5 || i === 1 || i === nz - 1 || Math.abs(i - nz / 2) < 1.5; const c = band ? c2 : c1; cs.push(c.r, c.g, c.b); if (i < nz && j < na) { const A = i * (na + 1) + j; idx.push(A, A + na + 1, A + 1, A + 1, A + na + 1, A + na + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cs, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true;
    m.userData.edge = []; for (let i = 0; i <= nz; i += 2) for (const j of [0, na]) m.userData.edge.push(new THREE.Vector3().fromArray(pos, (i * (na + 1) + j) * 3)); return m;
  }
  // key: animals with the same key share one geometry; cell: detail in metres; k: how softly limbs melt together
  build(key, cell, k, tint = null) {
    const geo = CACHE[key] || (CACHE[key] = sculpt(this.prims, cell, k)); let mat = furMaterial(); if (tint !== null) { mat = mat.clone(); mat.color.set(tint); }
    const m = new THREE.SkinnedMesh(geo, mat); m.castShadow = m.receiveShadow = true; m.userData.coat = true; this.body.add(m); this.body.updateMatrixWorld(true);
    m.bind(new THREE.Skeleton(this.bones), m.matrixWorld); m.boundingSphere = geo.boundingSphere.clone(); m.boundingSphere.radius *= 1.5; return m;
  }
}
function sculpt(P, cell, k) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], pad = cell * 2 + k;
  const box = q => [0, 1, 2].map(i => { const w = i ? 1 : q.sx; return [Math.min(q.a[i] - q.ra * w, q.e[i] - q.rb * w), Math.max(q.a[i] + q.ra * w, q.e[i] + q.rb * w)]; });
  for (const q of P) box(q).forEach(([a, b], i) => { lo[i] = Math.min(lo[i], a - cell * 2); hi[i] = Math.max(hi[i], b + cell * 2); });
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cell) + 1), [nx, ny, nz] = n, sy = nx, sz = nx * ny, F = new Float32Array(sz * nz).fill(1);
  const T = new Float32Array(F.length).fill(1), chains = new Map(); for (const q of P) chains.set(q.ch, [...(chains.get(q.ch) || []), q]);
  const range = L => [0, 1, 2].map(i => { const B = L.map(q => box(q)[i]); return [Math.max(0, Math.floor((Math.min(...B.map(b => b[0])) - pad - lo[i]) / cell)), Math.min(n[i] - 1, Math.ceil((Math.max(...B.map(b => b[1])) + pad - lo[i]) / cell))]; });
  const each = (r, f) => { for (let z = r[2][0]; z <= r[2][1]; z++) for (let y = r[1][0]; y <= r[1][1]; y++) for (let x = r[0][0], i = x + y * sy + z * sz; x <= r[0][1]; x++, i++) f(i, x, y, z); };
  for (const L of chains.values()) { // the parts of one chain join plainly (no bulge at the joints); chains melt into each other
    for (const q of L) each(range([q]), (i, x, y, z) => { const d = dist(q, lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell); if (d < T[i]) T[i] = d; });
    each(range(L), i => { const d = T[i], f = F[i], h = Math.max(0, k - Math.abs(d - f)) / k; F[i] = Math.min(d, f) - h * h * k * 0.25; T[i] = 1; });
  }
  const pos = [], idx = [], V = new Int32Array(F.length).fill(-1), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], O = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const i = x + y * sy + z * sz; let s = 0; for (let c = 0; c < 8; c++) if (F[i + O[c]] < 0) s++; if (!s || s === 8) continue;
    let X = 0, Y = 0, Z = 0, m = 0;
    for (const [a, b] of E) { const fa = F[i + O[a]], fb = F[i + O[b]]; if (fa < 0 === fb < 0) continue; const t = fa / (fa - fb); X += (a & 1) + t * ((b & 1) - (a & 1)); Y += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); Z += (a >> 2) + t * ((b >> 2) - (a >> 2)); m++; }
    V[i] = pos.length / 3; pos.push(lo[0] + (x + X / m) * cell, lo[1] + (y + Y / m) * cell, lo[2] + (z + Z / m) * cell);
  }
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const i = x + y * sy + z * sz, a = F[i] < 0;
    for (const [d, u, v] of [[1, sy, sz], [sy, sz, 1], [sz, 1, sy]]) { if (a === F[i + d] < 0) continue; const A = V[i - u - v], B = V[i - v], C = V[i], D = V[i - u]; if (a) idx.push(A, B, C, A, C, D); else idx.push(A, C, B, A, D, C); }
  }
  const N = pos.length / 3, col = new Float32Array(N * 3), uv = new Float32Array(N * 2), si = new Uint8Array(N * 4), sw = new Float32Array(N * 4), nb = Math.max(...P.map(q => q.bone)) + 1, W = new Float32Array(nb);
  for (let i = 0; i < N; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; W.fill(0); let cs = 0, r = 0, g = 0, b = 0;
    for (const q of P) { const d = Math.max(-0.02, dist(q, x, y, z)), w = Math.exp(-d / (k * 0.55)), c = Math.exp(-d / (cell * 0.6)); W[q.bone] = Math.max(W[q.bone], w); cs += c; r += q.col.r * c; g += q.col.g * c; b += q.col.b * c; }
    col.set([r / cs, g / cs, b / cs], i * 3); uv.set([(z + x * 0.6) * 2.2, y * 2.2], i * 2);
    const top = [...W.keys()].sort((p, q) => W[q] - W[p]).slice(0, 4), sum = top.reduce((s, t) => s + W[t] ** 2, 0); top.forEach((t, j) => { si[i * 4 + j] = t; sw[i * 4 + j] = W[t] ** 2 / sum; });
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4)); geo.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4)); geo.setIndex(idx); geo.computeVertexNormals(); geo.computeBoundingSphere(); return geo;
}
// shiny eyes and tapering horns are separate small meshes on the head bone (positions relative to the bone)
const EYE = new THREE.MeshStandardMaterial({ color: 0x120a06, roughness: 0.08 });
export function eyes(head, x, y, z, r) { for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), EYE); e.position.set(s * x, y, z); head.add(e); } }
export function horn(head, pts, r, color, ridged = false) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n = 26, g = new THREE.TubeGeometry(c, n, 1, 9), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const o = c.getPointAt(i / n), k = r * (1 - 0.88 * (i / n) ** 1.4) * (ridged && i % 2 && i < n * 0.8 ? 1.14 : 1); for (let j = 0; j <= 9; j++) { const q = i * 10 + j; v.fromBufferAttribute(p, q).sub(o).multiplyScalar(k).add(o); p.setXYZ(q, v.x, v.y, v.z); } }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.45 })); m.castShadow = true; head.add(m); return m;
}
