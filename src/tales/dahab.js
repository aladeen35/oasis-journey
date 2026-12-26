// الحكاية الثامنة: «أم دهيبون» — retold in our own words from the Sudanese folk tale and softened for children: the
// ghoul wants a servant, not a bride, and nobody is struck. Umm Dahaybun, the pampered girl who never takes off her gold,
// goes with two friends to the sidr tree and the well; they leave her the worst fruit, trick her into dropping her gold
// into the well ("the water gives it back") and run home laughing. A ghoul drinks the well dry, hands back the gold and
// carries her off to his cave to grind his grain. Her brother (the player) hears the girls' confession, reads the clues
// at the dry well, takes the wise old woman's advice, sneaks past the sleeping ghoul, frees her, and sweeps away their
// tracks with a palm frond so the ghoul cannot follow.
import * as THREE from "three";
import { total, count } from "../core/quests.js";
import { WILD, prints } from "../world/wild.js";
import { Ghoul } from "../world/wild.js";
import { acacia } from "../world/nile.js";
import { COLLIDERS, stick, mats } from "../world/world.js";
import { CAST } from "../actors/cast.js";

export const TALE_ID = "dahab";
export const TALE_TITLE = "الحكاية الثامنة · أم دهيبون";
export const CHAPTER = "الخلاء والجبل";
const V3 = (x, z) => new THREE.Vector3(x, 0, z);
const MUM = V3(3.2, 41.5), GIRLS = [V3(-2.6, 44.2), V3(-0.6, 45.6)], WISE = V3(-6.0, 39.6), SIDR = V3(20, 23), FROND = V3(6.5, 38.5);
const CLUES = [{ id: "o0", p: V3(17.6, 22.2), text: "صرّة بنت صغيرة فارغة، عليها خرزٌ أحمر… صرّة ذهب أم دهيبون!" }, { id: "o1", p: V3(12.2, 17.2), text: "آثار أقدامٍ ضخمة بمخالب، تخرج من عند البئر وتمشي نحو الجبل، وبجانبها أثر قدمٍ صغيرة تُجرّ جرًّا." }, { id: "o2", p: V3(14, 19.5), text: "البئر ناشفة تمامًا! من يقدر أن يشرب بئرًا كاملة؟ لا أحد… إلا غول." }];
const GHOUL_BED = V3(3.6, -26.4), TIED = V3(WILD.post.x, WILD.post.z), SWEEP = [V3(1.6, -18), V3(-1.4, -6), V3(0.8, 8)];
const S = (id, title, hint, target, done, extra = {}) => ({ id, title, hint, target, done, ...extra });
export const STEPS = [
  S("mother", "كلّم أمّك", "أمّك عند باب البيت في القرية", "mother", w => total(w, "ummum") >= 1),
  S("girls", "اسأل صاحبتيها", "البنتان عند نار القرية", "girls", w => count(w, "i") >= 2, { goal: 2, have: w => count(w, "i") }),
  S("well", "تفحّص البئر وشجرة السدر", "البئر جنوب القرية، والسدرة بجانبها", "well", w => count(w, "o") >= 3, { goal: 3, have: w => count(w, "o") }),
  S("wise", "استشر الحبّوبة الحكيمة", "الحبّوبة الحكيمة عند كوخها غرب النار", "wise", w => total(w, "umwise") >= 1),
  S("frond", "خذ جريدة نخل", "جريدة نخل يابسة عند طرف القرية الشرقي", "frond", w => count(w, "u") >= 1 || total(w, "umsnk") >= 1),
  S("sneak", "تسلّل إلى كهف الغول", "الغول نائم عند فم الكهف. اضغط «تسلّل» واقترب بهدوء", "cave", w => total(w, "umsnk") >= 1),
  S("free", "فُكّ أختك", "أم دهيبون مربوطة عند العمود داخل فم الكهف", "cave", w => total(w, "umfree") >= 1),
  S("sweep", "امسحا آثاركما في الطريق", "امسح الأثر بالجريدة عند كل علامة في الطريق إلى القرية", "sweep", w => count(w, "m") >= 3, { goal: 3, have: w => count(w, "m") }),
  S("home", "أرجع أختك إلى أمّك", "أمّك تنتظر عند البيت", "mother", w => total(w, "umhome") >= 1),
];
export const INTRO = [
  { who: "grandma", t: "حجيتكم ما بجيتكم…", reply: "خيرًا جانا وجاكم" },
  { who: "grandma", t: "كان في قريةٍ طرف الخلاء بنتٌ مدلّلة، أصغر إخوتها، لا تخلع ذهبها أبدًا، حتى سمّوها «أم دهيبون»." },
  { who: "grandma", t: "وخرجت يومًا مع صاحبتين إلى شجرة السدر والبئر، فأكلتا النبق الحلو وتركتا لها الدودي، ثم قالتا: ارمي ذهبك في البئر، الموية بترجّعه!" },
  { who: "grandma", t: "فرمته… وجرت الصاحبتان إلى القرية تضحكان. ونزل الليل، ولم ترجع أم دهيبون." },
  { who: "grandma", t: "وأنتم الليلة أخوها الكبير. تعالوا ندخل الحكاية." },
];
export function outro() {
  return [
    { who: "grandma", t: "ورجعت أم دهيبون إلى أمّها، وبحث الغول عن أثرها فلم يجد شيئًا، فرجع إلى جبله يجرّ رجليه." },
    { who: "grandma", t: "ومن يومها صارت أم دهيبون تحفظ ما عندها، ولا تصدّق كل كلامٍ حلو، واعتذرت صاحبتاها." },
    { who: "grandma", t: "والحكمة يا أحبابي: لا تفرّطوا فيما تملكون لأجل ضحكة، واختاروا أصحابكم كما تختارون الطريق." },
    { who: "grandma", t: "وانتهت الحُجوة… وانحترت وانبترت في جُحر الصغيّر فينا!", act: "clap" },
  ];
}
const SCENES = {
  mother: [
    { who: "dmum", t: "يا ولدي! أختك أم دهيبون خرجت مع صاحبتيها إلى البئر، ورجعتا من غيرها، تضحكان ثم سكتتا!", act: "shrug" },
    { who: "dmum", t: "اسألهما عند النار… قلبي يقول إن في الأمر حيلة.", act: "think" },
  ],
  girl0: [{ who: "dgirl0", t: "(تخفض رأسها) طلّعناها السدرة، وأخذنا النبق الحلو وتركنا لها الدودي… كانت تتعالى علينا بذهبها." }],
  girl1: [
    { who: "dgirl1", t: "وعند البئر قلنا لها: ارمي ذهبك، الموية بترجّعه. فرمته، وجرينا وتركناها تبكي.", act: "shrug" },
    { who: "dgirl1", t: "سمعنا وراءنا ريحًا تصفر: الهبوب الأصفر، ثم الأحمر، ثم الأسود… وخفنا فلم نلتفت. سامحنا." },
  ],
  clues: [{ who: "narr", t: "فهمتَ ما جرى: جاء غول، فشرب البئر حتى نشفت، وأعطاها ذهبها… ثم أخذها إلى كهفه في الجبل لتطحن له العيش وتخدمه." }],
  wise: [
    { who: "wise", t: "الغول يا ولدي ينام عند الضحى نومًا ثقيلًا، وعيناه مفتوحتان. لا تخف من عينيه." },
    { who: "wise", t: "امشِ إليه منحنيًا خفيفًا، ولا تمشِ أمامه منتصبًا، فإن سمع خطواتك صحا.", act: "think" },
    { who: "wise", t: "وخذ جريدة نخل يابسة: إذا رجعتما فامسحا أثركما بها في الطريق. الغول يتبع الأثر بأنفه، فإن لم يجد أثرًا ضلّ." },
  ],
  stir: [{ who: "narr", t: "تقلّب الغول ونخر… ابتعد بسرعة، وارجع منحنيًا بهدوء!" }],
  reached: [{ who: "narr", t: "وصلتَ فم الكهف، والغول يشخر بجانبك وعيناه مفتوحتان… وهناك عند العمود: أم دهيبون!" }],
  free: [
    { who: "dahab", t: "(تهمس) أخوي! جئتَ؟ رجّع لي ذهبي وجعلني أطحن له العيش من الصباح…", act: "cheer" },
    { who: "me", t: "(تهمس) هسّ… امشي ورائي منحنية، وأنا أمسح أثرنا." },
  ],
  wake: [
    { who: "ghoul", t: "هوووم… شمّ شمّ… أين ذهبت الخادمة؟! أين أثرها؟", act: "roar" },
    { who: "narr", t: "ودار الغول يشمّ الأرض، فلم يجد أثرًا ولا ريحة… فرجع إلى كهفه يجرّ رجليه وينام من جديد." },
  ],
  home: [
    { who: "dmum", t: "يا بنتي! يا أم دهيبون!", act: "cheer" },
    { who: "dahab", t: "يا أمّي… الذهب لا يساوي ضحكة صاحبةٍ كاذبة. من اليوم أحفظ ما عندي، ولا أصدّق كل كلامٍ حلو." },
    { who: "dgirl1", t: "سامحينا يا أم دهيبون… والله ما عدنا." },
    { who: "dmum", t: "الحمد لله على السلامة! اليوم فرح، هاتوا البليلة والدلوكة!", party: true },
  ],
};
export const NAMES = { dmum: "الأم", dgirl0: "زهرة", dgirl1: "سميّة", wise: "الحبّوبة الحكيمة", ghoul: "الغول" };

