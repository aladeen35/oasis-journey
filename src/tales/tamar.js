// الحكاية الخامسة: «عرديب ساسو» — follows the tale in «الأحاجي السودانية» (pp. 9–16), in our own words and softened:
// nobody is hurt and nobody dies. Ardeb, Saso and Nimra are Mohammed al-Shatir's three hunting dogs. His sister Fatima
// opens the door only to his song. The ghoul sings it in a thick ugly voice and she sends him off; the frightened smith
// hammers his voice until it rings, but he keeps eating beetles and lizards and spoiling it. The third time he holds back,
// Fatima opens, and in her fright she points him to the great water jar (الزير). Mohammed comes home thirsty, the ghoul
// grabs him, and he calls his dogs by name three times, until they break their seven chains and chase the ghoul away for good.
import * as THREE from "three";
import { total, count } from "../core/quests.js";
import { TAM } from "../world/tamar.js";
import { Ghoul, prints } from "../world/wild.js";
import { Dog } from "../world/savanna.js";
import { COLLIDERS } from "../world/world.js";
import { CAST } from "../actors/cast.js";

export const TALE_ID = "tamar";
export const TALE_TITLE = "الحكاية الخامسة · عرديب ساسو";
export const CHAPTER = "عرديب ساسو";
export const GOALS = { dogs: 3, pods: 6, prints: 3, chase: 3 };
const SONG = "فاطنة يا فاطنة، افتحي الباب لمحمد الأرباب، يعشّيك ويغدّيك، ويساري الليل يخلّيك";
const ZEER = new THREE.Vector3(-3.6, 0, 8.4); // the great water jar in the yard, west of the door
const S = (id, title, hint, target, done, extra = {}) => ({ id, title, hint, target, done, ...extra });
export const STEPS = [
  S("sister", "كلّم أختك فاطمة", "فاطمة في فناء الكوخ تحت شجرة العرديب", "sister", w => total(w, "zsis") >= 1),
  S("dogs", "فُكّ عرديب وساسو ونمرة", "كلبات الصيد الثلاث مربوطات تحت الظلّة غرب الكوخ", "kennel", w => count(w, "g") >= GOALS.dogs, { goal: GOALS.dogs, have: w => count(w, "g") }),
  S("pods", "اجمع ثمر العرديب", "تحت أشجار العرديب في الخلاء شمال الكوخ، حزمة ثمر تحت كل شجرة", "pods", w => count(w, "j") >= GOALS.pods, { goal: GOALS.pods, have: w => count(w, "j") }),
  S("door", "غنِّ أغنية الباب", "فاطمة أقفلت الباب. قف عند الباب وغنِّ أغنيتك", "door", w => total(w, "zdoor") >= 1),
  S("prints", "تفحّص الآثار حول الكوخ", "آثار غريبة خلف الكوخ، قرب جذع العرديب", "prints", w => count(w, "f") >= GOALS.prints, { goal: GOALS.prints, have: w => count(w, "f") }),
  S("smith", "اذهب إلى الحدّاد", "دكّان الحدّاد في الحِلّة الصغيرة شرق الكوخ", "smith", w => total(w, "zsmith") >= 1),
  S("home", "ارجع إلى البيت وغنِّ لفاطمة", "الليل قريب. قف عند باب الكوخ وغنِّ أغنيتك", "door", w => total(w, "zhome") >= 1),
  S("zeer", "اشرب من الزير", "أنت عطشان بعد المشوار. الزير الكبير والقرعة في الفناء غرب الباب", "zeer", w => total(w, "zzeer") >= 1),
  S("chase", "نادِ كلباتك بأسمائها", "الغول ممسك بيدك! نادِ ثلاث مرات: عرديب، ساسو، نمرة", "zeer", w => total(w, "zchase") >= GOALS.chase, { goal: GOALS.chase, have: w => total(w, "zchase") }),
  S("rebab", "الصباح: عُد إلى فاطمة", "فاطمة تنتظرك في الفناء", "sister", w => total(w, "zend") >= 1),
];
export const INTRO = [
  { who: "grandma", t: "حجيتكم ما بجيتكم…", reply: "خيرًا جانا وجاكم" },
  { who: "grandma", t: "كان محمد الشاطر يسكن مع أخته فاطمة في الخلاء، بعيدًا عن الناس." },
  { who: "grandma", t: "وكان صيّادًا يخرج قبل صياح الديك، ومعه ثلاث كلبات قويّات: عرديب، وساسو، ونمرة." },
  { who: "grandma", t: "وفاطمة تقفل الباب حتى يرجع، ولا تفتح إلا إذا غنّى لها أغنيته." },
  { who: "grandma", t: "وقريبًا منهما غولٌ صوته غليظ قبيح، سمع الأغنية من وراء الشجر وحفظها…" },
  { who: "grandma", t: "وأنتم الليلة محمد الشاطر. تعالوا ندخل الحكاية." },
];
export function outro() {
  return [
    { who: "grandma", t: "وعاش محمد وفاطمة في أمان مع عرديب وساسو ونمرة، وصار محمد يعزف ربابته صباحًا ومساءً." },
    { who: "grandma", t: "وصارت بينه وبين فاطمة كلمة سرّ بعد الأغنية، لا يعرفها أحد غيرهما." },
    { who: "grandma", t: "والحكمة يا أحبابي: لا تفتحوا الباب لصوتٍ جميل حتى تعرفوا صاحبه. ومن غلبه الخوف فليقل الحقيقة، فالأهل يسامحون." },
    { who: "grandma", t: "وانتهت الحُجوة… وانحترت وانبترت في جُحر الصغيّر فينا!", act: "clap" },
  ];
}
const SCENES = {
  sister: [
    { who: "sister", t: "يا محمد يا أخي، الصيد قليل هذه الأيام. خذ الكلبات واجمع لنا ثمر العرديب من الخلاء." },
    { who: "sister", t: "وأنا أقفل الباب، ولا أفتح إلا إذا غنّيتَ لي: «" + SONG + "»." },
    { who: "me", t: "احرسي البيت يا فاطمة، ولا تفتحي لصوتٍ غير صوتي." },
  ],
  door: [{ who: "me", t: "(تقف عند الباب وتغنّي…)", choose: [["right", SONG], ["w1", "يا ناس البيت، أنا الضيف الغريب… افتحوا الباب للعطشان"], ["w2", "طق طق يا باب، جيت من السوق… معاي سكّر وشاي"]] }],
  wrong: [{ who: "sister", t: "هذا ليس كلام أخي. لن أفتح الباب." }],
  open: [
    { who: "sister", t: "أخي! صوتك وكلامك.", act: "cheer" },
    { who: "sister", t: "اسمع ما جرى. البارحة جاء صوتٌ غليظ يقول: فوطنه يو فوطنه، افتحي البوب، لمحومد الأربوب!", act: "think" },
    { who: "sister", t: "فقلتُ له: فوت! حسّك حسّ حمار، وحسّ محمد أخوي جرسًا نقّار!", act: "cheer" },
    { who: "me", t: "صوتٌ غليظ يعرف أغنيتي؟ سأنظر حول البيت." },
    { who: "sister", t: "والكلبات تعبت معك اليوم. سأربطها تحت الظلّة بسلاسلها السبع حتى ترتاح.", fx: "tie" },
  ],
  prints: [
    { who: "narr", t: "آثار أقدامٍ ضخمة بمخالب… آثار غول. وبينها قشور خنافس مقروشة." },
    { who: "narr", t: "تدور الآثار حول الكوخ، ثم تمضي إلى طريق الحِلّة، نحو دكّان الحدّاد." },
  ],
  smith: [
    { who: "smith", t: "يا ولدي… أعرف لماذا جئت.", act: "think" },
    { who: "smith", t: "جاءني الغول وصاح: هم هم يا حدّاد، يا تطرق لي حسّي يا آكلك! فخفتُ، وطرقتُ صوته حتى صار يرنّ كالجرس." },
    { who: "smith", t: "وقلتُ له: لا تأكل خنفساء ولا حشرة، وإلا فسد صوتك. فخرج… وقرش أول خنفساء رآها.", act: "shrug" },
    { who: "smith", t: "ورجع غاضبًا فطرقتُه مرة ثانية، فأكل ضبًّا كبيرًا. واليوم طرقتُه للمرة الثالثة… وأخاف أنه يصبر هذه المرة." },
    { who: "smith", t: "أخطأتُ حين سكتّ. ارجع إلى أختك بسرعة، وإن ضاق بك الحال فنادِ كلباتك بأسمائها. هي تعرف صوتك." },
  ],
  home: [
    { who: "narr", t: "وغابت الشمس، وطلع القمر، ووصلتَ إلى الباب متعبًا…", fx: "night" },
    { who: "me", t: SONG },
    { who: "narr", t: "انفتح الباب ببطء…", fx: "opendoor" },
    { who: "sister", t: "أ… أهلًا يا أخي. ادخل.", act: "think" },
    { who: "narr", t: "كانت فاطمة ترتجف، ولا تنظر في عينيك." },
    { who: "me", t: "إني عطشان يا فاطمة. أين الماء؟" },
    { who: "narr", t: "فأشارت بيدها إلى الزير… ولم تقل شيئًا." },
  ],
  zeer: [
    { who: "ghoul", t: "هم فيك! أنا الغول الجلجول!", fx: "jar" },
    { who: "me", t: "كدى يا فاطنة؟ لماذا لم تخبريني؟" },
    { who: "sister", t: "سامحني يا أخي! غنّى بصوتٍ مثل صوتك ففتحتُ له، ثم خوّفني فسكتّ.", act: "shrug" },
    { who: "me", t: "يابا الغول، خلّني أقول كلمة والا كلمتين." },
    { who: "ghoul", t: "قول… كلمتين بس، وبعدها أشوف شغلي معاك." },
  ],
  call0: [
    { who: "me", t: "عرديب! ساسو! نمرة! الليلة صاحبكن أكلوه!", fx: "call" },
    { who: "narr", t: "لم تسمعك الكلبات… نادِ مرة أخرى." },
  ],
  call1: [
    { who: "me", t: "عرديب! ساسو! نمرة! قطّاعة السلاسل! الليلة صاحبكن أكلوه!", fx: "call" },
    { who: "narr", t: "صلّت السلاسل تحت الظلّة… نادِ بأعلى صوتك.", fx: "chains" },
  ],
  call2: [
    { who: "me", t: "عرديب! ساسو! نمرة! قطّاعة السبع سلاسل! الليلة صاحبكن أكلوه!", fx: "call" },
    { who: "narr", t: "انقطعت السلاسل السبع! هو هو هو هو!", fx: "dogs" },
  ],
  gone: [
    { who: "narr", t: "وجرى الغول وراء الجبل الأسود والكلبات خلفه، ولم تترك منه إلا خصلة شعر، ولم يرجع أبدًا." },
    { who: "narr", t: "وكانت حدأةٌ تتفرّج من فوق الشجرة، فنبحت عليها الكلبات فطارت محتارة، وسقطت منها ريشة." },
    { who: "narr", t: "وطلع الصباح…", fx: "morning" },
  ],
  end: [
    { who: "sister", t: "سامحني يا محمد. خفتُ وغلطتُ، وكان يجب أن أخبرك من أول كلمة.", act: "think" },
    { who: "me", t: "الخوف يغلب أحيانًا يا فاطمة. أنتِ أختي، والمهم أن نقول الحقيقة لبعضنا." },
    { who: "narr", t: "وصنع محمد ربابةً بثلاثة أوتار: وترٌ من خصلة الغول، ووترٌ من ضفيرة فاطمة، ووترٌ ربطه بريشة الحدأة.", fx: "rebab" },
    { who: "narr", t: "قال وتر الغول: جابتني الجرية الشديدة، كنت أحسبها لغف مديدة." },
    { who: "narr", t: "وقال وتر فاطمة: يا محمد شن سويت؟ إنت قلت لي احرسي البيت." },
    { who: "narr", t: "وقال وتر الحدأة: جيت أتفرّج فرّجوني، شالوا ريشي وحيّروني." },
    { who: "sister", t: "اعزف يا أخي، اليوم فرح.", act: "cheer", party: true },
  ],
};
export const NAMES = { ghoul: "الغول", dog0: "عرديب", dog1: "ساسو", dog2: "نمرة" };
const DOGS = [["عرديب", 0x7a4526], ["ساسو", 0xeee2cc], ["نمرة", 0xd0a25c]];
const PRINTS = [[-3.6, -1.8, 0.4], [-1.0, -3.2, 1.2], [2.2, -3.0, 2.0]];

