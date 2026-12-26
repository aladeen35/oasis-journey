// الحكاية السادسة: «الملك البخيل» — follows the tale in «الأحاجي السودانية» (pp. 17–26), in our own words and softened:
// nobody is hurt. A stranger tells the miserly king that the hajj costs nothing, so the king leaves him in charge and goes.
// The princess refuses to marry the stranger; he slips on her stairs and writes her father a lie. With the help of the
// player — the cook's son, her friend — she leaves dressed as a merchant, Gasimallah wad al-Azzam. Wad al-Nimair hosts
// her, his heart tells him the guest is a woman, and the old woman's tests cannot prove it. After two years she leaves
// him a letter, goes home, tells her father his own story as an old tale, and the liar gives himself away.
import * as THREE from "three";
import { total, count } from "../core/quests.js";
import { NILE, nileHeight } from "../world/nile.js";
import { mats, stick, COLLIDERS } from "../world/world.js";
import { CAST } from "../actors/cast.js";

export const TALE_ID = "king";
export const TALE_TITLE = "الحكاية السادسة · الملك البخيل";
export const CHAPTER = "مدينة الملك";
const TOWER = new THREE.Vector3(-10, 0, 20), TOWER_H = 8.2;
const GATE = new THREE.Vector3(0, 0, 13.8);
const DIS = [{ id: "x0", x: 7.6, z: 5.6, kind: "jalabiya", label: "خذ الجلابية" }, { id: "x1", x: -8.2, z: 6.0, kind: "imma", label: "خذ العمّة" }, { id: "x2", x: -2.6, z: 21.6, kind: "sword", label: "خذ السيف" }];
const GOURDS = [[9.4, 8.4], [12.2, 8.7], [7.4, 9.4]]; // milk gourds by Wad al-Nimair's house: curdled, fresh, empty
const HOME = { old: [11.2, 6.9], nimair: [13.7, 6.9] };
const S = (id, title, hint, target, done, extra = {}) => ({ id, title, hint, target, done, ...extra });
export const STEPS = [
  S("food", "خذ الطعام إلى ستّ البنات", "سلّة الطعام عند نار المطبخ في القصر، والبرج في الركن الغربي من الحوش", "kitchen", w => total(w, "kfood") >= 1),
  S("spy", "استمع إلى الغريب خلسة", "غريب حلو اللسان في السوق، معه قرعته وعكازه. اختبئ خلف السبيل واسمع", "market", w => total(w, "kspy") >= 1),
  S("warn", "حذّر الملك", "الملك عند عرشه في صدر القصر", "king", w => total(w, "kwarn") >= 1),
  S("disguise", "اجمع ثياب تاجر للأميرة", "جلابية وعمّة من السوق، وسيف من تحت شجرة النيم في الحوش", "disguise", w => count(w, "x") >= 3, { goal: 3, have: w => count(w, "x") }),
  S("rope", "ارفع الثياب إلى البرج", "عند باب البرج، اربطها في الحبل", "tower", w => total(w, "kdis") >= 1),
  S("escape", "اعبرا بوّابة القصر", "الحرّاس عند البوّابة سيسألونكما. أجب بحكمة", "gate", w => total(w, "kgate") >= 2, { goal: 2, have: w => total(w, "kgate") }),
  S("nimair", "انزلا عند ود النمير", "ود النمير عند مرسى المراكب على النيل", "landing", w => total(w, "knim") >= 1),
  S("milk", "بدّل قرعة الحليب", "راب حليب الأميرة في نصف الليل. ابحث بين القِرَع شرق الساحة عن حليب طازج", "milk", w => total(w, "kmilk") >= 1),
  S("court", "احكوا الحكاية للملك", "رجع الملك من الحجّ إلى عرشه. ادخلا عليه، والأميرة في زيّ التاجر", "king", w => total(w, "kcourt") >= 1),
  S("feast", "عرس ستّ البنات", "الملك في الساحة يوزّع التمر على الناس", "square", w => total(w, "kfeast") >= 1),
];
export const INTRO = [
  { who: "grandma", t: "حجيتكم ما بجيتكم…", reply: "خيرًا جانا وجاكم" },
  { who: "grandma", t: "كان في مدينةٍ على النيل ملكٌ غنيّ، لكنه بخيل… بخيلٌ حتى على نفسه." },
  { who: "grandma", t: "له بنتٌ واحدة، ستّ البنات، أسكنها أعلى القصر لا يراها أحد. وكان يحرس ماله أكثر منها." },
  { who: "grandma", t: "وكل سنة يسأل: كم يكلّف الحجّ؟ فيقولون له، فيقول: كثير… كثير." },
  { who: "grandma", t: "وفي سنةٍ جاء إلى المدينة غريبٌ حلو اللسان، معه قرعته وعكازه…" },
  { who: "grandma", t: "وأنتم الليلة ابن طبّاخة القصر، صديق ستّ البنات منذ الصغر. تعالوا ندخل الحكاية." },
];
export function outro() {
  return [
    { who: "grandma", t: "وتزوّجت ستّ البنات ود النمير، وأقام الملك عرسًا أطعم فيه المدينة كلّها." },
    { who: "grandma", t: "وسمع بالقصّة أميران من بلادٍ بعيدة، فتزوّجا البنتين اللتين حفظتا السرّ." },
    { who: "grandma", t: "وصار الملك يفتح مخازنه للفقراء، ولا يصدّق كلامًا في أحدٍ حتى يسمعه." },
    { who: "grandma", t: "والحكمة يا أحبابي: البخل يجمع حول صاحبه الطمّاعين، والكذب حبله قصير." },
    { who: "grandma", t: "وانتهت الحُجوة… وانحترت وانبترت في جُحر الصغيّر فينا!", act: "clap" },
  ];
}
const SCENES = {
  food: [
    { who: "princess", t: "صديقي! جئتَ بالطعام؟ أبي لا يرسل إلا نصف رغيف، خوفًا على القمح." },
    { who: "princess", t: "وكل سنة يسأل عن كلفة الحجّ، ثم يخاف على ذهبه ولا يسافر.", act: "shrug" },
    { who: "princess", t: "وجاءه أمس غريبٌ حلو اللسان، يمدحه صباحًا ومساءً. قلبي لا يرتاح له. اذهب إلى السوق واعرف ما يريد." },
  ],
  spy: [
    { who: "narr", t: "(تختبئ خلف السبيل… والغريب يحدّث نفسه)" },
    { who: "trick", t: "الملك بخيل، والبخيل يصدّق كل من يقول له: بلا فلوس." },
    { who: "trick", t: "سأقول له: الحجّ لا يحتاج قروشًا. كسرة ناشفة، وشويّة أبريه، وحمار تركبه، والناس في السكّة يعطونك.", act: "think" },
    { who: "trick", t: "فيسافر هو… وأجلس أنا على كرسيّه. هه هه!" },
  ],
  warn: [
    { who: "me", t: "يا مولاي، الغريب الذي في السوق يريد كرسيّك." },
    { who: "king", t: "بل هو أول من صدقني. كانوا يغشّونني كل سنة… الحجّ لا يكلّف شيئًا!", act: "cheer" },
    { who: "trick", t: "سافر مطمئنًا يا مولاي، وأنا أحرس لك كل شيء.", fx: "trickArrive" },
    { who: "king", t: "أنت نائبي حتى أرجع. هاتوا الكسرة والأبريه، وأسرجوا الحمار." },
    { who: "narr", t: "وسافر الملك. وفي الصباح لمح الغريب ستّ البنات، فصعد إليها يريد أن يتزوّجها.", fx: "kingGo" },
    { who: "narr", t: "قالت: لا. ارجع من حيث جئت. فأصرّ، فرمت البنبر على السلّم، فتعثّر وتدحرج حتى الباب. وقال للناس: وقعتُ من الحصان." },
    { who: "narr", t: "وخاف أن تفضحه، فكتب إلى أبيها: بنتك تبدّد مالك. فجاء الجواب غاضبًا: لا أريد أن أجدها في القصر حين أرجع." },
    { who: "narr", t: "فلا بدّ أن تخرج ستّ البنات الليلة، ولا يعرفها أحد…" },
  ],
  rope: [
    { who: "narr", t: "ربطتَ الثياب في الحبل، فرفعتها ستّ البنات إلى نافذة البرج…" },
    { who: "princess", t: "جلابية وعمّة وسيف… من الآن أنا قسم الله ود العزّام، تاجرٌ من الصعيد.", fx: "disguise" },
    { who: "narr", t: "ونزلت من باب البرج الخلفي تاجرًا نحيلًا بعمّةٍ بيضاء. لا يعرفها أحد.", fx: "down" },
  ],
  gate1: [{ who: "guard0", t: "قف! من هذا الذي معك؟", choose: [["merch", "قسم الله ود العزّام، تاجرٌ من الصعيد"], ["prin", "هذه ستّ البنات!"], ["none", "لا أعرفه، مشى ورائي"]] }],
  gate2: [{ who: "guard1", t: "وإلى أين في هذه الساعة؟", choose: [["port", "إلى المرسى، بضاعته هناك"], ["gold", "نبحث عن الذهب"], ["run", "نهرب من المدينة"]] }],
  gateBad: [{ who: "guard0", t: "كلامك غريب… ارجعا إلى داخل الحوش.", act: "shrug" }],
  gateOk1: [{ who: "guard0", t: "طيّب… تاجرٌ نحيل، كأنه أكل عند ملكنا شهرًا.", act: "clap" }],
  gateOk2: [{ who: "guard1", t: "امضيا، ولا تتأخّرا.", act: "wave" }],
  nimair: [
    { who: "nimair", t: "السلام عليكم. الأخو من وين؟" },
    { who: "disguised", t: "اسمي قسم الله ود العزّام، وبلدي الصعيد، وجئتُ أتاجر في هذه الجهات." },
    { who: "nimair", t: "والله ما تنزل إلا عندي. البيت بيتك.", act: "clap" },
    { who: "narr", t: "وقال ود النمير في نفسه: الثياب ثياب تاجر، لكن الصوت… قلبي قايل لي ما هو راجل.", fx: "home" },
    { who: "nimair", t: "يا حبوبة العجوز، يا أم كلامًا بجوز! عندي ضيف زيّه زيّ راجل، وأظنّه مرة بت قبايل." },
    { who: "oldwoman", t: "أهلًا يا ود النمير، ياب سيفًا سبعين شبر! خذ عرق السحر، وضع تحت كل فراش قرعة حليب.", act: "clap" },
    { who: "oldwoman", t: "إن راب حليب ضيفك فهي بنت، وإن بقي طازجًا فهو راجل.", act: "think" },
    { who: "narr", t: "وفي نصف الليل صحت الأميرة، فوجدت حليبها قد راب. وهمست لك: ابحث لي عن حليبٍ طازج قبل الفجر.", fx: "night" },
  ],
  milk: [
    { who: "narr", t: "قرعة حليبٍ طازج. وضعتَها مكان الرائب، ولم يسمعك أحد." },
    { who: "nimair", t: "يا حبوبة، الحليب ما تغيّر. يبقى راجل… لكن قلبي ما زال يقول لا.", fx: "morning", act: "shrug" },
    { who: "oldwoman", t: "ضروري من حيلة تانية. أرسل إليه بنت أخيك وبنت أختك، فالبنات يعرفن البنات.", act: "think" },
    { who: "narr", t: "فعرفت البنتان الحقيقة، وقالتا للأميرة: السترة واجبة. وكتمتا السرّ." },
    { who: "narr", t: "ومضت سنتان، ثم كتبت الأميرة قصّتها في ورقة، ووضعتها تحت مخدّة ود النمير، ورجعت معك إلى مدينة أبيها." },
  ],
  court: [
    { who: "king", t: "أهلًا بالتاجر. من أين جئت؟" },
    { who: "disguised", t: "من بلاد العصافير يا سلطان المسلمين. وهذه عشر أوقيات من الذهب، هديّة لك." },
    { who: "king", t: "عشر أوقيات؟ ما أحسن هذا الضيف!", act: "clap" },
    { who: "disguised", t: "أسمعتَ يا سلطان بقصّة عجيبة؟ قالوا كان سلطانٌ يسأل كل سنة: كم يكلّف الحجّ؟ فجاءه غريبٌ وقال: بلا قروش…" },
    { who: "trick", t: "الزول ده من وين يا ملك؟ لا تسمع له.", act: "shrug" },
    { who: "disguised", t: "…فسافر السلطان، وطمع الغريب في بنته، فقالت لا. فكتب إلى أبيها كذبًا، وصدّق الأب الورق ولم يسألها." },
    { who: "trick", t: "كذّاب! الزول ده كذّاب يا ملك!", act: "shrug" },
    { who: "king", t: "إنت قصدك شنو من الحكاية دي يا ضيف؟", act: "think" },
    { who: "nimair", t: "هذه ورقتها يا مولاي، تركتها تحت مخدّتي: أنا بنت السلطان، وهذا ما جرى لي.", fx: "nimairCome" },
    { who: "princess", t: "(تنزع العمّة) أنا بنتك يا أبي.", fx: "unveil" },
    { who: "king", t: "يا ويلي… صدّقتُ الورق ولم أسألكِ. سامحيني يا بنتي، البخل أعماني.", act: "think" },
    { who: "king", t: "وأنت، اخرج من مدينتي. كسرة ناشفة، وشويّة أبريه، وحمار… والناس في السكّة يعطونك.", fx: "trickGo" },
    { who: "king", t: "ويا ود النمير، إن رضيت بك ستّ البنات… فالعرس على حسابي، والمدينة كلّها مدعوّة.", act: "clap" },
  ],
  feast: [
    { who: "king", t: "كلوا يا ناس! تمرٌ وعصيدة ولحم، والمخازن مفتوحة.", act: "cheer" },
    { who: "princess", t: "يا صديقي، لولاك ما خرجتُ من البرج.", act: "clap" },
    { who: "nimair", t: "قلبي قال لي من أول يوم. وما غلبني إلا صبركِ.", party: true },
    { who: "narr", t: "وانطلقت الزغاريد، وضربت الدلوكة، وأكل الناس حتى شبعوا." },
  ],
};
export const NAMES = { trick: "الغريب", guard0: "حارس البوّابة", guard1: "الحارس الثاني" };

