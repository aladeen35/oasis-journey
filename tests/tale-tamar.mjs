// Plays the fifth tale «عرديب ساسو» end to end: the opening by the fire, Fatima and the song, untying Ardeb, Saso and
// Nimra, gathering tamarind pods, the door song (one wrong verse, then the right one), the ghoul's tracks, the smith's
// confession, home at night, the ghoul in the great water jar, three calls that break the dogs' seven chains, the
// morning's forgiveness, the three-stringed rebab and the ending by the fire.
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
await p.click("#tabs button[data-tab='players']"); await p.fill("#name", "محمد"); await p.click("#looks button[data-i='4']");
await p.click("#tabs button[data-tab='home']"); await p.click("#paths button[data-path='tale:tamar']");
await p.click("#solo");
await p.waitForFunction(() => window.__game?.player && window.__game.G.dialog, null, { timeout: 120000 });
ok(await p.evaluate(() => document.querySelector("#dlgTxt").textContent.includes("حجيتكم")), "the storyteller opens");
await Promise.all([p.waitForURL(/r=tamar/, { timeout: 30000 }), p.evaluate(() => __game.dlg())]);
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.player && __game.REG === "tamar" && __game.tale?.npcs?.sister, null, { timeout: 120000 });
ok(true, "arrived in the tamarind bush");
const step = () => p.evaluate(() => __game.G.step);
const S = await p.evaluate(() => JSON.parse(JSON.stringify(__game.TAM)));
const at = async (x, z, dz = 1.6, dx = 0) => { await p.evaluate(([x, z]) => __game.tp(x, z), [x + dx, z + dz]); await p.waitForTimeout(350); return p.evaluate(() => __game.near()); };
const npc = k => p.evaluate(k => { const n = __game.tale.npcs[k]; return [n.x, n.z]; }, k);
const dlgTo = async text => { for (let i = 0; i < 14; i++) { if (await p.evaluate(t => document.querySelector("#dlgTxt").textContent.includes(t), text)) return true; await p.evaluate(() => __game.next()); await p.waitForTimeout(150); } return false; };
const finish = async () => { for (let i = 0; i < 4 && await p.evaluate(() => !!__game.G.dialog); i++) { await p.evaluate(() => __game.dlg()); await p.waitForTimeout(500); } };
const shot = async n => { await p.waitForTimeout(1500); await p.screenshot({ path: out + "/" + n + ".png" }); };
const view = async (name, x, z, tx, tz, zoom = 1.4, pitch = 0.3, side = 0.35) => { await p.evaluate(([x, z, tx, tz, zoom, pitch, side]) => { if (x !== null) __game.tp(x, z); const P = __game.player; P.yaw = Math.atan2(tx - P.x, tz - P.z); P.camYawT = P.camYaw = P.yaw + Math.PI + side; P.pitchT = P.pitch = pitch; P.zoomT = P.zoom = zoom; P.intro = 0; }, [x, z, tx, tz, zoom, pitch, side]); await shot(name); };
const act = label => p.evaluate(() => __game.act()).then(l => { if (label && l !== label) ok(false, "button: " + l + " ≠ " + label); return l; });
const idle = () => p.waitForFunction(() => __game.player.workT <= 0 && !__game.G.dialog, null, { timeout: 30000 });