export function createTale(ctx) {
  const { scene, G, sfx, lib, Avatar, QS, addItem, items, floatText, bump, toAr } = ctx;
  const T = { npcs: {}, scenes: SCENES, dogs: [] };
  const V3 = (x, z) => new THREE.Vector3(x, 0, z);
  const st = () => STEPS[G.step]?.id;
  const done = () => { ctx.applyWorld(); ctx.pushNet(true); };

  // the zeer: one great clay jar, tall enough for a ghoul to crouch in, a wooden lid and a drinking gourd on a stone
  function bigJar() {
    const g = new THREE.Group(), clay = new THREE.MeshStandardMaterial({ color: 0xb4663c, roughness: 0.85, side: THREE.DoubleSide }), wet = new THREE.MeshStandardMaterial({ color: 0x8e4c2c, roughness: 0.6, side: THREE.DoubleSide });
    const prof = [[0.36, 0], [0.62, 0.22], [0.78, 0.6], [0.8, 0.95], [0.72, 1.25], [0.64, 1.4], [0.7, 1.5]].map(([x, y]) => new THREE.Vector2(x, y));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(prof.slice(0, 4), 28), wet), new THREE.Mesh(new THREE.LatheGeometry(prof.slice(3), 28), clay));
    const lid = new THREE.Group(), l = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0x8a5e34, roughness: 0.9 })), k = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), l.material); k.position.y = 0.06; lid.add(l, k); lid.position.y = 1.53; g.add(lid); g.userData.lid = lid;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.34, 12), new THREE.MeshStandardMaterial({ color: 0x9a8a78, roughness: 1 })); st.position.set(0.95, 0.17, 0.45); g.add(st);
    const gourd = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc98a3e, roughness: 0.6, side: THREE.DoubleSide })); gourd.position.set(0.95, 0.49, 0.45); g.add(gourd);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
  }
  // the crunched shells of the beetles the ghoul could not resist
  function shells(g) { const m = new THREE.MeshStandardMaterial({ color: 0x1d1a22, roughness: 0.3, metalness: 0.3 }); for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 6, i, 2.6, 0, Math.PI / 2), m); b.scale.y = 0.7; b.position.set(Math.cos(i * 2.4) * 0.45, 0.01, Math.sin(i * 2.4) * 0.3); b.rotation.set(0.3, i, 0.2); g.add(b); } }

  /* ---------- build ---------- */
  T.build = async world => {
    T.world = world;
    world.pods.forEach((p, i) => addItem("j" + i, "j", p));
    PRINTS.forEach(([x, z, r], i) => { const g = prints(true); shells(g); g.position.set(TAM.hut.x + x, ctx.hY(TAM.hut.x + x, TAM.hut.z + z) + 0.01, TAM.hut.z + z); g.rotation.y = r; scene.add(g); addItem("f" + i, "f", g); });
    // a lamp in the yard, lit at night so the zeer and the faces can be seen
    T.lamp = new THREE.PointLight(0xffc98a, 0, 14, 1.6); T.lamp.position.set(-0.6, ctx.hY(-0.6, 11) + 3.0, 11.2); scene.add(T.lamp);
    T.jar = bigJar(); T.jar.position.set(ZEER.x, ctx.hY(ZEER.x, ZEER.z) - 0.04, ZEER.z); scene.add(T.jar); COLLIDERS.push({ x: ZEER.x, z: ZEER.z, r: 0.85 });
    // the three hounds tied under the shade
    DOGS.forEach(([name, col], i) => {
      const d = new Dog(); d.root.scale.setScalar(1.3); d.root.traverse(o => { if (o.isMesh && o.material.color?.getHex() === 0xc9a06a) { o.material = o.material.clone(); o.material.color.set(col); } });
      const o = { d, i, name, x: TAM.kennel.x - 1 + i, z: TAM.kennel.z + 0.2, yaw: Math.PI, sp: 0, follow: -1 }; o.home = V3(o.x, o.z); scene.add(d.root); T.dogs.push(o);
    });
    T.ghoul = new Ghoul({ kid: !!ctx.settings?.kid }); scene.add(T.ghoul.root);
    T.g = { x: TAM.lair.x, z: TAM.lair.z, yaw: 0, sp: 0, mode: "away", path: [], state: "idle", k: 0 };
    const spawn = async (key, spec, x, z, yaw) => { const a = new Avatar(lib, { ...spec }, { shadows: !!QS.shadows }); await a.load(); scene.add(a.root); const n = { key, av: a, x, z, yaw, sp: 0 }; T.npcs[key] = n; place(n); return n; };
    await Promise.all([spawn("sister", CAST.sister, TAM.sister.x, TAM.sister.z, 0.4), spawn("smith", CAST.smith, TAM.smith.x, TAM.smith.z, -2.2)]);
    ctx.colliders.push({ x: TAM.smith.x, z: TAM.smith.z, r: 0.4 });
  };
  function place(n) { n.av.root.position.set(n.x, ctx.hY(n.x, n.z), n.z); n.av.root.rotation.y = n.yaw; }
  function turnTo(o, yaw, dt, k = 5) { let a = yaw - o.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); o.yaw += a * (1 - Math.exp(-dt * k)); }
  function walkTo(n, tx, tz, dt, max = 1.4, stop = 0.15, r = 0.3) {
    const dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz), want = d > stop ? Math.min(max, d * 1.2) : 0;
    n.sp += (want - n.sp) * (1 - Math.exp(-dt * 4));
    if (n.sp > 0.02 && d > 1e-3) { const ox = n.x, oz = n.z; [n.x, n.z] = ctx.collide(ox, oz, ox + dx / d * n.sp * dt, oz + dz / d * n.sp * dt, r); turnTo(n, Math.atan2(dx, dz), dt, 5); if (dt > 0) n.sp = Math.min(n.sp, Math.hypot(n.x - ox, n.z - oz) / dt + 0.01); }
    return d;
  }
  // along waypoints, straight, no colliders (the ghoul and the hounds in full chase)
  function runPath(o, dt, speed) {
    const p = o.path[0]; if (!p) { o.sp *= 0.85; return true; }
    const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); o.sp += (speed - o.sp) * (1 - Math.exp(-dt * 3));
    if (d < 0.35) { o.path.shift(); return !o.path.length; }
    const s = Math.min(d, o.sp * dt); o.x += dx / d * s; o.z += dz / d * s; turnTo(o, Math.atan2(dx, dz), dt, 6); return false;
  }
  function stepNpc(n, dt, P) {
    n.av.root.visible = !n.hidden; if (n.hidden) return;
    n.sp *= 0.9; let lookAt = null; const dp = Math.hypot(P.x - n.x, P.z - n.z);
    if (dp < 5) { lookAt = new THREE.Vector3(P.x, ctx.hY(P.x, P.z) + 1.2, P.z); if (dp < 3.2) turnTo(n, Math.atan2(P.x - n.x, P.z - n.z), dt, 2); }
    place(n); n.av.update(dt, { speed: n.sp, lookAt });
  }

  /* ---------- the hounds ---------- */
  function stepDogs(dt, P) {
    const g = T.g;
    for (const o of T.dogs) {
      if (o.chase) {
        // run at the ghoul's heels, barking; never close enough to bite
        const fx = Math.sin(g.yaw), fz = Math.cos(g.yaw), tx = g.x - fx * (2.2 + o.i * 0.9) + (o.i - 1) * 1.1 * fz, tz = g.z - fz * (2.2 + o.i * 0.9) - (o.i - 1) * 1.1 * fx;
        o.path = [V3(tx, tz)]; runPath(o, dt, 6.2); o.barkT = (o.barkT || o.i * 0.3) - dt; if (o.barkT <= 0) { o.barkT = 0.6 + Math.random() * 0.6; sfx.bark(0.8); }
      } else if (o.follow >= 0) {
        const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), back = 1.5 + (o.follow === 1 ? 0.6 : 0), side = (o.follow - 1) * 1.1, tx = P.x - fx * back + fz * side, tz = P.z - fz * back - fx * side, far = Math.hypot(tx - o.x, tz - o.z);
        o.stuckT = far > 5 && o.sp < 0.8 ? (o.stuckT || 0) + dt : 0; if (far > 20 || o.stuckT > 1.5) { [o.x, o.z] = ctx.collide(tx, tz, tx - fx, tz - fz, 0.3); o.stuckT = 0; o.sp = 0; }
        walkTo(o, tx, tz, dt, far > 4 ? 3.6 : Math.max(1.2, P.sp * 1.1), 0.5, 0.3);
      } else if (o.back) { // walking home to the shade to be tied
        o.stuckT = o.sp < 0.4 ? (o.stuckT || 0) + dt : 0; const d = walkTo(o, o.home.x, o.home.z, dt, 2.2, 0.2, 0.3);
        if (d < 0.35 || o.stuckT > 1.5) { o.x = o.home.x; o.z = o.home.z; o.yaw = Math.PI; o.back = false; o.sp = 0; }
      } else o.sp *= 0.9;
      o.d.lying = o.follow < 0 && !o.chase && !o.back;
      o.d.root.position.set(o.x, ctx.hY(o.x, o.z), o.z); o.d.root.rotation.y = o.yaw; o.d.update(dt, o.sp);
    }
  }

  /* ---------- the ghoul: hidden in the zeer, holds Mohammed by the hand, then flees from the hounds ---------- */
  function stepGhoul(dt, P) {
    const g = T.g, Gh = T.ghoul; Gh.root.visible = g.mode !== "away" && g.mode !== "gone";
    const lid = T.jar.userData.lid, wob = st() === "zeer" ? Math.max(0, Math.sin(ctx.time() * 2.2)) * 0.05 : 0; // the lid stirs: somebody is in there
    if (g.mode === "away") { lid.rotation.z = wob * Math.sin(ctx.time() * 19); lid.position.y = 1.53 + wob * 0.6; return; }
    lid.position.set(-1.05, 0.68, 0.1); lid.rotation.z = 1.25; // thrown aside, leaning on the jar
    if (!Gh.root.visible) return;
    let state = "idle", lift = 0;
    if (g.mode === "jar") { g.k = Math.min(1, g.k + dt * 1.6); lift = -1.9 * (1 - g.k) ** 2; state = g.k < 1 ? "roar" : "idle"; turnTo(g, Math.atan2(P.x - g.x, P.z - g.z), dt, 3); }
    else if (g.mode === "scared") { state = "roar"; g.k += dt / 1.8; g.x = ZEER.x; if (g.k >= 1) { g.mode = "flee"; g.path = [V3(-1.5, 12), V3(0, 15.5), V3(-11, 9), V3(-5, -30), V3(-4, -62)]; sfx.roar?.(0.7); } }
    else if (g.mode === "flee") { state = "flee"; if (runPath(g, dt, 4.6)) { T.dogs.forEach(o => { o.chase = false; }); g.mode = "gone"; ctx.say(SCENES.gone); } }
    Gh.root.position.set(g.x, ctx.hY(g.x, g.z) + lift, g.z); Gh.root.rotation.y = g.yaw; Gh.update(dt, state, g.mode === "flee" ? 0 : g.k * 0.8, g.sp);
  }
  // one call by name; the third breaks the chains
  function call() {
    const k = total(G.world, "zchase"); if (k >= GOALS.chase || T.calling) return; T.calling = true; holdCam();
    ctx.say(SCENES["call" + k], () => { T.calling = false; ctx.cine(null); if (total(G.world, "zchase") > k) return; bump(G.world, "zchase", ctx.pid); floatText(k + 1 >= GOALS.chase ? "جاءت الكلبات!" : "النداء " + toAr(k + 1) + " / " + toAr(GOALS.chase)); done(); });
  }
  function holdCam() { const P = ctx.player, dx = P.x - ZEER.x, dz = P.z - ZEER.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, y = ctx.hY(ZEER.x, ZEER.z); ctx.cine({ from: new THREE.Vector3(ZEER.x + ux * 4.4 + uz * 2.2, y + 1.9, ZEER.z + uz * 4.4 - ux * 2.2), look: new THREE.Vector3(ZEER.x + ux * 0.5, y + 1.4, ZEER.z + uz * 0.5) }); }
  function release() { const g = T.g; if (g.mode !== "jar") return; g.mode = "scared"; g.k = 0; T.dogs.forEach(o => { o.back = false; o.follow = -1; o.chase = true; }); sfx.bark(1); }

  /* ---------- scene effects ---------- */
  T.fx = fx => {
    if (fx === "tie") T.dogs.forEach(o => { o.follow = -1; o.back = true; });
    if (fx === "night") { ctx.night(true); T.dark = true; T.npcs.sister.hidden = true; }
    if (fx === "opendoor") { sfx.creak?.(1); T.npcs.sister.hidden = false; }
    if (fx === "jar") { const g = T.g; g.mode = "jar"; g.k = 0; g.x = ZEER.x; g.z = ZEER.z; T.held = true; sfx.roar?.(0.6); ctx.shake(0.3); ctx.vibrate(90); }
    if (fx === "call") { ctx.me.emote?.("cheer"); }
    if (fx === "chains") { for (let i = 0; i < 7; i++) sfx.tone(1900 + (i % 3) * 260, 0.12, { type: "triangle", vol: 0.1, at: i * 0.13, filter: ["bandpass", 2200, 5] }); sfx.bark(0.4); }
    if (fx === "dogs") release();
    if (fx === "morning") { ctx.night(false); T.dark = false; T.npcs.sister.hidden = false; T.dogs.forEach(o => { o.chase = false; o.follow = o.i; }); }
    if (fx === "rebab") sfx.melody(["D4", "E4", "F#4", "A4", "B4", "A4", "F#4", "E4", "D4", null, "A4", "B4", "D5", "B4", "A4"], [0.3, 0.3, 0.3, 0.45, 0.3, 0.3, 0.3, 0.3, 0.6, 0.15, 0.3, 0.3, 0.45, 0.3, 0.9], { vol: 0.32 });
  };

  /* ---------- what can be done here ---------- */
  T.interactables = () => {
    const out = [], s = st(), npc = T.npcs, P = ctx.player;
    const talkTo = (key, label, act, r = 2.4) => { const n = npc[key]; if (n && !n.hidden) out.push({ pos: V3(n.x, n.z), r, label, icon: "talk", act }); };
    if (s === "sister") talkTo("sister", "تحدّث مع فاطمة", () => ctx.say(SCENES.sister, () => { bump(G.world, "zsis", ctx.pid); npc.sister.hidden = true; done(); }));
    if (s === "dogs") T.dogs.forEach(o => { if (G.world.got["g" + o.i]) return; out.push({ pos: V3(o.x, o.z), r: 1.6, label: "فُكّ «" + o.name + "»", icon: "hand", act: () => { ctx.crouch(0.9); P.face = V3(o.x, o.z); P.doWork(0.8); setTimeout(() => { G.world.got["g" + o.i] = 1; o.follow = count(G.world, "g") - 1; sfx.bark(0.7); floatText("«" + o.name + "» معك " + toAr(count(G.world, "g")) + " / " + toAr(GOALS.dogs)); done(); }, 700); } }); });
    if (s === "pods") for (const it of items) if (it.kind === "j" && !G.world.got[it.id]) out.push({ pos: it.pos, r: 1.4, label: "اجمع ثمر العرديب", icon: "hand", act: () => { ctx.crouch(0.8); P.face = it.pos; P.doWork(0.8); setTimeout(() => { G.world.got[it.id] = 1; sfx.pick(); floatText("ثمر " + toAr(Math.min(GOALS.pods, count(G.world, "j"))) + " / " + toAr(GOALS.pods)); done(); }, 500); } });
    if (s === "door") out.push({ pos: TAM.door, r: 2.4, label: "غنِّ أغنية الباب", icon: "talk", act: () => { P.face = V3(TAM.hut.x, TAM.hut.z); ctx.say(SCENES.door, ch => { if (ch !== "right") { sfx.thud?.(0.2); ctx.say(SCENES.wrong); return; } sfx.creak?.(1); npc.sister.hidden = false; ctx.say(SCENES.open, () => { bump(G.world, "zdoor", ctx.pid); done(); }); }); } });
    if (s === "prints") for (const it of items) if (it.kind === "f" && !G.world.got[it.id]) out.push({ pos: it.pos, r: 1.5, label: "تفحّص الأثر", icon: "eye", act: () => { ctx.crouch(1.0); P.face = it.pos; setTimeout(() => { G.world.got[it.id] = 1; const n = count(G.world, "f"); floatText(n >= GOALS.prints ? "آثار غول!" : "أثر " + toAr(n) + " / " + toAr(GOALS.prints)); done(); if (n >= GOALS.prints) ctx.say(SCENES.prints); }, 700); } });
    if (s === "smith") talkTo("smith", "تحدّث مع الحدّاد", () => ctx.say(SCENES.smith, () => { bump(G.world, "zsmith", ctx.pid); done(); }));
    else if (npc.smith) talkTo("smith", "تحدّث", () => ctx.say([{ who: "smith", t: total(G.world, "zsmith") ? "الله يحفظكم يا ولدي. لا تنسَ: نادِها بأسمائها." : "أهلًا يا ولد الصيّاد." }]));
    if (s === "home") out.push({ pos: TAM.door, r: 2.4, label: "غنِّ أغنية الباب", icon: "talk", act: () => { P.face = V3(TAM.hut.x, TAM.hut.z); { const y = ctx.hY(1, 8); ctx.cine({ from: new THREE.Vector3(-1.6, y + 1.8, 13.2), look: new THREE.Vector3(0.6, y + 1.0, 7.8) }); } ctx.say(SCENES.home, () => { ctx.cine(null); bump(G.world, "zhome", ctx.pid); done(); }); } });
    if (s === "zeer") out.push({ pos: ZEER, r: 2.6, label: "اشرب من الزير", icon: "drop", act: () => {
      const dx = P.x - ZEER.x, dz = P.z - ZEER.z, l = Math.hypot(dx, dz) || 1; P.x = ZEER.x + dx / l * 1.45; P.z = ZEER.z + dz / l * 1.45;
      ctx.workAt(ZEER, 1.0); sfx.water(); setTimeout(() => { holdCam(); ctx.say(SCENES.zeer, () => { ctx.cine(null); bump(G.world, "zzeer", ctx.pid); done(); }); }, 900);
    } });
    if (s === "chase" && !T.calling && T.g.mode === "jar") out.push({ pos: V3(P.x, P.z), r: 99, label: "نادِ كلباتك", icon: "talk", act: call });
    if (s === "rebab" && !T.dark) talkTo("sister", "تحدّث مع فاطمة", () => { const A = npc.sister; ctx.cine({ from: new THREE.Vector3(A.x + 3.4, ctx.hY(A.x, A.z) + 1.7, A.z + 4.2), look: new THREE.Vector3(A.x - 0.5, ctx.hY(A.x, A.z) + 1.0, A.z - 1) }); ctx.say(SCENES.end, () => { ctx.cine(null); bump(G.world, "zend", ctx.pid); T.party = 6; done(); }); }, 3);
    return out;
  };
  T.goalPos = () => {
    const s = st(), npc = T.npcs; if (!s) return null;
    const nearItem = k => { let b = null, bd = 1e9; for (const it of items) if (it.kind === k && !G.world.got[it.id]) { const d = Math.hypot(it.pos.x - ctx.player.x, it.pos.z - ctx.player.z); if (d < bd) { bd = d; b = it.pos; } } return b; };
    if (s === "sister" || s === "rebab") return npc.sister;
    if (s === "dogs") return TAM.kennel;
    if (s === "pods") return nearItem("j");
    if (s === "door" || s === "home") return TAM.door;
    if (s === "prints") return nearItem("f");
    if (s === "smith") return npc.smith;
    if (s === "zeer" || s === "chase") return ZEER;
    return null;
  };
  T.gear = () => ({ eggs: 0, bundle: 0, bucket: 0, tool: 0, wood: 0 });
  T.apply = first => {
    const w = G.world, s = st(), npc = T.npcs; if (!npc.sister) return;
    const idx = STEPS.findIndex(x => x.id === s), past = id => idx < 0 || idx > STEPS.findIndex(x => x.id === id);
    for (const it of items) { if (it.kind === "j") { it.obj.visible = !w.got[it.id]; it.ring.visible = s === "pods" && !w.got[it.id]; } if (it.kind === "f") it.ring.visible = s === "prints" && !w.got[it.id]; }
    // another traveller may have moved the tale on: keep the ghoul and the hounds where the story has them
    if (s === "chase" && T.g.mode === "away") { T.fx("jar"); T.g.k = 1; T.held = first; }
    if (s === "home") npc.sister.hidden = true;
    if (first) {
      delete G.inv.whistle;
      if (!past("door")) T.dogs.forEach(o => { if (w.got["g" + o.i]) o.follow = o.i; });
      if (past("chase")) T.dogs.forEach(o => { o.follow = o.i; });
      if (s === "dogs" || s === "pods" || s === "door") npc.sister.hidden = true;
      if (s === "zeer" || s === "chase") { ctx.night(true); T.dark = true; }
      if (s === "chase") { const P = ctx.player; P.x = ZEER.x + 0.6; P.z = ZEER.z + 1.4; }
    } else if (past("chase") && T.g.mode === "jar") release();
  };
  T.tick = (dt, P) => {
    for (const n of Object.values(T.npcs)) stepNpc(n, dt, P);
    stepDogs(dt, P); stepGhoul(dt, P);
    T.lamp.intensity = T.dark ? 26 + 2 * Math.sin(ctx.time() * 9) * Math.sin(ctx.time() * 3.1) : 0;
    P.speedK = T.held && st() === "chase" && T.g.mode === "jar" ? 0.01 : 1; // the ghoul has him by the hand
    // the forge's coals glow and the smith's hammer rings now and then
    const coal = T.world.forge.userData.coal; coal.material.emissiveIntensity = 1.2 + 0.4 * Math.sin(ctx.time() * 5) * Math.sin(ctx.time() * 1.7);
    T.hamT = (T.hamT || 2) - dt; if (T.hamT <= 0) { T.hamT = 3 + Math.random() * 4; const d = Math.hypot(P.x - TAM.forge.x, P.z - TAM.forge.z); if (d < 22) for (let i = 0; i < 3; i++) sfx.tone(1650 + i * 20, 0.18, { type: "triangle", vol: 0.06 * (1 - d / 22), at: i * 0.32, filter: ["bandpass", 1700, 6] }); }
    if (T.party > 0) { const was = T.party; T.party -= dt; if (Math.floor(was) !== Math.floor(T.party)) { sfx.zaghrouta?.(); sfx.drums?.(); if (Math.random() < 0.5) sfx.bark(0.6); npc().forEach(n => n.av.emote("clap")); } }
  };
  const npc = () => Object.values(T.npcs).filter(n => !n.hidden);
  const proxy = new THREE.Object3D();
  T.speakers = key => {
    if (key === "ghoul") { proxy.position.set(T.g.x, ctx.hY(T.g.x, T.g.z), T.g.z); return { root: proxy, height: 2.7 }; }
    if (key === "sister" && T.npcs.sister?.hidden) { proxy.position.set(TAM.door.x, ctx.hY(TAM.door.x, TAM.door.z), TAM.door.z); return { root: proxy, height: 2.4 }; }
    return T.npcs[key]?.av;
  };
  T.eggs = () => {};
  return T;
}
