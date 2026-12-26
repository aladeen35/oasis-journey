// Plays the second tale «فاطمة السمحة والغول» end to end: the storyteller's opening, tracking, clues, the reveal,
// the hidden friends, Wad al-Nimair, sneaking past the hyenas (and being caught once), untying Fatna, the duel
// (taking a hit, dodging, striking until the ghoul flees), the return home and the ending by the fire.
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
await p.click("#tabs [data-tab=players]"); await p.fill("#name", "بشرى"); await p.click("#looks button[data-i='5']");
await p.click("#tabs [data-tab=home]"); await p.click("#paths button[data-path='tale:fatna']");
await p.click("#solo");
await p.waitForFunction(() => window.__game?.player && window.__game.G.dialog, null, { timeout: 120000 });
ok(await p.evaluate(() => document.querySelector("#dlgTxt").textContent.includes("حجيتكم")), "the storyteller opens");
await Promise.all([p.waitForURL(/r=wild/, { timeout: 30000 }), p.evaluate(() => __game.dlg())]);
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.player && __game.REG === "wild" && __game.tale?.npcs?.mother, null, { timeout: 120000 });
ok(true, "arrived in the wilderness");
const step = () => p.evaluate(() => __game.G.step);
const Wd = await p.evaluate(() => JSON.parse(JSON.stringify(__game.WILD)));
const at = async (x, z, dz = 1.6, dx = 0) => { await p.evaluate(([x, z]) => __game.tp(x, z), [x + dx, z + dz]); await p.waitForTimeout(350); return p.evaluate(() => __game.near()); };
const npc = k => p.evaluate(k => { const n = __game.tale.npcs[k]; return [n.x, n.z]; }, k);
const dlgTo = async text => { for (let i = 0; i < 14; i++) { if (await p.evaluate(t => document.querySelector("#dlgTxt").textContent.includes(t), text)) return true; await p.evaluate(() => __game.next()); await p.waitForTimeout(150); } return false; };
const shot = async n => { await p.waitForTimeout(1500); await p.screenshot({ path: out + "/" + n + ".png" }); };
const view = async (name, x, z, tx, tz, zoom = 1.4, pitch = 0.3, side = 0.35) => { await p.evaluate(([x, z, tx, tz, zoom, pitch, side]) => { if (x !== null) __game.tp(x, z); const P = __game.player; P.yaw = Math.atan2(tx - P.x, tz - P.z); P.camYawT = P.camYaw = P.yaw + Math.PI + side; P.pitchT = P.pitch = pitch; P.zoomT = P.zoom = zoom; P.intro = 0; }, [x, z, tx, tz, zoom, pitch, side]); await shot(name); };
const [mx, mz] = await npc("mother");
ok((await at(mx, mz, -1.7)) === "تحدّث مع أم فاطمة", "talk to Fatna's mother"); await p.evaluate(() => __game.act()); await shot("f-mother"); await p.evaluate(() => __game.dlg()); await p.waitForTimeout(400);
ok((await step()) === 1, "tracking");
const trail = await p.evaluate(() => __game.tale.world.trail.map(t => [t.obj.position.x, t.obj.position.z]));
for (const [i, [x, z]] of trail.entries()) { await at(x, z, 0.5); await p.waitForTimeout(500); if (i === 2) await view("f-trail", null, null, trail[3][0], trail[3][1], 0.9, 0.5, 0.2); }
ok((await step()) === 2, "trail followed to the baobab");
const [ox, oz] = await npc("oldwoman");
ok((await at(ox, oz, 1.6)) === "تحدّث مع العجوز", "talk to the old woman"); await p.evaluate(() => __game.act()); await shot("f-old"); await p.evaluate(() => __game.dlg()); await p.waitForTimeout(400);
ok((await step()) === 3, "clues");
const clues = await p.evaluate(() => __game.tale.world.clues.map(c => [c.obj.position.x, c.obj.position.z]));
for (const [x, z] of clues) { ok((await at(x, z, 0.9)) === "تفحّص", "inspect a clue"); await p.evaluate(() => __game.act()); await p.waitForTimeout(400); await p.evaluate(() => __game.dlg()); await p.waitForTimeout(400); }
ok((await step()) === 4, "confront the old woman");
ok((await at(ox, oz, 1.6)) === "واجه العجوز بالأدلّة", "confront button"); await p.evaluate(() => __game.act());
ok(await dlgTo("السعلوة نفسها"), "the transformation line"); await shot("f-transform"); await p.evaluate(() => __game.next()); await shot("f-ghoul");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(500);
ok((await step()) === 5, "the hollow");
ok((await at(Wd.hollow.x, Wd.hollow.z, 1.4)) === "انظر في جوف التبلدي", "look into the baobab"); await p.evaluate(() => __game.act()); await shot("f-friends"); await p.evaluate(() => __game.dlg()); await p.waitForTimeout(400);
ok((await step()) === 6, "Wad al-Nimair");
const [nx, nz] = await npc("nimair");
ok((await at(nx, nz, 1.6)) === "كلّم ود النمير", "talk to Wad al-Nimair"); await p.evaluate(() => __game.act()); await shot("f-nimair"); await p.evaluate(() => __game.dlg()); await p.waitForTimeout(500);
ok((await step()) === 7, "sneak step");
ok(await p.evaluate(() => !document.querySelector("#sneak").classList.contains("hidden")), "sneak button shown");
ok(await p.evaluate(() => __game.me.gear.stick.visible), "the stick in hand");
// caught once: stand in front of a hyena, unhidden
await p.evaluate(() => { const h = __game.tale.hyenas[0]; h.pause = 30; h.look = 0; __game.tp(h.x + Math.sin(h.yaw) * 4, h.z + Math.cos(h.yaw) * 4); });
await p.waitForFunction(() => __game.tale.caught === true, null, { timeout: 30000 }); ok(true, "a hyena sees you");
await shot("f-caught");
await p.waitForFunction(() => __game.tale.caught === false, null, { timeout: 30000 }); ok(await p.evaluate(() => Math.hypot(__game.player.x - __game.WILD.check.x, __game.player.z - __game.WILD.check.z) < 2), "back at the checkpoint");
await p.click("#sneak"); ok(await p.evaluate(() => __game.tale.sneaking && __game.me.sneak), "sneaking");
await view("f-sneak", Wd.check.x + 1, Wd.check.z - 4, 0, -16, 1.2, 0.35, 0.5);
// reach the shelf (the hyenas are told to look away for the test)
await p.evaluate(() => { for (const h of __game.tale.hyenas) { h.range = 0.1; } });
await at(Wd.arena.x, Wd.arena.z + 5, 0); await p.waitForTimeout(800);
ok((await step()) === 8, "reached the cave unseen");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(300);
await view("f-cave", Wd.post.x + 1.5, Wd.post.z + 3.5, Wd.post.x, Wd.post.z, 0.9, 0.25, 0.4);
for (let i = 0; i < 4; i++) { await at(Wd.post.x, Wd.post.z, 1.3); await p.waitForFunction(() => __game.player.workT <= 0, null, { timeout: 20000 }); ok((await p.evaluate(() => __game.act())) === "فُكّ الحبل", "untie " + (i + 1)); await p.waitForTimeout(900); }
await p.waitForFunction(() => __game.G.dialog, null, { timeout: 20000 });
ok(await dlgTo("صيدتي"), "the ghoul wakes"); await shot("f-wake");
await p.evaluate(() => __game.dlg()); await p.waitForFunction(() => __game.tale.fight, null, { timeout: 20000 });
ok(await p.evaluate(() => !document.querySelector("#fight").classList.contains("hidden") && !document.querySelector("#dodge").classList.contains("hidden")), "duel HUD");
// take one hit: stand in front of him during the swipe
await p.waitForFunction(() => __game.tale.gh.state === "walk", null, { timeout: 30000 });
await p.evaluate(() => { const g = __game.tale.gh; __game.tp(g.x + Math.sin(g.yaw) * 1.8, g.z + Math.cos(g.yaw) * 1.8); });
await p.waitForFunction(() => __game.tale.gh.state === "windup", null, { timeout: 30000 }); await shot("f-windup");
await p.waitForFunction(() => __game.tale.fight.hearts < __game.tale.fight.maxH, null, { timeout: 20000 }); ok(true, "the swipe costs a heart");
// dodge the next one
await p.waitForFunction(() => __game.tale.gh.state === "windup" || __game.tale.gh.state === "walk", null, { timeout: 30000 });
const hearts = await p.evaluate(() => __game.tale.fight.hearts);
await p.waitForFunction(() => __game.tale.gh.state === "windup", null, { timeout: 30000 });
await p.evaluate(() => { const g = __game.tale.gh; __game.tp(g.x + Math.sin(g.yaw) * 1.8, g.z + Math.cos(g.yaw) * 1.8); });
await p.waitForFunction(() => __game.tale.gh.k > 0.7, null, { timeout: 20000 }); await p.click("#dodge");
await p.waitForFunction(() => __game.tale.gh.state === "recover", null, { timeout: 20000 });
ok((await p.evaluate(() => __game.tale.fight.hearts)) === hearts, "dodged without losing a heart");
// strike when he is tired, until he flees
for (let i = 0; i < 60 && await p.evaluate(() => __game.tale.fight && !__game.tale.fight.done); i++) {
  await p.waitForFunction(() => !__game.tale.fight || __game.tale.fight.done || ["recover", "stunned"].includes(__game.tale.gh.state), null, { timeout: 30000 });
  if (!(await p.evaluate(() => __game.tale.fight && !__game.tale.fight.done))) break;
  await p.evaluate(() => { const g = __game.tale.gh; __game.tp(g.x + Math.sin(g.yaw) * 1.7, g.z + Math.cos(g.yaw) * 1.7); __game.player.workT = 0; __game.tale.attack(); });
  if (i === 1) await shot("f-strike");
  await p.waitForTimeout(500);
  if (await p.evaluate(() => __game.tale.fight?.hearts <= 1)) await p.evaluate(() => { __game.tale.fight.hearts = 3; });
}
await p.waitForFunction(() => __game.G.dialog, null, { timeout: 30000 });
ok(await dlgTo("سألحقكم"), "the ghoul gives up");
await p.evaluate(() => __game.next()); await shot("f-flee");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(600);
ok((await step()) === 10, "bring Fatna home");
await at(mx, mz, -2.2); await p.waitForTimeout(800);
ok((await p.evaluate(() => __game.near())) === "أرجِعوا البنات إلى أهلهن", "home button"); await p.evaluate(() => __game.act()); await shot("f-home");
await dlgTo("سامحته"); await shot("f-ask");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(2000); await shot("f-party");
ok((await step()) === 11, "tale complete");
await p.waitForURL(/outro=fatna/, { timeout: 30000 });
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.G.dialog, null, { timeout: 120000 });
ok(await dlgTo("التمساح السعلوة"), "the storyteller's ending"); ok(await dlgTo("انحترت"), "closing formula");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(5000);
ok(await p.evaluate(() => !__game.G.story), "back to the day");
ok(errs.length === 0, "no page errors " + errs.slice(0, 4).join(" | "));
await b.close();
