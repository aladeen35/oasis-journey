// الحكاية الرابعة: «محمد اليتيم» — follows the tale in «الأحاجي السودانية» (pp. 149–156), in our own words and softened:
// the uncle only scolds. Mohammed ransoms a snake, a mouse and a fish with three of his uncle's five riyals. The snake's
// mother gives him the wishing ring; robbers trick his bride out of it and move his house across the river; the fish
// carries him over and the mouse takes the ring back from the robber chief, who sleeps with one eye open.
import * as THREE from "three";
import { total } from "../core/quests.js";
import { NILE, NILE_BOUNDS, nileHeight, nileWet, nileDirt, house, acacia, zEdge, WATER_Y } from "../world/nile.js";
import { COLLIDERS, rng } from "../world/world.js";
import { boulder, bush } from "../world/wild.js";
import { fish as fishMesh } from "../actors/animals.js";
import { CAST } from "../actors/cast.js";

export const TALE_ID = "orphan";
export const TALE_TITLE = "الحكاية الرابعة · محمد اليتيم";
export const CHAPTER = "طريق السوق";
export const GOALS = {};
/* ---------- the place: the riverside town plus the robbers' island across the water ---------- */
export const ISLE = { x: 4, z: -68, r: 17 };
export const YAT = { uncle: [15, 1.5], snake: [3.5, -7], mouse: [-12, -4.5], fish: [-6, -29.6], cap: [-6.5, 5.5], cry: [24, 12], den: [38, 14], home: [-29, 10], hunt: [-33, -6], shore: [1, -31], land: [4, -54.5], chief: [8, -70], tree: [-3, -63], stolen: [-4, -74] };
export const YAT_BOUNDS = { x: 0, z: -18, r: 74 };
export function yatHeight(x, z) { const d = Math.hypot(x - ISLE.x, (z - ISLE.z) * 1.1), k = THREE.MathUtils.smoothstep(ISLE.r - d, -5, 5); return THREE.MathUtils.lerp(nileHeight(x, z), 0.35 + 0.12 * Math.sin(x * 0.4) * Math.cos(z * 0.3), k); }
export function yatWet(x, z) { const d = ISLE.r - Math.hypot(x - ISLE.x, (z - ISLE.z) * 1.1); return Math.max(nileWet(x, z), d); }
export const yatDirt = nileDirt;

