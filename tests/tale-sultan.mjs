// Plays the first tale «ود السلطان» end to end: the storyteller's opening by the fire in the oasis, the whole quest
// in the Sultan's town, and the ending back by the fire. Close-up screenshots of the scenes.
import { createRequire } from "module";
const require = createRequire(process.env.PW_REQUIRE || "/home/user/ameer-gift/package.json");
const { chromium } = require("playwright");
const URL = process.env.URL || "http://127.0.0.1:8777/";
const out = process.env.OUT || ".";
const b = await chromium.launch({ executablePath: process.env.PW_CHROME, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
const errs = [];
p.on("pageerror", e => errs.push("pageerror: " + e.message));
p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const Q = process.env.Q || "low";
await p.goto(URL + "?q=" + Q);
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.evaluate(() => localStorage.clear());
await p.click("#tabs [data-tab=players]"); await p.fill("#name", "أثير"); await p.click("#looks button[data-i='4']");
await p.click("#tabs [data-tab=home]"); await p.click("#paths button[data-path='tale:sultan']");
await p.click("#solo");
await p.waitForFunction(() => window.__game?.player && window.__game.G.dialog, null, { timeout: 120000 });
ok(await p.evaluate(() => document.querySelector("#dlgTxt").textContent.includes("حجيتكم")), "the storyteller opens: حجيتكم ما بجيتكم");
ok(await p.evaluate(() => document.querySelector("#dlgNext").textContent === "خيرًا جانا وجاكم"), "the children's reply button");
await p.waitForTimeout(2500); await p.screenshot({ path: out + "/t-intro.png" });
// the opening ends → the town of the tale
await Promise.all([p.waitForURL(/r=nile/, { timeout: 30000 }), p.evaluate(() => __game.dlg())]);
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.player && __game.REG === "nile" && __game.tale?.npcs?.prince, null, { timeout: 120000 });
ok(true, "arrived in the Sultan's town");
const step = () => p.evaluate(() => __game.G.step);
const N = await p.evaluate(() => JSON.parse(JSON.stringify(__game.NILE)));
const at = async (x, z, dz = 1.6, dx = 0) => { await p.evaluate(([x, z]) => __game.tp(x, z), [x + dx, z + dz]); await p.waitForTimeout(350); return p.evaluate(() => __game.near()); };
const act = async () => { await p.waitForFunction(() => __game.player.workT <= 0, null, { timeout: 30000 }); const l = await p.evaluate(() => __game.act()); await p.waitForTimeout(500); return l; };
const npc = k => p.evaluate(k => { const n = __game.tale.npcs[k]; return [n.x, n.z]; }, k);
const view = async (name, x, z, tx, tz, zoom = 1.4, pitch = 0.3, side = 0.35) => { await p.evaluate(([x, z, tx, tz, zoom, pitch, side]) => { if (x !== null) __game.tp(x, z); const P = __game.player; P.yaw = Math.atan2(tx - P.x, tz - P.z); P.camYawT = P.camYaw = P.yaw + Math.PI + side; P.pitchT = P.pitch = pitch; P.zoomT = P.zoom = zoom; P.intro = 0; }, [x, z, tx, tz, zoom, pitch, side]); await p.waitForTimeout(1600); await p.screenshot({ path: out + "/" + name + ".png" }); };
const dlgTo = async text => { for (let i = 0; i < 12; i++) { if (await p.evaluate(t => document.querySelector("#dlgTxt").textContent.includes(t), text)) return true; await p.evaluate(() => __game.next()); await p.waitForTimeout(150); } return false; };
ok((await step()) === 0, "first step: meet the Sultana");
await view("t-court", N.gate.x + 1, N.gate.z + 3, N.sultana.x, N.sultana.z, 1.3, 0.28);
const [sx, sz] = await npc("sultana");
ok((await at(sx, sz, -1.6)) === "تحدّث مع السلطانة", "talk to the Sultana");
await p.evaluate(() => __game.act()); await p.waitForTimeout(1500); await p.screenshot({ path: out + "/t-sultana.png" }); await p.evaluate(() => __game.dlg()); await p.waitForTimeout(500);
ok((await step()) === 1, "eggs step");
const nests = await p.evaluate(() => __game.items.filter(i => i.kind === "e").map(i => [i.pos.x, i.pos.z]));
ok(nests.length === 12, "twelve nests");
for (let i = 0; i < 9; i++) { const [x, z] = nests[i]; const l = await at(x, z, 0.8); if (l !== "التقط البيضة") ok(false, "egg button " + i + ": " + l); await act(); await p.waitForTimeout(500); if (i === 0) { await view("t-egg", null, null, x, z, 0.6, 0.22, 2.4); } }
ok(await p.evaluate(() => __game.G.inv.eggs === 9 && __game.me.gear.eggB.visible), "nine eggs in the basket");
ok((await step()) === 2, "pot step");
ok((await at(N.kitchen.x, N.kitchen.z, -1.6)) === "ضع البيض في القِدر", "eggs into the pot"); await act();
for (let i = 0; i < 2; i++) { ok((await at(N.zeer.x, N.zeer.z, -1.4)) === "اغرف الماء من الزير", "zeer " + (i + 1)); await act(); ok((await at(N.kitchen.x, N.kitchen.z, -1.6)) === "اسكب الماء في القِدر", "pour " + (i + 1)); await act(); }
ok((await step()) === 4, "fan step");
await at(N.kitchen.x, N.kitchen.z, -1.6);
for (let i = 0; i < 6; i++) { await act(); await p.waitForTimeout(500); if (i === 2) await view("t-fan", null, null, N.kitchen.x, N.kitchen.z, 0.6, 0.25, 2.2); }
ok((await step()) === 5, "pack step");
for (let i = 0; i < 3; i++) { await at(N.mat.x, N.mat.z, -1.4); ok((await act()) === "لُفّ صُرّة", "wrap " + (i + 1)); await p.waitForTimeout(600); }
ok((await step()) === 6, "to the prince");
const [px, pz] = await npc("prince");
ok((await at(px, pz, 1.6)) === "أعطِ الصُرَر لود السلطان", "give the bundles");
await p.evaluate(() => __game.act()); await p.waitForTimeout(400);
ok(await dlgTo("من تظنه"), "the prince asks who the true friend is");
await p.waitForTimeout(1200); await p.screenshot({ path: out + "/t-guess.png" });
await p.click("#dlgChoices button:has-text('لم نقابله بعد')"); await p.evaluate(() => __game.dlg()); await p.waitForTimeout(500);
ok((await step()) === 7, "first outing");
// outing with the vizier's son to the river
const outing = async (fk, seatK, label, shot) => {
  const [fx, fz] = await npc(fk);
  ok((await at(fx, fz, -1.6)) === label, label); await p.evaluate(() => __game.act()); await p.evaluate(() => __game.dlg()); await p.waitForTimeout(300);
  const s = await p.evaluate(k => __game.tale.world.seats[k], seatK);
  await at(s.x, s.z, 2.6);
  await p.waitForFunction(([x, z]) => __game.tale.followers().every(n => Math.hypot(n.x - x, n.z - z) < 6.5), [s.x, s.z], { timeout: 90000 });
  ok((await p.evaluate(() => __game.near())) === "اجلسوا وافتحوا الصُرّة", "sit and open the bundle (" + fk + ")");
  await p.evaluate(() => __game.act()); await p.waitForTimeout(2200);
  await p.screenshot({ path: out + "/" + shot + "-a.png" });
  await dlgTo(fk === "hattab" ? "نقسمها نصفين" : "هذه لي") || await dlgTo("بيضة لي");
  await p.waitForTimeout(1800); await p.screenshot({ path: out + "/" + shot + "-b.png" });
  await p.evaluate(() => __game.dlg()); await p.waitForTimeout(600);
};
await outing("wazir", "river", "ادعُ ود الوزير", "t-tripa");
ok((await step()) === 8, "second outing");
await outing("qadi", "grove", "ادعُ ود القاضي", "t-tripb");
ok((await step()) === 9, "to the woodcutter");
const [hx, hz] = await npc("hattab");
await at(hx, hz, 2.0); await p.waitForTimeout(800);
ok((await p.evaluate(() => __game.near())) === "سلّم على ود الحطّاب", "greet the woodcutter's son"); await p.evaluate(() => __game.act()); await p.evaluate(() => __game.dlg());
const pile = await p.evaluate(() => __game.tale.world.woodpile);
ok((await at(pile.x, pile.z, 1.6)) === "خذ الفأس", "take the axe"); await act();
const trees = await p.evaluate(() => __game.tale.world.dry.map(t => [t.x, t.z]));
for (const [i, [x, z]] of trees.entries()) { for (let k = 0; k < 4; k++) { await at(x, z, 1.2); await act(); await p.waitForTimeout(500); } if (i === 0) await view("t-chop", null, null, x, z, 0.8, 0.22, 2.0); }
ok((await step()) === 10, "load step");
await p.screenshot({ path: out + "/t-felled.png" });
for (const [x, z] of trees) { ok((await at(x, z, 1.3)) === "احمل الحطب", "carry wood"); await act(); const d = await p.evaluate(() => __game.tale.donkey.pos); ok((await at(d.x, d.z, 1.5)) === "حمّل الحطب على الحمار", "load the donkey"); await act(); }
ok((await step()) === 11, "third outing");
await view("t-donkey", null, null, (await p.evaluate(() => __game.tale.donkey.pos)).x, (await p.evaluate(() => __game.tale.donkey.pos)).z, 0.9, 0.25, 1.2);
const ws = await p.evaluate(() => __game.tale.world.seats.woods);
await at(ws.x, ws.z, 2.6);
await p.waitForFunction(([x, z]) => __game.tale.followers().every(n => Math.hypot(n.x - x, n.z - z) < 6.5), [ws.x, ws.z], { timeout: 90000 });
ok((await p.evaluate(() => __game.near())) === "اجلسوا وافتحوا الصُرّة", "sit with the woodcutter's son");
await p.evaluate(() => __game.act()); await p.waitForTimeout(1500);
await dlgTo("نقسمها نصفين"); await p.waitForTimeout(2000); await p.screenshot({ path: out + "/t-tripc-half.png" });
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(500);
ok((await step()) === 12, "back to the Sultana");
await at(N.sultana.x, N.sultana.z, -1.6); await p.waitForTimeout(1500);
ok((await p.evaluate(() => __game.near())) === "أخبر السلطانة", "tell the Sultana");
await p.evaluate(() => __game.act()); await p.waitForTimeout(2200); await p.screenshot({ path: out + "/t-crown.png" });
await dlgTo("أنت صاحبي من اليوم"); await p.waitForTimeout(1500); await p.screenshot({ path: out + "/t-crown2.png" });
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(2500); await p.screenshot({ path: out + "/t-party.png" });
ok((await step()) === 13, "tale complete");
// the ending by the storyteller's fire
await p.waitForURL(/outro=sultan/, { timeout: 30000 });
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.G.dialog, null, { timeout: 120000 });
await p.waitForTimeout(2500); await p.screenshot({ path: out + "/t-outro.png" });
ok(await dlgTo("صدق ظنّك"), "the storyteller remembers the guess");
ok(await dlgTo("انحترت وانبترت"), "the closing formula");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(5000);
ok(await p.evaluate(() => !__game.G.story && __game.REG === "oasis"), "back to the day in the oasis");
await p.screenshot({ path: out + "/t-after.png" });
ok(errs.length === 0, "no page errors " + errs.slice(0, 4).join(" | "));
await b.close();
