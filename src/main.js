// «رحلة الواحة» — Oasis Journey: the training oasis (chapters one to four) and the tales, starting with «ود السلطان».
// Boot, regions, quests, story scenes, online play and the frame loop.
import { PLAYERS } from "./actors/players.js";
import * as THREE from "three";
import { Water, EffectComposer, RenderPass, UnrealBloomPass, OutputPass } from "three/addons";
import * as W from "./world/world.js";
import { AvatarLib, Avatar } from "./actors/avatars.js";
import { drawWorld } from "./ui/worldmap.js";
import { createBag } from "./tools/bag.js";
import { Gear } from "./actors/gear.js";
import { Input, Player, Remote, collide } from "./actors/player.js";
import { buildNile, nileHeight, nileWet, nileDirt, NILE, NILE_BOUNDS, WATER_Y, angareeb, zEdge, zFar } from "./world/nile.js";
import * as TALE from "./tales/sultan.js";
import * as TALE_F from "./tales/fatna.js";
import * as TALE_D from "./tales/doves.js";
import { buildDoves, DOVES, DOVES_BOUNDS } from "./world/doves.js";
import * as TALE_O from "./tales/orphan.js";
import * as TALE_T from "./tales/tamar.js";
import * as TALE_K from "./tales/king.js";
import * as TALE_B from "./tales/bunni.js";
import * as TALE_H from "./tales/dahab.js";
import { buildTamar, tamHeight, tamWet, tamDirt, TAM, TAM_BOUNDS } from "./world/tamar.js";
import { buildSavanna, savHeight, savWet, savDirt, SAV, SAV_BOUNDS } from "./world/savanna.js";
import { buildWild, wildHeight, wildWet, wildDirt, WILD, WILD_BOUNDS } from "./world/wild.js";
import { CAST } from "./actors/cast.js";
import { Mount, Hare, fish as fishMesh, trough as troughMesh, hutch as hutchMesh, jetty as jettyMesh, packs, thornBush, signalPile, heldHare } from "./actors/animals.js";
import { connect, newCode, cleanCode, Sender, MAX_PLAYERS } from "./core/net.js";
import { emptyWorld, mergeWorld, total, bump, STEPS, STORY, stepIndex, GOALS, CARRY, CHAPTERS, chapterOf } from "./core/quests.js";
import { Sfx } from "./audio/sfx.js";
import { mergeStatic } from "./core/merge.js";
import { loadPaths, url } from "./core/paths.js";

const $ = s => document.querySelector(s);
const q = new URLSearchParams(location.search);
const store = {
  get(k, d = null) { try { const v = localStorage.getItem("oasis:v1:" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("oasis:v1:" + k, JSON.stringify(v)); } catch { /* storage may be off */ } },
  del(k) { try { localStorage.removeItem("oasis:v1:" + k); } catch { /* storage may be off */ } },
  keys(prefix) { try { return Object.keys(localStorage).filter(k => k.startsWith("oasis:v1:" + prefix)).map(k => k.slice(9)); } catch { return []; } },
};
const touch = matchMedia("(pointer: coarse)").matches;
const TIER = q.get("q") || store.get("quality") || (touch ? "medium" : "high");
const Q = {
  low: { dpr: 1, shadows: 0, palms: 55, grass: 1200, shrubs: 0, water: "simple", post: false, seg: 160, lod: false },
  medium: { dpr: 1.5, shadows: 1024, palms: 80, grass: 2600, shrubs: 0, water: "simple", post: false, seg: 224, lod: false },
  high: { dpr: 2, shadows: 2048, palms: 95, grass: 4800, shrubs: 45, water: "reflect", post: true, seg: 300, lod: true },
}[TIER] || null;
const QT = Q ? TIER : "medium", QS = Q || { dpr: 1.5, shadows: 1024, palms: 80, grass: 2600, shrubs: 0, water: "simple", post: false, seg: 224, lod: false };
// which place this page shows: the oasis (training, and the storyteller's fire) or the town of the first tale
const REG = ["nile", "wild", "doves", "tamar", "king", "bunni", "dahab", "yatim"].includes(q.get("r")) ? q.get("r") : "oasis";
// the tales: where each one happens and its module
const TALES = { sultan: { region: "nile", n: 1, c: "#8a5a1e", d: "عنده ثلاثة أصحاب وثلاث بيضات. ساعد ود السلطان ليعرف من هو صاحبه بحق.", mod: TALE, name: "ود السلطان", skill: "حسن الاختيار" }, fatna: { region: "wild", n: 2, c: "#5a2a4a", d: "تتبّع الأثر في الخلاء، واكشف العجوز المتنكّرة، وأنقذ مريم الصغيرة مع فاطمة الذكيّة.", mod: TALE_F, name: "فاطمة السمحة", skill: "الشجاعة والتسلّل" }, doves: { region: "doves", n: 3, c: "#2f6f8f", d: "سبعة ثيران وحمامة بيضاء تعرف اسمك. غنِّ لها حتى تنزل.", mod: TALE_D, name: "يا حمام يا دمام", skill: "الوفاء للأهل والغناء" }, orphan: { region: "yatim", n: 4, c: "#2f6b45", d: "خمسة ريالات فدى بها ثعبانًا وفأرًا وسمكة. والمعروف لا يضيع.", mod: TALE_O, name: "محمد اليتيم", skill: "الرحمة بالحيوان" }, tamar: { region: "tamar", n: 5, c: "#6b3a1e", d: "غولٌ حفظ أغنية الباب. نادِ كلباتك الثلاث: عرديب، ساسو، نمرة.", mod: TALE_T, name: "عرديب ساسو", skill: "الحذر والفطنة" }, king: { region: "king", n: 6, c: "#7a5a1e", d: "ملكٌ يخاف على ذهبه وغريبٌ حلو اللسان. أخرج ستّ البنات من البرج.", mod: TALE_K, name: "الملك البخيل", skill: "الكرم والصدق" }, bunni: { region: "bunni", n: 7, c: "#7a4a2a", d: "غارت منها البنات فتركنها في البحر. اتبع غناءها حتى تجدها.", mod: TALE_B, name: "أم توب بنّي", skill: "الوفاء والتسامح" }, dahab: { region: "dahab", n: 8, c: "#8a6a2a", d: "بئرٌ جفّت وآثارٌ على الرمل. تسلّل إلى الكهف والغول نائم.", mod: TALE_H, name: "أم دهيبون", skill: "الحذر واختيار الأصحاب" } };
// the miserly king's tale is set in the same riverside town as «ود السلطان»
const TOWN = REG === "nile" || REG === "king" || REG === "yatim";
// «أم توب بنّي» is set in the dove village on the Nile of «يا حمام يا دمام»
const VILLAGE = REG === "doves" || REG === "bunni";
// «أم دهيبون» is set in the wilderness of «فاطمة السمحة والغول»
const WILDS = REG === "wild" || REG === "dahab";
const TALE_KEY = Object.keys(TALES).find(k => TALES[k].region === REG) || null, TAL = TALE_KEY ? TALES[TALE_KEY].mod : null;
const OUTRO = REG === "oasis" && TALES[q.get("outro")] ? q.get("outro") : null;
if (REG === "yatim") W.setRegion("nile", { height: TALE_O.yatHeight, bounds: TALE_O.YAT_BOUNDS, water: WATER_Y });
else if (TOWN) W.setRegion("nile", { height: nileHeight, bounds: NILE_BOUNDS, water: WATER_Y });
if (VILLAGE) W.setRegion("doves", { height: nileHeight, bounds: DOVES_BOUNDS, water: WATER_Y });
if (REG === "tamar") W.setRegion("tamar", { height: tamHeight, bounds: TAM_BOUNDS, water: -40 });
if (REG === "sav") W.setRegion("sav", { height: savHeight, bounds: SAV_BOUNDS, water: -40 });
if (WILDS) W.setRegion("wild", { height: wildHeight, bounds: WILD_BOUNDS, water: -40 });
const settings = Object.assign({ music: 0.7, sfx: 0.9, amb: 0.6, text: "normal", sens: 1, joyLeft: false, reduce: false, vibrate: true, names: true, kid: false }, store.get("settings", {}));
function applySettings() {
  document.body.classList.toggle("bigText", settings.text === "big"); document.body.classList.toggle("joyLeft", !!settings.joyLeft); document.body.classList.toggle("reduce", !!settings.reduce);
  Player.sens = settings.sens; sfx?.setVolumes({ music: settings.music, sfx: settings.sfx, amb: settings.amb });
}

/* ---------- renderer ---------- */
const canvas = $("#gl");
let R;
try { R = new THREE.WebGLRenderer({ canvas, antialias: !QS.post, powerPreference: "high-performance" }); }
catch (e) { $("#loadMsg").textContent = "هذا المتصفح لا يدعم الرسوم ثلاثية الأبعاد (WebGL). جرّب Chrome على الجوال أو فعّل تسريع الرسوم."; $("#loadBar").parentElement.hidden = true; throw e; }
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.74;
R.shadowMap.enabled = !!QS.shadows; R.shadowMap.type = THREE.PCFShadowMap;
W.setAniso(Math.min(QT === "high" ? 8 : 4, R.capabilities.getMaxAnisotropy()));
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(52, 1, 0.1, 1600);
let composer = null, bloom = null, resScale = 1;
function resize() {
  const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio, QS.dpr) * resScale;
  R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 60 : 50; cam.updateProjectionMatrix();
  if (composer) { composer.setPixelRatio(pr); composer.setSize(w, h); }
}
if (QS.post) {
  composer = new EffectComposer(R, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, cam));
  bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.18, 0.5, 0.95); composer.addPass(bloom);
  composer.addPass(new OutputPass());
}
addEventListener("resize", resize); resize();

/* ---------- loading progress ---------- */
const LM = THREE.DefaultLoadingManager; let loadDone = 0, loadTotal = 1;
LM.onProgress = (_u, a, b) => { loadDone = a; loadTotal = b; $("#loadBar").style.width = Math.round(a / Math.max(1, b) * 100) + "%"; };