export function createTale(ctx) {
  const { scene, G, sfx, lib, Avatar, QS, addItem, items, floatText, bump, toAr } = ctx;
  const T = { npcs: {}, scenes: SCENES, sneaking: false };
  const st = () => STEPS[G.step]?.id;
  const done = () => { ctx.applyWorld(); ctx.pushNet(true); };

  T.build = async world => {
    T.world = world;
    // the second tale's clues and footprints belong to that tale: hide them here
    for (const c of world.clues || []) c.obj.visible = false;
    for (const g of world.trail || []) g.visible = false;
    const put = (o, p, y = 0) => { o.position.set(p.x, ctx.hY(p.x, p.z) + y, p.z); scene.add(o); return o; };
    // the sidr tree by the well, its nabag fruit on the ground
    put(acacia(141, { s: 1.3 }), SIDR); COLLIDERS.push({ x: SIDR.x, z: SIDR.z, r: 0.45 });
    const nb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 6, 4), new THREE.MeshStandardMaterial({ color: 0xc8742a, roughness: 0.7 }), 24), m4 = new THREE.Matrix4();
    for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 0.6 + (i % 5) * 0.45; m4.makeTranslation(SIDR.x + Math.cos(a) * r, ctx.hY(SIDR.x, SIDR.z) + 0.03, SIDR.z + Math.sin(a) * r); nb.setMatrixAt(i, m4); } scene.add(nb);
    // clues: the empty pouch, the clawed prints, the dry well (the well itself is the third)
    const pouch = new THREE.Group(); const pm = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8a2f2a, roughness: 0.9 })); pm.scale.y = 0.6; pm.position.y = 0.05; pouch.add(pm);
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), new THREE.MeshStandardMaterial({ color: 0xd9302a })); b.position.set(0.12 + i * 0.04, 0.02, (i % 2) * 0.03); pouch.add(b); }
    addItem("o0", "o", put(pouch, CLUES[0].p)); const pr = prints(true); pr.rotation.y = -2.4; addItem("o1", "o", put(pr, CLUES[1].p, 0.01)); const wellMark = new THREE.Object3D(); addItem("o2", "o", put(wellMark, CLUES[2].p));
    // the dry palm frond
    const fr = new THREE.Group(); fr.add(stick(new THREE.Vector3(-0.9, 0.04, 0), new THREE.Vector3(0.9, 0.04, 0.1), 0.03, mats().wood));
    for (let i = 0; i < 14; i++) { const x = -0.6 + i * 0.1; fr.add(stick(new THREE.Vector3(x, 0.04, 0.02), new THREE.Vector3(x + 0.1, 0.03, 0.4 - (i % 2) * 0.8), 0.008, mats().straw)); }
    addItem("u0", "u", put(fr, FROND));
    // the sweep marks on the way home: little piles of the ghoul's and the children's prints
    SWEEP.forEach((p, i) => { const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const q = prints(k === 0); q.position.set((k - 1) * 0.6, 0, k * 0.4); q.rotation.y = 0.3 * k; g.add(q); } addItem("m" + (i + 1), "m", put(g, p, 0.01)); });
    // the ghoul asleep at the cave mouth
    T.ghoul = new Ghoul({ kid: !!ctx.settings?.kid }); put(T.ghoul.root, GHOUL_BED); T.ghoul.root.rotation.y = -1.1; T.g = { x: GHOUL_BED.x, z: GHOUL_BED.z, yaw: -1.1, sp: 0, state: "sleep", path: [] };
    ctx.colliders.push(T.g.col = { x: GHOUL_BED.x, z: GHOUL_BED.z, r: 1.0 });
    const spawn = async (key, spec, p, yaw, extra = {}) => { const a = new Avatar(lib, { ...spec }, { shadows: !!QS.shadows }); await a.load(); scene.add(a.root); const n = { key, av: a, x: p.x, z: p.z, yaw, sp: 0, follow: -1, home: p.clone(), ...extra }; T.npcs[key] = n; place(n); return n; };
    await Promise.all([
      spawn("dmum", CAST.dmum, MUM, 2.8), spawn("dgirl0", CAST.dgirl0, GIRLS[0], 2.2), spawn("dgirl1", CAST.dgirl1, GIRLS[1], 2.9),
      spawn("wise", CAST.wise, WISE, 1.0), spawn("dahab", CAST.dahab, TIED, Math.PI * 0.1),
    ]);
    for (const k of ["dmum", "dgirl0", "dgirl1", "wise"]) { const n = T.npcs[k]; ctx.colliders.push(n.col = { x: n.x, z: n.z, r: 0.35 }); }
    T.npcs.dahab.av.setPose?.("crouch");
  };
  function place(n) { n.av.root.position.set(n.x, ctx.hY(n.x, n.z), n.z); n.av.root.rotation.y = n.yaw; }
  function turnTo(o, yaw, dt, k = 5) { let a = yaw - o.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); o.yaw += a * (1 - Math.exp(-dt * k)); }
  function walkTo(n, tx, tz, dt, max = 1.4, stop = 0.15, r = 0.3) {
    const dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz), want = d > stop ? Math.min(max, d * 1.2) : 0;
    n.sp += (want - n.sp) * (1 - Math.exp(-dt * 4));
    if (n.sp > 0.02 && d > 1e-3) { const ox = n.x, oz = n.z; [n.x, n.z] = ctx.collide(ox, oz, ox + dx / d * n.sp * dt, oz + dz / d * n.sp * dt, r); turnTo(n, Math.atan2(dx, dz), dt, 5); if (dt > 0) n.sp = Math.min(n.sp, Math.hypot(n.x - ox, n.z - oz) / dt + 0.01); }
    return d;
  }
  function stepNpc(n, dt, P) {
    if (n.follow >= 0) {
      const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), tx = P.x - fx * 1.6 + fz * 0.6, tz = P.z - fz * 1.6 - fx * 0.6, far = Math.hypot(tx - n.x, tz - n.z);
      n.stuckT = far > 5 && n.sp < 0.9 ? (n.stuckT || 0) + dt : 0; if (far > 16 || n.stuckT > 1.2) { [n.x, n.z] = ctx.collide(tx, tz, tx - fx * 1.5, tz - fz * 1.5, 0.3); n.stuckT = 0; n.sp = 0; }
      walkTo(n, tx, tz, dt, far > 4 ? 3.2 : Math.max(T.sneaking ? 0.9 : 1.3, P.sp * 1.05), 0.5); n.av.sneak = T.sneaking;
    } else if (n.goto) { if (walkTo(n, n.goto.x, n.goto.z, dt, 1.3, 0.2) < 0.25) { n.goto = null; n.then?.(); n.then = null; } }
    else n.sp += (0 - n.sp) * (1 - Math.exp(-dt * 5));
    let lookAt = null; const dp = Math.hypot(P.x - n.x, P.z - n.z);
    if (dp < 6 && n.sp < 0.3) { lookAt = new THREE.Vector3(P.x, ctx.hY(P.x, P.z) + 1.2, P.z); if (n.follow < 0 && !n.goto && dp < 3.2 && n.key !== "dahab") turnTo(n, Math.atan2(P.x - n.x, P.z - n.z), dt, 2); }
    if (n.col) { n.col.x = n.x; n.col.z = n.z; }
    place(n); n.av.update(dt, { speed: n.sp, lookAt });
  }
  /* ---------- sneaking past the sleeping ghoul ---------- */
  function setSneak(on) { T.sneaking = on; ctx.player.speedK = on ? 0.45 : 1; ctx.me.sneak = on; ctx.hud.sneak(on); }
  T.toggleSneak = () => { if (!["sneak", "free", "sweep"].includes(st()) && !T.sneaking) return; setSneak(!T.sneaking); sfx.ui(); };
  function stepGhoul(dt, P) {
    const g = T.g, Gh = T.ghoul;
    if (g.path.length) {
      const p = g.path[0], dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz); g.sp += (1.5 - g.sp) * (1 - Math.exp(-dt * 3));
      if (d < 0.3) { g.path.shift(); if (!g.path.length) { g.state = "sleep"; g.yaw = -1.1; g.sp = 0; } } else { const s = Math.min(d, g.sp * dt); g.x += dx / d * s; g.z += dz / d * s; turnTo(g, Math.atan2(dx, dz), dt, 5); }
    }
    // listening in his sleep: a player walking upright near him makes him stir; crouched, you are as quiet as the wind
    const d = Math.hypot(P.x - g.x, P.z - g.z), s = st();
    if (g.state === "sleep" && ["sneak", "free"].includes(s) && !G.dialog) {
      // how fast the player is really moving (metres per second, smoothed), whatever moved them
      const mv = T.lastP ? Math.hypot(P.x - T.lastP.x, P.z - T.lastP.z) / Math.max(dt, 1e-3) : 0; T.lastP = { x: P.x, z: P.z };
      T.pv = (T.pv || 0) + (Math.min(mv, 6) - (T.pv || 0)) * Math.min(1, dt * 3);
      const loud = !T.sneaking && T.pv > 0.3 && d < 7.5;
      T.stir = Math.max(0, (T.stir || 0) + (loud ? dt * 1.4 : -dt * 0.5));
      if (T.stir > 1) { T.stir = 0; sfx.roar?.(0.4); ctx.shake(0.25); ctx.vibrate(80); ctx.player.place(0, -12, Math.PI); if (T.npcs.dahab.follow >= 0) { T.npcs.dahab.x = 1; T.npcs.dahab.z = -11; } ctx.say(SCENES.stir); }
      T.snoreT = (T.snoreT || 0) - dt; if (T.snoreT <= 0) { T.snoreT = 2.6; if (d < 22) sfx.snore?.(Math.max(0.15, 1 - d / 22)); }
    }
    if (s === "sneak" && !G.dialog && Math.hypot(P.x - TIED.x, P.z - TIED.z) < 2.6) { bump(G.world, "umsnk", ctx.pid); done(); ctx.say(SCENES.reached); }
    g.col.x = g.x; g.col.z = g.z;
    Gh.root.position.set(g.x, ctx.hY(g.x, g.z), g.z); Gh.root.rotation.y = g.yaw; Gh.update(dt, g.path.length ? "walk" : g.state === "roar" ? "roar" : "sleep", 0.5, g.sp);
  }
  T.fx = () => {};

  T.interactables = () => {
    const out = [], s = st(), N = T.npcs, P = ctx.player;
    const talkTo = (key, label, act, r = 2.4) => { const n = N[key]; if (n) out.push({ pos: V3(n.x, n.z), r, label, icon: "talk", act }); };
    if (s === "mother") talkTo("dmum", "تحدّث مع أمّك", () => ctx.say(SCENES.mother, () => { bump(G.world, "ummum", ctx.pid); done(); }));
    else if (s !== "home") talkTo("dmum", "تحدّث", () => ctx.say([{ who: "dmum", t: "ربّنا يحفظكما يا ولدي. ارجعا قبل الليل." }]));
    if (s === "girls") ["dgirl0", "dgirl1"].forEach((k, i) => { if (G.world.got["i" + i]) return; talkTo(k, "اسأل " + NAMES[k], () => ctx.say(SCENES["girl" + i], () => { G.world.got["i" + i] = 1; floatText(toAr(count(G.world, "i")) + " / ٢"); done(); })); });
    if (s === "well") for (const c of CLUES) if (!G.world.got[c.id]) out.push({ pos: c.p, r: c.id === "o2" ? 2.4 : 1.5, label: c.id === "o2" ? "انظر في البئر" : "تفحّص", icon: "eye", act: () => { ctx.crouch(0.9); P.face = c.p; setTimeout(() => { G.world.got[c.id] = 1; const n = count(G.world, "o"); done(); ctx.say([{ who: "narr", t: c.text }], () => { if (n >= 3) ctx.say(SCENES.clues); }); }, 600); } });
    if (s === "wise") talkTo("wise", "استشر الحبّوبة الحكيمة", () => ctx.say(SCENES.wise, () => { bump(G.world, "umwise", ctx.pid); done(); }));
    if (s === "frond" && !G.world.got.u0) out.push({ pos: FROND, r: 1.8, label: "خذ جريدة النخل", icon: "hand", act: () => { ctx.crouch(0.8); P.face = FROND; setTimeout(() => { G.world.got.u0 = 1; sfx.wood?.(); G.inv.frond = 1; ctx.updateInv(); done(); }, 500); } });
    if (s === "free") out.push({ pos: TIED, r: 2.4, label: "فُكّ الحبل", icon: "hand", act: () => { ctx.crouch(1.4); P.face = TIED; P.doWork(1.2); setTimeout(() => { const D = N.dahab; D.av.setPose?.(null); D.follow = 0; sfx.cloth(); ctx.say(SCENES.free, () => { bump(G.world, "umfree", ctx.pid); done(); }); }, 1200); } });
    if (s === "sweep") for (let i = 1; i <= 3; i++) { if (G.world.got["m" + i]) continue; const it = items.find(x => x.id === "m" + i); out.push({ pos: it.pos, r: 2.2, label: "امسح الأثر بالجريدة", icon: "hand", act: () => { ctx.workAt(it.pos, 1.0); sfx.cloth(); setTimeout(() => { G.world.got["m" + i] = 1; const n = count(G.world, "m"); floatText(n >= 3 ? "لا أثر خلفكما!" : "مسحتَ الأثر " + toAr(n) + " / ٣"); done(); if (n >= 3) ghoulWakes(); }, 800); } }); }
    if (s === "home") talkTo("dmum", "أرجع أم دهيبون", () => { const M = N.dmum, D = N.dahab; D.follow = -1; D.goto = V3(M.x - 1.1, M.z - 0.8); N.dgirl1.goto = V3(M.x - 2.6, M.z - 2.0); ctx.cine({ from: new THREE.Vector3(M.x - 3.8, ctx.hY(M.x, M.z) + 1.8, M.z - 3.6), look: new THREE.Vector3(M.x - 0.6, ctx.hY(M.x, M.z) + 1.1, M.z) }); ctx.say(SCENES.home, () => { ctx.cine(null); bump(G.world, "umhome", ctx.pid); T.party = 7; done(); }); }, 3);
    return out;
  };
  // the ghoul wakes, sniffs about the cave mouth, finds no trail and goes back to sleep
  function ghoulWakes() {
    if (T.sneaking) setSneak(false);
    const g = T.g; g.state = "roar"; sfx.roar?.(0.7); ctx.shake(0.2);
    g.path = [V3(1, -20), V3(-3, -17), V3(2, -15), GHOUL_BED.clone()];
    ctx.say(SCENES.wake);
  }
  T.goalPos = () => {
    const s = st(), N = T.npcs; if (!s) return null;
    if (s === "mother" || s === "home") return N.dmum;
    if (s === "girls") { const i = [0, 1].find(i => !G.world.got["i" + i]); return i === undefined ? null : N["dgirl" + i]; }
    if (s === "well") { const c = CLUES.find(c => !G.world.got[c.id]); return c ? c.p : null; }
    if (s === "wise") return N.wise;
    if (s === "frond") return FROND;
    if (s === "sneak" || s === "free") return TIED;
    if (s === "sweep") { const i = [1, 2, 3].find(i => !G.world.got["m" + i]); return i ? SWEEP[i - 1] : null; }
    return null;
  };
  T.gear = () => ({ eggs: 0, bundle: 0, bucket: 0, tool: 0, wood: 0 });
  T.apply = first => {
    const w = G.world, s = st(), N = T.npcs; if (!N.dmum) return;
    const idx = STEPS.findIndex(x => x.id === s), past = id => idx < 0 || idx > STEPS.findIndex(x => x.id === id);
    for (const it of items) {
      if (it.kind === "o") it.ring.visible = s === "well" && !w.got[it.id];
      if (it.kind === "u") { it.obj.visible = !w.got[it.id]; it.ring.visible = s === "frond" && !w.got[it.id]; }
      if (it.kind === "m") { it.obj.visible = !w.got[it.id] && past("free"); it.ring.visible = s === "sweep" && !w.got[it.id]; }
    }
    ctx.hud.sneakBtn(["sneak", "free", "sweep"].includes(s));
    if (!["sneak", "free", "sweep"].includes(s) && T.sneaking) setSneak(false);
    if (first) {
      if (past("frond")) G.inv.frond = 1;
      if (past("free") && !past("sweep")) { N.dahab.av.setPose?.(null); N.dahab.follow = 0; N.dahab.x = ctx.player.x; N.dahab.z = ctx.player.z + 1; }
      if (past("sweep")) { N.dahab.av.setPose?.(null); N.dahab.x = MUM.x - 1.1; N.dahab.z = MUM.z - 0.8; if (s === "home") { N.dahab.follow = 0; N.dahab.x = ctx.player.x; N.dahab.z = ctx.player.z + 1; } }
    }
    if (past("home")) G.inv.frond = 0;
  };
  T.tick = (dt, P) => {
    for (const n of Object.values(T.npcs)) stepNpc(n, dt, P);
    stepGhoul(dt, P);
    if (T.party > 0) { const was = T.party; T.party -= dt; if (Math.floor(was) !== Math.floor(T.party)) { sfx.zaghrouta?.(); sfx.drums?.(); for (const n of Object.values(T.npcs)) n.av.emote(Math.random() < 0.5 ? "clap" : "cheer"); } }
  };
  const proxy = new THREE.Object3D();
  T.speakers = key => { if (key === "ghoul") { proxy.position.set(T.g.x, ctx.hY(T.g.x, T.g.z), T.g.z); return { root: proxy, height: 2.7 }; } return T.npcs[key]?.av; };
  T.eggs = () => {};
  return T;
}
