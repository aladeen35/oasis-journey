// Plays the third tale «يا حمام يا دمام» end to end: the opening by the fire, the aunt, the grain, the healer,
// feeding and herding the seven bulls, the crows, the three rounds of the song (one real tap test, then auto-play),
// drawing the thorn, the Sultan and Fatima the ghoul's daughter, the brothers, the feast, and the ending by the fire.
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
await p.click("#tabs button[data-tab='players']"); await p.fill("#name", "أثير"); await p.click("#looks button[data-i='4']");
await p.click("#tabs button[data-tab='home']"); await p.click("#paths button[data-path='tale:doves']");
await p.click("#solo");
await p.waitForFunction(() => window.__game?.player && window.__game.G.dialog, null, { timeout: 120000 });
ok(await p.evaluate(() => document.querySelector("#dlgTxt").textContent.includes("حجيتكم")), "the storyteller opens");
await Promise.all([p.waitForURL(/r=doves/, { timeout: 30000 }), p.evaluate(() => __game.dlg())]);
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.player && __game.REG === "doves" && __game.tale?.npcs?.aunt, null, { timeout: 120000 });
ok(true, "arrived in the dove village");
const step = () => p.evaluate(() => __game.G.step);
const D = await p.evaluate(() => JSON.parse(JSON.stringify(__game.DOVES)));
const at = async (x, z, dz = 1.6, dx = 0) => { await p.evaluate(([x, z]) => __game.tp(x, z), [x + dx, z + dz]); await p.waitForTimeout(350); return p.evaluate(() => __game.near()); };
const npc = k => p.evaluate(k => { const n = __game.tale.npcs[k]; return [n.x, n.z]; }, k);
const dlgTo = async text => { for (let i = 0; i < 14; i++) { if (await p.evaluate(t => document.querySelector("#dlgTxt").textContent.includes(t), text)) return true; await p.evaluate(() => __game.next()); await p.waitForTimeout(150); } return false; };
const shot = async n => { await p.waitForTimeout(1500); await p.screenshot({ path: out + "/" + n + ".png" }); };
const view = async (name, x, z, tx, tz, zoom = 1.4, pitch = 0.3, side = 0.35) => { await p.evaluate(([x, z, tx, tz, zoom, pitch, side]) => { if (x !== null) __game.tp(x, z); const P = __game.player; P.yaw = Math.atan2(tx - P.x, tz - P.z); P.camYawT = P.camYaw = P.yaw + Math.PI + side; P.pitchT = P.pitch = pitch; P.zoomT = P.zoom = zoom; P.intro = 0; }, [x, z, tx, tz, zoom, pitch, side]); await shot(name); };
await view("d-village", 0, 22, D.tree.x, D.tree.z, 2.0, 0.3);
const [ax, az] = await npc("aunt");
ok((await at(ax, az, -1.7)) === "تحدّث مع العمّة", "talk to the aunt"); await p.evaluate(() => __game.act()); await shot("d-aunt"); await p.evaluate(() => __game.dlg()); await p.waitForTimeout(400);
ok((await step()) === 1, "grain"); await view("d-grain", 5.2, 15.2, 4, 14, 0.7, 0.5);
const fs = await p.evaluate(() => __game.items.filter(i => i.kind === "q").map(i => [i.pos.x, i.pos.z]));
for (let i = 0; i < 7; i++) { const [x, z] = fs[i]; ok((await at(x, z, 0.7)) === "التقط الحبّ", "grain " + (i + 1)); await p.evaluate(() => __game.act()); await p.waitForTimeout(900); }
ok((await step()) === 2, "the healer");
const [hx, hz] = await npc("healer");
ok((await at(hx, hz, 1.6)) === "تحدّث مع الشيخة نفيسة", "talk to the healer"); await p.evaluate(() => __game.act()); await shot("d-healer"); await p.evaluate(() => __game.dlg()); await p.waitForTimeout(400);
ok((await step()) === 3, "feed the bulls");
await view("d-pen", D.pen.x - 9, D.pen.z + 5, D.pen.x, D.pen.z, 1.6, 0.3);
ok((await at(D.berseem.x, D.berseem.z, 2.2)) === "احشّ البرسيم", "cut berseem"); await p.evaluate(() => __game.act()); await p.waitForTimeout(1600);
ok(await p.evaluate(() => __game.G.inv.fodder === 7 && __game.tale.fodder.visible), "berseem on the head");
for (let i = 0; i < 7; i++) { await p.waitForFunction(() => __game.player.workT <= 0, null, { timeout: 20000 }); const l = await p.evaluate(() => { const b = __game.tale.bulls.find(b => b.follow < 0); b.goto = null; b.wanderT = 9; __game.tp(b.x + 1.6, b.z); return __game.act(); }); if (l !== "أطعم الثور") ok(false, "feed button " + i + ": " + l); await p.waitForTimeout(400); }
ok((await step()) === 4, "herd them");
await view("d-herd", D.pen.x - 6, D.pen.z + 8, D.tree.x, D.tree.z, 1.8, 0.35, 2.6);
// walk them to the tree in a few hops so they keep up
for (const [x, z] of [[18, 2], [10, -1], [4, -3], [D.tree.x + 1, D.tree.z + 4]]) { await at(x, z, 0); await p.waitForTimeout(2500); }
await p.waitForFunction(() => __game.G.step === 5 || __game.G.dialog, null, { timeout: 90000 });
await shot("d-crowscome"); await p.evaluate(() => __game.dlg()); await p.waitForTimeout(400);
ok((await step()) === 5, "the crows");
for (let i = 0; i < 3; i++) { await p.waitForFunction(() => __game.tale.crows.some(c => c.state === "ground"), null, { timeout: 60000 }); const [x, z] = await p.evaluate(() => { const c = __game.tale.crows.find(c => c.state === "ground"); return [c.pos.x, c.pos.z]; }); if (i === 0) await view("d-crow", x + 2, z + 2, x, z, 0.8, 0.25, 0.5); ok((await at(x, z, 1.5)) === "اطرد الغراب", "shoo crow " + (i + 1)); await p.evaluate(() => __game.act()); await p.waitForTimeout(700); }
ok((await step()) === 6, "the song");
// round one: tap by hand on the notes' timing
ok((await at(D.tree.x, D.tree.z, 3)) === "غنِّ للحمام", "sing button"); await p.evaluate(() => __game.act());
await p.waitForFunction(() => __game.tale.song, null, { timeout: 10000 });
for (let k = 0; k < 8; k++) { await p.waitForFunction(k => { const s = __game.tale.song; return !s || Math.abs(s.t - s.notes[k].time) < 0.05; }, k, { timeout: 20000, polling: 16 }); await p.evaluate(() => __game.act()); if (k === 3) await p.screenshot({ path: out + "/d-song.png" }); }
await p.waitForFunction(() => !__game.tale.song && __game.G.dialog, null, { timeout: 30000 });
ok((await p.evaluate(() => __game.G.world.n.dsong && Object.values(__game.G.world.n.dsong)[0])) === 1, "round one sung by tapping");
await p.evaluate(() => __game.dlg());
for (let r = 2; r <= 3; r++) { await p.evaluate(() => { __game.tale.autoSong = true; __game.act(); }); await p.waitForFunction(() => !__game.tale.song && __game.G.dialog, null, { timeout: 30000 }); if (r === 3) { ok(await dlgTo("أمّك قدّام يا غلام"), "his mother answers"); await shot("d-mdove"); } await p.evaluate(() => __game.dlg()); await p.waitForTimeout(400); }
ok((await step()) === 7, "the white dove answered");
await p.waitForTimeout(2500);
const bp = await p.evaluate(() => { const t = __game.DOVES.tree; return [t.x + 0.2, t.z + 2.2]; });
ok((await at(bp[0], bp[1], 1.6)) === "انزع الشوكة", "draw the thorn"); await p.evaluate(() => __game.act()); await shot("d-thorn"); ok(await dlgTo("ونزعتَ الشوكة"), "the thorn is out"); ok(await p.evaluate(() => !__game.tale.thorn.visible), "no thorn left");
await dlgTo("مريم السمحة!"); await p.evaluate(() => __game.next()); await shot("d-maryam");
ok(await dlgTo("سرّ الغول"), "the Sultan comes"); await shot("d-sultan");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(500);
ok((await step()) === 8, "the ghoul's daughter");
const [wx, wz] = await npc("witch");
for (const [x, z] of [[8, 0], [15, 10], [20, 14]]) { await at(x, z, 0); await p.waitForTimeout(2500); }
await at(wx, wz, -2.4); await p.waitForTimeout(3000);
ok((await p.evaluate(() => __game.near())) === "كلّم فاطمة", "speak to Fatima"); await p.evaluate(() => __game.act()); ok(await dlgTo("حزني على أبي"), "her grief"); await shot("d-witch"); ok(await dlgTo("انحلّ السحر"), "the brothers are freed"); await p.waitForTimeout(3000); await shot("d-brothers"); ok(await dlgTo("غضبت لموت أبيها"), "the Sultan pardons her");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(600);
ok((await step()) === 9, "the feast");
await at(ax, az, -2.4); await p.waitForTimeout(1500);
ok((await p.evaluate(() => __game.near())) === "عُد إلى العمّة", "back to the aunt"); await p.evaluate(() => __game.act()); ok(await dlgTo("أحرس النار"), "Maryamiya is sorry"); await shot("d-maryamiya"); await dlgTo("اليوم فرح"); await shot("d-feast");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(2000); await shot("d-party");
ok((await step()) === 10, "tale complete");
await p.waitForURL(/outro=doves/, { timeout: 30000 });
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.G.dialog, null, { timeout: 120000 });
ok(await dlgTo("الحزن يُفهَم"), "the storyteller's ending"); ok(await dlgTo("انحترت"), "closing formula");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(5000);
ok(await p.evaluate(() => !__game.G.story), "back to the day");
ok(errs.length === 0, "no page errors " + errs.slice(0, 4).join(" | "));
await b.close();