/* ---------- sky and sun ---------- */
const sun = new THREE.DirectionalLight(0xffffff, 4.2); sun.castShadow = !!QS.shadows;
if (QS.shadows) { sun.shadow.mapSize.set(QS.shadows, QS.shadows); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; const s = QS.shadows > 1024 ? 30 : 22; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 220 }); sun.shadow.camera.updateProjectionMatrix(); }
scene.add(sun, sun.target);
// soft sky/ground fill so walls in shade keep their colour
const hemi = new THREE.HemisphereLight(0xdfe8ff, 0xd9a874, 0.7); scene.add(hemi);
const sunDir = new THREE.Vector3(0.5, 0.6, 0.3).normalize();
// the sky ships as an 8-bit log-encoded PNG (artifact pages serve no .hdr): decode it back to linear floats
async function sky() {
  const ROT = 2.35;
  const meta = await (await fetch("assets/sky/day.json")).json();
  const bmp = await createImageBitmap(await (await fetch("assets/sky/day.png")).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const cv = document.createElement("canvas"); cv.width = bmp.width; cv.height = bmp.height; const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(bmp, 0, 0);
  // half floats: filterable on every WebGL2 phone (32-bit float textures often are not)
  const px = g.getImageData(0, 0, bmp.width, bmp.height).data, n = bmp.width * bmp.height, data = new Uint16Array(n * 4), L = Math.log(25), lut = new Uint16Array(256), one = THREE.DataUtils.toHalfFloat(1);
  for (let i = 0; i < 256; i++) lut[i] = THREE.DataUtils.toHalfFloat(Math.exp(i / 255 * L) - 1);
  for (let i = 0; i < n; i++) { data[i * 4] = lut[px[i * 4]]; data[i * 4 + 1] = lut[px[i * 4 + 1]]; data[i * 4 + 2] = lut[px[i * 4 + 2]]; data[i * 4 + 3] = one; }
  const t = new THREE.DataTexture(data, bmp.width, bmp.height, THREE.RGBAFormat, THREE.HalfFloatType);
  t.flipY = true; t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(R); const env = pm.fromEquirectangular(t).texture; pm.dispose();
  const rot = new THREE.Euler(0, ROT, 0);
  scene.background = t; scene.environment = env; scene.backgroundRotation.copy(rot); scene.environmentRotation.copy(rot);
  scene.environmentIntensity = 0.9; scene.fog = new THREE.FogExp2(0xe9c9a2, 0.0016);
  sunDir.fromArray(meta.sun.dir).applyEuler(new THREE.Euler(0, -ROT, 0)); if (sunDir.y < 0.25) sunDir.y = 0.25; sunDir.normalize();
  sun.color.fromArray(meta.sun.col).lerp(new THREE.Color(1, 1, 1), 0.35);
}

/* ---------- world ---------- */
const V = W.SPOTS, hY = (x, z) => W.height(x, z);
const ticks = [];
let ground, water, well, sapling, grandma = null, fire, hut, pot, pile, heap;
let troughW, hutchHares = [], hares = [], animals = [], pileB, beaconFire, smoke, skewers = [], bobber, line, caravan = null;
const TROUGH = new THREE.Vector3(V.pen.x + 2.6, 0, V.pen.z + 1.2), J = W.JETTY;
const items = []; // {id, kind: "d" date | "s" stone | "w" firewood | "h" thorns | "e" egg nest, obj, ring, pos}
const STORY_SEATS = {};
const statics = new THREE.Group(); scene.add(statics); // never moves: merged after building
function put(o, x, z, ry = 0, y = 0, parent = scene) { o.position.set(x, hY(x, z) + y, z); o.rotation.y = ry; parent.add(o); return o; }
/* ---------- the town of the first tale ---------- */
let tale = null, NW = null;
async function buildNileWorld() {
  ground = W.terrain({ seg: QS.seg, center: [0, REG === "yatim" ? -16 : 8], wet: REG === "yatim" ? TALE_O.yatWet : nileWet, dirt: nileDirt, dig: [9999, 9999] }); scene.add(ground);
  water = W.simpleWater(0, new THREE.PlaneGeometry(1400, 1400)); ticks.push(water.userData.tick); scene.add(water);
  NW = buildNile(scene, statics, { palmsQ: Math.round(QS.palms * 0.8), lod: QS.lod, shadows: !!QS.shadows });
  let last = 0; for (const f of NW.ticks) ticks.push(tt => { f(tt, Math.min(0.05, tt - last)); last = tt; });
  // the palace kitchen: a small fire under a pot on the hearth stones
  const kf = W.campfire(scene, new THREE.Vector3(NILE.kitchen.x, hY(NILE.kitchen.x, NILE.kitchen.z) + 0.04, NILE.kitchen.z)); kf.scale.setScalar(0.5); kf.userData.level = 0.25; ticks.push(kf.userData.tick); NW.fire = kf;
  const kp = W.cookPot(); kp.group.scale.setScalar(0.6); put(kp.group, NILE.kitchen.x, NILE.kitchen.z, 0, 0.37); ticks.push(kp.tick); NW.pot = kp;
  // grass along the bank and the field edges
  const r = W.rng(5), gp = [];
  for (let i = 0; i < QS.grass * 2 && gp.length < QS.grass * 0.6; i++) { const x = -60 + r() * 120, z = zEdge(x) + r() * 22; if (Math.abs(x) < 3 || [NILE.river, NILE.landing, NILE.sagia].some(p => Math.hypot(x - p.x, z - p.z) < 3.5)) continue; gp.push({ x, z, ry: r() * 6.28, s: 0.5 + r() * 0.7 }); }
  W.grass(scene, gp);
  tale = (REG === "king" ? TALE_K : REG === "yatim" ? TALE_O : TALE).createTale(ctx); await tale.build(NW);
  const m = mergeAll(); console.info("static meshes", m.before, "->", m.after);
}
/* ---------- the wilderness of the second tale ---------- */
async function buildWildWorld() {
  ground = W.terrain({ seg: QS.seg, center: [0, 6], wet: wildWet, dirt: wildDirt, dig: [9999, 9999] }); scene.add(ground);
  NW = buildWild(scene, statics, { shadows: !!QS.shadows });
  const vf = W.campfire(scene, new THREE.Vector3(WILD.fire.x, hY(WILD.fire.x, WILD.fire.z) + 0.04, WILD.fire.z)); vf.scale.setScalar(0.7); vf.userData.level = 0.7; ticks.push(vf.userData.tick); NW.fire = vf;
  W.COLLIDERS.push({ x: WILD.fire.x, z: WILD.fire.z, r: 0.6 });
  await W.place(statics, "stone_fire_pit", WILD.fire.x, WILD.fire.z, { s: 0.9, y: -0.02 }).catch(e => console.warn(e));
  const r = W.rng(8), gp = []; for (let i = 0; i < QS.grass && gp.length < QS.grass * 0.45; i++) { const x = -55 + r() * 110, z = -6 + r() * 60; if (W.height(x, z) > 2 || Math.hypot(x - WILD.village.x, z - WILD.village.z) < 10 || Math.hypot(x - WILD.hut.x, z - WILD.hut.z) < 5) continue; gp.push({ x, z, ry: r() * 6.28, s: 0.4 + r() * 0.6 }); }
  W.grass(scene, gp);
  tale = (REG === "dahab" ? TALE_H : TALE_F).createTale(ctx); await tale.build(NW);
  const m = mergeAll(); console.info("static meshes", m.before, "->", m.after);
}
/* ---------- the dove village of the third tale ---------- */
async function buildDovesWorld() {
  ground = W.terrain({ seg: QS.seg, center: [0, 6], wet: nileWet, dirt: nileDirt, dig: [9999, 9999] }); scene.add(ground);
  water = W.simpleWater(0, new THREE.PlaneGeometry(1400, 1400)); ticks.push(water.userData.tick); scene.add(water);
  NW = buildDoves(scene, statics, { palmsQ: Math.round(QS.palms * 0.6), lod: QS.lod, shadows: !!QS.shadows });
  let last = 0; for (const f of NW.ticks) ticks.push(tt => { f(tt, Math.min(0.05, tt - last)); last = tt; });
  const r = W.rng(6), gp = []; for (let i = 0; i < QS.grass * 2 && gp.length < QS.grass * 0.6; i++) { const x = -60 + r() * 120, z = zEdge(x) + r() * 24; if (Math.abs(x) < 3 || Math.hypot(x - DOVES.tree.x, z - DOVES.tree.z) < 3 || Math.hypot(x - DOVES.sagia.x, z - DOVES.sagia.z) < 4) continue; gp.push({ x, z, ry: r() * 6.28, s: 0.5 + r() * 0.7 }); }
  W.grass(scene, gp);
  tale = (REG === "bunni" ? TALE_B : TALE_D).createTale(ctx); await tale.build(NW);
  const m = mergeAll(); console.info("static meshes", m.before, "->", m.after);
}
/* ---------- the acacia pasture of the fourth tale ---------- */
async function buildSavWorld() {
  ground = W.terrain({ seg: QS.seg, center: [0, 2], wet: savWet, dirt: savDirt, dig: [9999, 9999] }); scene.add(ground);
  NW = buildSavanna(scene, statics, { shadows: !!QS.shadows });
  // tall dry grass all over the pasture, thinner in the village and the yards
  const r = W.rng(11), gp = []; for (let i = 0; i < QS.grass * 2 && gp.length < QS.grass * 0.8; i++) { const x = -56 + r() * 112, z = -50 + r() * 100; if (savDirt(x, z, W.fbm) > 0.75 || Math.hypot(x - SAV.hill.x, z - SAV.hill.z) < 9) continue; gp.push({ x, z, ry: r() * 6.28, s: 0.6 + r() * 0.8 }); }
  W.grass(scene, gp);
  tale = TALE_O.createTale(ctx); await tale.build(NW);
  const m = mergeAll(); console.info("static meshes", m.before, "->", m.after);
}
/* ---------- the tamarind bush of the fifth tale ---------- */
async function buildTamarWorld() {
  ground = W.terrain({ seg: QS.seg, center: [2, 0], wet: tamWet, dirt: tamDirt, dig: [9999, 9999] }); scene.add(ground);
  NW = buildTamar(scene, statics, { shadows: !!QS.shadows });
  const ff = W.campfire(scene, new THREE.Vector3(TAM.forge.x - 0.9 + Math.cos(0.2) * 0, hY(TAM.forge.x, TAM.forge.z) + 0.46, TAM.forge.z)); ff.scale.setScalar(0.35); ff.userData.level = 0.6; ticks.push(ff.userData.tick);
  const r = W.rng(13), gp = []; for (let i = 0; i < QS.grass * 2 && gp.length < QS.grass * 0.7; i++) { const x = -54 + r() * 110, z = -40 + r() * 92; if (tamDirt(x, z, W.fbm) > 0.75 || W.height(x, z) > 3) continue; gp.push({ x, z, ry: r() * 6.28, s: 0.5 + r() * 0.8 }); }
  W.grass(scene, gp);
  tale = TALE_T.createTale(ctx); await tale.build(NW);
  const m = mergeAll(); console.info("static meshes", m.before, "->", m.after);
}
// what the heritage glass can find here: tagged objects (nearest to the middle of the map) and a few places
const spots = [];
function mergeAll() {
  const B = W.BOUNDS, by = new Map(), add = (id, x, z, h) => { const d = Math.hypot(x - B.x, z - B.z); if (d > B.r - 1) return; const L = by.get(id) || []; L.push({ id, d, h, pos: new THREE.Vector3(x, hY(x, z), z) }); by.set(id, L); };
  scene.updateMatrixWorld(true); const p = new THREE.Vector3(); scene.traverse(o => { if (o.userData.her) { o.getWorldPosition(p); const tall = { qutiya: 1.6, jalous: 1.8, hashab: 2, ardeb: 2, tabaldi: 2.2, dovecote: 2.4, sagia: 2 }[o.userData.her] || 1.5; add(o.userData.her, p.x, p.z, tall); } });
  if (TOWN || VILLAGE) { add("nile", 6, zEdge(6) + 1.2, 1); }
  if (REG === "oasis") { add("palm", V.seedling.x, V.seedling.z, 2); add("camel", V.pen.x - 1.8, V.pen.z + 2.2, 2.4); add("kanoon", V.fire.x, V.fire.z, 1.6); add("torya", V.well.x + 1.6, V.well.z, 1.4); add("hija", V.grandma.x, V.grandma.z, 1.9); }
  for (const L of by.values()) spots.push(...L.sort((a, b) => a.d - b.d).slice(0, 1));
  return mergeStatic(statics);
}
async function buildWorld() {
  if (REG === "tamar") return buildTamarWorld();
  if (REG === "sav") return buildSavWorld();
  if (TOWN) return buildNileWorld();
  if (VILLAGE) return buildDovesWorld();
  if (WILDS) return buildWildWorld();
  ground = W.terrain({ seg: QS.seg }); scene.add(ground);
  if (QS.water === "reflect") {
    water = new Water(new THREE.CircleGeometry(30, 72), { textureWidth: 512, textureHeight: 512, waterNormals: W.waterNormals(), sunDirection: sunDir.clone(), sunColor: 0xfff0d0, waterColor: 0x0a3a31, distortionScale: 1.1, fog: true });
    water.rotation.x = -Math.PI / 2; water.position.set(W.POND.x, W.POND.y, W.POND.z); water.material.uniforms.size.value = 3.5;
    ticks.push(t => { water.material.uniforms.time.value = t * 0.5; });
  } else { water = W.simpleWater(30); ticks.push(water.userData.tick); }
  scene.add(water);
  const palms = W.palmPlaces(QS.palms);
  W.palms(scene, palms, { lod: QS.lod, shadows: !!QS.shadows });
  W.palms(scene, [{ x: -48, z: 44, ry: 1, s: 1.05, v: 2 }, { x: 60, z: -50, ry: 3, s: 1, v: 1 }], { lod: QS.lod, shadows: false });
  // village: four finished huts around the fire, a thorn fence
  [[V.village.x - 5, V.village.z - 4, 0.6, 2.6, 3.2], [V.village.x + 5, V.village.z - 5, -0.5, 2.2, 2.8], [V.village.x + 7, V.village.z + 4, -1.9, 2.2, 2.8], [V.village.x - 6, V.village.z + 6, 2.2, 2.2, 2.8]]
    .forEach(([x, z, d, r, rh]) => { put(W.tukul({ stage: 3, door: d, r, roofH: rh }), x, z, 0, -0.1, statics); W.COLLIDERS.push({ x, z, r: r + 0.4 }); });
  scene.add(W.zariba(V.village.x, V.village.z, 12.5, -2.2, 2.6));
  fire = W.campfire(scene, new THREE.Vector3(V.fire.x, hY(V.fire.x, V.fire.z) + 0.05, V.fire.z)); ticks.push(fire.userData.tick);
  pot = W.cookPot(); put(pot.group, V.fire.x, V.fire.z, 0, 0.62); ticks.push(pot.tick);
  W.COLLIDERS.push({ x: V.fire.x, z: V.fire.z, r: 0.95 });
  // two angareebs by the fire: the storyteller's, and the children's across from it
  for (const [k, dx, dz, ry] of [["teller", -2.7, 0.4, Math.PI / 2], ["kids", 2.8, 0.2, -Math.PI / 2]]) { const x = V.fire.x + dx, z = V.fire.z + dz; put(angareeb(), x, z, ry, 0, statics); W.wallRect(x, z, 1.95, 0.9, ry, 0.05); for (let i = 1; i <= 4; i++) W.WALLS.at(-i).h = 0.5; STORY_SEATS[k] = { x, z, ry, y: hY(x, z) + 0.45 }; }
  // chapter two's hut: it grows with the shared work
  hut = W.hutSite({ door: 0.9, bricks: GOALS.bricks, straw: GOALS.straw }); put(hut.group, V.build.x, V.build.z, 0, -0.1); W.COLLIDERS.push({ x: V.build.x, z: V.build.z, r: 2.7 });
  pile = put(W.brickPile(50, 4), V.build.x + 3.6, V.build.z + 1.6, 0.6); W.COLLIDERS.push({ x: V.build.x + 3.6, z: V.build.z + 1.6, r: 0.7 });
  [[3.4, -1.8, 0.3], [4.3, -2.4, 0.1]].forEach(([dx, dz, r]) => put(W.strawBundle(), V.build.x + dx, V.build.z + dz, r, 0, statics));
  // the well site and the young palm
  well = W.wellSite(); put(well.group, V.well.x, V.well.z, 0.2, 0); W.COLLIDERS.push({ x: V.well.x, z: V.well.z, r: 1.35 });
  sapling = W.seedling(); put(sapling, V.seedling.x, V.seedling.z, 0.4, -0.02); W.COLLIDERS.push({ x: V.seedling.x, z: V.seedling.z, r: 0.55 });
  // straw heap: the first open spot north of the hut, clear of palm trunks
  V.straw = [[12, 35], [4, 36], [17, 33], [9, 39], [20, 30]].map(([x, z]) => new THREE.Vector3(x, 0, z)).find(p => hY(p.x, p.z) > W.POND.y + 0.3 && !W.COLLIDERS.some(c => Math.hypot(p.x - c.x, p.z - c.z) < c.r + 1.6)) || new THREE.Vector3(15, 0, 31);
  heap = put(W.strawHeap(), V.straw.x, V.straw.z, 0.3); W.COLLIDERS.push({ x: V.straw.x, z: V.straw.z, r: 1.1 });
  // grass around the pond and in the grove
  const r = W.rng(99), gp = [];
  for (let i = 0; i < QS.grass * 2 && gp.length < QS.grass; i++) {
    const ring = r() < 0.6, a = r() * 6.28;
    const R2 = ring ? W.pondR(W.POND.x + Math.cos(a), W.POND.z + Math.sin(a)) - 1.2 + Math.pow(r(), 1.6) * 14 : 8 + Math.pow(r(), 0.8) * 46;
    const x = ring ? W.POND.x + Math.cos(a) * R2 : 4 + Math.cos(a) * R2, z = ring ? W.POND.z + Math.sin(a) * R2 : Math.sin(a) * R2;
    if (hY(x, z) < W.POND.y + 0.05 || [V.village, V.well, V.seedling, V.fire, V.build, V.straw].some(p => Math.hypot(x - p.x, z - p.z) < 4.5)) continue;
    gp.push({ x, z, ry: r() * 6.28, s: 0.6 + r() * 0.7 });
  }
  W.grass(scene, gp);
  // dates under the palms closest to the village and the pond
  const near = palms.map(p => ({ p, d: Math.hypot(p.x - 14, p.z - 6) })).sort((a, b) => a.d - b.d).slice(0, 18).filter((_, i) => i % 2 === 0).slice(0, 10);
  near.forEach(({ p }, i) => {
    let x = p.x, z = p.z; for (let k = 0; k < 8; k++) { const a = i * 1.7 + k * 0.8; x = p.x + Math.cos(a) * 1.3; z = p.z + Math.sin(a) * 1.3; if (hY(x, z) > W.POND.y + 0.1) break; }
    const o = put(W.dateCluster(), x, z, r() * 6, 0.0); addItem("d" + i, "d", o);
  });
  // stones on the dunes between the well and the grove
  const sr = W.rng(31); let si = 0;
  for (let k = 0; k < 200 && si < 12; k++) {
    const a = sr() * 6.28, d = 6 + sr() * 16, x = V.well.x + Math.cos(a) * d, z = V.well.z + Math.sin(a) * d;
    if (hY(x, z) < W.POND.y + 0.2 || W.COLLIDERS.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 1.2) || items.some(it => it.pos.distanceTo(new THREE.Vector3(x, it.pos.y, z)) < 2.5)) continue;
    const o = put(W.stonePickup(si + 3), x, z, sr() * 6, 0.08); addItem("s" + si, "s", o); si++;
  }
  // dry branches for the fire, around the village and the grove
  const wr = W.rng(43); let wi = 0;
  for (let k = 0; k < 300 && wi < 9; k++) {
    const a = wr() * 6.28, d = 9 + wr() * 18, x = V.fire.x - 6 + Math.cos(a) * d, z = V.fire.z + 4 + Math.sin(a) * d;
    if (hY(x, z) < W.POND.y + 0.2 || W.COLLIDERS.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 1) || Math.hypot(x - V.village.x, z - V.village.z) < 13.5 || items.some(it => Math.hypot(it.pos.x - x, it.pos.z - z) < 2.5)) continue;
    const o = put(W.branch(wi), x, z, wr() * 6); addItem("w" + wi, "w", o); wi++;
  }
  // chapter three: the animal pen with a trough, camels and donkeys; the hare meadow and its hutch; the fishing jetty
  const gapA = Math.atan2(V.village.z - V.pen.z, V.village.x - V.pen.x);
  scene.add(W.zariba(V.pen.x, V.pen.z, 6.2, gapA + 0.42, gapA + Math.PI * 2 - 0.42, 21));
  troughW = troughMesh(); put(troughW.group, TROUGH.x, TROUGH.z, 1.2, -0.02); W.COLLIDERS.push({ x: TROUGH.x, z: TROUGH.z, r: 0.95 });
  [["camel", -1.8, 2.2, 0.4, 0xb3322a], ["camel", 1.2, -2.6, 2.6, 0x1f6d6a], ["donkey", -2.6, -1.0, -0.8, 0x7a4a9a], ["donkey", 0.2, 0.6, 1.9, 0xc9822a]].forEach(([kind, dx, dz, yaw, col]) => {
    const m = new Mount(kind, { saddle: col }); const a = { m, kind, x: V.pen.x + dx, z: V.pen.z + dz, yaw, rider: null, col: { x: 0, z: 0, r: m.radius } };
    W.COLLIDERS.push(a.col); parkAnimal(a); scene.add(m.root); animals.push(a);
  });
  put(hutchMesh(), V.hutch.x, V.hutch.z, Math.atan2(V.rabbits.x - V.hutch.x, V.rabbits.z - V.hutch.z)); W.COLLIDERS.push({ x: V.hutch.x, z: V.hutch.z, r: 0.95 });
  for (let i = 0; i < 3; i++) { const h = heldHare(); h.scale.setScalar(0.85); put(h, V.hutch.x - 0.4 + i * 0.4, V.hutch.z + (i % 2) * 0.2 - 0.1, i * 1.3, 0.38); h.visible = false; hutchHares.push(h); }
  for (let i = 0; i < 6; i++) { const h = new Hare(V.rabbits, 300 + i); h.id = "r" + i; scene.add(h.root); hares.push(h); }
  const jt = jettyMesh(J.len); jt.position.set(J.root.x, J.y - 0.03, J.root.z); jt.rotation.y = Math.atan2(J.dir.x, J.dir.z); scene.add(jt);
  bobber = new THREE.Group(); { const a = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd8342a, roughness: 0.4 })), b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })); b.position.y = 0.01; bobber.add(a, b); }
  bobber.visible = false; scene.add(bobber);
  line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xf0ead8, transparent: true, opacity: 0.8 })); line.frustumCulled = false; line.visible = false; scene.add(line);
  // fish grilled on sticks around the village fire
  for (let i = 0; i < 3; i++) {
    const a = 0.6 + i * 2.1, g = new THREE.Group(); g.add(W.stick(new THREE.Vector3(Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05), new THREE.Vector3(Math.cos(a) * 0.45, 0.85, Math.sin(a) * 0.45), 0.012, W.mats().pole));
    const f = fishMesh(0x8a5a2a); f.position.set(Math.cos(a) * 0.62, 0.62, Math.sin(a) * 0.62); f.rotation.set(-0.9, -a + Math.PI / 2, 0); f.rotateX(Math.PI / 2); g.add(f);
    put(g, V.fire.x, V.fire.z); g.visible = false; skewers.push(g);
  }
  // chapter four: thorn bushes on the hill, the signal pile at the top, its fire and smoke
  pileB = signalPile(4); put(pileB.group, V.lookout.x, V.lookout.z, 0, -0.05); W.COLLIDERS.push({ x: V.lookout.x, z: V.lookout.z, r: 1.6 });
  beaconFire = W.campfire(scene, new THREE.Vector3(V.lookout.x, hY(V.lookout.x, V.lookout.z) + 0.9, V.lookout.z)); beaconFire.scale.setScalar(3.4); beaconFire.userData.level = 0; ticks.push(beaconFire.userData.tick);
  smoke = makeSmoke(new THREE.Vector3(V.lookout.x, hY(V.lookout.x, V.lookout.z) + 3, V.lookout.z));
  const hr = W.rng(61); let hi = 0;
  for (let k = 0; k < 300 && hi < 6; k++) {
    const a = hr() * 6.28, d = 6 + hr() * 13, x = V.lookout.x + Math.cos(a) * d, z = V.lookout.z + Math.sin(a) * d;
    if (Math.hypot(x - W.BOUNDS.x, z - W.BOUNDS.z) > W.BOUNDS.r - 2 || items.some(it => Math.hypot(it.pos.x - x, it.pos.z - z) < 3)) continue;
    addItem("h" + hi, "h", put(thornBush(hi), x, z, hr() * 6)); hi++;
  }
  // a few props (CC0 models)
  const P = (n, x, z, o) => W.place(scene, n, x, z, { ...o, parent: statics }).catch(e => console.warn(n, e));
  await Promise.all([
    P("stone_fire_pit", V.fire.x, V.fire.z, { s: 1.1, y: -0.02 }),
    P("wooden_bucket_01", V.well.x + 1.9, V.well.z + 1.4, { s: 1 }), P("wooden_bucket_01", V.grandma.x - 1.2, V.grandma.z + 0.5, { s: 1, ry: 1 }),
    P("ceramic_pot", V.grandma.x + 1.1, V.grandma.z - 0.3, { s: 1.2, solid: 0.35 }), P("ceramic_pot", V.village.x + 4, V.village.z - 9, { s: 1.3, solid: 0.3 }),
    P("ceramic_pot", V.village.x - 3, V.village.z - 8.5, { s: 1.2, solid: 0.3 }),
  ]);
  if (QS.shrubs) {
    const sp = []; const rr = W.rng(7);
    for (let i = 0; i < 400 && sp.length < QS.shrubs; i++) { const a = rr() * 6.28, d = 10 + rr() * 50, x = 4 + Math.cos(a) * d, z = Math.sin(a) * d; if (hY(x, z) < W.POND.y + 0.1 || W.COLLIDERS.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 2) || items.some(it => Math.hypot(it.pos.x - x, it.pos.z - z) < 2.5) || [V.well, V.seedling, V.spawn, V.grandma].some(p => Math.hypot(x - p.x, z - p.z) < 6)) continue; sp.push({ x, z, ry: rr() * 6.28, s: 0.7 + rr() * 0.8, y: -0.05 }); }
    await W.scatter(scene, "shrub_03", sp, QT === "high").catch(e => console.warn(e));
  }
  const m = mergeAll(); console.info("static meshes", m.before, "->", m.after);
}
function addItem(id, kind, obj) {
  const ring = W.marker(kind === "s" ? 0.6 : kind === "w" || kind === "h" ? 0.65 : kind === "e" ? 0.45 : 0.55, { d: 0xffd27a, s: 0xbfe7ff, w: 0xff9a4a, h: 0xff9a4a, e: 0xfff3a0 }[kind]); ring.position.copy(obj.position); ring.position.y += 0.03; scene.add(ring);
  items.push({ id, kind, obj, ring, pos: obj.position.clone() });
}

