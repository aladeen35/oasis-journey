// Plays chapters three (animals, riding, hares, fishing) and four (signal fire, caravan) in one tab, from a finished chapter two.
import { createRequire } from "module";
const require = createRequire(process.env.PW_REQUIRE || "/home/user/ameer-gift/package.json");
const { chromium } = require("playwright");
const URL = process.env.URL || "http://127.0.0.1:8777/";
const out = process.env.OUT || ".";
const b = await chromium.launch({ executablePath: process.env.PW_CHROME, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
const errs = [];
p.on("pageerror", e => errs.push("pageerror: " + e.message));
p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
await p.goto(URL + "?q=" + (process.env.Q || "low"));
await p.waitForSelector("body[data-ready='1']", { timeout: 240000 });
await p.evaluate(() => localStorage.clear());
await p.click("#tabs [data-tab=players]"); await p.fill("#name", "أثير"); await p.click("#looks button[data-i='4']"); await p.click("#tabs [data-tab=home]"); await p.click("#solo");
await p.waitForFunction(() => window.__game?.player, null, { timeout: 120000 });
await p.evaluate(() => { const G = __game.G; const x = 1; G.world.n = { talk: { x }, gave: { x }, dig: { x: 12 }, stone: { x: 8 }, water: { x: 3 }, talkb: { x }, brick: { x: 12 }, straw: { x: 6 }, wood: { x: 6 }, pour: { x }, stir: { x: 8 }, serve: { x } }; for (let i = 0; i < 6; i++) G.world.got["d" + i] = 1; __game.apply(); });
const step = () => p.evaluate(() => __game.G.step);
const at = async (x, z, dz = 1.8, dx = 0) => { await p.evaluate(([x, z]) => __game.tp(x, z), [x + dx, z + dz]); await p.waitForTimeout(300); return p.evaluate(() => __game.near()); };
const act = async () => { await p.waitForFunction(() => __game.player.workT <= 0, null, { timeout: 30000 }); const l = await p.evaluate(() => __game.act()); await p.waitForTimeout(450); return l; };
const view = async (name, x, z, tx, tz, zoom = 1.6, pitch = 0.32, side = 0.35) => { await p.evaluate(([x, z, tx, tz, zoom, pitch, side]) => { if (x !== null) __game.tp(x, z); const P = __game.player; P.yaw = Math.atan2(tx - P.x, tz - P.z); P.camYawT = P.camYaw = P.yaw + Math.PI + side; P.pitchT = P.pitch = pitch; P.zoomT = P.zoom = zoom; P.intro = 0; }, [x, z, tx, tz, zoom, pitch, side]); await p.waitForTimeout(1500); await p.screenshot({ path: out + "/" + name + ".png" }); };
const V = await p.evaluate(() => JSON.parse(JSON.stringify(__game.V)));
const T = await p.evaluate(() => [__game.TROUGH.x, __game.TROUGH.z]);
const JE = await p.evaluate(() => [__game.J.end.x, __game.J.end.z, __game.J.dir.x, __game.J.dir.z]);
const talk = async () => { await at(V.grandma.x, V.grandma.z); const l = await p.evaluate(() => { const l = __game.act(); __game.dlg(); return l; }); await p.waitForTimeout(600); return l; };
ok((await step()) === 13, "chapter three starts at step 14");
ok(await p.evaluate(() => document.querySelector("#qChap").textContent.includes("الثالث")), "chapter three label");
await view("c3-pen", V.pen.x - 9, V.pen.z - 7, V.pen.x, V.pen.z, 1.7, 0.4);
await talk(); ok((await step()) === 14, "talked: trough step");
for (let i = 0; i < 2; i++) {
  await at(V.well.x, V.well.z, -2.2); await act(); await p.waitForFunction(() => __game.G.inv.water === 1, null, { timeout: 30000 });
  ok((await at(T[0], T[1], 1.7)) === "اسكب في حوض الحيوانات", "trough button " + (i + 1)); await act();
}
ok((await step()) === 15, "trough full: ride step");
// ride the first camel
const cam0 = await p.evaluate(() => { const a = __game.animals.find(a => a.kind === "camel"); return [a.x, a.z]; });
ok((await at(cam0[0], cam0[1], 1.9)) === "اركب الجمل", "mount button"); await act();
ok(await p.evaluate(() => !!__game.player.mount && __game.near() === "انزل"), "riding, dismount offered");
await view("c3-ride", null, null, V.pen.x - 20, V.pen.z, 1.0, 0.28, 0.9);
// walk the camel a little with the keys: it moves faster than a walker and its legs swing
const p0 = await p.evaluate(() => [__game.player.x, __game.player.z]);
await p.keyboard.down("w"); await p.waitForTimeout(1600); await p.screenshot({ path: out + "/c3-ride-walk.png" }); await p.keyboard.up("w");
const p1 = await p.evaluate(() => [__game.player.x, __game.player.z, __game.player.mount.legs[0].hip.rotation.x]);
ok(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 1.5, "camel walked " + Math.hypot(p1[0] - p0[0], p1[1] - p0[1]).toFixed(1) + " m");
await at(V.rabbits.x + 11, V.rabbits.z - 4, 0); await p.waitForTimeout(400);
ok((await step()) === 16, "arrived at the meadow: hares step");
await view("c3-meadow", null, null, V.rabbits.x, V.rabbits.z, 1.2, 0.3);
await p.evaluate(() => __game.act()); await p.waitForTimeout(300);
ok(await p.evaluate(() => !__game.player.mount), "dismounted");
// hares: a runner scares them, a still player does not
ok(await p.evaluate(() => { const h = __game.hares.find(h => !h.caught); h.watching = false; h.watchT = 9; h.flee = 0; h.update(0.016, [{ x: h.x + 3, z: h.z, sp: 3.2, mounted: false }]); return h.flee > 0; }), "running scares a hare");
ok(await p.evaluate(() => { const h = __game.hares.filter(h => !h.caught)[1]; h.watching = false; h.watchT = 9; h.flee = 0; h.update(0.016, [{ x: h.x + 1.5, z: h.z, sp: 1.8, mounted: false }]); return !(h.flee > 0); }), "walking up while it nibbles does not");
for (let i = 0; i < 3; i++) {
  const l = await p.evaluate(() => { const h = __game.hares.find(h => !h.caught); h.watching = false; h.watchT = 9; h.flee = 0; h.wait = 9; __game.tp(h.x + 1.0, h.z); return __game.act(); });
  ok(l === "امسك الأرنب", "caught hare " + (i + 1));
  if (i === 0) { await p.waitForTimeout(500); ok(await p.evaluate(() => __game.me.gear.hare.visible), "hare in the arms"); await view("c3-hare", null, null, V.hutch.x, V.hutch.z, 0.7, 0.15, 2.6); }
  ok((await at(V.hutch.x, V.hutch.z, 1.7)) === "ضع الأرنب في القفص", "hutch button " + (i + 1)); await act();
}
ok((await step()) === 17, "three hares: fishing step");
await view("c3-hutch", V.hutch.x + 2.5, V.hutch.z + 2.8, V.hutch.x, V.hutch.z, 0.8, 0.3);
for (let i = 0; i < 3; i++) {
  ok((await at(JE[0] - JE[2] * 0.6, JE[1] - JE[3] * 0.6, 0)) === "ارمِ الصنارة", "cast button " + (i + 1)); await act();
  if (i === 0) { await p.waitForTimeout(700); await view("c3-fishing", null, null, JE[0] + JE[2] * 4, JE[1] + JE[3] * 4, 1.0, 0.25, 1.1); }
  await p.waitForFunction(() => __game.fishing?.phase === "bite", null, { timeout: 15000 });
  ok(await p.evaluate(() => __game.act()) === "اسحب!", "reel " + (i + 1)); await p.waitForTimeout(500);
}
ok(await p.evaluate(() => __game.G.inv.fish === 3 && __game.me.gear.fish.visible), "three fish on the string");
ok((await step()) === 18, "grill step");
ok((await at(V.fire.x, V.fire.z, 2.2)) === "اشوِ السمك", "grill button"); await act();
ok((await step()) === 19, "dinner step");
await view("c3-grill", V.fire.x - 2.6, V.fire.z + 1.6, V.fire.x, V.fire.z, 0.7, 0.35);
ok((await talk()) === "تعشَّ مع الجدّة", "dinner button");
ok((await step()) === 20, "chapter four starts");
ok(await p.evaluate(() => document.querySelector("#qChap").textContent.includes("الرابع")), "chapter four label");
await talk(); ok((await step()) === 21, "hill step");
const an = await p.evaluate(() => { const a = __game.animals.find(a => !a.rider && a.kind === "donkey"); return [a.x, a.z]; });
ok((await at(an[0], an[1], 1.6)) === "اركب الحمار", "donkey mount button"); await act();
await view("c4-donkey", null, null, V.lookout.x, V.lookout.z, 1.0, 0.28, 0.9);
await at(V.lookout.x + 7, V.lookout.z - 3, 0); await p.waitForTimeout(400);
ok((await step()) === 22, "on the hilltop: thorns step");
await p.evaluate(() => __game.act()); await p.waitForTimeout(300);
const th = await p.evaluate(() => __game.items.filter(i => i.kind === "h").map(i => [i.pos.x, i.pos.z]));
ok(th.length === 6, "six thorn bushes");
for (const [trip, n] of [[0, 3], [1, 1]]) {
  for (let j = 0; j < n; j++) { const [x, z] = th[trip * 3 + j]; await at(x, z, 0.9); await act(); }
  ok((await at(V.lookout.x, V.lookout.z, 2.6)) === "ضع الشوك في الكومة", "thorns to the pile " + (trip + 1)); await act();
}
ok((await step()) === 23, "pile ready: light step");
await view("c4-pile", V.lookout.x + 3, V.lookout.z - 5, V.lookout.x, V.lookout.z, 1.0, 0.3);
ok((await at(V.fire.x, V.fire.z, 2.4)) === "خذ شعلة من النار", "torch button"); await act();
ok(await p.evaluate(() => __game.me.gear.torch.visible), "torch in hand");
await view("c4-torch", null, null, V.fire.x, V.fire.z, 0.65, 0.2, 2.4);
ok((await at(V.lookout.x, V.lookout.z, 2.6)) === "أشعل نار الإشارة", "light button"); await act();
ok((await step()) === 24, "lit: welcome step");
await p.waitForTimeout(1500);
await view("c4-signal", V.lookout.x + 16, V.lookout.z - 18, V.lookout.x, V.lookout.z, 1.6, 0.25);
ok(await p.evaluate(() => !!__game.caravan && __game.caravan.d < __game.caravan.L), "caravan on its way");
ok((await talk()) === "تحدّث", "grandma waits for the caravan");
await p.evaluate(() => { __game.caravan.d = __game.caravan.L - 6; }); await p.waitForTimeout(3500);
await view("c4-caravan", V.caravan.x - 9, V.caravan.z - 6, V.caravan.x + 4, V.caravan.z + 3, 1.4, 0.3);
ok((await talk()) === "رحّب بالقافلة", "welcome button");
ok((await step()) === 25, "journey complete");
ok(await p.evaluate(() => document.querySelector("#qTitle").textContent.includes("انتهى")), "final quest text");
await p.click("#menuBtn"); await p.waitForTimeout(300); await p.screenshot({ path: out + "/c4-skills.png" });
ok(await p.evaluate(() => document.querySelectorAll("#skills .on").length >= 8), "all skills learned");
ok(errs.length === 0, "no page errors " + errs.slice(0, 3).join(" | "));
await b.close();
