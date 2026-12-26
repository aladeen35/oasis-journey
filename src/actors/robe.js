// A Sudanese jalabiya tailored to any rigged avatar: the body is measured in its rest pose, a loose tunic with sleeves
// is built around it, and the cloth is skinned to the same skeleton (the skirt follows both legs), so it moves with the
// motion-captured walk. Shapes are cached per avatar id; the cloth (colour, trim, placket) is per character.
import * as THREE from "three";
const SHAPES = new Map(), TEX = new Map(), SEG = 32, V = () => new THREE.Vector3(), lerp = THREE.MathUtils.lerp, ss = THREE.MathUtils.smoothstep;

function clothTexture(color, trim) {
  const key = color + trim; if (TEX.has(key)) return TEX.get(key);
  const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d");
  g.fillStyle = color; g.fillRect(0, 0, 1024, 1024);
  // woven cotton: fine threads both ways and soft long folds
  for (let i = 0; i < 1024; i += 2) { g.fillStyle = `rgba(60,40,20,${Math.random() * 0.05})`; g.fillRect(0, i, 1024, 1); g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(i, 0, 1, 1024); }
  for (let i = 0; i < 26; i++) { const x = i / 26 * 1024 + Math.random() * 20, w = 14 + Math.random() * 16, gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, "rgba(50,30,15,0)"); gr.addColorStop(0.5, "rgba(50,30,15,.13)"); gr.addColorStop(1, "rgba(50,30,15,0)"); g.fillStyle = gr; g.fillRect(x - w, 380, w * 2, 644); }
  // front is u = 0.5: collar band, placket with three knots, hem stitching
  g.fillStyle = trim; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 996, 1024, 7); g.fillRect(0, 978, 1024, 3);
  g.fillRect(478, 20, 6, 300); g.fillRect(540, 20, 6, 300); g.fillRect(478, 314, 68, 6);
  for (let y = 60; y < 300; y += 26) { g.save(); g.translate(512, y); g.rotate(Math.PI / 4); g.strokeStyle = trim; g.lineWidth = 3; g.strokeRect(-7, -7, 14, 14); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; TEX.set(key, t); return t;
}

