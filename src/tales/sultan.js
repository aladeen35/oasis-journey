// الحكاية الأولى: «ود السلطان» — the tale of the Sultan's son who tests four friends with three boiled eggs.
// Retold in our own words from the Sudanese folk tale (collected among others by Abdullah al-Tayyib in «الأحاجي السودانية»).
// The player is the young helper of the palace: gathers and boils the eggs, wraps them, and walks with the prince
// on his three outings. All state that decides progress is in the shared world (counts per action).
import * as THREE from "three";
import { total, count } from "../core/quests.js";
import { Mount } from "../actors/animals.js";
import { NILE, Hen, nest, eggMesh, bundleMesh, fanMesh } from "../world/nile.js";
import { CAST } from "../actors/cast.js";

export const TALE_ID = "sultan";
export const TALE_TITLE = "الحكاية الأولى · ود السلطان";
export const GOALS = { eggs: 9, water: 2, fan: 6, pack: 3, chop: 12, load: 3 };
const S = (id, title, hint, target, done, extra = {}) => ({ id, title, hint, target, done, ...extra });
export const STEPS = [
  S("sultana", "قابل السلطانة في حوش القصر", "ادخل من بوّابة القصر، السلطانة قرب العرش", "sultana", w => total(w, "sultana") >= 1),
  S("eggs", "اجمع تسع بيضات من أعشاش الدجاج", "الأعشاش في خُمّ الدجاج وتحت النيمة وفي أركان الحوش، تلمع بحلقة صفراء", "eggs", w => count(w, "e") >= GOALS.eggs, { goal: GOALS.eggs, have: w => count(w, "e") }),
  S("potegg", "ضع البيض في القِدر", "المطبخ في ركن الحوش الشرقي", "pot", w => total(w, "potegg") >= 1),
  S("water", "اغرف الماء من الزير واسكبه في القِدر", "الزير في المزيرة جنب المطبخ، تحتاج غرفتين", "water", w => total(w, "potwat") >= GOALS.water, { goal: GOALS.water, have: w => total(w, "potwat") }),
  S("fan", "انفخ النار بالهبّابة حتى يغلي الماء", "اضغط مطوّلًا على «انفخ» عند الكانون", "pot", w => total(w, "fan") >= GOALS.fan, { goal: GOALS.fan, have: w => total(w, "fan") }),
  S("pack", "لُفّ البيض في ثلاث صُرَر", "على البرش جنب المطبخ: ثلاث بيضات في كل صُرّة", "mat", w => total(w, "pack") >= GOALS.pack, { goal: GOALS.pack, have: w => total(w, "pack") }),
  S("guess", "احمل الصُرَر إلى ود السلطان عند البوّابة", "ود السلطان ينتظر عند بوّابة القصر", "prince", w => total(w, "guess") >= 1),
  S("tripa", "النزهة الأولى: مع ود الوزير إلى شاطئ النيل", "ادعُ ود الوزير من باب بيته، ثم سيروا إلى شجرة الحراز على الشاطئ", "tripa", w => total(w, "tripa") >= 1),
  S("tripb", "النزهة الثانية: مع ود القاضي إلى ظل النخيل", "ادعُ ود القاضي من باب بيته غرب السوق، ثم سيروا إلى العنقريب تحت النخيل", "tripb", w => total(w, "tripb") >= 1),
  S("chop", "ساعد ود الحطّاب في قطع الشجر اليابس", "سيروا إلى الغابة جنوب شرق المدينة، وخذ فأسًا من كومة الحطب", "chop", w => total(w, "chop") >= GOALS.chop, { goal: GOALS.chop, have: w => total(w, "chop") }),
  S("load", "حمّل الحطب على الحمار", "احمل الحطب من الأشجار المقطوعة إلى حمار ود الحطّاب", "load", w => total(w, "load") >= GOALS.load, { goal: GOALS.load, have: w => total(w, "load") }),
  S("tripc", "النزهة الثالثة: مع ود الحطّاب في الغابة", "اجلسوا على العنقريب جنب القُطِّية وافتحوا آخر صُرّة", "tripc", w => total(w, "tripc") >= 1),
  S("crown", "عودوا إلى السلطانة في القصر", "السلطانة قرب العرش تنتظر الخبر", "sultana", w => total(w, "crown") >= 1),
];
export const CHAPTER = "مدينة السلطان";

