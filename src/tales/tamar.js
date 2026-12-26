// الحكاية الخامسة: «عرديب ساسو» — retold in our own words from the Sudanese folk tale and softened for children:
// nobody is hurt and nobody dies. Mohammed al-Shatir and his sister Fatima live in a lone hut under a giant tamarind.
// Fatima opens the door only to their secret song. The ghoul of the black ridge learns the song, and the frightened
// blacksmith files its tongue so its rough voice turns sweet. Mohammed reads the ghoul's tracks, gets the truth and an
// iron whistle from the blacksmith, changes the secret word with his sister, and at night lies in wait with his three
// hounds; when the ghoul sings at the door, the whistle sends the dogs after it until it flees beyond the ridge for good.
import * as THREE from "three";
import { total, count } from "../core/quests.js";
import { TAM, PODS } from "../world/tamar.js";
import { Ghoul, prints } from "../world/wild.js";
import { Dog } from "../world/savanna.js";
import { CAST } from "../actors/cast.js";

export const TALE_ID = "tamar";
export const TALE_TITLE = "الحكاية الخامسة · عرديب ساسو";
export const CHAPTER = "عرديب ساسو";
export const GOALS = { dogs: 3, pods: 6, prints: 3, chase: 3 };
const SONG = "يا عرديب ساسو، يا ضُلّ الحبايب… افتحي يا فاطمة، أخوكِ جاب الخير";
const S = (id, title, hint, target, done, extra = {}) => ({ id, title, hint, target, done, ...extra });
export const STEPS = [
  S("sister", "كلّم أختك فاطمة", "فاطمة في فناء الكوخ تحت شجرة العرديب", "sister", w => total(w, "zsis") >= 1),
  S("dogs", "فُكّ كلاب الصيد الثلاثة", "الكلاب مربوطة تحت الظلّة غرب الكوخ", "kennel", w => count(w, "g") >= GOALS.dogs, { goal: GOALS.dogs, have: w => count(w, "g") }),
  S("pods", "اجمع ثمر العرديب", "تحت أشجار العرديب في الخلاء شمال الكوخ، حزمة ثمر تحت كل شجرة", "pods", w => count(w, "t") >= GOALS.pods, { goal: GOALS.pods, have: w => count(w, "t") }),
  S("door", "غنِّ أغنية الباب", "فاطمة أقفلت الباب. قف عند الباب وغنِّ أغنيتكما", "door", w => total(w, "zdoor") >= 1),
  S("prints", "تفحّص الآثار حول الكوخ", "آثار غريبة خلف الكوخ، قرب جذع العرديب", "prints", w => count(w, "f") >= GOALS.prints, { goal: GOALS.prints, have: w => count(w, "f") }),
  S("smith", "اذهب إلى الحدّاد بخيت", "دكّان الحدّاد في الحِلّة الصغيرة شرق الكوخ", "smith", w => total(w, "zsmith") >= 1),
  S("warn", "غيّرا كلمة السرّ", "عُد إلى فاطمة وأخبرها بما عرفت", "sister", w => total(w, "zwarn") >= 1),
  S("hide", "اكمن مع الكلاب", "اختبئ خلف الشجيرات شرق بوابة الفناء، والكلاب معك", "hide", w => total(w, "zhide") >= 1),
  S("chase", "أطلق الكلاب على الغول", "حين يقترب الغول من الباب، صفّر بالصفّارة", "door", w => total(w, "zchase") >= GOALS.chase, { goal: GOALS.chase, have: w => total(w, "zchase") }),
  S("rebab", "الصباح: عُد إلى فاطمة", "فاطمة تنتظرك في الفناء", "sister", w => total(w, "zend") >= 1),
];
export const INTRO = [
  { who: "grandma", t: "حجيتكم ما بجيتكم…", reply: "خيرًا جانا وجاكم" },
  { who: "grandma", t: "كان في الخلاء شجرة عرديب كبيرة اسمها عرديب ساسو، تحتها كوخ يسكنه أخ وأخته: محمد الشاطر وفاطمة." },
  { who: "grandma", t: "وكان محمد صيّادًا، عنده ثلاثة كلاب سلوقية سريعة، وفاطمة تقفل الباب حتى يرجع، ولا تفتح إلا لأغنيتهما." },
  { who: "grandma", t: "وفي الجبل الأسود القريب غولٌ ماكر، يحوم حول الكوخ ويتسمّع…" },
  { who: "grandma", t: "وأنتم الليلة محمد الشاطر. تعالوا ندخل الحكاية." },
];
export function outro() {
  return [
    { who: "grandma", t: "ورجع الأمان إلى عرديب ساسو، وصار محمد يعزف الربابة تحت الشجرة كل مساء." },
    { who: "grandma", t: "وتعلّم الحدّاد أن السكوت عن الشرّ خوفًا يفتح للشرّ بابًا." },
    { who: "grandma", t: "والحكمة يا أحبابي: لا تفتحوا الباب للغريب ولو حفظ كلامكم؛ فالكلام يُسرق… والقلوب لا تُسرق." },
    { who: "grandma", t: "وانتهت الحُجوة… وانحترت وانبترت في جُحر الصغيّر فينا!", act: "clap" },
  ];
}
const SCENES = {
  sister: [
    { who: "sister", t: "يا محمد يا أخي، الصيد قليل هذه الأيام. خذ الكلاب واجمع لنا ثمر العرديب من الخلاء." },
    { who: "sister", t: "وأنا أقفل الباب، ولا أفتح إلا لمن يغنّي أغنيتنا: «" + SONG + "»." },
    { who: "me", t: "احفظيها في قلبك يا فاطمة، ولا تفتحي لصوتٍ غير صوتي." },
  ],
  door: [{ who: "me", t: "(تقف عند الباب وتغنّي…)", choose: [["right", SONG], ["w1", "يا ناس البيت، أنا الضيف الغريب… افتحوا الباب للعطشان"], ["w2", "طق طق يا باب، جيت من السوق… معاي سكّر وشاي"]] }],
  wrong: [{ who: "sister", t: "هذا ليس كلام أخي! لن أفتح الباب." }],
  open: [
    { who: "sister", t: "أخي! صوتك وكلامك!", act: "cheer" },
    { who: "sister", t: "لكن اسمع: البارحة جاء صوتٌ خشن كالحجر، يغنّي أغنيتنا نفسها. عرفتُ أنه ليس أنت، فلم أفتح.", act: "think" },
    { who: "me", t: "صوتٌ خشن يعرف أغنيتنا؟ سأنظر حول البيت." },
  ],
  prints: [{ who: "narr", t: "آثار أقدامٍ ضخمة بمخالب… آثار غول! تدور حول الكوخ، ثم تمضي إلى طريق الحِلّة، نحو دكّان الحدّاد." }],
  smith: [
    { who: "smith", t: "يا ولدي… أعرف لماذا جئت.", act: "think" },
    { who: "smith", t: "جاءني الغول البارحة بالليل، وقال: «اِبرد لي لساني حتى يصير صوتي ناعمًا مثل صوت محمد». فخفتُ وفعلت." },
    { who: "smith", t: "أخطأتُ حين سكتُّ خوفًا. خذ هذه الصفّارة من الحديد: صفيرها يوقظ الكلاب ويُرعب الغول.", fx: "whistle" },
    { who: "smith", t: "وغيّروا كلمة السرّ. الغول يحفظ الأغنية، لكنه لا يعرف ما في قلوبكم." },
  ],
  warn: [
    { who: "me", t: "يا فاطمة، الغول حفظ أغنيتنا، والحدّاد برد لسانه فصار صوته ناعمًا." },
    { who: "sister", t: "يا ساتر! إذن الليلة لا أفتح لأحد، حتى لو غنّى أغنيتنا. ومن كان أخي فليقل بعدها: «والكلاب معاي»." },
    { who: "me", t: "وأنا أكمن مع الكلاب خلف الشجيرات. نامي مطمئنة." },
    { who: "narr", t: "وغابت الشمس، وطلع القمر فوق عرديب ساسو…", fx: "night" },
  ],
  ghoul: [
    { who: "ghoul", t: "(بصوتٍ ناعم) " + SONG },
    { who: "sister", t: "إن كنتَ أخي فقل الكلمة الثانية!" },
    { who: "ghoul", t: "الكلمة… الثانية؟ أيّ كلمة؟", act: "roar" },
    { who: "narr", t: "الآن! صفّر بالصفّارة وأطلق الكلاب!" },
  ],
  back: [{ who: "narr", t: "رجع الغول يتسلّل نحو الباب… صفّر مرة أخرى!" }],
  gone: [
    { who: "narr", t: "وجرى الغول وراء الجبل الأسود، والكلاب تنبح خلفه، ولم يرجع إلى عرديب ساسو أبدًا." },
    { who: "narr", t: "وطلع الصباح…", fx: "morning" },
  ],
  end: [
    { who: "sister", t: "يا أخي الشاطر! نمتُ آمنة، وسمعتُ الكلاب تطرده حتى الجبل.", act: "cheer" },
    { who: "me", t: "الصفّارة والكلاب والحدّاد… والأهم أنكِ لم تفتحي يا فاطمة." },
    { who: "narr", t: "وقطع محمد عودًا من العرديب، وشدّ عليه وترًا، فصنع ربابة…", fx: "rebab" },
    { who: "sister", t: "اعزف يا أخي، اليوم فرح!", party: true },
  ],
};
export const NAMES = { ghoul: "الغول", dog0: "سهم", dog1: "بركة", dog2: "عنتر" };
const DOGS = [["سهم", 0xc9a06a], ["بركة", 0xeee2cc], ["عنتر", 0x4a3426]];
const PRINTS = [[-3.6, -1.8, 0.4], [-1.0, -3.2, 1.2], [2.2, -3.0, 2.0]];

