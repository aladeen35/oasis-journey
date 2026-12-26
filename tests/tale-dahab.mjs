// Plays the eighth tale «أم دهيبون» end to end: the opening by the fire, the mother, the two girls' confession, the
// clues at the dry well, the wise old woman, the palm frond, sneaking past the sleeping ghoul (once upright, which wakes
// him and sends you back), freeing her, sweeping away the tracks, the ghoul losing the trail, the reunion and the ending.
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
await p.click("#tabs [data-tab=players]"); await p.fill("#name", "محمد"); await p.click("#looks button[data-i='4']");
await p.click("#tabs [data-tab=home]"); await p.click("#paths button[data-path='tale:dahab']");
await p.click("#solo");
await p.waitForFunction(() => window.__game?.player && window.__game.G.dialog, null, { timeout: 120000 });
ok(await p.evaluate(() => document.querySelector("#dlgTxt").textContent.includes("حجيتكم")), "the storyteller opens");
await Promise.all([p.waitForURL(/r=dahab/, { timeout: 30000 }), p.evaluate(() => __game.dlg())]);
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.player && __game.REG === "dahab" && __game.tale?.npcs?.dmum, null, { timeout: 120000 });
ok(true, "arrived in the wilderness");
const step = () => p.evaluate(() => __game.G.step);
const S = await p.evaluate(() => JSON.parse(JSON.stringify(__game.WILD)));
const at = async (x, z, dz = 1.6, dx = 0) => { await p.evaluate(([x, z]) => __game.tp(x, z), [x + dx, z + dz]); await p.waitForTimeout(350); return p.evaluate(() => __game.near()); };
const npc = k => p.evaluate(k => { const n = __game.tale.npcs[k]; return [n.x, n.z]; }, k);
const dlgTo = async text => { for (let i = 0; i < 14; i++) { if (await p.evaluate(t => document.querySelector("#dlgTxt").textContent.includes(t), text)) return true; await p.evaluate(() => __game.next()); await p.waitForTimeout(150); } return false; };
const finish = async () => { for (let i = 0; i < 4 && await p.evaluate(() => !!__game.G.dialog); i++) { await p.evaluate(() => __game.dlg()); await p.waitForTimeout(500); } };
const shot = async n => { await p.waitForTimeout(1500); await p.screenshot({ path: out + "/" + n + ".png" }); };
const view = async (name, x, z, tx, tz, zoom = 1.4, pitch = 0.3, side = 0.35) => { await p.evaluate(([x, z, tx, tz, zoom, pitch, side]) => { if (x !== null) __game.tp(x, z); const P = __game.player; P.yaw = Math.atan2(tx - P.x, tz - P.z); P.camYawT = P.camYaw = P.yaw + Math.PI + side; P.pitchT = P.pitch = pitch; P.zoomT = P.zoom = zoom; P.intro = 0; }, [x, z, tx, tz, zoom, pitch, side]); await shot(name); };
const act = label => p.evaluate(() => __game.act()).then(l => { if (label && l !== label) ok(false, "button: " + l + " ≠ " + label); return l; });
const idle = () => p.waitForFunction(() => __game.player.workT <= 0 && !__game.G.dialog, null, { timeout: 30000 });