// lines: { who: cast key or "me" or "narr", t: text, act?: emote, eggs?: phase }
export const INTRO = [
  { who: "grandma", t: "حجيتكم ما بجيتكم…", reply: "خيرًا جانا وجاكم" },
  { who: "grandma", t: "كان في قديم الزمان سلطانٌ في مدينةٍ على شاطئ النيل، وكان له ولدٌ واحد كالقمر اسمه عبد السلام، يناديه الناس ود السلطان." },
  { who: "grandma", t: "ثم رحل السلطان إلى رحمة الله، وبقي عبد السلام مع أمّه الحكيمة. وكثر حوله الأصحاب: ود الوزير، وود القاضي، وود كبير التجّار." },
  { who: "grandma", t: "فقالت له أمّه: يا ولدي، أكثر الناس يصحبونك لمالك وملكك، وقليلٌ من يصحبك لنفسك. فكيف تعرف صاحبك؟" },
  { who: "grandma", t: "تعالوا ندخل الحكاية معًا… أنتم الليلة رفاق عبد السلام في قصر أبيه." },
];
const OUT_GUESS = {
  hattab: "وأنت يا صغيري ظننت أن الصاحب شخصٌ لم نقابله بعد… صدق ظنّك، ما شاء الله عليك!",
  wazir: "وأنت يا صغيري ظننت أن ود الوزير هو الصاحب، لأن أباه كبير المقام… لكن الحكاية علّمتنا أن المقام لا يصنع الصاحب.",
  qadi: "وأنت يا صغيري ظننت أن ود القاضي هو الصاحب، لأنه يعرف الأحكام… لكن العدل في القلب قبل اللسان.",
  tajir: "وأنت يا صغيري ظننت أن ود كبير التجّار هو الصاحب… لكنه نظر إلى الطعام ولم ينظر إلى صاحبه.",
};
export function outro(guess) {
  return [
    { who: "grandma", t: "وحين كبر ود السلطان وصار سلطانًا، جعل ود الحطّاب وزيره، فحكما المدينة بالعدل سنين طويلة." },
    ...(OUT_GUESS[guess] ? [{ who: "grandma", t: OUT_GUESS[guess] }] : []),
    { who: "grandma", t: "والحكمة يا أحبابي: الصاحب الحقّ لا يأخذ أكثر منك، ولا يجاملك بالكذب، بل يقاسمك اللقمة بالعدل." },
    { who: "grandma", t: "وانتهت الحُجوة… وانحترت وانبترت في جُحر الصغيّر فينا!", act: "clap" },
  ];
}
const SCENES = {
  sultana: [
    { who: "sultana", t: "أهلًا بك يا صغيري. أنت من أمهر أهل القصر، وأريد منك عونًا." },
    { who: "sultana", t: "ابني عبد السلام يريد أن يعرف صاحبه الحقيقي. سيدعو كل صاحب إلى فطورٍ متأخّر حتى يجوع الجميع." },
    { who: "sultana", t: "يضع أمامه ثلاث بيضات مسلوقة ولا يقول شيئًا. من أخذ أكثر منه فهو يحبّ نفسه، ومن ترك حقّه وهو جائع فهو يجامله ولا يصدقه." },
    { who: "sultana", t: "ومن قاسمه بالعدل فهو الصاحب. اجمع لنا تسع بيضات من أعشاش الدجاج، ثم اسلقها في المطبخ." },
  ],
  guess: [
    { who: "prince", t: "حكت لي أمّي فكرتها. ستمشي معي وتحمل الصُرَر." },
    { who: "prince", t: "قل لي قبل أن نبدأ: من تظنه صاحبي الحقيقي؟", choose: [["wazir", "ود الوزير"], ["qadi", "ود القاضي"], ["tajir", "ود كبير التجّار"], ["hattab", "صاحبٌ لم نقابله بعد"]] },
    { who: "prince", t: "سنرى… هيّا بنا نبدأ بود الوزير. بيته شرق السوق." },
  ],
  callWazir: [{ who: "wazir", t: "ود السلطان بنفسه! نزهة إلى النيل؟ هيّا بنا!", act: "wave" }],
  callQadi: [{ who: "qadi", t: "السلام عليكم يا ود السلطان. ظلّ النخيل بارد في هذه الساعة، سأمشي معكم.", act: "wave" }],
  callHattab: [
    { who: "hattab", t: "السلام عليكم. من أنتم؟ أنا ابن حطّاب، وثيابي كما ترون.", act: "wave" },
    { who: "prince", t: "أنا عبد السلام. أعجبني كلامك، وأريد أن أصاحبك." },
    { who: "hattab", t: "أنا لا أصلح لصحبة ابن السلطان!", act: "shrug" },
    { who: "prince", t: "بل تصلح. علّمنا ما تعرف، ونحن نساعدك." },
    { who: "hattab", t: "بارك الله فيكم. هذه الأشجار اليابسة الثلاث نقطعها قبل المغرب، والفأس جنب كومة الحطب." },
  ],
  tripa: [
    { who: "prince", t: "ما أجمل النيل في هذه الساعة! انتصف النهار وجعنا. تفضّل يا ود الوزير، هذا فطورنا.", eggs: "show" },
    { who: "wazir", t: "هذه لك… وهذه لي.", eggs: "11" },
    { who: "prince", t: "بقيت واحدة. كُلها أنت." },
    { who: "wazir", t: "لا والله، ما آكلها أبدًا! كلّها لك، أنا لا أريد شيئًا!", act: "shrug" },
    { who: "prince", t: "هل شبعت حقًّا؟ …حسنًا.", act: "think" },
    { who: "narr", t: "وأكل عبد السلام البيضة الثالثة، وعرف أن ود الوزير جائع ويجامله." },
  ],
  tripb: [
    { who: "prince", t: "ظلّ النخيل طيّب. تفضّل يا ود القاضي، هذا فطورنا.", eggs: "show" },
    { who: "qadi", t: "أنا ابن القاضي، وأعرف الأحكام…", act: "think" },
    { who: "qadi", t: "بيضة لي لأنّي جائع، وبيضة لي لأنّي حكمت، وبيضة لي لأنّها بقيت!", eggs: "03", act: "shrug" },
    { who: "prince", t: "…وأنا؟", act: "think" },
    { who: "narr", t: "وأكل ود القاضي البيضات الثلاث كلها، ورجع عبد السلام جائعًا." },
  ],
  tajir: [
    { who: "prince", t: "هذا ود كبير التجّار! تفضّل، افطر معنا.", act: "wave" },
    { who: "tajir", t: "ثلاث بيضات؟ أهذا فطور؟ أنا لا آكل إلا المشوي والعسل!", act: "shrug" },
    { who: "narr", t: "ونظر إليها من فوق ومضى. فبقيت الصُرّة الأخيرة كما هي." },
    { who: "prince", t: "دعنا نمشي إلى الغابة. سمعت هناك فتًى يغنّي وهو يحتطب." },
  ],
  tripc: [
    { who: "prince", t: "تعلّمت منك اليوم كثيرًا يا ود الحطّاب. تفضّل، هذا فطورنا.", eggs: "show" },
    { who: "hattab", t: "بيضة لك… وبيضة لي.", eggs: "11" },
    { who: "hattab", t: "والثالثة نقسمها نصفين. لي بيضة ونصف، ولك بيضة ونصف.", eggs: "half" },
    { who: "prince", t: "الحمد لله… الآن عرفت صاحبي!", act: "cheer" },
    { who: "prince", t: "هيّا نعود إلى القصر، أريد أن تسمع أمّي الخبر." },
  ],
  crown: [
    { who: "sultana", t: "أهلًا يا ولدي. وجهك يضحك، فما الخبر؟" },
    { who: "prince", t: "يا أمّي، فعلت كما أوصيتني، ومع كل صاحب ثلاث بيضات." },
    { who: "prince", t: "ود الوزير حلف ألّا يأكل الثالثة، وود القاضي أكلها كلها، وود كبير التجّار تكبّر عليها، أمّا ود الحطّاب فقاسمني: بيضة ونصف لكل واحد." },
    { who: "sultana", t: "هذا أحسن صاحب يا ولدي. ابقَ معه.", act: "think" },
    { who: "prince", t: "يا ود الحطّاب، أنت صاحبي من اليوم، وحين أكبر وأحكم تكون وزيري.", act: "wave" },
    { who: "sultana", t: "بارك الله فيك يا صغيري، لولا عونك ما عرفنا.", act: "clap", party: true },
  ],
};
const NAMES = { grandma: "الجدّة حليمة", narr: "الراوية", me: "أنت" };