const S = (id, title, hint, target, done, extra = {}) => ({ id, title, hint, target, done, ...extra });
export const STEPS = [
  S("uncle", "كلّم عمّك عمر", "عمّك واقف شرق الساحة، يناديك", "uncle", w => total(w, "yta") >= 1),
  S("snake", "افدِ الثعبان", "أولادٌ يحيطون بثعبان في طريق النهر", "snake", w => total(w, "ytb") >= 1),
  S("mouse", "افدِ الفأر", "أصواتُ أولادٍ غرب الطريق", "mouse", w => total(w, "ytc") >= 1),
  S("fish", "افدِ السمكة", "على شاطئ النيل سمكة كبيرة تتقلّب على الرمل", "fish", w => total(w, "ytd") >= 1),
  S("cap", "اشترِ من السوق", "بقي معك ريالان. البائع في الساحة", "cap", w => total(w, "yte") >= 1),
  S("scold", "ارجع إلى عمّك", "عمّك ينتظر القميص والمركوب والباقي", "uncle", w => total(w, "ytf") >= 1),
  S("hiss", "اتبع الصوت: فَحّ فَحّ", "صوتٌ غريب خلف البيوت شرقًا", "cry", w => total(w, "ytg") >= 1),
  S("den", "ادخل دار الحيّات", "امشِ مع الثعبان إلى الصخور", "den", w => total(w, "yth") >= 1),
  S("wish", "اطلب من الخاتم بيتًا", "أرض خالية غرب المدينة تصلح لبيت", "home", w => total(w, "yti") >= 1),
  S("hunt", "اخرج إلى الصيد", "أشجار النخيل غربًا، والخاتم أمانة عند عروسك", "hunt", w => total(w, "ytj") >= 1),
  S("shore", "ابحث عن بيتك", "البيت اختفى. قف على شاطئ النيل وانظر", "shore", w => total(w, "ytk") >= 1),
  S("steal", "أرسل الفأر إلى الخاتم", "شيخ الحرامية ينام بعين ويصحو بعين. تقدّم حين تنغلق عينه", "chief", w => total(w, "ytl") >= 3, { goal: 3, have: w => Math.min(3, total(w, "ytl")) }),
  S("return", "ردّ البيت إلى أهله", "اجلس في ظلّ الشجرة، والفأر قادم بالخاتم", "tree", w => total(w, "ytm") >= 1),
];
export const INTRO = [
  { who: "grandma", t: "حجيتكم ما بجيتكم…", reply: "خيرًا جانا وجاكم" },
  { who: "grandma", t: "كان في قديم الزمان ولدٌ يتيم اسمه محمد، ربّاه عمّه عمر. وكان العمّ شديدًا، يحاسب على الريال." },
  { who: "grandma", t: "وفي يومٍ أعطاه خمسة ريالات ليشتري بها ثيابًا… فاشترى بثلاثةٍ منها ثلاث أرواح." },
  { who: "grandma", t: "وأنتم الليلة محمد اليتيم. تعالوا ندخل الحكاية." },
];
export function outro() {
  return [
    { who: "grandma", t: "ورجع لمحمد بيته وعروسه، وصار شيخ الحرامية في سجن السلطان." },
    { who: "grandma", t: "ثعبانٌ وفأرٌ وسمكة… ما نسوا الريال الذي فداهم. والمعروف يا أحبابي لا يضيع، ولو كان مع فأرٍ صغير." },
    { who: "grandma", t: "والأمانة لا تُعطى لكلّ من قال: أرسلني فلان. نسأل ونتأكّد أولًا." },
    { who: "grandma", t: "وانحترت وانبترت في جُحر الصغيّر فينا.", act: "clap" },
  ];
}
const pay = (kid, line) => [{ who: kid, t: line, act: "shrug" }, { who: "me", t: "ما ذنبه المسكين؟ خلّوه." }, { who: kid, t: "ما بنخلّيه إلا تفداه.", choose: [["pay", "هاكم ريال وخلّوه"], ["leave", "أمضي في طريقي"]] }];
const SCENES = {
  uncle: [
    { who: "uncle", t: "يا محمد، هاك خمسة ريالات. اشترِ قميصًا وسروالًا ومركوبًا، وما بقي ردّه لي.", act: "talk" },
    { who: "me", t: "حاضر يا عمّي." },
    { who: "uncle", t: "كلّ ريال بحسابه. لا تلعب في الطريق.", act: "shrug" },
  ],
  snake: pay("kid0", "شوف الثعبان. نحن مسكناه."), mouse: pay("kid1", "الفار ده ما بنفكّه."), fish: pay("kid2", "حوتة كبيرة، طلعت من البحر."),
  leave: [{ who: "narr", t: "مشيتَ خطوتين… وسمعتَ أنينه، فلم يطاوعك قلبك." }],
  snakeOk: [{ who: "narr", t: "أخذوا الريال، وانساب الثعبان بين الحشيش بعد أن رفع رأسه ونظر إليك طويلًا." }],
  mouseOk: [{ who: "narr", t: "جرى الفأر ناجيًا، ثم وقف عند الجُحر ولوّح بذيله." }],
  fishOk: [{ who: "narr", t: "دفعتَ السمكة إلى الماء برفق، فضربت بذيلها وغاصت في النيل." }],
  cap: [
    { who: "seller", t: "ريالان؟ القميص بثلاثة، والمركوب بأربعة. بريالين آخذ لك حلاقة وطاقية.", act: "shrug" },
    { who: "me", t: "هات الطاقية… والله كريم." },
  ],
  scold: [
    { who: "uncle", t: "طاقية؟ أين القميص؟ أين المركوب؟ وأين باقي الريالات؟", act: "shrug" },
    { who: "me", t: "يا عمّي، فديتُ ثعبانًا وفأرًا وسمكة…" },
    { who: "uncle", t: "ثعبان؟! ضيّعتَ مالي على ثعبان! اغرب عن وجهي.", act: "strike" },
    { who: "narr", t: "كان كلامه أوجع من السوط. فخرج محمد يمشي على وجهه، ودموعه تنزل." },
  ],
  hiss: [
    { who: "snakey", t: "فَحّ… فَحّ… يا محمد اليتيم، لا تبكِ." },
    { who: "me", t: "أنت الثعبان الذي فديته!" },
    { who: "snakey", t: "أمّي تريد أن تراك. ستعرض عليك ذهبًا وفضّة، فقل لها: أنا داير الخاتم الفي إيدك. هو خاتم المُنى." },
    { who: "snakey", t: "امشِ خلفي ولا تخف.", fx: "lead" },
  ],
  den: [
    { who: "snakey", t: "دا الولد ال فداني… دا الولد ال فداني… ما تعضّوه يا حُبّاني." },
    { who: "smum", t: "يا من فديتَ ولدي، ما تخاف منّا العضّة. تعال نديك الفضّة، تعال نديك الضهب. ماذا تريد؟", choose: [["gold", "الذهب"], ["silver", "الفضّة"], ["ring", "الخاتم الذي في يدك"]] },
  ],
  denNo: [{ who: "snakey", t: "(يهمس) فَحّ… نسيت؟ الذهب ينفد. قل لها: الخاتم." }],
  denOk: [
    { who: "smum", t: "عرفتَ ما تطلب. هاك الخاتم، واطلب به الخير فقط." },
    { who: "narr", t: "وما إن أخذه حتى رأى الحيّات قومًا يبتسمون، ثم عادت حيّات كما كانت. كانوا أمّةً من الجنّ." },
  ],
  wish: [
    { who: "me", t: "يا خاتم المُنى، جيب لي بيتًا وعيشًا وغنمًا، وعيشةً هنيّة.", fx: "house" },
    { who: "narr", t: "فقام البيت في مكانه، وامتلأ خيرًا. وتزوّج محمد، وفرح به الناس." },
    { who: "bride", t: "أهلًا يا محمد. ما هذا الخاتم الذي يلمع؟", act: "wave" },
    { who: "me", t: "هذا خاتم المُنى، أمانة عندك. احفظيه وما تفرّطي فيه." },
  ],
  hunt: [
    { who: "narr", t: "خرج محمد إلى الصيد… وفي تلك الساعة طرق البابَ رجالُ شيخ الحرامية." },
    { who: "narr", t: "قالوا: يا عروس محمد، جيناك مرسلين من راجلك ومستعجلين، قال: أدّينا الخاتم. وصدّقتهم المسكينة وأعطتهم الخاتم." },
    { who: "narr", t: "فقال شيخ الحرامية: يا خاتم، شيل البيت وال فيه، وختّه في بلدي وراء البحر.", fx: "vanish" },
    { who: "me", t: "البيت! أين البيت؟!" },
  ],
  shore: [
    { who: "me", t: "هناك، وراء البحر… ذلك بيتي! كيف أعبر وكلّ هذا الماء بيننا؟", act: "think" },
    { who: "bigfish", t: "يا محمد اليتيم، فيشان انت فديتني، أنا بقطع بيك البحر.", fx: "fishUp" },
    { who: "mousey", t: "وأنا بمشي معاك، وأفتّش بيت شيخ الحرامية، وأجيب ليك الخاتم.", fx: "mouseUp" },
    { who: "bigfish", t: "اركبا على ظهري، وتمسّكا جيّدًا." },
  ],
  land: [{ who: "mousey", t: "سمعتُ رجاله يقولون: الخاتم في فمه، وينام بعين ويصحو بعين. قُل لي متى أتقدّم." }],
  got: [{ who: "narr", t: "قرص الفأر أنف شيخ الحرامية، فعطس عطسةً هزّت النخل، وسقط الخاتم، وخطفه الفأر وجرى!", fx: "sneeze" }],
  ret: [
    { who: "mousey", t: "هاك الخاتم يا محمد. أنا دخلت جُحرًا وخرجت من جُحر، وما لحقني." },
    { who: "chief", t: "الخاتم! هات الخاتم يا ولد!", act: "strike" },
    { who: "me", t: "يا خاتم المُنى، شيل شيخ الحرامية وختّه في سجن السلطان.", fx: "jail" },
    { who: "me", t: "وجيب لي عروسي وبيتي وكلّ شي شلته… ورجّعنا إلى مكاننا.", fx: "home" },
    { who: "bride", t: "سامحني يا محمد. من اليوم لا أعطي أمانةً قبل أن أسأل.", act: "clap", party: true },
    { who: "narr", t: "ووقف عند الباب ثعبانٌ وفأر، ورفعت سمكةٌ رأسها من النيل. وضحك محمد." },
  ],
};
export const NAMES = { uncle: "العمّ عمر", kid0: "ولد", kid1: "ولد", kid2: "ولد", seller: "البائع", snakey: "الثعبان", smum: "أمّ الثعبان", bride: "العروس", bigfish: "السمكة", mousey: "الفأر", chief: "شيخ الحرامية" };

