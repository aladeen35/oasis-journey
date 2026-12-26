// الحكاية الثالثة: «يا حمام يا دمام» — follows the tale in «الأحاجي السودانية» (pp. 27–36), in our own words and softened:
// nobody is hurt or killed. Maryam's friend Fatima, the ghoul's daughter, lent her embers from her father's fire; the ghoul
// followed the tracks and Maryam's seven brothers beat him. In her grief Fatima turned the brothers into bulls and Maryam
// into a white dove, each with a small enchanted thorn. Maryam's little son (the player) gathers grain, herds the bulls to
// the great tree, sings «يا حمام يا دمام، أمّي ورا ولا قدّام؟» until his mother answers «أمّك قدّام», and draws the thorn from
// her head. The Sultan, his father, makes Fatima free the brothers, then pardons her because she grieved for her father.
import * as THREE from "three";
import { total, count } from "../core/quests.js";
import { DOVES, Bull, Bird, berseemBundle } from "../world/doves.js";
import { CAST } from "../actors/cast.js";

export const TALE_ID = "doves";
export const TALE_TITLE = "الحكاية الثالثة · يا حمام يا دمام";
export const CHAPTER = "قرية الحمام";
export const GOALS = { grain: 7, feed: 7, crows: 3, song: 3 };
const S = (id, title, hint, target, done, extra = {}) => ({ id, title, hint, target, done, ...extra });
export const STEPS = [
  S("aunt", "كلّم عمّتك زينب", "العمّة عند بيتها ذي الباب الأزرق قرب الساحة", "aunt", w => total(w, "daunt") >= 1),
  S("grain", "اجمع سبع حفنات حبّ", "الحبّ متناثر في القرية، يلمع بحلقة بيضاء. به تنزل الحمامة من الشجرة", "grain", w => count(w, "q") >= GOALS.grain, { goal: GOALS.grain, have: w => count(w, "q") }),
  S("healer", "زُر الشيخة نفيسة الحكيمة", "كوخها العشبي غرب القرية", "healer", w => total(w, "dheal") >= 1),
  S("feed", "أطعم الثيران السبعة برسيمًا", "احشّ البرسيم من الحقل الأخضر قرب النهر، ثم أطعم كل ثور في الزريبة شرق القرية", "feed", w => total(w, "dfeed") >= GOALS.feed, { goal: GOALS.feed, have: w => total(w, "dfeed") }),
  S("herd", "قُد الثيران إلى الشجرة الكبيرة", "الثيران تتبعك الآن. امشِ بها إلى شجرة الحراز الكبيرة شمال الساحة", "tree", w => total(w, "dherd") >= 1),
  S("crows", "اطرد غربان بنت الغول", "الغربان تنزل حول الشجرة لتخيف الحمام. اقترب من الغراب واطرده", "crows", w => total(w, "dcrow") >= GOALS.crows, { goal: GOALS.crows, have: w => total(w, "dcrow") }),
  S("song", "غنِّ للحمام: يا حمام يا دمام", "قف تحت الشجرة واضغط «غنِّ» مع كل حمامة تصل إلى الدائرة", "tree", w => total(w, "dsong") >= GOALS.song, { goal: GOALS.song, have: w => total(w, "dsong") }),
  S("free", "انزع الشوكة من رأس الحمامة", "الحمامة البيضاء نزلت تلقط الحبّ عند جذع الشجرة. اقترب منها برفق", "tree", w => total(w, "dfree") >= 1),
  S("witch", "كلّموا فاطمة بنت الغول", "بيتها ذو الباب البنفسجي شرق القرية. الثيران والسلطان معك", "witch", w => total(w, "dwitch") >= 1),
  S("feast", "عودوا إلى العمّة", "العمّة تنتظر عند بيتها", "aunt", w => total(w, "dfeast") >= 1),
];
export const INTRO = [
  { who: "grandma", t: "حجيتكم ما بجيتكم…", reply: "خيرًا جانا وجاكم" },
  { who: "grandma", t: "كان في قرية على شاطئ النيل بنتٌ اسمها مريم السمحة، ولها سبعة إخوان يحبّونها ويحرسونها." },
  { who: "grandma", t: "وكانت لها صديقة اسمها فاطمة بنت الغول، تحبّ الناس بخلاف أبيها." },
  { who: "grandma", t: "وفي بيت مريم بنتٌ صغيرة ربّاها الإخوان، اسمها مريمية. جرحتها كلمة من فاطمة، فصارت كل يوم تصبّ الماء على النار وتقول: النار ماتت يا أختي." },
  { who: "grandma", t: "فتعطي فاطمة صديقتها جمرةً من جمرات أبيها السبع. والغول يعدّها كل ليلة، فيتبع الأثر ويخطف واحدة من غنم مريم." },
  { who: "grandma", t: "وفي الليلة السابعة كمن له الإخوان السبعة، وغلبوه بضربة واحدة، فلم يرجع بعدها." },
  { who: "grandma", t: "فحزنت فاطمة على أبيها حزنًا أعمى، ووضعت شوكة سحرٍ في رأس كل أخٍ من الإخوان، فصاروا ثيرانًا." },
  { who: "grandma", t: "وتزوّجت مريم السلطان بشرطٍ واحد: راحة الثيران. ثم جاءتها فاطمة تمشّط شعرها، فخبّأت فيه شوكة… فطارت مريم حمامةً بيضاء." },
  { who: "grandma", t: "وبقي ولد مريم والسلطان عند عمّته… وأنتم الليلة ولدُ مريم. تعالوا ندخل الحكاية." },
];
export function outro() {
  return [
    { who: "grandma", t: "ورجعت مريم إلى ولدها، ورجع الإخوان السبعة إلى بيتهم وأهلهم." },
    { who: "grandma", t: "ورجعت بنت الغول إلى بلدها، وعفوا عنها لأنها غضبت لموت أبيها. فالحزن يُفهَم، والأذى يُصلَح." },
    { who: "grandma", t: "والحكمة يا أحبابي: الأهل سندٌ لا ينكسر، وصوت الولد يعرفه قلب أمّه ولو صارت حمامة." },
    { who: "grandma", t: "وانتهت الحُجوة… وانحترت وانبترت في جُحر الصغيّر فينا!", act: "clap" },
  ];
}
const BROS = [["محمد", "#1F6D6A"], ["أحمد", "#B03A2E"], ["عثمان", "#E9B85A"], ["علي", "#6B3F8C"], ["حسن", "#2F5D8A"], ["الطيّب", "#1f7a5a"], ["النور", "#C8501E"]];
const SCENES = {
  aunt: [
    { who: "aunt", t: "يا ولدي، اليوم أحكي لك الحقيقة. أمّك مريم السمحة لم تسافر… سحرتها فاطمة بنت الغول حمامةً بيضاء، من حزنها على أبيها." },
    { who: "aunt", t: "وأخوالك السبعة صاروا ثيرانًا في الزريبة. في رقبة كل ثور خرز بلون صاحبه." },
    { who: "aunt", t: "اذهب إلى الشيخة نفيسة الحكيمة في كوخها غرب القرية، وفي الطريق اجمع سبع حفنات حبّ؛ ستحتاجها." },
  ],
  healer: [
    { who: "healer", t: "تعال يا ولدي، أعرف لماذا جئت." },
    { who: "healer", t: "السحر في شوكةٍ صغيرة في الرأس. من نُزعت شوكته رجع كما كان.", act: "think" },
    { who: "healer", t: "أطعم الثيران برسيمًا أخضر من الحقل فتتبعك إلى الشجرة. ثم غنِّ: يا حمام يا دمام، أمّي ورا ولا قدّام؟" },
    { who: "healer", t: "ومن ردّت عليك من الحمام فهي أمّك. ضع لها الحبّ حتى تنزل، ثم انزع الشوكة برفق." },
    { who: "healer", t: "أمّا شوك الثيران فلا ينزعه إلا اليد التي وضعته. واحذر غربان بنت الغول." },
  ],
  crowsCome: [{ who: "narr", t: "وطارت من بيت بنت الغول غربانٌ سود، تنزل حول الشجرة لتُخيف الحمام." }],
  song1: [{ who: "narr", t: "طار الحمام دورةً حول الشجرة… ولم تُجب حمامة. غنِّ مرة أخرى." }],
  song2: [{ who: "dove", t: "قُوو… أمّك قدّام، أمّك قدّام! على الغصن العالي، وفي رأسها شوكة." }],
  song3: [{ who: "mdove", t: "أمّك قدّام، أمّك قدّام يا غلام! وا شوقي عليك، وعلى السبع تيران…", fx: "descend" }],
  free: [
    { who: "narr", t: "نثرتَ الحبّ على الأرض، فنزلت الحمامة تلقطه حبّةً حبّة. وفي رأسها شوكةٌ صغيرة…", fx: "grain" },
    { who: "narr", t: "مددتَ يدك برفق، ونزعتَ الشوكة…", fx: "thorn" },
    { who: "narr", t: "فارتجف ريشها، وصارت امرأةً في ثوبٍ جميل: مريم السمحة!", fx: "maryam" },
    { who: "maryam", t: "يا ولدي! يا نور عيني! كنتُ أسمعك كل صباح.", act: "cheer" },
    { who: "sultan", t: "مريم! لو أخبرتِني من أول يوم… أنا أعرف سرّ الغول، وخاتمي هذا يقدر على سحر بنته.", fx: "sultan" },
    { who: "maryam", t: "وإخواني ما زال الشوك في رؤوسهم، ولا تنزعه إلا فاطمة. هيّا إليها، ولتمشِ الثيران معنا." },
  ],
  witch: [
    { who: "maryam", t: "السلام عليكِ يا فاطمة. جئنا إليكِ، ومعي لكِ موية ليمون." },
    { who: "witch", t: "مريم؟ تراكِ طيّبة وشديدة! لا… خلّوني أمشي، ولا أرجع مرة ثانية.", act: "shrug" },
    { who: "sultan", t: "لن تمشي حتى تداوي هذه الثيران. وهذا الخاتم في يدي." },
    { who: "witch", t: "كنتِ صديقتي يا مريم… لكنّ حزني على أبي أعماني.", act: "think" },
    { who: "narr", t: "ومدّت يدها، ونزعت الشوك شوكةً بعد شوكة، فانحلّ السحر عن الإخوان السبعة.", fx: "brothers" },
    { who: "bro0", t: "مريم! رجعنا يا أختي! والولد كبر وصار شجاعًا.", act: "cheer" },
    { who: "bro1", t: "وهذه؟ أنتركها تمشي بعد ما فعلت بنا؟" },
    { who: "sultan", t: "خلّوها، لأنها غضبت لموت أبيها. ارجعي إلى بلدك يا فاطمة، ولا تؤذي أحدًا.", act: "wave" },
    { who: "narr", t: "ومشت بنت الغول نحو الخلاء، ولم يروها بعد ذلك أبدًا.", fx: "witchgo" },
  ],
  feast: [
    { who: "aunt", t: "مريم! يا حبيبتي! والإخوان السبعة!", act: "clap", fx: "maryamiya" },
    { who: "maryam", t: "بفضل ولدي وصوته الحلو رجعنا." },
    { who: "maryamiya", t: "سامحوني… جرحتني كلمة فأذيتُ من ربّاني. من اليوم أحرس النار، ولا أتركها تموت." },
    { who: "maryam", t: "تعالي يا صغيرتي، بيتنا بيتك.", act: "wave" },
    { who: "aunt", t: "اليوم فرح! هاتوا العصيدة والدلوكة!", party: true },
    { who: "narr", t: "وانطلقت الزغاريد، وطار الحمام فوق القرية فرحًا." },
  ],
};
export const NAMES = { dove: "حمامة رمادية", mdove: "الحمامة البيضاء", bro0: "الخال محمد", bro1: "الخال أحمد" };
// the song: «يا حمام يا دمام، أمّي ورا ولا قدّام؟» — eight sung notes per round, in beats at 96 bpm
const SONG = { notes: ["A4", "B4", "A4", "F#4", "D5", "B4", "A4", "E4"], beats: [0, 0.5, 1.5, 2, 3, 3.5, 4, 4.5], words: ["يا", "حمام", "يا", "دمام", "أمّي", "ورا", "ولّا", "قدّام؟"], bpm: 96 };