// a resting animal: placed on the ground with its collider
function parkAnimal(a) { a.m.root.position.set(a.x, W.groundAt(a.x, a.z), a.z); a.m.root.rotation.y = a.yaw; a.col.x = a.x; a.col.z = a.z; a.m.update(0, 0); }
// signal smoke: soft grey puffs rising and widening above the hill
function makeSmoke(at) {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(120,112,104,.9)"); gr.addColorStop(0.5, "rgba(140,132,124,.5)"); gr.addColorStop(1, "rgba(150,142,134,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const mat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false, transparent: true, fog: true });
  const grp = new THREE.Group(); grp.position.copy(at); grp.visible = false; scene.add(grp); const puffs = [];
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(mat.clone()); grp.add(s); puffs.push({ s, k: i / 14 }); }
  ticks.push(t => { if (!grp.visible) return; for (const p of puffs) { const k = (p.k + t * 0.045) % 1; p.s.position.set(Math.sin(k * 9 + p.k * 20) * (0.5 + k * 3), k * 26, Math.cos(k * 7) * k * 2); p.s.scale.setScalar(1.5 + k * 9); p.s.material.opacity = Math.sin(Math.PI * Math.min(1, k * 1.4)) * 0.75; } });
  return grp;
}
// the caravan: a merchant leads three loaded camels from the open desert to the village
const CAR_A = new THREE.Vector3(96, 0, 62), CAR_SPEED = 2.3;
function startCaravan(arrived) {
  if (caravan) return;
  const L = CAR_A.distanceTo(V.caravan); caravan = { d: arrived ? L : 0, L, camels: [], lead: null };
  for (let i = 0; i < 3; i++) { const m = new Mount("camel", { saddle: [0x1f6d6a, 0xb3322a, 0x7a4a9a][i] }); packs(m); scene.add(m.root); caravan.camels.push(m); }
  const a = new Avatar(lib, { kind: "man", id: "m-thobe-shemagh", name: "التاجر سالم", color: "#E9A23B" }, { shadows: !!QS.shadows });
  a.load().then(() => { scene.add(a.root); caravan.lead = a; }).catch(e => console.warn("merchant", e));
  stepCaravan(0);
}
const CP = new THREE.Vector3();
function stepCaravan(dt) {
  const c = caravan; if (!c) return;
  const was = c.d; c.d = Math.min(c.L, c.d + dt * CAR_SPEED); const sp = dt > 0 ? (c.d - was) / dt : 0;
  const dir = V.caravan.clone().sub(CAR_A).normalize(), yaw = Math.atan2(dir.x, dir.z);
  const at = d => CP.copy(CAR_A).addScaledVector(dir, Math.max(0, d));
  if (c.lead) { const p = at(c.d); c.lead.root.position.set(p.x, W.groundAt(p.x, p.z), p.z); c.lead.root.rotation.y = sp > 0.1 ? yaw : Math.atan2(V.grandma.x - p.x, V.grandma.z - p.z); c.lead.update(dt, { speed: sp }); }
  c.camels.forEach((m, i) => { const p = at(c.d - 2.8 * (i + 1)), off = (i % 2 ? 0.5 : -0.5); m.root.position.set(p.x + dir.z * off, W.groundAt(p.x, p.z), p.z - dir.x * off); m.root.rotation.y = yaw; m.update(dt, sp); });
}
const caravanHere = () => caravan && caravan.d >= caravan.L;

// a soft light column over the current goal
const beacon = (() => {
  const c = document.createElement("canvas"); c.width = 4; c.height = 128; const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 128, 0, 0); gr.addColorStop(0, "rgba(255,196,90,.8)"); gr.addColorStop(0.6, "rgba(255,196,90,.25)"); gr.addColorStop(1, "rgba(255,196,90,0)"); g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 9, 16, 1, true), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, opacity: 0.55 }));
  m.geometry.translate(0, 4.5, 0); m.visible = false; scene.add(m); return m;
})();

/* ---------- people ---------- */
const lib = new AvatarLib("assets/avatars/"); Avatar.cam = cam;
export const LOOKS = PLAYERS;
const lookOf = id => LOOKS.find(l => l.id === id || l.old === id) || LOOKS[0], withDress = (l, o) => ({ kind: l.kind, id: l.id, acc: l.acc, ...o });
const COLORS = ["#F2C46D", "#3EC1D3", "#9BD45B", "#FF8A65", "#C9A0FF"];
const newId = () => { const a = new Uint32Array(2); crypto.getRandomValues(a); return "p" + a[0].toString(36) + a[1].toString(36).slice(0, 4); };
// players on this device: each has its own id (used in shared progress), name, look and saves ("save-<id>-<room>")
let profiles = store.get("profiles");
if (!Array.isArray(profiles) || !profiles.length) {
  const old = store.get("profile", { name: "", look: 0 }), id = store.get("pid") || newId();
  profiles = [{ id, name: old.name || "", look: old.look | 0 }];
  for (const k of store.keys("save-")) if (!k.startsWith("save-" + id + "-") && /^save-(solo|room-[A-Z0-9]{4})$/.test(k)) { store.set(k.replace("save-", "save-" + id + "-"), store.get(k)); store.del(k); }
  store.set("profiles", profiles); store.set("cur", id);
}
let profile = profiles.find(p => p.id === store.get("cur")) || profiles[0];
let pid = profile.id;
const saveKey = room => "save-" + pid + "-" + room;
const colorOf = id => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return COLORS[h % COLORS.length]; };

async function spawnGrandma() {
  const a = new Avatar(lib, { kind: "woman", id: "f-sudan-toub-orange", name: "الجدّة حليمة", color: "#E9A23B" }, { shadows: !!QS.shadows });
  await a.load(); a.root.position.set(V.grandma.x, hY(V.grandma.x, V.grandma.z), V.grandma.z); a.root.rotation.y = Math.atan2(V.spawn.x - V.grandma.x, V.spawn.z - V.grandma.z);
  scene.add(a.root); W.COLLIDERS.push({ x: V.grandma.x, z: V.grandma.z, r: 0.45 }); grandma = a;
}

/* ---------- game state ---------- */
const G = {
  started: false, room: null, transport: null, sender: null, roomKey: "solo",
  world: emptyWorld(), inv: { dates: 0, stones: 0, water: 0, bricks: 0, straw: 0, wood: 0, bowl: 0, hare: 0, fish: 0, torch: 0, eggs: 0, bundles: 0 }, fishing: null, riding: null, posR: {}, step: 0, remotes: new Map(), peers: [], dialog: null, near: null, saveAt: 0, intro: 0,
};
let input = null, player = null, me = null; const sfx = new Sfx(); applySettings();
// what the tale module may use from here
const ctx = {
  scene, statics, G, W, sfx, lib, Avatar, QS, items, hY, collide, colliders: W.COLLIDERS, bump,
  put: (o, x, z, ry, y, parent) => put(o, x, z, ry, y, parent), addItem: (...a) => addItem(...a), toast: x => toast(x), floatText: x => floatText(x), toAr: n => toAr(n),
  time: () => t, dist: n => Math.hypot(n.x - player.x, n.z - player.z), get player() { return player; }, get pid() { return pid; },
  say: (...a) => say(...a), cine: c => cine(c), applyWorld: f => applyWorld(f), pushNet: f => pushNet(f), workAt: (p, s2, tool) => workAt(p, s2, tool),
  carried: () => carried(), updateInv: () => updateInv(), crouch: s2 => crouch(s2), pickEgg: it => pickEgg(it), vibrate: ms => { if (settings.vibrate) navigator.vibrate?.(ms); },
  settings, night: on => setNight(on), get me() { return me; }, get input() { return input; }, fade: (on, txt) => fade(on, txt), shake: a => { if (player) player.shakeA = Math.max(player.shakeA || 0, a); },
  hud: {
    fight: f => { const el = $("#fight"); el.classList.toggle("hidden", !f); $("#dodge").classList.toggle("hidden", !f); if (!f) return; $("#fight .gbar small").textContent = NAMES.ghoul; $("#hearts").textContent = "♥".repeat(Math.max(0, f.hearts)) + "♡".repeat(Math.max(0, f.maxH - f.hearts)); $("#ghoulBar").style.width = (f.hp / f.max * 100) + "%"; },
    sneakBtn: on => $("#sneak").classList.toggle("hidden", !on), sneak: on => $("#sneak").classList.toggle("on", on),
  },
};

