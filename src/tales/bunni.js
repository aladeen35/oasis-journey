// الحكاية السابعة: «أم توب بنّي» — retold in our own words from the Sudanese folk tale and softened for children:
// nobody drowns and no fish is cut open. Batoul, called «أم توب بنّي» for the brown toub she loves, is the prettiest
// girl of the village; three jealous girls take her to the river "to teach her to swim" and leave her in the deep water.
// A giant Nile fish swallows her and, caught in a fisherman's net, spits her out alive; she lives with the fisherman's
// family downstream and sings her lament every evening under a tree. Her little brother (the player) follows the clues,
// finds the fisherman, crosses by boat, hears the song, brings her home, and chooses whether to forgive the girls.
import * as THREE from "three";
import { total, count } from "../core/quests.js";
import { DOVES } from "../world/doves.js";
import { zEdge, WATER_Y } from "../world/nile.js";
import { tukul, mats, stick, COLLIDERS } from "../world/world.js";
import { shadeTree } from "../world/nile.js";
import { CAST } from "../actors/cast.js";

export const TALE_ID = "bunni";
export const TALE_TITLE = "الحكاية السابعة · أم توب بنّي";
export const CHAPTER = "قرية على النيل";
const V3 = (x, z) => new THREE.Vector3(x, 0, z);
const MUM = V3(9.2, 6.6), GIRLS = [V3(-2.2, -2.4), V3(1.6, -3.4), V3(3.4, -1.2)], BANK = V3(-6, zEdge(-6) + 2.0);
const FISHER = V3(12, zEdge(12) + 2.2), HUT = V3(-44, zEdge(-44) + 10), TREE = V3(-39.5, zEdge(-39.5) + 6.5), LANDING2 = V3(-41, zEdge(-41) + 2.4);
const NET = V3(14.2, zEdge(14.2) + 3.2);
const SONG = "أنا أم توب بنّي… رموني البنات في البحر، والحوتة شالتني… يا أمّي الحنينة، يا أبوي يا الكريم، بنتكم بعيدة";
const S = (id, title, hint, target, done, extra = {}) => ({ id, title, hint, target, done, ...extra });
export const STEPS = [
  S("mother", "كلّم أمّك", "أمّك واقفة عند باب البيت، قلقة على أختك", "mother", w => total(w, "bmum") >= 1),
  S("girls", "اسأل البنات الثلاث", "البنات عند الشجرة الكبيرة قرب الساحة", "girls", w => count(w, "a") >= 3, { goal: 3, have: w => count(w, "a") }),
  S("bank", "ابحث على شاطئ النيل", "المكان الذي يسبح فيه البنات، غرب الساقية", "bank", w => count(w, "b") >= 1),
  S("fisher", "اسأل الصيّاد عثمان", "الصيّاد عند مركبه شرق الشاطئ", "fisher", w => total(w, "bfish") >= 1),
  S("net", "ساعد الصيّاد في طيّ الشبكة", "الشبكة مفرودة على الرمل بجانب المركب", "net", w => total(w, "bnet") >= 4, { goal: 4, have: w => total(w, "bnet") }),
  S("boat", "اركب المركب مع الصيّاد", "الصيّاد ينتظرك عند المركب", "fisher", w => total(w, "bboat") >= 1),
  S("song", "اتبع الغناء", "صوتٌ حزين يأتي من تحت الشجرة قرب كوخ الصيّاد", "tree", w => total(w, "bsong") >= 1),
  S("home", "أرجع أختك إلى أمّك", "عودا بالمركب من مرسى الكوخ، ثم امشيا إلى البيت", "mother", w => total(w, "bhome") >= 1),
  S("forgive", "البنات الثلاث جئن يعتذرن", "البنات في الساحة أمام البيت", "girls", w => total(w, "bforg") >= 1),
];
export const INTRO = [
  { who: "grandma", t: "حجيتكم ما بجيتكم…", reply: "خيرًا جانا وجاكم" },
  { who: "grandma", t: "كان في قريةٍ على النيل بنتٌ اسمها بتول، تحبّ التوب البنّي حتى سمّوها «أم توب بنّي»." },
  { who: "grandma", t: "وكانت أسمح بنات القرية وأطيبهنّ، فحسدتها ثلاث بنات، وقلن لها: تعالي نعلّمك العوم في البحر…" },
  { who: "grandma", t: "ورجعت البنات الثلاث في المساء… من غير أم توب بنّي." },
  { who: "grandma", t: "وأنتم الليلة أخوها الصغير. تعالوا ندخل الحكاية." },
];
export function outro() {
  return [
    { who: "grandma", t: "ورجعت أم توب بنّي إلى أمّها، وصار الصيّاد عثمان وأهله أهلًا لها، يزورونهم في كل عيد." },
    { who: "grandma", t: "واعتذرت البنات الثلاث، وعرفن أن الحسد يحرق صاحبه قبل غيره." },
    { who: "grandma", t: "والحكمة يا أحبابي: لا تحسدوا أحدًا على نعمة، وابحثوا عن أحبابكم ولو بعدوا… فالحبّ يسمع الغناء من بعيد." },
    { who: "grandma", t: "وانتهت الحُجوة… وانحترت وانبترت في جُحر الصغيّر فينا!", act: "clap" },
  ];
}
const SCENES = {
  mother: [
    { who: "bmum", t: "يا ولدي… أختك بتول خرجت أمس مع البنات إلى البحر، ولم ترجع!", act: "shrug" },
    { who: "bmum", t: "البنات يقلن كلامًا لا يركب على بعض. اذهب واسألهنّ عند الشجرة الكبيرة.", act: "think" },
  ],
  girl0: [{ who: "girl0", t: "بتول؟ أممم… رجعت قبلنا، والله رجعت قبلنا!", act: "shrug" }],
  girl1: [{ who: "girl1", t: "نحن؟ لم نذهب إلى البحر أصلًا. كنّا نلعب هنا طول اليوم." }],
  girl2: [
    { who: "girl2", t: "(تبكي) لا أقدر أن أكذب… أخذناها إلى الماء العميق غرب الساقية، وتركناها وجرينا. كنّا نحسدها.", act: "shrug" },
    { who: "girl2", t: "أنا نادمة… اذهب إلى الشاطئ، ربما تجد أثرها." },
  ],
  bank: [
    { who: "narr", t: "على الرمل المبلول… طرحةٌ بنّية! طرحة أختك." },
    { who: "narr", t: "ومن بعيد، مع الريح، صوتُ غناءٍ حزين يأتي من جهة البحر… من تحت، من آخر الشاطئ." },
  ],
  fisher: [
    { who: "fisher", t: "طرحة بنّية؟ يا ولدي… أمس رمينا الشبكة، فطلعت فيها حوتةٌ كبيرة كالعجل، ما رأيتُ مثلها في عمري.", act: "think" },
    { who: "fisher", t: "ولمّا سحبناها إلى الضحل فتحت فمها… وخرجت منه بنتٌ حيّة في توبٍ بنّي! ورجّعنا الحوتة إلى البحر." },
    { who: "fisher", t: "البنت عند أهلي في الكوخ تحت. ساعدني أطوي الشبكة، وأوديك لها بالمركب." },
  ],
  boat: [{ who: "narr", t: "وجدّف الصيّاد، والمركب يمشي مع الموج نحو الكوخ البعيد…" }],
  song: [
    { who: "bunni", t: SONG },
    { who: "me", t: "بتول! يا أختي!" },
    { who: "bunni", t: "أخوي؟! عرفتَ مكاني؟", act: "cheer" },
    { who: "bunni", t: "الحوتة شالتني يومًا كاملًا في بطنها، ثم رمتني في شبكة عمّ عثمان. أهله أكرموني… لكن قلبي مع أمّي." },
    { who: "fisher", t: "خذ أختك يا ولدي، والمركب تحت أمرك. وقولوا لأمّكم: عثمان وأهله صاروا أهلها." },
  ],
  back: [{ who: "narr", t: "ورجع المركب، وبتول تغنّي فرحًا هذه المرة…" }],
  home: [
    { who: "bmum", t: "بتول؟! بنتي!", act: "cheer" },
    { who: "bunni", t: "يا أمّي الحنينة… رجعت." },
    { who: "bmum", t: "يا ولدي، رجّعت لي روحي. الله يحفظك.", act: "clap" },
  ],
  forgive: [
    { who: "girl2", t: "يا بتول… سامحينا. الحسد أعمانا." },
    { who: "girl0", t: "كنّا نرى الناس يحبّونك، فنحرق قلوبنا." },
    { who: "bunni", t: "أخوي، أنت الذي تعبت في البحث عنّي. ماذا تقول؟", choose: [["yes", "نسامحكنّ… لكن لا تعودوا للحسد"], ["no", "الذي فعلتنّه كبير، لا أسامح الآن"]] },
  ],
  forgave: [
    { who: "girl1", t: "والله لن نعود. ومن اليوم بتول أختنا.", act: "cheer" },
    { who: "bmum", t: "اليوم فرح! هاتوا العصيدة والدلوكة!", party: true },
  ],
  notYet: [
    { who: "bunni", t: "ولا يهمّك يا أخوي… الأيام تداوي. ومن تعتذر بصدق، يُقبل عذرها يومًا." },
    { who: "bmum", t: "المهم أن بتول رجعت. اليوم فرح!", party: true },
  ],
};
export const NAMES = { bmum: "الأم سكينة", girl0: "سعاد", girl1: "نفيسة", girl2: "رقيّة", fisher: "الصيّاد عثمان" };