export function createTale(ctx) {
  const { scene, G, sfx, lib, Avatar, QS, addItem, items, floatText, bump, toAr } = ctx;
  const T = { npcs: {}, scenes: SCENES, dogs: [] };
  const V3 = (x, z) => new THREE.Vector3(x, 0, z);
  const st = () => STEPS[G.step]?.id;
  const done = () => { ctx.applyWorld(); ctx.pushNet(true); };

  /* ---------- build ---------- */
  T.build = async world => {
    T.world = world;
    world.pods.forEach(p => addItem(p.userData.id, "t", p));
    PRINTS.forEach(([x, z, r], i) => { const g = prints(true); g.position.set(TAM.hut.x + x, ctx.hY(TAM.hut.x + x, TAM.hut.z + z) + 0.01, TAM.hut.z + z); g.rotation.y = r; scene.add(g); addItem("f" + i, "f", g); });
    // the three hounds tied under the shade
    DOGS.forEach(([name, col], i) => {
      const d = new Dog(); d.root.traverse(o => { if (o.isMesh && o.material.color?.getHex() === 0xc9a06a) { o.material = o.material.clone(); o.material.color.set(col); } });
      const o = { d, i, name, x: TAM.kennel.x - 1 + i, z: TAM.kennel.z + 0.2, yaw: Math.PI, sp: 0, follow: -1 }; scene.add(d.root); T.dogs.push(o);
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
      } else o.sp *= 0.9;
      o.d.lying = o.follow < 0 && !o.chase && !G.world.got["g" + o.i];
      o.d.root.position.set(o.x, ctx.hY(o.x, o.z), o.z); o.d.root.rotation.y = o.yaw; o.d.update(dt, o.sp);
    }
  }

  /* ---------- the ghoul: creeps to the door, sings, flees from the hounds, creeps back ---------- */
  const DOOR = () => V3(TAM.door.x, TAM.door.z + 1.6), APPROACH = () => [V3(-13, -2), V3(-11, 8), V3(-6.5, 16.5), V3(0, 15.5), DOOR()];
  function stepGhoul(dt, P) {
    const g = T.g, Gh = T.ghoul; Gh.root.visible = g.mode !== "away" && g.mode !== "gone";
    if (!Gh.root.visible) return;
    let state = "idle";
    if (g.mode === "approach" || g.mode === "return") { state = "walk"; if (runPath(g, dt, g.mode === "return" ? 2.0 : 2.4)) { g.mode = "door"; g.yaw = Math.PI; if (!T.sangOnce) { T.sangOnce = true; ctx.say(SCENES.ghoul); } else if (st() === "chase") { sfx.roar?.(0.4); ctx.say(SCENES.back); } } }
    else if (g.mode === "flee") { state = "flee"; if (runPath(g, dt, 4.6)) { T.dogs.forEach(o => { o.chase = false; }); if (total(G.world, "zchase") >= GOALS.chase) { g.mode = "gone"; ctx.say(SCENES.gone); } else { g.mode = "wait"; g.waitT = 2.2; sfx.roar?.(0.6); } } }
    else if (g.mode === "wait") { state = "roar"; g.k = 1 - g.waitT / 2.2; g.waitT -= dt; if (g.waitT <= 0) { g.mode = "return"; const r = g.retreat; g.path = r === 2 ? [V3(-11, 8), V3(-6.5, 16.5), V3(0, 15.5), V3(0, 12.5)] : [V3(-11, 8), V3(-6.5, 16.5), V3(0, 15.5), V3(0, 12.5)]; } }
    else if (g.mode === "door") { state = "idle"; g.yaw = Math.PI; }
    Gh.root.position.set(g.x, ctx.hY(g.x, g.z), g.z); Gh.root.rotation.y = g.yaw; Gh.update(dt, state, g.k || 0, g.sp);
  }
  function whistle() {
    const g = T.g, k = total(G.world, "zchase"); if (k >= GOALS.chase) return;
    sfx.whistle(); ctx.me.emote?.("wave"); ctx.shake(0.15); ctx.vibrate(60);
    bump(G.world, "zchase", ctx.pid); const n = k + 1; g.retreat = k;
    g.mode = "flee"; sfx.roar?.(0.8);
    g.path = n >= GOALS.chase ? [V3(0, 15.5), V3(-11, 8), V3(-4, -30), V3(-4, -62)] : [V3(0, 15.5), V3(-11, 8), TAM.retreat[k].clone()];
    T.dogs.forEach(o => { o.chase = true; });
    floatText(n >= GOALS.chase ? "هرب الغول إلى غير رجعة!" : "جرى الغول والكلاب وراءه! " + toAr(n) + " / " + toAr(GOALS.chase)); done();
  }

  /* ---------- scene effects ---------- */
  T.fx = fx => {
    if (fx === "whistle") { G.inv.whistle = 1; ctx.updateInv(); sfx.whistle(0.5); }
    if (fx === "night") { ctx.night(true); T.npcs.sister.hidden = true; }
    if (fx === "morning") { ctx.night(false); T.npcs.sister.hidden = false; T.dogs.forEach(o => { o.chase = false; o.follow = o.i; }); }
    if (fx === "rebab") sfx.melody(["D4", "E4", "F#4", "A4", "B4", "A4", "F#4", "E4", "D4", null, "A4", "B4", "D5", "B4", "A4"], [0.3, 0.3, 0.3, 0.45, 0.3, 0.3, 0.3, 0.3, 0.6, 0.15, 0.3, 0.3, 0.45, 0.3, 0.9], { vol: 0.32 });
  };

  /* ---------- what can be done here ---------- */
  T.interactables = () => {
    const out = [], s = st(), npc = T.npcs, P = ctx.player;
    const talkTo = (key, label, act, r = 2.4) => { const n = npc[key]; if (n && !n.hidden) out.push({ pos: V3(n.x, n.z), r, label, icon: "talk", act }); };
    if (s === "sister") talkTo("sister", "تحدّث مع فاطمة", () => ctx.say(SCENES.sister, () => { bump(G.world, "zsis", ctx.pid); npc.sister.hidden = true; done(); }));
    if (s === "dogs") T.dogs.forEach(o => { if (G.world.got["g" + o.i]) return; out.push({ pos: V3(o.x, o.z), r: 1.6, label: "فُكّ «" + o.name + "»", icon: "hand", act: () => { ctx.crouch(0.9); P.face = V3(o.x, o.z); P.doWork(0.8); setTimeout(() => { G.world.got["g" + o.i] = 1; o.follow = count(G.world, "g") - 1; sfx.bark(0.7); floatText("«" + o.name + "» معك " + toAr(count(G.world, "g")) + " / " + toAr(GOALS.dogs)); done(); }, 700); } }); });
    if (s === "pods") for (const it of items) if (it.kind === "t" && !G.world.got[it.id]) out.push({ pos: it.pos, r: 1.4, label: "اجمع ثمر العرديب", icon: "hand", act: () => { ctx.crouch(0.8); P.face = it.pos; P.doWork(0.8); setTimeout(() => { G.world.got[it.id] = 1; sfx.pick(); floatText("ثمر " + toAr(Math.min(GOALS.pods, count(G.world, "t"))) + " / " + toAr(GOALS.pods)); done(); }, 500); } });
    if (s === "door") out.push({ pos: TAM.door, r: 2.4, label: "غنِّ أغنية الباب", icon: "talk", act: () => { P.face = V3(TAM.hut.x, TAM.hut.z); ctx.say(SCENES.door, ch => { if (ch !== "right") { sfx.thud?.(0.2); ctx.say(SCENES.wrong); return; } sfx.creak?.(1); npc.sister.hidden = false; ctx.say(SCENES.open, () => { bump(G.world, "zdoor", ctx.pid); done(); }); }); } });
    if (s === "prints") for (const it of items) if (it.kind === "f" && !G.world.got[it.id]) out.push({ pos: it.pos, r: 1.5, label: "تفحّص الأثر", icon: "eye", act: () => { ctx.crouch(1.0); P.face = it.pos; setTimeout(() => { G.world.got[it.id] = 1; const n = count(G.world, "f"); floatText(n >= GOALS.prints ? "آثار غول!" : "أثر " + toAr(n) + " / " + toAr(GOALS.prints)); done(); if (n >= GOALS.prints) ctx.say(SCENES.prints); }, 700); } });
    if (s === "smith") talkTo("smith", "تحدّث مع الحدّاد", () => ctx.say(SCENES.smith, () => { bump(G.world, "zsmith", ctx.pid); done(); }));
    else if (npc.smith) talkTo("smith", "تحدّث", () => ctx.say([{ who: "smith", t: total(G.world, "zsmith") ? "الله يحفظكم يا ولدي. الصفّارة معك؟" : "أهلًا يا ولد الصيّاد." }]));
    if (s === "warn") talkTo("sister", "تحدّث مع فاطمة", () => ctx.say(SCENES.warn, () => { bump(G.world, "zwarn", ctx.pid); done(); }));
    if (s === "chase" && ["door", "return"].includes(T.g.mode) && Math.hypot(T.g.x - TAM.door.x, T.g.z - TAM.door.z) < 14) out.push({ pos: V3(P.x, P.z), r: 99, label: "صفّر وأطلق الكلاب", icon: "hand", act: whistle });
    if (s === "rebab") talkTo("sister", "تحدّث مع فاطمة", () => { const A = npc.sister; ctx.cine({ from: new THREE.Vector3(A.x + 3.4, ctx.hY(A.x, A.z) + 1.7, A.z + 4.2), look: new THREE.Vector3(A.x - 0.5, ctx.hY(A.x, A.z) + 1.0, A.z - 1) }); ctx.say(SCENES.end, () => { ctx.cine(null); bump(G.world, "zend", ctx.pid); T.party = 6; done(); }); }, 3);
    return out;
  };
  T.goalPos = () => {
    const s = st(), npc = T.npcs; if (!s) return null;
    const nearItem = k => { let b = null, bd = 1e9; for (const it of items) if (it.kind === k && !G.world.got[it.id]) { const d = Math.hypot(it.pos.x - ctx.player.x, it.pos.z - ctx.player.z); if (d < bd) { bd = d; b = it.pos; } } return b; };
    if (s === "sister" || s === "warn" || s === "rebab") return npc.sister;
    if (s === "dogs") return TAM.kennel;
    if (s === "pods") return nearItem("t");
    if (s === "door") return TAM.door;
    if (s === "prints") return nearItem("f");
    if (s === "smith") return npc.smith;
    if (s === "hide") return TAM.hide;
    if (s === "chase") return V3(T.g.x, T.g.z);
    return null;
  };
  T.gear = () => ({ eggs: 0, bundle: 0, bucket: 0, tool: 0, wood: 0 });
  T.apply = first => {
    const w = G.world, s = st(), npc = T.npcs; if (!npc.sister) return;
    const idx = STEPS.findIndex(x => x.id === s), past = id => idx < 0 || idx > STEPS.findIndex(x => x.id === id);
    for (const it of items) { if (it.kind === "t") { it.obj.visible = !w.got[it.id]; it.ring.visible = s === "pods" && !w.got[it.id]; } if (it.kind === "f") it.ring.visible = s === "prints" && !w.got[it.id]; }
    if (first) {
      T.dogs.forEach(o => { if (w.got["g" + o.i]) o.follow = o.i; });
      if (s === "dogs" || s === "pods" || s === "door") npc.sister.hidden = true;
      if (past("smith")) G.inv.whistle = 1;
      if (s === "hide" || s === "chase") { ctx.night(true); npc.sister.hidden = true; }
      if (s === "chase") { const g = T.g; g.mode = "door"; T.sangOnce = true; g.x = DOOR().x; g.z = DOOR().z; g.yaw = Math.PI; }
    }
  };
  T.tick = (dt, P) => {
    for (const n of Object.values(T.npcs)) stepNpc(n, dt, P);
    stepDogs(dt, P); stepGhoul(dt, P);
    // lying in wait behind the bushes with the hounds: the ghoul comes down from the ridge
    if (st() === "hide" && Math.hypot(P.x - TAM.hide.x, P.z - TAM.hide.z) < 2.6 && T.dogs.every(o => Math.hypot(o.x - P.x, o.z - P.z) < 6)) {
      bump(G.world, "zhide", ctx.pid); done(); floatText("اهدأ… شيءٌ ينزل من الجبل");
      const g = T.g; g.mode = "approach"; g.x = -16; g.z = -12; g.path = APPROACH(); sfx.roar?.(0.3);
    }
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