/* ---------- start screen ---------- */
function selectProfile(p) {
  profile = p; pid = p.id; store.set("cur", pid);
  $("#name").value = p.name || "";
  $("#looks").querySelectorAll("button").forEach(b => b.setAttribute("aria-checked", +b.dataset.i === (p.look | 0)));
  renderProfiles();
}
// how far a player has got (solo save), for the player cards
function progressText(p) {
  const done = Object.keys(TALES).filter(k => store.get("tale-" + k + "-" + p.id)).map(k => TALES[k].name.split(" ")[0] + " " + TALES[k].name.split(" ")[1] + " ✓").join(" · ");
  const sv = store.get("save-" + p.id + "-solo"); if (!sv?.w) return done || "لم يبدأ بعد";
  const w = emptyWorld(); mergeWorld(w, sv.w); const i = stepIndex(w);
  const tl = done ? " · " + done : "";
  return (i >= STEPS.length ? "أنهى التدريب" : CHAPTERS[chapterOf(i)].split(" · ")[0] + " · " + toAr(i + 1) + "/" + toAr(STEPS.length)) + tl;
}
function renderProfiles() {
  const box = $("#profiles"); box.textContent = "";
  for (const p of profiles) {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", p.id === pid);
    const look = LOOKS[p.look | 0] || LOOKS[0];
    const im = document.createElement("img"); im.src = url("assets/looks/" + look.id + ".webp"); im.alt = ""; im.onerror = () => im.remove();
    const n = document.createElement("b"); n.textContent = p.name || "لاعب جديد";
    const sm = document.createElement("small"); sm.textContent = progressText(p);
    const tx = document.createElement("span"); tx.append(n, sm); b.append(im, tx);
    b.onclick = () => selectProfile(p); box.append(b);
  }
  const add = document.createElement("button"); add.type = "button"; add.className = "add"; add.textContent = "+ لاعب جديد";
  add.onclick = () => { if (profiles.length >= 8) { $("#startMsg").textContent = "يكفي ثمانية لاعبين على هذا الجهاز"; return; } const p = { id: newId(), name: "", look: 0 }; profiles.push(p); store.set("profiles", profiles); selectProfile(p); $("#name").focus(); };
  box.append(add);
}
let drawShelf = () => {};
function startScreen() {
  $("#name").value = profile.name || "";
  const box = $("#looks");
  box.innerHTML = LOOKS.map((l, i) => `<button role="radio" aria-checked="${i === profile.look}" data-i="${i}"><img src="${url("assets/looks/" + l.id + ".webp")}" alt="" width="200" height="280" decoding="async"><span>${l.t}</span></button>`).join("");
  box.querySelectorAll("img").forEach(im => { im.onerror = () => im.replaceWith(Object.assign(document.createElement("i"), { style: "background:" + LOOKS[+im.parentElement.dataset.i].c })); });
  box.onclick = e => { const b = e.target.closest("button"); if (!b) return; profile.look = +b.dataset.i; store.set("profiles", profiles); box.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", x === b)); renderProfiles(); };
  $("#name").onchange = () => { profile.name = ($("#name").value || "").trim().slice(0, 14); store.set("profiles", profiles); renderProfiles(); };
  renderProfiles();
  const last = store.get("lastRoom"); if (last) $("#code").value = last;
  // the shelf: the training oasis and the playable tales, in order
  const paths = $("#paths"), ORD = ["", "الأولى", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة", "الثامنة", "التاسعة"];
  const shelf = [{ path: "training", cover: "oasis", t: "الواحة", o: "التدريب", d: "تعلّم الحفر والبناء والطبخ والركوب والصيد. تستطيع أن تتخطّاه.", c: "#1b7f9c" }, ...Object.entries(TALES).sort((x, y) => x[1].n - y[1].n).map(([k, T]) => ({ path: "tale:" + k, cover: k, t: T.name, o: "الحكاية " + ORD[T.n], d: T.d, c: T.c }))];
  const isDone = p => p.path.startsWith("tale:") && store.get("tale-" + p.path.slice(5) + "-" + pid);
  drawShelf = () => {
    paths.innerHTML = shelf.map(p => `<button type="button" role="radio" data-path="${p.path}" style="--c:${p.c}"><img src="${url("assets/covers/" + p.cover + ".webp")}" alt="" width="304" height="412" decoding="async">${isDone(p) ? '<i title="اكتملت"><svg><use href="#i-check"/></svg></i>' : ""}<span class="cap"><small>${p.o}</small>${p.t}</span></button>`).join("");
    paths.querySelectorAll("img").forEach(im => { im.onerror = () => im.remove(); }); mark();
    const im = $("#who"); im.innerHTML = `<img src="${url("assets/looks/" + (LOOKS[profile.look | 0] || LOOKS[0]).id + ".webp")}" alt=""><span><small>يلعب الآن</small><br><b></b></span>`; im.querySelector("b").textContent = profile.name || "اختر اسمك";
  };
  const mark = (scroll = true) => {
    const cur = shelf.find(p => p.path === (profile.path || "training")) || shelf[0];
    paths.querySelectorAll("button").forEach(b => { const on = b.dataset.path === cur.path; b.setAttribute("aria-checked", on); if (on && scroll) { const go = () => paths.scrollTo({ left: b.offsetLeft - (paths.clientWidth - b.offsetWidth) / 2, behavior: "instant" }); go(); requestAnimationFrame(go); } });
    $("#pickT").textContent = cur.t; $("#pickD").textContent = cur.d;
    const reg = cur.path === "training" ? "oasis" : TALES[cur.path.slice(5)].region, begun = !!store.get(saveKey("solo"))?.posR?.[reg];
    $("#solo").textContent = isDone(cur) ? "العبها مرة أخرى" : begun ? "واصل" : cur.path === "training" ? "ابدأ التدريب" : "ابدأ الحكاية";
  };
  paths.onclick = e => { const b = e.target.closest("button[data-path]"); if (!b) return; profile.path = b.dataset.path; store.set("profiles", profiles); mark(false); b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); sfx.unlock(); sfx.ui(); };
  if (TALE_KEY && profile.path !== "tale:" + TALE_KEY) profile.path = "tale:" + TALE_KEY;
  const showTab = k => {
    if (k === "book") { openBook(); return; } if (k === "menu") { openMenu(); return; }
    document.querySelectorAll("#start .tab").forEach(x => x.classList.toggle("hidden", x.dataset.tab !== k)); $("#tabs").querySelectorAll("button").forEach(x => x.setAttribute("aria-current", x.dataset.tab === k)); if (k === "home") drawShelf();
  };
  $("#tabs").onclick = e => { const b = e.target.closest("button"); if (b) { sfx.unlock(); sfx.ui(); showTab(b.dataset.tab); } }; $("#who").onclick = () => showTab("players");
  $("#solo").onclick = () => begin(null);
  $("#create").onclick = () => begin(newCode());
  $("#joinForm").onsubmit = e => { e.preventDefault(); const c = cleanCode($("#code").value); if (c.length !== 4) { $("#startMsg").textContent = "رمز الغرفة أربعة أحرف إنجليزية"; return; } begin(c); };
  $("#code").oninput = e => { e.target.value = cleanCode(e.target.value); };
  $("#load").classList.add("hidden"); $("#start").classList.remove("hidden");
  if (q.get("auto")) begin(q.get("room") ? cleanCode(q.get("room")) : null);
  // nothing selected in this browser yet: a first visit starts in the training oasis
  drawShelf();
}

async function begin(code) {
  if (G.started) return; G.started = true;
  sfx.unlock();
  profile.name = ($("#name").value || "").trim().slice(0, 14) || "ضيف"; store.set("profiles", profiles); store.set("cur", pid);
  const look = LOOKS[profile.look] || LOOKS[0];
  $("#startMsg").textContent = code ? "نتصل بالغرفة…" : "";
  if (code) {
    const t = await connect(code, pid, { prefer: q.get("net") || "auto" });
    if (t) { G.transport = t; G.room = code; G.roomKey = "room-" + code; store.set("lastRoom", code); }
    else toast("اللعب الجماعي غير متاح هنا، ستلعب وحدك الآن");
  }
  // restore progress for this room (or solo)
  const saved = store.get(saveKey(G.roomKey));
  if (saved) { mergeWorld(G.world, saved.w); Object.assign(G.inv, saved.inv || {}); G.posR = saved.posR || (saved.pos ? { oasis: saved.pos } : {}); }
  // the chosen path may live in the other region: go there (the room code travels along)
  const wantKey = (profile.path || "").startsWith("tale:") ? profile.path.slice(5) : null, wantTale = !!TALES[wantKey];
  if (TAL && wantKey !== TALE_KEY) { goTo(wantTale ? TALES[wantKey].region : "oasis"); return; }
  me = new Avatar(lib, withDress(look, { name: "", color: colorOf(pid) }), { shadows: !!QS.shadows });
  await me.load(); scene.add(me.root); new Gear(me);
  player = new Player(me, cam);
  const sp = G.posR[REG] || (TOWN ? [NILE.spawn.x, NILE.spawn.z, 0] : WILDS ? [WILD.spawn.x, WILD.spawn.z, Math.PI] : VILLAGE ? [DOVES.spawn.x, DOVES.spawn.z, Math.PI] : REG === "sav" ? [SAV.spawn.x, SAV.spawn.z, Math.PI] : REG === "tamar" ? [TAM.spawn.x, TAM.spawn.z, Math.PI] : [V.spawn.x, V.spawn.z, Math.atan2(V.grandma.x - V.spawn.x, V.grandma.z - V.spawn.z)]);
  player.place(sp[0], sp[1], sp[2]);
  for (const k of Object.keys(G.inv)) G.inv[k] = Math.max(0, Math.min(9, G.inv[k] | 0)); carried();
  player.camPos.copy(cam.position); { const L = TOWN ? NILE.square : WILDS ? WILD.village : VILLAGE ? DOVES.square : REG === "sav" ? SAV.square : REG === "tamar" ? TAM.square : V.village; player.camLook.set(L.x, 2, L.z); } player.intro = 3;
  sfx.setAmbience(REG);
  input = new Input(canvas, $("#joy"), $("#act"));
  bag = createBag({ scene, sfx, store, pid: () => pid, toAr, url, toast, player: () => player, me: () => me, riding: () => !!player.mount, callMount, openBook, push: () => pushNet(true),
    water: () => hY(player.x, player.z) < W.POND.y + 0.9 || (REG === "oasis" && Math.hypot(player.x - V.well.x, player.z - V.well.z) < 3.5) || spots.some(s => s.id === "zeer" && Math.hypot(player.x - s.pos.x, player.z - s.pos.z) < 3),
    allowWhistle: () => !busyNow() && !(TOWN && Math.abs(player.x - NILE.palace.x) < 14 && Math.abs(player.z - NILE.palace.z) < 11) && !(WILDS && Math.hypot(player.x - WILD.cave.x, player.z - WILD.cave.z) < 14),
    nearPeople: () => [...Object.values(tale?.npcs || {}).filter(n => !n.hidden).map(n => n.av), ...(grandma ? [grandma] : []), ...[...G.remotes.values()].map(r => r.av)].filter(a => a?.root && Math.hypot(a.root.position.x - player.x, a.root.position.z - player.z) < 10) });
  bag.setSpots(spots); $("#toolBtn").classList.remove("hidden");
  $("#start").classList.add("hidden"); $("#hud").classList.remove("hidden"); document.body.classList.add("playing");
  if (G.transport) {
    $("#roomTag").classList.remove("hidden"); $("#roomCode").textContent = G.room;
    G.sender = new Sender(G.transport, 8);
    let first = true;
    G.transport.start(peers => {
      if (first) { first = false; if (peers.length >= MAX_PLAYERS) { toast("الغرفة ممتلئة (أربعة لاعبين)، ستلعب وحدك"); G.transport.leave(); G.transport = null; G.sender = null; $("#roomTag").classList.add("hidden"); updatePlayers(); return; } }
      onPeers(peers);
    });
    if (G.transport.kind === "local" && !globalThis.claude) toast("وضع تجريبي: الغرفة تعمل بين نوافذ هذا المتصفح فقط");
    else toast("شارك الرمز " + G.room + " مع عائلتك");
  }
  G.step = stepIdx(); applyWorld(true); updateQuest(true); updatePlayers(); updateInv();
  if (REG === "oasis" && OUTRO) { storyScene(TALES[OUTRO].mod.outro(store.get("guess-sultan-" + pid)), afterOutro); return; }
  if (REG === "oasis" && wantTale) { storyScene(TALES[wantKey].mod.INTRO, () => goTo(TALES[wantKey].region)); return; }
  if (TAL && G.step === 0) { sfx.theme(); setTimeout(() => toast(REG === "dahab" ? "أمّك قلقة عند باب البيت" : REG === "bunni" ? "أمّك قلقة عند باب البيت" : REG === "yatim" ? "عمّك عمر يناديك شرق الساحة" : REG === "king" ? "خذ الطعام من مطبخ القصر إلى ستّ البنات" : REG === "nile" ? "ادخل القصر وقابل السلطانة" : REG === "doves" ? "عمّتك زينب تنتظرك عند بيتها" : REG === "sav" ? "حبّوبتك آمنة تناديك عند الكوخ" : REG === "tamar" ? "أختك فاطمة في فناء الكوخ" : "أم فاطمة قلقة عند بيتها، كلّمها"), 3200); }
  else if (G.step === 0) setTimeout(() => toast("اذهب إلى الجدّة حليمة قرب النار"), 3200);
}
const stepIdx = () => TAL ? ((i => i < 0 ? TAL.STEPS.length : i)(TAL.STEPS.findIndex(s2 => !s2.done(G.world)))) : stepIndex(G.world);
const QSTEPS = () => TAL ? TAL.STEPS : STEPS;
// move to the other region: the page reloads there and starts at once, in the same room
function goTo(region, extra = "") {
  save(true); G.transport?.leave(); fade(true);
  const p = new URLSearchParams(); if (region !== "oasis") p.set("r", region); p.set("auto", "1"); if (G.room) p.set("room", G.room); if (q.get("q")) p.set("q", q.get("q")); if (q.get("net")) p.set("net", q.get("net"));
  for (const [k, v] of new URLSearchParams(extra)) p.set(k, v);
  setTimeout(() => location.assign("?" + p.toString()), 700);
}
function fade(on, text = "") { const f = $("#fade"); f.querySelector("b").textContent = text; f.classList.toggle("on", on); }

/* ---------- online ---------- */
function onPeers(peers) {
  const seen = new Set(); let changed = false;
  for (const p of peers.slice(0, MAX_PLAYERS - 1)) {
    const s = p.state; if (!s || typeof s !== "object") continue;
    if ((s.rg || "oasis") !== REG) { if (mergeWorld(G.world, s.wd)) changed = true; continue; } // in the other region: share progress, no avatar
    const id = String(s.pid || p.id).slice(0, 24); seen.add(id);
    if (mergeWorld(G.world, s.wd)) changed = true;
    let r = G.remotes.get(id);
    const look = lookOf(s.a);
    const name = String(s.n || "ضيف").slice(0, 14);
    if (!r) {
      const av = new Avatar(lib, withDress(look, { name, color: colorOf(id) }), { shadows: false });
      new Gear(av); r = new Remote(av); r.name = name; r.look = look.id; G.remotes.set(id, r); scene.add(av.root); av.load();
      toast(name + " انضمّ إلى الواحة"); sfx.join();
    }
    if (Array.isArray(s.p) && s.p.length >= 3 && s.p.every(Number.isFinite)) r.target(s.p[0], s.p[1], s.p[2], s.w ? 1 : 0);
    if (Array.isArray(s.c) && s.c.length >= 4) {
      const c = s.c.slice(0, 13).map(v => Math.max(0, Math.min(9, v | 0))), prev = r.av.gear.state.bucket;
      r.av.gear.set({ dates: c[0], stones: Math.min(CARRY.stones, c[1]), bucket: Math.min(2, c[2]), tool: Math.min(6, c[3]), bricks: Math.min(CARRY.bricks, c[4] || 0), straw: Math.min(1, c[5] || 0), wood: Math.min(CARRY.wood, c[6] || 0), bowl: Math.min(1, c[7] || 0), hare: Math.min(1, c[8] || 0), fish: Math.min(CARRY.fish, c[9] || 0), eggs: c[10] || 0, bundle: Math.min(3, c[11] || 0), bag: Math.min(4, c[12] || 0) });
      r.av.workStyle = c[3] === 6 ? "chop" : c[3] === 5 ? "fan" : null;
      if (REG === "oasis" && prev === 1 && c[2] === 2 && r.x !== null && Math.hypot(r.x - V.well.x, r.z - V.well.z) < 4) well.pull(); // they drew water
    }
    // the animal they ride (1 camel, 2 donkey) is their own copy
    const mk = Math.max(0, Math.min(2, s.m | 0));
    if (r.mountKind !== mk) { if (r.mount) { r.mount.root.removeFromParent(); r.mount = null; } r.mountKind = mk; if (mk) { r.mount = new Mount(mk === 1 ? "camel" : "donkey", { saddle: 0x3a6ec9 }); scene.add(r.mount.root); } }
  }
  for (const [id, r] of G.remotes) if (!seen.has(id)) { r.mount?.root.removeFromParent(); r.av.dispose(); G.remotes.delete(id); toast(r.name + " غادر"); }
  G.peers = peers;
  if (changed) applyWorld();
  updatePlayers();
}
function netState() {
  return { pid, n: profile.name, a: LOOKS[profile.look]?.id, p: [+player.x.toFixed(2), +player.z.toFixed(2), +player.yaw.toFixed(2)], w: player.workT > 0 ? 1 : 0, c: gearState(), m: player.mount ? (player.mount.kind === "camel" ? 1 : 2) : 0, rg: REG, wd: G.world };
}
// what the player holds: [dates, stones, bucket 0 none/1 empty/2 full, tool 1 hoe/2 stirring stick/3 rod/4 torch, bricks, straw, wood, bowl, hare, fish]
const BUCKET_STEPS = new Set(["water", "pour", "trough"]);
function gearState() {
  if (TAL) { const g = tale.gear(); return [0, 0, g.bucket, g.tool, 0, 0, g.wood, 0, 0, 0, g.eggs, g.bundle, g.eggs || g.wood || g.bundle || g.bucket ? 0 : bag?.held() || 0]; }
  const S = STEPS[G.step]?.id, I = G.inv, tool = player.workT > 0 && player.tool ? { hoe: 1, stir: 2 }[player.tool] || 0 : G.fishing ? 3 : I.torch ? 4 : 0;
  return [Math.min(9, I.dates), I.stones, BUCKET_STEPS.has(S) && !player.mount ? (I.water ? 2 : 1) : 0, tool, I.bricks, I.straw, I.wood, I.bowl, I.hare, I.fish, 0, 0, I.dates || I.stones || I.bricks || I.wood || I.bowl || I.hare || I.fish ? 0 : bag?.held() || 0];
}

/* ---------- world progress → visuals ---------- */
function applyWorld(first = false) {
  if (TAL) return applyTale(first);
  const want = STEPS[stepIndex(G.world)]?.target;
  const ringFor = { d: "dates", s: "stones", w: "wood", h: "beacon" };
  for (const it of items) { const got = !!G.world.got[it.id]; it.obj.visible = !got; it.ring.visible = !got && ringFor[it.kind] === want; }
  const dug = total(G.world, "dig"), stones = total(G.world, "stone"), water2 = total(G.world, "water");
  const step = stepIndex(G.world);
  well.set({ dug, stones, done: stones >= GOALS.stones });
  ground.userData.U.digR.value = dug > 0 ? 0.93 : 0;
  const g = Math.min(water2, GOALS.water) / GOALS.water; sapling.userData.crown.scale.setScalar(0.6 + g * 1.4);
  // chapter two: hut, brick pile, fire, pot
  const W2 = k => total(G.world, k), bricks = W2("brick"), wood = W2("wood"), stir = W2("stir");
  hut.set({ b: bricks, s: W2("straw") });
  pile.count = Math.max(8, pile.userData.full - bricks - G.inv.bricks);
  const meet2 = STEPS.findIndex(x => x.id === "meet2"), woodI = STEPS.findIndex(x => x.id === "wood");
  // the fire burns in chapter one, goes out overnight, and is lit again with the firewood
  fire.userData.level = step < meet2 ? 1 : step <= woodI ? 0.05 + 0.95 * Math.min(1, wood / GOALS.wood) : 1;
  pot.set({ water: W2("pour") > 0, cooked: Math.min(1, stir / GOALS.stir) });
  // chapters three and four
  troughW.set(Math.min(1, W2("trough") / GOALS.trough));
  hutchHares.forEach((h, i) => { h.visible = i < W2("hutch"); });
  for (const h of hares) { const got = !!G.world.got[h.id]; if (got && !h.caught) { h.caught = true; h.root.visible = false; } }
  skewers.forEach((s, i) => { s.visible = i < Math.min(GOALS.fish, W2("grill")) && step <= STEPS.findIndex(x => x.id === "dinner"); });
  pileB.set(Math.min(4, W2("beacon")));
  const lit = W2("light") > 0; beaconFire.userData.level = lit ? 1 : 0; smoke.visible = lit;
  if (lit) startCaravan(first);
  if (step !== G.step) {
    const prev = G.step; G.step = step;
    if (!first && step > prev) {
      const done = STEPS[prev]; sfx.done();
      const ENDS = { 1: ["انتهى الفصل الأول!", "بدأ الفصل الثاني: البيت والنار. كلّم الجدّة حليمة."], 2: ["انتهى الفصل الثاني!", "بدأ الفصل الثالث: الحيوانات والصيد. كلّم الجدّة حليمة."], 3: ["انتهى الفصل الثالث!", "بدأ الفصل الرابع: التلّ والقافلة. كلّم الجدّة حليمة."] };
      if (step >= STEPS.length) win("انتهت رحلة الواحة!", "ماءٌ وبيت ونار، وحيوانات وصيد، وقافلة عادت بسلام.");
      else if (chapterOf(step) > chapterOf(prev)) win(...ENDS[chapterOf(prev)]);
      else win("أحسنت!", done.title + " ✓");
    }
    updateQuest(true);
  } else updateQuest();
  save();
}
function applyTale(first) {
  const step = stepIdx(), st = TAL.STEPS[step]?.id;
  for (const it of items) { const got = !!G.world.got[it.id]; if (it.kind === "e") { it.obj.userData.egg.visible = !got; it.ring.visible = !got && st === "eggs"; } }
  const prev = G.step; G.step = step; // the tale reads the new step
  tale.apply(first);
  if (step !== prev) {
    if (!first && step > prev) { sfx.done(); if (step >= TAL.STEPS.length) taleEnd(); else win("أحسنت!", TAL.STEPS[prev].title + " ✓"); }
    updateQuest(true);
  } else updateQuest();
  save();
}
// the tale is told: celebrate, then back to the storyteller's fire for the ending
function taleEnd() {
  store.set("tale-" + TALE_KEY + "-" + pid, 1);
  win("انتهت الحكاية!", REG === "dahab" ? "رجعت أم دهيبون، وضلّ الغول طريقه" : REG === "bunni" ? "رجعت أم توب بنّي إلى أمّها" : REG === "yatim" ? "رجع المعروف كلّه إلى محمد" : REG === "king" ? "تاب الملك البخيل، وطُرد المحتال" : REG === "nile" ? "عرف ود السلطان صاحبه الحقيقي" : REG === "doves" ? "رجعت مريم وإخوانها السبعة" : REG === "sav" ? "رجع إلى محمد كل معروفٍ صنعه" : REG === "tamar" ? "هرب الغول ورجع الأمان إلى عرديب ساسو" : "رجعت فاطمة السمحة وصاحباتها إلى أهلهنّ");
  setTimeout(() => { fade(true, "…"); setTimeout(() => goTo("oasis", "outro=" + TALE_KEY), 1600); }, 7000);
}
function save(force = false) {
  if (G.resetting) return;
  const now = performance.now(); if (!force && now - G.saveAt < 2500) return; G.saveAt = now;
  if (player && !G.story) { G.posR[REG] = [+player.x.toFixed(2), +player.z.toFixed(2), +player.yaw.toFixed(2)]; store.set(saveKey(G.roomKey), { w: G.world, inv: G.inv, posR: G.posR }); }
  else if (player) store.set(saveKey(G.roomKey), { w: G.world, inv: G.inv, posR: G.posR });
}
addEventListener("pagehide", () => save(true));
document.addEventListener("visibilitychange", () => { if (document.hidden) save(true); });

/* ---------- interactions ---------- */
const IC = { egg: "#i-egg", bundle: "#i-bundle", fan: "#i-fan", axe: "#i-axe", talk: "#i-talk", dig: "#i-dig", stone: "#i-stone", drop: "#i-drop", hand: "#i-hand", date: "#i-date", brick: "#i-brick", straw: "#i-straw", wood: "#i-wood", stir: "#i-stir", bowl: "#i-bowl", ride: "#i-ride", down: "#i-down", fish: "#i-fish", hare: "#i-hare", torch: "#i-torch", glass: "#i-glass" };
const V3 = p => new THREE.Vector3(p.x, 0, p.z);
function interactables() {
  if (TAL) {
    if (G.story) return []; if (player.mount) return [{ pos: V3(player), r: 9, label: "انزل", icon: "down", act: dismount }];
    const L = tale.interactables(); for (const a of animals) if (!a.rider && !a.coming) L.push({ pos: new THREE.Vector3(a.x, 0, a.z), r: 2, label: "اركب الحمار", icon: "ride", act: () => mountUp(a) });
    return L.concat(bag?.interactable() || []);
  }
  if (G.story) return [];
  const out = [], st = G.step, S = STEPS[st]?.id, I = G.inv;
  // on an animal: only the things that can be done from the saddle, otherwise «get down»
  if (player.mount) {
    if (S === "light" && !I.torch) out.push({ pos: V3(V.fire), r: 3.2, label: "خذ شعلة من النار", icon: "torch", act: takeTorch });
    if (S === "light" && I.torch) out.push({ pos: V3(V.lookout), r: 3.4, label: "أشعل نار الإشارة", icon: "torch", act: lightBeacon });
    if (S === "beacon" && I.wood) out.push({ pos: V3(V.lookout), r: 3.4, label: "ضع الشوك في الكومة", icon: "wood", act: placeThorns });
    const best = out.find(o => Math.hypot(o.pos.x - player.x, o.pos.z - player.z) < o.r);
    return best ? [best] : [{ pos: V3(player), r: 9, label: "انزل", icon: "down", act: dismount }];
  }
  out.push(...(bag?.interactable() || []));
  for (const a of animals) if (!a.rider && !a.coming) out.push({ pos: new THREE.Vector3(a.x, 0, a.z), r: a.kind === "camel" ? 2.4 : 2.0, label: a.kind === "camel" ? "اركب الجمل" : "اركب الحمار", icon: "ride", act: () => mountUp(a) });
  const gp = new THREE.Vector3(V.grandma.x, 0, V.grandma.z);
  if (grandma) {
    if (S === "back" && G.inv.dates > 0) out.push({ pos: gp, r: 2.6, label: "أعطِ التمر", icon: "date", act: () => talk("back") });
    else if (S === "serve" && G.inv.bowl) out.push({ pos: gp, r: 2.6, label: "قدّم العصيدة", icon: "bowl", act: () => talk("serve") });
    else if (S === "dinner") out.push({ pos: gp, r: 2.6, label: "تعشَّ مع الجدّة", icon: "fish", act: () => talk("dinner") });
    else if (S === "welcome") out.push({ pos: gp, r: 2.6, label: caravanHere() ? "رحّب بالقافلة" : "تحدّث", icon: "talk", act: () => talk(caravanHere() ? "welcome" : "waitCaravan") });
    else out.push({ pos: gp, r: 2.6, label: "تحدّث", icon: "talk", act: () => talk({ meet: "meet", meet2: "meet2", meet3: "meet3", meet4: "meet4", back: "needDates" }[S] || (st >= STEPS.length ? "done4" : "idle")) });
  }
  for (const it of items) {
    if (G.world.got[it.id]) continue;
    if (it.kind === "d") out.push({ pos: it.pos, r: 1.5, label: "التقط التمر", icon: "date", act: () => pick(it) });
    else if (it.kind === "h") { if (S === "beacon") out.push({ pos: it.pos, r: 1.6, label: G.inv.wood >= CARRY.wood ? "يداك ممتلئتان" : "اقطع الشوك اليابس", icon: "wood", act: () => pick(it), off: G.inv.wood >= CARRY.wood }); }
    else if (it.kind === "w") { if (S === "wood") out.push({ pos: it.pos, r: 1.5, label: G.inv.wood >= CARRY.wood ? "يداك ممتلئتان" : "التقط الحطب", icon: "wood", act: () => pick(it), off: G.inv.wood >= CARRY.wood }); }
    else if (S === "stones" && total(G.world, "stone") + G.inv.stones < GOALS.stones + 4) out.push({ pos: it.pos, r: 1.5, label: G.inv.stones >= 3 ? "يداك ممتلئتان" : "احمل الحجر", icon: "stone", act: () => pick(it), off: G.inv.stones >= 3 });
  }
  const wp = new THREE.Vector3(V.well.x, 0, V.well.z);
  if (S === "dig") out.push({ pos: wp, r: 2.5, label: "احفر", icon: "dig", hold: true, act: dig });
  else if (S === "stones" && G.inv.stones > 0) out.push({ pos: wp, r: 2.6, label: "ضع الحجارة", icon: "stone", act: placeStones });
  else if (BUCKET_STEPS.has(S) && !G.inv.water && !G.filling) out.push({ pos: wp, r: 2.6, label: "املأ الدلو", icon: "drop", act: fill });
  if (S === "water" && G.inv.water) out.push({ pos: V3(V.seedling), r: 2.2, label: "اسقِ النخلة", icon: "drop", act: waterPalm });
  // chapter two
  const pileP = new THREE.Vector3(V.build.x + 3.6, 0, V.build.z + 1.6), hutP = V3(V.build), fireP = V3(V.fire);
  if (S === "bricks") {
    const need = GOALS.bricks - total(G.world, "brick") - G.inv.bricks;
    if (need > 0 || !G.inv.bricks) out.push({ pos: pileP, r: 1.9, label: G.inv.bricks >= CARRY.bricks ? "يداك ممتلئتان" : "احمل الطوب", icon: "brick", act: takeBrick, off: G.inv.bricks >= CARRY.bricks || need <= 0 });
    if (G.inv.bricks) out.push({ pos: hutP, r: 4.0, label: "ضع الطوب في الجدار", icon: "brick", act: placeBricks });
  }
  if (S === "straw") {
    if (!G.inv.straw) out.push({ pos: V3(V.straw), r: 2.4, label: "احمل حزمة قش", icon: "straw", act: takeStraw });
    else out.push({ pos: hutP, r: 4.0, label: "ضع القش على السقف", icon: "straw", act: placeStraw });
  }
  if (S === "wood" && G.inv.wood) out.push({ pos: fireP, r: 2.4, label: "ضع الحطب في النار", icon: "wood", act: feedFire });
  if (S === "pour" && G.inv.water) out.push({ pos: fireP, r: 2.4, label: "اسكب الماء في القدر", icon: "drop", act: pour });
  if (S === "stir") out.push({ pos: fireP, r: 2.4, label: "حرّك", icon: "stir", hold: true, act: stirPot });
  if (S === "serve" && !G.inv.bowl) out.push({ pos: fireP, r: 2.4, label: "اغرف العصيدة", icon: "bowl", act: ladle });
  // chapter three
  if (S === "trough" && I.water) out.push({ pos: TROUGH, r: 2.3, label: "اسكب في حوض الحيوانات", icon: "drop", act: fillTrough });
  if (S === "hares" && !I.hare) for (const h of hares) if (!h.caught) out.push({ pos: new THREE.Vector3(h.x, 0, h.z), r: 1.45, label: "امسك الأرنب", icon: "hare", act: () => catchHare(h) });
  if (I.hare) out.push({ pos: V3(V.hutch), r: 2.2, label: "ضع الأرنب في القفص", icon: "hare", act: putHare });
  if (S === "fish" || S === "grill") {
    const f = G.fishing;
    if (!f) out.push({ pos: J.end, r: 1.7, label: I.fish >= CARRY.fish ? "يداك ممتلئتان" : "ارمِ الصنارة", icon: "fish", act: cast, off: I.fish >= CARRY.fish });
    else if (f.phase === "bite") out.push({ pos: J.end, r: 2.2, label: "اسحب!", icon: "fish", act: reel });
    else out.push({ pos: J.end, r: 2.2, label: "انتظر حتى يغطس العوّام…", icon: "fish", act: () => {}, off: true });
  }
  if (S === "grill" && I.fish) out.push({ pos: fireP, r: 2.4, label: "اشوِ السمك", icon: "fish", act: grill });
  // chapter four
  if (S === "beacon" && I.wood) out.push({ pos: V3(V.lookout), r: 3.2, label: "ضع الشوك في الكومة", icon: "wood", act: placeThorns });
  if (S === "light" && !I.torch) out.push({ pos: fireP, r: 2.6, label: "خذ شعلة من النار", icon: "torch", act: takeTorch });
  if (S === "light" && I.torch) out.push({ pos: V3(V.lookout), r: 3.2, label: "أشعل نار الإشارة", icon: "torch", act: lightBeacon });
  return out;
}
function nearest() {
  let best = null, bd = 1e9;
  for (const o of interactables()) { const d = Math.hypot(o.pos.x - player.x, o.pos.z - player.z); if (d < o.r && d < bd) { bd = d; best = o; } }
  return best;
}
function pick(it) {
  if (it.kind === "s" && G.inv.stones >= CARRY.stones) { toast("تستطيع حمل ثلاثة حجارة فقط"); return; }
  if ((it.kind === "w" || it.kind === "h") && G.inv.wood >= CARRY.wood) { toast("تستطيع حمل ثلاث حزم فقط"); return; }
  player.face = it.pos; player.doWork(0.45);
  G.world.got[it.id] = 1;
  if (it.kind === "d") { G.inv.dates++; floatText("+١ تمر"); sfx.pick(); } else if (it.kind === "w") { G.inv.wood++; floatText("+١ حطب"); sfx.pick(); } else if (it.kind === "h") { G.inv.wood++; floatText("+١ حزمة شوك"); sfx.pick(); } else { G.inv.stones++; floatText("+١ حجر"); sfx.stone(); }
  carried(); updateInv(); applyWorld(); pushNet(true);
}
function dig() {
  if (player.workT > 0) return;
  player.face = new THREE.Vector3(V.well.x, 0, V.well.z); player.doWork(0.7); player.tool = "hoe"; pushNet(true);
  setTimeout(() => { bump(G.world, "dig", pid); sfx.dig(); dust(); const n = total(G.world, "dig"); if (n < GOALS.digs) floatText(toAr(n) + " / " + toAr(GOALS.digs)); else floatText("ظهر الماء!"); applyWorld(); pushNet(true); }, 380);
}
function placeStones() {
  player.face = new THREE.Vector3(V.well.x, 0, V.well.z); player.doWork(0.8);
  const n = Math.min(G.inv.stones, GOALS.stones - total(G.world, "stone"));
  bump(G.world, "stone", pid, Math.max(0, n)); G.inv.stones = 0; carried(); sfx.stone(); floatText("+" + toAr(n) + " حجارة للحافة");
  updateInv(); applyWorld(); pushNet(true);
}
// the well's own bucket goes down on its rope and comes back full, then is poured into the player's bucket
function fill() {
  if (G.filling) return; G.filling = true;
  player.face = new THREE.Vector3(V.well.x, 0, V.well.z); player.doWork(2.2); player.tool = null; well.pull(); sfx.dig();
  setTimeout(() => { G.filling = false; G.inv.water = 1; sfx.water(); floatText("امتلأ الدلو"); updateInv(); pushNet(true); save(true); }, 2100);
}
function waterPalm() {
  player.face = new THREE.Vector3(V.seedling.x, 0, V.seedling.z); player.doWork(1.0); G.inv.water = 0; bump(G.world, "water", pid); sfx.water();
  const n = total(G.world, "water"); floatText(n >= GOALS.water ? "النخلة ارتوت!" : "سقيتها " + toAr(n) + " / " + toAr(GOALS.water)); updateInv(); applyWorld(); pushNet(true);
}
// a loaded player walks a little slower
function carried() { const I = G.inv; player.carry = I.stones + I.bricks + I.wood + I.straw + I.bowl + I.hare; }
function workAt(p, sec, tool = null) { player.face = V3(p); player.doWork(sec); player.tool = tool; me.workStyle = tool === "axe" ? "chop" : tool === "fan" ? "fan" : null; }
// kneel for a moment (picking up from the ground)
function crouch(sec = 0.9) { me.workStyle = "pick"; me.setPose("crouch"); clearTimeout(crouch.t); crouch.t = setTimeout(() => { me.setPose(null); me.workStyle = null; }, sec * 1000); }
function pickEgg(it) {
  if (G.world.got[it.id] || player.workT > 0) return;
  player.face = it.pos; player.doWork(0.9); player.tool = null; crouch(0.9);
  setTimeout(() => { G.world.got[it.id] = 1; G.inv.eggs = Math.min(9, (G.inv.eggs || 0) + 1); sfx.tok(); floatText("+١ بيضة (" + toAr(G.inv.eggs) + ")"); updateInv(); applyWorld(); pushNet(true); }, 420);
}
function takeBrick() {
  if (G.inv.bricks >= CARRY.bricks) return;
  workAt({ x: V.build.x + 3.6, z: V.build.z + 1.6 }, 0.45); G.inv.bricks++; sfx.stone(); floatText("+١ طوبة");
  carried(); updateInv(); applyWorld(); pushNet(true); save(true);
}
function placeBricks() {
  workAt(V.build, 0.9); const n = Math.min(G.inv.bricks, GOALS.bricks - total(G.world, "brick"));
  bump(G.world, "brick", pid, Math.max(0, n)); G.inv.bricks = 0; carried(); sfx.stone(); dust(V.build, 2.4);
  floatText("الجدار يرتفع: " + toAr(Math.min(GOALS.bricks, total(G.world, "brick"))) + " / " + toAr(GOALS.bricks)); updateInv(); applyWorld(); pushNet(true);
}
function takeStraw() { workAt(V.straw, 0.6); G.inv.straw = 1; sfx.pick(); floatText("حملت حزمة قش"); carried(); updateInv(); pushNet(true); save(true); }
function placeStraw() {
  workAt(V.build, 0.9); bump(G.world, "straw", pid); G.inv.straw = 0; carried(); sfx.pick();
  floatText("السقف: " + toAr(Math.min(GOALS.straw, total(G.world, "straw"))) + " / " + toAr(GOALS.straw)); updateInv(); applyWorld(); pushNet(true);
}
function feedFire() {
  workAt(V.fire, 0.8); const n = Math.min(G.inv.wood, GOALS.wood - total(G.world, "wood"));
  bump(G.world, "wood", pid, Math.max(0, n)); G.inv.wood = 0; carried(); sfx.done();
  const t = total(G.world, "wood"); floatText(t >= GOALS.wood ? "اشتعلت النار!" : "النار تكبر: " + toAr(t) + " / " + toAr(GOALS.wood)); updateInv(); applyWorld(); pushNet(true);
}
function pour() { workAt(V.fire, 1.0); G.inv.water = 0; bump(G.world, "pour", pid); sfx.water(); floatText("الماء في القدر"); updateInv(); applyWorld(); pushNet(true); }
function stirPot() {
  if (player.workT > 0) return;
  workAt(V.fire, 0.75, "stir"); pushNet(true);
  setTimeout(() => { bump(G.world, "stir", pid); sfx.dig(); const n = total(G.world, "stir"); floatText(n >= GOALS.stir ? "نضجت العصيدة!" : toAr(Math.min(n, GOALS.stir)) + " / " + toAr(GOALS.stir)); applyWorld(); pushNet(true); }, 420);
}
function ladle() { workAt(V.fire, 0.7); G.inv.bowl = 1; sfx.pick(); floatText("امتلأ الصحن"); carried(); updateInv(); pushNet(true); save(true); }
/* riding */
function mountUp(a) {
  cancelFishing(); a.rider = "me"; a.col.x = 1e6; player.mount = a.m; G.riding = a;
  player.place(a.x, a.z, a.yaw); sfx.pick(); floatText(a.kind === "camel" ? "ركبت الجمل" : "ركبت الحمار");
  if (!store.get("rodeOnce")) { store.set("rodeOnce", 1); setTimeout(() => toast("حرّك العصا للسير، واضغط «انزل» للنزول"), 900); }
  pushNet(true);
}
function dismount() {
  const a = G.riding; if (!a) return;
  a.x = player.x; a.z = player.z; a.yaw = player.yaw; a.rider = null; player.mount = null; G.riding = null; parkAnimal(a);
  // step down on the left side, clear of the animal
  const sx = player.x + Math.cos(player.yaw) * (a.m.radius + 0.6), sz = player.z - Math.sin(player.yaw) * (a.m.radius + 0.6);
  const [x, z] = collide(player.x, player.z, sx, sz, 0.32); player.place(x, z, player.yaw); sfx.pick(); pushNet(true);
}
// the whistle: one donkey of your own comes trotting from behind, wherever you are
let own = null, bag = null;
const busyNow = () => !!G.dialog || G.story || !$("#fight").classList.contains("hidden") || !!tale?.sneaking;
function callMount() {
  if (!own) { const m = new Mount("donkey", { saddle: 0xa02a73 }); own = { m, kind: "donkey", x: 0, z: 0, yaw: 0, rider: null, col: { x: 1e6, z: 0, r: m.radius } }; W.COLLIDERS.push(own.col); scene.add(m.root); animals.push(own); own.x = 1e5; }
  if (Math.hypot(own.x - player.x, own.z - player.z) > 26) for (let i = 0; i < 12; i++) { const a = player.camYaw + (i % 2 ? 1 : -1) * i * 0.4, d = 15 - i * 0.7, x = player.x + Math.sin(a) * d, z = player.z + Math.cos(a) * d, [cx, cz] = collide(x, z, x, z, 0.6); if (Math.hypot(cx - x, cz - z) < 0.05 || i === 11) { own.x = cx; own.z = cz; break; } }
  own.coming = 9; own.col.x = 1e6; sfx.bray(0.6);
}
function stepOwn(dt) {
  const a = own; if (!a?.coming || a.rider) return; a.coming -= dt; const dx = player.x - a.x, dz = player.z - a.z, d = Math.hypot(dx, dz);
  if (d < 2.3 || a.coming <= 0) { if (d > 6) { const [x, z] = collide(player.x, player.z, player.x - Math.sin(player.yaw) * 2.2, player.z - Math.cos(player.yaw) * 2.2, 0.6); a.x = x; a.z = z; } a.coming = 0; parkAnimal(a); return; }
  a.yaw = Math.atan2(dx, dz); const [x, z] = collide(a.x, a.z, a.x + dx / d * 3.6 * dt, a.z + dz / d * 3.6 * dt, 0.5), sp = Math.hypot(x - a.x, z - a.z) / Math.max(dt, 1e-3); a.x = x; a.z = z;
  a.m.root.position.set(x, W.groundAt(x, z), z); a.m.root.rotation.y = a.yaw; a.m.update(dt, sp);
}
/* chapter three */
function fillTrough() { workAt(TROUGH, 1.0); G.inv.water = 0; bump(G.world, "trough", pid); sfx.water(); const n = total(G.world, "trough"); floatText(n >= GOALS.trough ? "ارتوت الحيوانات!" : "الحوض: " + toAr(n) + " / " + toAr(GOALS.trough)); updateInv(); applyWorld(); pushNet(true); }
function catchHare(h) {
  if (h.caught || G.inv.hare) return;
  workAt(h, 0.5); h.caught = true; h.root.visible = false; G.world.got[h.id] = 1; G.inv.hare = 1; sfx.pick(); floatText("أمسكت أرنبًا! خذه إلى القفص");
  carried(); updateInv(); applyWorld(); pushNet(true); save(true);
}
function putHare() { workAt(V.hutch, 0.7); G.inv.hare = 0; bump(G.world, "hutch", pid); sfx.pick(); floatText("في القفص: " + toAr(Math.min(GOALS.hares, total(G.world, "hutch"))) + " / " + toAr(GOALS.hares)); carried(); updateInv(); applyWorld(); pushNet(true); }
// fishing: cast, wait for the float to dip, pull within about a second
function cast() {
  if (G.fishing || G.inv.fish >= CARRY.fish) return;
  player.face = J.end.clone().addScaledVector(J.dir, 3); player.doWork(0.6); player.tool = null;
  G.fishing = { phase: "cast", t: 0, bite: 1.6 + Math.random() * 2.6, at: J.end.clone().addScaledVector(J.dir, 3.6 + Math.random()) };
  G.fishing.at.y = W.POND.y + 0.02; sfx.pick(); pushNet(true);
}
function reel() {
  const f = G.fishing; if (!f || f.phase !== "bite") return;
  G.fishing = null; player.doWork(0.5); G.inv.fish++; bump(G.world, "fish", pid); sfx.water();
  floatText("اصطدت سمكة! (" + toAr(G.inv.fish) + ")"); updateInv(); applyWorld(); pushNet(true); save(true);
}
function cancelFishing(msg) { if (!G.fishing) return; G.fishing = null; if (msg) toast(msg); pushNet(true); }
function stepFishing(dt) {
  const f = G.fishing; bobber.visible = line.visible = !!f;
  if (!f) return;
  f.t += dt;
  if (player.sp > 0.6 || Math.hypot(player.x - J.end.x, player.z - J.end.z) > 2.4) { cancelFishing("سحبت الصنارة"); return; }
  if (f.phase === "cast" && f.t > 0.5) { f.phase = "wait"; f.t = 0; }
  if (f.phase === "wait" && f.t > f.bite) { f.phase = "bite"; f.t = 0; sfx.join(); }
  if (f.phase === "bite" && f.t > 1.3) { G.fishing = null; toast("هربت السمكة! حاول مرة أخرى"); pushNet(true); return; }
  const k = f.phase === "cast" ? Math.min(1, f.t / 0.5) : 1, tip = me.gear.rod.userData.tip.getWorldPosition(new THREE.Vector3());
  const dip = f.phase === "bite" ? -0.06 - 0.05 * Math.abs(Math.sin(f.t * 22)) : 0.012 * Math.sin(t * 3);
  bobber.position.lerpVectors(tip, f.at, k); bobber.position.y = f.phase === "cast" ? tip.y + (f.at.y - tip.y) * k + Math.sin(k * Math.PI) * 1.2 : f.at.y + dip;
  const pos = line.geometry.attributes.position; pos.setXYZ(0, tip.x, tip.y, tip.z); pos.setXYZ(1, bobber.position.x, bobber.position.y + 0.04, bobber.position.z); pos.needsUpdate = true;
}
function grill() {
  const n = Math.min(G.inv.fish, GOALS.fish - total(G.world, "grill")); if (n <= 0) { G.inv.fish = 0; updateInv(); return; }
  workAt(V.fire, 1.4); bump(G.world, "grill", pid, n); G.inv.fish -= n; sfx.done(); floatText("السمك على النار: " + toAr(Math.min(GOALS.fish, total(G.world, "grill"))) + " / " + toAr(GOALS.fish));
  updateInv(); applyWorld(); pushNet(true);
}
/* chapter four */
function placeThorns() {
  workAt(V.lookout, 0.8); const n = Math.min(G.inv.wood, GOALS.beacon - total(G.world, "beacon"));
  bump(G.world, "beacon", pid, Math.max(0, n)); G.inv.wood = 0; carried(); sfx.pick();
  floatText("كومة الإشارة: " + toAr(Math.min(GOALS.beacon, total(G.world, "beacon"))) + " / " + toAr(GOALS.beacon)); updateInv(); applyWorld(); pushNet(true);
}
function takeTorch() { if (!player.mount) workAt(V.fire, 0.6); G.inv.torch = 1; sfx.pick(); floatText("حملت شعلة، أسرع إلى التلّ!"); updateInv(); pushNet(true); save(true); }
function lightBeacon() { if (!player.mount) workAt(V.lookout, 0.8); G.inv.torch = 0; bump(G.world, "light", pid); sfx.done(); floatText("اشتعلت نار الإشارة!"); updateInv(); applyWorld(); pushNet(true); setTimeout(() => toast("انظر إلى الشرق… القافلة رأت الدخان!"), 2500); }
function talk(kind) {
  if (kind === "needDates") { openDialog(["أين التمر يا صغيري؟ العذوق تحت النخيل، تلمع بحلقة ذهبية."], null); return; }
  const lines = STORY[kind] || STORY.idle;
  openDialog(lines, () => {
    if (kind === "meet") bump(G.world, "talk", pid);
    if (kind === "back") { bump(G.world, "gave", pid); G.inv.dates = 0; updateInv(); }
    if (kind === "meet2") bump(G.world, "talkb", pid);
    if (kind === "serve") { bump(G.world, "serve", pid); G.inv.bowl = 0; carried(); updateInv(); }
    if (kind === "meet3") bump(G.world, "talkc", pid);
    if (kind === "dinner") bump(G.world, "dinner", pid);
    if (kind === "meet4") bump(G.world, "talkd", pid);
    if (kind === "welcome") bump(G.world, "welcome", pid);
    applyWorld(); pushNet(true);
  });
  if (grandma?.real) grandma.emote("wave");
}
function openDialog(lines, done) { say(lines.map(t2 => ({ who: "grandma", t: t2 })), done); }
/* ---------- dialogue: who speaks, what they do, the camera on them ---------- */
const NAMES = { grandma: "الجدّة حليمة", narr: "الراوية", ghoul: "الغول", dove: "حمامة رمادية", mdove: "الحمامة البيضاء", ...TALE_O.NAMES, ...TALE_T.NAMES, ...TALE_K.NAMES, ...TALE_B.NAMES, ...TALE_H.NAMES, ...(REG === "wild" ? TALE_F.NAMES : {}) };
function speakerAv(who) { if (who === "grandma") return grandma; if (who === "me") return me; return tale?.speakers(who) || null; }
// lines: strings or { who, t, act, eggs, choose: [[key, label]...], reply }
function say(lines, done, opts = {}) {
  lines = lines.map(l => typeof l === "string" ? { who: "grandma", t: l } : l);
  G.dialog = { lines, i: -1, done, opts, cast: new Set(lines.map(l => speakerAv(l.who)).filter(Boolean)), auto: !player?.cine };
  if (input) input.enabled = false; document.body.classList.add("talking"); Avatar.hideNames = true;
  $("#dlg").classList.remove("hidden"); nextLine();
}
function nextLine() {
  const d = G.dialog; if (!d) return; d.i++;
  for (const a of d.cast) a.setPose?.(null);
  if (d.i >= d.lines.length) {
    $("#dlg").classList.add("hidden"); G.dialog = null; document.body.classList.remove("talking"); Avatar.hideNames = false; if (input && !G.story) input.enabled = true; if (d.auto) cine(null);
    canvas.focus({ preventScroll: true }); d.done?.(d.choice); return;
  }
  const L = d.lines[d.i], sp = speakerAv(L.who);
  $("#dlgWho").textContent = L.who === "me" ? profile.name : CAST[L.who]?.name || NAMES[L.who] || "";
  { const f = $("#dlgFace"), src = L.who === "me" ? "assets/looks/" + (LOOKS[profile.look] || LOOKS[0]).id + "-face.webp" : CAST[L.who] ? "assets/cast/" + L.who + ".webp" : null; $("#dlg").classList.toggle("noface", !src); if (src) { f.onerror = () => $("#dlg").classList.add("noface"); f.src = url(src); } }
  $("#dlg").classList.toggle("narr", L.who === "narr");
  $("#dlgTxt").textContent = L.t;
  const box = $("#dlgChoices"); box.textContent = "";
  if (L.choose) {
    $("#dlgNext").classList.add("hidden");
    for (const [key, label] of L.choose) { const b = document.createElement("button"); b.className = "btn"; b.textContent = label; b.onclick = () => { d.choice = key; store.set("guess-sultan-" + pid, key); sfx.ui(); $("#dlgNext").classList.remove("hidden"); nextLine(); }; box.append(b); }
  } else { $("#dlgNext").classList.remove("hidden"); $("#dlgNext").textContent = L.reply || (d.i === d.lines.length - 1 ? "حسنًا" : "التالي"); $("#dlgNext").focus({ preventScroll: true }); }
  // the speaker talks with their hands, the others listen; a gesture on some lines
  for (const a of d.cast) if (a !== sp) a.setPose?.("listen");
  if (sp) { sp.setPose?.("talk"); if (L.act) sp.emote?.(L.act); }
  if (L.eggs && tale) tale.eggs(L.eggs, d.opts.A, d.opts.B);
  if (L.fx && tale) tale.fx?.(L.fx);
  // frame the speaker when no scene camera is set
  if (d.auto && sp && sp !== me && player) {
    const p = sp.root.position, dx = player.x - p.x, dz = player.z - p.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
    const k = Math.max(2.3, sp.height * 1.7); // stand further back from a big speaker
    cine({ from: new THREE.Vector3(p.x + ux * k - uz * 0.9, p.y + Math.min(sp.height * 0.95, 1.9), p.z + uz * k + ux * 0.9), look: new THREE.Vector3(p.x, p.y + sp.height * 0.8, p.z) });
  }
  sfx.ui();
}
$("#dlgNext").onclick = () => nextLine();
function cine(c) { if (player) { if (c) clearView(c); player.cine = c; } }
// keep the scene camera out of walls, trunks and huts: swing around the speaker, or come closer
function clearView(c) {
  const free = (x, z) => { for (let i = 0; i <= 8; i++) { const k = i / 8 * 0.86, a = x + (c.look.x - x) * k, b = z + (c.look.z - z) * k; if (W.COLLIDERS.some(q => q.r > 0.28 && !(q.r < 0.5 && i > 5) && Math.hypot(a - q.x, b - q.z) < q.r + 0.12) || W.WALLS.some(w => { if ((w.h ?? 9) < 1.2) return false; const ex = w.bx - w.ax, ez = w.bz - w.az, u = Math.max(0, Math.min(1, ((a - w.ax) * ex + (b - w.az) * ez) / (ex * ex + ez * ez || 1e-6))); return Math.hypot(a - w.ax - ex * u, b - w.az - ez * u) < w.r + 0.15; })) return false; } return true; };
  const dx = c.from.x - c.look.x, dz = c.from.z - c.look.z, d = Math.hypot(dx, dz), a0 = Math.atan2(dx, dz); if (d < 0.5 || d > 12) return;
  for (const [turn, k] of [[0, 1], [0.35, 1], [-0.35, 1], [0.7, 1], [-0.7, 1], [0, 0.75], [1.1, 1], [-1.1, 1], [0.5, 0.75], [-0.5, 0.75], [1.6, 0.9], [-1.6, 0.9], [0, 0.55]]) { const x = c.look.x + Math.sin(a0 + turn) * d * k, z = c.look.z + Math.cos(a0 + turn) * d * k; if (free(x, z)) { c.from.x = x; c.from.z = z; c.from.y = Math.max(c.from.y, hY(x, z) + 0.6); return; } }
}

/* ---------- night by the storyteller's fire: the opening and the ending of every tale ---------- */
const DAY = { sun: 4.2, hemi: 0.7, env: 0.9, exp: 0.74 };
const stars = (() => {
  const n = 1400, pos = new Float32Array(n * 3), r = W.rng(77);
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, y = 0.08 + Math.pow(r(), 0.7) * 0.92, k = Math.sqrt(1 - y * y); pos.set([Math.cos(a) * k * 700, y * 700, Math.sin(a) * k * 700], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false, toneMapped: false })); p.visible = false; p.frustumCulled = false; scene.add(p); return p;
})();
function setNight(on) {
  sun.intensity = on ? 1.15 : DAY.sun; sun.color.set(on ? 0xa9bcff : 0xfff4e6); hemi.intensity = on ? 0.6 : DAY.hemi; hemi.color.set(on ? 0x5a6ea8 : 0xdfe8ff);
  scene.environmentIntensity = on ? 0.2 : DAY.env; scene.backgroundIntensity = on ? 0.07 : 1; R.toneMappingExposure = on ? 1.2 : DAY.exp;
  if (scene.fog) scene.fog.color.set(on ? 0x0c1226 : 0xe9c9a2); stars.visible = on;
  if (fire) fire.userData.level = on ? 1.25 : fire.userData.level;
  sfx.setAmbience(on ? "night" : REG);
}
// the player and the storyteller sit on the angareebs by the fire, the camera close behind the children
function storyScene(lines, done) {
  G.story = true; setNight(true); input.enabled = false; document.body.classList.add("story"); updateQuest(true);
  const T = STORY_SEATS.teller, K = STORY_SEATS.kids;
  player.place(K.x, K.z, K.ry); G.seated = K;
  if (grandma) { grandma.root.position.set(T.x, T.y - 0.47, T.z); grandma.root.rotation.y = T.ry; G.grandmaSeat = T; }
  const fx = V.fire.x, fz = V.fire.z, gy = hY(fx, fz);
  cine({ from: new THREE.Vector3(K.x + 1.2, gy + 1.45, K.z + 2.3), look: new THREE.Vector3(T.x, gy + 0.75, T.z) });
  player.camPos.set(K.x + 4, gy + 3, K.z + 4); player.camLook.set(fx, gy + 1, fz);
  sfx.chime(); setTimeout(() => say(lines, () => done?.()), 1200);
}
function afterOutro() {
  const lines = 2; void lines;
  const T2 = TALES[OUTRO] || TALES.sultan; win("دفتر الحكايات", "أُضيفت حكاية «" + T2.name + "» ومهارة «" + T2.skill + "»"); sfx.theme();
  setTimeout(() => { G.story = false; G.seated = null; G.grandmaSeat = null; setNight(false); document.body.classList.remove("story"); updateQuest(true); cine(null); input.enabled = true; history.replaceState(null, "", location.pathname + (q.get("q") ? "?q=" + q.get("q") : "")); if (grandma) grandma.root.position.set(V.grandma.x, hY(V.grandma.x, V.grandma.z), V.grandma.z); player.place(V.spawn.x, V.spawn.z, player.yaw); }, 4200);
}
function pushNet(force = false) { if (G.sender && player) G.sender.push(netState(), force); }

