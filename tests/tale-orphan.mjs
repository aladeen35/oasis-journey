// Plays the fourth tale «محمد اليتيم» end to end: the opening by the fire, the grandmother, the merchant, watering
// the dog, herding the flock to the pasture, the dove chick, the lame donkey, the fawn in the net, the white gazelle's
// ring, the whirlwind and the lost sheep, back to the pen, the ants sorting the sesame, the donkey and the jars,
// the merchant's reward, the feast at home, and the ending by the fire.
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
await p.goto(URL + "?q=" + (process.env.Q || "low"));
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.evaluate(() => localStorage.clear());
await p.fill("#name", "محمد"); await p.click("#looks button[data-i='4']");
await p.click("#paths button[data-path='tale:orphan']");
await p.click("#solo");
await p.waitForFunction(() => window.__game?.player && window.__game.G.dialog, null, { timeout: 120000 });
ok(await p.evaluate(() => document.querySelector("#dlgTxt").textContent.includes("حجيتكم")), "the storyteller opens");
await Promise.all([p.waitForURL(/r=sav/, { timeout: 30000 }), p.evaluate(() => __game.dlg())]);
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.player && __game.REG === "sav" && __game.tale?.npcs?.habooba, null, { timeout: 120000 });
ok(true, "arrived in the pasture village");
const step = () => p.evaluate(() => __game.G.step);
const S = await p.evaluate(() => JSON.parse(JSON.stringify(__game.SAV)));
const at = async (x, z, dz = 1.6, dx = 0) => { await p.evaluate(([x, z]) => __game.tp(x, z), [x + dx, z + dz]); await p.waitForTimeout(350); return p.evaluate(() => __game.near()); };
const npc = k => p.evaluate(k => { const n = __game.tale.npcs[k]; return [n.x, n.z]; }, k);
const dlgTo = async text => { for (let i = 0; i < 14; i++) { if (await p.evaluate(t => document.querySelector("#dlgTxt").textContent.includes(t), text)) return true; await p.evaluate(() => __game.next()); await p.waitForTimeout(150); } return false; };
const finish = async () => { for (let i = 0; i < 4 && await p.evaluate(() => !!__game.G.dialog); i++) { await p.evaluate(() => __game.dlg()); await p.waitForTimeout(500); } };
const shot = async n => { await p.waitForTimeout(1500); await p.screenshot({ path: out + "/" + n + ".png" }); };
const view = async (name, x, z, tx, tz, zoom = 1.4, pitch = 0.3, side = 0.35) => { await p.evaluate(([x, z, tx, tz, zoom, pitch, side]) => { if (x !== null) __game.tp(x, z); const P = __game.player; P.yaw = Math.atan2(tx - P.x, tz - P.z); P.camYawT = P.camYaw = P.yaw + Math.PI + side; P.pitchT = P.pitch = pitch; P.zoomT = P.zoom = zoom; P.intro = 0; }, [x, z, tx, tz, zoom, pitch, side]); await shot(name); };
const act = label => p.evaluate(() => __game.act()).then(l => { if (label && l !== label) ok(false, "button: " + l + " ≠ " + label); return l; });
const idle = () => p.waitForFunction(() => __game.player.workT <= 0 && !__game.G.dialog, null, { timeout: 30000 });