function shape(obj, meshes, skel, hem) {
  obj.updateMatrixWorld(true); const inv = obj.matrixWorld.clone().invert(), idx = {}, at = {};
  skel.bones.forEach((b, i) => { idx[b.name] = i; at[b.name] = b.getWorldPosition(V()).applyMatrix4(inv); });
  const B = n => at["Bip01_" + n], I = n => idx["Bip01_" + n] ?? idx.Bip01_Pelvis, H = B("Head").y * 1.1, foot = Math.min(B("L_Foot").y, B("R_Foot").y);
  const armish = new Set(Object.keys(idx).filter(n => /UpperArm|Forearm|Hand|Finger|Head|Eye|Jaw|Lip|Brow|Mouth|Cheek|Tongue|Nose/.test(n)).map(n => idx[n]));
  // body points without arms and head
  const pts = [], p = V();
  for (const m of meshes) {
    const P = m.geometry.attributes.position, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, st = P.count > 9000 ? 2 : 1;
    for (let i = 0; i < P.count; i += st) { let bw = 0, bi = 0; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bi = si.getComponent(i, k); } } if (armish.has(bi)) continue; m.getVertexPosition(i, p); p.applyMatrix4(m.matrixWorld).applyMatrix4(inv); pts.push([p.x, p.y, p.z]); }
  }
  const top = B("Neck").y + 0.012 * H, bottom = lerp(foot, B("Pelvis").y, hem), hipY = B("Pelvis").y, cx = B("Pelvis").x, levels = [];
  for (let i = 0; i <= 8; i++) levels.push(top - (top - (B("L_UpperArm").y - 0.05 * H)) * Math.pow(i / 8, 1.15)); const y0 = levels[8]; for (let i = 1; i <= 16; i++) levels.push(lerp(y0, bottom, i / 16));
  const zAt = y => { const A = [["Neck", 0], ["Spine2", 0], ["Spine1", 0], ["Pelvis", 0]].map(([n]) => B(n)); for (let i = 0; i < 3; i++) if (y <= A[i].y && y >= A[i + 1].y) return lerp(A[i + 1].z, A[i].z, (y - A[i + 1].y) / (A[i].y - A[i + 1].y || 1)); return y > A[0].y ? A[0].z : A[3].z; };
  const rings = [], pos = [], uv = [], ix = [], bi = [], bw = [], push4 = L => { L = L.filter(e => e[1] > 0.001).sort((a, b) => b[1] - a[1]).slice(0, 4); const s = L.reduce((q, e) => q + e[1], 0); for (let k = 0; k < 4; k++) { bi.push(L[k]?.[0] ?? 0); bw.push(L[k] ? L[k][1] / s : 0); } };
  const shX = Math.abs(B("L_UpperArm").x - cx), shY = B("L_UpperArm").y; let prev = null; const sideL = Math.sign(B("L_Thigh").x - B("R_Thigh").x) || 1, half = Math.abs(B("L_Thigh").x - cx) * 2.2, knee = B("L_Calf").y, chain = ["Neck", "Spine2", "Spine1", "Spine", "Pelvis"].filter(n => B(n));
  levels.forEach((y, li) => {
    const cz = zAt(Math.max(y, hipY)), band = li < 9 ? 0.012 * H : 0.03 * H; let R = new Array(SEG).fill(0);
    for (const q of pts) { if (Math.abs(q[1] - y) > band) continue; const a = Math.atan2(q[0] - cx, q[2] - cz), k = Math.round((a / (Math.PI * 2) + 1) * SEG) % SEG, d = Math.hypot(q[0] - cx, q[2] - cz); if (d > R[k]) R[k] = d; }
    for (let k = 0; k < SEG; k++) if (!R[k]) { let l = 1; while (l < SEG && !R[(k + l) % SEG] && !R[(k - l + SEG) % SEG]) l++; R[k] = Math.max(R[(k + l) % SEG], R[(k - l + SEG) % SEG]) || (prev ? prev[k] : 0.06 * H); }
    for (let s = 0; s < 3; s++) R = R.map((r, k) => Math.max(r, (R[(k + 1) % SEG] + R[(k + SEG - 1) % SEG]) / 2));
    const down = Math.max(0, (y0 - y) / (y0 - bottom)); R = R.map((r, k) => { let q = r + 0.011 * H; if (prev && li > 8) q = Math.max(q, prev[k] * 1.004 + 0.0014 * H); return q; });
    if (li > 8) { const avg = R.reduce((a, b) => a + b, 0) / SEG; R = R.map(r => lerp(r, avg, 0.1 + down * 0.35)); } prev = R;
    if (li < 9) R = R.map((r, k) => Math.min(r, shX * 1.03 / Math.max(0.05, Math.abs(Math.sin(k / SEG * Math.PI * 2)))));
    if (li < 14) rings.push({ y, cx, cz, pts: R.map((r, k) => { const a = k / SEG * Math.PI * 2; return [cx + Math.sin(a) * r, cz + Math.cos(a) * r]; }) });
    for (let k = 0; k <= SEG; k++) {
      const a = k / SEG * Math.PI * 2, r = R[k % SEG] * (1 + (y < hipY ? 0.022 * Math.sin(a * 9) * ss(hipY - y, 0, hipY - bottom) : 0)), x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; pos.push(x, y, z); uv.push(((k / SEG) + 0.5) % 1 + (k === SEG / 2 ? 0 : 0), 1 - li / (levels.length - 1));
      if (y >= hipY) { let j = 0; while (j < chain.length - 2 && y < B(chain[j + 1]).y) j++; const t = THREE.MathUtils.clamp((B(chain[j]).y - y) / (B(chain[j]).y - B(chain[j + 1]).y || 1), 0, 1); const sd = (x - cx) * sideL > 0 ? "L" : "R", arm = 0.75 * ss(Math.abs(x - cx), shX * 0.55, shX) * ss(y, shY - 0.11 * H, shY - 0.02 * H); push4([[I(chain[j]), (1 - t) * (1 - arm)], [I(chain[j + 1]), t * (1 - arm)], [I(sd + "_Clavicle"), arm * 0.4], [I(sd + "_UpperArm"), arm * 0.6]]); }
      else { const d = ss(hipY - y, 0, (hipY - knee) * 0.7), wp = lerp(1, 0.06, d), l = ss((x - cx) * sideL / half, -0.75, 0.75), c = 0.55 * ss(knee - y, -0.05 * H, knee - bottom + 0.01), n = l > 0.5 ? "L" : "R", big = Math.max(l, 1 - l); push4([[I("Pelvis"), wp], [I("L_Thigh"), (1 - wp) * l * (n === "L" ? 1 - c : 1)], [I("R_Thigh"), (1 - wp) * (1 - l) * (n === "R" ? 1 - c : 1)], [I(n + "_Calf"), (1 - wp) * big * c]]); }
    }
  });
  const W = SEG + 1; for (let l = 0; l < levels.length - 1; l++) for (let k = 0; k < SEG; k++) { const a = l * W + k; ix.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
  // wide sleeves from the shoulder to the wrist
  for (const s of ["L", "R"]) {
    const A = B(s + "_UpperArm"), F = B(s + "_Forearm"), Hd = B(s + "_Hand"), N = 10, base = pos.length / 3, L1 = A.distanceTo(F), L2 = F.distanceTo(Hd), tot = L1 + L2 * 0.93, d1 = F.clone().sub(A).normalize(), d2 = Hd.clone().sub(F).normalize();
    for (let i = 0; i <= N; i++) {
      const l = -0.035 * H + (tot + 0.045 * H) * i / N, c = l < L1 ? A.clone().addScaledVector(d1, l) : F.clone().addScaledVector(d2, l - L1), t = ss(l, L1 * 0.75, L1 * 1.25), dir = d1.clone().lerp(d2, t).normalize(), n = V().crossVectors(dir, new THREE.Vector3(0, 0, 1)).normalize(), b = V().crossVectors(dir, n), r = lerp(0.05, 0.053, i / N) * H * (i ? 1 : 0.86);
      for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2, q = c.clone().addScaledVector(n, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r); pos.push(q.x, q.y, q.z); uv.push(0.05 + k / 16 * 0.3, i === N ? 0.026 : 0.6 - i / N * 0.45); const sh = 0.6 * (1 - ss(l, -0.03 * H, 0.05 * H)); push4([[I("Spine2"), sh], [I(s + "_UpperArm"), (1 - sh) * (1 - t)], [I(s + "_Forearm"), (1 - sh) * t]]); }
    }
    for (let i = 0; i < N; i++) for (let k = 0; k < 16; k++) { const a = base + i * 17 + k; ix.push(a, a + 17, a + 1, a + 1, a + 17, a + 18); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(bi, 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(bw, 4));
  g.userData.rings = rings;
  // from the avatar's space to the skeleton's bind space (Rocketbox binds Z-up)
  const pel = skel.bones[I("Pelvis")]; g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(pel.matrixWorld, skel.boneInverses[I("Pelvis")]).invert().multiply(obj.matrixWorld));
  // the seam vertex at the back must not wrap across the texture
  const U = g.attributes.uv; for (let l = 0; l < levels.length; l++) { for (let k = 0; k <= SEG; k++) U.setX(l * W + k, k / SEG + 0.5); }
  g.setIndex(ix); g.computeVertexNormals(); const nrm = g.attributes.normal; for (let l = 0; l < levels.length; l++) { const a = l * W, b = a + SEG, n = V().fromBufferAttribute(nrm, a).add(V().fromBufferAttribute(nrm, b)).normalize(); nrm.setXYZ(a, n.x, n.y, n.z); nrm.setXYZ(b, n.x, n.y, n.z); }
  return g;
}

