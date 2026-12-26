// Plays the sixth tale «الملك البخيل» end to end: the opening by the fire, the basket to the tower, eavesdropping on
// the stranger, the king off to the hajj, gathering a merchant's clothes, the rope, the two guards' questions (a wrong
// answer sends you back), Wad al-Nimair and the old woman's test, swapping the curdled milk at midnight, the tale told
// before the king, the wedding feast, and the ending by the fire.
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
await p.click("#tabs button[data-tab='home']"); await p.click("#paths button[data-path='tale:king']");
await p.click("#solo");
await p.waitForFunction(() => window.__game?.player && window.__game.G.dialog, null, { timeout: 120000 });
ok(await p.evaluate(() => document.querySelector("#dlgTxt").textContent.includes("حجيتكم")), "the storyteller opens");
await Promise.all([p.waitForURL(/r=king/, { timeout: 30000 }), p.evaluate(() => __game.dlg())]);
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.player && __game.REG === "king" && __game.tale?.npcs?.king, null, { timeout: 120000 });
ok(true, "arrived in the miserly king's town");
const step = () => p.evaluate(() => __game.G.step);
const S = await p.evaluate(() => JSON.parse(JSON.stringify(__game.NILE)));
const at = async (x, z, dz = 1.6, dx = 0) => { await p.evaluate(([x, z]) => __game.tp(x, z), [x + dx, z + dz]); await p.waitForTimeout(350); return p.evaluate(() => __game.near()); };
const npc = k => p.evaluate(k => { const n = __game.tale.npcs[k]; return [n.x, n.z]; }, k);
const dlgTo = async text => { for (let i = 0; i < 14; i++) { if (await p.evaluate(t => document.querySelector("#dlgTxt").textContent.includes(t), text)) return true; await p.evaluate(() => __game.next()); await p.waitForTimeout(150); } return false; };
const finish = async () => { for (let i = 0; i < 4 && await p.evaluate(() => !!__game.G.dialog); i++) { await p.evaluate(() => __game.dlg()); await p.waitForTimeout(500); } };
const shot = async n => { await p.waitForTimeout(1500); await p.screenshot({ path: out + "/" + n + ".png" }); };
const view = async (name, x, z, tx, tz, zoom = 1.4, pitch = 0.3, side = 0.35) => { await p.evaluate(([x, z, tx, tz, zoom, pitch, side]) => { if (x !== null) __game.tp(x, z); const P = __game.player; P.yaw = Math.atan2(tx - P.x, tz - P.z); P.camYawT = P.camYaw = P.yaw + Math.PI + side; P.pitchT = P.pitch = pitch; P.zoomT = P.zoom = zoom; P.intro = 0; }, [x, z, tx, tz, zoom, pitch, side]); await shot(name); };
const act = label => p.evaluate(() => __game.act()).then(l => { if (label && l !== label) ok(false, "button: " + l + " ≠ " + label); return l; });
const idle = () => p.waitForFunction(() => __game.player.workT <= 0 && !__game.G.dialog, null, { timeout: 30000 });