export function createTale(ctx) {
  const { scene, G, sfx, lib, Avatar, QS, addItem, items, floatText, bump, toAr } = ctx;
  const T = { npcs: {}, scenes: SCENES };
  const st = () => STEPS[G.step]?.id;
  const done = () => { ctx.applyWorld(); ctx.pushNet(true); };

  T.build = async world => {
    T.world = world;
    // the fisherman's hut downstream, the tree where Batoul sings, a little landing of two posts
    const put = (o, p, y = 0) => { o.position.set(p.x, ctx.hY(p.x, p.z) + y, p.z); scene.add(o); return o; };
    put(tukul({ stage: 3, door: 0.6, r: 2.1, roofH: 2.6 }), HUT, -0.1); COLLIDERS.push({ x: HUT.x, z: HUT.z, r: 2.4 });
    put(shadeTree(57, { s: 1.15 }), TREE); COLLIDERS.push({ x: TREE.x, z: TREE.z, r: 0.45 });
    for (const dx of [-1.0, 1.0]) put(stick(new THREE.Vector3(0, -0.4, 0), new THREE.Vector3(0, 0.9, 0), 0.07, mats().pole), V3(LANDING2.x + dx, LANDING2.z - 1.6));
    // the fisherman's net spread on the sand: a dark mesh that folds up as you help
    const c = document.createElement("canvas"); c.width = c.height = 64; const x2 = c.getContext("2d"); x2.strokeStyle = "#2f3a2a"; x2.lineWidth = 2; for (let i = 0; i <= 64; i += 8) { x2.beginPath(); x2.moveTo(i, 0); x2.lineTo(i, 64); x2.stroke(); x2.beginPath(); x2.moveTo(0, i); x2.lineTo(64, i); x2.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 3);
    T.net = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4), new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.3, transparent: true, side: THREE.DoubleSide, roughness: 1 })); T.net.rotation.x = -Math.PI / 2; put(T.net, NET, 0.03);
    T.pile = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshStandardMaterial({ color: 0x2f3a2a, roughness: 1 })); T.pile.scale.set(1.2, 0.35, 1); put(T.pile, V3(NET.x - 2.2, NET.z), 0.05); T.pile.visible = false;
    // Batoul's brown head scarf on the wet sand
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 1, side: THREE.DoubleSide })); sc.rotation.x = -Math.PI / 2; sc.rotation.z = 0.5; const scg = new THREE.Group(); sc.position.y = 0.03; scg.add(sc); put(scg, BANK); addItem("b0", "b", scg);
    const spawn = async (key, spec, p, yaw, extra = {}) => { const a = new Avatar(lib, { ...spec }, { shadows: !!QS.shadows }); await a.load(); scene.add(a.root); const n = { key, av: a, x: p.x, z: p.z, yaw, sp: 0, follow: -1, home: p.clone(), ...extra }; T.npcs[key] = n; place(n); return n; };
    await Promise.all([
      spawn("bmum", CAST.bmum, MUM, 2.6),
      spawn("girl0", CAST.girl0, GIRLS[0], 0.6), spawn("girl1", CAST.girl1, GIRLS[1], -0.2), spawn("girl2", CAST.girl2, GIRLS[2], -0.9),
      spawn("fisher", CAST.fisher, FISHER, Math.PI),
      spawn("bunni", CAST.bunni, V3(TREE.x + 1.2, TREE.z + 1.0), -0.8),
    ]);
    for (const k of ["bmum", "girl0", "girl1", "girl2"]) { const n = T.npcs[k]; ctx.colliders.push(n.col = { x: n.x, z: n.z, r: 0.35 }); }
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
    n.av.root.visible = !n.hidden; if (n.hidden) return;
    if (n.follow >= 0) {
      const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), side = n.follow % 2 ? -1 : 1, back = 1.6 + Math.floor(n.follow / 2) * 1.1, tx = P.x - fx * back + fz * side, tz = P.z - fz * back - fx * side, far = Math.hypot(tx - n.x, tz - n.z);
      n.stuckT = far > 5 && n.sp < 0.9 ? (n.stuckT || 0) + dt : 0; if (far > 16 || n.stuckT > 1.2) { [n.x, n.z] = ctx.collide(tx, tz, tx - fx * 1.5, tz - fz * 1.5, 0.3); n.stuckT = 0; n.sp = 0; }
      walkTo(n, tx, tz, dt, far > 4 ? 3.2 : Math.max(1.3, P.sp * 1.05), 0.5);
    } else if (n.goto) { if (walkTo(n, n.goto.x, n.goto.z, dt, 1.3, 0.2) < 0.25) { n.goto = null; n.then?.(); n.then = null; } }
    else n.sp += (0 - n.sp) * (1 - Math.exp(-dt * 5));
    let lookAt = null; const dp = Math.hypot(P.x - n.x, P.z - n.z);
    if (dp < 6 && n.sp < 0.3) { lookAt = new THREE.Vector3(P.x, ctx.hY(P.x, P.z) + 1.2, P.z); if (n.follow < 0 && !n.goto && dp < 3.2) turnTo(n, Math.atan2(P.x - n.x, P.z - n.z), dt, 2); }
    if (n.col) { n.col.x = n.x; n.col.z = n.z; }
    place(n); n.av.update(dt, { speed: n.sp, lookAt });
  }
  // the boat trip: a fade, the river sounds, and everyone set down at the other landing
  function sail(to, people, then) {
    ctx.fade(true, "…"); sfx.water?.(); setTimeout(() => sfx.water?.(), 500);
    setTimeout(() => {
      ctx.player.place(to.x, to.z + 1.2, Math.PI);
      people.forEach((n, i) => { n.x = to.x + (i ? -1.2 : 1.2); n.z = to.z + 0.4; n.goto = null; });
      setTimeout(() => { ctx.fade(false); then?.(); }, 400);
    }, 1100);
  }
  function lament() { sfx.melody(["E4", "A4", "B4", "A4", "E4", null, "D4", "E4", "A4", "E4", "D4"], [0.5, 0.5, 0.9, 0.5, 1.0, 0.3, 0.5, 0.5, 0.9, 0.5, 1.4], { vol: 0.3 }); }

  T.interactables = () => {
    const out = [], s = st(), N = T.npcs, P = ctx.player;
    const talkTo = (key, label, act, r = 2.4) => { const n = N[key]; if (n && !n.hidden) out.push({ pos: V3(n.x, n.z), r, label, icon: "talk", act }); };
    if (s === "mother") talkTo("bmum", "تحدّث مع أمّك", () => ctx.say(SCENES.mother, () => { bump(G.world, "bmum", ctx.pid); done(); }));
    else if (s !== "home") talkTo("bmum", "تحدّث", () => ctx.say([{ who: "bmum", t: "أرجوك يا ولدي، لا ترجع من غير أختك." }]));
    if (s === "girls") ["girl0", "girl1", "girl2"].forEach((k, i) => { if (G.world.got["a" + i]) return; talkTo(k, "اسأل " + NAMES[k], () => ctx.say(SCENES[k], () => { G.world.got["a" + i] = 1; floatText(toAr(count(G.world, "a")) + " / ٣"); done(); })); });
    if (s === "bank" && !G.world.got.b0) out.push({ pos: BANK, r: 1.8, label: "التقط الطرحة", icon: "hand", act: () => { ctx.crouch(0.9); P.face = BANK; setTimeout(() => { G.world.got.b0 = 1; sfx.cloth(); done(); setTimeout(lament, 600); ctx.say(SCENES.bank); }, 600); } });
    if (s === "fisher") talkTo("fisher", "تحدّث مع الصيّاد", () => ctx.say(SCENES.fisher, () => { bump(G.world, "bfish", ctx.pid); done(); }));
    if (s === "net") out.push({ pos: NET, r: 2.8, label: "اطوِ الشبكة", icon: "hand", act: () => { ctx.workAt(NET, 0.9); sfx.cloth(); setTimeout(() => { bump(G.world, "bnet", ctx.pid); const n = total(G.world, "bnet"); floatText(n >= 4 ? "انطوت الشبكة!" : "طيّة " + toAr(n) + " / ٤"); done(); }, 700); } });
    if (s === "boat") talkTo("fisher", "اركب المركب", () => ctx.say(SCENES.boat, () => sail(LANDING2, [N.fisher], () => { bump(G.world, "bboat", ctx.pid); done(); })), 3);
    if (s === "home" && Math.hypot(P.x - LANDING2.x, P.z - LANDING2.z) < 4) out.push({ pos: LANDING2, r: 4, label: "عودوا بالمركب", icon: "hand", act: () => ctx.say(SCENES.back, () => sail(FISHER, [N.fisher, N.bunni], () => { N.fisher.follow = -1; N.fisher.x = FISHER.x; N.fisher.z = FISHER.z; N.bunni.follow = 0; })) });
    if (s === "home") talkTo("bmum", "أرجع بتول إلى أمّها", () => { const M = N.bmum; ctx.cine({ from: new THREE.Vector3(M.x - 3.6, ctx.hY(M.x, M.z) + 1.8, M.z - 3.8), look: new THREE.Vector3(M.x, ctx.hY(M.x, M.z) + 1.2, M.z) }); N.bunni.follow = -1; N.bunni.goto = V3(M.x - 1.0, M.z - 0.9); ctx.say(SCENES.home, () => { ctx.cine(null); bump(G.world, "bhome", ctx.pid); ["girl0", "girl1", "girl2"].forEach((k, i) => { N[k].goto = V3(MUM.x - 4 + i * 1.3, MUM.z - 4.2); }); done(); }); }, 3);
    if (s === "forgive") talkTo("girl2", "استمع إلى البنات", () => ctx.say(SCENES.forgive, ch => ctx.say(ch === "yes" ? SCENES.forgave : SCENES.notYet, () => { G.world.got["a" + (ch === "yes" ? 3 : 4)] = 1; bump(G.world, "bforg", ctx.pid); T.party = 7; done(); })), 3);
    return out;
  };
  T.goalPos = () => {
    const s = st(), N = T.npcs; if (!s) return null;
    if (s === "mother" || s === "home") return s === "home" && Math.hypot(ctx.player.x - LANDING2.x, ctx.player.z - LANDING2.z) < 30 ? LANDING2 : N.bmum;
    if (s === "girls") { const i = [0, 1, 2].find(i => !G.world.got["a" + i]); return i === undefined ? null : N["girl" + i]; }
    if (s === "bank") return BANK;
    if (s === "fisher" || s === "boat") return N.fisher;
    if (s === "net") return NET;
    if (s === "song") return TREE;
    if (s === "forgive") return N.girl2;
    return null;
  };
  T.gear = () => ({ eggs: 0, bundle: 0, bucket: 0, tool: 0, wood: 0 });
  T.apply = first => {
    const w = G.world, s = st(), N = T.npcs; if (!N.bmum) return;
    const idx = STEPS.findIndex(x => x.id === s), past = id => idx < 0 || idx > STEPS.findIndex(x => x.id === id);
    for (const it of items) if (it.kind === "b") { it.obj.visible = !w.got[it.id]; it.ring.visible = s === "bank" && !w.got[it.id]; }
    const k = Math.min(4, total(w, "bnet")); T.net.scale.set(1 - k * 0.22, 1 - k * 0.15, 1); T.net.visible = k < 4; T.pile.visible = k >= 1;
    if (first) {
      if (past("boat")) { N.fisher.x = LANDING2.x + 1.2; N.fisher.z = LANDING2.z + 0.4; }
      if (s === "home") N.bunni.follow = 0;
      if (past("home")) { N.bunni.x = MUM.x - 1; N.bunni.z = MUM.z - 0.9; ["girl0", "girl1", "girl2"].forEach((k2, i) => { N[k2].x = MUM.x - 4 + i * 1.3; N[k2].z = MUM.z - 4.2; }); }
    }
  };
  T.tick = (dt, P) => {
    for (const n of Object.values(T.npcs)) stepNpc(n, dt, P);
    // her song reaches you as you come near the tree
    if (st() === "song" && !G.dialog && Math.hypot(P.x - TREE.x, P.z - TREE.z) < 7) { const B = T.npcs.bunni; ctx.cine({ from: new THREE.Vector3(B.x + 3.4, ctx.hY(B.x, B.z) + 1.7, B.z + 3.2), look: new THREE.Vector3(B.x, ctx.hY(B.x, B.z) + 1.2, B.z) }); lament(); ctx.say(SCENES.song, () => { ctx.cine(null); bump(G.world, "bsong", ctx.pid); B.follow = 0; done(); }); }
    else if (st() === "song" && !G.dialog) { T.songT = (T.songT || 0) - dt; if (T.songT <= 0) { T.songT = 9; const d = Math.hypot(P.x - TREE.x, P.z - TREE.z); if (d < 45) { sfx.tone(330, 0.6, { vol: 0.05 * (1 - d / 45), attack: 0.2 }); sfx.tone(440, 0.9, { vol: 0.05 * (1 - d / 45), at: 0.6, attack: 0.2 }); } } }
    if (T.party > 0) { const was = T.party; T.party -= dt; if (Math.floor(was) !== Math.floor(T.party)) { sfx.zaghrouta?.(); sfx.drums?.(); for (const n of Object.values(T.npcs)) if (!n.hidden) n.av.emote(Math.random() < 0.5 ? "clap" : "cheer"); } }
    void WATER_Y;
  };
  T.speakers = key => T.npcs[key]?.av;
  T.eggs = () => {};
  return T;
}