/* ---------- animals of the tale ---------- */
class Snake {
  constructor(len, rad, color, band) {
    this.n = 26; this.len = len; this.rad = rad; this.root = new THREE.Group(); this.t = Math.random() * 9; this.x = this.z = this.yaw = this.sp = 0; this.up = 0;
    const g = this.geo = new THREE.BufferGeometry(), R = this.R = 9, pos = new Float32Array((this.n + 1) * (R + 1) * 3), col = new Float32Array(pos.length), idx = [], a = new THREE.Color(color), b = new THREE.Color(band), belly = new THREE.Color(0xe8d8a8), c = new THREE.Color();
    for (let i = 0; i <= this.n; i++) for (let j = 0; j <= R; j++) { const k = (i * (R + 1) + j) * 3, s = Math.sin(j / R * Math.PI * 2); c.copy(Math.sin(i * 1.7 + Math.cos(j / R * 6.28) * 1.2) > 0.35 ? b : a); if (s < -0.5) c.copy(belly); c.toArray(col, k); if (i < this.n && j < R) { const p = i * (R + 1) + j; idx.push(p, p + 1, p + R + 1, p + 1, p + R + 2, p + R + 1); } }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, side: THREE.DoubleSide })); m.castShadow = true; m.frustumCulled = false; this.root.add(m);
    this.head = new THREE.Group(); const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color, roughness: 0.45 })); h.scale.set(rad * 1.45, rad * 0.95, rad * 2.1); h.castShadow = true; this.head.add(h);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(rad * 0.26, 10, 8), new THREE.MeshStandardMaterial({ color: 0x120c06, roughness: 0.1 })); e.position.set(s * rad * 1.05, rad * 0.45, rad * 0.9); this.head.add(e); }
    this.tongue = new THREE.Mesh(new THREE.BoxGeometry(rad * 0.18, rad * 0.05, rad * 1.6), new THREE.MeshBasicMaterial({ color: 0xb02a3a })); this.tongue.position.set(0, -rad * 0.2, rad * 2.6); this.head.add(this.tongue); this.root.add(this.head);
    this.update(0);
  }
  // a wave runs down the body while it crawls; the front third lifts when it looks at someone
  update(dt) {
    this.t += dt * (1 + this.sp * 3); const P = this.geo.attributes.position.array, A = this.len * 0.09, pt = (s, o) => { const d = -s * this.len, up = this.up * Math.max(0, 1 - s * 3.2) ** 1.5 * this.len * 0.3; return o.set(Math.sin(s * 11 + this.t * 2.2) * A * Math.min(1, s * 4 + 0.15) * (1 - this.up * Math.max(0, 1 - s * 3)), this.rad + up, d * (1 - this.up * Math.max(0, 0.45 - s) * 1.1)); };
    const a = new THREE.Vector3(), b = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), Bn = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= this.n; i++) {
      const s = i / this.n; pt(s, a); pt(Math.min(1, s + 0.02), b); T.subVectors(a, b).normalize(); if (T.lengthSq() < 0.5) T.set(0, 0, 1); Bn.crossVectors(Y, T).normalize(); N.crossVectors(T, Bn);
      const r = this.rad * (s < 0.08 ? 0.75 + s * 3 : 1) * (1 - Math.pow(s, 3) * 0.92);
      for (let j = 0; j <= this.R; j++) { const w = j / this.R * Math.PI * 2, k = (i * (this.R + 1) + j) * 3, cx = Math.cos(w) * r, sy = Math.sin(w) * r * 0.85; P[k] = a.x + Bn.x * cx + N.x * sy; P[k + 1] = Math.max(0.005, a.y + Bn.y * cx + N.y * sy); P[k + 2] = a.z + Bn.z * cx + N.z * sy; }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); pt(0, a); this.head.position.copy(a); this.head.position.z += this.rad; this.tongue.visible = Math.sin(this.t * 3) > 0.55;
  }
}
function mouseMesh() {
  const g = new THREE.Group(), fur = new THREE.MeshStandardMaterial({ color: 0x8a7258, roughness: 1 }), pink = new THREE.MeshStandardMaterial({ color: 0xd59a88, roughness: 0.8 }), add = (geo, m, x, y, z, s) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (s) o.scale.set(...s); o.castShadow = true; g.add(o); return o; }, sp = new THREE.SphereGeometry(1, 16, 12);
  add(sp, fur, 0, 0.075, -0.02, [0.065, 0.068, 0.11]); add(sp, fur, 0, 0.1, 0.1, [0.045, 0.045, 0.062]); add(sp, pink, 0, 0.095, 0.165, [0.01, 0.01, 0.01]);
  for (const s of [-1, 1]) { add(sp, pink, s * 0.038, 0.148, 0.075, [0.032, 0.034, 0.008]); add(sp, new THREE.MeshStandardMaterial({ color: 0x0a0806, roughness: 0.1 }), s * 0.03, 0.115, 0.138, [0.009, 0.009, 0.009]); for (const z of [-0.07, 0.05]) add(sp, pink, s * 0.045, 0.012, z, [0.014, 0.012, 0.026]); }
  const c = new THREE.CatmullRomCurve3([[0, 0.06, -0.11], [0.03, 0.03, -0.2], [-0.02, 0.03, -0.28], [0.03, 0.06, -0.36]].map(p => new THREE.Vector3(...p))); add(new THREE.TubeGeometry(c, 16, 0.007, 6), pink, 0, 0, 0); return g;
}