await view("h-village", 0, 34, 0, 44, 2.0, 0.3);
const [mx, mz] = await npc("dmum");
ok((await at(mx, mz, -1.7)) === "تحدّث مع أمّك", "talk to mother"); await act(); await shot("h-mother"); await finish();
ok((await step()) === 1, "ask the girls");
for (let i = 0; i < 2; i++) { const [x, z] = await npc("dgirl" + i); const l = await at(x, z, -1.5); ok(/^اسأل /.test(l), "girl " + (i + 1) + " " + l); await act(); if (i === 1) { await dlgTo("الهبوب"); await shot("h-girls"); } await finish(); }
ok((await step()) === 2, "the dry well");
await view("h-well", 18, 25, 14, 19.5, 1.6, 0.3);
for (const [x, z, dz] of [[17.6, 22.2, 1.0], [12.2, 17.2, -1.0], [14, 19.5, 1.9]]) { const l = await at(x, z, dz); ok(l === "تفحّص" || l === "انظر في البئر", "clue " + l); await act(); await p.waitForTimeout(900); await finish(); }
ok((await step()) === 3, "the wise woman");
const [wx, wz] = await npc("wise");
ok((await at(wx, wz, 1.6)) === "استشر الحبّوبة الحكيمة", "ask the wise woman"); await act(); await dlgTo("جريدة نخل"); await shot("h-wise"); await finish();
ok((await step()) === 4, "the palm frond");
ok((await at(6.5, 38.5, 1.0)) === "خذ جريدة النخل", "take the frond"); await act(); await p.waitForTimeout(900);
ok((await step()) === 5, "sneak to the cave");
ok(await p.evaluate(() => !document.querySelector("#sneak").classList.contains("hidden")), "the sneak button shows");
// walking upright beside the sleeping ghoul wakes him and sends you back
await at(2, -20, 0); await p.evaluate(() => { __game.player.yaw = 0; }); for (let i = 0; i < 10; i++) { await p.evaluate(() => { const P = __game.player; __game.tp(P.x, P.z - 0.45); }); await p.waitForTimeout(400); if (await p.evaluate(() => !!__game.G.dialog)) break; }
await p.waitForFunction(() => __game.G.dialog, null, { timeout: 60000 }).catch(() => {});
ok(await dlgTo("تقلّب الغول"), "upright, the ghoul stirs"); await finish();
ok(await p.evaluate(() => __game.player.z > -14), "sent back");
await p.evaluate(() => __game.tale.toggleSneak()); ok(await p.evaluate(() => __game.tale.sneaking), "sneaking");
await view("h-sneak", 2, -22, 3.6, -26.4, 1.0, 0.3, 0.8);
await at(-0.4, -27.6, 0); await p.waitForFunction(() => __game.G.dialog, null, { timeout: 30000 }); await shot("h-cave"); await finish();
ok((await step()) === 6, "free her");
ok((await at(0, -29.6, 1.6)) === "فُكّ الحبل", "untie"); await act(); await p.waitForTimeout(1800); await dlgTo("أمسح أثرنا"); await shot("h-free"); await finish();
ok((await step()) === 7, "sweep the tracks");
const sw = await p.evaluate(() => __game.items.filter(i => i.kind === "m").map(i => [i.pos.x, i.pos.z]));
for (let i = 0; i < 3; i++) { ok((await at(sw[i][0], sw[i][1], 1.5)) === "امسح الأثر بالجريدة", "sweep " + (i + 1)); await act(); await p.waitForTimeout(1200); if (i < 2) await idle(); }
await p.waitForFunction(() => __game.G.dialog, null, { timeout: 30000 }); await dlgTo("شمّ شمّ"); await shot("h-wake"); await finish();
ok((await step()) === 8, "home");
for (const [x, z] of [[1, 20], [1, 32]]) { await at(x, z, 0); await p.waitForTimeout(2200); }
ok((await at(mx, mz, -2.2)) === "أرجع أم دهيبون", "the reunion"); await act(); await dlgTo("لا يساوي ضحكة"); await shot("h-home"); await finish(); await p.waitForTimeout(2000); await shot("h-party");
ok((await step()) === 9, "tale complete");
await p.waitForURL(/outro=dahab/, { timeout: 30000 });
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.G.dialog, null, { timeout: 120000 });
ok(await dlgTo("اختاروا أصحابكم"), "the storyteller's ending"); ok(await dlgTo("انحترت"), "closing formula");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(5000);
ok(await p.evaluate(() => !__game.G.story), "back to the day");
ok(errs.length === 0, "no page errors " + errs.slice(0, 4).join(" | "));
await b.close();