/* ---------- small effects ---------- */
const dustGeo = new THREE.BufferGeometry(); const dustPts = new Float32Array(30 * 3); dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPts, 3));
const dustM = new THREE.PointsMaterial({ color: 0xc8a070, size: 0.09, transparent: true, opacity: 0, depthWrite: false });
const dustP = new THREE.Points(dustGeo, dustM); dustP.frustumCulled = false; scene.add(dustP); const dustV = new Float32Array(30 * 3); let dustT = 0;
function dust(at = V.well, spread = 1.2) {
  const c = new THREE.Vector3(at.x, hY(at.x, at.z) + 0.3, at.z);
  for (let i = 0; i < 30; i++) { const a = Math.random() * 6.28, d = spread > 2 ? spread * (0.9 + Math.random() * 0.25) : Math.random() * spread * 0.7; dustPts.set([c.x + Math.cos(a) * d, c.y + (spread > 2 ? 1 : 0), c.z + Math.sin(a) * d], i * 3); dustV.set([(Math.random() - 0.5) * 1.5, 1 + Math.random() * 1.6, (Math.random() - 0.5) * 1.5], i * 3); }
  dustT = 1; dustM.opacity = 0.9;
}
function stepDust(dt) {
  if (dustT <= 0) return; dustT -= dt * 1.2; dustM.opacity = Math.max(0, dustT) * 0.9;
  for (let i = 0; i < 30; i++) { dustV[i * 3 + 1] -= 4 * dt; for (let k = 0; k < 3; k++) dustPts[i * 3 + k] += dustV[i * 3 + k] * dt; }
  dustGeo.attributes.position.needsUpdate = true;
}