export function createTale(ctx) {
  const { scene, G, sfx, lib, Avatar, QS, addItem, items, toast, floatText, bump, toAr } = ctx;
  const T = { npcs: {}, scenes: SCENES, bulls: [], doves: [], crows: [], song: null };
  const V3 = (x, z) => new THREE.Vector3(x, 0, z);
  const st = () => STEPS[G.step]?.id;
  const kid = () => !!ctx.settings?.kid;

  // a handful of golden grain spilled on the ground
  function grain(n, R) {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.016, 7, 5), new THREE.MeshStandardMaterial({ color: 0xe8b64a, roughness: 0.6 }), n), M4 = new THREE.Matrix4(), g = new THREE.Group();
    for (let i = 0; i < n; i++) { const a = i * 2.4, d = R * Math.sqrt(i / n), pile = Math.max(0, 1 - d / R) * R * 0.35; M4.makeScale(1, 0.8, 1.35).setPosition(Math.cos(a) * d, 0.02 + pile, Math.sin(a) * d); m.setMatrixAt(i, M4); }
    m.castShadow = true; g.add(m); return g;
  }

  /* ---------- build ---------- */
  T.build = async world => {
    T.world = world;
    for (const f of world.feathers) { f.obj.clear(); f.obj.add(grain(26, 0.13)); addItem(f.id, "q", f.obj); }
    T.seed = grain(40, 0.3); T.seed.visible = false; scene.add(T.seed);
    // seven bulls in the pen, each with its brother's coloured beads
    for (let i = 0; i < 7; i++) { const b = new Bull(i); const a = i / 7 * Math.PI * 2; const bl = { b, i, x: DOVES.pen.x + Math.cos(a) * 4, z: DOVES.pen.z + Math.sin(a) * 4, yaw: a + 2, sp: 0, fed: false, follow: -1, wanderT: Math.random() * 4 }; bl.home = V3(bl.x, bl.z); scene.add(b.root); T.bulls.push(bl); ctx.colliders.push(bl.col = { x: bl.x, z: bl.z, r: 0.8 }); }
    // doves perched in the great tree and on the dovecote; the white dove with the enchanted thorn on the highest branch
    const tr = DOVES.tree, th = ctx.hY(tr.x, tr.z), perches = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.3, r = 1.6 + (i % 3) * 0.9; perches.push(new THREE.Vector3(tr.x + Math.cos(a) * r, th + 6.2 + (i % 4) * 0.5, tr.z + Math.sin(a) * r)); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.2, y = 2.2 + (i % 3) * 1.1, r = 1.8 - 0.75 * (y / 5.2) + 0.55; perches.push(new THREE.Vector3(DOVES.cote.x + Math.cos(a) * r, ctx.hY(DOVES.cote.x, DOVES.cote.z) + y + 0.08, DOVES.cote.z + Math.sin(a) * r)); }
    perches.forEach((p, i) => { const d = new Bird({ white: i % 4 === 0 }); d.home = p.clone(); d.pos.copy(p); d.yaw = Math.random() * 6; d.ph = Math.random() * 6; scene.add(d.root); T.doves.push(d); });
    T.mdove = new Bird({ white: true }); T.mdove.home = new THREE.Vector3(tr.x + 0.6, th + 8.4, tr.z - 0.4); T.mdove.pos.copy(T.mdove.home); scene.add(T.mdove.root);
    T.mdove.body.scale.setScalar(1.15);
    T.thorn = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.075, 7), new THREE.MeshStandardMaterial({ color: 0x3a1c10, roughness: 0.5 })); T.thorn.position.set(0, 0.125, 0.085); T.thorn.rotation.x = -0.35; T.mdove.body.add(T.thorn);
    for (let i = 0; i < 3; i++) { const c = new Bird({ crow: true }); c.pos.set(DOVES.witchHouse.x, -50, DOVES.witchHouse.z); c.state = "away"; c.i = i; scene.add(c.root); T.crows.push(c); }
    // the berseem bundle on the head
    T.fodder = berseemBundle(); T.fodder.visible = false; scene.add(T.fodder);
    // a puff of feathers for the transformations
    const dc = document.createElement("canvas"); dc.width = dc.height = 64; const dg = dc.getContext("2d"), gr = dg.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(1, "rgba(255,255,255,0)"); dg.fillStyle = gr; dg.fillRect(0, 0, 64, 64);
    T.puff = []; const pm = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(dc), transparent: true, depthWrite: false, opacity: 0 });
    for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(pm.clone()); s.visible = false; scene.add(s); T.puff.push(s); }
    // the people (Maryam and the brothers appear only when the spell breaks)
    const spawn = async (key, spec, x, z, yaw, extra = {}) => { const a = new Avatar(lib, { ...spec }, { shadows: !!QS.shadows }); await a.load(); scene.add(a.root); const n = { key, av: a, x, z, yaw, sp: 0, home: V3(x, z), follow: -1, ...extra }; T.npcs[key] = n; place(n); return n; };
    await Promise.all([
      spawn("aunt", CAST.aunt, DOVES.aunt.x, DOVES.aunt.z, Math.PI),
      spawn("healer", CAST.healer, DOVES.healer.x, DOVES.healer.z, 0.9),
      spawn("witch", CAST.witch, DOVES.witch.x, DOVES.witch.z, Math.PI + 0.4),
      spawn("maryam", CAST.maryam, DOVES.tree.x, DOVES.tree.z + 2, 0, { hidden: true }),
      spawn("sultan", CAST.sultan, DOVES.tree.x - 6, DOVES.tree.z + 9, 2.6, { hidden: true }),
      spawn("maryamiya", CAST.maryamiya, DOVES.aunt.x - 1.15, DOVES.aunt.z - 0.35, Math.PI, { hidden: true }),
      ...BROS.map(([name, col], i) => spawn("bro" + i, { id: ["m-villager", "m-sudan-jalabiya", "m-qadi-son", "m-wazir-son", "m-villager", "m-hattab-son", "m-sudan-jalabiya"][i], kind: "man", name: "الخال " + name, color: col, acc: i === 5 ? [] : ["imma", "shawl:" + col], h: 0.95 + (i % 3) * 0.03 }, 0, 0, 0, { hidden: true })),
    ]);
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
    if (n.gone) { n.av.root.visible = false; return; }
    n.av.root.visible = !n.hidden; if (n.hidden) return;
    if (n.follow >= 0) {
      const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), side = n.follow % 2 ? -1 : 1, back = 1.6 + Math.floor(n.follow / 2) * 1.1, tx = P.x - fx * back + fz * side, tz = P.z - fz * back - fx * side, far = Math.hypot(tx - n.x, tz - n.z);
      n.stuckT = far > 5 && n.sp < 0.9 ? (n.stuckT || 0) + dt : 0; if (far > 16 || n.stuckT > 1.2) { [n.x, n.z] = ctx.collide(tx, tz, tx - fx * 1.5, tz - fz * 1.5, 0.3); n.stuckT = 0; n.sp = 0; }
      walkTo(n, tx, tz, dt, far > 4 ? 3.2 : Math.max(1.3, P.sp * 1.05), 0.5);
    } else if (n.goto) { if (walkTo(n, n.goto.x, n.goto.z, dt, 1.3, 0.2) < 0.25) { n.goto = null; n.then?.(); n.then = null; } }
    else n.sp += (0 - n.sp) * (1 - Math.exp(-dt * 5));
    let lookAt = null; const dp = Math.hypot(P.x - n.x, P.z - n.z);
    if (dp < 5 && n.sp < 0.3) { lookAt = new THREE.Vector3(P.x, ctx.hY(P.x, P.z) + 1.2, P.z); if (n.follow < 0 && !n.goto && dp < 3.2) turnTo(n, Math.atan2(P.x - n.x, P.z - n.z), dt, 2); }
    place(n); n.av.update(dt, { speed: n.sp, lookAt });
  }

  /* ---------- bulls: grazing in the pen, following once fed, grazing round the tree after ---------- */
  function stepBulls(dt, P) {
    const fed = T.bulls.filter(b => b.follow >= 0);
    for (const bl of T.bulls) {
      if (bl.gone) { bl.col.r = 0; bl.b.root.visible = false; continue; }
      let sp = 0;
      if (bl.follow >= 0) {
        const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), row = Math.floor(bl.follow / 2), side = bl.follow % 2 ? -1.2 : 1.2, back = 2.6 + row * 2.0;
        const tx = P.x - fx * back + fz * side, tz = P.z - fz * back - fx * side, far = Math.hypot(tx - bl.x, tz - bl.z);
        bl.stuckT = far > 6 && bl.sp < 0.8 ? (bl.stuckT || 0) + dt : 0; if (far > 18 || bl.stuckT > 1.5) { [bl.x, bl.z] = ctx.collide(tx, tz, tx - fx, tz - fz, 0.8); bl.stuckT = 0; }
        const d = walkTo(bl, tx, tz, dt, far > 4 ? 3.0 : Math.max(1.1, P.sp), 0.6, 0.75); sp = bl.sp; void d;
      } else if (bl.goto) { if (walkTo(bl, bl.goto.x, bl.goto.z, dt, 1.0, 0.3, 0.75) < 0.35) bl.goto = null; sp = bl.sp; }
      else { bl.wanderT -= dt; if (bl.wanderT <= 0) { bl.wanderT = 4 + Math.random() * 5; const c = bl.atTree ? DOVES.tree : DOVES.pen, rr = bl.atTree ? 7 : 4.5, a = Math.random() * Math.PI * 2; bl.goto = V3(c.x + Math.cos(a) * rr * (0.6 + Math.random() * 0.4), c.z + Math.sin(a) * rr * (0.6 + Math.random() * 0.4)); } bl.sp *= 0.9; }
      bl.col.x = bl.x; bl.col.z = bl.z; bl.col.r = bl.follow >= 0 ? 0 : 0.8;
      bl.b.root.position.set(bl.x, ctx.hY(bl.x, bl.z), bl.z); bl.b.root.rotation.y = bl.yaw; bl.b.root.visible = !bl.gone; bl.b.update(dt, sp);
    }
    // all seven at the tree: they settle and graze round it
    if (st() === "herd" && fed.length === 7 && Math.hypot(P.x - DOVES.tree.x, P.z - DOVES.tree.z) < 9 && fed.every(b => Math.hypot(b.x - DOVES.tree.x, b.z - DOVES.tree.z) < 14)) {
      for (const b of T.bulls) { b.follow = -1; b.atTree = true; b.wanderT = 0; }
      bump(G.world, "dherd", ctx.pid); sfx.done(); ctx.applyWorld(); ctx.pushNet(true); ctx.say(SCENES.crowsCome, () => releaseCrows());
    }
  }

  /* ---------- doves and crows ---------- */
  function stepBirds(dt, P) {
    for (const d of T.doves) {
      d.ph += dt * 0.3;
      if (T.flock > 0) { const a = d.ph * 2.5 + d.home.x, r = 6 + Math.sin(d.ph) * 2; d.flying = true; d.pos.set(DOVES.tree.x + Math.cos(a) * r, d.home.y + 2 + Math.sin(a * 2) * 1.2, DOVES.tree.z + Math.sin(a) * r); d.yaw = -a; }
      else if (d.flying) { const v = d.home.clone().sub(d.pos); const l = v.length(); if (l < 0.1) { d.flying = false; d.pos.copy(d.home); } else d.pos.addScaledVector(v.normalize(), Math.min(l, dt * 5)); d.yaw = Math.atan2(v.x, v.z); }
      else { d.peck = Math.sin(d.ph * 3) > 0.7; if (Math.random() < dt * 0.02) { d.flying = true; } }
      d.update(dt);
    }
    T.flock = Math.max(0, (T.flock || 0) - dt);
    // the white dove: on her branch, or down at the foot of the tree once she has answered
    const m = T.mdove; if (m.target) { const v = m.target.clone().sub(m.pos), l = v.length(); m.flying = l > 0.05; if (l > 0.05) { m.pos.addScaledVector(v.normalize(), Math.min(l, dt * 3)); m.yaw = Math.atan2(v.x, v.z); } }
    m.update(dt); m.root.visible = !m.gone;
    // crows: circle, land near the tree and peck, fly off when shooed
    for (const c of T.crows) {
      c.t2 = (c.t2 || 0) + dt;
      if (c.state === "circle") { const a = c.t2 * 0.9 + c.i * 2.1, r = 7; c.flying = true; c.pos.set(DOVES.tree.x + Math.cos(a) * r, ctx.hY(DOVES.tree.x, DOVES.tree.z) + 4 + Math.sin(a * 1.7), DOVES.tree.z + Math.sin(a) * r); c.yaw = -a; if (c.t2 > 3 + c.i * 2.5) { c.state = "land"; c.land = V3(DOVES.tree.x + Math.cos(a) * 4.5, DOVES.tree.z + Math.sin(a) * 4.5); c.land.y = ctx.hY(c.land.x, c.land.z) + 0.08; } }
      else if (c.state === "land") { const v = c.land.clone().sub(c.pos), l = v.length(); if (l < 0.1) { c.state = "ground"; c.flying = false; c.t2 = 0; T.flock = 2; sfx.caw?.(); } else { c.pos.addScaledVector(v.normalize(), Math.min(l, dt * 6)); c.yaw = Math.atan2(v.x, v.z); } }
      else if (c.state === "ground") { c.peck = true; if (c.t2 > 6) { c.state = "circle"; c.t2 = 0; } }
      else if (c.state === "flee") { c.flying = true; const to = new THREE.Vector3(DOVES.witchHouse.x, 18, DOVES.witchHouse.z), v = to.sub(c.pos), l = v.length(); c.pos.addScaledVector(v.normalize(), Math.min(l, dt * 9)); c.yaw = Math.atan2(v.x, v.z); if (l < 1) c.state = "away"; }
      c.root.visible = c.state !== "away"; c.update(dt);
    }
  }
  function releaseCrows() { T.crows.forEach((c, i) => { if (G.world.got["c" + i]) return; c.state = "circle"; c.t2 = 0; c.pos.set(DOVES.witchHouse.x, 12, DOVES.witchHouse.z); }); sfx.caw?.(); }
  function shoo(c) { const P = ctx.player; P.face = c.pos.clone(); P.doWork(0.5); ctx.me.emote?.("clap"); sfx.clapHands?.(); sfx.caw?.(); c.state = "flee"; G.world.got["c" + c.i] = 1; bump(G.world, "dcrow", ctx.pid); const n = total(G.world, "dcrow"); floatText(n >= GOALS.crows ? "طارت الغربان إلى غير رجعة!" : "طار الغراب! " + toAr(n) + " / " + toAr(GOALS.crows)); ctx.applyWorld(); ctx.pushNet(true); }

  /* ---------- the song: a rhythm game ---------- */
  const beat = () => 60 / SONG.bpm, TRAVEL = 2.2;
  function startSong() {
    const round = total(G.world, "dsong"); const lead = 1.6;
    T.song = { t: -lead, round, notes: SONG.beats.map((b, i) => ({ time: b * beat() * (round === 2 ? 0.92 : 1), i, hit: null })), hits: 0, need: kid() ? 5 : 6, win: kid() ? 0.3 : 0.2, nextBeat: -lead, done: false };
    const lane = document.getElementById("notes"); lane.textContent = "";
    for (const n of T.song.notes) { const e = document.createElement("i"); e.className = "note"; e.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-dove"/></svg>'; lane.append(e); n.el = e; }
    document.getElementById("lyric").innerHTML = SONG.words.map((w, i) => `<span data-i="${i}">${w}</span>`).join(" ");
    document.getElementById("song").classList.remove("hidden"); document.getElementById("songScore").textContent = "";
    // from the square, wide enough to see the whole crown with the doves, low enough to see the singer
    ctx.cine({ from: new THREE.Vector3(DOVES.tree.x + 7, ctx.hY(DOVES.tree.x, DOVES.tree.z) + 2.6, DOVES.tree.z + 15), look: new THREE.Vector3(DOVES.tree.x, ctx.hY(DOVES.tree.x, DOVES.tree.z) + 5, DOVES.tree.z) });
    sfx.chime();
  }
  T.songTap = () => {
    const s = T.song; if (!s || s.done) return;
    let best = null, bd = 9; for (const n of s.notes) if (n.hit === null) { const d = Math.abs(s.t - n.time); if (d < bd) { bd = d; best = n; } }
    if (best && bd <= s.win) { best.hit = true; s.hits++; sfx.pluck(PENTA(SONG.notes[best.i]), 0, { vol: 0.4 }); best.el.classList.add("hit"); document.querySelector(`#lyric span[data-i="${best.i}"]`)?.classList.add("on"); ctx.me.emote?.("wave"); }
    else { sfx.thud?.(0.15); }
  };
  function stepSong(dt) {
    const s = T.song; if (!s || s.done) return;
    s.t += dt;
    // a soft daluka on every beat, and the notes sliding to the circle
    if (s.t >= s.nextBeat) { s.nextBeat += beat(); sfx.tone(95, 0.2, { vol: 0.25, slide: -30, bus: "music" }); }
    for (const n of s.notes) {
      const k = 1 - (n.time - s.t) / TRAVEL; s.laneW = s.laneW || Math.max(200, document.querySelector("#song .lane").clientWidth - 64); n.el.style.transform = `translateX(${(-(1 - k) * s.laneW).toFixed(1)}px)`; n.el.style.opacity = k < -0.05 || (n.hit && s.t > n.time + 0.3) ? 0 : 1;
      if (n.hit === null && s.t > n.time + s.win) { n.hit = false; n.el.classList.add("miss"); }
      if (T.autoSong && n.hit === null && s.t > n.time - 0.03) T.songTap();
    }
    if (s.t > s.notes.at(-1).time + 0.8) {
      s.done = true; const ok = s.hits >= s.need; document.getElementById("songScore").textContent = toAr(s.hits) + " / " + toAr(s.notes.length);
      setTimeout(() => {
        document.getElementById("song").classList.add("hidden"); ctx.cine(null); T.song = null;
        if (!ok) { toast("غنِّ مع الإيقاع: اضغط حين تصل الحمامة إلى الدائرة (" + toAr(s.hits) + " / " + toAr(s.need) + ")"); return; }
        bump(G.world, "dsong", ctx.pid); T.flock = 4; sfx.coo?.(); ctx.applyWorld(); ctx.pushNet(true);
        const r = total(G.world, "dsong"); ctx.say(SCENES["song" + Math.min(3, r)]);
      }, 900);
    }
  }
  const PENTA = n => ({ "E4": 329.63, "F#4": 369.99, "A4": 440, "B4": 493.88, "D5": 587.33 })[n];

  /* ---------- transformations and the scenes' effects ---------- */
  function puff(x, y, z) { T.puffT = 1.4; T.puff.forEach(s => { s.visible = true; s.userData.v = new THREE.Vector3((Math.random() - 0.5) * 2, 0.5 + Math.random() * 1.5, (Math.random() - 0.5) * 2); s.position.set(x + (Math.random() - 0.5) * 0.6, y + Math.random() * 1.2, z + (Math.random() - 0.5) * 0.6); s.scale.setScalar(0.3 + Math.random() * 0.5); }); sfx.coo?.(); }
  function stepPuff(dt) { if (!(T.puffT > 0)) return; T.puffT -= dt; T.puff.forEach(s => { s.position.addScaledVector(s.userData.v, dt); s.scale.multiplyScalar(1 + dt); s.material.opacity = Math.max(0, T.puffT / 1.4); if (T.puffT <= 0) s.visible = false; }); }
  const base = () => { const t = DOVES.tree; return V3(t.x + 0.2, t.z + 2.2); };
  const wide = () => { const b = base(); return { from: new THREE.Vector3(b.x + 3.2, ctx.hY(b.x, b.z) + 1.7, b.z + 4.4), look: new THREE.Vector3(b.x, ctx.hY(b.x, b.z) + 0.9, b.z) }; };
  T.fx = fx => {
    const M = T.npcs.maryam;
    if (fx === "descend") { const b = base(); T.mdove.target = new THREE.Vector3(b.x, ctx.hY(b.x, b.z) + 0.1, b.z); }
    if (fx === "grain") { const b = base(); T.seed.position.set(b.x + 0.05, ctx.hY(b.x, b.z) + 0.01, b.z + 0.28); T.seed.visible = true; T.mdove.target = null; T.mdove.pos.set(b.x, ctx.hY(b.x, b.z) + 0.1, b.z); T.mdove.yaw = 0.5; T.mdove.flying = false; T.mdove.peck = true; }
    if (fx === "thorn") { T.thorn.visible = false; T.mdove.peck = false; sfx.pluck?.(PENTA("D5"), 0, { vol: 0.3 }); ctx.vibrate(40); }
    if (fx === "sultan") { const S2 = T.npcs.sultan, b = base(); S2.hidden = false; S2.x = b.x - 1.9; S2.z = b.z + 0.7; S2.yaw = 1.5; }
    if (fx === "maryamiya") T.npcs.maryamiya.hidden = false;
    if (fx === "maryam") { const b = base(); ctx.cine(wide()); T.seed.visible = false; puff(b.x, ctx.hY(b.x, b.z), b.z); T.mdove.gone = true; M.hidden = false; M.x = b.x; M.z = b.z; M.yaw = Math.atan2(ctx.player.x - b.x, ctx.player.z - b.z); ctx.vibrate(80); }
    if (fx === "brothers") { const w = DOVES.witch, y = ctx.hY(w.x, w.z); ctx.cine({ from: new THREE.Vector3(w.x + 1.9, y + 2.7, w.z + 1.2), look: new THREE.Vector3(w.x - 0.6, y + 0.9, w.z - 5.6) }); }
    if (fx === "brothers") T.bulls.forEach((bl, i) => setTimeout(() => { puff(bl.x, ctx.hY(bl.x, bl.z), bl.z); bl.gone = true; bl.col.r = 0; const n = T.npcs["bro" + i]; n.hidden = false; n.x = bl.x; n.z = bl.z; n.yaw = Math.atan2(M.x - bl.x, M.z - bl.z); sfx.pluck?.(PENTA(SONG.notes[i]), 0, { vol: 0.35 }); }, i * 350));
    if (fx === "witchgo") { const W2 = T.npcs.witch; W2.goto = V3(60, 40); W2.then = () => { W2.gone = true; }; }
  };

  // Maryam, the Sultan and the seven bulls walk with the boy to Fatima's house
  function join() { T.npcs.maryam.follow = 0; T.npcs.sultan.follow = 1; T.bulls.forEach((b, i) => { b.follow = i + 1; b.goto = null; }); }

  /* ---------- what can be done here ---------- */
  T.interactables = () => {
    const out = [], s = st(), npc = T.npcs, I = G.inv;
    if (T.song && !T.song.done) return [{ pos: V3(ctx.player.x, ctx.player.z), r: 99, label: "غنِّ!", icon: "dove", act: T.songTap }];
    const talkTo = (key, label, act, r = 2.3) => { const n = npc[key]; if (n && !n.gone && !n.hidden) out.push({ pos: V3(n.x, n.z), r, label, icon: "talk", act }); };
    if (s === "aunt") talkTo("aunt", "تحدّث مع العمّة", () => ctx.say(SCENES.aunt, () => { bump(G.world, "daunt", ctx.pid); ctx.applyWorld(); ctx.pushNet(true); }));
    else if (s !== "feast") talkTo("aunt", "تحدّث", () => ctx.say([{ who: "aunt", t: "الله معك يا ولدي." }]));
    for (const it of items) if (it.kind === "q" && !G.world.got[it.id] && s === "grain") out.push({ pos: it.pos, r: 1.3, label: "التقط الحبّ", icon: "hand", act: () => { ctx.crouch(0.8); ctx.player.face = it.pos; ctx.player.doWork(0.8); setTimeout(() => { G.world.got[it.id] = 1; sfx.pick(); floatText("حفنة " + toAr(Math.min(GOALS.grain, count(G.world, "q"))) + " / " + toAr(GOALS.grain)); ctx.applyWorld(); ctx.pushNet(true); }, 400); } });
    if (s === "healer") talkTo("healer", "تحدّث مع الشيخة نفيسة", () => ctx.say(SCENES.healer, () => { bump(G.world, "dheal", ctx.pid); ctx.applyWorld(); ctx.pushNet(true); }));
    if (s === "feed") {
      if (!I.fodder) out.push({ pos: DOVES.berseem, r: 3.2, label: "احشّ البرسيم", icon: "wood", act: () => { ctx.workAt(DOVES.berseem, 1.2); sfx.cloth(); setTimeout(() => { I.fodder = 7 - total(G.world, "dfeed"); floatText("حملت حزمة برسيم"); ctx.updateInv(); ctx.pushNet(true); }, 900); } });
      else for (const bl of T.bulls) if (bl.follow < 0) out.push({ pos: V3(bl.x, bl.z), r: 2.4, label: "أطعم الثور", icon: "hand", act: () => { ctx.workAt(V3(bl.x, bl.z), 0.8); I.fodder = Math.max(0, I.fodder - 1); bl.follow = T.bulls.filter(b => b.follow >= 0).length; bl.fed = true; bump(G.world, "dfeed", ctx.pid); sfx.moo?.(); floatText("الثور يتبعك " + toAr(total(G.world, "dfeed")) + " / " + toAr(GOALS.feed)); ctx.updateInv(); ctx.applyWorld(); ctx.pushNet(true); } });
    }
    if (s === "crows") for (const c of T.crows) if (c.state === "ground" || (c.state === "land" && c.pos.y < ctx.hY(c.pos.x, c.pos.z) + 1.5)) out.push({ pos: V3(c.pos.x, c.pos.z), r: 2.6, label: "اطرد الغراب", icon: "hand", act: () => shoo(c) });
    if (s === "song") out.push({ pos: DOVES.tree, r: 4.2, label: "غنِّ للحمام", icon: "dove", act: startSong });
    if (s === "free") out.push({ pos: base(), r: 2.6, label: "انزع الشوكة", icon: "hand", act: () => {
      const b = base(), y = ctx.hY(b.x, b.z), P = ctx.player, dx = P.x - b.x, dz = P.z - b.z, l = Math.hypot(dx, dz) || 1; P.x = b.x + dx / l * 0.95; P.z = b.z + dz / l * 0.95; // kneel within reach
      ctx.cine({ from: new THREE.Vector3(b.x + 0.95, y + 0.62, b.z + 0.85), look: new THREE.Vector3(b.x, y + 0.16, b.z) }); P.face = b; ctx.crouch(4);
      T.bulls.forEach((bl, i) => { const a = Math.PI * (1.12 + 0.76 * i / 6); bl.x = DOVES.tree.x + Math.cos(a) * 6.5; bl.z = DOVES.tree.z + Math.sin(a) * 5; bl.yaw = Math.atan2(DOVES.tree.x - bl.x, DOVES.tree.z - bl.z); bl.goto = null; bl.wanderT = 90; }); // the bulls stand back, behind the tree
      ctx.say(SCENES.free, () => { ctx.cine(null); bump(G.world, "dfree", ctx.pid); join(); ctx.applyWorld(); ctx.pushNet(true); });
    } });
    if (s === "witch") talkTo("witch", "كلّم فاطمة", () => { const Wt = npc.witch; T.bulls.forEach((bl, i) => { bl.follow = -1; bl.goto = null; bl.wanderT = 90; bl.sp = 0; bl.x = Wt.x - 0.6 + (i % 4 - (i < 4 ? 1.5 : 1)) * 1.7; bl.z = Wt.z - 5.4 - (i < 4 ? 0 : 2.6); bl.yaw = 0; }); /* the seven stand in two rows before the house */ ctx.cine({ from: new THREE.Vector3(Wt.x - 3.4, ctx.hY(Wt.x, Wt.z) + 1.8, Wt.z - 3.6), look: new THREE.Vector3(Wt.x, ctx.hY(Wt.x, Wt.z) + 1.3, Wt.z) }); ctx.say(SCENES.witch, () => { ctx.cine(null); bump(G.world, "dwitch", ctx.pid); for (let i = 0; i < 7; i++) npc["bro" + i].follow = i + 2; ctx.applyWorld(); ctx.pushNet(true); }); }, 3.2);
    if (s === "feast") talkTo("aunt", "عُد إلى العمّة", () => { const A = npc.aunt; ctx.cine({ from: new THREE.Vector3(A.x - 2.6, ctx.hY(A.x, A.z) + 1.9, A.z - 5.4), look: new THREE.Vector3(A.x, ctx.hY(A.x, A.z) + 1.2, A.z - 1) }); for (const n of Object.values(npc)) if (n.follow >= 0) n.follow = -1; ctx.say(SCENES.feast, () => { ctx.cine(null); bump(G.world, "dfeast", ctx.pid); T.party = 6; ctx.applyWorld(); ctx.pushNet(true); }); }, 3.2);
    return out;
  };
  T.goalPos = () => {
    const s = st(), npc = T.npcs; if (!s) return null;
    if (s === "aunt" || s === "feast") return npc.aunt;
    if (s === "grain") { let b = null, bd = 1e9; for (const it of items) if (it.kind === "q" && !G.world.got[it.id]) { const d = Math.hypot(it.pos.x - ctx.player.x, it.pos.z - ctx.player.z); if (d < bd) { bd = d; b = it.pos; } } return b; }
    if (s === "healer") return npc.healer;
    if (s === "feed") { if (!G.inv.fodder) return DOVES.berseem; const b = T.bulls.find(b => b.follow < 0); return b || DOVES.pen; }
    if (s === "herd" || s === "song") return DOVES.tree;
    if (s === "crows") { const c = T.crows.find(c => c.state === "ground"); return c ? c.pos : DOVES.tree; }
    if (s === "free") return base();
    if (s === "witch") return npc.witch;
    return null;
  };
  T.gear = () => ({ eggs: 0, bundle: 0, bucket: 0, tool: 0, wood: 0 });
  T.apply = first => {
    const w = G.world, s = st(), npc = T.npcs; if (!npc.aunt) return;
    const idx = STEPS.findIndex(x => x.id === s), past = id => idx < 0 || idx > STEPS.findIndex(x => x.id === id);
    for (const it of items) if (it.kind === "q") { it.obj.visible = !w.got[it.id]; it.ring.visible = s === "grain" && !w.got[it.id]; }
    // reload in the middle: put the bulls, the dove, Maryam and the brothers where the story has them
    if (first) {
      if (s === "herd") T.bulls.forEach((b, i) => { b.follow = i; });
      if (past("herd")) T.bulls.forEach(b => { b.atTree = true; const a = b.i / 7 * Math.PI * 2; b.x = DOVES.tree.x + Math.cos(a) * 6; b.z = DOVES.tree.z + Math.sin(a) * 6; });
      if (s === "crows") releaseCrows();
      if (past("song")) { const b = base(); T.mdove.pos.set(b.x, ctx.hY(b.x, b.z) + 0.1, b.z); }
      if (past("free")) { T.mdove.gone = true; for (const k of ["maryam", "sultan"]) { npc[k].hidden = false; npc[k].x = DOVES.tree.x + (k === "maryam" ? 1.5 : -1.5); npc[k].z = DOVES.tree.z + 3; } join(); }
      if (past("witch")) { T.bulls.forEach((b, i) => { b.gone = true; b.follow = -1; const n = npc["bro" + i]; n.hidden = false; n.x = b.x; n.z = b.z; n.follow = i + 2; }); T.bulls.forEach(b => { b.b.root.visible = false; }); }
      if (past("feast")) npc.maryamiya.hidden = false;
      if (past("witch")) npc.witch.gone = true;
    }
    for (const c of T.crows) if (w.got["c" + c.i] && c.state !== "flee") c.state = "away";
  };
  T.tick = (dt, P) => {
    for (const n of Object.values(T.npcs)) stepNpc(n, dt, P);
    stepBulls(dt, P); stepBirds(dt, P); stepSong(dt); stepPuff(dt);
    // the berseem rides on the player's head while carried
    T.fodder.visible = !!G.inv.fodder && !!ctx.me; if (T.fodder.visible) { const h = ctx.me.headTop(new THREE.Vector3()); T.fodder.position.copy(h); T.fodder.rotation.y = ctx.player.yaw; }
    T.cooT = (T.cooT || 4) - dt; if (T.cooT <= 0) { T.cooT = 5 + Math.random() * 6; const d = Math.hypot(P.x - DOVES.tree.x, P.z - DOVES.tree.z); if (d < 35) sfx.coo?.(Math.max(0.1, 1 - d / 35)); }
    if (T.party > 0) { const was = T.party; T.party -= dt; if (Math.floor(was) !== Math.floor(T.party)) { sfx.zaghrouta?.(); sfx.drums?.(); T.flock = 2; for (const n of Object.values(T.npcs)) if (!n.hidden && !n.gone && n.key !== "witch") n.av.emote(n.key.startsWith("bro") ? "cheer" : "clap"); } }
  };
  // a dove speaks from the tree: frame the whole tree (a stand-in at its foot, as tall as the crown)
  const treeProxy = new THREE.Object3D(); treeProxy.position.set(DOVES.tree.x, 0, DOVES.tree.z);
  T.speakers = key => { if (key === "dove" || key === "mdove") { treeProxy.position.y = ctx.hY(DOVES.tree.x, DOVES.tree.z); return { root: treeProxy, height: 6.5 }; } return T.npcs[key]?.av; };
  T.eggs = () => {};
  return T;
}