// drops the triangles the robe always covers, so nothing can poke through in any pose
const CUT = new Map();
function trimmed(m, key, top, H) {
  const k = key + "/" + m.geometry.uuid; if (CUT.has(k)) return CUT.get(k);
  const g = m.geometry.clone(), P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, names = m.skeleton.bones.map(b => b.name), hide = new Uint8Array(P.count), p = V(), inv = m.userData.toModel;
  for (let i = 0; i < P.count; i++) { let w = 0, n = ""; for (let q = 0; q < 4; q++) { const x = sw.getComponent(i, q); if (x > w) { w = x; n = names[si.getComponent(i, q)]; } } if (/Pelvis|Spine|Thigh|UpperArm|Clavicle/.test(n)) { m.getVertexPosition(i, p); p.applyMatrix4(inv); hide[i] = p.y < top - 0.012 * H ? 1 : 0; } }
  const ix = g.index, out = []; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); if (!(hide[a] && hide[b] && hide[c])) out.push(a, b, c); }
  g.setIndex(out); CUT.set(k, g); return g;
}

// dresses a cloned avatar in its rest pose. hem: 0 at the ankle … 1 at the hip
export function wearRobe(obj, id, color = "#efe6d2", trim = "#b98a35", hem = 0.1) {
  const meshes = []; obj.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); }); if (!meshes.length) return;
  const skel = meshes[0].skeleton, key = id + hem; if (!SHAPES.has(key)) SHAPES.set(key, shape(obj, meshes.filter(m => m.skeleton.bones.length === skel.bones.length), skel, hem));
  const inv = obj.matrixWorld.clone().invert(), hd = V(), nk = V(); for (const b of skel.bones) { if (b.name === "Bip01_Head") b.getWorldPosition(hd).applyMatrix4(inv); if (b.name === "Bip01_Neck") b.getWorldPosition(nk).applyMatrix4(inv); }
  for (const b of meshes) { b.userData.toModel = inv.clone().multiply(b.matrixWorld); b.geometry = trimmed(b, key, nk.y, hd.y * 1.1); }
  const m = new THREE.SkinnedMesh(SHAPES.get(key), new THREE.MeshStandardMaterial({ map: clothTexture(color, trim), roughness: 0.92, side: THREE.DoubleSide })); m.name = "robe"; m.castShadow = true; m.frustumCulled = false;
  obj.add(m); m.updateMatrixWorld(true); m.bind(skel, new THREE.Matrix4());
}