const choose = async label => { await p.waitForSelector("#dlgChoices button", { timeout: 10000 }); await p.evaluate(l => [...document.querySelectorAll("#dlgChoices button")].find(b => b.textContent.startsWith(l)).click(), label); await p.waitForTimeout(300); };
await view("t-home", 0, 22, S.hut.x, S.hut.z, 2.2, 0.3);
const [sx, sz] = await npc("sister");
ok((await at(sx, sz, 1.7)) === "تحدّث مع فاطمة", "talk to Fatima"); await act(); await shot("t-sister"); await finish();
ok((await step()) === 1, "untie the hounds");
await view("t-kennel", S.kennel.x + 2, S.kennel.z + 3, S.kennel.x, S.kennel.z, 0.9, 0.3);
for (let i = 0; i < 3; i++) { const [x, z] = await p.evaluate(i => { const o = __game.tale.dogs[i]; return [o.x, o.z]; }, i); ok((await at(x, z, 0.9)) === "فُكّ «" + ["عرديب", "ساسو", "نمرة"][i] + "»", "untie dog " + (i + 1)); await act(); await p.waitForTimeout(1100); await idle(); }
ok((await step()) === 2, "gather the pods");
const pods = await p.evaluate(() => __game.items.filter(i => i.kind === "j").map(i => [i.pos.x, i.pos.z]));
for (let i = 0; i < pods.length; i++) { const [x, z] = pods[i]; if (i === 2) await view("t-grove", x + 3, z + 3, x, z, 1.4, 0.3); ok((await at(x, z, 0.8)) === "اجمع ثمر العرديب", "pod " + (i + 1)); await act(); await p.waitForTimeout(900); await idle(); }
ok((await step()) === 3, "the door song");
ok((await at(S.door.x, S.door.z, 1.2)) === "غنِّ أغنية الباب", "at the door"); await act(); await shot("t-choose");
await choose("طق طق"); ok(await dlgTo("هذا ليس كلام أخي"), "a wrong verse keeps the door shut"); await finish();
ok((await step()) === 3, "still at the door");
await act(); await choose("فاطنة يا فاطنة"); ok(await dlgTo("فوطنه يو فوطنه"), "the right verse opens the door"); await shot("t-open"); await finish();
ok((await step()) === 4, "the tracks");
const pr = await p.evaluate(() => __game.items.filter(i => i.kind === "f").map(i => [i.pos.x, i.pos.z]));
for (let i = 0; i < 3; i++) { const [x, z] = pr[i]; if (i === 0) await view("t-prints", x + 1.6, z + 1.6, x, z, 0.6, 0.5); ok((await at(x, z, 0.9)) === "تفحّص الأثر", "track " + (i + 1)); await act(); await p.waitForTimeout(1100); }
await finish();
ok((await step()) === 5, "the blacksmith");
const [bx, bz] = await npc("smith");
await view("t-forge", S.forge.x + 4, S.forge.z + 5, S.forge.x, S.forge.z, 1.3, 0.3);
ok((await at(bx, bz, 1.6)) === "تحدّث مع الحدّاد", "talk to the smith"); await act(); ok(await dlgTo("هم هم يا حدّاد"), "the hammered voice"); await shot("t-smith"); await finish();
ok((await step()) === 6, "home before midnight");
await p.waitForFunction(() => __game.tale.dogs.every(o => !o.back && o.d.lying), null, { timeout: 60000 }); ok(true, "the dogs rest in their shade");
ok((await at(S.door.x, S.door.z, 1.2)) === "غنِّ أغنية الباب", "sing at the door"); await act(); ok(await dlgTo("إني عطشان"), "home and thirsty"); await shot("t-home-night"); await finish();
ok((await step()) === 7, "drink from the zeer");
await view("t-zeer", -1.6, 11.4, -3.6, 8.4, 1.1, 0.25);
ok((await at(-3.6, 8.4, 1.5)) === "اشرب من الزير", "the zeer"); await act();
await p.waitForFunction(() => __game.G.dialog, null, { timeout: 20000 }); await p.waitForTimeout(800); await shot("t-ghoul"); ok(await dlgTo("سامحني يا أخي"), "Fatima is sorry"); await finish();
ok((await step()) === 8, "call the dogs");
for (let k = 0; k < 3; k++) {
  await p.waitForFunction(() => __game.near() === "نادِ كلباتك", null, { timeout: 60000 });
  await act(); await p.waitForTimeout(300); ok(await p.evaluate(k => document.querySelector("#dlgTxt").textContent.includes(["أكلوه", "قطّاعة السلاسل", "قطّاعة السبع سلاسل"][k]), k), "call " + (k + 1)); if (k === 1) await shot("t-call");
  if (k === 2) { await p.evaluate(() => __game.next()); await p.waitForTimeout(2600); await p.screenshot({ path: out + "/t-chase.png" }); }
  await finish();
}
await p.waitForFunction(() => __game.G.dialog && __game.tale.g.mode === "gone", null, { timeout: 240000 }); ok(await dlgTo("حدأةٌ"), "the kite looks on"); await finish();
ok(await p.evaluate(() => __game.player.speedK === 1), "free to walk again");
await p.waitForFunction(() => __game.G.step === 9, null, { timeout: 30000 }); await finish();
ok(true, "the ghoul fled for good");
ok(await p.evaluate(() => !__game.tale.npcs.sister.hidden), "morning, Fatima is out");
const [sx3, sz3] = await npc("sister");
await at(sx3, sz3, 2.4); await p.waitForTimeout(1500);
ok((await p.evaluate(() => __game.near())) === "تحدّث مع فاطمة", "back to Fatima"); await act(); ok(await dlgTo("سامحني يا محمد"), "the apology"); ok(await dlgTo("وتر الحدأة"), "the three strings"); await dlgTo("اعزف يا أخي"); await shot("t-rebab");
await finish(); await p.waitForTimeout(2000); await shot("t-party");
ok((await step()) === 10, "tale complete");
await p.waitForURL(/outro=tamar/, { timeout: 30000 });
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.G.dialog, null, { timeout: 120000 });
ok(await dlgTo("الأهل يسامحون"), "the storyteller's ending"); ok(await dlgTo("انحترت"), "closing formula");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(5000);
ok(await p.evaluate(() => !__game.G.story), "back to the day");
ok(errs.length === 0, "no page errors " + errs.slice(0, 4).join(" | "));
await b.close();
