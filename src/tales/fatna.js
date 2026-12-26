// الحكاية الثانية: «فاطمة السمحة والسعلوة» — retold in our own words from the Sudanese folk tale, softened for children:
// Fatna and her friends run away and shelter with a "kind old woman", the si'luwa. Fatna sees through her, buries the food,
// asks for water in an unbaked jar and slips away, but little Maryam ate too much to run. The player follows the tracks,
// unmasks the old woman, finds Fatna in the baobab, and with her and Wad al-Nimair brings Maryam back from the cave.
// The si'luwa chases them to the river, where the crocodile carries her off. Nobody is hurt or eaten.
import * as THREE from "three";
import { total, count } from "../core/quests.js";
import { WILD, Ghoul, Hyena, ARENA_Y } from "../world/wild.js";
import { CAST } from "../actors/cast.js";

export const TALE_ID = "fatna";
export const TALE_TITLE = "الحكاية الثانية · فاطمة السمحة والسعلوة";
export const CHAPTER = "الخلاء والجبل";
export const GOALS = { track: 8, clues: 3, untie: 4, boil: 0 };
const S = (id, title, hint, target, done, extra = {}) => ({ id, title, hint, target, done, ...extra });
export const STEPS = [
  S("mother", "كلّم أم فاطمة", "أم فاطمة قلقة عند بيتها في القرية", "mother", w => total(w, "fmom") >= 1),
  S("track", "تتبّع آثار البنات في الرمل", "آثار الأقدام الصغيرة تتّجه شمالًا عبر الوادي. امشِ على الأثر", "track", w => count(w, "p") >= GOALS.track, { goal: GOALS.track, have: w => count(w, "p") }),
  S("oldw", "كلّم العجوز تحت التبلدي", "انتهى الأثر عند كوخ العجوز تحت شجرة التبلدي الكبيرة", "oldwoman", w => total(w, "fold") >= 1),
  S("clues", "تفحّص ما حول الكوخ", "العجوز تقول إنها لم ترَ أحدًا… ابحث عن ثلاثة أدلّة حول كوخها", "clues", w => count(w, "k") >= GOALS.clues, { goal: GOALS.clues, have: w => count(w, "k") }),
  S("reveal", "واجه العجوز بالأدلّة", "عُد إلى العجوز وأخبرها بما وجدت", "oldwoman", w => total(w, "frevl") >= 1),
  S("hollow", "ابحث عن البنات", "همسٌ خافت يأتي من جوف شجرة التبلدي", "hollow", w => total(w, "fhol") >= 1),
  S("nimair", "اطلب العون من ود النمير عند البئر", "البئر في الوادي شرقًا", "nimair", w => total(w, "fnim") >= 1),
  S("sneak", "تسلّل إلى كهف الجبل دون أن تراك الضباع", "اضغط «تسلّل»، واختبئ خلف الصخور والشجيرات، ولا تمشِ أمام أعين الضباع", "arena", w => total(w, "fsnk") >= 1),
  S("untie", "فُكّ حبال مريم", "اضغط مطوّلًا على «فُكّ الحبل» عند العمود في فم الكهف", "post", w => total(w, "untie") >= GOALS.untie, { goal: GOALS.untie, have: w => total(w, "untie") }),
  S("duel", "النزال: اطرد السعلوة!", "حين ترفع يديها اضغط «تفادَ»، وحين تتعب اضغط «اضرب»", "ghoul", w => total(w, "fduel") >= 1),
  S("home", "أرجِعوا البنات إلى أهلهن", "عودوا جنوبًا إلى القرية", "mother", w => total(w, "fhome") >= 1),
];
export const INTRO = [
  { who: "grandma", t: "حجيتكم ما بجيتكم…", reply: "خيرًا جانا وجاكم" },
  { who: "grandma", t: "كان في قرية على طرف الخلاء بنتٌ اسمها فاطمة، ولجمالها وطيب قلبها سمّوها فاطمة السمحة." },
  { who: "grandma", t: "وتحت شجرة التبلدي الكبيرة في الخلاء سكنت عجوزٌ غريبة… لا يعرف أحد من أين جاءت." },
  { who: "grandma", t: "وكان أخو فاطمة فارسًا إذا حلف نفّذ. وجد يومًا شعرة طويلة عند الشاطئ، فحلف أن تكون صاحبتها عروسًا، ولم يسأل من هي ولا هل ترضى… وكانت الشعرة شعرة فاطمة أخته!" },
  { who: "grandma", t: "فهربت فاطمة مع ست من صاحباتها، حتى أظلم الليل ورأين نارًا من بعيد. تعالوا ندخل الحكاية." },
];
export function outro() {
  return [
    { who: "grandma", t: "وحمل التمساح السعلوة بعيدًا، وما رجعت إلى قرية فاطمة أبدًا." },
    { who: "grandma", t: "وتنكّرت فاطمة يومًا في عباءة شيخ عجوز ورعت حمام ود النمير، وغلبته في السيجة سبع مرّات! فلمّا كشف سرّها ستره، ثم خطبها فرضيت، وأقام أهل القرية فرحًا سبعة أيام." },
    { who: "grandma", t: "والحكمة يا أحبابي: العقل يغلب القوّة، ولا تأكل عند غريب، ولا تحلف قبل أن تعرف." },
    { who: "grandma", t: "والشجاع ليس الذي لا يخاف، بل الذي يخاف ويفعل الصواب، ومعه أصحابه." },
    { who: "grandma", t: "وانتهت الحُجوة… وانحترت وانبترت في جُحر الصغيّر فينا!", act: "clap" },
  ];
}
const SCENES = {
  mother: [
    { who: "mother", t: "الحمد لله أنك جئت يا ولدي! حلف أخو فاطمة حلفًا متعجّلًا، فهربت بنتي مع ست من صاحباتها، ومعهن مريم الصغيرة. ندم أخوها، لكنهن لم يرجعن." },
    { who: "mother", t: "انظر، هذه آثار أقدامهنّ في الرمل تذهب شمالًا نحو الوادي. اتبعها، ولا تبتعد عن الأثر." },
  ],
  oldw: [
    { who: "oldwoman", t: "أهلًا يا ولدي… ما الذي جاء بك إلى هذا الخلاء؟" },
    { who: "me", t: "سلامٌ يا حبّوبة. أبحث عن فاطمة وصاحباتها. آثارهنّ تنتهي هنا." },
    { who: "oldwoman", t: "بنات؟ لا والله، ما رأيت أحدًا اليوم. تعال اجلس، أخبز لك كسرة وأسقيك لبنًا أحمر وأخضر وأزرق…", act: "shrug" },
    { who: "narr", t: "صوت العجوز خشن، وعيناها تلمعان. انظر حولك جيدًا قبل أن تجلس." },
  ],
  reveal: [
    { who: "me", t: "يا حبّوبة! هذا سوار فاطمة، وهذا القادوس المكسور، وهذه آثار أقدام بمخالب تخرج من بيتك!" },
    { who: "oldwoman", t: "هه هه… ولدٌ شاطر!", act: "think" },
    { who: "narr", t: "وفجأة انتفضت العجوز، وطالت يداها، ونبت لها شعر كثيف… إنها السعلوة نفسها!", fx: "transform" },
    { who: "ghoul", t: "ضحكت عليّ فاطمة بالقادوس والحبل، وهربت! لكن مريم أكلت حتى ثقلت، وهي عندي في كهف الجبل، والضباع تحرس الطريق!", fx: "roar" },
    { who: "narr", t: "وجرت السعلوة نحو الجبل… وسمعتَ همسًا خافتًا يأتي من جوف شجرة التبلدي.", fx: "run" },
  ],
  hollow: [
    { who: "fatna", t: "أنا فاطمة، وهاتان آمنة وحوّاء. طلبنا منها الماء في قادوسٍ نيّ، وربطنا الحبل في الشجرة لتظنّ أننا ما زلنا هنا، ثم هربنا." },
    { who: "friend2", t: "لكن مريم الصغيرة أكلت وشربت حتى ما قدرت تجري، فأخذتها السعلوة!" },
    { who: "friend1", t: "ود النمير الشجاع يسقي جمله عند البئر في الوادي. اذهبوا إليه، سيساعدكم!" },
    { who: "fatna", t: "آمنة وحوّاء، الحقا بالثلاث الباقيات إلى القرية وطمئنّ أهلنا. وأنا لا أترك مريم… سآتي معك." },
  ],
  nimair: [
    { who: "nimair", t: "السلام عليكم. ما بكم تجرون هكذا؟" },
    { who: "me", t: "السعلوة أخذت مريم الصغيرة إلى كهف الجبل!" },
    { who: "nimair", t: "السعلوة تنام في النهار، لكن ضباعها تحرس الطريق. سنتسلّل بين الصخور والشجيرات، ولا نمشي أمام أعينها.", act: "think" },
    { who: "nimair", t: "خذ هذا العكّاز. وإن صحت السعلوة: حين ترفع يديها ابتعد عنها بسرعة، وحين تتعب اضربها. وأنا معك." },
    { who: "narr", t: "اضغط «تسلّل» لتمشي منخفضًا بهدوء. الضبع يرى ما أمامه فقط، ولا يراك خلف الصخر." },
  ],
  cave: [
    { who: "maryamS", t: "دِئتم… أقصد جئتم! بهدوء… السعلوة نائمة هناك. فُكّوا الحبل بسرعة." },
    { who: "fatna", t: "لا تخافي يا مريم، نحن معك." },
  ],
  wake: [
    { who: "ghoul", t: "من الذي يسرق صيدتي؟!", fx: "roar" },
    { who: "nimair", t: "الآن! حين ترفع يديها تفادَ، وحين تتعب اضربها!" },
  ],
  won: [
    { who: "ghoul", t: "آآه… سألحقكم! إن شاء الله يلاقيكم بحرٌ فيه تمساح!" },
    { who: "narr", t: "وجرت السعلوة وراء الجبل حتى وصلت النهر، وركبت على ظهر التمساح ليحملها، فلطمته بعودها… فغاص بها بعيدًا، ولم يرها أحد بعدها أبدًا.", fx: "flee" },
    { who: "maryamS", t: "شكرًا لكم… ولن آكل عند الغرباء بعد اليوم!" },
    { who: "nimair", t: "هيّا نرجع إلى القرية قبل الليل، أهلكنّ ينتظرونكنّ." },
  ],
  home: [
    { who: "mother", t: "فاطمة! مريم! يا بناتي! الحمد لله على سلامتكن!", act: "clap" },
    { who: "fatna", t: "يا أمّي، هذا تتبّع أثرنا وكشف السعلوة، وود النمير ساعدنا حتى رجعت مريم." },
    { who: "mother", t: "وأخوكِ يا فاطمة ندم على حلفه. لا يتزوّج أحدٌ إلا برضاه." },
    { who: "fatna", t: "سامحته يا أمّي.", party: true },
    { who: "narr", t: "وانطلقت الزغاريد في القرية، ودقّت الدلوكة، وفرح الجميع." },
  ],
};
export const NAMES = { ghoul: "السعلوة" };