/* ---------- HUD ---------- */
const toAr = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
function toast(text) { const d = document.createElement("div"); d.textContent = text; $("#toasts").append(d); setTimeout(() => d.remove(), 2700); while ($("#toasts").children.length > 3) $("#toasts").firstChild.remove(); }
const floatText = toast;
let winT = 0;
function win(t, s) { $("#winT").textContent = t; $("#winS").textContent = s; $("#win").classList.remove("hidden"); clearTimeout(winT); winT = setTimeout(() => $("#win").classList.add("hidden"), 3800); }
function updateQuest(changed = false) {
  const st = G.step, S = QSTEPS()[st];
  $("#qChap").textContent = TAL ? TAL.TALE_TITLE : G.story ? "حكايات الجدّة" : CHAPTERS[chapterOf(st)];
  if (!S) { $("#qTitle").textContent = TAL ? "انتهت الحكاية" : "انتهى التدريب"; $("#qHint").textContent = TAL ? "عُد إلى الجدّة لتسمع آخر الحكاية." : "اختر حكاية من القائمة، أو تجوّل واركب واصطد كما تحب."; $("#qProg").classList.add("hidden"); return; }
  if (changed) { $("#qTitle").textContent = S.title; $("#qHint").textContent = S.hint; }
  if (S.goal) { const h = Math.min(S.goal, S.have(G.world)); $("#qProg").classList.remove("hidden"); $("#qBar").style.width = (h / S.goal * 100) + "%"; $("#qNum").textContent = toAr(h) + " / " + toAr(S.goal); }
  else $("#qProg").classList.add("hidden");
}
function updateInv() {
  const ch = [];
  if (G.inv.dates) ch.push(`<span><svg><use href="#i-date"/></svg>${toAr(G.inv.dates)} تمر</span>`);
  if (G.inv.stones) ch.push(`<span><svg><use href="#i-stone"/></svg>${toAr(G.inv.stones)} حجارة</span>`);
  if (G.inv.water) ch.push(`<span><svg><use href="#i-drop"/></svg>دلو ماء</span>`);
  if (G.inv.bricks) ch.push(`<span><svg><use href="#i-brick"/></svg>${toAr(G.inv.bricks)} طوب</span>`);
  if (G.inv.straw) ch.push(`<span><svg><use href="#i-straw"/></svg>حزمة قش</span>`);
  if (G.inv.wood) ch.push(`<span><svg><use href="#i-wood"/></svg>${toAr(G.inv.wood)} حطب</span>`);
  if (G.inv.bowl) ch.push(`<span><svg><use href="#i-bowl"/></svg>صحن عصيدة</span>`);
  if (G.inv.hare) ch.push(`<span><svg><use href="#i-hare"/></svg>أرنب</span>`);
  if (G.inv.fish) ch.push(`<span><svg><use href="#i-fish"/></svg>${toAr(G.inv.fish)} سمك</span>`);
  if (G.inv.torch) ch.push(`<span><svg><use href="#i-torch"/></svg>شعلة</span>`);
  if (G.inv.eggs) ch.push(`<span><svg><use href="#i-egg"/></svg>${toAr(G.inv.eggs)} بيض</span>`);
  if (G.inv.whistle && REG === "tamar") ch.push(`<span><svg><use href="#i-stick"/></svg>صفّارة الحدّاد</span>`);
  if (G.inv.frond && REG === "dahab") ch.push(`<span><svg><use href="#i-straw"/></svg>جريدة نخل</span>`);
  if (G.inv.basket) ch.push(`<span><svg><use href="#i-bowl"/></svg>سلّة الطعام</span>`);
  if (G.inv.pail) ch.push(`<span><svg><use href="#i-drop"/></svg>دلو ماء</span>`);
  if (G.inv.chick) ch.push(`<span><svg><use href="#i-dove"/></svg>الفرخ</span>`);
  if (G.inv.skins) ch.push(`<span><svg><use href="#i-drop"/></svg>قِرَب ماء</span>`);
  if (G.inv.fodder) ch.push(`<span><svg><use href="#i-wood"/></svg>${toAr(G.inv.fodder)} برسيم</span>`);
  if (G.inv.bundles) ch.push(`<span><svg><use href="#i-bundle"/></svg>${toAr(G.inv.bundles)} صُرَر</span>`);
  $("#inv").innerHTML = ch.join("");
}
function updatePlayers() {
  const ul = $("#players"); ul.textContent = "";
  const rows = [[profile.name + " (أنت)", colorOf(pid)], ...[...G.remotes].map(([id, r]) => [r.name, colorOf(id)])];
  if (!G.transport) rows.length = 1;
  for (const [n, c] of rows) { const li = document.createElement("li"); const i = document.createElement("i"); i.style.background = c; li.append(i, document.createTextNode(n)); ul.append(li); }
}
$("#copyCode").onclick = async () => { try { await navigator.clipboard.writeText(G.room); toast("نُسخ الرمز"); } catch { toast("الرمز: " + G.room); } };
// skills the family has learned so far
const SKILLS = [["dig", "الحفر"], ["brick", "البناء"], ["stir", "الطبخ"], ["ride", "الركوب"], ["hutch", "التسلّل والإمساك"], ["fish", "صيد السمك"], ["grill", "الشواء"], ["light", "إشعال الإشارة"]];
function renderSkills() { $("#skills").innerHTML = SKILLS.map(([k, t]) => `<span class="${total(G.world, k) > 0 || (k === "ride" && store.get("rodeOnce")) ? "on" : ""}">${t}</span>`).join(""); }
const openMenu = () => { renderSkills(); $("#menu").classList.remove("hidden"); if (input) input.enabled = false; $("#qual").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.q === QT)); };
$("#menuBtn").onclick = openMenu; $("#bookOpen").onclick = () => { $("#menu").classList.add("hidden"); openBook(); };
// settings: sliders and switches, saved on this device
{
  const box = $("#settings");
  for (const el of box.querySelectorAll("input")) {
    const k = el.dataset.k;
    if (el.type === "range") el.value = settings[k]; else el.checked = k === "bigText" ? settings.text === "big" : !!settings[k];
    el.oninput = el.onchange = () => {
      if (el.type === "range") settings[k] = +el.value; else if (k === "bigText") settings.text = el.checked ? "big" : "normal"; else settings[k] = el.checked;
      store.set("settings", settings); applySettings(); if (k === "sfx") sfx.pick();
    };
  }
}
/* ---------- the big map: this place, and the world of the tales ---------- */
let mapTab = "here";
$("#mapOpen").onclick = () => { $("#menu").classList.add("hidden"); openMap(); };
$("#mini").onclick = () => openMap();
$("#mapClose").onclick = () => { $("#map").classList.add("hidden"); if (input && !G.dialog && !G.story) input.enabled = true; };
$("#mapTabs").onclick = e => { const b = e.target.closest("button"); if (!b) return; mapTab = b.dataset.t; $("#mapTabs").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); drawMap(); };
function openMap() { if (!player) return; $("#map").classList.remove("hidden"); if (input) input.enabled = false; drawMap(); }
function drawMap() {
  const c = $("#mapC"), g = c.getContext("2d"), S = c.width; { const q = $("#map"), a = (q.clientHeight - 90) / (q.clientWidth - 20), h = mapTab === "world" ? Math.round(S * Math.max(1.02, Math.min(1.95, a))) : S; if (c.height !== h) c.height = h; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, c.height);
  g.font = "700 26px Baloo, sans-serif"; g.textAlign = "center"; g.direction = "rtl";
  if (mapTab === "world") {
    drawWorld(g, S, c.height, { here: TALE_KEY || "oasis", done: k => k === "oasis" ? stepIndex(G.world) >= STEPS.length : !!store.get("tale-" + k + "-" + pid), url, redraw: () => { if (mapTab === "world" && !$("#map").classList.contains("hidden")) drawMap(); } });
    return;
  }
  // this place, north up, the whole play area
  const B = REG === "yatim" ? TALE_O.YAT_BOUNDS : TOWN ? NILE_BOUNDS : WILDS ? WILD_BOUNDS : VILLAGE ? DOVES_BOUNDS : REG === "sav" ? SAV_BOUNDS : REG === "tamar" ? TAM_BOUNDS : W.BOUNDS, span = B.r * 2 + 16, sc = S / span, m = (x, z) => [S / 2 + (x - B.x) * sc, S / 2 + (z - B.z) * sc];
  if (TOWN || VILLAGE) drawTown(g, m, sc, S); else if (WILDS) drawWildMap(g, m, sc); else if (REG === "sav" || REG === "tamar") drawSavMap(g, m, sc);
  else { g.fillStyle = "#dcb57c"; g.fillRect(0, 0, S, S); g.fillStyle = "#9bb36a"; { const [x, y] = m(4, 2); g.beginPath(); g.arc(x, y, 50 * sc, 0, 7); g.fill(); } g.fillStyle = "#2f8f9a"; g.beginPath(); for (let a = 0; a <= 6.3; a += 0.15) { const r = W.pondR(W.POND.x + Math.cos(a), W.POND.z + Math.sin(a)) - 3; const [x, y] = m(W.POND.x + Math.cos(a) * r, W.POND.z + Math.sin(a) * r); a ? g.lineTo(x, y) : g.moveTo(x, y); } g.fill(); g.fillStyle = "#8a5a32"; for (const c2 of W.COLLIDERS) if (c2.r > 1.2) { const [x, y] = m(c2.x, c2.z); g.beginPath(); g.arc(x, y, c2.r * sc, 0, 7); g.fill(); } }
  const labels = REG === "tamar" ? [[TAM.hut, "الكوخ وعرديب ساسو"], [TAM.kennel, "ظلّة الكلاب"], [TAM.forge, "دكّان الحدّاد"], [TAM.grove, "شجر العرديب"], [TAM.ridge, "الجبل الأسود"]]
    : REG === "sav" ? [[SAV.hut, "كوخ الحبّوبة"], [SAV.house, "بيت التاجر"], [SAV.pen, "الزريبة"], [SAV.well, "البئر"], [SAV.pasture, "المرعى"], [SAV.hill, "التلّ"], [SAV.net, "الشَّرَك"]]
    : REG === "yatim" ? [["uncle", "العمّ عمر"], ["cap", "السوق"], ["shore", "شاطئ النيل"], ["den", "دار الحيّات"], ["home", "البيت"], ["chief", "بلد شيخ الحرامية"]].map(([k, n]) => [{ x: TALE_O.YAT[k][0], z: TALE_O.YAT[k][1] }, n])
    : TOWN ? [[NILE.palace, "القصر"], [NILE.square, "السوق والساحة"], [NILE.landing, "المرسى"], [NILE.sagia, "الساقية"], [NILE.hut, "بيت الحطّاب"]]
    : REG === "bunni" ? [[DOVES.aunt, "بيت أم توب بنّي"], [DOVES.tree, "الشجرة الكبيرة"], [DOVES.cote, "برج الحمام"], [DOVES.sagia, "الساقية"], [new THREE.Vector3(12, 0, zEdge(12)), "مركب الصيّاد"], [new THREE.Vector3(-44, 0, zEdge(-44) + 10), "كوخ الصيّاد"]]
    : REG === "doves" ? [[DOVES.aunt, "بيت العمّة"], [DOVES.tree, "الشجرة الكبيرة"], [DOVES.cote, "برج الحمام"], [DOVES.pen, "الزريبة"], [DOVES.berseem, "البرسيم"], [DOVES.healer, "الشيخة نفيسة"], [DOVES.witchHouse, "بيت الساحرة"], [DOVES.sagia, "الساقية"]] : WILDS ? [[WILD.village, "قرية فاطمة"], [WILD.well, "البئر"], [WILD.baobab, "التبلدي"], [WILD.cave, "كهف الغول"], [{ x: 0, z: 20 }, "الوادي"]] : REG === "nile" ? [[NILE.palace, "قصر السلطان"], [NILE.square, "السوق"], [NILE.wazir, "بيت الوزير"], [NILE.qadi, "بيت القاضي"], [NILE.river, "شجرة الحراز"], [NILE.grove, "النخيل"], [NILE.woods, "الغابة"], [NILE.sagia, "الساقية"], [NILE.landing, "المشرع"]]
    : [[V.village, "القرية"], [V.well, "البئر"], [V.build, "الكوخ الجديد"], [V.pen, "الحظيرة"], [V.rabbits, "مرعى الأرانب"], [V.lookout, "التلّ"], [W.JETTY.end, "الرصيف"]];
  g.font = "800 34px Baloo, sans-serif"; g.lineJoin = "round"; g.lineWidth = 9; g.strokeStyle = "rgba(255,248,232,.9)"; g.fillStyle = "#2a1a08";
  for (const [p, n] of labels) { const [x, y] = m(p.x, p.z); g.strokeText(n, x, y - 12); g.fillText(n, x, y - 12); }
  const gp = goalPos(); g.save(); drawMarks(g, m, gp, 0); g.restore();
  g.save(); const [px, py] = m(player.x, player.z); g.translate(px, py); g.rotate(-player.yaw + Math.PI); g.fillStyle = "#fff"; g.strokeStyle = "#E5482F"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -16); g.lineTo(11, 12); g.lineTo(0, 6); g.lineTo(-11, 12); g.closePath(); g.fill(); g.stroke(); g.restore();
}
// the duel and the stealth buttons (keys: Q or F to dodge, C to sneak)
$("#dodge").addEventListener("pointerdown", e => { e.preventDefault(); tale?.dodge?.(); });
$("#sneak").addEventListener("pointerdown", e => { e.preventDefault(); tale?.toggleSneak?.(); });
addEventListener("keydown", e => { if (e.target.closest?.("input,textarea") || !player || G.dialog) return; const k = e.key.toLowerCase(); if (k === "q" || k === "f") tale?.dodge?.(); if (k === "c") tale?.toggleSneak?.(); });
$("#menuClose").onclick = () => { $("#menu").classList.add("hidden"); if (input && !G.dialog) input.enabled = true; };
$("#qual").onclick = e => { const b = e.target.closest("button"); if (!b || b.dataset.q === QT) return; store.set("quality", b.dataset.q); save(true); location.reload(); };
$("#leave").onclick = () => { save(true); G.transport?.leave(); location.reload(); };
// start over: wipes this player's saves (solo and rooms); a second tap within 6 s confirms
let resetArm = 0;
$("#reset").onclick = () => {
  const b = $("#reset");
  if (performance.now() - resetArm > 6000) { resetArm = performance.now(); b.textContent = "اضغط مرة أخرى للتأكيد"; b.classList.add("warn"); setTimeout(() => { if (performance.now() - resetArm >= 6000) { b.textContent = "ابدأ من جديد"; b.classList.remove("warn"); } }, 6100); return; }
  G.resetting = true; for (const k of store.keys("save-" + pid + "-")) store.del(k);
  G.transport?.leave(); location.reload();
};