export function createTale(ctx) {
  const { scene, G, sfx, lib, Avatar, QS, addItem, items, floatText, bump, toAr } = ctx;
  const T = { npcs: {}, scenes: SCENES };
  const V3 = (x, z) => new THREE.Vector3(x, 0, z);
  const st = () => STEPS[G.step]?.id;
  const done = () => { ctx.applyWorld(); ctx.pushNet(true); };

  /* ---------- the tower, the props ---------- */
  function tower() {
    const M = mats(), g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, TOWER_H, 24), M.mud); body.position.y = TOWER_H / 2; g.add(body);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.8, 0.3, 24), M.mud); top.position.y = TOWER_H + 0.15; g.add(top);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.55, 0.3), M.mud); m.position.set(Math.cos(a) * 1.85, TOWER_H + 0.55, Math.sin(a) * 1.85); m.rotation.y = -a; g.add(m); }
    // a window with a small balcony facing the courtyard, a rope hanging from it, a low door at the back
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), new THREE.MeshBasicMaterial({ color: 0x1a100a })); win.position.set(1.2, TOWER_H - 1.2, 1.32); win.rotation.y = 0.75; g.add(win);
    const bal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.9), M.wood); bal.position.set(1.45, TOWER_H - 1.85, 1.6); bal.rotation.y = 0.75; g.add(bal);
    g.add(stick(new THREE.Vector3(1.75, TOWER_H - 1.8, 1.9), new THREE.Vector3(1.9, 0.6, 2.1), 0.018, M.rope));
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.7), new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: 0.9 })); door.position.set(-1.45, 0.85, -1.4); door.rotation.y = -2.35; g.add(door);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
  }
  const cloth = col => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.35), new THREE.MeshStandardMaterial({ color: col, roughness: 1 })); m.castShadow = true; const g = new THREE.Group(); m.position.y = 0.06; g.add(m); return g; };
  // a sword in its red leather scabbard, lying on the ground
  const swordProp = () => { const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: 0x8a2f22, roughness: 0.7 }), gold = new THREE.MeshStandardMaterial({ color: 0xd9b04a, roughness: 0.35, metalness: 0.8 }); const sc = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.03, 0.08), red); sc.position.set(0.1, 0.05, 0); const gd = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.24), gold); gd.position.set(-0.34, 0.05, 0); const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 8), gold); hl.rotation.z = Math.PI / 2; hl.position.set(-0.45, 0.05, 0); g.add(sc, gd, hl); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
  // a milk gourd on a straw ring: curdled milk stands in lumps, fresh milk is smooth, one is empty
  const gourd = kind => {
    const g = new THREE.Group(), shell = new THREE.MeshStandardMaterial({ color: 0xb87a36, roughness: 0.55, side: THREE.DoubleSide }), ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 20), mats().straw); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; g.add(ring);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 22, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), shell); b.position.y = 0.34; g.add(b);
    if (kind !== "empty") { const m = new THREE.MeshStandardMaterial({ color: kind === "fresh" ? 0xffffff : 0xe6d9a8, roughness: kind === "fresh" ? 0.25 : 0.9 }); const d = new THREE.Mesh(new THREE.CircleGeometry(0.275, 22), m); d.rotation.x = -Math.PI / 2; d.position.y = 0.37; g.add(d); if (kind === "curd") for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.015, 8, 6), m); l.scale.y = 0.5; l.position.set(Math.cos(i * 2.4) * 0.17 * ((i % 4) / 3), 0.375, Math.sin(i * 2.4) * 0.17 * ((i % 4) / 3)); g.add(l); } }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
  };

  T.build = async world => {
    T.world = world;
    const tw = tower(); tw.position.set(TOWER.x, nileHeight(TOWER.x, TOWER.z), TOWER.z); scene.add(tw); COLLIDERS.push({ x: TOWER.x, z: TOWER.z, r: 2.2 });
    T.balcony = new THREE.Vector3(TOWER.x + 1.45 * 1, nileHeight(TOWER.x, TOWER.z) + TOWER_H - 1.8, TOWER.z + 1.6);
    T.ropeEnd = V3(TOWER.x + 2.2, TOWER.z + 2.6);
    // the food basket at the kitchen fire, carried by the player
    const bk = new THREE.Group(); const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.22, 14, 1, true), mats().straw); bm.material = bm.material.clone(); bm.material.side = THREE.DoubleSide; bk.add(bm); const br = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6), new THREE.MeshStandardMaterial({ color: 0xd9a55a })); br.position.y = 0.08; br.scale.y = 0.5; bk.add(br); bk.traverse(o => { if (o.isMesh) o.castShadow = true; });
    T.basket = bk; scene.add(bk);
    // the disguise: a jalabiya, an imma cloth, a sword
    for (const d of DIS) { const o = d.kind === "sword" ? swordProp() : cloth(d.kind === "jalabiya" ? 0xf2ede0 : 0xffffff); o.position.set(d.x, nileHeight(d.x, d.z) + 0.02, d.z); scene.add(o); addItem(d.id, "x", o); }
    // three milk gourds outside Wad al-Nimair's house
    GOURDS.forEach(([x, z], i) => { const o = gourd(["curd", "fresh", "empty"][i]); o.position.set(x, nileHeight(x, z), z); scene.add(o); addItem("y" + i, "y", o); COLLIDERS.push({ x, z, r: 0.3 }); });
    T.lamp = new THREE.PointLight(0xffc98a, 0, 15, 1.6); T.lamp.position.set(11, nileHeight(11, 9.5) + 3.2, 9.6); scene.add(T.lamp); // a night lamp over the gourds
    const spawn = async (key, spec, x, z, yaw, extra = {}) => { const a = new Avatar(lib, { ...spec }, { shadows: !!QS.shadows }); await a.load(); scene.add(a.root); const n = { key, av: a, x, z, yaw, sp: 0, follow: -1, home: V3(x, z), ...extra }; T.npcs[key] = n; place(n); return n; };
    await Promise.all([
      spawn("king", CAST.king, NILE.throne.x, NILE.throne.z - 1.7, Math.PI),
      spawn("princess", CAST.princess, T.balcony.x, T.balcony.z, 0.8, { y: T.balcony.y }),
      spawn("boy", CAST.disguised, TOWER.x - 1.6, TOWER.z - 2.4, 0.5, { hidden: true }),
      spawn("trick", CAST.trick, -7.4, 1.4, 1.6),
      spawn("nimair", CAST.nimair, NILE.landing.x + 1.5, NILE.landing.z + 2.4, Math.PI),
      spawn("oldwoman", CAST.oldwoman, ...HOME.old, Math.PI),
      spawn("guard0", CAST.guard, GATE.x - 2.4, GATE.z, 0.4),
      spawn("guard1", CAST.guard, GATE.x + 2.4, GATE.z, -0.4),
    ]);
    for (const k of ["king", "guard0", "guard1"]) { const n = T.npcs[k]; ctx.colliders.push(n.col = { x: n.x, z: n.z, r: 0.4 }); }
  };
  function place(n) { n.av.root.position.set(n.x, n.y ?? ctx.hY(n.x, n.z), n.z); n.av.root.rotation.y = n.yaw; }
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
    if (dp < 6 && n.sp < 0.3) { lookAt = new THREE.Vector3(P.x, ctx.hY(P.x, P.z) + 1.2, P.z); if (n.follow < 0 && !n.goto && dp < 3.2 && n.y === undefined) turnTo(n, Math.atan2(P.x - n.x, P.z - n.z), dt, 2); }
    if (n.col) { n.col.x = n.x; n.col.z = n.z; }
    place(n); n.av.update(dt, { speed: n.sp, lookAt });
  }

  /* ---------- scene effects ---------- */
  T.fx = fx => {
    const N = T.npcs;
    if (fx === "trickArrive") { N.trick.x = NILE.throne.x + 1.8; N.trick.z = NILE.throne.z - 2.4; N.trick.yaw = -2.4; N.trick.goto = null; }
    if (fx === "disguise") { N.princess.hidden = true; N.boy.hidden = false; }
    if (fx === "unveil") { const b = N.boy; b.hidden = true; const p = N.princess; p.y = undefined; p.hidden = false; p.x = b.x; p.z = b.z; p.yaw = b.yaw; p.follow = b.follow; b.follow = -1; }
    // Wad al-Nimair goes home, to the old woman beside his house
    if (fx === "home") { const n = N.nimair; [n.x, n.z] = HOME.nimair; n.yaw = -1.9; n.follow = -1; n.home = V3(n.x, n.z); }
    if (fx === "night" || fx === "morning") { ctx.night(fx === "night"); T.lamp.intensity = fx === "night" ? 26 : 0; }
    if (fx === "down") { const b = N.boy, r = T.ropeEnd, y = ctx.hY(r.x, r.z); b.x = r.x + 1.3; b.z = r.z + 0.5; b.yaw = -1.2; ctx.cine({ from: new THREE.Vector3(r.x + 1.6, y + 1.6, r.z + 5.6), look: new THREE.Vector3(r.x + 0.7, y + 0.9, r.z + 0.4) }); }
    if (fx === "kingGo") { N.king.hidden = true; N.trick.x = NILE.throne.x; N.trick.z = NILE.throne.z - 1.7; N.trick.yaw = Math.PI; }
    if (fx === "nimairCome") { const n = N.nimair; n.x = N.king.x - 2.5; n.z = N.king.z - 0.7; n.yaw = 1.8; }
    if (fx === "trickGo") { const t = N.trick; t.goto = V3(-40, -6); t.then = () => { t.gone = true; }; }
  };

  /* ---------- what can be done here ---------- */
  T.interactables = () => {
    const out = [], s = st(), N = T.npcs, I = G.inv, P = ctx.player;
    const talkTo = (key, label, act, r = 2.4) => { const n = N[key]; if (n && !n.hidden && !n.gone) out.push({ pos: V3(n.x, n.z), r, label, icon: "talk", act }); };
    if (s === "food") {
      if (!I.basket) out.push({ pos: V3(NILE.kitchen.x, NILE.kitchen.z), r: 2.4, label: "خذ سلّة الطعام", icon: "hand", act: () => { ctx.workAt(NILE.kitchen, 0.7); setTimeout(() => { I.basket = 1; sfx.pick(); ctx.updateInv(); }, 500); } });
      else out.push({ pos: T.ropeEnd, r: 2.4, label: "اربط السلّة في الحبل", icon: "hand", act: () => { ctx.workAt(T.ropeEnd, 1.0); setTimeout(() => { I.basket = 0; T.liftT = 2.5; ctx.updateInv(); ctx.say(SCENES.food, () => { bump(G.world, "kfood", ctx.pid); done(); }); }, 800); } });
    }
    if (s === "spy") out.push({ pos: V3(-3.4, -3.0), r: 2.0, label: "اختبئ واستمع", icon: "eye", act: () => { ctx.crouch(6); P.face = V3(N.trick.x, N.trick.z); ctx.say(SCENES.spy, () => { bump(G.world, "kspy", ctx.pid); done(); }); } });
    if (s === "warn") talkTo("king", "كلّم الملك", () => { const K = N.king; ctx.cine({ from: new THREE.Vector3(K.x - 3.4, ctx.hY(K.x, K.z) + 1.9, K.z - 4.2), look: new THREE.Vector3(K.x + 0.6, ctx.hY(K.x, K.z) + 1.3, K.z) }); ctx.say(SCENES.warn, () => { ctx.cine(null); bump(G.world, "kwarn", ctx.pid); done(); }); }, 3);
    else if (s === "food" || s === "spy") talkTo("king", "تحدّث", () => ctx.say([{ who: "king", t: "ماذا تريد؟ كل كلمة تكلّف وقتًا، والوقت مال." }]), 3);
    if (["disguise", "rope"].includes(s)) talkTo("trick", "تحدّث", () => ctx.say([{ who: "trick", t: "الملك في السفر، وأنا الآن مكانه. ماذا تريد؟" }]), 3);
    if (s === "milk" || s === "court") talkTo("oldwoman", "تحدّث", () => ctx.say([{ who: "oldwoman", t: s === "milk" ? "نام الضيف يا ولدي؟ كلٌّ يسقى من قرعته." : "ود النمير وجد الورقة تحت مخدّته، وأسرج حصانه وراءكما." }]));
    if (s === "disguise") for (const d of DIS) if (!G.world.got[d.id]) { const it = items.find(i => i.id === d.id); out.push({ pos: it.pos, r: 1.5, label: d.label, icon: "hand", act: () => { ctx.crouch(0.7); P.face = it.pos; setTimeout(() => { G.world.got[d.id] = 1; sfx.cloth(); floatText(toAr(count(G.world, "x")) + " / ٣"); done(); }, 500); } }); }
    if (s === "rope") out.push({ pos: T.ropeEnd, r: 2.4, label: "اربط الثياب في الحبل", icon: "hand", act: () => { ctx.workAt(T.ropeEnd, 1.0); setTimeout(() => ctx.say(SCENES.rope, () => { bump(G.world, "kdis", ctx.pid); N.boy.follow = 0; done(); }), 800); } });
    if (s === "nimair") talkTo("nimair", "تحدّث مع ود النمير", () => ctx.say(SCENES.nimair, () => { bump(G.world, "knim", ctx.pid); done(); }));
    if (s === "milk") GOURDS.forEach(([x, z], i) => { if (G.world.got["y" + i]) return; out.push({ pos: V3(x, z), r: 1.7, label: "انظر في القرعة", icon: "bowl", act: () => { ctx.workAt(V3(x, z), 1.0); setTimeout(() => { if (i === 1) { sfx.water(); sfx.chime(); ctx.say(SCENES.milk, () => { G.world.got.y1 = 1; bump(G.world, "kmilk", ctx.pid); done(); }); } else { G.world.got["y" + i] = 1; sfx.tok(); floatText(i === 0 ? "حليبٌ رائب…" : "قرعة فارغة…"); done(); } }, 900); } }); });
    if (s === "court") talkTo("king", "ادخلا على الملك", () => { const K = N.king; N.trick.x = K.x + 1.8; N.trick.z = K.z - 0.8; N.trick.yaw = -2.0; N.boy.follow = -1; N.boy.x = K.x - 1.5; N.boy.z = K.z - 1.7; N.boy.yaw = 0.7; ctx.cine({ from: new THREE.Vector3(K.x - 3.4, ctx.hY(K.x, K.z) + 2.1, K.z - 6.4), look: new THREE.Vector3(K.x - 0.2, ctx.hY(K.x, K.z) + 1.2, K.z - 1.2) }); ctx.say(SCENES.court, () => { ctx.cine(null); bump(G.world, "kcourt", ctx.pid); for (const n of [N.princess, N.nimair]) n.follow = -1; K.goto = V3(NILE.square.x, NILE.square.z + 1.5); N.princess.goto = V3(NILE.square.x - 1.5, NILE.square.z + 2.5); N.nimair.goto = V3(NILE.square.x - 2.5, NILE.square.z + 1.8); done(); }); }, 3.2);
    if (s === "feast") talkTo("king", "انضمّ إلى العرس", () => ctx.say(SCENES.feast, () => { bump(G.world, "kfeast", ctx.pid); T.party = 7; done(); }), 3.2);
    return out;
  };
  // the gate: the guards stop the two of them and ask
  function gateCheck(P) {
    if (st() !== "escape" || G.dialog || T.asking || Math.hypot(P.x - GATE.x, P.z - GATE.z) > 3.4) return;
    T.asking = true; const k = total(G.world, "kgate"), q = k === 0 ? SCENES.gate1 : SCENES.gate2, good = k === 0 ? "merch" : "port";
    ctx.say(q, ch => {
      if (ch !== good) { sfx.thud?.(0.2); ctx.say(SCENES.gateBad, () => { ctx.player.place(GATE.x, GATE.z + 6, Math.PI); T.asking = false; }); return; }
      bump(G.world, "kgate", ctx.pid); done(); ctx.say(k === 0 ? SCENES.gateOk1 : SCENES.gateOk2, () => { T.asking = false; });
    });
  }
  T.goalPos = () => {
    const s = st(), N = T.npcs; if (!s) return null;
    if (s === "food") return G.inv.basket ? T.ropeEnd : V3(NILE.kitchen.x, NILE.kitchen.z);
    if (s === "spy") return V3(-3.4, -3.0);
    if (s === "warn" || s === "court") return N.king;
    if (s === "disguise") { const d = DIS.find(d => !G.world.got[d.id]); return d ? V3(d.x, d.z) : null; }
    if (s === "rope") return T.ropeEnd;
    if (s === "escape") return total(G.world, "kgate") >= 2 ? null : GATE;
    if (s === "nimair") return N.nimair;
    if (s === "milk") { const i = [0, 2, 1].find(i => !G.world.got["y" + i]); return i === undefined ? null : V3(...GOURDS[i]); }
    if (s === "feast") return N.king;
    return null;
  };
  T.gear = () => ({ eggs: 0, bundle: 0, bucket: 0, tool: 0, wood: 0 });
  T.apply = first => {
    const w = G.world, s = st(), N = T.npcs; if (!N.king) return;
    const idx = STEPS.findIndex(x => x.id === s), past = id => idx < 0 || idx > STEPS.findIndex(x => x.id === id);
    for (const it of items) { if (it.kind === "x") { it.obj.visible = !w.got[it.id]; it.ring.visible = s === "disguise" && !w.got[it.id]; } if (it.kind === "y") it.ring.visible = s === "milk" && !w.got[it.id]; }
    // the king is away on the hajj from the warning until the court
    { const K = N.king, away = past("warn") && ["disguise", "rope", "escape", "nimair", "milk"].includes(s); if (past("warn")) K.hidden = away; K.col.r = away ? 0 : 0.4; if (s === "court") T.fx("trickArrive"); }
    if (first) {
      if (past("warn")) { if (N.king.hidden) T.fx("kingGo"); else T.fx("trickArrive"); }
      if (past("rope")) { T.fx("disguise"); N.boy.follow = 0; if (s === "escape") { N.boy.x = GATE.x - 1; N.boy.z = GATE.z + 6; } }
      if (past("nimair")) { T.fx("home"); if (s === "milk") T.fx("night"); N.boy.x = ctx.player.x; N.boy.z = ctx.player.z + 1; }
      if (past("court")) { T.fx("unveil"); N.trick.gone = true; N.princess.follow = N.nimair.follow = -1; const sq = NILE.square; N.king.x = sq.x; N.king.z = sq.z + 1.5; N.princess.x = sq.x - 1.5; N.princess.z = sq.z + 2.5; N.nimair.x = sq.x - 2.5; N.nimair.z = sq.z + 1.8; }
    }
  };
  T.tick = (dt, P) => {
    for (const n of Object.values(T.npcs)) stepNpc(n, dt, P);
    gateCheck(P);
    // the basket: at the kitchen, in the player's hands, then hauled up on the rope to the balcony
    const B = T.basket;
    if (G.inv.basket && ctx.me) { const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); B.position.set(P.x + fx * 0.35, ctx.hY(P.x, P.z) + ctx.me.height * 0.5, P.z + fz * 0.35); B.visible = true; }
    else if (T.liftT > 0) { T.liftT -= dt; const k = 1 - Math.max(0, T.liftT) / 2.5; B.position.lerpVectors(new THREE.Vector3(T.ropeEnd.x, ctx.hY(T.ropeEnd.x, T.ropeEnd.z) + 0.6, T.ropeEnd.z), T.balcony.clone().add(new THREE.Vector3(0.2, 0.2, 0.3)), k); B.visible = T.liftT > 0; }
    else { B.visible = st() === "food" && !G.inv.basket; B.position.set(NILE.kitchen.x + 0.9, ctx.hY(NILE.kitchen.x, NILE.kitchen.z) + 0.12, NILE.kitchen.z + 0.4); }
    if (T.party > 0) { const was = T.party; T.party -= dt; if (Math.floor(was) !== Math.floor(T.party)) { sfx.zaghrouta?.(); sfx.drums?.(); for (const n of Object.values(T.npcs)) if (!n.hidden && !n.gone && n.key !== "trick") n.av.emote(n.key.startsWith("guard") ? "clap" : "cheer"); } }
  };
  T.speakers = key => T.npcs[key === "disguised" ? "boy" : key]?.av;
  T.eggs = () => {};
  return T;
}