export function createTale(ctx) {
  const { scene, G, sfx, lib, Avatar, QS, addItem, items, toast, floatText, bump, toAr } = ctx;
  const T = { npcs: {}, scenes: SCENES, hyenas: [], fight: null, sneaking: false };
  const V3 = (x, z) => new THREE.Vector3(x, 0, z);
  const st = () => STEPS[G.step]?.id;

  /* ---------- build ---------- */
  T.build = async world => {
    T.world = world;
    for (const p of world.trail) addItem(p.id, "p", p.obj);
    for (const c of world.clues) addItem(c.id, "k", c.obj);
    // the ghoul: sits by the cave unless he is the old woman at the baobab
    T.ghoul = new Ghoul({ kid: !!ctx.settings?.kid }); scene.add(T.ghoul.root); T.ghoul.root.visible = false;
    T.gh = { x: WILD.cave.x + 4.2, z: WILD.cave.z + 3.2, yaw: Math.PI * 0.85, state: "sleep", k: 0, sp: 0 };
    // hyenas patrol the slope between the baobab and the mountain
    const P = (...a) => a.map(([x, z]) => V3(x, z));
    for (const [i, path] of [P([-13, -9], [-1, -9.5], [7, -8]), P([10, -15], [0, -17], [-11, -16]), P([-6, -21], [6, -21.5])].entries()) { const h = new Hyena(path, 40 + i); scene.add(h.root); T.hyenas.push(h); }
    // a red warning ring on the ground in front of the ghoul before he swipes
    T.ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 3.1, 40, 1, -1.0, 2.0), new THREE.MeshBasicMaterial({ color: 0xff3a20, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    T.ring.rotation.x = -Math.PI / 2; scene.add(T.ring);
    // a puff of dust for the transformation
    const dc = document.createElement("canvas"); dc.width = dc.height = 64; const dg = dc.getContext("2d"), gr = dg.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, "rgba(190,160,120,.9)"); gr.addColorStop(1, "rgba(190,160,120,0)"); dg.fillStyle = gr; dg.fillRect(0, 0, 64, 64);
    T.puff = []; const pm = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(dc), transparent: true, depthWrite: false, opacity: 0 });
    for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(pm.clone()); s.visible = false; scene.add(s); T.puff.push(s); }
    // the people
    const spawn = async (key, x, z, yaw, extra = {}) => { const c = CAST[key]; const a = new Avatar(lib, { ...c }, { shadows: !!QS.shadows }); await a.load(); scene.add(a.root); const n = { key, av: a, x, z, yaw, sp: 0, home: V3(x, z), follow: -1, ...extra }; T.npcs[key] = n; place(n); return n; };
    await Promise.all([
      spawn("mother", WILD.mother.x, WILD.mother.z, Math.PI * 1.1),
      spawn("oldwoman", WILD.oldwoman.x, WILD.oldwoman.z, 0.3),
      spawn("friend1", WILD.hollow.x - 0.4, WILD.hollow.z - 0.2, 0, { hidden: true }),
      spawn("friend2", WILD.hollow.x + 0.4, WILD.hollow.z - 0.3, 0, { hidden: true }),
      spawn("nimair", WILD.nimair.x, WILD.nimair.z, -2.2),
      spawn("fatna", WILD.hollow.x, WILD.hollow.z - 0.5, 0, { hidden: true }),
      spawn("maryamS", WILD.post.x, WILD.post.z - 0.05, 0, { tied: true }),
    ]);
  };
  function place(n) { n.av.root.position.set(n.x, ctx.hY(n.x, n.z), n.z); n.av.root.rotation.y = n.yaw; }
  function turnTo(n, yaw, dt, k = 5) { let a = yaw - n.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); n.yaw += a * (1 - Math.exp(-dt * k)); }
  function walkTo(n, tx, tz, dt, max = 1.4, stop = 0.15) {
    const dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz), want = d > stop ? Math.min(max, d * 1.2) : 0;
    n.sp += (want - n.sp) * (1 - Math.exp(-dt * 4));
    if (n.sp > 0.02 && d > 1e-3) { const ox = n.x, oz = n.z; [n.x, n.z] = ctx.collide(ox, oz, ox + dx / d * n.sp * dt, oz + dz / d * n.sp * dt, 0.3); turnTo(n, Math.atan2(dx, dz), dt, 6); if (dt > 0) n.sp = Math.min(n.sp, Math.hypot(n.x - ox, n.z - oz) / dt + 0.01); }
    return d;
  }
  T.followers = () => Object.values(T.npcs).filter(n => n.follow >= 0);
  function stepNpc(n, dt, P) {
    if (n.gone) { n.av.root.visible = false; return; }
    n.av.root.visible = !n.hidden;
    let lookAt = null;
    if (n.follow >= 0) {
      const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), side = n.follow % 2 ? -0.9 : 0.9, back = 1.5 + Math.floor(n.follow / 2) * 1.2;
      const tx = P.x - fx * back + fz * side, tz = P.z - fz * back - fx * side, far = Math.hypot(tx - n.x, tz - n.z);
      n.stuckT = far > 5 && n.sp < 0.9 ? (n.stuckT || 0) + dt : 0;
      if (far > 16 || n.stuckT > 1.2) { [n.x, n.z] = ctx.collide(tx, tz, tx - fx * 1.5, tz - fz * 1.5, 0.3); n.stuckT = 0; n.sp = 0; }
      const d = walkTo(n, tx, tz, dt, far > 4 ? 3.2 : Math.max(T.sneaking ? 0.9 : 1.3, P.sp * 1.05), 0.5);
      if (d < 0.6 && P.sp < 0.2) turnTo(n, Math.atan2(P.x - n.x, P.z - n.z), dt, 3);
      n.av.sneak = T.sneaking;
    } else if (n.goto) { if (walkTo(n, n.goto.x, n.goto.z, dt, n.run ? 3 : 1.3, 0.2) < 0.25) { n.goto = null; if (n.then) { n.then(); n.then = null; } } }
    else n.sp += (0 - n.sp) * (1 - Math.exp(-dt * 5));
    const dp = Math.hypot(P.x - n.x, P.z - n.z);
    if (dp < 5 && n.sp < 0.3 && !n.tied) { lookAt = new THREE.Vector3(P.x, ctx.hY(P.x, P.z) + 1.4, P.z); if (n.follow < 0 && dp < 3.2 && !n.goto) turnTo(n, Math.atan2(P.x - n.x, P.z - n.z), dt, 2); }
    n.av.root.position.set(n.x, ctx.hY(n.x, n.z), n.z); n.av.root.rotation.y = n.yaw;
    n.av.update(dt, { speed: n.sp, lookAt });
  }

  /* ---------- the transformation and the ghoul's run to the cave ---------- */
  function puff(x, z, y0 = 0.3) { T.puffT = 1.2; T.puff.forEach((s, i) => { s.visible = true; s.userData.v = new THREE.Vector3((Math.random() - 0.5) * 2.4, 0.6 + Math.random() * 1.6, (Math.random() - 0.5) * 2.4); s.position.set(x, ctx.hY(x, z) + y0 + Math.random() * 1.2, z); s.scale.setScalar(0.6 + Math.random() * 0.6); }); }
  function stepPuff(dt) { if (!(T.puffT > 0)) return; T.puffT -= dt; T.puff.forEach(s => { s.position.addScaledVector(s.userData.v, dt); s.scale.multiplyScalar(1 + dt * 1.5); s.material.opacity = Math.max(0, T.puffT / 1.2) * 0.85; if (T.puffT <= 0) s.visible = false; }); }
  T.fx = fx => {
    const O = T.npcs.oldwoman, g = T.gh;
    if (fx === "transform") { puff(O.x, O.z); O.gone = true; g.x = O.x; g.z = O.z; g.yaw = O.yaw; g.state = "roar"; g.k = 0; T.ghoul.root.visible = true; sfx.roar?.(); sfx.whoosh?.(); ctx.vibrate(150); }
    if (fx === "roar") { g.state = "roar"; g.k = 0; sfx.roar?.(); }
    if (fx === "run") { g.state = "flee"; g.runTo = V3(WILD.cave.x + 4.2, WILD.cave.z + 3.2); g.then = () => { g.state = "sleep"; g.yaw = Math.PI * 0.85; }; }
    if (fx === "flee") { g.state = "flee"; g.runTo = V3(40, -70); g.then = () => { T.ghoul.root.visible = false; g.gone = true; }; }
  };

  /* ---------- stealth: hyenas see in front of them, not through rocks; sneaking makes you hard to notice ---------- */
  function seen(h, P) {
    const dx = P.x - h.x, dz = P.z - h.z, d = Math.hypot(dx, dz), range = h.range * (T.sneaking ? 0.6 : 1);
    if (d > range) return false;
    let a = Math.atan2(dx, dz) - h.view; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > 0.68) return false;
    if (T.sneaking && T.world.bushes.some(b => Math.hypot(P.x - b.x, P.z - b.z) < b.r)) return false; // crouched in a thorn bush
    for (const r of T.world.rocks) { // is a rock between them?
      const ex = P.x - h.x, ez = P.z - h.z, L2 = ex * ex + ez * ez, u = Math.max(0, Math.min(1, ((r.x - h.x) * ex + (r.z - h.z) * ez) / L2));
      if (Math.hypot(h.x + ex * u - r.x, h.z + ez * u - r.z) < r.r * 0.85 && u > 0.05 && u < 0.97) return false;
    }
    return true;
  }
  function stepStealth(dt, P) {
    const on = st() === "sneak";
    for (const h of T.hyenas) {
      h.update(dt, ctx.hY);
      if (!on || T.caught) { h.alert = Math.max(0, h.alert - dt); continue; }
      if (seen(h, P)) { if (h.alert < 0.05) { sfx.hyena?.(); } h.alert += dt * (T.sneaking ? 1.1 : 1.8); }
      else h.alert = Math.max(0, h.alert - dt * 0.6);
      if (h.alert >= 1) caught();
    }
    if (on && Math.hypot(P.x - WILD.arena.x, P.z - WILD.arena.z) < 7.5 && !T.caught) {
      bump(G.world, "fsnk", ctx.pid); setSneak(false); ctx.applyWorld(); ctx.pushNet(true); sfx.done();
      ctx.say(SCENES.cave);
    }
  }
  function caught() {
    T.caught = true; sfx.hyena?.(1); ctx.vibrate(200); ctx.fade(true, "رأتك الضباع!");
    setTimeout(() => { for (const h of T.hyenas) { h.alert = 0; h.wi = 0; h.x = h.path[0].x; h.z = h.path[0].z; } const c = WILD.check; ctx.player.place(c.x, c.z, Math.PI); const N = T.npcs.nimair; N.x = c.x + 1; N.z = c.z + 1.5; ctx.fade(false); T.caught = false; toast("تسلّل خلف الصخور والشجيرات، وانتظر حتى يلتفت الضبع"); }, 1500);
  }
  function setSneak(on) { T.sneaking = on; ctx.player.speedK = on ? 0.45 : 1; ctx.me.sneak = on; ctx.hud.sneak(on); }
  T.toggleSneak = () => { if (st() !== "sneak" && !T.sneaking) return; setSneak(!T.sneaking); sfx.ui(); };

  /* ---------- the duel ---------- */
  const kid = () => !!ctx.settings?.kid;
  function startFight() {
    const g = T.gh; g.state = "roar"; g.k = 0; g.x = WILD.arena.x + 3.5; g.z = WILD.arena.z - 3.5; g.yaw = Math.PI;
    T.fight = { hp: kid() ? 10 : 14, max: kid() ? 10 : 14, hearts: kid() ? 5 : 3, maxH: kid() ? 5 : 3, t: 0, swipes: 0, roared: false, nimT: 3, tipT: 0, inv: 0 };
    ctx.hud.fight(T.fight); sfx.battle?.(true);
    for (const [i, k] of ["maryamS", "fatna"].entries()) { const F = T.npcs[k]; F.follow = -1; F.goto = V3(WILD.cave.x - 3.2 - i * 0.9, WILD.cave.z + 2.2 + i * 0.3); F.then = () => { F.yaw = 0.6; }; }
    const N = T.npcs.nimair; N.follow = -1; N.goto = V3(WILD.arena.x - 3.5, WILD.arena.z + 1);
  }
  function resetFight() {
    ctx.fade(true, "حاول مرة أخرى!"); sfx.battle?.(false);
    setTimeout(() => { ctx.player.place(WILD.arena.x, WILD.arena.z + 3, Math.PI); startFight(); ctx.fade(false); }, 1500);
  }
  function endFight() {
    T.fight.done = true; ctx.hud.fight(null); sfx.battle?.(false); sfx.done();
    ctx.say(SCENES.won, () => { bump(G.world, "fduel", ctx.pid); T.fight = null; const { fatna: F, nimair: N, maryamS: M } = T.npcs; M.tied = false; F.follow = 0; N.follow = 1; M.follow = 2; F.goto = M.goto = N.goto = null; ctx.applyWorld(); ctx.pushNet(true); });
  }
  const DUR = { windup: () => (kid() ? 1.5 : 1.05), swipe: () => 0.35, recover: () => 1.6, roar: () => 1.3, charge: () => 1.6, stunned: () => 3.2, hit: () => 0.25 };
  function setG(s) { const g = T.gh; g.state = s; g.k = 0; g.t = 0; }
  function stepFight(dt, P) {
    const f = T.fight, g = T.gh; if (!f || f.done) return;
    f.inv = Math.max(0, f.inv - dt); g.t = (g.t || 0) + dt; const dur = DUR[g.state]?.() || 1; g.k = Math.min(1, g.t / dur);
    const dx = P.x - g.x, dz = P.z - g.z, d = Math.hypot(dx, dz), face = Math.atan2(dx, dz);
    let sp = 0;
    if (g.state === "walk" || g.state === "idle") {
      turnTo(g, face, dt, 4); sp = d > 2.4 ? (kid() ? 1.3 : 1.7) : 0;
      if (d < 2.6) setG("windup");
      if (!f.roared && f.hp <= f.max / 2) { f.roared = true; setG("roar"); sfx.roar?.(); }
      else if (f.roared && f.swipes >= 2 && d > 4) { f.swipes = 0; setG("charge"); g.dir = face; sfx.roar?.(0.6); }
    } else if (g.state === "windup") { turnTo(g, face, dt, 2.5); if (g.k >= 1) { setG("swipe"); sfx.whoosh?.(); } }
    else if (g.state === "swipe") {
      if (!g.struck && g.t > 0.12) { g.struck = true; f.swipes++;
        const fx = Math.sin(g.yaw), fz = Math.cos(g.yaw), dot = (dx * fx + dz * fz) / Math.max(d, 0.01);
        if (d < 3.1 && dot > 0.25 && !(P.dash?.t > 0) && f.inv <= 0) hurt(P, fx, fz); }
      if (g.k >= 1) { g.struck = false; setG("recover"); if (f.tipT <= 0) { toast("تعبت السعلوة! اضربها الآن"); f.tipT = 8; } }
    }
    else if (g.state === "recover" || g.state === "hit") { if (g.k >= 1) setG("walk"); }
    else if (g.state === "roar") { if (g.k >= 1) setG("walk"); }
    else if (g.state === "charge") {
      sp = 6.5; const ox = g.x, oz = g.z; g.yaw = g.dir; g.x += Math.sin(g.dir) * sp * dt; g.z += Math.cos(g.dir) * sp * dt; sp = 0;
      const hitRock = T.world.rocks.find(r => Math.hypot(r.x - g.x, r.z - g.z) < r.r + 0.9);
      if (hitRock) { g.x = ox; g.z = oz; setG("stunned"); sfx.thud?.(); ctx.vibrate(120); ctx.shake(0.5); toast("اصطدمت بالصخرة! اضربها الآن"); }
      else if (Math.hypot(P.x - g.x, P.z - g.z) < 1.4 && !(P.dash?.t > 0) && f.inv <= 0) { hurt(P, Math.sin(g.dir), Math.cos(g.dir)); setG("recover"); }
      else if (g.k >= 1 || Math.hypot(g.x - WILD.arena.x, g.z - WILD.arena.z) > 10) setG("recover");
    }
    else if (g.state === "stunned") { if (g.k >= 1) setG("walk"); }
    if (sp > 0) { const ox = g.x, oz = g.z; [g.x, g.z] = ctx.collide(ox, oz, ox + Math.sin(g.yaw) * sp * dt, oz + Math.cos(g.yaw) * sp * dt, 0.9); }
    g.sp = sp;
    // the warning ring while he winds up
    T.ring.material.opacity = g.state === "windup" ? 0.25 + 0.35 * g.k + 0.1 * Math.sin(g.t * 20) : g.state === "swipe" ? 0.6 : 0;
    T.ring.position.set(g.x, ctx.hY(g.x, g.z) + 0.06, g.z); T.ring.rotation.z = g.yaw - Math.PI / 2;
    // Wad al-Nimair strikes when the ghoul is tired or stunned
    f.nimT -= dt; f.tipT -= dt;
    const N = T.npcs.nimair;
    if ((g.state === "recover" || g.state === "stunned") && f.nimT <= 0) { f.nimT = 2.6; N.goto = V3(g.x - Math.sin(g.yaw + 1.6) * 1.8, g.z - Math.cos(g.yaw + 1.6) * 1.8); N.then = () => { N.av.workStyle = "strike"; N.strikeT = 0.5; damage(1, true); }; }
    if (N.strikeT > 0) { N.strikeT -= dt; N.av.workW = 1; } else if (N.av.workStyle === "strike") N.av.workStyle = null;
    // the duel camera: behind the player, looking past them at the ghoul, pulled back so both are in view
    P.camYawT = Math.atan2(P.x - g.x, P.z - g.z) + 0.35; P.zoomT = 1.55; P.pitchT = 0.38;
    // keep the duel on the shelf
    const ax = P.x - WILD.arena.x, az = P.z - WILD.arena.z, ad = Math.hypot(ax, az); if (ad > 10) P.place(WILD.arena.x + ax / ad * 10, WILD.arena.z + az / ad * 10, P.yaw);
    ctx.hud.fight(f);
  }
  function hurt(P, fx, fz) {
    const f = T.fight; f.hearts--; f.inv = 1.2; sfx.hurt?.(); ctx.vibrate(140); ctx.shake(0.6);
    P.dash = { vx: fx * 7, vz: fz * 7, t: 0.35 };
    if (f.hearts <= 0) { f.done = true; ctx.hud.fight(null); setTimeout(resetFight, 300); }
  }
  function damage(n, byNimair = false) {
    const f = T.fight, g = T.gh; if (!f || f.done) return;
    const mult = g.state === "stunned" ? 2 : 1; f.hp = Math.max(0, f.hp - n * mult); sfx.thwack?.(byNimair ? 0.6 : 1);
    if (g.state !== "stunned") setG("hit");
    g.x += Math.sin(g.yaw) * -0.35; g.z += Math.cos(g.yaw) * -0.35;
    if (f.hp <= 0) endFight();
  }
  T.attack = () => {
    const P = ctx.player; if (P.workT > 0 || !T.fight || T.fight.done) return;
    const g = T.gh; P.face = V3(g.x, g.z); P.doWork(0.45); P.tool = "stick"; ctx.me.workStyle = "strike"; sfx.whoosh?.(0.5);
    setTimeout(() => { const dx = g.x - P.x, dz = g.z - P.z, d = Math.hypot(dx, dz); if (d < 2.9 && !["swipe", "charge", "roar"].includes(g.state)) damage(1); else if (d < 2.9) sfx.thud?.(0.4); }, 260);
  };
  T.dodge = () => {
    const P = ctx.player; if (!T.fight || T.fight.done || (P.dash?.t > 0) || (T.dodgeCd > 0)) return;
    const g = T.gh; let ax = P.x - g.x, az = P.z - g.z; const l = Math.hypot(ax, az) || 1; ax /= l; az /= l;
    const [jx, jy] = ctx.input?.move?.() || [0, 0]; let dx = ax, dz = az;
    if (Math.hypot(jx, jy) > 0.3) { const s = Math.sin(P.camYaw), c = Math.cos(P.camYaw); dx = -s * (-jy) + c * jx; dz = -c * (-jy) - s * jx; const m = Math.hypot(dx, dz) || 1; dx /= m; dz /= m; }
    P.dash = { vx: dx * 8.5, vz: dz * 8.5, t: 0.32 }; T.dodgeCd = 0.55; sfx.whoosh?.(0.7); ctx.me.emote?.("shrug");
  };

  /* ---------- what can be done here ---------- */
  T.interactables = () => {
    const out = [], s = st(), npc = T.npcs, I = G.inv;
    const talkTo = (key, label, act, r = 2.3) => { const n = npc[key]; if (n && !n.gone && !n.hidden) out.push({ pos: V3(n.x, n.z), r, label, icon: "talk", act }); };
    if (T.fight && !T.fight.done) return [{ pos: V3(ctx.player.x, ctx.player.z), r: 99, label: "اضرب", icon: "stick", hold: true, act: T.attack }];
    if (s === "mother") talkTo("mother", "تحدّث مع أم فاطمة", () => ctx.say(SCENES.mother, () => { bump(G.world, "fmom", ctx.pid); ctx.applyWorld(); ctx.pushNet(true); }));
    else if (s !== "home") talkTo("mother", "تحدّث", () => ctx.say([{ who: "mother", t: "الله يحفظك يا ولدي… أعِد إليّ البنات." }]));
    if (s === "oldw") talkTo("oldwoman", "تحدّث مع العجوز", () => ctx.say(SCENES.oldw, () => { bump(G.world, "fold", ctx.pid); ctx.applyWorld(); ctx.pushNet(true); }));
    if (s === "clues") { talkTo("oldwoman", "تحدّث", () => ctx.say([{ who: "oldwoman", t: "ما زلت هنا يا ولدي؟ تعال اجلس…" }])); for (const c of T.world.clues) if (!G.world.got[c.id]) out.push({ pos: V3(c.obj.position.x, c.obj.position.z), r: 1.7, label: "تفحّص", icon: "eye", act: () => { ctx.crouch(0.8); ctx.player.face = c.obj.position; ctx.player.doWork(0.8); G.world.got[c.id] = 1; sfx.tok(); ctx.say([{ who: "narr", t: c.text }], () => { ctx.applyWorld(); ctx.pushNet(true); }); } }); }
    if (s === "reveal") talkTo("oldwoman", "واجه العجوز بالأدلّة", () => { const O = npc.oldwoman; ctx.cine({ from: new THREE.Vector3(O.x + 3.2, ctx.hY(O.x, O.z) + 2.0, O.z + 4.5), look: new THREE.Vector3(O.x, ctx.hY(O.x, O.z) + 1.5, O.z) }); ctx.say(SCENES.reveal, () => { ctx.cine(null); bump(G.world, "frevl", ctx.pid); ctx.applyWorld(); ctx.pushNet(true); }); });
    if (s === "hollow") out.push({ pos: WILD.hollow, r: 2.4, label: "انظر في جوف التبلدي", icon: "eye", act: () => { npc.friend1.x = WILD.hollow.x - 0.8; npc.friend2.x = WILD.hollow.x + 0.8; for (const k of ["friend1", "friend2", "fatna"]) { npc[k].hidden = false; npc[k].z = WILD.hollow.z + (k === "fatna" ? 1.1 : 0.8); } puff(WILD.hollow.x, WILD.hollow.z + 0.6, 0.1); ctx.say(SCENES.hollow, () => { bump(G.world, "fhol", ctx.pid); for (const [i, k] of ["friend1", "friend2"].entries()) { npc[k].goto = V3(WILD.mother.x - 1 - i * 1.1, WILD.mother.z + 1.4); npc[k].run = true; } npc.fatna.follow = 1; ctx.applyWorld(); ctx.pushNet(true); }); } });
    if (s === "nimair") talkTo("nimair", "كلّم ود النمير", () => ctx.say(SCENES.nimair, () => { bump(G.world, "fnim", ctx.pid); npc.nimair.follow = 0; I.stick = 1; ctx.applyWorld(); ctx.pushNet(true); }));
    if (s === "untie") out.push({ pos: WILD.post, r: 1.8, label: "فُكّ الحبل", icon: "hand", hold: true, act: () => { if (ctx.player.workT > 0) return; ctx.workAt(WILD.post, 0.8); sfx.cloth(); setTimeout(() => { bump(G.world, "untie", ctx.pid); const n = total(G.world, "untie"); floatText(n >= GOALS.untie ? "انحلّ الحبل!" : toAr(n) + " / " + toAr(GOALS.untie)); if (n >= GOALS.untie) { T.world.cave.userData.rope.visible = false; T.npcs.maryamS.tied = false; setTimeout(() => { const g = T.gh; ctx.say(SCENES.wake, () => startFight()); g.state = "roar"; g.k = 0; T.fx("roar"); }, 600); } ctx.applyWorld(); ctx.pushNet(true); }, 450); } });
    if (s === "home") talkTo("mother", "أرجِعوا البنات إلى أهلهن", () => {
      const M = npc.mother, F = npc.fatna, N = npc.nimair, L = npc.maryamS; F.follow = N.follow = L.follow = -1; L.x = M.x - 0.1; L.z = M.z - 1.9; L.yaw = 0; F.x = M.x - 1.2; F.z = M.z - 1.0; N.x = M.x + 1.1; N.z = M.z - 1.6; F.yaw = Math.atan2(M.x - F.x, M.z - F.z); N.yaw = Math.atan2(M.x - N.x, M.z - N.z);
      ctx.cine({ from: new THREE.Vector3(M.x + 0.5, ctx.hY(M.x, M.z) + 1.7, M.z - 4.6), look: new THREE.Vector3(M.x, ctx.hY(M.x, M.z) + 1.35, M.z - 0.6) });
      ctx.say(SCENES.home, () => { ctx.cine(null); bump(G.world, "fhome", ctx.pid); T.party = 6; ctx.applyWorld(); ctx.pushNet(true); });
    }, 3.2);
    return out;
  };
  T.goalPos = () => {
    const s = st(), npc = T.npcs; if (!s) return null;
    if (s === "mother" || s === "home") return npc.mother;
    if (s === "track") { const p = T.world.trail.find(p => !G.world.got[p.id]); return p ? p.obj.position : null; }
    if (s === "oldw" || s === "reveal") return npc.oldwoman;
    if (s === "clues") { const c = T.world.clues.find(c => !G.world.got[c.id]); return c ? c.obj.position : null; }
    if (s === "hollow") return WILD.hollow;
    if (s === "nimair") return npc.nimair;
    if (s === "sneak") return WILD.arena;
    if (s === "untie") return WILD.post;
    if (s === "duel") return T.gh;
    return null;
  };
  // the stick in the hand from the moment Wad al-Nimair gives it
  T.gear = () => ({ eggs: 0, bundle: 0, bucket: 0, tool: (G.inv.stick || total(G.world, "fnim") > 0) ? 7 : 0, wood: 0 });
  T.apply = first => {
    const w = G.world, s = st(), npc = T.npcs; if (!npc.mother) return;
    const idx = STEPS.findIndex(x => x.id === s), at = id => { const i = STEPS.findIndex(x => x.id === id); return idx < 0 ? true : idx > i; };
    // footprints and clues: the next print glows, found clues lose their ring
    const nextP = T.world.trail.find(p => !w.got[p.id]);
    for (const it of items) { if (it.kind === "p") it.ring.visible = s === "track" && nextP && it.id === nextP.id; if (it.kind === "k") it.ring.visible = s === "clues" && !w.got[it.id]; }
    // after the reveal the old woman is gone and the ghoul sleeps by the cave; after the duel he is gone for good
    if (at("reveal")) { npc.oldwoman.gone = true; if (!T.gh.gone && !at("duel")) { T.ghoul.root.visible = true; if (first) { T.gh.x = WILD.cave.x + 4.2; T.gh.z = WILD.cave.z + 3.2; T.gh.state = "sleep"; } } }
    if (at("hollow")) for (const k of ["friend1", "friend2"]) { npc[k].hidden = false; if (first) { npc[k].x = WILD.mother.x - 1 - (k === "friend2" ? 1.1 : 0); npc[k].z = WILD.mother.z + 1.4; } }
    if (at("duel")) { T.ghoul.root.visible = false; T.gh.gone = true; }
    if (at("hollow")) { npc.fatna.hidden = false; if (first && !at("home")) npc.fatna.follow = 1; if (first && at("home")) { npc.fatna.x = WILD.mother.x + 1.3; npc.fatna.z = WILD.mother.z + 1.0; } }
    if (at("home") && first) { npc.maryamS.x = WILD.mother.x + 2.2; npc.maryamS.z = WILD.mother.z + 1.6; }
    if (at("untie")) { T.world.cave.userData.rope.visible = false; npc.maryamS.tied = false; }
    if (first && at("nimair") && !at("home")) npc.nimair.follow = 0;
    if (first && at("duel") && !at("home")) { npc.fatna.follow = 0; npc.nimair.follow = 1; npc.maryamS.follow = 2; }
    if (first && s === "duel") { ctx.player.place(WILD.arena.x, WILD.arena.z + 3, Math.PI); startFight(); }
    ctx.hud.sneakBtn(s === "sneak");
    if (s !== "sneak" && T.sneaking) setSneak(false);
  };
  T.tick = (dt, P) => {
    for (const n of Object.values(T.npcs)) stepNpc(n, dt, P);
    const bound = T.npcs.maryamS; if (bound?.tied) { bound.av.setPose?.("listen"); }
    // follow the trail: each group of prints counts once you reach it
    if (st() === "track") { const p = T.world.trail.find(p => !G.world.got[p.id]); if (p && Math.hypot(P.x - p.obj.position.x, P.z - p.obj.position.z) < 2.6) { G.world.got[p.id] = 1; sfx.tok(); floatText(count(G.world, "p") >= GOALS.track ? "انتهى الأثر عند كوخ تحت التبلدي" : "الأثر يتّجه شمالًا… " + toAr(count(G.world, "p")) + " / " + toAr(GOALS.track)); ctx.applyWorld(); ctx.pushNet(true); } }
    stepStealth(dt, P); stepFight(dt, P); stepPuff(dt);
    T.dodgeCd = Math.max(0, (T.dodgeCd || 0) - dt);
    // the ghoul's body follows his state
    const g = T.gh;
    if (g.runTo) { const dx = g.runTo.x - g.x, dz = g.runTo.z - g.z, d = Math.hypot(dx, dz); if (d > 0.4) { g.x += dx / d * 4.2 * dt; g.z += dz / d * 4.2 * dt; g.yaw = Math.atan2(dx, dz); g.sp = 4.2; } else { g.runTo = null; g.sp = 0; g.then?.(); g.then = null; } }
    if (!T.fight && g.state === "roar") { g.k += dt / 1.3; if (g.k >= 1 && !g.runTo) g.state = "idle"; }
    T.ghoul.root.position.set(g.x, ctx.hY(g.x, g.z), g.z); T.ghoul.root.rotation.y = g.yaw;
    T.ghoul.update(dt, g.state === "idle" && g.sp > 0.2 ? "walk" : g.state, g.k, g.sp || 0);
    // a snore now and then while he sleeps; the party at the end
    if (g.state === "sleep" && T.ghoul.root.visible) { T.snoreT = (T.snoreT || 3) - dt; if (T.snoreT <= 0) { T.snoreT = 3.5; const d = Math.hypot(P.x - g.x, P.z - g.z); if (d < 30) sfx.snore?.(1 - d / 30); } }
    if (T.party > 0) { const was = T.party; T.party -= dt; if (Math.floor(was) !== Math.floor(T.party)) { sfx.zaghrouta?.(); sfx.drums?.(); for (const k of ["mother", "friend1", "friend2", "fatna", "maryamS", "nimair"]) T.npcs[k]?.av.emote(k === "nimair" ? "cheer" : "clap"); } }
  };
  T.speakers = key => key === "ghoul" ? { root: T.ghoul.root, height: 2.6 } : T.npcs[key]?.av;
  T.eggs = () => {};
  return T;
}