// short tight curls over the scalp, one instanced mesh carried by the head bone
const ball = new THREE.TorusGeometry(0.0075, 0.0042, 5, 9), hairMat = new THREE.MeshStandardMaterial({ color: 0x1a100a, roughness: 0.85 });
export function wearCurls(obj) {
  let head = null; obj.traverse(o => { if (o.isBone && o.name === "Bip01_Head") head = o; }); if (!head) return;
  obj.updateMatrixWorld(true); const h = head.getWorldPosition(V()), p = V(), n = V(), spots = []; let top = -9, back = 9, front = -9; const all = [];
  obj.traverse(o => { if (!o.isSkinnedMesh || o.name === "robe") return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { o.getVertexPosition(i, p); p.applyMatrix4(o.matrixWorld); if (p.y < h.y - 0.02 || Math.abs(p.x - h.x) > 0.13) continue; all.push(p.clone()); if (p.y > top) top = p.y; back = Math.min(back, p.z); front = Math.max(front, p.z); } });
  const c = new THREE.Vector3(h.x, top - 0.085, (back + front) / 2), H = top - h.y;
  // even spread of directions; each is pushed out to the scalp behind the hairline
  for (let i = 0; i < 620; i++) { const y = 1 - (i + 0.5) / 620 * 1.5, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)); n.set(Math.cos(a) * r, y, Math.sin(a) * r); if (n.z > 0.12 + 0.62 * ss(n.y, 0.15, 0.75) || (n.y < -0.12 && n.z > -0.35)) continue; let best = 0; for (const q of all) { const d = q.clone().sub(c), l = d.length(); if (d.dot(n) / l > 0.955 && l > best) best = l; } if (best > 0.03 && best < 0.17) spots.push(c.clone().addScaledVector(n, best + 0.001)); }
  if (!spots.length) return; const im = new THREE.InstancedMesh(ball, hairMat, spots.length), o3 = new THREE.Object3D(); im.name = "curls"; im.castShadow = false; im.frustumCulled = false;
  spots.forEach((s, i) => { o3.position.copy(s); o3.rotation.set(i * 1.7, i * 2.3, i * 0.9); o3.scale.setScalar(0.95 + (i * 37 % 10) / 22); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); }); obj.add(im); im.updateMatrixWorld(true); head.attach(im);
}