await view("o-village", 0, 24, S.hut.x, S.hut.z, 2.0, 0.3);
const [gx, gz] = await npc("habooba");
ok((await at(gx, gz, -1.7)) === "تحدّث مع الحبّوبة", "talk to grandmother"); await act(); await shot("o-habooba"); await finish();
ok((await step()) === 1, "to the merchant");
const [mx, mz] = await npc("merchant");
ok((await at(mx, mz, 1.6, 1.0)) === "تحدّث مع التاجر حمدان", "talk to the merchant"); await act(); await dlgTo("لا أجرة"); await shot("o-merchant"); await finish();
ok((await step()) === 2, "the thirsty dog");
await view("o-dog", S.dog.x + 2.5, S.dog.z + 2.5, S.dog.x, S.dog.z, 0.8, 0.3);
ok((await at(S.well.x, S.well.z, 0, 2.0)) === "اسحب دلوًا من البئر", "draw water"); await act(); await p.waitForTimeout(1500); await idle();
ok(await p.evaluate(() => __game.G.inv.pail === 1), "a pail of water");
ok((await at(S.dog.x, S.dog.z, 1.2)) === "اسقِ الكلب", "water the dog"); await act(); await p.waitForTimeout(1500); await shot("o-dogdrinks"); await finish();
ok((await step()) === 3, "herd the flock");
ok(await p.evaluate(() => __game.tale.dog.follow === 0 && !__game.tale.dog.d.lying), "the dog follows");
ok((await at(S.pen.x, S.pen.z, 0, 6.5)) === "افتح الزريبة وسُق الغنم", "open the pen"); await act();
await view("o-flock", S.pen.x + 6, S.pen.z - 2, S.pasture.x, S.pasture.z, 1.8, 0.35, 2.6);
for (const [x, z] of [[-18, -2], [-10, -8], [-3, -13], [S.pasture.x, S.pasture.z + 2]]) { await at(x, z, 0); await p.waitForTimeout(2500); }
await p.waitForFunction(() => __game.G.step === 4, null, { timeout: 90000 });
ok(true, "the flock is grazing in the pasture");
await view("o-pasture", S.pasture.x + 6, S.pasture.z + 6, S.pasture.x, S.pasture.z, 1.5, 0.3);
const ch = await p.evaluate(() => [__game.tale.chick.pos.x, __game.tale.chick.pos.z]);
ok((await at(ch[0], ch[1], 1.0)) === "التقط الفرخ برفق", "pick up the chick"); await act(); await p.waitForTimeout(1200); await idle();
ok((await at(S.nestTree.x, S.nestTree.z, 1.6)) === "أعد الفرخ إلى العش", "back to the nest"); await act(); await p.waitForTimeout(1800); await shot("o-nest"); await finish();
ok((await step()) === 5, "the lame donkey");
const dk = await p.evaluate(() => [__game.tale.donkey.x, __game.tale.donkey.z]);
await view("o-donkey", dk[0] + 2.4, dk[1] + 2.4, dk[0], dk[1], 0.9, 0.3);
ok((await at(dk[0], dk[1], 1.8)) === "انزع الشوكة من حافره", "pull the thorn"); await act(); await p.waitForTimeout(2000); await finish();
ok((await step()) === 6, "the fawn in the net");
await view("o-net", S.net.x + 2.5, S.net.z + 3, S.net.x, S.net.z, 0.9, 0.3);
for (const dx of [-0.85, 0, 0.85]) { const c = Math.cos(0.4), s = Math.sin(0.4); ok((await at(S.net.x + dx * c, S.net.z - dx * s, 0.9)) === "فُكّ العقدة", "undo a knot"); await act(); await p.waitForTimeout(1300); await finish(); await idle().catch(() => {}); }
await finish();
ok((await step()) === 7, "the white gazelle");
await p.waitForFunction(() => !__game.tale.mother.goto, null, { timeout: 30000 });
const gz2 = await p.evaluate(() => [__game.tale.mother.x, __game.tale.mother.z]);
ok((await at(gz2[0], gz2[1], -2.0)) === "تحدّث مع الغزالة", "talk to the gazelle"); await act(); await dlgTo("خذ هذا الخاتم"); await shot("o-ring");
await dlgTo("هبّت زوبعة"); await p.waitForTimeout(1600); await shot("o-whirl"); await finish();
ok((await step()) === 8, "the lost sheep");
await p.waitForFunction(() => __game.tale.sheep.slice(4, 7).every(o => !o.run), null, { timeout: 60000 });
for (let k = 0; k < 3; k++) { const [x, z] = await p.evaluate(k => { const o = __game.tale.sheep[4 + k]; return [o.x, o.z]; }, k); if (k === 0) await view("o-lost", x + 3, z + 3, x, z, 1.0, 0.25); const L = await at(x, z, 1.4); ok(L === "نادِ الخروف", "call lost sheep " + (k + 1) + " " + L + " " + [x, z].map(v => v.toFixed(1)) + " " + await p.evaluate(() => [__game.player.x.toFixed(1), __game.player.z.toFixed(1)].join())); await act(); await p.waitForTimeout(600); }
await finish();
ok((await step()) === 9, "back to the pen " + await p.evaluate(() => JSON.stringify({ s: __game.G.step, got: Object.keys(__game.G.world.got), d: !!__game.G.dialog })));
ok(await p.evaluate(() => __game.tale.sheep.filter(o => !o.extra).every(o => o.follow >= 0)), "the whole flock follows");
for (const [x, z] of [[-3, -12], [-12, -6], [-20, 0], [S.pen.x + 3, S.pen.z + 3]]) { await at(x, z, 0); await p.waitForTimeout(2500); }
await p.waitForFunction(() => __game.G.step === 10, null, { timeout: 90000 });
ok(true, "the flock is home");
ok((await at(mx, mz, 1.6, 1.0)) === "دع التاجر يعدّ غنمه", "the merchant counts"); await act(); await dlgTo("افرز السمسم"); await shot("o-count"); await finish();
ok((await step()) === 11, "sort the sesame");
ok((await at(S.anthill.x, S.anthill.z, 1.4)) === "اطلب العون من النمل", "ask the ants"); await act(); await finish();
await p.waitForTimeout(3500); await view("o-ants", S.seeds.x + 1.8, S.seeds.z + 1.8, S.seeds.x, S.seeds.z, 0.6, 0.45);
await p.waitForFunction(() => __game.G.dialog, null, { timeout: 30000 });
ok(await dlgTo("السمسم كلّه في الجوال"), "the ants sorted it"); await dlgTo("هِي هَاو"); await shot("o-donkeycome"); await finish();
ok((await step()) === 12, "fill the jars");
for (let i = 0; i < 3; i++) {
  ok((await at(S.well.x, S.well.z, 0, 2.0)) === "املأ القِرَب من البئر", "fill the skins " + (i + 1)); await act(); await p.waitForTimeout(1500); await idle();
  const j = await p.evaluate(i => [__game.tale.world.jars[i].x, __game.tale.world.jars[i].z], i);
  if (i === 1) await view("o-jars", j[0] + 2.5, j[1] - 3, j[0], j[1], 1.2, 0.3);
  ok((await at(j[0], j[1], -1.6)) === "صُبّ الماء في الزير", "pour into jar " + (i + 1)); await act(); await p.waitForTimeout(1400); await idle();
}
ok((await step()) === 13, "the reward");
ok((await at(mx, mz, 1.6, 1.0)) === "تحدّث مع التاجر حمدان", "talk to the merchant"); await act(); await dlgTo("النعجة وحملها"); await p.waitForTimeout(800); await shot("o-reward"); await finish();
ok((await step()) === 14, "home");
ok(await p.evaluate(() => __game.tale.sheep.filter(o => o.extra).length === 2), "the ewe and her lamb");
await at(gx, gz, -2.4); await p.waitForTimeout(2500);
ok((await p.evaluate(() => __game.near())) === "عُد إلى الحبّوبة", "back to grandmother"); await act(); await dlgTo("الليلة فرح"); await shot("o-feast");
await finish(); await p.waitForTimeout(2000); await shot("o-party");
ok((await step()) === 15, "tale complete");
await p.waitForURL(/outro=orphan/, { timeout: 30000 });
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.G.dialog, null, { timeout: 120000 });
ok(await dlgTo("البخل لا يزيد المال"), "the storyteller's ending"); ok(await dlgTo("انحترت"), "closing formula");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(5000);
ok(await p.evaluate(() => !__game.G.story), "back to the day");
ok(errs.length === 0, "no page errors " + errs.slice(0, 4).join(" | "));
await b.close();
