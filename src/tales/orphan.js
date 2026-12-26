// الحكاية الرابعة: «محمد اليتيم» — retold in our own words from the Sudanese folk tales of the kind orphan.
// Mohammed, raised by his grandmother, herds the stingy merchant Hamdan's sheep. On the way he waters a thirsty dog,
// puts a fallen dove chick back in its nest, pulls a thorn from a lame donkey's hoof and frees a gazelle fawn from a
// hunter's net. The fawn's white mother gives him a ring that lets him understand the animals, and when a whirlwind
// scatters the flock and the merchant sets him impossible tasks, every creature he helped comes back to help him.
import * as THREE from "three";
import { total, count } from "../core/quests.js";
import { SAV, Sheep, Gazelle, Dog, Ants } from "../world/savanna.js";
import { Bird } from "../world/doves.js";
import { Mount, packs } from "../actors/animals.js";
import { CAST } from "../actors/cast.js";

export const TALE_ID = "orphan";
export const TALE_TITLE = "الحكاية الرابعة · محمد اليتيم";
export const CHAPTER = "المرعى";
export const GOALS = { knots: 3, lost: 3, jars: 3 };
const S = (id, title, hint, target, done, extra = {}) => ({ id, title, hint, target, done, ...extra });
export const STEPS = [
  S("habooba", "كلّم حبّوبتك آمنة", "الحبّوبة جالسة عند كوخكم في طرف القرية", "habooba", w => total(w, "ygran") >= 1),
  S("merchant", "اذهب إلى التاجر حمدان", "بيت التاجر الكبير ذو الباب البنّي غرب الساحة", "merchant", w => total(w, "ymer") >= 1),
  S("dog", "اسقِ الكلب العطشان", "اسحب دلوًا من البئر، ثم اسقِ الكلب الملقى بجانبها", "dog", w => total(w, "ydog") >= 1),
  S("herd", "سُق الغنم إلى المرعى", "افتح الزريبة، ثم امشِ بالغنم السبع إلى المرعى شمال القرية", "pasture", w => total(w, "yherd") >= 1),
  S("chick", "أعد فرخ القُمري إلى عشّه", "فرخٌ صغير وقع تحت شجرة الطلح، والعش في أعلاها", "chick", w => total(w, "ychick") >= 1),
  S("donkey", "ساعد الحمار الأعرج", "حمارٌ يعرج شرق المرعى، في حافره شوكة", "donkey", w => total(w, "ydonk") >= 1),
  S("fawn", "حرّر الغزال الصغير من الشَّرَك", "غزالٌ صغير عالق في شبكة صيّاد شمال المرعى. فُكّ العُقد الثلاث", "net", w => count(w, "n") >= GOALS.knots, { goal: GOALS.knots, have: w => count(w, "n") }),
  S("ring", "كلّم الغزالة البيضاء", "أمّ الغزال جاءت تشكرك", "gazelle", w => total(w, "yring") >= 1),
  S("lost", "ابحث عن الخراف الضائعة", "الزوبعة فرّقت ثلاثة خراف. القُمري يحوم فوق كل خروف ضائع", "lost", w => count(w, "u") >= GOALS.lost, { goal: GOALS.lost, have: w => count(w, "u") }),
  S("pen", "أرجع الغنم إلى الزريبة", "امشِ بالغنم السبع إلى زريبة التاجر قبل المغيب", "pen", w => total(w, "ypen") >= 1),
  S("count", "كلّم التاجر حمدان", "التاجر ينتظر عند بيته ليعدّ غنمه", "merchant", w => total(w, "ycount") >= 1),
  S("sesame", "افرز السمسم من الرمل", "لن تقدر وحدك… اطلب العون من بيت النمل في فناء التاجر", "anthill", w => total(w, "yses") >= 1),
  S("jars", "املأ أزيار التاجر الثلاثة", "املأ القِرَب من البئر، والحمار يحملها، ثم صُبّ في كل زير", "jars", w => count(w, "j") >= GOALS.jars, { goal: GOALS.jars, have: w => count(w, "j") }),
  S("reward", "كلّم التاجر حمدان", "التاجر رأى كل شيء بعينيه", "merchant", w => total(w, "yrew") >= 1),
  S("home", "عُد إلى حبّوبتك", "الحبّوبة تنتظرك عند الكوخ", "habooba", w => total(w, "yhome") >= 1),
];
export const INTRO = [
  { who: "grandma", t: "حجيتكم ما بجيتكم…", reply: "خيرًا جانا وجاكم" },
  { who: "grandma", t: "كان في قريةٍ بين أشجار الطلح ولدٌ اسمه محمد، مات أبوه وأمّه وهو صغير، فربّته حبّوبته آمنة." },
  { who: "grandma", t: "وكان محمد فقيرًا، لكن قلبه واسع: لا يرى عطشانًا إلا سقاه، ولا مكسورًا إلا جبره، إنسانًا كان أو حيوانًا." },
  { who: "grandma", t: "وكان في القرية تاجرٌ غنيّ بخيل اسمه حمدان، يبحث عن راعٍ لغنمه." },
  { who: "grandma", t: "وأنتم الليلة محمد اليتيم. تعالوا ندخل الحكاية." },
];
export function outro() {
  return [
    { who: "grandma", t: "ورجع محمد إلى حبّوبته بأجرته، ومعه نعجةٌ وحملها، فصار له قطيعٌ صغير يكبر سنةً بعد سنة." },
    { who: "grandma", t: "وتعلّم التاجر حمدان أن البخل لا يزيد المال، وأن الرحمة بركة." },
    { who: "grandma", t: "والحكمة يا أحبابي: من رحم الضعيف رُحم، ومن صنع معروفًا لقيه ولو بعد حين… ولو عند النمل والطير." },
    { who: "grandma", t: "وانتهت الحُجوة… وانحترت وانبترت في جُحر الصغيّر فينا!", act: "clap" },
  ];
}
const SCENES = {
  habooba: [
    { who: "habooba", t: "يا محمد يا ولدي، كبرتَ وصار كتفك يحمل." },
    { who: "habooba", t: "التاجر حمدان يطلب راعيًا لغنمه. اذهب إليه في بيته الكبير غرب الساحة، واعمل بأمانة." },
    { who: "habooba", t: "وتذكّر يا ولدي: ارحم الصغير والضعيف، إنسانًا كان أو حيوانًا. الرحمة لا تضيع.", act: "think" },
  ],
  merchant: [
    { who: "merchant", t: "أنت محمد ولد آمنة؟ طيّب… الغنم سبعٌ في الزريبة. ترعاها في المرعى شمال القرية وترجعها قبل المغيب." },
    { who: "merchant", t: "أجرتك كيلة ذرة آخر الشهر. وإن ضاع منها خروفٌ واحد… فلا أجرة لك!", act: "think" },
    { who: "merchant", t: "وذاك الكلب الملقى عند البئر لا تضيّع عليه الماء. الماء غالٍ!", act: "shrug" },
    { who: "me", t: "حاضر يا عمّ حمدان." },
  ],
  dogDrinks: [{ who: "narr", t: "شرب الكلب حتى ارتوى، ثم قام يهزّ ذيله، ومشى وراءك كأنه يقول: أنا معك." }],
  chick: [{ who: "narr", t: "ورفرفت أمّ الفرخ حول العش، وغنّت للفرخ: قُو قُو قُو… وكأنها تشكرك." }],
  donkey: [{ who: "narr", t: "خرجت الشوكة، فنهق الحمار نهقةً طويلة، ومشى على حافره سليمًا نحو القرية." }],
  fawn: [{ who: "narr", t: "انحلّت العقدة الأخيرة، فقفز الغزال الصغير نحو أمّه… غزالةٌ بيضاء كالقطن، تمشي نحوك." }],
  ring: [
    { who: "gazelle", t: "يا محمد، حرّرتَ ولدي من الشَّرَك، ولم تطمع فيه ولا في جلده." },
    { who: "gazelle", t: "خذ هذا الخاتم. من لبسه فهم كلام الحيوان والطير، وفهمه الحيوان والطير." },
    { who: "narr", t: "ولبس محمد الخاتم، فصار يسمع الدنيا كلّها تتكلّم: الطير في الشجر، والنمل في الأرض." },
    { who: "gazelle", t: "ما صنعتَ من معروف سيرجع إليك. اذهب بسلام.", fx: "gazellesGo" },
  ],
  whirl: [
    { who: "narr", t: "وفجأة هبّت زوبعةٌ من الخلاء، تدور بالتراب والقشّ، فجفلت الغنم!", fx: "whirl" },
    { who: "narr", t: "وتفرّقت ثلاثة خراف في كل اتجاه…" },
    { who: "qumri", t: "يا محمد! أنا أمّ الفرخ الذي أرجعتَه. لا تخف: نحن الطير نحوم فوق خرافك، اتبعنا!" },
  ],
  foundAll: [{ who: "dog", t: "هَوْ هَوْ! الخراف كلّها هنا يا محمد. هيّا نرجعها إلى الزريبة قبل المغيب." }],
  count: [
    { who: "merchant", t: "واحد، اثنين، ثلاثة… سبعة! كلّها رجعت؟", act: "think" },
    { who: "merchant", t: "لكن انظر: انشقّ جوال السمسم وانكبّ في الرمل. افرز السمسم من الرمل حبّةً حبّة قبل المغيب!" },
    { who: "me", t: "يا عمّ، هذا لا يقدر عليه أحد!" },
    { who: "merchant", t: "إذن لا أجرة! الشغل شغل.", act: "shrug" },
  ],
  ants: [
    { who: "ant", t: "يا محمد صاحب الخاتم، سمعنا عنك: سقيتَ الكلب، ورددتَ الفرخ، وفككتَ الغزال." },
    { who: "ant", t: "ونحن لا ننسى المعروف. يا بنات النمل… السمسم إلى الجوال، والرمل إلى الأرض!", fx: "ants" },
  ],
  sesameDone: [
    { who: "merchant", t: "ماذا؟! السمسم كلّه في الجوال، ولا حبّة رمل واحدة!", act: "shrug" },
    { who: "merchant", t: "طيّب… بقيت الأزيار الثلاثة فارغة. املأها من البئر قبل الليل، وإلا فلا أجرة!", act: "think" },
    { who: "donkey", t: "هِي هَاو! يا محمد، أنا الحمار الذي نزعتَ الشوكة من حافره. حمّلني القِرَب، وأنا أحملها عنك.", fx: "donkeyCome" },
  ],
  reward: [
    { who: "merchant", t: "يا محمد… رأيتُ بعيني: الكلب يحرسك، والطير تدلّك، والنمل يعمل لك، والحمار يحمل عنك.", act: "think" },
    { who: "merchant", t: "ما هذا إلا لأن قلبك رحيم، وأنا كنتُ بخيلًا قاسيًا حتى على كلبي." },
    { who: "merchant", t: "خذ أجرتك كاملة، وزيادة: هذه النعجة وحملها لك. ومن اليوم يشرب الكلب قبل أن أشرب.", fx: "ewe" },
    { who: "me", t: "بارك الله فيك يا عمّ حمدان." },
  ],
  home: [
    { who: "habooba", t: "يا محمد! رجعتَ ومعك نعجةٌ وحملها؟", act: "clap" },
    { who: "me", t: "يا حبّوبة، كل من رحمتُه رجع ورحمني." },
    { who: "habooba", t: "قلتُ لك يا ولدي: الرحمة لا تضيع. الليلة فرح! هاتوا الشاي والزلابية!", party: true },
    { who: "narr", t: "وانطلقت الزغاريد، وجاء الجيران، ونبح الكلب فرحًا." },
  ],
};
export const NAMES = { dog: "الكلب", qumri: "أمّ الفرخ", ant: "ملكة النمل", donkey: "الحمار", gazelle: "الغزالة البيضاء" };