const choose = async label => { await p.waitForSelector("#dlgChoices button", { timeout: 20000 }); await p.evaluate(l => [...document.querySelectorAll("#dlgChoices button")].find(b => b.textContent.startsWith(l)).click(), label); await p.waitForTimeout(300); };
await view("k-palace", 0, 8, S.palace.x, S.palace.z, 2.2, 0.3);
ok((await at(S.kitchen.x, S.kitchen.z, -1.6)) === "خذ سلّة الطعام", "take the basket"); await act(); await p.waitForTimeout(900); await idle();
const rope = await p.evaluate(() => [__game.tale.npcs.boy.home.x + 3.8, __game.tale.npcs.boy.home.z + 5.0]);
await view("k-tower", -4, 26, -10, 20, 2.2, 0.25, 0.2);
ok((await at(-7.8, 22.6, 0.6)) === "اربط السلّة في الحبل", "tie the basket"); await act(); await p.waitForTimeout(1600); await shot("k-princess"); await finish();
ok((await step()) === 1, "spy on the stranger");
ok((await at(-3.4, -3.0, -0.6)) === "اختبئ واستمع", "hide by the sabil"); await act(); await dlgTo("كسرة ناشفة"); await shot("k-spy"); await finish();
ok((await step()) === 2, "warn the king");
const [kx, kz] = await npc("king");
ok((await at(kx, kz, -1.8)) === "كلّم الملك", "talk to the king"); await act(); await dlgTo("وأنا أحرس"); await p.waitForTimeout(800); await shot("k-trick"); ok(await dlgTo("البنبر"), "the banbar on the stairs"); await finish();
ok(await p.evaluate(() => __game.tale.npcs.king.hidden), "the king is away on the hajj");
ok((await step()) === 3, "gather the disguise");
const xs = await p.evaluate(() => __game.items.filter(i => i.kind === "x").map(i => [i.pos.x, i.pos.z]));
for (const [x, z] of xs) { const l = await at(x, z, 0.8); ok(/^خذ /.test(l), "disguise piece " + l); await act(); await p.waitForTimeout(900); }
ok((await step()) === 4, "the rope");
ok((await at(-7.8, 22.6, 0.6)) === "اربط الثياب في الحبل", "tie the clothes"); await act(); await p.waitForTimeout(1200); await dlgTo("تاجرًا نحيلًا"); await shot("k-disguise"); await finish();
ok((await step()) === 5, "the gate");
await at(0, 19, 0); await p.waitForTimeout(2500); await at(0, 15.2, 0);
await p.waitForFunction(() => __game.G.dialog, null, { timeout: 30000 }); await shot("k-gate");
await choose("هذه ستّ البنات"); ok(await dlgTo("ارجعا"), "a wrong answer"); await finish(); await p.waitForTimeout(600);
ok((await step()) === 5 && await p.evaluate(() => __game.player.z > 17), "sent back inside");
await at(0, 15.2, 0); await p.waitForFunction(() => __game.G.dialog, null, { timeout: 30000 });
await choose("قسم الله"); ok(await dlgTo("تاجرٌ نحيل"), "the first guard believes it"); await p.evaluate(() => __game.next());
await choose("إلى المرسى"); await dlgTo("امضيا"); await p.evaluate(() => __game.next()); await p.waitForTimeout(500);
ok((await step()) === 6, "past the guards");
for (const [x, z] of [[-4, 6], [-10, -10], [-15, -22]]) { await at(x, z, 0); await p.waitForTimeout(2200); }
const [nx, nz] = await npc("nimair");
ok((await at(nx, nz, 1.8)) === "تحدّث مع ود النمير", "meet Wad al-Nimair"); await act(); await dlgTo("الأخو من وين"); await shot("k-nimair"); ok(await dlgTo("سبعين شبر"), "the old woman"); await p.waitForTimeout(800); await shot("k-oldwoman"); await finish();
ok((await step()) === 7, "swap the milk gourd");
for (const [x, z] of [[-8, -12], [2, 2], [8, 7]]) { await at(x, z, 0); await p.waitForTimeout(2000); }
const sk = await p.evaluate(() => __game.items.filter(i => i.kind === "y").map(i => [i.pos.x, i.pos.z]));
for (let i = 0; i < 2; i++) { ok((await at(sk[i][0], sk[i][1], 1.2)) === "انظر في القرعة", "gourd " + (i + 1)); if (i === 1) await view("k-milk", sk[1][0], sk[1][1] + 1.2, sk[1][0], sk[1][1], 0.6, 0.6); await act(); await p.waitForTimeout(1400); }
ok(await dlgTo("قرعة حليبٍ طازج"), "fresh milk"); ok(await dlgTo("السترة واجبة"), "the secret is kept"); await finish();
ok((await step()) === 8, "the court");
for (const [x, z] of [[4, 12], [0, 20], [1, 28]]) { await at(x, z, 0); await p.waitForTimeout(2200); }
ok((await at(kx, kz, -2.2)) === "ادخلا على الملك", "tell the king"); await act(); ok(await dlgTo("بلاد العصافير"), "from the land of the birds"); await shot("k-tale"); ok(await dlgTo("كذّاب!"), "the stranger gives himself away"); await dlgTo("أنا بنتك"); await p.waitForTimeout(800); await shot("k-court"); await finish();
ok((await step()) === 9, "the feast");
await p.waitForTimeout(6000);
const [kx2, kz2] = await npc("king");
await at(kx2, kz2, -2.4); await p.waitForTimeout(1500);
ok((await p.evaluate(() => __game.near())) === "انضمّ إلى العرس", "join the wedding"); await act(); await dlgTo("المخازن مفتوحة"); await shot("k-feast");
await finish(); await p.waitForTimeout(2000); await shot("k-party");
ok((await step()) === 10, "tale complete");
await p.waitForURL(/outro=king/, { timeout: 30000 });
await p.waitForSelector("body[data-ready='1']", { timeout: 300000 });
await p.waitForFunction(() => window.__game?.G.dialog, null, { timeout: 120000 });
ok(await dlgTo("الكذب حبله قصير"), "the storyteller's ending"); ok(await dlgTo("انحترت"), "closing formula");
await p.evaluate(() => __game.dlg()); await p.waitForTimeout(5000);
ok(await p.evaluate(() => !__game.G.story), "back to the day");
ok(errs.length === 0, "no page errors " + errs.slice(0, 4).join(" | "));
await b.close();