// a small leather satchel worn on the back with two shoulder straps
export function satchel() {
  const g = new THREE.Group(), L = new THREE.MeshStandardMaterial({ color: 0x6b3d1c, roughness: 0.62 }), D = new THREE.MeshStandardMaterial({ color: 0x482711, roughness: 0.65 }), B = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.35, metalness: 0.8 });
  const rounded = (w, h, d, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).translate(0, 0, -d / 2); };
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(rounded(0.21, 0.25, 0.075, 0.035), L, 0, 0, 0); add(rounded(0.215, 0.13, 0.012, 0.03), D, 0, 0.065, -0.05); add(rounded(0.13, 0.09, 0.02, 0.02), D, 0, -0.065, -0.05);
  for (const x of [-0.05, 0.05]) { add(new THREE.BoxGeometry(0.018, 0.09, 0.006), L, x, 0.0, -0.064); add(new THREE.BoxGeometry(0.024, 0.02, 0.008), B, x, -0.025, -0.066); }
  return g;
}
// two straps laid on the measured chest and shoulders (needs the robe first)
export function wearStraps(obj, w = 0.072) {
  let robe = null, sp = null; obj.traverse(o => { if (o.name === "robe") robe = o; if (o.isBone && o.name === "Bip01_Spine2") sp = o; }); if (!robe || !sp) return;
  const rings = robe.geometry.userData.rings, mat = new THREE.MeshStandardMaterial({ color: 0x5a3216, roughness: 0.62, side: THREE.DoubleSide });
  const zAt = (y, x, front) => { let r = rings[0]; for (const q of rings) if (Math.abs(q.y - y) < Math.abs(r.y - y)) r = q; let best = null, bd = 9; for (const [px, pz] of r.pts) { if (front ? pz < r.cz : pz > r.cz) continue; const d = Math.abs(px - x); if (d < bd) { bd = d; best = pz; } } return best; };
  const topR = rings.find(r => Math.max(...r.pts.map(q => q[0] - r.cx)) > w + 0.02) || rings[4], y0 = topR.y + 0.008;
  for (const s of [-1, 1]) {
    const cx = topR.cx, P = []; for (let i = 5; i >= 1; i--) { const y = y0 - 0.012 - i * 0.032, x = cx + s * (w + (i > 3 ? (i - 3) * 0.022 : 0)); P.push([x, y, zAt(y, x, true) + 0.007]); }
    P.push([cx + s * w, y0 + 0.004, topR.cz + 0.03], [cx + s * w, y0 + 0.004, topR.cz - 0.03]); for (let i = 1; i <= 3; i++) { const y = y0 - 0.012 - i * 0.03, x = cx + s * w; P.push([x, y, zAt(y, x, false) - 0.008]); }
    const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), N = 40, pos = [], ix = []; for (let i = 0; i <= N; i++) { const p = c.getPointAt(i / N); for (const [dx, k] of [[-0.013, 0], [0, 1], [0.013, 0]]) { const n = p.clone().sub(new THREE.Vector3(cx, p.y - 0.02, topR.cz)).normalize(); pos.push(p.x + dx, p.y + n.y * 0.004 * k, p.z + n.z * 0.004 * k); } } for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.frustumCulled = false; obj.add(m); m.updateMatrixWorld(true); sp.attach(m);
  }
}