export function createTale(ctx) {
  const { scene, statics, G, W, sfx, lib, Avatar, QS, put, addItem, items, toast, floatText, bump, toAr } = ctx;
  const T = { npcs: {}, hens: [], scenes: SCENES, names: NAMES, eggsOnCloth: [], party: 0 };
  const V3 = (x, z) => new THREE.Vector3(x, 0, z);
  const seatPos = k => T.world.seats[k];

  /* ---------- building: people, hens, nests, the woodcutter's donkey ---------- */
  T.build = async world => {
    T.world = world;
    // nests: inside the coop, under the neem, in the courtyard corners
    const N = NILE, spots = [[-10.2, 30.2], [-9.2, 31.6], [-7.4, 30.4], [-8.2, 32.1], [-4.9, 21.6], [-3.2, 23.4], [-11.6, 18.2], [11.6, 18.4], [-11.4, 34.6], [4.6, 18.3], [-1.6, 34.8], [9.4, 35.2]];
    spots.forEach(([x, z], i) => { const n = nest(); n.rotation.y = i * 1.7; addItem("e" + i, "e", put(n, x, z, i * 1.7, 0.0, scene)); });
    for (let i = 0; i < 8; i++) { const h = new Hen(i < 5 ? N.coop : N.neem, 70 + i, { rooster: i === 0, white: i % 3 === 2 }); scene.add(h.root); T.hens.push(h); }
    // the woodcutter's donkey with an empty pack frame, waiting by the hut
    const d = new Mount("donkey", { saddle: 0x8a5a32 }); const dp = V3(N.hut.x + 1.5, N.hut.z - 4.8); d.root.position.set(dp.x, ctx.hY(dp.x, dp.z), dp.z); d.root.rotation.y = 2.2; scene.add(d.root); T.donkey = { m: d, pos: dp };
    ctx.colliders.push({ x: dp.x, z: dp.z, r: 0.8 });
    const load = new THREE.Group(); for (let i = 0; i < 9; i++) load.add(ctx.W.stick(new THREE.Vector3(-0.55, 0.05 + (i % 3) * 0.07, -0.12 + Math.floor(i / 3) * 0.12), new THREE.Vector3(0.55, 0.05 + (i % 3) * 0.07, -0.12 + Math.floor(i / 3) * 0.12), 0.035, ctx.W.mats().pole));
    load.rotation.y = Math.PI / 2; load.position.copy(d.seat).add(new THREE.Vector3(0, 0.12, 0)); d.body.add(load); T.donkey.load = load; load.children.forEach(c => { c.visible = false; });
    // the egg cloth for the picnic scenes
    const cloth = new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), new THREE.MeshStandardMaterial({ color: 0xC8501E, roughness: 0.95, side: THREE.DoubleSide })); cloth.rotation.x = -Math.PI / 2; cloth.visible = false; scene.add(cloth); T.cloth = cloth;
    for (let i = 0; i < 3; i++) { const e = eggMesh(); e.visible = false; scene.add(e); T.eggsOnCloth.push(e); }
    T.halves = [eggMesh(true), eggMesh(true)]; T.halves.forEach(h => { h.visible = false; scene.add(h); });
    // the people
    const spawn = async (key, x, z, yaw, extra = {}) => { const c = CAST[key]; const a = new Avatar(lib, { ...c, name: c.name ? c.name : "" }, { shadows: !!QS.shadows }); await a.load(); scene.add(a.root); const n = { key, av: a, x, z, yaw, sp: 0, home: V3(x, z), follow: -1, seat: null, ...extra }; place(n); T.npcs[key] = n; return n; };
    await Promise.all([
      spawn("sultana", N.sultana.x, N.sultana.z, Math.PI + 0.4),
      spawn("prince", N.gate.x + 1.4, N.gate.z - 1.0, Math.PI),
      spawn("wazir", N.wazir.x, N.wazir.z, Math.PI),
      spawn("qadi", N.qadi.x, N.qadi.z, Math.PI),
      spawn("tajir", -7.2, 6.4, 2.4),
      spawn("hattab", N.woods.x - 2, N.woods.z + 1, 0.4),
    ]);
    // townsfolk: two at each market stall side, women by the sabil, children chasing round the neem in the square
    const folk = [["man1", -5, 1.6, 2.2, "talk"], ["man2", -3.8, 2.4, -1.2, "listen"], ["woman1", 4.8, 1.2, -2.0, "talk"], ["woman2", 3.4, -0.4, 0.9, "listen"], ["man1", 8.4, 7.8, 3.0, null], ["woman1", -2.4, -6.2, 0.5, "listen"]];
    await Promise.all(folk.map(async ([k, x, z, yaw, pose], i) => { const c = CAST[k]; const a = new Avatar(lib, { ...c, name: "" }, { shadows: false }); await a.load(); scene.add(a.root); const n = { key: k + i, av: a, x, z, yaw, sp: 0, home: V3(x, z), pose, folk: true, walk: i === 4 ? [V3(8.4, 7.8), V3(8.4, -4), V3(-8.4, -4), V3(-8.4, 7.8)] : null, wi: 0 }; place(n); if (pose) a.setPose(pose); T.npcs[n.key] = n; }));
    for (let i = 0; i < 2; i++) { const a = new Avatar(lib, { ...CAST.boy1, name: "" }, { shadows: false }); await a.load(); scene.add(a.root); const n = { key: "kid" + i, av: a, x: 0, z: -9, yaw: 0, sp: 0, kid: i, folk: true }; T.npcs[n.key] = n; }
  };
  function place(n) { n.av.root.position.set(n.x, ctx.hY(n.x, n.z), n.z); n.av.root.rotation.y = n.yaw; }

  /* ---------- people behaviour ---------- */
  const tmp = new THREE.Vector3();
  // walk toward (tx, tz) at most `max` m/s with eased acceleration; collisions like the player's
  function walkTo(n, tx, tz, dt, max = 1.4, stop = 0.15) {
    const dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz);
    const want = d > stop ? Math.min(max, d * 1.2) : 0;
    n.sp += (want - n.sp) * (1 - Math.exp(-dt * 4));
    if (n.sp > 0.02 && d > 1e-3) { const ox = n.x, oz = n.z; [n.x, n.z] = ctx.collide(ox, oz, ox + dx / d * n.sp * dt, oz + dz / d * n.sp * dt, 0.3); turnTo(n, Math.atan2(dx, dz), dt, 6); }
    return d;
  }
  function turnTo(n, yaw, dt, k = 5) { let a = yaw - n.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); n.yaw += a * (1 - Math.exp(-dt * k)); }
  T.followers = () => Object.values(T.npcs).filter(n => n.follow >= 0).sort((a, b) => a.follow - b.follow);
  function stepNpc(n, dt, P) {
    if (n.seat) { // sitting on a seat: hips over the seat, facing its front
      const s = n.seat; n.x = s.x; n.z = s.z; n.yaw = s.yaw; n.sp = 0;
      n.av.root.position.set(s.x, s.y - 0.47, s.z); n.av.root.rotation.y = s.yaw; n.av.update(dt, { sitting: true }); return;
    }
    let lookAt = null;
    if (n.follow >= 0) {
      // follow in a small column behind the player; catch up at a jog, slip into place if left far behind
      const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), side = n.follow % 2 ? -0.9 : 0.9, back = 1.5 + Math.floor(n.follow / 2) * 1.2;
      const tx = P.x - fx * back + fz * side, tz = P.z - fz * back - fx * side;
      const far = Math.hypot(tx - n.x, tz - n.z);
      // stuck behind a house while far away: slip into place behind the player (out of their sight)
      n.stuckT = far > 5 && n.sp < 0.9 ? (n.stuckT || 0) + dt : 0;
      if (far > 16 || n.stuckT > 1.2) { [n.x, n.z] = ctx.collide(tx, tz, tx - fx * 1.5, tz - fz * 1.5, 0.3); n.stuckT = 0; n.sp = 0; }
      const ox = n.x, oz = n.z;
      const d = walkTo(n, tx, tz, dt, far > 4 ? 3.2 : Math.max(1.3, P.sp * 1.05), 0.5);
      if (dt > 0 && far > 5) n.sp = Math.min(n.sp, Math.hypot(n.x - ox, n.z - oz) / dt + 0.01); // blocked: what it really moved
      if (d < 0.6 && P.sp < 0.2) turnTo(n, Math.atan2(P.x - n.x, P.z - n.z), dt, 3);
    } else if (n.goto) { const d = walkTo(n, n.goto.x, n.goto.z, dt, 1.3, 0.2); if (d < 0.25) { n.goto = null; } }
    else if (n.walk) { const p = n.walk[n.wi]; if (walkTo(n, p.x, p.z, dt, 1.1, 0.3) < 0.4) n.wi = (n.wi + 1) % n.walk.length; }
    else if (n.kid !== undefined) { const a = ctx.time() * 0.55 + n.kid * Math.PI, x = 0 + Math.cos(a) * 3.6, z = -9.5 + Math.sin(a) * 2.2; walkTo(n, x, z, dt, 2.6, 0.05); }
    else { n.sp += (0 - n.sp) * (1 - Math.exp(-dt * 5)); const home = n.home; if (Math.hypot(home.x - n.x, home.z - n.z) > 0.3 && !n.folk) walkTo(n, home.x, home.z, dt, 1.2); }
    // look at the player when near and idle
    const dp = Math.hypot(P.x - n.x, P.z - n.z);
    if (dp < 5 && n.sp < 0.3) lookAt = tmp.set(P.x, ctx.hY(P.x, P.z) + 1.4, P.z).clone();
    if (!n.walk && n.kid === undefined && n.sp < 0.2 && n.follow < 0 && !n.folk && dp < 3.2) turnTo(n, Math.atan2(P.x - n.x, P.z - n.z), dt, 2);
    n.av.root.position.set(n.x, ctx.hY(n.x, n.z), n.z); n.av.root.rotation.y = n.yaw;
    n.av.update(dt, { speed: n.sp, lookAt });
  }
  // the woodcutter swings his axe at a dry tree while waiting for help
  function hattabWork(dt) {
    const h = T.npcs.hattab; if (!h || h.follow >= 0 || h.seat || h.goto) return;
    const st = STEPS[G.step]?.id; const t = T.world.dry.find(t => !G.world.got[t.id]);
    if (st !== "chop" || !t) { h.av.workDone = true; return; }
    const tx = t.x + 1.0, tz = t.z + 0.4; if (walkTo(h, tx, tz, dt, 1.2, 0.2) < 0.3) { turnTo(h, Math.atan2(t.x - h.x, t.z - h.z), dt, 6); h.chopT = (h.chopT || 0) + dt; if (h.chopT > 1.4) { h.chopT = 0; sfx.chop?.(0.45, ctx.dist(h)); } }
  }

  /* ---------- picnic scene: eggs on a cloth between the prince and his friend ---------- */
  T.eggs = (phase, a, b) => {
    // a, b: positions next to the two people on the angareeb; the cloth lies between them
    const c = T.sceneSeat; if (!c) return;
    const mid = new THREE.Vector3(c.x, c.y + 0.012, c.z), cl = T.cloth; cl.position.copy(mid); cl.visible = true;
    const at = (i, p, k = 1) => { const e = T.eggsOnCloth[i]; e.visible = true; e.userData.to = p.clone(); e.userData.k = k; };
    const ring = i => mid.clone().add(new THREE.Vector3(Math.cos(i * 2.1) * 0.08, 0.03, Math.sin(i * 2.1) * 0.08));
    if (phase === "show") { for (let i = 0; i < 3; i++) { at(i, ring(i)); T.eggsOnCloth[i].position.copy(ring(i)); } T.halves.forEach(h => { h.visible = false; }); sfx.tok?.(); }
    if (phase === "21") { at(0, b.clone().add(new THREE.Vector3(0, 0.03, -0.06))); at(1, b.clone().add(new THREE.Vector3(0.06, 0.03, 0.04))); at(2, a.clone().add(new THREE.Vector3(0, 0.03, 0))); sfx.tok?.(); }
    if (phase === "03") { for (let i = 0; i < 3; i++) at(i, b.clone().add(new THREE.Vector3(-0.05 + i * 0.06, 0.03, i % 2 ? 0.05 : -0.04))); sfx.tok?.(); }
    if (phase === "11") { at(0, a.clone().add(new THREE.Vector3(0, 0.03, 0))); at(1, b.clone().add(new THREE.Vector3(0, 0.03, 0))); sfx.tok?.(); }
    if (phase === "half") {
      const e = T.eggsOnCloth[2]; e.visible = false; const [h1, h2] = T.halves;
      h1.position.copy(mid).add(new THREE.Vector3(-0.02, 0.03, 0)); h2.position.copy(mid).add(new THREE.Vector3(0.02, 0.03, 0)); h1.rotation.set(0, 0, 0); h2.rotation.set(0, Math.PI, 0); h1.visible = h2.visible = true;
      h1.userData.to = a.clone().add(new THREE.Vector3(0.07, 0.03, 0.05)); h2.userData.to = b.clone().add(new THREE.Vector3(-0.07, 0.03, 0.05)); h1.userData.k = h2.userData.k = 1; sfx.crack?.();
    }
  };
  T.clearEggs = () => { T.cloth.visible = false; T.eggsOnCloth.forEach(e => { e.visible = false; e.userData.to = null; }); T.halves.forEach(h => { h.visible = false; h.userData.to = null; }); };
  function stepEggs(dt) {
    for (const e of [...T.eggsOnCloth, ...T.halves]) { const to = e.userData.to; if (!e.visible || !to) continue; const d = e.position.distanceTo(to); if (d < 0.004) { e.position.copy(to); continue; }
      const k = 1 - Math.exp(-dt * 5); e.position.lerp(to, k); e.position.y += Math.min(0.04, d) * 0.6 * k * 3; if (e.position.y > to.y + 0.1) e.position.y = to.y + 0.1; }
  }

  /* ---------- the scenes: seat the people, frame them, play the lines ---------- */
  T.startPicnic = (friendKey, seatKey, lines, done) => {
    const s = seatPos(seatKey); if (!s) return;
    const P = T.npcs.prince, F = T.npcs[friendKey];
    const c = Math.cos(s.ry), si = Math.sin(s.ry), off = (dx, dz = 0) => ({ x: s.x + dx * c + dz * si, z: s.z - dx * si + dz * c });
    const pa = off(-0.62), pb = off(0.62);
    // seats face the angareeb's local +z; turned people face that way
    P.follow = -1; F.follow = -1;
    P.seat = { x: pa.x, z: pa.z, y: s.y, yaw: s.ry }; F.seat = { x: pb.x, z: pb.z, y: s.y, yaw: s.ry };
    T.sceneSeat = { x: s.x, z: s.z, y: s.y };
    const A = new THREE.Vector3(off(-0.32).x, s.y, off(-0.32).z), B = new THREE.Vector3(off(0.32).x, s.y, off(0.32).z);
    // the player stands in front, facing them
    const fp = off(0, 1.9); ctx.player.place(fp.x, fp.z, s.ry + Math.PI);
    // camera low in front, a little to one side: both faces and the eggs between them, above the dialogue box
    ctx.cine({ from: (() => { const q = off(0.9, 3.4); return new THREE.Vector3(q.x, s.y + 0.85, q.z); })(), look: new THREE.Vector3(s.x, s.y + 0.05, s.z) });
    ctx.say(lines, () => { T.clearEggs(); P.seat = null; F.seat = null; ctx.cine(null); done?.(); }, { A, B });
  };

  /* ---------- quest: what can be done here ---------- */
  const near = (p, r) => Math.hypot(p.x - ctx.player.x, p.z - ctx.player.z) < r;
  T.interactables = () => {
    const out = [], st = STEPS[G.step]?.id, I = G.inv, N = NILE, npc = T.npcs;
    const talkTo = (key, label, act, r = 2.3) => { const n = npc[key]; if (n) out.push({ pos: V3(n.x, n.z), r, label, icon: "talk", act }); };
    if (st === "sultana") talkTo("sultana", "تحدّث مع السلطانة", () => ctx.say(SCENES.sultana, () => { bump(G.world, "sultana", ctx.pid); ctx.applyWorld(); ctx.pushNet(true); }));
    else if (st !== "crown") talkTo("sultana", "تحدّث", () => ctx.say([{ who: "sultana", t: st === "eggs" ? "الأعشاش تلمع بحلقة صفراء، والدجاج يحرسها… لا تخف منه!" : "بارك الله فيك يا صغيري." }]));
    for (const it of items) if (it.kind === "e" && !G.world.got[it.id] && (st === "eggs" || st === "sultana")) out.push({ pos: it.pos, r: 1.3, label: st === "eggs" ? "التقط البيضة" : "عُش دجاجة", icon: "egg", act: () => st === "eggs" && ctx.pickEgg(it), off: st !== "eggs" });
    const K = V3(N.kitchen.x, N.kitchen.z), Z = V3(N.zeer.x, N.zeer.z), M = V3(N.mat.x, N.mat.z);
    if (st === "potegg" && I.eggs) out.push({ pos: K, r: 2.0, label: "ضع البيض في القِدر", icon: "egg", act: () => { ctx.workAt(K, 0.9); I.eggs = 0; bump(G.world, "potegg", ctx.pid); sfx.tok?.(); floatText("البيض في القِدر"); ctx.updateInv(); ctx.applyWorld(); ctx.pushNet(true); } });
    if (st === "water" && !I.water) out.push({ pos: Z, r: 1.9, label: "اغرف الماء من الزير", icon: "drop", act: () => { ctx.workAt(Z, 0.9); I.water = 1; sfx.water(); floatText("امتلأ الكوز"); ctx.updateInv(); ctx.pushNet(true); } });
    if (st === "water" && I.water) out.push({ pos: K, r: 2.0, label: "اسكب الماء في القِدر", icon: "drop", act: () => { ctx.workAt(K, 0.9); I.water = 0; bump(G.world, "potwat", ctx.pid); sfx.water(); floatText(toAr(Math.min(GOALS.water, total(G.world, "potwat"))) + " / " + toAr(GOALS.water)); ctx.updateInv(); ctx.applyWorld(); ctx.pushNet(true); } });
    if (st === "fan") out.push({ pos: K, r: 2.0, label: "انفخ النار", icon: "fan", hold: true, act: () => { if (ctx.player.workT > 0) return; ctx.workAt(K, 0.7, "fan"); sfx.fan?.(); ctx.pushNet(true); setTimeout(() => { bump(G.world, "fan", ctx.pid); const n = total(G.world, "fan"); floatText(n >= GOALS.fan ? "غلى الماء! البيض ينضج" : toAr(Math.min(n, GOALS.fan)) + " / " + toAr(GOALS.fan)); ctx.applyWorld(); ctx.pushNet(true); }, 420); } });
    if (st === "pack") out.push({ pos: M, r: 1.9, label: "لُفّ صُرّة", icon: "bundle", act: () => { if (ctx.player.workT > 0) return; ctx.workAt(M, 0.9); ctx.crouch(0.9); bump(G.world, "pack", ctx.pid); I.bundles = Math.min(3, (I.bundles || 0) + 1); sfx.cloth?.(); floatText("صُرّة " + toAr(Math.min(GOALS.pack, total(G.world, "pack"))) + " / " + toAr(GOALS.pack)); ctx.updateInv(); ctx.applyWorld(); ctx.pushNet(true); } });
    // the prince at the gate
    if (st === "guess") talkTo("prince", "أعطِ الصُرَر لود السلطان", () => ctx.say(SCENES.guess, () => { bump(G.world, "guess", ctx.pid); npc.prince.follow = 0; ctx.applyWorld(); ctx.pushNet(true); }));
    // outings: call the friend, walk together, sit and open the bundle
    if (st === "tripa" || st === "tripb") {
      const fk = st === "tripa" ? "wazir" : "qadi", F = npc[fk], seatK = st === "tripa" ? "river" : "grove";
      if (npc.prince.follow < 0 && !npc.prince.seat) talkTo("prince", "هيّا يا ود السلطان", () => { npc.prince.follow = 0; sfx.join(); });
      if (F && F.follow < 0 && !F.seat) talkTo(fk, fk === "wazir" ? "ادعُ ود الوزير" : "ادعُ ود القاضي", () => ctx.say(SCENES[fk === "wazir" ? "callWazir" : "callQadi"], () => { F.follow = 1; if (npc.prince.follow < 0) npc.prince.follow = 0; }));
      const s = seatPos(seatK);
      if (F?.follow >= 0 && npc.prince.follow >= 0 && s) out.push({ pos: V3(s.x, s.z), r: 3.2, label: "اجلسوا وافتحوا الصُرّة", icon: "bundle", act: () => { if (!followersHere(s, 7)) { toast("انتظر صاحبيك حتى يصلا"); return; } T.startPicnic(fk, seatK, SCENES[st], () => { bump(G.world, st, ctx.pid); I.bundles = Math.max(0, (I.bundles || 0) - 1); F.follow = -1; F.goto = F.home.clone(); npc.prince.follow = 0; if (st === "tripb") meetTajir(s); ctx.updateInv(); ctx.applyWorld(); ctx.pushNet(true); }); } });
    }
    if (st === "chop" || st === "load") {
      if (npc.prince.follow < 0 && !npc.prince.seat && !T.princeAtWoods) talkTo("prince", "هيّا إلى الغابة", () => { npc.prince.follow = 0; sfx.join(); });
      if (!T.metHattab && near(npc.hattab, 6)) talkTo("hattab", "سلّم على ود الحطّاب", () => ctx.say(SCENES.callHattab, () => { T.metHattab = true; }));
      const pile = T.world.woodpile;
      if (st === "chop" && T.metHattab && I.tool !== "axe") out.push({ pos: V3(pile.x, pile.z), r: 2.0, label: "خذ الفأس", icon: "axe", act: () => { I.tool = "axe"; sfx.pick(); floatText("أخذت الفأس"); ctx.pushNet(true); } });
      if (st === "chop" && I.tool === "axe") for (const t of T.world.dry) if (!G.world.got[t.id]) out.push({ pos: V3(t.x, t.z), r: 1.9, label: "اقطع", icon: "axe", hold: true, act: () => chop(t) });
      if (st === "load") {
        for (const t of T.world.dry) if (G.world.got[t.id] && !G.world.got["l" + t.id.slice(1)] && !I.wood) out.push({ pos: V3(t.x, t.z), r: 2.0, label: "احمل الحطب", icon: "wood", act: () => { ctx.workAt(V3(t.x, t.z), 0.6); G.world.got["l" + t.id.slice(1)] = 1; I.wood = 3; ctx.carried(); sfx.pick(); ctx.updateInv(); ctx.applyWorld(); ctx.pushNet(true); } });
        if (I.wood) out.push({ pos: T.donkey.pos, r: 2.0, label: "حمّل الحطب على الحمار", icon: "wood", act: () => { ctx.workAt(T.donkey.pos, 0.9); I.wood = 0; ctx.carried(); bump(G.world, "load", ctx.pid); sfx.wood?.(); floatText("على الحمار: " + toAr(Math.min(GOALS.load, total(G.world, "load"))) + " / " + toAr(GOALS.load)); ctx.updateInv(); ctx.applyWorld(); ctx.pushNet(true); } });
      }
    }
    if (st === "tripc") { const s = seatPos("woods"); out.push({ pos: V3(s.x, s.z), r: 3.2, label: "اجلسوا وافتحوا الصُرّة", icon: "bundle", act: () => { npc.hattab.goto = null; T.startPicnic("hattab", "woods", SCENES.tripc, () => { bump(G.world, "tripc", ctx.pid); I.bundles = 0; npc.hattab.follow = 1; npc.prince.follow = 0; ctx.updateInv(); ctx.applyWorld(); ctx.pushNet(true); }); } }); }
    if (st === "crown") talkTo("sultana", "أخبر السلطانة", () => { for (const k of ["prince", "hattab"]) { const n = npc[k]; n.follow = -1; n.goto = null; } stand(); ctx.cine({ from: new THREE.Vector3(N.throne.x + 3.2, ctx.hY(N.throne.x, N.throne.z) + 1.9, N.throne.z - 5.6), look: new THREE.Vector3(N.throne.x, ctx.hY(N.throne.x, N.throne.z) + 1.3, N.throne.z - 1.6) });
      ctx.say(SCENES.crown, () => { bump(G.world, "crown", ctx.pid); T.party = 6; ctx.cine(null); ctx.applyWorld(); ctx.pushNet(true); }); }, 3.6);
    return out;
  };
  // the chief merchant's son passes by on the way back, and looks down at the last bundle
  function meetTajir(s) {
    const m = T.npcs.tajir, P = ctx.player, a = P.yaw, [x, z] = ctx.collide(P.x, P.z, P.x - Math.sin(a) * 2.4, P.z - Math.cos(a) * 2.4, 0.3); if (!m) return;
    m.x = x; m.z = z; m.yaw = Math.atan2(P.x - x, P.z - z); ctx.say(SCENES.tajir, () => { m.goto = m.home.clone(); });
  }
  function followersHere(s, r) { return T.followers().every(n => Math.hypot(n.x - s.x, n.z - s.z) < r); }
  function stand() { // the prince and the woodcutter stand before the Sultana, beside the empty throne
    const N = NILE, M = T.npcs.sultana; M.x = N.throne.x; M.z = N.throne.z - 2.0; M.yaw = Math.PI; M.home.set(M.x, 0, M.z);
    const P = T.npcs.prince, H = T.npcs.hattab;
    P.x = N.throne.x - 0.8; P.z = N.throne.z - 3.4; P.yaw = 0; H.x = N.throne.x + 0.8; H.z = N.throne.z - 3.4; H.yaw = 0;
    const p = ctx.player; p.place(N.throne.x + 2.2, N.throne.z - 4.6, -0.5);
  }
  function chop(t) {
    if (ctx.player.workT > 0) return;
    ctx.workAt(V3(t.x, t.z), 0.75, "axe"); ctx.pushNet(true);
    setTimeout(() => { sfx.chop?.(1); ctx.vibrate?.(30); t.hits = (t.hits || 0) + 1; t.obj.rotation.z = 0.03 * Math.sin(t.hits * 2); bump(G.world, "chop", ctx.pid);
      const mine = T.world.dry.indexOf(t), n = total(G.world, "chop"); if (n >= (mine + 1) * 4) { G.world.got[t.id] = 1; sfx.fall?.(); floatText("سقطت الشجرة!"); } else floatText(toAr(Math.min(n, GOALS.chop)) + " / " + toAr(GOALS.chop));
      ctx.applyWorld(); ctx.pushNet(true); }, 430);
  }

  /* ---------- world state → visuals ---------- */
  T.apply = first => {
    const w = G.world, st = STEPS[G.step]?.id;
    // the pot: water level and steam, boiling once the fire has been fanned
    const fanN = total(w, "fan"); T.world.pot?.set({ water: total(w, "potwat") > 0, cooked: Math.min(1, fanN / GOALS.fan) * 0.3 });
    if (T.world.fire) T.world.fire.userData.level = st === "fan" || st === "pack" ? 0.35 + 0.65 * Math.min(1, fanN / GOALS.fan) : 0.25;
    // dry trees fall once cut, their wood carried away bit by bit
    for (const t of T.world.dry) { const cut = !!w.got[t.id]; t.obj.visible = !cut || !w.got["l" + t.id.slice(1)]; if (cut && !t.down) { t.down = true; t.obj.rotation.z = 1.45; t.obj.position.y -= 0.2; } }
    T.donkey.load.children.forEach((c, i) => { c.visible = i < total(w, "load") * 3; });
    // where the people are, from the progress (e.g. after a reload)
    const P = T.npcs.prince; if (!P) return;
    const atGate = ["sultana", "eggs", "potegg", "water", "fan", "pack", "guess"].includes(st);
    if (first && !atGate) { P.follow = st === "crown" ? 0 : -1; if (st === "crown") T.npcs.hattab.follow = 1; }
    if (first && (st === "chop" || st === "load" || st === "tripc")) { T.metHattab = true; P.follow = 0; P.x = NILE.woods.x - 1; P.z = NILE.woods.z + 2; }
  };
  T.goalPos = () => {
    const st = STEPS[G.step]?.id, I = G.inv, N = NILE, npc = T.npcs;
    if (!st) return null;
    if (st === "sultana") return npc.sultana;
    if (st === "eggs") { let b = null, bd = 1e9; for (const it of items) if (it.kind === "e" && !G.world.got[it.id]) { const d = Math.hypot(it.pos.x - ctx.player.x, it.pos.z - ctx.player.z); if (d < bd) { bd = d; b = it.pos; } } return b; }
    if (st === "potegg" || st === "fan") return N.kitchen;
    if (st === "water") return I.water ? N.kitchen : N.zeer;
    if (st === "pack") return N.mat;
    if (st === "guess") return npc.prince;
    if (st === "tripa" || st === "tripb") { const F = npc[st === "tripa" ? "wazir" : "qadi"]; if (npc.prince.follow < 0) return npc.prince; if (F.follow < 0) return F; const s = seatPos(st === "tripa" ? "river" : "grove"); return s; }
    if (st === "chop") { if (npc.prince.follow < 0 && !T.metHattab) return npc.prince; if (!T.metHattab) return npc.hattab; if (I.tool !== "axe") return T.world.woodpile; return T.world.dry.find(t => !G.world.got[t.id]); }
    if (st === "load") return I.wood ? T.donkey.pos : T.world.dry.find(t => G.world.got[t.id] && !G.world.got["l" + t.id.slice(1)]);
    if (st === "tripc") return seatPos("woods");
    if (st === "crown") return N.throne;
    return null;
  };
  // what the local player shows in hand: eggs in the basket, bundles, the water cup, the fan, the axe, wood
  T.gear = () => {
    const I = G.inv, st = STEPS[G.step]?.id, P = ctx.player;
    const tool = P.workT > 0 && P.tool === "fan" ? 5 : I.tool === "axe" && (st === "chop") ? 6 : 0;
    return { eggs: Math.min(9, I.eggs || 0), bundle: Math.min(3, I.bundles || 0), bucket: st === "water" ? (I.water ? 2 : 1) : 0, tool, wood: I.wood || 0 };
  };
  T.tick = (dt, P) => {
    for (const n of Object.values(T.npcs)) stepNpc(n, dt, P);
    hattabWork(dt); stepEggs(dt);
    const th = [{ x: P.x, z: P.z, sp: P.sp }]; for (const h of T.hens) h.update(dt, th, 3.2);
    T.donkey.m.update(dt, 0);
    // clucking now and then from the coop, a rooster crow once in a while, louder when near
    T.cluckT = (T.cluckT || 2) - dt; if (T.cluckT <= 0) { T.cluckT = 2 + Math.random() * 5; const d = Math.hypot(P.x - NILE.coop.x, P.z - NILE.coop.z); if (d < 26) sfx.cluck?.(Math.max(0.05, 1 - d / 26)); }
    T.crowT = (T.crowT ?? 25) - dt; if (T.crowT <= 0) { T.crowT = 50 + Math.random() * 60; const d = Math.hypot(P.x - NILE.coop.x, P.z - NILE.coop.z); sfx.rooster?.(Math.max(0.08, 1 - d / 60)); }
    // the celebration: ululation and drums, everyone cheering
    if (T.party > 0) { const was = T.party; T.party -= dt; if (Math.floor(was) !== Math.floor(T.party)) { sfx.zaghrouta?.(); sfx.drums?.(); for (const k of ["sultana", "prince", "hattab"]) T.npcs[k]?.av.emote(k === "sultana" ? "clap" : "cheer"); } }
  };
  T.speakers = key => T.npcs[key]?.av;
  T.nest = it => it.obj.userData.egg;
  return T;
}