export function createTale(ctx) {
  const { scene, G, sfx, lib, Avatar, QS, toast, floatText, bump, toAr } = ctx;
  const T = { npcs: {}, scenes: SCENES, sheep: [], birds: [] };
  const V3 = (x, z) => new THREE.Vector3(x, 0, z);
  const st = () => STEPS[G.step]?.id;
  const done = () => { ctx.applyWorld(); ctx.pushNet(true); };

  /* ---------- build ---------- */
  T.build = async world => {
    T.world = world;
    // the flock: seven desert sheep in the merchant's pen
    for (let i = 0; i < 7; i++) { const s = new Sheep(i * 1.7, 0.95 + (i % 3) * 0.05); const a = i / 7 * Math.PI * 2; const o = { s, i, x: SAV.pen.x + Math.cos(a) * 3, z: SAV.pen.z + Math.sin(a) * 3, yaw: a, sp: 0, follow: -1, area: "pen", wanderT: Math.random() * 4 }; scene.add(s.root); T.sheep.push(o); }
    // the merchant's thirsty dog, lying by the well
    T.dog = { d: new Dog(), x: SAV.dog.x, z: SAV.dog.z, yaw: -2.2, sp: 0, follow: -1 }; scene.add(T.dog.d.root);
    // the lame donkey east of the pasture
    T.donkey = { m: new Mount("donkey", { saddle: 0x6b4a2a }), x: SAV.donkey.x, z: SAV.donkey.z, yaw: -1.2, sp: 0, follow: -1, lame: true }; scene.add(T.donkey.m.root);
    T.donkey.skins = packs(T.donkey.m); T.donkey.skins.visible = false; ctx.colliders.push(T.donkey.col = { x: T.donkey.x, z: T.donkey.z, r: 0.7 });
    // the fawn in the net and its white mother, far off until the net is cut
    T.fawn = { g: new Gazelle({ fawn: true }), x: SAV.net.x, z: SAV.net.z + 0.15, yaw: 0.4, sp: 0 }; T.fawn.g.struggle = 1; scene.add(T.fawn.g.root);
    T.mother = { g: new Gazelle({ white: true }), x: SAV.mother.x, z: SAV.mother.z, yaw: -2.4, sp: 0, hidden: true }; scene.add(T.mother.g.root);
    // the laughing doves (القمري): the fallen chick, its mother, and the three that circle over the lost sheep
    const tint = b => { b.root.traverse(o => { if (o.isMesh && o.material.color?.getHex() === 0x9aa0a8) { o.material = o.material.clone(); o.material.color.set(0xb58f7a); } }); return b; };
    T.chick = tint(new Bird()); T.chick.body.scale.setScalar(0.55); T.chick.pos.set(SAV.chick.x, ctx.hY(SAV.chick.x, SAV.chick.z) + 0.05, SAV.chick.z); scene.add(T.chick.root);
    T.nestPos = world.nest.position.clone().add(new THREE.Vector3(0, 0.08, 0));
    T.qmother = tint(new Bird()); T.qmother.pos.copy(T.nestPos).add(new THREE.Vector3(0.6, 0.5, 0.4)); T.qmother.home = T.qmother.pos.clone(); scene.add(T.qmother.root);
    for (let i = 0; i < 3; i++) { const b = tint(new Bird()); b.pos.set(SAV.lost[i].x, -50, SAV.lost[i].z); b.i = i; scene.add(b.root); T.birds.push(b); }
    // the ants' column from their hill through the spilled sesame to the sack
    const sp = SAV.seeds; T.ants = new Ants(SAV.anthill, V3(sp.x, sp.z), V3(sp.x + 1.2 * Math.cos(0.3), sp.z - 1.2 * Math.sin(0.3)), ctx.hY); scene.add(T.ants.mesh);
    // a dust devil: a tall twisting cone of dust
    const dc = document.createElement("canvas"); dc.width = 64; dc.height = 128; const dg = dc.getContext("2d"); for (let i = 0; i < 60; i++) { dg.strokeStyle = `rgba(${190 + i % 30},${150 + i % 25},${100 + i % 20},${0.05 + Math.random() * 0.12})`; dg.lineWidth = 2 + Math.random() * 5; dg.beginPath(); const y = Math.random() * 128; dg.moveTo(0, y); dg.lineTo(64, y + 20 - Math.random() * 40); dg.stroke(); }
    const dt2 = new THREE.CanvasTexture(dc); dt2.wrapS = THREE.RepeatWrapping;
    T.devil = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 0.5, 14, 24, 1, true), new THREE.MeshBasicMaterial({ map: dt2, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.85 })); T.devil.visible = false; scene.add(T.devil);
    // the people
    const spawn = async (key, spec, x, z, yaw, extra = {}) => { const a = new Avatar(lib, { ...spec }, { shadows: !!QS.shadows }); await a.load(); scene.add(a.root); const n = { key, av: a, x, z, yaw, sp: 0, home: V3(x, z), follow: -1, ...extra }; T.npcs[key] = n; place(n); return n; };
    await Promise.all([
      spawn("habooba", CAST.habooba, SAV.grandma.x, SAV.grandma.z, Math.PI + 0.6),
      spawn("merchant", CAST.merchant, SAV.merchant.x, SAV.merchant.z, 2.4),
    ]);
    ctx.colliders.push({ x: SAV.grandma.x, z: SAV.grandma.z, r: 0.4 }, { x: SAV.merchant.x, z: SAV.merchant.z, r: 0.4 });
  };
  function place(n) { n.av.root.position.set(n.x, ctx.hY(n.x, n.z), n.z); n.av.root.rotation.y = n.yaw; }
  function turnTo(o, yaw, dt, k = 5) { let a = yaw - o.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); o.yaw += a * (1 - Math.exp(-dt * k)); }
  function walkTo(n, tx, tz, dt, max = 1.4, stop = 0.15, r = 0.3) {
    const dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz), want = d > stop ? Math.min(max, d * 1.2) : 0;
    n.sp += (want - n.sp) * (1 - Math.exp(-dt * 4));
    if (n.sp > 0.02 && d > 1e-3) { const ox = n.x, oz = n.z; [n.x, n.z] = ctx.collide(ox, oz, ox + dx / d * n.sp * dt, oz + dz / d * n.sp * dt, r); turnTo(n, Math.atan2(dx, dz), dt, 5); if (dt > 0) n.sp = Math.min(n.sp, Math.hypot(n.x - ox, n.z - oz) / dt + 0.01); }
    return d;
  }
  // a follower keeps a slot behind the player; if it falls far behind or gets stuck it catches up
  function follow(o, P, dt, back, side, r) {
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), tx = P.x - fx * back + fz * side, tz = P.z - fz * back - fx * side, far = Math.hypot(tx - o.x, tz - o.z);
    o.stuckT = far > 5 && o.sp < 0.8 ? (o.stuckT || 0) + dt : 0; if (far > 18 || o.stuckT > 1.5) { [o.x, o.z] = ctx.collide(tx, tz, tx - fx, tz - fz, r); o.stuckT = 0; o.sp = 0; }
    walkTo(o, tx, tz, dt, far > 4 ? 3.0 : Math.max(1.1, P.sp * 1.05), 0.5, r);
  }
  function stepNpc(n, dt, P) {
    if (n.hidden) { n.av.root.visible = false; return; } n.av.root.visible = true;
    if (n.goto) { if (walkTo(n, n.goto.x, n.goto.z, dt, 1.3, 0.2) < 0.25) { n.goto = null; n.then?.(); n.then = null; } }
    else n.sp += (0 - n.sp) * (1 - Math.exp(-dt * 5));
    let lookAt = null; const dp = Math.hypot(P.x - n.x, P.z - n.z);
    if (dp < 5 && n.sp < 0.3) { lookAt = new THREE.Vector3(P.x, ctx.hY(P.x, P.z) + 1.2, P.z); if (!n.goto && dp < 3.2) turnTo(n, Math.atan2(P.x - n.x, P.z - n.z), dt, 2); }
    place(n); n.av.update(dt, { speed: n.sp, lookAt });
  }

  /* ---------- the flock ---------- */
  const center = o => o.area === "pasture" ? [SAV.pasture, 6] : o.area === "lost" ? [SAV.lost[o.i - 4], 1.4] : o.area === "home" ? [SAV.hut, 3] : [SAV.pen, 3.2];
  function stepSheep(dt, P) {
    for (const o of T.sheep) {
      if (o.follow >= 0) { const row = Math.floor(o.follow / 3), col = o.follow % 3 - 1; follow(o, P, dt, 2.3 + row * 1.3, col * 1.3, 0.4); }
      else if (o.goto) { if (walkTo(o, o.goto.x, o.goto.z, dt, o.run ? 4.2 : 0.9, 0.3, 0.4) < 0.4) { o.goto = null; o.run = false; } }
      else { o.wanderT -= dt; o.sp *= 0.9; if (o.wanderT <= 0) { o.wanderT = 4 + Math.random() * 6; const [c, r] = center(o), a = Math.random() * Math.PI * 2, k = 0.3 + Math.random() * 0.7; o.goto = V3(c.x + Math.cos(a) * r * k, c.z + Math.sin(a) * r * k); } }
      o.s.root.position.set(o.x, ctx.hY(o.x, o.z), o.z); o.s.root.rotation.y = o.yaw; o.s.update(dt, o.sp);
    }
    const flock = T.sheep.filter(o => !o.extra), all = flock.every(o => o.follow >= 0);
    // the flock reaches the pasture: they spread out to graze
    if (st() === "herd" && all && Math.hypot(P.x - SAV.pasture.x, P.z - SAV.pasture.z) < 9 && flock.every(o => Math.hypot(o.x - SAV.pasture.x, o.z - SAV.pasture.z) < 15)) {
      for (const o of flock) { o.follow = -1; o.area = "pasture"; o.wanderT = Math.random(); }
      bump(G.world, "yherd", ctx.pid); sfx.bleat(); floatText("وصلت الغنم إلى المرعى"); done();
    }
    // back in the pen before sunset
    if (st() === "pen" && all && Math.hypot(P.x - SAV.pen.x, P.z - SAV.pen.z) < 8 && flock.every(o => Math.hypot(o.x - SAV.pen.x, o.z - SAV.pen.z) < 12)) {
      for (const o of flock) { o.follow = -1; o.area = "pen"; o.goto = V3(SAV.pen.x + (Math.random() - 0.5) * 4, SAV.pen.z + (Math.random() - 0.5) * 4); }
      bump(G.world, "ypen", ctx.pid); sfx.bleat(); floatText("الغنم السبع في الزريبة"); done();
    }
    T.bleatT = (T.bleatT || 3) - dt; if (T.bleatT <= 0) { T.bleatT = 4 + Math.random() * 7; const o = T.sheep[Math.floor(Math.random() * T.sheep.length)], d = Math.hypot(P.x - o.x, P.z - o.z); if (d < 25) sfx.bleat(Math.max(0.15, 1 - d / 25), !!o.lamb); }
  }

  /* ---------- the animals Mohammed helps ---------- */
  function stepAnimals(dt, P) {
    const D = T.dog; if (D.follow >= 0) follow(D, P, dt, 1.4, -1.3, 0.3); else D.sp *= 0.9;
    D.d.root.position.set(D.x, ctx.hY(D.x, D.z), D.z); D.d.root.rotation.y = D.yaw; D.d.update(dt, D.sp);
    // the donkey: lame (a hoof held up, a head hung low) until the thorn is out; later it follows with the water skins
    const K = T.donkey; if (K.follow >= 0) follow(K, P, dt, 2.2, 1.6, 0.7); else if (K.goto) { if (walkTo(K, K.goto.x, K.goto.z, dt, 1.5, 0.3, 0.7) < 0.4) K.goto = null; } else K.sp *= 0.9;
    K.col.x = K.x; K.col.z = K.z; K.col.r = K.follow >= 0 || K.goto ? 0 : 0.7;
    K.m.root.position.set(K.x, ctx.hY(K.x, K.z), K.z); K.m.root.rotation.y = K.yaw; K.m.update(dt, K.sp);
    if (K.lame) { const l = K.m.legs.find(l => l.front && l.side > 0); if (l) { l.hip.rotation.x = -0.25; l.knee.rotation.x = 1.3; } K.m.body.rotation.z = 0.05; } else K.m.body.rotation.z = 0;
    K.skins.visible = !!G.inv.skins;
    // the gazelles
    for (const g of [T.fawn, T.mother]) {
      if (g.goto) { if (walkTo(g, g.goto.x, g.goto.z, dt, g.run ? 6 : 1.1, 0.3, 0.3) < 0.4) { g.goto = null; g.then?.(); g.then = null; } } else g.sp *= 0.9;
      g.g.root.visible = !g.hidden && !g.gone; g.g.root.position.set(g.x, ctx.hY(g.x, g.z), g.z); g.g.root.rotation.y = g.yaw; g.g.update(dt, g.sp);
    }
    // the chick cheeps on the ground, rides in Mohammed's hands, then flies up to the nest
    const C = T.chick;
    if (G.inv.chick && ctx.me) { const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); C.pos.set(P.x + fx * 0.32, ctx.hY(P.x, P.z) + ctx.me.height * 0.62, P.z + fz * 0.32); C.yaw = P.yaw; C.flying = false; }
    else if (C.target) { const v = C.target.clone().sub(C.pos), l = v.length(); C.flying = l > 0.05; if (l > 0.05) { C.pos.addScaledVector(v.normalize(), Math.min(l, dt * 2)); C.yaw = Math.atan2(v.x, v.z); } }
    else if (st() === "chick") { C.flying = Math.sin(C.t * 1.3) > 0.85; C.cheepT = (C.cheepT || 1) - dt; if (C.cheepT <= 0) { C.cheepT = 1.2 + Math.random(); const d = Math.hypot(P.x - C.pos.x, P.z - C.pos.z); if (d < 18) for (let i = 0; i < 3; i++) sfx.tone(4300 + Math.random() * 300, 0.05, { vol: 0.05 * (1 - d / 18), at: i * 0.11, slide: -700 }); } }
    C.update(dt);
    const Q = T.qmother; Q.ph = (Q.ph || 0) + dt; if (T.qFlutter > 0) { T.qFlutter -= dt; const a = Q.ph * 3; Q.flying = true; Q.pos.set(T.nestPos.x + Math.cos(a) * 1.2, T.nestPos.y + 0.8 + Math.sin(a * 2) * 0.3, T.nestPos.z + Math.sin(a) * 1.2); Q.yaw = -a; } else { Q.flying = false; Q.pos.copy(Q.home); } Q.update(dt);
    // a dove circles over each lost sheep until it is found
    for (const b of T.birds) {
      const o = T.sheep[4 + b.i], show = st() === "lost" && !G.world.got["u" + b.i]; b.root.visible = show; if (!show) continue;
      b.ph = (b.ph || b.i * 2) + dt * 1.6; b.flying = true; b.pos.set(o.x + Math.cos(b.ph) * 1.6, ctx.hY(o.x, o.z) + 3.2 + Math.sin(b.ph * 2) * 0.3, o.z + Math.sin(b.ph) * 1.6); b.yaw = -b.ph; b.update(dt);
    }
  }

  /* ---------- the scenes' effects ---------- */
  T.fx = fx => {
    if (fx === "gazellesGo") { for (const g of [T.mother, T.fawn]) { g.run = true; g.goto = V3(58, -58); g.then = () => { g.gone = true; }; } }
    if (fx === "whirl") {
      sfx.whirl(); ctx.shake?.(0.25); ctx.vibrate(120); T.devilT = 5;
      T.sheep.slice(4, 7).forEach((o, k) => { o.area = "lost"; o.follow = -1; o.run = true; o.goto = V3(SAV.lost[k].x, SAV.lost[k].z); });
      setTimeout(() => sfx.bleat(1), 300); setTimeout(() => T.dog.d && sfx.bark(), 900);
    }
    if (fx === "ants") T.antsT = 0.001;
    if (fx === "donkeyCome") { const K = T.donkey; K.lame = false; K.goto = null; K.follow = 0; sfx.bray(); }
    if (fx === "ewe") {
      // the merchant's gift: a ewe and her lamb that follow Mohammed home
      for (const lamb of [false, true]) { const s = new Sheep(9 + lamb, lamb ? 0.6 : 1.05); const o = { s, i: 7 + lamb, x: SAV.pen.x + 4, z: SAV.pen.z + 5 + lamb, yaw: 0, sp: 0, follow: 6 + lamb, area: "home", wanderT: 2, extra: true, lamb }; scene.add(s.root); T.sheep.push(o); }
      setTimeout(() => sfx.bleat(1, true), 400);
    }
  };
  function stepFx(dt, P) {
    if (T.devilT > 0) { T.devilT -= dt; const k = 1 - T.devilT / 5, x = SAV.pasture.x - 25 + k * 50, z = SAV.pasture.z - 6 + Math.sin(k * 6) * 4; T.devil.visible = T.devilT > 0; T.devil.position.set(x, ctx.hY(x, z) + 7, z); T.devil.rotation.y += dt * 9; T.devil.material.opacity = 0.85 * Math.min(1, T.devilT, 5 - T.devilT); }
    // the ants at work: the sand heap sinks, the seeds vanish one by one, the sack fills
    if (T.antsT > 0) {
      T.antsT += dt; const k = Math.min(1, T.antsT / 7), sp = T.world.spill.userData;
      T.ants.active = Math.min(1, T.antsT) * (k < 1 ? 1 : Math.max(0, 1 - (T.antsT - 7)));
      sp.seeds.count = Math.round(160 * (1 - k)); sp.fill.scale.y = 1 + k * 12; sp.fill.position.y = 0.05 + k * 0.3; sp.heap.scale.y = 0.35 * (1 - k * 0.6);
      if (T.antsT > 8 && !T.antsDone) { T.antsDone = true; T.antsT = 0; T.ants.active = 0; bump(G.world, "yses", ctx.pid); sfx.done(); done(); ctx.say(SCENES.sesameDone); }
    }
    T.ants.update(dt);
    if (T.party > 0) { const was = T.party; T.party -= dt; if (Math.floor(was) !== Math.floor(T.party)) { sfx.zaghrouta?.(); sfx.drums?.(); if (Math.random() < 0.5) sfx.bark(0.6); for (const n of Object.values(T.npcs)) n.av.emote("clap"); } }
    void P;
  }
  // the spilled sesame as the story has it
  function setSesame(sorted) { const sp = T.world.spill.userData; sp.seeds.count = sorted ? 0 : 160; sp.fill.scale.y = sorted ? 13 : 1; sp.fill.position.y = sorted ? 0.35 : 0.05; sp.heap.scale.y = sorted ? 0.14 : 0.35; }

  /* ---------- what can be done here ---------- */
  T.interactables = () => {
    const out = [], s = st(), npc = T.npcs, I = G.inv, P = ctx.player;
    const talkTo = (key, label, act, r = 2.4) => { const n = npc[key]; if (n && !n.hidden) out.push({ pos: V3(n.x, n.z), r, label, icon: "talk", act }); };
    const scene1 = (key, sc, ctr, then) => () => ctx.say(SCENES[sc], () => { bump(G.world, ctr, ctx.pid); done(); then?.(); });
    if (s === "habooba") talkTo("habooba", "تحدّث مع الحبّوبة", scene1("habooba", "habooba", "ygran"));
    else if (s !== "home") talkTo("habooba", "تحدّث", () => ctx.say([{ who: "habooba", t: "الله معك يا ولدي، ارجع قبل المغيب." }]));
    if (s === "merchant") talkTo("merchant", "تحدّث مع التاجر حمدان", scene1("merchant", "merchant", "ymer"));
    else if (s !== "count" && s !== "reward") talkTo("merchant", "تحدّث", () => ctx.say([{ who: "merchant", t: s === "sesame" ? "السمسم يا ولد! الشمس قربت تغيب!" : s === "jars" ? "الأزيار يا ولد، الأزيار!" : "الغنم يا ولد! لا تضيّع خروفًا!" }]));
    // the dog: water from the well, then a drink for the dog
    if (s === "dog") {
      if (!I.pail) out.push({ pos: SAV.well, r: 2.6, label: "اسحب دلوًا من البئر", icon: "hand", act: () => { ctx.workAt(SAV.well, 1.3); sfx.creak?.(1); setTimeout(() => { sfx.water?.(); I.pail = 1; floatText("دلو ماء بارد"); ctx.updateInv(); ctx.pushNet(true); }, 1100); } });
      else out.push({ pos: V3(T.dog.x, T.dog.z), r: 2.2, label: "اسقِ الكلب", icon: "hand", act: () => { ctx.crouch(1.2); ctx.player.face = V3(T.dog.x - 0.8, T.dog.z + 0.3); ctx.player.doWork(1.0); sfx.water?.(); setTimeout(() => { I.pail = 0; T.world.bowlWater.visible = true; T.dog.d.lying = false; sfx.bark(); bump(G.world, "ydog", ctx.pid); T.dog.follow = 0; ctx.updateInv(); done(); ctx.say(SCENES.dogDrinks); }, 1100); } });
    }
    if (s === "herd" && T.sheep.some(o => o.follow < 0)) out.push({ pos: SAV.pen, r: 7, label: "افتح الزريبة وسُق الغنم", icon: "hand", act: () => { ctx.workAt(SAV.pen, 0.6); T.sheep.forEach((o, i) => { o.follow = i; o.goto = null; }); sfx.bleat(); floatText("الغنم تتبعك… امشِ بها شمالًا"); } });
    // the chick: pick it up gently, then reach up to the nest
    if (s === "chick") {
      if (!I.chick) out.push({ pos: V3(T.chick.pos.x, T.chick.pos.z), r: 1.8, label: "التقط الفرخ برفق", icon: "hand", act: () => { ctx.crouch(0.9); ctx.player.face = T.chick.pos.clone(); ctx.player.doWork(0.8); setTimeout(() => { I.chick = 1; ctx.updateInv(); }, 600); } });
      else out.push({ pos: SAV.nestTree, r: 2.6, label: "أعد الفرخ إلى العش", icon: "hand", act: () => { ctx.player.face = V3(T.nestPos.x, T.nestPos.z); ctx.player.doWork(1.2); ctx.me.emote?.("wave"); setTimeout(() => { I.chick = 0; T.chick.target = T.nestPos.clone(); T.qFlutter = 4; sfx.coo?.(1); bump(G.world, "ychick", ctx.pid); ctx.updateInv(); done(); ctx.say(SCENES.chick); }, 700); } });
    }
    if (s === "donkey") out.push({ pos: V3(T.donkey.x, T.donkey.z), r: 2.4, label: "انزع الشوكة من حافره", icon: "hand", act: () => { const K = T.donkey; ctx.crouch(1.6); ctx.player.face = V3(K.x, K.z); ctx.player.doWork(1.5); setTimeout(() => { K.lame = false; sfx.bray(); bump(G.world, "ydonk", ctx.pid); K.goto = V3(SAV.well.x + 4, SAV.well.z - 2); done(); ctx.say(SCENES.donkey); }, 1500); } });
    // the hunter's net: three knots to undo
    if (s === "fawn") {
      const rot = 0.4, c = Math.cos(rot), sn = Math.sin(rot);
      [-0.85, 0, 0.85].forEach((dx, i) => { if (G.world.got["n" + i]) return; const p = V3(SAV.net.x + dx * c, SAV.net.z - dx * sn); out.push({ pos: p, r: 1.4, label: "فُكّ العقدة", icon: "hand", act: () => { ctx.crouch(1.1); ctx.player.face = p; ctx.player.doWork(1.0); sfx.cloth(); setTimeout(() => { G.world.got["n" + i] = 1; const n = count(G.world, "n"); floatText(n >= GOALS.knots ? "انحلّ الشَّرَك!" : "عقدة " + toAr(n) + " / " + toAr(GOALS.knots)); if (n >= GOALS.knots) freeFawn(); done(); }, 900); } }); });
    }
    if (s === "ring" && !T.mother.hidden) out.push({ pos: V3(T.mother.x, T.mother.z), r: 2.8, label: "تحدّث مع الغزالة", icon: "talk", act: () => { ctx.say(SCENES.ring, () => { bump(G.world, "yring", ctx.pid); done(); ctx.say(SCENES.whirl); }); } });
    if (s === "lost") for (let k = 0; k < 3; k++) { if (G.world.got["u" + k]) continue; const o = T.sheep[4 + k]; if (o.run) continue; out.push({ pos: V3(o.x, o.z), r: 2.2, label: "نادِ الخروف", icon: "hand", act: () => { ctx.player.face = V3(o.x, o.z); ctx.me.emote?.("wave"); sfx.bleat(1); G.world.got["u" + k] = 1; o.area = "pasture"; o.goto = V3(SAV.pasture.x + k, SAV.pasture.z); o.run = true; const n = count(G.world, "u"); floatText(n >= GOALS.lost ? "وجدتَ الخراف كلّها!" : "خروف " + toAr(n) + " / " + toAr(GOALS.lost)); done(); if (n >= GOALS.lost) ctx.say(SCENES.foundAll); } }); }
    if (s === "pen" && T.sheep.some(o => !o.extra && o.follow < 0)) out.push({ pos: V3(P.x, P.z), r: 99, label: "نادِ الغنم", icon: "hand", act: () => { flockFollow(); sfx.bleat(); } });
    if (s === "count") talkTo("merchant", "دع التاجر يعدّ غنمه", scene1("merchant", "count", "ycount"), 3);
    if (s === "sesame" && !T.antsT && !T.antsDone) out.push({ pos: SAV.anthill, r: 2.6, label: "اطلب العون من النمل", icon: "talk", act: () => { ctx.crouch(1.4); ctx.player.face = SAV.anthill; ctx.say(SCENES.ants); } });
    // the jars: fill the skins at the well, pour into each jar
    if (s === "jars") {
      if (!I.skins) out.push({ pos: SAV.well, r: 2.6, label: "املأ القِرَب من البئر", icon: "hand", act: () => { ctx.workAt(SAV.well, 1.4); sfx.creak?.(1); setTimeout(() => { sfx.water?.(); I.skins = 1; floatText("القِرَب على ظهر الحمار"); ctx.updateInv(); ctx.pushNet(true); }, 1200); } });
      else T.world.jars.forEach((p, i) => { if (G.world.got["j" + i]) return; out.push({ pos: p, r: 2.2, label: "صُبّ الماء في الزير", icon: "hand", act: () => { ctx.workAt(p, 1.2); sfx.water?.(); setTimeout(() => { I.skins = 0; G.world.got["j" + i] = 1; const n = count(G.world, "j"); floatText(n >= GOALS.jars ? "امتلأت الأزيار الثلاثة!" : "زير " + toAr(n) + " / " + toAr(GOALS.jars)); ctx.updateInv(); done(); }, 1000); } }); });
    }
    if (s === "reward") talkTo("merchant", "تحدّث مع التاجر حمدان", () => { const M = npc.merchant; ctx.cine({ from: new THREE.Vector3(M.x + 3.2, ctx.hY(M.x, M.z) + 1.8, M.z - 3.4), look: new THREE.Vector3(M.x, ctx.hY(M.x, M.z) + 1.3, M.z) }); ctx.say(SCENES.reward, () => { ctx.cine(null); bump(G.world, "yrew", ctx.pid); T.donkey.follow = -1; T.donkey.goto = V3(SAV.well.x + 4, SAV.well.z - 2); done(); }); }, 3);
    if (s === "home") talkTo("habooba", "عُد إلى الحبّوبة", () => { const A = npc.habooba; ctx.cine({ from: new THREE.Vector3(A.x - 3.6, ctx.hY(A.x, A.z) + 1.8, A.z - 4.6), look: new THREE.Vector3(A.x, ctx.hY(A.x, A.z) + 1.1, A.z) }); ctx.say(SCENES.home, () => { ctx.cine(null); bump(G.world, "yhome", ctx.pid); T.party = 6; for (const o of T.sheep) if (o.extra) { o.follow = -1; o.area = "home"; } done(); }); }, 3.2);
    return out;
  };
  function flockFollow() { let k = 0; for (const o of T.sheep) if (!o.extra) { o.follow = k++; o.goto = null; o.run = false; } }
  function freeFawn() {
    const F = T.fawn, M = T.mother; F.g.struggle = 0; sfx.done();
    const nx = SAV.net.x + 5, nz = SAV.net.z - 4; M.hidden = false; M.goto = V3(nx, nz); F.run = true; F.goto = V3(nx + 1, nz - 0.6);
    ctx.say(SCENES.fawn);
  }
  T.goalPos = () => {
    const s = st(), npc = T.npcs; if (!s) return null;
    if (s === "habooba" || s === "home") return npc.habooba;
    if (s === "merchant" || s === "count" || s === "reward") return npc.merchant;
    if (s === "dog") return G.inv.pail ? V3(T.dog.x, T.dog.z) : SAV.well;
    if (s === "herd") return T.sheep.every(o => o.follow >= 0) ? SAV.pasture : SAV.pen;
    if (s === "chick") return G.inv.chick ? SAV.nestTree : V3(T.chick.pos.x, T.chick.pos.z);
    if (s === "donkey") return V3(T.donkey.x, T.donkey.z);
    if (s === "fawn") return SAV.net;
    if (s === "ring") return V3(T.mother.x, T.mother.z);
    if (s === "lost") { let b = null, bd = 1e9; for (let k = 0; k < 3; k++) if (!G.world.got["u" + k]) { const o = T.sheep[4 + k], d = Math.hypot(o.x - ctx.player.x, o.z - ctx.player.z); if (d < bd) { bd = d; b = V3(o.x, o.z); } } return b; }
    if (s === "pen") return SAV.pen;
    if (s === "sesame") return SAV.anthill;
    if (s === "jars") { if (!G.inv.skins) return SAV.well; const i = [0, 1, 2].find(i => !G.world.got["j" + i]); return i === undefined ? null : T.world.jars[i]; }
    return null;
  };
  T.gear = () => ({ eggs: 0, bundle: 0, bucket: G.inv.pail ? 1 : 0, tool: 0, wood: 0 });
  T.apply = first => {
    const s = st(), npc = T.npcs; if (!npc.habooba) return;
    const idx = STEPS.findIndex(x => x.id === s), past = id => idx < 0 || idx > STEPS.findIndex(x => x.id === id);
    // reload in the middle: put the animals where the story has them
    if (first) {
      if (past("dog")) { T.dog.d.lying = false; T.dog.follow = 0; T.world.bowlWater.visible = true; }
      if (past("herd")) for (const o of T.sheep) { o.area = "pasture"; o.x = SAV.pasture.x + (Math.random() - 0.5) * 8; o.z = SAV.pasture.z + (Math.random() - 0.5) * 8; }
      if (s === "herd") flockFollow();
      if (past("chick")) { T.chick.pos.copy(T.nestPos); T.chick.target = T.nestPos.clone(); }
      if (past("donkey")) { T.donkey.lame = false; T.donkey.x = SAV.well.x + 4; T.donkey.z = SAV.well.z - 2; }
      if (past("fawn")) { T.fawn.g.struggle = 0; T.fawn.x = SAV.net.x + 6; T.fawn.z = SAV.net.z - 4.6; T.mother.hidden = false; T.mother.x = SAV.net.x + 5; T.mother.z = SAV.net.z - 4; }
      if (past("ring")) { T.fawn.gone = T.mother.gone = true; T.sheep.slice(4, 7).forEach((o, k) => { if (G.world.got["u" + k]) return; o.area = "lost"; o.x = SAV.lost[k].x; o.z = SAV.lost[k].z; }); }
      if (s === "pen") flockFollow();
      if (past("pen")) for (const o of T.sheep) { o.area = "pen"; o.follow = -1; o.x = SAV.pen.x + (Math.random() - 0.5) * 4; o.z = SAV.pen.z + (Math.random() - 0.5) * 4; }
      if (past("sesame")) { T.antsDone = true; setSesame(true); }
      if (s === "jars") T.donkey.follow = 0;
      if (past("reward")) T.fx("ewe");
      if (past("home")) for (const o of T.sheep) if (o.extra) { o.follow = -1; o.area = "home"; o.x = SAV.hut.x + 2; o.z = SAV.hut.z - 3; }
    }
    // all the lost sheep are found: the whole flock gathers behind Mohammed (and the dog) for the walk home
    if (s === "pen" && !T.penCalled) { T.penCalled = true; flockFollow(); }
  };
  T.tick = (dt, P) => {
    for (const n of Object.values(T.npcs)) stepNpc(n, dt, P);
    stepSheep(dt, P); stepAnimals(dt, P); stepFx(dt, P);
  };
  // an animal speaks: frame it (a stand-in at its feet, as tall as it is)
  const proxy = new THREE.Object3D();
  T.speakers = key => {
    const at = (x, z, y, h) => { proxy.position.set(x, y ?? ctx.hY(x, z), z); return { root: proxy, height: h }; };
    if (key === "dog") return at(T.dog.x, T.dog.z, undefined, 1.1);
    if (key === "donkey") return at(T.donkey.x, T.donkey.z, undefined, 1.7);
    if (key === "gazelle") return at(T.mother.x, T.mother.z, undefined, 2.4);
    if (key === "qumri") { const b = T.birds.find(b => b.root.visible) || T.qmother; return at(b.pos.x, b.pos.z, b.pos.y - 0.6, 1.2); }
    if (key === "ant") return at(SAV.anthill.x, SAV.anthill.z, undefined, 0.9);
    return T.npcs[key]?.av;
  };
  T.eggs = () => {};
  return T;
}