export function createTale(ctx) {
  const { scene, G, sfx, lib, Avatar, QS, bump } = ctx, T = { npcs: {}, scenes: SCENES };
  const V3 = p => new THREE.Vector3(p[0], 0, p[1]), st = () => STEPS[G.step]?.id, idx = id => STEPS.findIndex(s => s.id === id);
  const past = id => G.step < 0 || G.step > idx(id) || !st(), done = () => { ctx.applyWorld(); ctx.pushNet(true); }, mark = k => { bump(G.world, k, ctx.pid); done(); };
  const wait = { snake: "ytb", mouse: "ytc", fish: "ytd" };
  T.build = async world => {
    T.world = world; const r = rng(31);
    const at = (o, x, z, ry = 0, y = 0) => { o.position.set(x, ctx.hY(x, z) + y, z); o.rotation.y = ry; scene.add(o); return o; };
    // the snakes' rocks
    [[-2.6, 1.4, 1.6], [-1.4, 3, 1.9], [0.6, 3.6, 2.2], [2.6, 2.4, 1.8], [3.2, 0.4, 1.3], [-3.2, -0.6, 1.1]].forEach(([x, z, s], i) => { const X = YAT.den[0] + x, Z = YAT.den[1] + z; at(boulder(i + 40, s), X, Z, i, s * 0.25); COLLIDERS.push({ x: X, z: Z, r: s * 0.85 }); });
    // the island: the robber chief's house, a shade tree, bushes
    at(house({ w: 5.5, d: 4.2, mat: "plaster", door: ["#5a2a20", "#C9A24B"], seed: 77 }), YAT.chief[0], YAT.chief[1] - 4.6, 0); COLLIDERS.push({ x: YAT.chief[0], z: YAT.chief[1] - 4.6, r: 2.9 });
    at(acacia(91, 1.1), YAT.tree[0], YAT.tree[1]); COLLIDERS.push({ x: YAT.tree[0], z: YAT.tree[1], r: 0.35 });
    for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = 11 + r() * 3.5; at(bush(i + 60, 0.7 + r() * 0.5), ISLE.x + Math.cos(a) * d, ISLE.z + Math.sin(a) * d); }
    // Mohammed's house: hidden until wished for, then here or across the river
    T.house = house({ w: 6, d: 4.6, mat: "plaster", door: ["#1F6D6A", "#F2C14E"], seed: 12, crenel: true }); T.house.visible = false; scene.add(T.house); T.houseCol = { x: 0, z: 0, r: 0.01 }; COLLIDERS.push(T.houseCol);
    T.snake = new Snake(2.3, 0.055, 0x7a6a2e, 0x3f3a1a); T.smum = new Snake(5.2, 0.13, 0xa8842e, 0x4a3512); T.kin = [new Snake(1.8, 0.05, 0x5f6a3a, 0x2f3a1a), new Snake(2.1, 0.055, 0x8a5a36, 0x3a2414)];
    T.mouse = { root: mouseMesh(), x: YAT.mouse[0], z: YAT.mouse[1], yaw: 0, sp: 0, k: 0 }; T.mouse.root.scale.setScalar(1.35);
    T.fish = { root: fishMesh(0x8fb0b4), x: YAT.fish[0], z: YAT.fish[1], yaw: 1.2, y: 0.12 }; T.fish.root.scale.setScalar(3.2);
    for (const s of [T.snake, T.smum, ...T.kin]) scene.add(s.root); scene.add(T.mouse.root, T.fish.root);
    const set = (o, p, yaw = 0) => { o.x = p[0]; o.z = p[1]; o.yaw = yaw; };
    set(T.snake, YAT.snake, 0.4); set(T.smum, [YAT.den[0] + 0.4, YAT.den[1] + 1.2], Math.PI * 1.1); set(T.kin[0], [YAT.den[0] - 1.5, YAT.den[1] + 0.4], 2.5); set(T.kin[1], [YAT.den[0] + 2, YAT.den[1] - 0.2], 4); T.smum.up = 1;
    T.ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 10, 24), new THREE.MeshStandardMaterial({ color: 0xffd76a, metalness: 1, roughness: 0.2, emissive: 0x6a4a10 })); T.ring.visible = false; scene.add(T.ring);
    const spawn = async (key, spec, p, yaw, extra = {}) => { const a = new Avatar(lib, { ...spec }, { shadows: !!QS.shadows }); await a.load(); scene.add(a.root); T.npcs[key] = { key, av: a, x: p[0], z: p[1], yaw, sp: 0, ...extra }; };
    const ring = (c, a, d) => [c[0] + Math.sin(a) * d, c[1] + Math.cos(a) * d];
    await Promise.all([
      spawn("uncle", CAST.uncle, YAT.uncle, -1.6), spawn("seller", CAST.seller, YAT.cap, 2.2),
      spawn("kid0", CAST.boy1, ring(YAT.snake, 0.6, 1.7), 0.6 + Math.PI), spawn("kid0b", CAST.boy1, ring(YAT.snake, -1.5, 1.7), -1.5 + Math.PI),
      spawn("kid1", CAST.boy1, ring(YAT.mouse, 0.4, 1.5), 0.4 + Math.PI), spawn("kid1b", CAST.boy1, ring(YAT.mouse, 2.3, 1.5), 2.3 + Math.PI),
      spawn("kid2", CAST.boy1, ring(YAT.fish, 0.5, 1.9), 0.5 + Math.PI), spawn("kid2b", CAST.boy1, ring(YAT.fish, -0.9, 1.9), -0.9 + Math.PI),
      spawn("bride", CAST.bride, [YAT.home[0] + 1.6, YAT.home[1] - 3.4], Math.PI, { hidden: true }), spawn("chief", CAST.chief, YAT.chief, Math.PI * 0.9),
    ]);
    for (const n of Object.values(T.npcs)) { n.home = [n.x, n.z]; if (!n.key.startsWith("kid") && n.key !== "bride") ctx.colliders.push({ x: n.x, z: n.z, r: 0.4 }); }
  };
  function setHouse(where) { const H = T.house, p = where === "isle" ? YAT.stolen : YAT.home, on = !!where; H.visible = on; H.position.set(p[0], ctx.hY(...p), p[1]); H.rotation.y = where === "isle" ? 0.4 : Math.PI; T.houseCol.x = on ? p[0] : 999; T.houseCol.z = p[1]; T.houseCol.r = on ? 3 : 0.01; const b = T.npcs.bride; b.hidden = where !== "home"; }
  T.fx = fx => {
    if (fx === "lead") T.lead = true;
    if (fx === "house") { setHouse("home"); T.pop = 1; sfx.chime(); ctx.shake?.(0.4); }
    if (fx === "vanish") { setHouse("isle"); sfx.whoosh?.(); ctx.shake?.(0.6); }
    if (fx === "fishUp") { T.fish.x = YAT.shore[0] + 0.5; T.fish.z = zEdge(YAT.shore[0]) - 2.6; T.fish.up = true; sfx.water(); }
    if (fx === "mouseUp") { T.mouse.x = ctx.player.x + 0.8; T.mouse.z = ctx.player.z + 0.5; T.mouse.mode = "near"; }
    if (fx === "sneeze") { sfx.thud?.(0.5); T.npcs.chief.av.emote("shrug"); ctx.shake?.(0.5); }
    if (fx === "jail") { T.npcs.chief.hidden = true; sfx.whoosh?.(); }
    if (fx === "home") { setHouse("home"); const h = YAT.home; ctx.player.place(h[0] - 0.6, h[1] - 5.6, 0); T.mouse.x = h[0] - 2; T.mouse.z = h[1] - 4.2; T.mouse.mode = null; T.snake.x = h[0] - 3.2; T.snake.z = h[1] - 4.4; T.snake.yaw = 2.6; ctx.cine({ from: new THREE.Vector3(h[0] - 4.5, ctx.hY(h[0], h[1]) + 2, h[1] - 9), look: new THREE.Vector3(h[0], ctx.hY(h[0], h[1]) + 1.2, h[1] - 3) }); sfx.zaghrouta?.(); }
  };
  const face2 = (a, b, side = 2.6, back = 3.2) => { const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, y = ctx.hY(mx, mz); ctx.cine({ from: new THREE.Vector3(mx - dz / l * (side + 1.4) - dx / l * 0.6, y + 1.8, mz + dx / l * (side + 1.4) - dz / l * 0.6), look: new THREE.Vector3(mx, y + 1.0, mz) }); };
  const scold = (lines, k) => ctx.say(lines, () => { ctx.cine(null); mark(k); });
  T.interactables = () => {
    const out = [], s = st(), N = T.npcs, P = ctx.player, put = (pos, r, label, act, icon = "talk") => out.push({ pos, r, label, icon, act });
    if (T.riding) return out;
    if (s === "uncle") put(N.uncle, 2.6, "كلّم عمّك", () => { face2(P, N.uncle); scold(SCENES.uncle, "yta"); });
    else if (s === "scold") put(N.uncle, 2.6, "ارجع إلى عمّك", () => { face2(P, N.uncle); scold(SCENES.scold, "ytf"); });
    for (const k of ["snake", "mouse", "fish"]) if (s === k) put(V3(YAT[k]), 3.2, "كلّم الأولاد", () => ctx.say(SCENES[k], ch => {
      const go = () => ctx.say(SCENES[k + "Ok"], () => mark(wait[k])); sfx.pick();
      if (k === "fish") { T.fish.free = 1; sfx.water(); } else if (k === "snake") T.snake.flee = 1; else T.mouse.flee = 1;
      ch === "leave" ? ctx.say(SCENES.leave, go) : go();
    }));
    if (s === "cap") put(N.seller, 2.6, "كلّم البائع", () => scold(SCENES.cap, "yte"));
    if (s === "hiss") put(V3(YAT.cry), 3, "من يناديني؟", () => scold(SCENES.hiss, "ytg"), "eye");
    if (s === "den") put(T.smum, 3.4, "سلّم على أمّ الثعبان", () => {
      face2(P, T.smum, 2.2); const ask = () => ctx.say(SCENES.den, ch => { if (ch !== "ring") return ctx.say(SCENES.denNo, ask); T.ringT = 3; sfx.chime(); ctx.say(SCENES.denOk, () => { ctx.cine(null); mark("yth"); }); }); ask();
    });
    if (s === "wish") put(V3([YAT.home[0], YAT.home[1] - 5]), 3.4, "اطلب من الخاتم", () => { const h = YAT.home, y = ctx.hY(...h); ctx.cine({ from: new THREE.Vector3(h[0] + 5, y + 2.4, h[1] - 12), look: new THREE.Vector3(h[0], y + 1.4, h[1] - 2) }); T.ringT = 4; scold(SCENES.wish, "yti"); }, "hand");
    if (s === "hunt") put(V3(YAT.hunt), 3.6, "اطلب الصيد", () => scold(SCENES.hunt, "ytj"), "hand");
    if (s === "shore") put(V3(YAT.shore), 4, "انظر وراء البحر", () => ctx.say(SCENES.shore, () => { T.riding = { t: 0, a: [YAT.shore[0], zEdge(YAT.shore[0]) - 1.5], b: YAT.land }; sfx.water(); }), "eye");
    if (s === "steal") put(N.chief, 7, T.eye ? "انتظر… عينه مفتوحة" : "أرسل الفأر الآن", () => {
      if (T.eye) { T.mouse.k = Math.max(0, T.mouse.k - 0.5); sfx.thud?.(0.2); ctx.floatText("رآه! رجع الفأر"); ctx.vibrate?.(40); return; }
      if (T.busy) return; T.busy = true; sfx.pick(); setTimeout(() => { T.busy = false; }, 900);
      const n = total(G.world, "ytl") + 1; if (n >= 3) ctx.say(SCENES.got, () => mark("ytl")); else { ctx.floatText(ctx.toAr(n) + " / ٣"); mark("ytl"); }
    }, T.eye ? "eye" : "hand");
    if (s === "return") put(V3(YAT.tree), 2.6, "خذ الخاتم من الفأر", () => { const c = N.chief; c.x = YAT.tree[0] + 2.6; c.z = YAT.tree[1] - 1.4; c.yaw = -1.2; T.ringT = 5; face2(P, c, 2.4); scold(SCENES.ret, "ytm"); }, "hand");
    return out;
  };
  T.goalPos = () => { const s = STEPS[G.step]; if (!s || T.riding) return null; if (s.id === "den") return T.smum; if (s.id === "wish") return V3([YAT.home[0], YAT.home[1] - 5]); return V3(YAT[s.target]); };
  T.gear = () => ({ eggs: 0, bundle: 0, bucket: 0, tool: 0, wood: 0 });
  T.apply = first => {
    const N = T.npcs; if (!N.uncle) return;
    if (past("snake") && !T.snake.flee) T.snake.flee = 1; if (past("mouse") && !T.mouse.flee) T.mouse.flee = 1; if (past("fish") && !T.fish.free) T.fish.free = 1;
    for (const [k, ids] of [["snake", ["kid0", "kid0b"]], ["mouse", ["kid1", "kid1b"]], ["fish", ["kid2", "kid2b"]]]) if (past(k)) for (const i of ids) N[i].leave = true;
    if (first) {
      setHouse(past("return") || (past("wish") && !past("hunt")) ? "home" : past("hunt") ? "isle" : null);
      if (past("return")) N.chief.hidden = true;
      if (past("hunt") && !past("return")) { T.fish.x = YAT.shore[0] + 0.5; T.fish.z = zEdge(YAT.shore[0]) - 2.6; T.fish.up = true; }
      if (past("shore") && !past("return") && Math.hypot(ctx.player.x - ISLE.x, ctx.player.z - ISLE.z) > ISLE.r + 3) ctx.player.place(YAT.land[0], YAT.land[1] - 2, Math.PI);
    }
    if (past("shore") && !past("return")) { T.mouse.mode = "steal"; T.mouse.k = Math.min(3, total(G.world, "ytl")); if (past("steal")) T.mouse.mode = "tree"; }
  };
  const turn = (o, yaw, dt, k = 5) => { let a = yaw - o.yaw; o.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * k)); };
  const go = (o, tx, tz, dt, max, stop = 0.2) => { const dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz), v = d > stop ? Math.min(max, d * 2) : 0; o.sp += (v - o.sp) * (1 - Math.exp(-dt * 5)); if (d > 0.01 && o.sp > 0.02) { const k = Math.min(1, o.sp * dt / d); o.x += dx * k; o.z += dz * k; turn(o, Math.atan2(dx, dz), dt); } return d; };
  T.tick = (dt, P) => {
    T.time = (T.time || 0) + dt; const s = st(), N = T.npcs, t = T.time;
    // people: the boys run home once paid, the others turn to the player
    for (const n of Object.values(N)) {
      if (n.leave && !n.hidden) { if (go(n, n.home[0] + (n.key.endsWith("b") ? 14 : 11), n.home[1] + 16, dt, 2.4) < 1 || Math.hypot(n.x - P.x, n.z - P.z) > 24) n.hidden = true; } else n.sp *= Math.exp(-dt * 6);
      n.av.root.visible = !n.hidden; if (n.hidden) continue;
      const d = Math.hypot(P.x - n.x, P.z - n.z), asleep = n.key === "chief" && s === "steal"; let look = null;
      if (!asleep && d < 5 && !n.leave) { look = new THREE.Vector3(P.x, ctx.hY(P.x, P.z) + 1.2, P.z); if (d < 3.4 && (n.key[0] !== "k" || G.dialog)) turn(n, Math.atan2(P.x - n.x, P.z - n.z), dt, 2.5); }
      n.av.root.position.set(n.x, ctx.hY(n.x, n.z), n.z); n.av.root.rotation.y = n.yaw; n.av.update(dt, asleep ? { sitting: true } : { speed: n.sp, lookAt: look });
    }
    // the chief's eye: open for a while, shut for a while
    if (s === "steal") { const c = t % 4.4; const o = c > 2.4; if (o !== T.eye) { T.eye = o; if (!o) sfx.snore(); } }
    // snakes
    const K = T.snake; let snakeOn = true;
    if (s === "hiss") { if (!K.placed) { K.placed = 1; [K.x, K.z] = YAT.cry; } K.up += (1 - K.up) * dt * 2; turn(K, Math.atan2(P.x - K.x, P.z - K.z), dt); K.sp = 0; }
    else if (s === "den") { const dP = Math.hypot(P.x - K.x, P.z - K.z), to = [YAT.den[0] - 0.8, YAT.den[1] - 1.4]; if (!K.placed) { K.placed = 1; [K.x, K.z] = Math.hypot(P.x - to[0], P.z - to[1]) < 30 ? [P.x + 2, P.z] : YAT.cry; } K.up *= Math.exp(-dt * 3); if (dP < 7) go(K, to[0], to[1], dt, 2.0); else { K.sp *= Math.exp(-dt * 4); turn(K, Math.atan2(P.x - K.x, P.z - K.z), dt); K.up = Math.min(1, K.up + dt * 3); } }
    else if (K.flee && !past("den")) { if (K.flee < 6) { K.flee += dt; go(K, YAT.snake[0] + 9, YAT.snake[1] - 7, dt, 2.4); } else snakeOn = false; }
    else if (past("den")) snakeOn = past("return") || Math.hypot(K.x - YAT.home[0], K.z - YAT.home[1]) < 8;
    else K.up = 0.5 + 0.3 * Math.sin(t);
    for (const q of [K, T.smum, ...T.kin]) { q.root.visible = q === K ? snakeOn : Math.hypot(P.x - q.x, P.z - q.z) < 45; if (!q.root.visible) continue; q.root.position.set(q.x, ctx.hY(q.x, q.z), q.z); q.root.rotation.y = q.yaw; q.update(dt); }
    if (s === "den") turn(T.smum, Math.atan2(P.x - T.smum.x, P.z - T.smum.z), dt, 2);
    // the mouse
    const M = T.mouse; let mv = true;
    if (M.mode === "near") go(M, P.x + 0.8, P.z + 0.5, dt, 3, 0.4);
    else if (M.mode === "steal") { const c = YAT.chief, a = [c[0] - 3.4, c[1] + 4.2], q = M.k / 3; go(M, a[0] + (c[0] - 0.2 - a[0]) * q, a[1] + (c[1] + 0.45 - a[1]) * q, dt, 2.6, 0.05); }
    else if (M.mode === "tree") go(M, YAT.tree[0] + 0.7, YAT.tree[1] + 0.8, dt, 3.4);
    else if (M.flee && !past("return")) { if (M.flee < 5) { M.flee += dt; go(M, YAT.mouse[0] - 6, YAT.mouse[1] + 5, dt, 3.2); } else mv = false; }
    else M.sp *= Math.exp(-dt * 6);
    M.root.visible = mv && !(T.riding); M.root.position.set(M.x, ctx.hY(M.x, M.z) + Math.abs(Math.sin(t * 16)) * Math.min(0.05, M.sp * 0.03), M.z); M.root.rotation.y = M.yaw;
    // the fish: flapping on the sand, back in the water, then the ride across
    const F = T.fish, f = F.root;
    if (T.riding) {
      const R = T.riding; R.t += dt / 9; const u = Math.min(1, R.t), e = u * u * (3 - 2 * u), x = THREE.MathUtils.lerp(R.a[0], R.b[0], e), z = THREE.MathUtils.lerp(R.a[1], R.b[1], e), y = WATER_Y + 0.06 + Math.sin(t * 2.2) * 0.05;
      F.x = x; F.z = z; F.yaw = Math.atan2(R.b[0] - R.a[0], R.b[1] - R.a[1]); f.position.set(x, y, z); f.rotation.set(0, F.yaw, Math.sin(t * 2) * 0.05); f.scale.setScalar(6.5); f.visible = true;
      P.x = x; P.z = z; P.yaw = F.yaw; P.vx = P.vz = 0; P.av.root.position.set(x, y + 0.24 - P.av.height * 0.27, z); P.av.root.rotation.y = F.yaw; P.av.update(dt, { sitting: true });
      ctx.cine({ from: new THREE.Vector3(x + 5.2, y + 2.6, z + 5.5 - e * 2), look: new THREE.Vector3(x, y + 0.7, z - 1) });
      if (u >= 1) { T.riding = null; ctx.cine(null); P.place(YAT.land[0], YAT.land[1] - 2.2, Math.PI); bump(G.world, "ytk", ctx.pid); done(); const c = YAT.chief; T.mouse.x = c[0] - 3.4; T.mouse.z = c[1] + 4.2; ctx.say(SCENES.land); }
    } else {
      if (F.free && !F.up) { F.free += dt; F.z -= dt * 2; F.y = Math.max(WATER_Y - 0.5, F.y - dt * 0.35); f.visible = F.free < 5; } else f.visible = true;
      if (F.up) { f.scale.setScalar(6.5); f.position.set(F.x, WATER_Y + 0.02 + Math.sin(t * 1.6) * 0.06, F.z); f.rotation.set(-0.12, Math.atan2(P.x - F.x, P.z - F.z), 0); }
      else { f.position.set(F.x, F.free ? F.y : ctx.hY(F.x, F.z) + 0.16 + Math.max(0, Math.sin(t * 6)) * 0.12, F.z); f.rotation.set(0, F.yaw + (F.free ? 1.9 : Math.sin(t * 5) * 0.4), F.free ? 0 : 1.35 + Math.sin(t * 9) * 0.25); }
    }
    if (f.userData.tail) f.userData.tail.rotation.y = Math.sin(t * (F.free || F.up ? 6 : 14)) * 0.45;
    // the ring shines above the player's hand when it is used
    if (T.ringT > 0) { T.ringT -= dt; T.ring.visible = true; T.ring.position.set(P.x + Math.sin(P.yaw) * 0.35, ctx.hY(P.x, P.z) + P.av.height * 0.8, P.z + Math.cos(P.yaw) * 0.35); T.ring.rotation.y = t * 3; T.ring.scale.setScalar(1.6); } else T.ring.visible = false;
    if (T.pop) { T.pop = Math.max(0, T.pop - dt * 1.4); const q = 1 - T.pop; T.house.scale.set(1, Math.max(0.02, 1 - Math.pow(1 - q, 3)), 1); } else T.house.scale.y = 1;
  };
  T.speakers = key => T.npcs[key]?.av;
  T.eggs = () => {};
  return T;
}