// minimap: north-up, 45 m around the player
function openBook(entry) { import("./book/reader.js").then(m => m.open($("#book"), { entry: typeof entry === "string" ? entry : null, store, sfx, url, toAr, pid, play: k => { profile.path = "tale:" + k; store.set("profiles", profiles); if (G.started) goTo(TALES[k].region); else begin(null); }, playable: Object.keys(TALES), onClose: () => { if (input && !G.dialog && !G.story) input.enabled = true; } })).catch(e => { console.warn(e); toast("تعذّر فتح الكتاب"); }); if (input) input.enabled = false; }
const mini = $("#mini"), mg = mini.getContext("2d");
function drawMini(target) {
  const S = mini.width, C = S / 2, sc = C / 45, px = player.x, pz = player.z;
  const m = (x, z) => [C + (x - px) * sc, C + (z - pz) * sc];
  mg.save(); mg.clearRect(0, 0, S, S); mg.beginPath(); mg.arc(C, C, C, 0, 7); mg.clip();
  if (TOWN) { drawTown(mg, m, sc, S); drawMarks(mg, m, target, C); mg.restore(); return; }
  if (WILDS) { drawWildMap(mg, m, sc); drawMarks(mg, m, target, C); mg.restore(); return; }
  if (VILLAGE) { drawTown(mg, m, sc, S); drawMarks(mg, m, target, C); mg.restore(); return; }
  if (REG === "sav" || REG === "tamar") { drawSavMap(mg, m, sc); drawMarks(mg, m, target, C); mg.restore(); return; }
  mg.fillStyle = "#dcb57c"; mg.fillRect(0, 0, S, S);
  mg.fillStyle = "#9bb36a"; mg.beginPath(); { const [x, y] = m(4, 2); mg.arc(x, y, 50 * sc, 0, 7); } mg.fill();
  mg.fillStyle = "#2f8f9a"; mg.beginPath(); for (let a = 0; a <= 6.3; a += 0.2) { const r = W.pondR(W.POND.x + Math.cos(a), W.POND.z + Math.sin(a)) - 3; const [x, y] = m(W.POND.x + Math.cos(a) * r, W.POND.z + Math.sin(a) * r); a ? mg.lineTo(x, y) : mg.moveTo(x, y); } mg.fill();
  mg.fillStyle = "#8a5a32"; for (const c of W.COLLIDERS) if (c.r > 1.2 && c !== W.COLLIDERS.find(k => k.x === V.well.x)) { const [x, y] = m(c.x, c.z); mg.beginPath(); mg.arc(x, y, c.r * sc, 0, 7); mg.fill(); }
  { const [x, y] = m(V.well.x, V.well.z); mg.strokeStyle = "#0D4B4A"; mg.lineWidth = 3; mg.beginPath(); mg.arc(x, y, 5, 0, 7); mg.stroke(); }
  if (target) { const [x, y] = m(target.x, target.z); mg.fillStyle = "#fff"; mg.beginPath(); mg.arc(x, y, 7, 0, 7); mg.fill(); mg.fillStyle = "#E9A23B"; mg.beginPath(); mg.arc(x, y, 4.5, 0, 7); mg.fill(); }
  for (const [id, r] of G.remotes) if (r.x !== null) { const [x, y] = m(r.x, r.z); mg.fillStyle = colorOf(id); mg.strokeStyle = "#fff"; mg.lineWidth = 2; mg.beginPath(); mg.arc(x, y, 6, 0, 7); mg.fill(); mg.stroke(); }
  mg.translate(C, C); mg.rotate(-player.yaw + Math.PI); mg.fillStyle = "#fff"; mg.strokeStyle = "#E5482F"; mg.lineWidth = 3; mg.beginPath(); mg.moveTo(0, -10); mg.lineTo(7, 8); mg.lineTo(0, 4); mg.lineTo(-7, 8); mg.closePath(); mg.fill(); mg.stroke();
  mg.restore();
}
// the wilderness on a map: sand, the wadi, the mountain, rocks and huts
// the pasture: grassland, the village and the merchant's yard as earth, the hill, the acacias and huts as dots
function drawSavMap(g, m, sc) {
  g.fillStyle = "#c9b878"; g.fillRect(0, 0, 4000, 4000);
  g.fillStyle = "#d9b98a"; for (const [p, r] of [[SAV.square, 15], [SAV.house, 10], [SAV.pen, 8], [SAV.well, 5]]) { const [a, b] = m(p.x, p.z); g.beginPath(); g.arc(a, b, r * sc, 0, 7); g.fill(); }
  { const [a, b] = m(SAV.hill.x, SAV.hill.z); g.fillStyle = "#9a8a6a"; g.beginPath(); g.arc(a, b, 13 * sc, 0, 7); g.fill(); }
  g.fillStyle = "#6f7a3e"; for (const c of W.COLLIDERS) { const [x, y] = m(c.x, c.z); g.beginPath(); g.arc(x, y, Math.max(1.2, c.r) * sc, 0, 7); g.fill(); }
  g.strokeStyle = "#5a3a1e"; g.lineWidth = 2; for (const w of W.WALLS) { const [a, b] = m(w.ax, w.az), [c, d] = m(w.bx, w.bz); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
}
function drawWildMap(g, m, sc) {
  g.fillStyle = "#dcb57c"; g.fillRect(0, 0, 4000, 4000);
  g.fillStyle = "#c8a878"; g.beginPath(); for (let x = -80; x <= 80; x += 4) { const [a, b] = m(x, 20 + 4 * Math.sin(x * 0.05 + 0.6) - 3); x === -80 ? g.moveTo(a, b) : g.lineTo(a, b); } for (let x = 80; x >= -80; x -= 4) { const [a, b] = m(x, 20 + 4 * Math.sin(x * 0.05 + 0.6) + 3); g.lineTo(a, b); } g.fill();
  { const [a, b] = m(WILD.mountain.x, WILD.mountain.z); g.fillStyle = "#9a8670"; g.beginPath(); g.ellipse(a, b, 46 * sc, 30 * sc, 0, 0, 7); g.fill(); }
  { const [a, b] = m(WILD.arena.x, WILD.arena.z); g.fillStyle = "#b8a080"; g.beginPath(); g.arc(a, b, 10 * sc, 0, 7); g.fill(); }
  g.fillStyle = "#6b5a46"; for (const c of W.COLLIDERS) if (c.r > 0.7) { const [x, y] = m(c.x, c.z); g.beginPath(); g.arc(x, y, c.r * sc, 0, 7); g.fill(); }
  { const [a, b] = m(WILD.cave.x, WILD.cave.z); g.fillStyle = "#1a120c"; g.beginPath(); g.arc(a, b, 2.2 * sc, 0, 7); g.fill(); }
}
// the town on a map: sand, the fields, the river, every wall, the palace courtyard
function drawTown(g, m, sc, S) {
  g.fillStyle = "#dcb57c"; g.fillRect(0, 0, 4000, 4000);
  g.fillStyle = "#9bb36a"; g.beginPath(); for (let x = -80; x <= 80; x += 4) { const [a, b] = m(x, zEdge(x) + 22); x === -80 ? g.moveTo(a, b) : g.lineTo(a, b); } for (let x = 80; x >= -80; x -= 4) { const [a, b] = m(x, zEdge(x)); g.lineTo(a, b); } g.fill();
  g.fillStyle = "#2f8f9a"; g.beginPath(); for (let x = -200; x <= 200; x += 5) { const [a, b] = m(x, zEdge(x)); x === -200 ? g.moveTo(a, b) : g.lineTo(a, b); } for (let x = 200; x >= -200; x -= 5) { const [a, b] = m(x, zFar(x)); g.lineTo(a, b); } g.fill();
  if (TOWN) { const [a, b] = m(NILE.palace.x - 13, NILE.palace.z - 10); g.fillStyle = "#c8a070"; g.fillRect(a, b, 26 * sc, 20 * sc); }
  g.strokeStyle = "#8a5a32"; g.lineWidth = Math.max(2, 0.6 * sc); g.lineCap = "round";
  for (const w of W.WALLS) { if ((w.h ?? 9) < 1) continue; const [a, b] = m(w.ax, w.az), [c, d] = m(w.bx, w.bz); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  g.fillStyle = "#8a5a32"; for (const c of W.COLLIDERS) if (c.r > 1.1 && !c.palm) { const [x, y] = m(c.x, c.z); g.beginPath(); g.arc(x, y, c.r * sc, 0, 7); g.fill(); }
}
function drawMarks(g, m, target, C) {
  if (target) { const [x, y] = m(target.x, target.z); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = "#E9A23B"; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); }
  for (const [id, r] of G.remotes) if (r.x !== null) { const [x, y] = m(r.x, r.z); g.fillStyle = colorOf(id); g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.stroke(); }
  g.translate(C, C); g.rotate(-player.yaw + Math.PI); g.fillStyle = "#fff"; g.strokeStyle = "#E5482F"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke();
}
function goalPos() {
  if (G.story) return null;
  if (TAL) return tale.goalPos();
  const S = STEPS[G.step]; if (!S) return null;
  if (S.target === "grandma") return V.grandma;
  if (S.target === "well") return V.well;
  if (S.target === "seedling") return G.inv.water ? V.seedling : V.well;
  if (S.target === "stones" && G.inv.stones >= CARRY.stones) return V.well;
  const I = G.inv, pileP = { x: V.build.x + 3.6, z: V.build.z + 1.6 };
  if (S.target === "bricks") return I.bricks >= CARRY.bricks || (I.bricks && total(G.world, "brick") + I.bricks >= GOALS.bricks) ? V.build : pileP;
  if (S.target === "straw") return I.straw ? V.build : V.straw;
  if (S.target === "pot") return S.id === "pour" && !I.water ? V.well : V.fire;
  if (S.target === "serve") return I.bowl ? V.grandma : V.fire;
  const freeAnimal = () => { let b = null, bd = 1e9; for (const a of animals) if (!a.rider) { const d = Math.hypot(a.x - player.x, a.z - player.z); if (d < bd) { bd = d; b = a; } } return b; };
  if (S.target === "trough") return I.water ? TROUGH : V.well;
  if (S.target === "meadow") return player.mount ? V.rabbits : freeAnimal() || V.pen;
  if (S.target === "hill") return player.mount ? V.lookout : freeAnimal() || V.pen;
  if (S.target === "hares") { if (I.hare) return V.hutch; let b = null, bd = 1e9; for (const h of hares) if (!h.caught) { const d = Math.hypot(h.x - player.x, h.z - player.z); if (d < bd) { bd = d; b = h; } } return b ? { x: b.x, z: b.z } : V.rabbits; }
  if (S.target === "jetty") return J.end;
  if (S.target === "grill") return I.fish ? V.fire : J.end;
  if (S.target === "light") return I.torch ? V.lookout : V.fire;
  if (S.target === "beacon" && (I.wood >= CARRY.wood || (I.wood && total(G.world, "beacon") + I.wood >= GOALS.beacon))) return V.lookout;
  if (S.target === "wood" && (I.wood >= CARRY.wood || (I.wood && total(G.world, "wood") + I.wood >= GOALS.wood))) return V.fire;
  const kind = { dates: "d", stones: "s", wood: "w", beacon: "h" }[S.target]; if (!kind) return null;
  let best = null, bd = 1e9; for (const it of items) if (it.kind === kind && !G.world.got[it.id]) { const d = Math.hypot(it.pos.x - player.x, it.pos.z - player.z); if (d < bd) { bd = d; best = it.pos; } }
  if (S.target === "stones" && !best && G.inv.stones) return V.well;
  if (S.target === "wood" && !best && G.inv.wood) return V.fire;
  if (S.target === "beacon" && !best) return V.lookout;
  return best;
}

/* ---------- frame loop ---------- */
const clock = new THREE.Timer(); let t = 0, fpsAcc = 0, fpsN = 0, hudAt = 0, lastNear = null;
function frame() {
  clock.update(); const dt = Math.min(0.05, clock.getDelta()); t += dt;
  for (const f of ticks) f(t);
  for (const it of items) if (it.ring.visible) { if (it.kind !== "e") it.obj.rotation.y += dt * 0.6; it.ring.material.opacity = 0.55 + 0.3 * Math.sin(t * 3); }
  stepDust(dt); well?.tick(dt); stepCaravan(dt);
  for (const a of animals) if (!a.rider && !a.coming) a.m.update(dt, 0);
  if (player) {
    if (player.workT <= 0) player.tool = null;
    const gs = gearState(); me.gear.set({ dates: gs[0], stones: gs[1], bucket: gs[2], tool: gs[3], bricks: gs[4], straw: gs[5], wood: gs[6], bowl: gs[7], hare: gs[8], fish: gs[9], eggs: gs[10], bundle: gs[11], bag: gs[12] });
    stepOwn(dt); bag.tick(dt, t); player.boost = bag.speed;
    const busy = busyNow(); if (TAL && busy && player.mount) dismount(); if (busy && bag.on && bag.sel !== "lantern") bag.stop();
    if (G.seated) { const K = G.seated; me.root.position.set(K.x, K.y - 0.47, K.z); me.root.rotation.y = K.ry; me.update(dt, { sitting: true }); player.updateCamera(dt, hY(K.x, K.z)); }
    else player.step(dt, input);
    if (G.grandmaSeat && grandma) { const T2 = G.grandmaSeat; grandma.root.position.set(T2.x, T2.y - 0.47, T2.z); grandma.root.rotation.y = T2.ry; }
    // footsteps, timed to the distance walked
    G.stepAcc = (G.stepAcc || 0) + player.sp * dt; const stride = player.mount ? 1.7 : player.sp > 3 ? 0.95 : 0.72;
    if (G.stepAcc > stride && !G.seated) { G.stepAcc = 0; sfx.step(player.mount?.kind === "camel" ? "camel" : (TOWN || VILLAGE ? nileDirt(player.x, player.z, W.fbm) : WILDS ? wildDirt(player.x, player.z, W.fbm) : REG === "sav" ? savDirt(player.x, player.z, W.fbm) : REG === "tamar" ? tamDirt(player.x, player.z, W.fbm) : 0) > 0.5 ? "earth" : "sand", Math.min(1, player.sp / 2)); }
    for (const r of G.remotes.values()) r.step(dt);
    if (REG === "oasis") stepFishing(dt);
    // hares watch everyone nearby: a walker who creeps slowly gets close, a runner or a rider scares them off
    if (Math.hypot(player.x - V.rabbits.x, player.z - V.rabbits.z) < 70) {
      const th = [{ x: player.x, z: player.z, slow: player.sp < 1.5, mounted: !!player.mount }];
      for (const r of G.remotes.values()) if (r.x !== null) th.push({ x: r.x, z: r.z, slow: r.sp < 1.5, mounted: !!r.mount });
      for (const h of hares) h.update(dt, th);
    }
    // arriving on an animal
    const S = STEPS[G.step]?.id;
    if (player.mount && S === "ride" && Math.hypot(player.x - V.rabbits.x, player.z - V.rabbits.z) < 15) { bump(G.world, "ride", pid); floatText("وصلت إلى المرعى!"); applyWorld(); pushNet(true); }
    if (player.mount && S === "hill" && Math.hypot(player.x - V.lookout.x, player.z - V.lookout.z) < 9) { bump(G.world, "hill", pid); floatText("وصلت إلى القمّة! ما أوسع الصحراء"); applyWorld(); pushNet(true); }
    if (grandma) { const d = Math.hypot(player.x - V.grandma.x, player.z - V.grandma.z); grandma.update(dt, { sitting: !!G.grandmaSeat, lookAt: !G.grandmaSeat && d < 7 ? new THREE.Vector3(player.x, hY(player.x, player.z) + me.height * 0.9, player.z) : null }); }
    if (REG === "nile") {
      tale.tick(dt, player);
      const fl = NW.fire.userData.level; sfx.update(dt, { river: Math.max(0, player.z - zEdge(player.x)), fire: Math.hypot(player.x - NILE.kitchen.x, player.z - NILE.kitchen.z), fireLevel: fl, pot: Math.hypot(player.x - NILE.kitchen.x, player.z - NILE.kitchen.z), boil: total(G.world, "fan") >= TALE.GOALS.fan ? 1 : 0, sagia: Math.hypot(player.x - NILE.sagia.x, player.z - NILE.sagia.z) });
    } else if (REG === "king" || REG === "yatim") { tale.tick(dt, player); sfx.update(dt, { river: Math.max(0, player.z - zEdge(player.x)), fire: Math.hypot(player.x - NILE.kitchen.x, player.z - NILE.kitchen.z), fireLevel: 0.4, sagia: Math.hypot(player.x - NILE.sagia.x, player.z - NILE.sagia.z) }); }
    else if (VILLAGE) { tale.tick(dt, player); sfx.update(dt, { river: Math.max(0, player.z - zEdge(player.x)), sagia: Math.hypot(player.x - DOVES.sagia.x, player.z - DOVES.sagia.z) }); }
    else if (REG === "sav" || REG === "tamar") { tale.tick(dt, player); sfx.update(dt, REG === "tamar" ? { fire: Math.hypot(player.x - TAM.forge.x, player.z - TAM.forge.z), fireLevel: 0.5 } : {}); }
    else if (WILDS) { tale.tick(dt, player); sfx.update(dt, { fire: Math.hypot(player.x - WILD.fire.x, player.z - WILD.fire.z), fireLevel: 0.7 }); }
    else sfx.update(dt, { fire: Math.hypot(player.x - V.fire.x, player.z - V.fire.z), fireLevel: fire.userData.level });
    // interaction button
    const near = G.dialog || G.story ? null : nearest();
    if (near?.label !== lastNear?.label || !!near !== !!lastNear) {
      $("#act").classList.toggle("hidden", !near); if (near) { $("#actTxt").textContent = near.label; $("#actIco").setAttribute("href", IC[near.icon] || IC.hand); $("#act").classList.toggle("pulse", !near.off); }
    }
    lastNear = near;
    if (near && !near.off && (input.takeTap() || (near.hold && input.action))) near.act(); else input.takeTap();
    // shadows follow the player
    if (QS.shadows) { const c = new THREE.Vector3(player.x, hY(player.x, player.z), player.z); sun.position.copy(c).addScaledVector(sunDir, 90); sun.target.position.copy(c); }
    const gp = goalPos(); beacon.visible = !!gp && !G.dialog; if (gp) { beacon.position.set(gp.x, hY(gp.x, gp.z), gp.z); const near = Math.min(1, Math.max(0, (Math.hypot(gp.x - player.x, gp.z - player.z) - 2.5) / 9)); beacon.material.opacity = near * (0.2 + 0.06 * Math.sin(t * 2.5)); }
    if (t - hudAt > 0.12) { hudAt = t; drawMini(gp); }
    pushNet();
    save();
  } else {
    // start screen: slow orbit over the oasis (or the town)
    if (grandma) grandma.update(dt, {});
    const c0 = TOWN || VILLAGE ? [0, 6, 42] : REG === "sav" ? [0, 4, 44] : REG === "tamar" ? [2, 0, 44] : WILDS ? [0, 4, 44] : [6, 8, 46], a = t * 0.05 + 0.6; cam.position.set(c0[0] + Math.cos(a) * c0[2], 16, c0[1] + Math.sin(a) * c0[2]); cam.lookAt(c0[0] + 2, 1, c0[1] + 2);
    sun.position.copy(new THREE.Vector3(c0[0], 0, c0[1])).addScaledVector(sunDir, 90); sun.target.position.set(c0[0], 0, c0[1]);
    if (TAL && tale) tale.tick(dt, { x: 0, z: 80, sp: 0, yaw: 0 });
  }
  // keep the frame rate: lower the resolution a little when frames are slow
  fpsAcc += dt; fpsN++;
  if (fpsAcc > 2) { const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; const old = resScale; if (fps < 40 && resScale > 0.6) resScale -= 0.1; else if (fps > 57 && resScale < 1) resScale = Math.min(1, resScale + 0.05); if (old !== resScale) resize(); window.__fps = fps; }
  if (composer) composer.render(); else R.render(scene, cam);
}

/* ---------- the installed app: offline support on the game's own site only ---------- */
if ("serviceWorker" in navigator && location.hostname === "journey.albushra.app") navigator.serviceWorker.register("sw.js").catch(e => console.warn("sw", e));

/* ---------- boot ---------- */
(async () => {
  try {
    $("#loadMsg").textContent = REG === "dahab" ? "نخرج إلى البئر والسدرة…" : REG === "bunni" ? "نمشي إلى شاطئ النيل…" : REG === "yatim" ? "نمشي في طريق السوق…" : REG === "king" ? "ندخل مدينة الملك…" : REG === "tamar" ? "نمشي إلى عرديب ساسو…" : REG === "sav" ? "نخرج إلى المرعى…" : REG === "doves" ? "ندخل قرية الحمام…" : REG === "nile" ? "ندخل مدينة السلطان…" : WILDS ? "ندخل الخلاء…" : "نحضّر الواحة…";
    await loadPaths();
    await Promise.all([lib.init(), sky()]);
    // the wilderness tale happens in the late afternoon: a low warm sun
    if (WILDS) { sunDir.set(-0.55, 0.32, 0.45).normalize(); sun.color.set(0xffc58a); DAY.sun = sun.intensity = 3.6; DAY.exp = R.toneMappingExposure = 0.8; if (scene.fog) scene.fog.color.set(0xe6b88a); }
    await buildWorld();
    if (REG === "oasis") await spawnGrandma().catch(e => console.warn("grandma", e));
    // warm up: compile shaders before the first visible frame
    cam.position.set(40, 16, 40); cam.lookAt(8, 1, 8); R.compile(scene, cam);
    R.setAnimationLoop(frame);
    startScreen();
    document.body.dataset.ready = "1";
  } catch (e) {
    console.error(e); $("#loadMsg").textContent = "تعذّر تحميل اللعبة. أعد فتح الصفحة.";
  }
})();
// hooks for automated tests
window.__game = { spots, animals, get bag() { return bag; }, callMount,
  G, W, items, R, cam, scene, get player() { return player; }, get me() { return me; }, get well() { return well; },
  near: () => nearest()?.label || null, act: () => { const n = nearest(); if (n && !n.off) n.act(); return n?.label || null; },
  hares, animals, J, TROUGH, get fishing() { return G.fishing; }, get caravan() { return caravan; },
  REG, get tale() { return tale; }, NILE, TALE, WILD, TALE_F, DOVES, TALE_D, SAV, TALE_O, TAM, TALE_T, TALE_K, TALE_B, TALE_H, say: (...a) => say(...a), next: () => nextLine(), settings,
  tp: (x, z) => { player.place(x, z, player.yaw); player.camPos.set(x + 3, W.height(x, z) + 3, z + 3); player.intro = 0; },
  dlg: () => { while (G.dialog) $("#dlgNext").click(); }, sendNow: () => pushNet(true), apply: f => applyWorld(!!f), V,
};
